extends SceneTree
# Automated public-information policy only; no truth or forced finish.
var checks:=0
var failures:=0
const OPTIONS=["auth","repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"]
func _initialize()->void:call_deferred("run")
func check(ok:bool,msg:String)->void:
    checks+=1
    print(("PASS " if ok else "FAIL ")+msg)
    if not ok:failures+=1
func wait_until(predicate:Callable,timeout:float=12.0)->bool:
    var start:=Time.get_ticks_msec()
    while Time.get_ticks_msec()-start<timeout*1000:
        if predicate.call():return true
        await create_timer(.10).timeout
    return false
func run()->void:
    var scene=load("res://Main.tscn").instantiate()
    root.add_child(scene)
    check(await wait_until(func():return not scene.last_snapshot.is_empty() and scene.terrain_loaded),"real local HTTP connection")
    if failures:quit(1);return
    check(scene.stock_label.text.contains("Défense"),"selected own defense stock displayed")
    var encountered:=0
    var assigned:=false
    var auth:=0
    var confirmations:=0
    var events:=false
    var visible_tracks:=false
    var deadline:=Time.get_ticks_msec()+180000
    while Time.get_ticks_msec()<deadline and not scene.last_snapshot.get("over",false):
        var s:Dictionary=scene.last_snapshot
        if not s.get("defenseEvents",[]).is_empty() and scene.defense_label.visible:events=true
        for t in s.get("tracks",[]):
            if t.kind=="a" and not scene.find_track(t.id).is_empty():visible_tracks=true
        if scene.crisis_console.visible and scene.crisis_console.current_mode=="notice":
            var current:Dictionary=scene.crisis_console.current
            var id:String=scene.crisis_console.current_id
            encountered+=1
            var choice:Dictionary={}
            for opt in OPTIONS:
                for a in current.actions:
                    if a.id==opt and a.ok and (not a.confirmation or opt=="auth"):choice=a;break
                if not choice.is_empty():break
            if not choice.is_empty():
                scene.crisis_console.choose(choice)
                if choice.id=="auth":
                    check(scene.crisis_console.confirmation_option=="auth","first click asks confirmation")
                    check(s.defense.any(func(d):return d.crisis==id and d.authorization=="not_requested"),"before confirmation authority not granted")
                    confirmations+=1
                    scene.crisis_console.choose(choice)
                    check(await wait_until(func():return scene.last_snapshot.get("defense",[]).any(func(d):return d.crisis==id and d.authorization=="pending")),"confirmed order enters original authority delay")
                    auth+=1
                else:await create_timer(.75).timeout
            if scene.crisis_console.current_id==id and scene.crisis_console.visible:
                scene.crisis_console.close_current()
                await wait_until(func():return scene.last_snapshot.get("pendingCrisis")!=id)
        elif not assigned:
            var cmd:Array=s.get("convoy",{}).get("commands",[])
            var escort=cmd.filter(func(a):return a.id=="esc" and a.ok)
            if not escort.is_empty():
                scene.send_intent({"action":"convoy_command","option":"esc"})
                await create_timer(.75).timeout
            else:assigned=true
        elif s.get("pauseCauses",[]).has("native-user"):
            scene.toggle_engine_pause()
            await create_timer(.75).timeout
        else:await create_timer(.12).timeout
    var end:Dictionary=scene.last_snapshot
    check(end.get("over",false),"original engine reaches natural end through HTTP")
    check(auth>0 and confirmations==auth,"confirmed authorization actions in real UI")
    check(events,"genuine interception event displayed")
    check(visible_tracks,"actual detected aerial track displayed")
    check(scene.crisis_console.current_mode=="debrief" and scene.crisis_console.visible,"real debrief shown automatically")
    check(end.get("debrief",{}).get("success",false),"original engine declares victory")
    check(end.get("convoy",{}).get("arrived",0)==6 and end.get("convoy",{}).get("lost",-1)==0,"all six convoy ships arrived")
    check(scene.move_button.disabled and scene.pause_button.disabled,"orders disabled after end")
    print("OUTCOME ",JSON.stringify({"country":end.get("country"),"seed":end.get("seed"),"time":end.get("time"),"encountered":encountered,"debrief":end.get("debrief"),"convoy":end.get("convoy")}))
    print("RESULT %d/%d"%[checks-failures,checks])
    quit(1 if failures else 0)
