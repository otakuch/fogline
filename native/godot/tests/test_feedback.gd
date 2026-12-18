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
    scene.ingest_terrain(read_json("immersion-terrain"))
    var before:=read_json("immersion-before")
    var event:=read_json("immersion-event")
    scene.ingest(before)
    var f=scene.feedback
    check(f.current_events.is_empty() and f.cue_count==0,"no historical cue on first connection")
    check(f.sea.playing,"ambience stream dispatched on active session")
    scene.ingest(event)
    check(f.current_events.size()==1,"real FE event displayed")
    check(f.mesh_node.mesh!=null,"event creates a spatial mesh")
    check(f.cue_count==1 and f.cue.playing,"one synchronized original audio cue dispatched")
    var arr:Array=f.mesh_node.mesh.surface_get_arrays(0)
    var v:PackedVector3Array=arr[Mesh.ARRAY_VERTEX]
    var e:Dictionary=event.defenseEvents.back()
    check(v[0].is_equal_approx(Vector3(e.origin.x,.76,e.origin.y)),"schematic line starts at authoritative observed origin")
    check(f.current_events[0].point==e.point,"endpoint copied without prediction")
    scene.ingest(event)
    check(f.cue_count==1 and f.current_events.size()==1,"duplicate snapshot not replayed")
    scene.apply_camera(3,true)
    check(not f.mesh_node.visible,"cinematic view hides schematic event overlay")
    scene.apply_camera(1,true)
    check(f.mesh_node.visible,"tactical view retains known event")
    f.set_view(1,true)
    var reduced_arrays:Array=f.mesh_node.mesh.surface_get_arrays(0)
    check(reduced_arrays[Mesh.ARRAY_VERTEX].size()<v.size(),"reduced-motion view keeps outcome marker, removes line")
    var paused:=event.duplicate(true);paused.paused=true
    scene.ingest(paused)
    check(not f.sea.playing and not f.cue.playing,"pause silences audio")
    check(f.current_events.size()==1,"paused event remains visible")
    f.set_ambience(0);f.set_alerts(0)
    check(f.ambience_volume==0 and f.alert_volume==0,"independent channel volumes")
    scene.ingest(event)
    check(not f.sea.playing and f.cue_count==1,"mute and resume do not replay")
    var expired:=event.duplicate(true);expired.time+=9.0
    scene.ingest(expired)
    check(f.current_events.is_empty() and f.mesh_node.mesh==null,"expiry uses simulated time")
    f.reset_connection();scene.ingest(event)
    check(f.current_events.is_empty() and f.cue_count==1,"reconnection does not reveal or replay old events")
    scene.ingest(before)
    check(f.current_events.is_empty(),"same seed rewind resets timeline")
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[count-failures,count])
    quit(1 if failures else 0)
