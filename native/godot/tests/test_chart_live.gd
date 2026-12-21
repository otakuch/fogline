extends SceneTree
var count:=0
var failures:=0
var scene
var chart
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    count+=1
    print(("PASS " if v else "FAIL ")+msg)
    if not v:failures+=1
func until(fn:Callable,ms:=4500)->bool:
    var start:=Time.get_ticks_msec()
    while Time.get_ticks_msec()-start<ms:
        if fn.call():return true
        await create_timer(.05).timeout
    return false
func mouse(p:Vector2,k:int,down:bool)->void:
    var e:=InputEventMouseButton.new()
    e.position=p
    e.global_position=p
    e.button_index=k
    e.pressed=down
    root.push_input(e,true)
func move(p:Vector2)->void:
    var e:=InputEventMouseMotion.new()
    e.position=p
    e.global_position=p
    root.push_input(e,true)
func key(k:int)->void:
    var e:=InputEventKey.new()
    e.keycode=k
    e.pressed=true
    root.push_input(e,true)
func run()->void:
    root.size=Vector2i(2560,1440)
    scene=load("res://Main.tscn").instantiate()
    root.add_child(scene)
    chart=scene.chart
    var ok:=await until(func():return scene.terrain_loaded and not scene.last_snapshot.is_empty(),15000)
    check(ok,"live public data")
    if not ok:quit(1);return
    var c:=Vector2(1280,720)
    print("Viewport ",root.get_visible_rect()," HUD ",chart.size)
    check(chart.size.is_equal_approx(c*2),"QHD logical size")
    check(chart.pointers.textures.size()==12,"twelve SVG cursors loaded")
    check(scene.crisis_console.visible,"initial crisis")
    mouse(c,1,true);move(c+Vector2(220,0));mouse(c,1,false)
    check(chart.gesture=="" and not chart.shield.visible,"crisis blocks mouse")
    for i in 5:
        if not scene.crisis_console.visible:break
        var prev:String=scene.crisis_console.current_id
        scene.crisis_console.close_current()
        await until(func():return not scene.crisis_console.visible or prev!=scene.crisis_console.current_id)
    check(not scene.crisis_console.visible,"dossiers acknowledged")
    scene.reduced_motion=true
    scene.apply_camera(2,true)
    await process_frame
    var id:String=scene.selected_unit
    var pos:Vector3=scene.unit_model.position
    check(chart.pick(c)==id,"projected ship selectable")
    var sensor:float=scene.sensor_disc.scale.x
    for i in 4:
        scene.apply_camera(i,true)
        var before:Vector3=scene.camera.position
        mouse(c,2,true);move(c+Vector2(210,14));mouse(c+Vector2(210,14),2,false)
        check(before.distance_to(scene.camera.position)>1 and not chart.shield.visible,"F%d orbit without menu"%(i+1))
        check(chart.sea(c)!=null and chart.sea(c).distance_to(pos)<.02 and scene.selected_unit==id,"F%d stable pivot"%(i+1))
        check(scene.sensor_disc.scale.x==sensor and scene.sensor_disc.visible==(i!=3),"F%d sensor preserved"%(i+1))
    scene.apply_camera(2,true)
    key(KEY_N)
    var hull=scene.models[id]
    var bow:Vector2=chart.screen(hull.display.global_position-hull.display.global_basis.z*hull.length_on_map*.38)
    check(chart.pick(bow)==id,"F4 bow selectable")
    var start:Vector3=scene.camera.position
    for j in 3:
        mouse(c,2,true)
        var stop:=c+Vector2(TAU/3/.006,0)
        move(stop)
        mouse(stop,2,false)
    check(scene.camera.position.distance_to(start)<.02,"360 degrees without drift")
    key(KEY_N)
    check(absf(scene.camera.position.x-pos.x)<.01,"north up")
    mouse(c,3,true);move(c+Vector2(110,40));mouse(c+Vector2(110,40),3,false)
    var fixed:Vector3=scene.camera_pivot()
    check(not scene.following and fixed.distance_to(pos)>.5,"pan detaches")
    mouse(c,2,true);move(c+Vector2(140,0));mouse(c+Vector2(140,0),2,false)
    check(chart.sea(c).distance_to(fixed)<.02,"orbit around battlefield")
    mouse(c,4,true)
    check(scene.zoom_value>2 and scene.zoom_value<3 and chart.sea(c).distance_to(fixed)<.02,"continuous wheel retains battlefield pivot")
    key(KEY_C);key(KEY_N)
    check(scene.following and chart.sea(c).distance_to(pos)<.02,"recenter followed unit")
    scene.apply_camera(2,true)
    var far:=Vector2(2040,1230)
    mouse(far,2,true);mouse(far+Vector2(2,1),2,false)
    check(await until(func():return chart.shield.visible and scene.pause_reasons.has("native-menu")),"right click with jitter opens paused menu")
    check(root.get_visible_rect().encloses(chart.menu.get_global_rect()),"menu remains on screen")
    key(KEY_ESCAPE)
    check(await until(func():return not chart.shield.visible and not scene.pause_reasons.has("native-menu") and scene.pause_reasons.has("native-user")),"Escape keeps player pause")
    mouse(c,1,true);move(c+Vector2(3,0));mouse(c+Vector2(3,0),1,false)
    check(chart.gesture=="" and not chart.unit(id).has("route"),"minor jitter no route")
    var dest:=c+Vector2(-380,-24)
    mouse(c,1,true);move(dest)
    check(await until(func():return chart.preview.get("ok",false)),"live route preview")
    check(chart.pointers.current=="route" and not chart.unit(id).has("route"),"preview cursor without order")
    key(KEY_ESCAPE);mouse(dest,1,false)
    check(chart.gesture=="" and not chart.unit(id).has("route"),"Escape cancels drag")
    mouse(c,1,true);move(dest);mouse(Vector2(155,380),1,false)
    check(chart.gesture=="" and not chart.unit(id).has("route"),"release over panel cancelled")
    mouse(Vector2(155,380),2,true);mouse(Vector2(155,380),2,false)
    check(not chart.shield.visible,"no click through panel")
    mouse(c,1,true);move(dest);mouse(dest,2,true);mouse(dest,2,false);mouse(dest,1,false)
    check(chart.gesture=="" and not chart.shield.visible,"right click cancels drag")
    mouse(c,1,true);move(dest)
    check(await until(func():return chart.preview.get("ok",false)),"final drag preview")
    mouse(dest,1,false)
    check(await until(func():return chart.unit(id).has("route")),"drag issued route via HTTP")
    check(scene.unit_model.position==pos,"ship remains in place during pause")
    scene.change_pivot(false,fixed)
    scene.toggle_engine_pause()
    check(await until(func():return scene.unit_model.position.distance_to(pos)>.01),"ship underway")
    check(scene.camera_pivot()==fixed and chart.sea(c).distance_to(fixed)<.02,"free camera stable after movement")
    scene.toggle_engine_pause()
    await until(func():return scene.last_snapshot.paused)
    key(KEY_C)
    mouse(c,2,true);mouse(c,2,false)
    check(await until(func():return chart.shield.visible and scene.pause_reasons.has("native-menu")),"context on ship")
    for b in chart.items.get_children():
        if b is Button and b.text=="Annuler la navigation":
            var pt:Vector2=b.get_global_rect().get_center()
            mouse(pt,1,true);mouse(pt,1,false)
    check(await until(func():return not chart.unit(id).has("route") and not chart.shield.visible),"cancel from menu")
    var p:=c+Vector2(-320,48)
    mouse(p,2,true);mouse(p,2,false)
    check(await until(func():return chart.shield.visible and scene.pause_reasons.has("native-menu")),"menu on water")
    for b in chart.items.get_children():
        if b is Button and b.text=="Faire route ici":
            var pt:Vector2=b.get_global_rect().get_center()
            mouse(pt,1,true);mouse(pt,1,false)
    check(await until(func():return chart.formation_preview.get("ok",false)),"menu route preview")
    for b in chart.items.get_children():
        if b is Button and b.text=="Confirmer l’ordre":
            var pt:Vector2=b.get_global_rect().get_center()
            mouse(pt,1,true);mouse(pt,1,false)
    check(await until(func():return chart.unit(id).has("route") and not chart.shield.visible),"move from right click")
    var current:Dictionary=chart.unit(id).duplicate(true)
    mouse(c,1,true);move(p);root.focus_exited.emit();mouse(p,1,false)
    check(chart.gesture=="" and chart.unit(id).route==current.route,"focus loss cancels gesture")
    mouse(p,2,true);mouse(p,2,false)
    key(KEY_ESCAPE)
    check(await until(func():return not chart.menu_busy and not chart.menu_held and not chart.shield.visible and not scene.pause_reasons.has("native-menu")),"rapid escape resolves outstanding pause")
    print("RESULT %d/%d"%[count-failures,count])
    scene.prepare_shutdown()
    await process_frame
    scene.queue_free()
    await process_frame
    quit(1 if failures else 0)
