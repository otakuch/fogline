extends SceneTree

var checks := 0
var failures := 0

func _initialize() -> void:
    call_deferred("run")

func check(ok: bool, message: String) -> void:
    checks+=1
    if ok:
        print("PASS ",message)
    else:
        failures+=1
        push_error("FAIL "+message)

func run() -> void:
    var scene = load("res://Preview.tscn").instantiate()
    root.add_child(scene)
    await process_frame
    check(scene.initialized,"scene initialized")
    check(scene.level==2,"F3 initial camera")
    check(scene.selected_track=="C-014","track initialized")
    check(scene.camera.current,"single active camera")
    var selection: String = scene.selected_track
    var unit: String = scene.selected_unit
    for i in range(4):
        scene.apply_camera(i,true)
        check(scene.level==i,"camera F%d selected"%(i+1))
        check(is_equal_approx(scene.camera.size,scene.SIZES[i]),"camera F%d zoom"%(i+1))
        check(scene.selected_track==selection and scene.selected_unit==unit,"selection preserved F%d"%(i+1))
        check(scene.sensor_disc.visible==(i!=3),"sensor disc F%d"%(i+1))
        check(scene.camera_buttons[i].button_pressed,"active tab F%d"%(i+1))
    scene.apply_camera(-1,true)
    check(scene.level==3,"invalid camera ignored")
    scene.apply_camera(4,true)
    check(scene.level==3,"high invalid camera ignored")
    scene.set_pause("briefing",true)
    scene.set_pause("player",true)
    scene.set_pause("player",false)
    check(scene.pause_reasons.has("briefing") and not scene.pause_reasons.has("player"),"independent pause causes")
    scene.apply_camera(1,true)
    check(scene.pause_reasons.has("briefing"),"camera does not alter pause")
    scene.set_pause("briefing",false)
    check(scene.pause_reasons.is_empty(),"pause release")
    scene.select_track("C-015")
    check(scene.confidence.value==24,"selected track context")
    scene.select_track("not-known")
    check(scene.selected_track=="C-015","unknown ID ignored")
    check(not scene.request_order("identify"),"no order without attached authority")
    check(scene.engage_button.disabled,"engagement remains unavailable")
    var events: Array = []
    scene.order_requested.connect(func(id,verb): events.append([id,verb]))
    scene.set_order_bridge_available(true)
    check(scene.request_order("watch") and events.size()==1,"watch intent forwarded once")
    check(not scene.request_order("engage"),"engagement not forwarded")
    scene.select_track("CV-01")
    check(not scene.request_order("identify"),"neutral identification unavailable")
    scene.set_public_tracks([{"id":"T-01","state":"unknown","position":Vector3(10,0,5),"confidence":150,"freshness":-1,"hidden_truth":"never expose"}])
    check(scene.selected_track=="T-01","selection reconciled on refresh")
    var t: Dictionary = scene.find_track("T-01")
    check(t.confidence==100 and t.freshness==0,"public data bounded")
    check(not t.has("hidden_truth"),"non-public fields discarded")
    scene.set_public_tracks([])
    check(scene.selected_track=="" and not scene.detail_panel.visible,"empty contact list safe")
    scene.set_unit_focus("ESC-02",Vector3(18,0,20))
    check(scene.selected_unit=="ESC-02" and scene.unit_model.position==Vector3(18,0,20),"unit focus updated")
    check(scene.sensor_disc.position==Vector3(18,0.42,20),"sensor disc follows selected unit")
    scene.apply_camera(1,true)
    check(scene.selected_unit=="ESC-02","new focus preserved")
    scene.reduced_motion=true
    scene.apply_camera(0,false)
    check(not scene.transition_active and scene.level==0,"reduced animation immediate")
    scene.reduced_motion=false
    scene.apply_camera(2,false)
    check(scene.transition_active,"smooth transition scheduled")
    for i in range(180):
        scene._process(0.016)
    check(not scene.transition_active and scene.camera.position.distance_to(scene.target_pos)<0.001,"smooth transition reaches target")
    print("RESULT ",checks-failures,"/",checks," checks passed; failures=",failures)
    scene.queue_free()
    await process_frame
    quit(1 if failures else 0)
