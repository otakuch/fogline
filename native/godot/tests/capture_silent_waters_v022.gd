extends SceneTree
func _initialize()->void:call_deferred("run")
func read_json(name:String)->Dictionary:
    return JSON.parse_string(FileAccess.get_file_as_string("res://tests/"+name+".json"))
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    scene.ingest_terrain(read_json("silent-terrain"))
    scene.ingest(read_json("silent-ui"))
    scene.crisis_console.hide()
    await process_frame
    await RenderingServer.frame_post_draw
    for i in 4:await RenderingServer.frame_post_draw
    var image:=root.get_texture().get_image()
    var path:=OS.get_environment("FOGLINE_QA_OUT")+"/silent-waters-qhd.png"
    print("RENDER ",DisplayServer.get_name()," ",RenderingServer.get_video_adapter_name()," ",image.get_size())
    if image.get_size()!=Vector2i(2560,1440) or image.save_png(path)!=OK:quit(1);return
    print("PROFILE RECT ",scene.acoustic_profile.get_global_rect())
    var timings:Array[float]=[]
    for i in 12:
        var start:=Time.get_ticks_usec()
        await RenderingServer.frame_post_draw
        timings.append((Time.get_ticks_usec()-start)/1000.0)
    timings.sort()
    print("FRAME SAMPLE software ms median=",timings[6]," p95=",timings[11]," n=",timings.size())
    print("RESULT 1/1")
    scene.queue_free();await process_frame;quit()
