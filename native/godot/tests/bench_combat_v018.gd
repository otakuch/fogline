extends SceneTree
# Same source fixture and render setup on both versions, no synthetic event.
func _initialize()->void:call_deferred("run")
func sample(scene:Node,name:String)->void:
    for i in 6:await RenderingServer.frame_post_draw
    var raw:Array[float]=[]
    var start:=Time.get_ticks_usec()
    for i in 26:
        await RenderingServer.frame_post_draw
        var now:=Time.get_ticks_usec()
        raw.append((now-start)/1000.);start=now
    raw.sort()
    print("BENCH ",JSON.stringify({"name":name,"samples":raw.size(),"p50":raw[raw.size()/2],"p95":raw[ceili(raw.size()*.95)-1],"qhd":root.size==Vector2i(2560,1440),"draw_calls":Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),"visible_volume_nodes":scene.weapon_fx.used,"render":RenderingServer.get_video_adapter_name()}))
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate();scene.offline_test=true;root.add_child(scene)
    var d:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/volumetric-combat-replay.json"))
    scene.ingest_terrain(d.terrain)
    var frames:Array=d.segments.back().frames
    scene.ingest(frames[0])
    for i in range(1,38):scene.ingest(frames[i])
    scene.crisis_console.hide()
    if "culling_enabled" in scene.weapon_fx:scene.weapon_fx.culling_enabled=true
    scene.apply_camera(3,true)
    scene.set_render_quality(0)
    scene.weapon_fx.draw_at(float(frames[37].time))
    await sample(scene,"F4-Eco-public-SAM")
    scene.set_render_quality(1)
    scene.weapon_fx.draw_at(float(frames[37].time))
    await sample(scene,"F4-Balanced-public-SAM")
    scene.apply_camera(2,true)
    scene.change_pivot(false,Vector3(715,0,443))
    scene.set_render_quality(0)
    scene.weapon_fx.draw_at(float(frames[37].time))
    await sample(scene,"F3-Eco-public-SAM")
    scene.prepare_shutdown();scene.queue_free();await process_frame
    quit()
