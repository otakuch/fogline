extends SceneTree
var count:=0
var failures:=0
var scene
var chart
var country:="FR"
var rendered:=false
var timings:Array[float]=[]
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    count+=1
    print(("PASS " if v else "FAIL ")+msg)
    if not v:failures+=1
func until(fn:Callable,ms:=10000)->bool:
    var start:=Time.get_ticks_msec()
    while Time.get_ticks_msec()-start<ms:
        if fn.call():return true
        await create_timer(.05).timeout
    return false
func mouse(p:Vector2,k:int,down:bool,shift:=false,double:=false)->void:
    var e:=InputEventMouseButton.new()
    e.position=p
    e.global_position=p
    e.button_index=k
    e.pressed=down
    e.shift_pressed=shift
    e.double_click=double
    root.push_input(e,true)
func move(p:Vector2)->void:
    var e:=InputEventMouseMotion.new()
    e.position=p
    e.global_position=p
    root.push_input(e,true)
func key(k:int,ctrl:=false)->void:
    var e:=InputEventKey.new()
    e.keycode=k
    e.ctrl_pressed=ctrl
    e.pressed=true
    root.push_input(e,true)
func click(p:Vector2,k:=1,shift:=false)->void:
    mouse(p,k,true,shift);mouse(p,k,false,shift)
func press_menu(title:String)->bool:
    for b in chart.items.get_children():
        if b is Button and b.text==title and not b.disabled:
            click(b.get_global_rect().get_center());return true
    return false
func capture(name:String)->void:
    if not rendered:return
    await process_frame
    await RenderingServer.frame_post_draw
    var img:=root.get_texture().get_image()
    check(img.get_size()==Vector2i(2560,1440),"render "+name+" exactly QHD")
    if img.get_size()==Vector2i(2560,1440):
        var path:=OS.get_environment("FOGLINE_QA_OUT")+"/QHD-"+country+"-"+name+".png"
        check(img.save_png(path)==OK,"capture "+name)
