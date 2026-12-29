extends SceneTree
var total:=0
var bad:=0
func _initialize()->void:call_deferred("run")
func ck(value:bool,label:String)->void:
    total+=1
    if not value:bad+=1
    print(("PASS " if value else "FAIL ")+label)
func count_visible(node:Node)->int:
    var count:=0
    for child in node.get_children():
        if child.visible:count+=1
    return count
func run()->void:
    root.size=Vector2i(2560,1440)
    var visual=load("res://SpectrumVisual.gd").new()
    root.add_child(visual)
    var event={"kind":"defense","time":10.,"point":{"x":23.,"y":44.},"result":"deflected"}
    visual.ingest({"runId":1,"spectrum":{"events":[event,{"kind":"cyber","time":10.},{"kind":"defense","time":10.,"point":null}]}})
    visual.draw_at(11.,3,false)
    ck(count_visible(visual)==2,"only public positioned defense event displayed")
    visual.draw_at(11.,3,true)
    ck(count_visible(visual)==0,"reduced animation hides cue")
    visual.draw_at(11.,1,false)
    ck(count_visible(visual)==0,"strategic view hides cue")
    visual.draw_at(14.,3,false)
    ck(count_visible(visual)==0,"expired cue disappears")
    visual.draw_at(9.,3,false)
    ck(count_visible(visual)==0,"future cue not displayed")
    visual.ingest({"runId":2,"spectrum":{"events":[]}})
    visual.draw_at(11.,3,false)
    ck(count_visible(visual)==0,"session reset")
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    await process_frame
    ck(root.size==Vector2i(2560,1440),"QHD logical viewport")
    ck(is_instance_valid(scene.orbit_button),"orbit control exists")
    scene.reduced_motion=false
    scene.toggle_auto_orbit()
    ck(scene.auto_orbit,"orbit explicitly enabled")
    scene.apply_camera(1,true)
    ck(not scene.auto_orbit,"manual camera cancels orbit")
    scene.reduced_motion=true
    scene.toggle_auto_orbit()
    ck(not scene.auto_orbit,"reduced motion blocks orbit")
    ck(scene.replay.replay_speed==1.0,"replay speed default")
    scene.queue_free();visual.queue_free()
    await process_frame
    print("RESULT %d/%d"%[total-bad,total])
    quit(1 if bad else 0)
