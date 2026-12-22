extends SceneTree
var scene
var checks:=0
var failures:=0
var country:="FR"
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    checks+=1
    print(("PASS " if v else "FAIL ")+msg)
    if not v:failures+=1
func until(fn:Callable,ms:=20000)->bool:
    var start:=Time.get_ticks_msec()
    while Time.get_ticks_msec()-start<ms:
        if fn.call():return true
        await create_timer(.05).timeout
    return false
func sample(name:String,n:int)->void:
    var a:Array[float]=[]
    for i in n+1:
        var start:=Time.get_ticks_usec()
        await RenderingServer.frame_post_draw
        if i>0:a.append((Time.get_ticks_usec()-start)/1000.)
    a.sort()
    print("RENDER SAMPLE ",name," med_ms=",a[a.size()/2]," p95_ms=",a[ceili(.95*a.size())-1]," samples=",a.size()," draw_calls=",Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)," static_memory_bytes=",Performance.get_monitor(Performance.MEMORY_STATIC))
func capture(name:String)->void:
    await process_frame
    await RenderingServer.frame_post_draw
    var im:=root.get_texture().get_image()
    check(im.get_size()==Vector2i(2560,1440),"actual QHD image "+name)
    check(im.save_png(OS.get_environment("FOGLINE_QA_OUT")+"/QHD-"+country+"-"+name+".png")==OK,"capture "+name)
func run()->void:
    root.size=Vector2i(2560,1440)
    print("DISPLAY ",DisplayServer.get_name()," root=",root.size," GPU=",RenderingServer.get_video_adapter_name())
    check(DisplayServer.get_name()!="headless","actual rendering driver")
    scene=load("res://Main.tscn").instantiate()
    root.add_child(scene)
    var ok:=await until(func():return scene.terrain_loaded and not scene.last_snapshot.is_empty(),40000)
    check(ok,"real live data")
    if not ok:quit(1);return
    country=scene.last_snapshot.country
    var quality:=clampi(int(OS.get_environment("FOGLINE_BENCH_QUALITY")) if OS.has_environment("FOGLINE_BENCH_QUALITY") else 1,0,2)
    scene.set_render_quality(quality)
    print("QUALITY ",quality)
    for i in 8:
        if not scene.crisis_console.visible:break
        var prev:String=scene.crisis_console.current_id
        scene.crisis_console.close_current()
        await until(func():return not scene.crisis_console.visible or scene.crisis_console.current_id!=prev)
    scene.reduced_motion=false
    scene.apply_camera(2,true)
    scene.change_pivot(true)
    await process_frame
    var left:Rect2=scene.objectives_panel.get_global_rect()
    var right:Rect2=scene.right_panel.get_global_rect()
    check(root.get_visible_rect().encloses(left) and root.get_visible_rect().encloses(right) and not left.intersects(right),"main QHD panels fit")
    check(scene.fleet_panel.get_global_rect().size.x<=left.size.x,"fleet console fits left column")
    scene.open_inspector()
    check(scene.inspect_panel.visible and scene.inspect_grid.mesh!=null,"inspection orbit grid and actual model")
    var a:Vector3=scene.inspect_camera.position
    var ev:=InputEventMouseMotion.new();ev.button_mask=MOUSE_BUTTON_MASK_LEFT;ev.relative=Vector2(45,-10)
    scene.inspect_input(ev)
    check(scene.inspect_camera.position.distance_to(a)>.1,"inspection orbit changes pose")
    var radius:float=scene.inspect_camera.position.length()
    var wheel:=InputEventMouseButton.new()
    wheel.button_index=MOUSE_BUTTON_WHEEL_UP;wheel.pressed=true
    scene.inspect_input(wheel)
    check(scene.inspect_camera.position.length()<radius,"inspection wheel zoom")
    await capture("inspection-final")
    await sample("inspection-final",20)
    scene.close_inspector()
    var unit:Dictionary=scene.chart.unit(scene.selected_unit)
    var before:Vector3=scene.unit_model.position
    scene.send_intent({"action":"chart_move","unit":unit.id,"x":float(unit.x)-20,"y":unit.y,"run":scene.last_snapshot.runId})
    check(await until(func():return scene.chart.unit(unit.id).has("route")),"live path")
    scene.toggle_engine_pause()
    check(await until(func():return not scene.last_snapshot.paused),"real-time resume")
    check(await until(func():return scene.unit_model.position.distance_to(before)>.02,30000),"real-time movement")
    await capture("underway")
    await sample("underway-F3",20)
    # Close any newly arriving crisis before capturing the ship; do not bypass pause.
    for i in 8:
        if not scene.crisis_console.visible:break
        var prev:String=scene.crisis_console.current_id
        scene.crisis_console.close_current()
        await until(func():return not scene.crisis_console.visible or scene.crisis_console.current_id!=prev)
    scene.apply_camera(3,true)
    await process_frame
    check(scene.camera.projection==Camera3D.PROJECTION_PERSPECTIVE,"cinematic perspective")
    check(scene.models[scene.selected_unit].lod==2,"hero ship LOD2 in cinematic")
    check(not scene.crisis_console.visible,"cinematic view not obstructed by crisis")
    await capture("cinematic")
    await sample("cinematic-F4",20)
    print("RESULT %d/%d"%[checks-failures,checks])
    scene.prepare_shutdown()
    await process_frame
    scene.queue_free();await process_frame
    quit(1 if failures else 0)
