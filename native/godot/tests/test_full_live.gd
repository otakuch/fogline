extends SceneTree
# Automated public-information policy. No truth, no forced termination.
var checks:=0
var failures:=0
const OPTIONS=["repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"]
func _initialize()->void:call_deferred("run")
func check(ok:bool,msg:String)->void:
    checks+=1
    print(("PASS " if ok else "FAIL ")+msg)
    if not ok:failures+=1
func wait_until(predicate:Callable,timeout:float=8.0)->bool:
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
    var encountered:=0
    var assigned:=false
    var deadline:=Time.get_ticks_msec()+120000
    while Time.get_ticks_msec()<deadline and not scene.last_snapshot.get("over",false):
        var s:Dictionary=scene.last_snapshot
        if scene.crisis_console.visible and scene.crisis_console.current_mode=="notice":
            var current:Dictionary=scene.crisis_console.current
            var id:String=scene.crisis_console.current_id
            encountered+=1
            var choice:Dictionary={}
            for opt in OPTIONS:
                for a in current.actions:
                    if a.id==opt and a.ok and not a.confirmation:choice=a;break
                if not choice.is_empty():break
            if not choice.is_empty():
                scene.crisis_console.choose(choice)
                await create_timer(.65).timeout
            if scene.crisis_console.current_id==id and scene.crisis_console.visible:
                scene.crisis_console.close_current()
                await wait_until(func():return scene.last_snapshot.get("pendingCrisis")!=id)
        elif not assigned:
            var cmd:Array=s.get("convoy",{}).get("commands",[])
            var escort=cmd.filter(func(a):return a.id=="esc" and a.ok)
            if not escort.is_empty():
                scene.send_intent({"action":"convoy_command","option":"esc"})
                await create_timer(.65).timeout
            else:assigned=true
        elif s.get("pauseCauses",[]).has("native-user"):
            scene.toggle_engine_pause()
            await create_timer(.65).timeout
        else:await create_timer(.2).timeout
    var end:Dictionary=scene.last_snapshot
    check(end.get("over",false),"original engine reaches natural end through HTTP")
    check(encountered>0,"actual crisis modal(s) acknowledged by test agent")
    check(scene.crisis_console.current_mode=="debrief" and scene.crisis_console.visible,"real debrief shown automatically by Godot")
    check(scene.crisis_console.desc_label.text.contains(str(end.get("debrief",{}).get("score","—"))+" / 1000"),"actual score rendered in UI data")
    check(scene.move_button.disabled and scene.pause_button.disabled,"orders disabled after end")
    print("OUTCOME ",JSON.stringify({"country":end.get("country"),"seed":end.get("seed"),"time":end.get("time"),"encountered":encountered,"debrief":end.get("debrief"),"convoy":end.get("convoy")}))
    print("RESULT %d/%d"%[checks-failures,checks])
    quit(1 if failures else 0)
