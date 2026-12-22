extends SceneTree
var count:=0
var failures:=0
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    count+=1
    print(("PASS " if v else "FAIL ")+msg)
    if not v:failures+=1
func read_json(name:String)->Dictionary:
    return JSON.parse_string(FileAccess.get_file_as_string("res://tests/"+name+".json"))
func run()->void:
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    scene.ingest_terrain(read_json("mechanics-terrain"))
    var before:=read_json("avaries-before")
    var event:=read_json("avaries-event")
    scene.ingest(before)
    var f=scene.combat_feedback
    var smoke=scene.ship_damage_fx
    check(smoke.active_count==0 and f.radio_count==0,"no historical smoke or voice")
    # Controlled real-engine fixture with active presentation.
    event.paused=false
    scene.ingest(event)
    check(smoke.active_count==smoke.PUFFS and smoke.pool[0].visible and smoke.active_count<=smoke.pool.size(),"fire produces bounded persistent smoke")
    check(scene.stock_label.text.contains("Feu") and scene.stock_label.text.contains("Kits"),"incident state and finite resource visible")
    check(f.radio_count==1 and f.last_radio=="fire" and scene.radio_status.text.contains("Incendie"),"radio reports own public incidents with French text")
    var count_radio:int=f.radio_count
    var count_sfx:int=f.dispatch_count
    scene.ingest(event)
    check(f.radio_count==count_radio and f.dispatch_count==count_sfx,"no duplicate sounds")
    var p:Vector3=f.voices[0].global_position
    var point:Dictionary=event.damageEvents[0].point
    check(p.is_equal_approx(Vector3(point.x,.5,point.y)),"3D sound anchored at known point")
    var old_gain:float=f.spatial_gain(p)
    var old_cam:Vector3=scene.camera.position
    scene.camera.position+=Vector3(2500,0,0)
    check(f.spatial_gain(p)<old_gain,"camera distance attenuates audio")
    scene.camera.position=old_cam
    var paused:=event.duplicate(true);paused.paused=true;scene.ingest(paused)
    var smoke_pos:Vector3=smoke.pool[0].position
    scene.ingest(paused)
    check(smoke.pool[0].position==smoke_pos,"pause freezes smoke state")
    check(not f.radio.playing and f.voices.all(func(v):return not v.playing),"pause stops both audio buses")
    smoke.set_view(0,false);check(smoke.active_count==0,"strategic camera hides costly smoke")
    smoke.set_view(2,true);check(smoke.active_count==0,"reduced animation hides smoke")
    smoke.set_view(2,false);check(smoke.active_count==smoke.PUFFS,"fire remains after camera change")
    smoke.set_view(3,false);check(smoke.flame_count==1 and smoke.flames[0].visible,"cinematic progressive flame cue")
    smoke.set_view(3,true);check(smoke.flame_count==0,"reduced animation hides flame cue")
    scene.ingest(read_json("avaries-clear"))
    check(smoke.active_count==0,"completed intervention clears persistent smoke")
    var ping:=read_json("avaries-ping")
    var played:int=f.dispatch_count
    scene.ingest(ping)
    check(f.dispatch_count==played+1 and f.last_sound=="ping","actual own active sonar dispatch")
    check(scene.radio_status.text=="Sonar actif émis","sonar visual status")
    f.set_radio_volume(0);check(not f.radio.playing,"independent radio mute")
    scene.ingest(read_json("avaries-sub"))
    check(f.own_sub_selected and f.underwater.playing,"ambient underwater bed follows own submarine")
    f.set_view(0,false);check(not f.underwater.playing,"strategic camera stops underwater bed")
    f.set_view(2,false);check(f.underwater.playing,"close camera restores underwater bed")
    f.set_volume(0);check(not f.underwater.playing,"combat mute stops underwater bed")
    f.reset_connection();scene.feedback.reset_connection()
    await create_timer(2.0).timeout
    scene.queue_free();await process_frame
    await process_frame
    print("RESULT %d/%d"%[count-failures,count])
    quit(1 if failures else 0)
