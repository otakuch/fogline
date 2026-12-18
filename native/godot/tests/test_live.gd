extends SceneTree
var count := 0
var failures := 0
func _initialize() -> void:
    call_deferred("run")
func check(ok: bool, msg: String) -> void:
    count += 1
    print(("PASS " if ok else "FAIL ")+msg)
    if not ok: failures += 1
func wait_until(predicate: Callable, seconds: float = 6.0) -> bool:
    var start := Time.get_ticks_msec()
    while Time.get_ticks_msec()-start < seconds*1000:
        if predicate.call(): return true
        await create_timer(.1).timeout
    return false
func run() -> void:
    var scene = load("res://Main.tscn").instantiate()
    root.add_child(scene)
    var connected := await wait_until(func(): return not scene.last_snapshot.is_empty() and scene.terrain_loaded)
    check(connected,"HTTP live snapshot + terrain")
    if not connected:
        quit(1)
        return
    var us: bool = OS.get_cmdline_user_args().has("--us")
    check(scene.crisis_console.visible and scene.crisis_console.current_id=="K1","initial actual crisis modal")
    check(scene.pause_reasons.has("native-crisis") and scene.pause_reasons.has("native-user"),"independent pause causes visible")
    scene.crisis_console.choose(scene.crisis_console.current.actions[0])
    check(await wait_until(func():return scene.crisis_console.current.actions.any(func(a):return a.id=="repli" and not a.ok)),"crisis action UI round trip")
    scene.crisis_console.close_current()
    check(await wait_until(func():return not scene.crisis_console.visible),"crisis acknowledgement UI round trip")
    check(scene.last_snapshot.get("paused",false),"player pause preserved after modal")
    check(scene.selected_unit==("DDG-1" if us else "FREMM-DA-1"),"real national escort selected")
    check(scene.models[scene.selected_unit].profile==("ddg" if us else "fremm"),"correct national 3D profile")
    check(scene.models["HV-1"].profile=="humanitarian","convoy 3D profile")
    check(scene.models["P8-1" if us else "ATL2-1"].is_air,"public aircraft 3D profile")
    check(scene.convoy_actions.get_child_count()>0 and scene.convoy_route.mesh!=null,"real convoy controls and route")
    scene.send_intent({"action":"convoy_command","option":"esc"})
    check(await wait_until(func():return scene.last_snapshot.convoy.escorts>0),"convoy escort command round trip")
    check(scene.selector.item_count==6,"real owned unit roster")
    check(scene.public_tracks.size()==6,"real convoy tracks")
    check(scene.models.size()==12,"scene entities from public engine data")
    check(scene.terrain_root.get_child_count()>0,"engine coastline mesh")
    check(scene.sensor_radius>0 and absf(scene.sensor_disc.scale.x*105-scene.sensor_radius)<.01,"actual sensor geometry")
    check(not scene.confidence.visible,"missing confidence not fabricated")
    check(scene.objective_label.text.contains("convoi humanitaire"),"real objective shown")
    var selected: String = scene.selected_unit
    var initial: Vector3 = scene.unit_model.position
    for i in range(4):
        scene.apply_camera(i,true)
        check(scene.level==i and scene.selected_unit==selected and scene.unit_model.position==initial,"F%d preserves actual unit"%[i+1])
    check(scene.models[selected].lod==2,"F4 high detail selected vessel")
    var patrol := "LCS-1" if us else "FS-1"
    scene.send_intent({"action":"select","unit":patrol})
    check(await wait_until(func(): return scene.selected_unit==patrol),"native selection round trip")
    check(scene.models[patrol].profile==("lcs" if us else "floreal"),"correct patrol model")
    scene.send_intent({"action":"select","unit":selected})
    check(await wait_until(func(): return scene.selected_unit==selected),"selection restored")
    scene.send_intent({"action":"move","unit":selected,"x":initial.x-15,"y":initial.z})
    await create_timer(.3).timeout
    scene.send_intent({"action":"pause","enabled":false})
    check(await wait_until(func(): return float(scene.last_snapshot.get("time",0))>0),"native resume advances original engine")
    check(await wait_until(func(): return scene.unit_model.position.distance_to(initial)>.001,12),"original engine moves native unit")
    scene.send_intent({"action":"pause","enabled":true})
    check(await wait_until(func(): return scene.last_snapshot.get("paused",false)),"native pause round trip")
    check(not scene.models[selected].wake.visible,"paused real scene clears wake")
    print("RESULT %d/%d"%[count-failures,count])
    quit(1 if failures else 0)
