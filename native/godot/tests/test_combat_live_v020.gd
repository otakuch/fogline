extends SceneTree
# Original HC mission, only public controls. Optional local QA timing file in a
# separate harness. The actual combat window runs at the normal HC rate.
var n:=0
var bad:=0
var scene
var choices=["auth","repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"]
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    n+=1;print(("PASS " if v else "FAIL ")+msg)
    if not v:bad+=1
func until(fn:Callable,ms:=20000)->bool:
    var start:=Time.get_ticks_msec()
    while Time.get_ticks_msec()-start<ms:
        if fn.call():return true
        await create_timer(.07).timeout
    return false
func rate(nsteps:int)->void:
    var path:=OS.get_environment("FOGLINE_QA_SPEED_FILE")
    if path!="":
        var f:=FileAccess.open(path,FileAccess.WRITE)
        if f:f.store_string(str(nsteps));f.close()
func run()->void:
    if OS.get_environment("FOGLINE_QA_SPEED_FILE").is_empty():
        printerr("QA ONLY: set FOGLINE_QA_SPEED_FILE and launch bridge/qa-combat-server.cjs");quit(2);return
    root.size=Vector2i(2560,1440)
    scene=load("res://Main.tscn").instantiate();root.add_child(scene)
    scene.set_render_quality(0)
    var ok:=await until(func():return scene.terrain_loaded and not scene.last_snapshot.is_empty(),40000)
    check(ok,"real local HTTP connection")
    if not ok:quit(1);return
    check(scene.weapon_fx.animate_live and scene.weapon_fx.culling_enabled,"live animation and culling active")
    var assigned:=false;var requested:=false;var normal:=false
    var saw_event:=false;var saw_fx:=false;var clock_ok:=true
    var end:=Time.get_ticks_msec()+150000
    rate(120)
    while Time.get_ticks_msec()<end and not scene.last_snapshot.get("over",false):
        var s:Dictionary=scene.last_snapshot
        if float(s.time)>244. and not normal:
            normal=true;rate(3);scene.apply_camera(3,true)
            print("NORMAL COMBAT RATE T=",s.time)
        if scene.crisis_console.visible and scene.crisis_console.current_mode=="notice":
            var current:Dictionary=scene.crisis_console.current
            var id:String=scene.crisis_console.current_id
            var choice:Dictionary={}
            for opt in choices:
                for a in current.actions:
                    if a.id==opt and a.ok and (not a.confirmation or opt=="auth"):choice=a;break
                if not choice.is_empty():break
            if not choice.is_empty():
                scene.crisis_console.choose(choice)
                if choice.id=="auth":
                    check(scene.crisis_console.confirmation_option=="auth","authorization requires confirmation")
                    scene.crisis_console.choose(choice)
                    requested=true
                await until(func():return not scene.command_inflight)
                await create_timer(.2).timeout
            if scene.crisis_console.visible and scene.crisis_console.current_id==id:
                scene.crisis_console.close_current()
                await until(func():return not scene.crisis_console.visible or scene.crisis_console.current_id!=id)
        elif s.get("pauseCauses",[]).has("native-user"):
            scene.toggle_engine_pause()
            await until(func():return not scene.pause_reasons.has("native-user"))
        elif not assigned:
            if s.get("convoy",{}).get("commands",[]).any(func(a):return a.id=="esc" and a.ok):
                scene.send_intent({"action":"convoy_command","option":"esc"})
                await until(func():return not scene.command_inflight)
            else:assigned=true
        else:
            var fx=scene.weapon_fx
            clock_ok=clock_ok and fx.visual_time<=fx.last_time+.001
            if not s.get("weaponEvents",[]).is_empty():
                saw_event=true
                if fx.used>0 and fx.history.any(func(e):return e.stage=="resolve" and e.result=="intercepted"):
                    saw_fx=true
                    if DisplayServer.get_name()!="headless":
                        await RenderingServer.frame_post_draw
                        var im:=root.get_texture().get_image()
                        check(im.get_size()==Vector2i(2560,1440),"actual live QHD")
                        check(im.save_png(OS.get_environment("FOGLINE_QA_OUT")+"/QHD-v020-live-combat.png")==OK,"live capture saved")
                    var e:Dictionary=fx.latest_engagement(fx.visual_time)
                    check(not e.is_empty(),"live public engagement available for F6")
                    scene.toggle_engagement_camera()
                    check(scene.engagement_mode and scene.read_only_view(),"F6 follows real published engagement")
                    check(scene.engagement_point.distance_to(Vector3(float(e.point.x),0,float(e.point.y)))<.01,"F6 uses latest reported event coordinates")
                    fx.draw_at(fx.visual_time)
                    if DisplayServer.get_name()!="headless":
                        await RenderingServer.frame_post_draw
                        var shot:=root.get_texture().get_image()
                        check(shot.get_size()==Vector2i(2560,1440),"live F6 capture QHD")
                        check(shot.save_png(OS.get_environment("FOGLINE_QA_OUT")+"/QHD-v020-live-F6.png")==OK,"live F6 capture saved")
                    scene.leave_engagement_camera()
                    check(not scene.engagement_mode and scene.level==3,"leaving F6 restores prior view in live mission")
                    break
            await create_timer(.06).timeout
    check(assigned,"original escort orders assigned")
    check(requested,"defense authorization requested")
    check(normal,"actual combat rate restored")
    check(clock_ok,"visual clock never exceeds observed time")
    check(saw_event and saw_fx,"public live interception creates visible volumetric effect")
    check(scene.combat_feedback.dispatch_count>0,"original event audio dispatch")
    print("LIVE ",JSON.stringify({"time":scene.last_snapshot.time,"events":scene.last_snapshot.weaponEvents,"fx":scene.weapon_fx.used,"audio":scene.combat_feedback.dispatch_count}))
    scene.prepare_shutdown();scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
