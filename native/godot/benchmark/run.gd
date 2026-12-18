extends SceneTree
## Shared unshaded asset benchmark. Refuses dummy renderer.
var fixture: Dictionary
var density := 48
var view := 3
var output := "user://godot-benchmark.json"
var start_ms := 0
var prev_us := 0
var raw: Array[float] = []
var ships: Array[Node3D] = []
var interrupted := false
func _initialize() -> void: call_deferred("run")
func run() -> void:
    if DisplayServer.get_name()=="headless":
        print("NOT TESTED: dummy renderer cannot benchmark graphics")
        quit(2)
        return
    for a in OS.get_cmdline_user_args():
        if a.begins_with("--density="): density=int(a.get_slice("=",1))
        if a.begins_with("--camera="): view=int(a.get_slice("=",1))
        if a.begins_with("--output="): output=a.substr(9)
    fixture=JSON.parse_string(FileAccess.get_file_as_string("res://benchmark/fixture.json"))
    if not fixture.density.has(density) or view<1 or view>4:
        push_error("Invalid density/camera");quit(2);return
    root.content_scale_mode=Window.CONTENT_SCALE_MODE_DISABLED
    root.size=Vector2i(2560,1440)
    root.msaa_3d=Viewport.MSAA_DISABLED
    DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_ENABLED)
    await process_frame
    if root.size!=Vector2i(2560,1440):
        print("NOT TESTED: actual window resolution ",root.size);quit(2);return
    root.focus_exited.connect(func(): interrupted=true)
    var scene := Node3D.new();root.add_child(scene)
    var env:= WorldEnvironment.new();env.environment=Environment.new();env.environment.background_mode=Environment.BG_COLOR
    env.environment.background_color=col(fixture.background);scene.add_child(env)
    var mesh:=ArrayMesh.new()
    for s in fixture.surfaces:
        var verts:=PackedVector3Array()
        for i in range(0,s.vertices.size(),3): verts.append(Vector3(s.vertices[i],s.vertices[i+1],s.vertices[i+2]))
        var ix:=PackedInt32Array()
        for i in range(0,s.indices.size(),3): ix.append_array(PackedInt32Array([s.indices[i],s.indices[i+2],s.indices[i+1]]))
        var arr:=[];arr.resize(Mesh.ARRAY_MAX);arr[Mesh.ARRAY_VERTEX]=verts;arr[Mesh.ARRAY_INDEX]=ix
        mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arr);mesh.surface_set_material(mesh.get_surface_count()-1,unlit(s.color))
    var cols:=mini(int(fixture.layout.columns),density)
    var rows:=ceili(float(density)/cols)
    for i in range(density):
        var m:=MeshInstance3D.new();m.mesh=mesh
        m.scale=Vector3.ONE*float(fixture.layout.scale);m.position=Vector3((i%cols-(cols-1)/2.0)*fixture.layout.spacing,0,(floori(float(i)/cols)-(rows-1)/2.0)*fixture.layout.spacing)
        scene.add_child(m);ships.append(m)
    var water:=MeshInstance3D.new();var plane:=PlaneMesh.new();plane.size=Vector2(300,300);water.mesh=plane;water.material_override=unlit(fixture.sea_color);water.position.y=-.065;scene.add_child(water)
    var camera:=Camera3D.new();camera.projection=Camera3D.PROJECTION_ORTHOGONAL;camera.size=fixture.cameras[view-1].ortho_height;camera.near=.01;camera.far=500
    var p:Array=fixture.cameras[view-1].position;camera.position=Vector3(p[0],p[1],p[2]);scene.add_child(camera);camera.look_at(Vector3.ZERO);camera.current=true
    start_ms=Time.get_ticks_msec();prev_us=Time.get_ticks_usec()
    print("BENCHMARK START QHD F%d density %d"%[view,density])
    while true:
        await RenderingServer.frame_post_draw
        var now:=Time.get_ticks_usec()
        var elapsed:float=(Time.get_ticks_msec()-start_ms)/1000.0
        if elapsed>=fixture.warmup_s and elapsed<fixture.warmup_s+fixture.measure_s: raw.append((now-prev_us)/1000.0)
        prev_us=now
        for i in ships.size(): ships[i].rotation.y=elapsed*.10+i*.035
        if elapsed>=fixture.warmup_s+fixture.measure_s: break
    report()
    quit()
func col(v: Array) -> Color: return Color(float(v[0]),float(v[1]),float(v[2]))
func unlit(v: Array) -> StandardMaterial3D:
    var m:=StandardMaterial3D.new();m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED;m.albedo_color=col(v);return m
func quant(a:Array[float],p:float) -> float: return a[floori((a.size()-1)*p)] if not a.is_empty() else 0
func report() -> void:
    var a:=raw.duplicate();a.sort()
    var total:=0.0
    var delayed:=0
    for x in raw:
        total+=x
        if x>16.67: delayed+=1
    var gpu:=RenderingServer.get_video_adapter_name()
    var software:=gpu.to_lower().contains("llvmpipe") or gpu.to_lower().contains("swiftshader") or gpu.to_lower().contains("software")
    var data:Dictionary={"engine":"Godot","version":Engine.get_version_info().string,"gpu":gpu,"software":software,"valid":not interrupted and not software and not raw.is_empty() and root.size==Vector2i(2560,1440),"visibility_interruption":interrupted,"resolution":[root.size.x,root.size.y],"density":density,"camera":view,"warmup_s":fixture.warmup_s,"measure_s":fixture.measure_s,"frames":raw.size(),"fps":1000.0*raw.size()/total if total>0 else null,"frame_ms":{"p50":quant(a,.5),"p95":quant(a,.95),"p99":quant(a,.99),"above_16_67":delayed},"raw_frame_ms":raw,"cpu":null,"ram":null,"gpu_memory":null,"notes":"frame_post_draw, VSync enabled; CPU/RAM via external sampler"}
    var f:=FileAccess.open(output,FileAccess.WRITE)
    if f: f.store_string(JSON.stringify(data,"  "));print("Saved ",output)
    else: push_error("Cannot write benchmark output")
