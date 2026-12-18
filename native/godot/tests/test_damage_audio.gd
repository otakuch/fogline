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
    var before:=read_json("damage-before")
    var event:=read_json("damage-event")
    scene.ingest(before)
    var f=scene.combat_feedback
    check(scene.stock_label.text.contains("Coque 100 %"),"intact hull displayed")
    check(f.dispatch_count==0,"no historical sounds")
    # Controlled real-engine hit fixture, unpaused presentation copy.
    event.paused=false
    scene.ingest(event)
    check(scene.stock_label.text.contains("Coque 16 %") and scene.stock_label.text.contains("Défense 0 %"),"actual damage DTO displayed")
    check(f.dispatch_count==3 and f.last_sound=="damage","three real hit events dispatch three cues")
    check(f.current.size()==3 and f.markers[0].visible,"damage markers at known unit position")
    scene.ingest(event)
    check(f.dispatch_count==3,"duplicate snapshot silent")
    var paused=event.duplicate(true);paused.paused=true;scene.ingest(paused)
    check(f.voices.all(func(p):return not p.playing),"pause stops combat audio")
    scene.ingest(event)
    check(f.dispatch_count==3,"resume does not replay damage")
    f.set_view(2,true)
    check(f.markers.all(func(m):return not m.visible),"reduced motion hides markers")
    f.set_view(2,false)
    f.reset_connection();scene.ingest(event)
    check(f.dispatch_count==3 and f.current.is_empty(),"reconnect ignores past damage")
    # Natural weapon snapshots from historical v0.9 regression fixture.
    f.reset_connection()
    var weapon_before:=read_json("immersion-before");var weapon_event:=read_json("immersion-event")
    scene.ingest(weapon_before);scene.ingest(weapon_event)
    check(f.dispatch_count>3,"public engine weapon events dispatch original SFX")
    var played:int=f.dispatch_count
    scene.ingest(weapon_event)
    check(f.dispatch_count==played,"no duplicate weapon audio")
    f.set_volume(0)
    check(f.voices.all(func(p):return not p.playing),"combat volume mutes all voices")
    f.set_volume(.6)
    var later:=weapon_event.duplicate(true);later.time+=2.0
    var e=weapon_event.weaponEvents[0].duplicate(true);e.id=100;e.time=later.time
    later.weaponEvents=[e];scene.ingest(later)
    check(f.dispatch_count==played+1,"new weapon cue after unmute")
    check(f.voices.size()==6,"bounded audio voice pool")
    f.reset_connection();scene.feedback.reset_connection()
    await create_timer(.15).timeout
    scene.queue_free();await process_frame
    await process_frame
    print("RESULT %d/%d"%[count-failures,count])
    quit(1 if failures else 0)
