extends SceneTree
var count:=0
var failures:=0
func _initialize()->void: call_deferred("run")
func check(ok:bool,msg:String)->void:
    count+=1
    print(("PASS " if ok else "FAIL ")+msg)
    if not ok: failures+=1
func wait_until(predicate:Callable,seconds:float=12.0)->bool:
    var start:=Time.get_ticks_msec()
    while Time.get_ticks_msec()-start<seconds*1000:
        if predicate.call():return true
        await create_timer(.1).timeout
    return false
func run()->void:
    var scene=load("res://Main.tscn").instantiate()
    root.add_child(scene)
    var connected:=await wait_until(func():return not scene.last_snapshot.is_empty() and scene.terrain_loaded)
    check(connected,"ASW HTTP and terrain")
    if not connected:quit(1);return
    check(scene.last_snapshot.mission=="asw","real ASW mission")
    check(scene.crisis_console.visible,"initial crisis")
    scene.crisis_console.close_current()
    check(await wait_until(func():return not scene.crisis_console.visible),"crisis acknowledged")
    scene.send_intent({"action":"select","unit":"ATL2-1"})
    check(await wait_until(func():return scene.selected_unit=="ATL2-1"),"aircraft selected via HTTP")
    check(scene.stock_label.visible and scene.stock_label.text.contains("64"),"real active inventory shown")
    var index:=-1
    for i in scene.order_selector.item_count:
        if scene.order_selector.get_item_metadata(i).id=="buoy":index=i
    check(index>=0,"buoy available in tactical menu")
    if index<0:quit(1);return
    scene.order_selector.select(index)
    scene.refresh_order_button()
    scene.execute_selected_order()
    check(scene.move_pending and scene.pending_order=="buoy","point order armed")
    var sea:Dictionary=scene.last_snapshot.units.filter(func(u):return u.id=="FREMM-1")[0]
    scene.move_pending=false
    scene.send_intent({"action":"unit_order","option":"buoy","unit":"ATL2-1","x":sea.x,"y":sea.y})
    check(await wait_until(func():return scene.connection_label.text=="Ordre transmis"),"buoy action transmitted")
    scene.send_intent({"action":"pause","enabled":false})
    var start:=Time.get_ticks_msec()
    var detected:=false
    var dropped:=false
    while Time.get_ticks_msec()-start<90000:
        var s:Dictionary=scene.last_snapshot
        if s.get("over",false):break
        if s.get("pendingCrisis")!=null and scene.crisis_console.visible and scene.command_request.get_http_client_status()==HTTPClient.STATUS_DISCONNECTED:
            var a:Dictionary={}
            for c in s.crises:
                if c.id==s.pendingCrisis:a=c;break
            var opts:Array=a.get("actions",[]).filter(func(x):return x.id=="seekall" and x.ok)
            if not opts.is_empty():
                scene.send_intent({"action":"crisis_action","crisis":a.id,"option":"seekall"})
                await create_timer(.6).timeout
            if scene.crisis_console.visible:scene.crisis_console.close_current()
        for u in s.get("units",[]):
            if u.id=="ATL2-1" and int(u.buoys.active)<64:dropped=true
        for t in s.get("tracks",[]):
            if t.get("asw") is Dictionary:
                scene.select_track(t.id)
                if scene.datum_mesh.mesh!=null:
                    detected=true
                    check(scene.detail_info.text.contains("Localisation"),"public localization rendered")
                    check(scene.detail_info.text.contains("Hostilité"),"separate affiliation rendered")
                    check(scene.datum_mesh.visible,"real engine datum cells rendered at F1")
                    scene.apply_camera(3,true)
                    check(not scene.datum_mesh.visible,"F4 suppresses tactical overlay")
                    scene.apply_camera(1,true)
                    check(scene.datum_mesh.visible,"F2 restores tactical overlay")
                    break
        if detected and dropped:break
        await create_timer(.15).timeout
    check(dropped,"real active buoy stock decreases")
    check(detected,"real public datum received")
    print("RESULT %d/%d"%[count-failures,count])
    scene.queue_free()
    await process_frame
    await create_timer(.4).timeout
    quit(1 if failures else 0)
