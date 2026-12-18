extends SceneTree
var n:=0
var bad:=0
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    n+=1;print(("PASS " if v else "FAIL ")+msg)
    if not v:bad+=1
func run()->void:
    var scene=load("res://Main.tscn").instantiate();scene.offline_test=true;root.add_child(scene)
    var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/volumetric-combat-replay.json"))
    var segment:Dictionary=data.segments.back()
    scene.ingest_terrain(data.terrain);scene.apply_camera(2,true)
    var fx=scene.weapon_fx
    scene.ingest(segment.frames[0])
    check(fx.history.is_empty(),"no historical event on connection")
    var families:Dictionary={}
    var peak:=0
    for s in segment.frames:
        scene.ingest(s)
        for e in fx.history:families[e.family]=true
        peak=maxi(peak,fx.used)
    check(families.has("canon") and families.has("mer_air"),"actual engine cannon and remote naval interception events")
    check(peak>0 and peak<=fx.LIMIT,"bounded actual volume pool")
    var last:Dictionary=segment.frames.back().duplicate(true)
    var c:int=fx.cue_count;scene.ingest(last);check(fx.cue_count==c,"duplicate snapshot not replayed")
    # Clearly synthetic DTO contract for own projectile families, not a gameplay result.
    var base:=float(last.time)+.1
    var seq:int=fx.seen_id
    last.time=base
    last.weaponEvents=[{"id":seq+1,"time":base,"family":"antinavire","stage":"launch","pid":"QA-M","point":{"x":660,"y":480},"result":null},{"id":seq+2,"time":base,"family":"torpille","stage":"launch","pid":"QA-T","point":{"x":661,"y":481},"result":null}]
    last.projectiles=[{"pid":"QA-M","family":"antinavire","x":662,"y":482},{"pid":"QA-T","family":"torpille","x":663,"y":483}]
    scene.ingest(last);check(fx.trails.has("QA-M") and fx.trails.has("QA-T"),"own missile and torpedo display profiles via test DTO")
    var paused:=last.duplicate(true);paused.paused=true;scene.ingest(paused)
    check(fx.last_time==base,"pause does not advance effect age")
    scene.apply_camera(1,true);check(fx.used==0,"F2 keeps tactical markers and disables volumes")
    scene.apply_camera(2,true)
    fx.set_view(2,true);fx.draw_at(base);check(fx.used==0,"reduced motion hides volumes")
    fx.set_view(2,false)
    last.time=base+.3;last.weaponEvents=[];last.projectiles=[];scene.ingest(last)
    check(not fx.history.any(func(e):return e.stage=="resolve" and str(e.pid).begins_with("QA")),"disappearance does not invent an impact")
    last.time=base+5;scene.ingest(last);check(fx.history.is_empty() and fx.trails.is_empty() and fx.used==0,"simulation-time expiry")
    fx.clear();scene.ingest(segment.frames.back());check(fx.history.is_empty(),"reconnect does not replay old effects")
    scene.combat_feedback.reset_connection();scene.feedback.reset_connection()
    await create_timer(2.0).timeout
    scene.queue_free();await process_frame
    await process_frame
    print("RESULT ",n-bad,"/",n);quit(1 if bad else 0)
