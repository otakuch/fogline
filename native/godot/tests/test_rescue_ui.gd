extends SceneTree
var total:=0
var failed:=0
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    total+=1
    print(("PASS " if v else "FAIL ")+msg)
    if not v:failed+=1
func run()->void:
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true;root.add_child(scene)
    var d:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/rescue-replay.json"))
    scene.ingest_terrain(d.terrain)
    scene.ingest(d.frames[0])
    check(scene.mission_label.text.contains("PHARE"),"mission title")
    check(scene.objective_label.text.contains("MAYDAY"),"rescue objective rendered")
    check(scene.stock_label.text.contains("Feu 24") and scene.stock_label.text.contains("Voie d’eau 30"),"initial public hazards")
    check(scene.ship_damage_fx.active_count>0,"smoke present")
    check(scene.public_tracks.any(func(t):return t.id=="MAYDAY" and t.state=="unknown"),"distress is publicly reported, not hostile")
    scene.ingest(d.frames[120])
    check(scene.ship_damage_fx.active_count==0,"intervention clears smoke")
    check(scene.objective_label.text.contains("✓ Réparation temporaire propulsion"),"temporary repair displayed")
    scene.ingest(d.debrief)
    check(scene.crisis_console.visible and scene.crisis_console.desc_label.text.contains("objectifs essentiels validés"),"separate PHARE result")
    check(scene.crisis_console.desc_label.text.contains(str(d.debrief.debrief.score)),"real score retained")
    check(scene.pause_button.disabled,"no order after end")
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[total-failed,total]);quit(1 if failed else 0)
