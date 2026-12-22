extends SceneTree
var n:=0
var bad:=0
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    n+=1;print(("PASS " if v else "FAIL ")+msg)
    if not v:bad+=1
func until(fn:Callable,ms:=20000)->bool:
    var start:=Time.get_ticks_msec()
    while Time.get_ticks_msec()-start<ms:
        if fn.call():return true
        await create_timer(.05).timeout
    return false
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate();root.add_child(scene)
    var ok:=await until(func():return scene.terrain_loaded and not scene.last_snapshot.is_empty(),40000)
    check(ok,"live snapshot connected")
    if not ok:quit(1);return
    for i in range(8):
        if not scene.crisis_console.visible:break
        var prev:String=scene.crisis_console.current_id
        scene.crisis_console.close_current()
        await until(func():return not scene.crisis_console.visible or scene.crisis_console.current_id!=prev)
    if not scene.last_snapshot.get("pauseCauses",[]).has("native-user"):
        scene.toggle_engine_pause()
    check(await until(func():return scene.last_snapshot.get("pauseCauses",[]).has("native-user") and not scene.command_inflight),"real engine player pause held")
    var before:Dictionary=scene.last_snapshot.duplicate(true)
    scene.apply_camera(3,true);await process_frame
    scene.photo_button.pressed.emit()
    check(scene.photo_mode and not scene.hud.visible,"photo control opens in actual session")
    var attempt:Dictionary={"action":"chart_move","unit":scene.selected_unit,"x":0.,"y":0.,"run":before.runId}
    scene.send_intent(attempt)
    check(not scene.command_inflight,"photo blocks order transmission")
    if DisplayServer.get_name()!="headless":
        scene.save_photo()
        check(await until(func():return not scene.photo_capture_busy,20000),"F12 photo write completed")
        var image:=Image.load_from_file(scene.photo_last_path)
        check(image!=null and not image.is_empty() and image.get_size()==Vector2i(2560,1440),"saved actual QHD PNG")
        if image!=null and not image.is_empty():image.save_png(OS.get_environment("FOGLINE_QA_OUT")+"/QHD-photo-live.png")
    scene.leave_photo()
    scene.replay_button.pressed.emit()
    check(scene.replay.visible and not scene.chart.enabled(),"replay opens and disables chart in live paused session")
    scene.send_intent(attempt);check(not scene.command_inflight,"replay blocks order transmission")
    scene.replay.close_button.pressed.emit()
    check(not scene.replay.visible and scene.hud.visible,"replay closes normally")
    check(scene.last_snapshot.get("pauseCauses",[]).has("native-user") and scene.last_snapshot.time==before.time,"user pause preserved throughout")
    scene.toggle_engine_pause()
    check(await until(func():return not scene.last_snapshot.get("pauseCauses",[]).has("native-user")),"user can resume afterwards")
    scene.prepare_shutdown();scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
