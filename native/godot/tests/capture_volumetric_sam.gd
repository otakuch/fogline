extends SceneTree
# Standalone art QA scene, not a simulation mission.
var world:Node3D
var cam:Camera3D
var label:Label
var status:Label
var target:Node3D
var fx:Node3D
var water_mat:ShaderMaterial
func _initialize()->void:call_deferred("run")
func material(c:Color)->StandardMaterial3D:
    var m:=StandardMaterial3D.new();m.albedo_color=c;m.roughness=.84;return m
func box(p:Vector3,s:Vector3,c:Color,parent:Node3D=null)->MeshInstance3D:
    var mesh:=BoxMesh.new();mesh.size=s
    var n:=MeshInstance3D.new();n.mesh=mesh;n.material_override=material(c)
    (world if parent==null else parent).add_child(n);n.position=p;return n
func text_at(parent:Node,st:String,p:Vector2,size:int,col:Color)->Label:
    var l:=Label.new();l.text=st;l.position=p;l.add_theme_font_override("font",preload("res://fonts/IBMPlexMono.ttf"));l.add_theme_font_size_override("font_size",size);l.add_theme_color_override("font_color",col);parent.add_child(l);return l
func panel(parent:Node,p:Vector2,s:Vector2)->ColorRect:
    var n:=ColorRect.new();n.color=Color("#081923");n.position=p;n.size=s;parent.add_child(n);return n
func terrain()->void:
    # Stylized fictional coastal landscape, triangulated heightfield with surface shading.
    var rng:=RandomNumberGenerator.new();rng.seed=612
    var st:=SurfaceTool.new();st.begin(Mesh.PRIMITIVE_TRIANGLES)
    for x in range(-48,0):
        for z in range(-36,37):
            for q in [[x,z],[x+1,z],[x+1,z+1],[x,z],[x+1,z+1],[x,z+1]]:
                var xx:float=q[0];var zz:float=q[1]
                var coast:float=-3.+sin(zz*.14)*2.4+sin(zz*.36)*.8
                var h:float=minf(0.35+(coast-xx)*.09,2.4)*(.55+.35*sin(xx*.17)*cos(zz*.13))
                if xx>coast:h=-.30
                elif Vector2(xx+19,zz-12).length()<7.0:h=.35
                var base:=Color("#4b625b").lerp(Color("#69796f"),clampf(h*.36,0,1))
                if h<.23:base=Color("#777d6f")
                st.set_color(base.darkened(rng.randf_range(0,.065)))
                st.add_vertex(Vector3(xx,h,zz))
    st.generate_normals()
    var land:=MeshInstance3D.new();land.mesh=st.commit();var m:=material(Color.WHITE);m.vertex_color_use_as_albedo=true;land.material_override=m;world.add_child(land)
    var sea:=PlaneMesh.new();sea.size=Vector2(180,180)
    var n:=MeshInstance3D.new();n.mesh=sea;world.add_child(n);n.position.y=-.12
    water_mat=ShaderMaterial.new();water_mat.shader=preload("res://shaders/ocean_live.gdshader");n.material_override=water_mat
    # Ground area and generic test installation, not an actual system replica.
    box(Vector3(-19,.55,12),Vector3(7,.5,6),Color("#626d6a"))
    box(Vector3(-19,.83,12),Vector3(5,.12,4),Color("#384b4e"))
    for j in range(4):
        box(Vector3(-19.0+(j%2)*.75-.375,1.12,12.0+floor(j/2.)*.75-.375),Vector3(.58,.65,.58),Color("#8c9b95"))
    box(Vector3(-23,1.3,9),Vector3(3.2,1.4,2.8),Color("#84928b"))
    box(Vector3(-23,2.05,9),Vector3(3.4,.15,3),Color("#515e5c"))
    for i in range(9):
        box(Vector3(-19+i*.55,.85,14.4),Vector3(.29,.025,.13),Color("#c6c2a6"))
    for i in range(52):
        var x=rng.randf_range(-43,-9);var z=rng.randf_range(-30,34)
        if Vector2(x+19,z-12).length()<8:continue
        var s=rng.randf_range(.35,.8)
        var tree:=MeshInstance3D.new();var cone:=CylinderMesh.new();cone.top_radius=.04;cone.bottom_radius=s*.6;cone.height=s*1.7;cone.radial_segments=7;tree.mesh=cone;tree.material_override=material(Color("#314c40"));world.add_child(tree);tree.position=Vector3(x,1.1,z)
