extends SceneTree
var count:=0
var failures:=0
func _initialize() -> void:call_deferred("run")
func check(ok:bool,msg:String)->void:
    count+=1
    print(("PASS " if ok else "FAIL ")+msg)
    if not ok:failures+=1
func run()->void:
    for country in ["FR","US"]:
        var scene=load("res://Main.tscn").instantiate()
        scene.offline_test=true
        root.add_child(scene)
        var s:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/debrief-"+country+".json"))
        check(s.over and s.has("debrief"),country+" real ended engine snapshot")
        scene.ingest(s)
        check(scene.crisis_console.visible and scene.crisis_console.current_mode=="debrief",country+" end view opens")
        check(scene.crisis_console.title_label.text==s.debrief.verdict,country+" engine verdict shown unchanged")
        check(scene.crisis_console.desc_label.text.contains(str(s.debrief.score)+" / 1000"),country+" authoritative score shown")
        check(scene.pause_button.disabled and scene.move_button.disabled and scene.selector.disabled,country+" mission controls disabled")
        scene.crisis_console.close_current()
        check(not scene.crisis_console.visible,country+" close summary")
        scene.ingest(s)
        check(not scene.crisis_console.visible,country+" repeated snapshot does not reopen")
        scene.open_crisis()
        check(scene.crisis_console.visible,country+" summary can reopen")
        scene.queue_free();await process_frame
    print("RESULT %d/%d"%[count-failures,count])
    quit(1 if failures else 0)