func sample_frames(name:String)->void:
    if not rendered:return
    var a:Array[float]=[]
    for i in 12:
        var start:=Time.get_ticks_usec()
        await RenderingServer.frame_post_draw
        var ms:float=(Time.get_ticks_usec()-start)/1000.
        if i>0:a.append(ms)
    a.sort()
    print("RENDER SAMPLE ",name," med_ms=",a[a.size()/2]," p95_ms=",a[ceili(.95*a.size())-1]," samples=",a.size()," draw_calls=",Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
func advance_to(target:float)->bool:
    if scene.pause_reasons.has("native-user"):
        scene.toggle_engine_pause()
        await until(func():return not scene.pause_reasons.has("native-user"))
    var start:=Time.get_ticks_msec()
    while float(scene.last_snapshot.get("time",0))<target and Time.get_ticks_msec()-start<30000:
        if scene.crisis_console.visible:
            var id:String=scene.crisis_console.current_id
            scene.crisis_console.close_current()
            await until(func():return not scene.crisis_console.visible or scene.crisis_console.current_id!=id)
        else:await create_timer(.15).timeout
    if not scene.pause_reasons.has("native-user"):scene.toggle_engine_pause()
    await until(func():return scene.pause_reasons.has("native-user"))
    for i in 8:
        if not scene.crisis_console.visible:break
        var id:String=scene.crisis_console.current_id
        scene.crisis_console.close_current()
        await until(func():return not scene.crisis_console.visible or scene.crisis_console.current_id!=id)
    return float(scene.last_snapshot.get("time",0))>=target and scene.last_snapshot.paused and not scene.crisis_console.visible

func run()->void:
    root.size=Vector2i(2560,1440)
    rendered=DisplayServer.get_name()!="headless"
    print("DISPLAY ",DisplayServer.get_name()," root=",root.size," GPU=",RenderingServer.get_video_adapter_name())
    scene=load("res://Main.tscn").instantiate()
    root.add_child(scene)
    chart=scene.chart
    var ok:=await until(func():return scene.terrain_loaded and not scene.last_snapshot.is_empty(),30000)
    check(ok,"live snapshot");if not ok:
        print("DEBUG terrain=",scene.terrain_loaded," snapshot=",scene.last_snapshot.size()," connected=",scene.connected_live," label=",scene.connection_label.text," request=",scene.snapshot_request.get_http_client_status()," terrain_req=",scene.terrain_request.get_http_client_status())
        quit(1);return
    country=scene.last_snapshot.country
    check(root.get_visible_rect().size==Vector2(2560,1440),"QHD logical viewport")
    check(chart.pointers.textures.size()==12,"12 original cursor textures")
    for p in chart.pointers.textures:
        chart.pointers.use(p)
        check(chart.pointers.current==p,"cursor "+p)
    check(scene.crisis_console.visible,"initial crisis")
    mouse(Vector2(1280,720),2,true);move(Vector2(1470,710));mouse(Vector2(1470,710),2,false)
    check(chart.gesture=="","crisis prevents orbital input")
    for i in 8:
        if not scene.crisis_console.visible:break
        var prev:String=scene.crisis_console.current_id
        scene.crisis_console.close_current()
        await until(func():return not scene.crisis_console.visible or prev!=scene.crisis_console.current_id)
    check(not scene.crisis_console.visible,"initial dossiers acknowledged")
    scene.reduced_motion=true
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
    mouse(rect.position,1,true);move(rect.end)
    check(chart.gesture=="box","rectangle gesture")
    await capture("rectangle")
    mouse(rect.end,1,false)
    check(chart.group_ids.size()==ships.size(),"rectangle selects owned surface units")
    var group:Array=chart.group_ids.duplicate()
    await process_frame
    key(KEY_2,true)
    check(chart.saved_groups.get(2,[])==group,"Ctrl+2 stores selection")
    var id:String=group[0]
    click(chart.screen(scene.map_position(chart.unit(id))))
    check(chart.group_ids.is_empty(),"single selection clears group")
    key(KEY_2)
    check(chart.group_ids==group,"2 recalls group")
    check(scene.last_snapshot.units.all(func(u):return not u.has("navigation") and not u.has("formation")),"selection issues no navigation")
    key(KEY_C)
    check(scene.following_group and scene.camera_pivot().distance_to(center)<.03,"C follows group centre")
    var start:Vector3=scene.camera.position
    for j in 3:
        var c:=Vector2(1280,720)
        mouse(c,2,true);move(c+Vector2(TAU/3/.006,0));mouse(c+Vector2(TAU/3/.006,0),2,false)
    check(scene.camera.position.distance_to(start)<.03,"360 degree orbit returns to same pose")
    check(not chart.shield.visible,"orbit never opens menu")
    key(KEY_N)
    check(absf(scene.camera.position.x-scene.camera_pivot().x)<.02,"north up")
    var cursor:=Vector2(1550,700)
    var world:Vector3=chart.sea(cursor)
    var old_zoom:float=scene.zoom_value
    mouse(cursor,MOUSE_BUTTON_WHEEL_UP,true)
    check(scene.zoom_value>old_zoom and scene.zoom_value<old_zoom+1,"fractional wheel zoom")
    check(chart.sea(cursor).distance_to(world)<.06,"cursor anchored zoom")
    check(chart.group_ids==group,"zoom preserves group")
    for i in 4:
        scene.apply_camera(i,true)
        check(scene.level==i and chart.group_ids==group,"camera F%d preserves group"%(i+1))
        check(scene.sensor_disc.visible==(i!=3),"sensor disc F%d"%(i+1))
        if i in [0,2,3]:
            if i==3:scene.orbit(Vector2(96,-10))
            await capture("F%d"%(i+1))
            await sample_frames("F%d"%(i+1))
    scene.reduced_motion=false
    key(KEY_F2)
    check(scene.transition_active,"animated preset transition")
    check(await until(func():return not scene.transition_active,15000),"transition settles")
    scene.reduced_motion=true
    scene.apply_camera(1,true)
    scene.change_pivot(false,center)
    key(KEY_N)
    var primary:Dictionary=chart.unit(group[0])
    var p1:Vector2=chart.screen(scene.map_position({"x":primary.x-10,"y":primary.y}))
    var p2:Vector2=chart.screen(scene.map_position({"x":primary.x-22,"y":primary.y+12}))
    var p3:Vector2=chart.screen(scene.map_position({"x":primary.x-34,"y":primary.y+4}))
    click(p1,1,true);click(p2,1,true);click(p3,1,true)
    check(await until(func():return chart.draft.size()==3 and chart.draft_preview.get("ok",false)), "multi-waypoint preview")
    await capture("route")
    key(KEY_ENTER)
    check(await until(func():return chart.draft.is_empty() and scene.last_snapshot.units.filter(func(u):return u.has("navigation")).size()==ships.size()),"route confirmed all navs")
    check(scene.last_snapshot.paused,"planning preserves pause")
    scene.toggle_engine_pause()
    check(await until(func():return scene.last_snapshot.units.any(func(u):return u.get("navigation",{}).get("index",0)>0),35000),"live route progresses")
    check(await until(func():return scene.last_snapshot.units.all(func(u):return not u.has("navigation")),50000),"live route completes")
    scene.toggle_engine_pause()
    check(await until(func():return scene.last_snapshot.paused),"pause after route")
    check(await advance_to(maxf(35.,float(scene.last_snapshot.time)+8.)),"convoy advances beyond port for formation test")
    scene.change_pivot(true,Vector3.ZERO,true)
    key(KEY_N)
    for mode_name in ["ligne de front","échelon","personnalisée"]:
        var good:=false
        for attempt in 3:
            var pt:Vector2=chart.screen(scene.map_position(chart.unit(id)))
            click(pt,2)
            var opened:=await until(func():return chart.shield.visible and scene.pause_reasons.has("native-menu"))
            check(opened,"menu pause "+mode_name)
            if not opened:quit(1);return
            check(root.get_visible_rect().encloses(chart.menu.get_global_rect()),"menu within QHD")
            check(press_menu("Escorte • "+mode_name),"preview button "+mode_name)
            check(await until(func():return not chart.formation_busy and not chart.formation_preview.is_empty()),"preview response")
            print("PREVIEW ",mode_name," ",chart.formation_preview.get("reason","ok"))
            if chart.formation_preview.get("ok",false) or mode_name=="personnalisée":
                good=true
                break
            check(chart.formation_confirm.disabled and chart.formation_preview.has("reason"),"unsafe coastal station refused with explanation")
            key(KEY_ESCAPE)
            check(await until(func():return not chart.shield.visible and not scene.pause_reasons.has("native-menu")),"refusal leaves no invisible menu pause")
            check(await advance_to(float(scene.last_snapshot.time)+12.),"advance convoy before retry")
            scene.change_pivot(true,Vector3.ZERO,true)
        check(good,"formation preview reached")
        if not good:quit(1);return
        if mode_name=="personnalisée":
            # Use actual SpinBox inputs and engine recalc, not direct mutation.
            var spins:Array=chart.items.find_children("*","SpinBox",true,false)
            check(spins.size()==group.size()*2,"custom controls per vessel")
            for i in group.size():
                spins[i*2].value=36 if i==0 else -10
                spins[i*2+1].value=0 if i==0 else (-31 if i==1 else 31)
            check(await until(func():return not chart.formation_busy and chart.formation_preview.get("ok",false)),"custom offsets recalculate")
        check(chart.formation_preview.get("ok",false),mode_name+" plan valid")
        if not chart.formation_preview.get("ok",false):quit(1);return
        check(chart.formation_preview.plans.all(func(p):return chart.map_rect().has_point(chart.screen(scene.map_position(p.target)))),"all planned stations visible")
        check(scene.last_snapshot.units.all(func(u):return u.get("formation",{}).get("mode","")!=chart.formation_mode),"preview not committed")
        await capture("formation-"+str(chart.formation_mode))
        check(press_menu("Confirmer l’ordre"),"confirm formation")
        var mode:String={"ligne de front":"line","échelon":"echelon","personnalisée":"custom"}[mode_name]
        check(await until(func():return scene.last_snapshot.units.filter(func(u):return u.get("formation",{}).get("mode")==mode).size()==ships.size()),"all ships assigned "+mode)
        check(scene.pause_reasons.has("native-user") and not scene.pause_reasons.has("native-menu"),"independent pause maintained")
    scene.toggle_engine_pause()
    check(await until(func():return not scene.last_snapshot.paused),"resume formation")
    var prior:Dictionary=chart.unit(id).duplicate(true)
    check(await until(func():return scene.map_position(chart.unit(id)).distance_to(scene.map_position(prior))>.02,15000),"formation moves")
    scene.toggle_engine_pause()
    check(await until(func():return scene.last_snapshot.paused),"pause")
    key(KEY_2)
    check(scene.fleet_summary.text.contains("3 sélectionné") or scene.fleet_summary.text.contains(str(group.size())+" sélectionné"),"fleet summary")
    check(scene.fleet_rows.get_child_count()==group.size()*2,"fleet individual statuses")
    scene.apply_camera(2,true)
    scene.open_inspector()
    check(scene.inspect_panel.visible and scene.inspect_id==scene.selected_unit,"inspection opens on owned asset")
    check(scene.inspect_pivot.get_child_count()==1,"inspection uses runtime model")
    check(scene.inspect_stats.text.contains("Coque"),"inspection uses public stats")
    await capture("inspection")
    await sample_frames("inspection")
    key(KEY_ESCAPE)
    check(not scene.inspect_panel.visible and scene.inspect_id=="","escape closes inspection")
    check(scene.last_snapshot.paused,"inspection does not release pause")
    print("RESULT %d/%d"%[count-failures,count])
    scene.prepare_shutdown()
    await process_frame
    scene.queue_free();await process_frame
    quit(1 if failures else 0)