func run()->void:
    root.size=Vector2i(2560,1440)
    world=Node3D.new();root.add_child(world)
    var env:=WorldEnvironment.new();env.environment=Environment.new();env.environment.background_mode=Environment.BG_COLOR;env.environment.background_color=Color("#142d3c");env.environment.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR;env.environment.ambient_light_color=Color("#a8c1cc");env.environment.ambient_light_energy=.7;world.add_child(env)
    var sun:=DirectionalLight3D.new();sun.rotation_degrees=Vector3(-48,-35,0);sun.light_energy=1.12;sun.shadow_enabled=true;world.add_child(sun)
    terrain()
    fx=load("res://VolumetricProjectileFX.gd").new();world.add_child(fx)
    target=Node3D.new();world.add_child(target)
    box(Vector3.ZERO,Vector3(.25,.22,1.5),Color("#b9bfc2"),target)
    box(Vector3.ZERO,Vector3(1.7,.095,.34),Color("#9aa5a9"),target)
    box(Vector3(0,.12,.55),Vector3(.62,.08,.23),Color("#a0abad"),target)
    cam=Camera3D.new();cam.projection=Camera3D.PROJECTION_ORTHOGONAL;cam.size=40;world.add_child(cam);cam.position=Vector3(8,49,56);cam.look_at(Vector3(-1,4,0));cam.make_current()
    var hud:=CanvasLayer.new();root.add_child(hud)
    panel(hud,Vector2(24,22),Vector2(2512,76))
    text_at(hud,"FOGLINE  /  VEILLE SATELLITAIRE",Vector2(46,39),34,Color("#a6f1db"))
    text_at(hud,"F3 OPÉRATIONNEL   •   1×",Vector2(1740,41),31,Color("#c7dbdc"))
    panel(hud,Vector2(28,125),Vector2(660,155))
    text_at(hud,"BANC VFX  /  SOL-AIR",Vector2(50,148),30,Color("#b9e8dc"))
    text_at(hud,"Traînée 3D · interception",Vector2(50,190),25,Color("#c4d2d3"))
    text_at(hud,"Animation scénarisée, hors simulation",Vector2(50,231),23,Color("#e4c49e"))
    panel(hud,Vector2(28,1235),Vector2(2504,174))
    text_at(hud,"ESSAI 03 / VOLUME",Vector2(54,1253),31,Color("#a6f1db"))
    label=text_at(hud,"",Vector2(54,1304),28,Color("#c7dbdc"))
    status=text_at(hud,"",Vector2(1500,1282),35,Color("#f1cf9d"))
    var source_label=text_at(hud,"◇  BATTERIE TEST",Vector2.ZERO,24,Color("#a6f1db"))
    var target_label=text_at(hud,"◇  CIBLE TEST",Vector2.ZERO,24,Color("#efc198"))
    var folder:=ProjectSettings.globalize_path("res://../volumetric_frames");DirAccess.make_dir_recursive_absolute(folder)
    for i in range(96):
        var t:=float(i)/12.
        fx.update_at(t)
        target.position=fx.destination+Vector3(maxf(0,fx.END-t)*1.25,0,-maxf(0,fx.END-t)*.65)
        target.rotation.y=-.8;target.visible=t<fx.END
        source_label.position=cam.unproject_position(fx.origin)+Vector2(-120,65)
        target_label.position=cam.unproject_position(target.position)+Vector2(24,-35)
        target_label.visible=t<fx.END
        water_mat.set_shader_parameter("ocean_time",t)
        label.text="T+ %05.2f s  |  QHD  |  VFX ARTISTIQUES"%t
        status.text="EN VEILLE" if t<fx.START else "MISSILE EN VOL" if t<fx.END else "INTERCEPTION / VFX"
        await process_frame
        await RenderingServer.frame_post_draw
        var img:=root.get_texture().get_image()
        if img==null or img.get_size()!=Vector2i(2560,1440):quit(1);return
        if img.save_jpg(folder+"/frame-%03d.jpg"%i,.95)!=OK:quit(1);return
        print("FRAME ",i," ",t)
    quit(0)
