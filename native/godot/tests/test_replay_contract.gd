extends SceneTree
var n:=0
var bad:=0
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    n+=1;print(("PASS " if v else "FAIL ")+msg)
    if not v:bad+=1
func run()->void:
    var replay=preload("res://EngagementReplay.gd").new();root.add_child(replay)
    var s:Dictionary={"schema":1,"runId":9,"country":"FR","seed":101,"mission":"qa","time":0.0,"units":[{"id":"QA","surface":true,"x":1.,"y":2.,"private_dummy":"never copied"}],"weaponEvents":[{"id":1,"stage":"launch","family":"canon","time":0.,"point":{"x":1.,"y":2.,"private_dummy":"never copied"},"private_dummy":"never copied"}],"private_dummy":"never copied"}
    var origin:=s.duplicate(true);replay.record(s)
    check(s==origin,"record does not mutate public DTO")
    check(not JSON.stringify(replay.frames).contains("private_dummy"),"journal allowlists fields")
    replay.record(s);check(replay.frames.size()==1,"same time coalesced")
    s.time=.8;s.weaponEvents=[];replay.record(s)
    check(replay.frames.size()==2,"distinct sampled time")
    for i in range(1,650):
        s.time=float(i)+2.;replay.record(s)
    check(replay.frames.size()==600 and float(replay.frames[0].time)>0.,"bounded history evicts oldest")
    replay.open();check(replay.visible and replay.seek.max_value==599.,"bounded seek")
    replay.toggle();replay._process(2.)
    check(replay.cursor>0,"play advances one recorded frame")
    replay.close();check(not replay.visible and not replay.playing,"close stops playback")
    s.time=0.;replay.record(s);check(replay.frames.size()==1,"rewind resets history")
    s.runId=10;s.time=1.;replay.record(s);check(replay.frames.size()==1 and replay.session.begins_with("10/"),"new session isolated")
    replay.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
