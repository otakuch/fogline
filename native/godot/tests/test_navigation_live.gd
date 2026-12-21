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
func until(fn:Callable,ms:=8000)->bool:
    var start:=Time.get_ticks_msec()
    while Time.get_ticks_msec()-start<ms:
        if fn.call():return true
        await create_timer(.05).timeout
    return false
func mouse(p:Vector2,k:int,down:bool,shift:=false)->void:
    var e:=InputEventMouseButton.new()
    e.position=p
    e.global_position=p
    e.button_index=k
    e.pressed=down
    e.shift_pressed=shift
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
func click(p:Vector2,k:=1,shift:=false)->void:
    mouse(p,k,true,shift);mouse(p,k,false,shift)
func press_menu(label:String)->bool:
    for b in chart.items.get_children():
        if b is Button and b.text==label:
            click(b.get_global_rect().get_center());return true
    return false
func run()->void:
    root.size=Vector2i(2560,1440)
    scene=load("res://Main.tscn").instantiate()
    root.add_child(scene)
    chart=scene.chart
    var ok:=await until(func():return scene.terrain_loaded and not scene.last_snapshot.is_empty(),20000)
    check(ok,"live snapshot");if not ok:quit(1);return
    scene.reduced_motion=true
    for i in 5:
        if not scene.crisis_console.visible:break
        var prev:String=scene.crisis_console.current_id
        scene.crisis_console.close_current()
        await until(func():return not scene.crisis_console.visible or prev!=scene.crisis_console.current_id)
    check(not scene.crisis_console.visible,"initial modals acknowledged")
    scene.apply_camera(1,true)
    var center:=Vector3.ZERO
    var ships:Array=scene.last_snapshot.units.filter(func(u):return u.surface)
    for u in ships:center+=scene.map_position(u)
    center/=ships.size()
    scene.change_pivot(false,center)
    await process_frame
    var rect:=Rect2(chart.screen(scene.map_position(ships[0])),Vector2.ZERO)
    for u in ships:rect=rect.expand(chart.screen(scene.map_position(u)))
    rect=rect.grow(34)
    print("selection rectangle ",rect)
    mouse(rect.position,1,true);move(rect.end)
    check(chart.gesture=="box","drag on empty water creates selection box")
    mouse(rect.end,1,false)
    check(chart.group_ids.size()==ships.size(),"rectangle selects all controlled ships")
    check(chart.group_ids.all(func(id):return chart.unit(id).surface),"no neutral or air units")
    check(scene.last_snapshot.units.all(func(u):return not u.has("navigation")),"selection sends no route")
    var primary:Dictionary=chart.unit(chart.group_ids[0])
    var p1:Vector2=chart.screen(scene.map_position({"x":primary.x-10,"y":primary.y}))
    var p2:Vector2=chart.screen(scene.map_position({"x":primary.x-22,"y":primary.y+12}))
    var p3:Vector2=chart.screen(scene.map_position({"x":primary.x-34,"y":primary.y+4}))
    print("points ",p1," ",p2," ",p3)
    click(p1,1,true);click(p2,1,true);click(p3,1,true)
    check(chart.draft.size()==3,"three shift clicks staged")
    check(await until(func():return not chart.draft_busy and chart.draft_preview.get("ok",false)),"group route preview received")
    check(chart.draft_preview.plans.size()==ships.size(),"all selected routes previewed")
    check(scene.last_snapshot.units.all(func(u):return not u.has("navigation")),"draft untouched simulation")
    key(KEY_BACKSPACE)
    check(await until(func():return chart.draft.size()==2 and not chart.draft_busy and chart.draft_preview.get("ok",false)),"backspace removes one point")
    key(KEY_ESCAPE);check(chart.draft.is_empty(),"escape discards draft")
    click(p1,1,true);click(p2,1,true);click(p3,1,true)
    check(await until(func():return not chart.draft_busy and chart.draft_preview.get("ok",false)),"rebuild preview")
    key(KEY_ENTER)
    check(await until(func():return chart.draft.is_empty() and scene.last_snapshot.units.filter(func(u):return u.has("navigation")).size()==ships.size()),"enter commits all paths")
    check(scene.last_snapshot.paused,"planning preserves pause")
    check(ships.all(func(u):return chart.unit(u.id).x==u.x and chart.unit(u.id).y==u.y),"no relocation")
    var group:Array=chart.group_ids.duplicate()
    for i in [0,2,1]:
        scene.apply_camera(i,true)
        check(chart.group_ids==group,"group preserved F%d"%(i+1))
    # Initial convoy is near the coast. If a formation cannot fit, no partial order may be accepted.
    var pt:Vector2=chart.screen(scene.map_position(primary))
    click(pt,2)
    check(await until(func():return chart.shield.visible and scene.pause_reasons.has("native-menu")),"group context holds pause")
    check(root.get_visible_rect().encloses(chart.menu.get_global_rect()),"menu within QHD")
    check(press_menu("Escorte • périmètre"),"formation control present")
    check(await until(func():return not chart.formation_busy and not chart.formation_preview.is_empty()),"ring preview settled")
    var ring_reason:String=str(chart.formation_preview.get("reason",""))
    if chart.formation_preview.get("ok",false):
        check(press_menu("Confirmer l’ordre"),"ring confirm")
    else:
        chart.tell(str(chart.formation_preview.get("reason","")))
        key(KEY_ESCAPE)
    check(await until(func():return not chart.shield.visible and not chart.menu_busy and not scene.pause_reasons.has("native-menu")),"formation request settled")
    var formed:bool=scene.last_snapshot.units.filter(func(u):return u.get("formation",{}).get("mode")=="ring").size()==ships.size()
    check(formed or (scene.last_snapshot.units.filter(func(u):return u.has("navigation")).size()==ships.size() and ring_reason.contains("poste inaccessible")),"safe ring assignment or atomic coast refusal")
    check(scene.pause_reasons.has("native-user"),"user pause preserved")
    if not formed:
        scene.toggle_engine_pause()
        check(await until(func():return scene.last_snapshot.units.any(func(u):return u.get("navigation",{}).get("index",0)>0),15000),"real route progresses")
        check(await until(func():return scene.last_snapshot.units.all(func(u):return not u.has("navigation")),30000),"all route legs complete")
        scene.toggle_engine_pause()
        check(await until(func():return scene.last_snapshot.paused),"pause after route")
    pt=chart.screen(scene.map_position(chart.unit(primary.id)))
    click(pt,2)
    check(await until(func():return chart.shield.visible and scene.pause_reasons.has("native-menu")),"reopen context")
    check(press_menu("Escorte • colonne"),"column control present")
    check(await until(func():return chart.formation_preview.get("ok",false)),"column preview")
    check(press_menu("Confirmer l’ordre"),"column confirm")
    check(await until(func():return scene.last_snapshot.units.filter(func(u):return u.get("formation",{}).get("mode")=="column").size()==ships.size()),"formation switch")
    var starting:Array=scene.last_snapshot.units.duplicate(true)
    scene.toggle_engine_pause()
    check(await until(func():return not scene.last_snapshot.paused),"resume")
    check(await until(func():return starting.filter(func(u):return u.surface).any(func(u):return absf(chart.unit(u.id).x-u.x)>.05 or absf(chart.unit(u.id).y-u.y)>.05)),"escorts physically move")
    scene.toggle_engine_pause()
    check(await until(func():return scene.last_snapshot.paused),"pause again")
    pt=chart.screen(scene.map_position(chart.unit(primary.id)))
    click(pt,2)
    check(await until(func():return chart.shield.visible and scene.pause_reasons.has("native-menu")),"open cancellation")
    check(press_menu("Annuler la navigation du groupe"),"cancel control")
    check(await until(func():return scene.last_snapshot.units.all(func(u):return not u.has("formation") and not u.has("navigation"))),"group order canceled")
    # Empty rectangle ending over a console panel must have no effect.
    mouse(rect.position,1,true);move(Vector2(155,350));mouse(Vector2(155,350),1,false)
    check(chart.group_ids==group,"panel release preserves selected group")
    var other_id:String=group[1]
    var other:Dictionary=chart.unit(other_id)
    var grab:Vector2=chart.screen(scene.map_position(other))
    var destination:Vector2=chart.screen(scene.map_position({"x":other.x-12,"y":other.y}))
    mouse(grab,1,true);move(destination)
    check(chart.gesture=="route" and chart.group_drag and chart.group_ids[0]==other_id,"group drag anchored on grabbed vessel")
    check(await until(func():return chart.preview.get("ok",false)),"group drag preview")
    mouse(destination,1,false)
    check(await until(func():return scene.last_snapshot.units.filter(func(u):return u.has("navigation")).size()==ships.size()),"group drag submitted")
    var end_point:Dictionary=chart.unit(other_id).navigation.points[0]
    check(absf(float(end_point.x)-float(other.x-12))<4,"grabbed vessel receives intended destination")
    click(pt)
    check(chart.group_ids.is_empty(),"single click exits group")
    print("RESULT %d/%d"%[count-failures,count])
    scene.prepare_shutdown()
    await process_frame
    scene.queue_free();await process_frame
    quit(1 if failures else 0)
