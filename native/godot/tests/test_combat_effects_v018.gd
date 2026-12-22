extends SceneTree
# Recorded engine SAM/cannon replay; explicit isolated DTO fixture for flight/impact contracts.
var n:=0
var bad:=0
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    n+=1;print(("PASS " if v else "FAIL ")+msg)
    if not v:bad+=1
func capture(name:String)->void:
    if DisplayServer.get_name()=="headless":return
    await process_frame;await RenderingServer.frame_post_draw
    var im:=root.get_texture().get_image()
    check(im.get_size()==Vector2i(2560,1440),"actual QHD "+name)
    check(im.save_png(OS.get_environment("FOGLINE_QA_OUT")+"/QHD-"+name+".png")==OK,"wrote "+name)
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate();scene.offline_test=true;root.add_child(scene)
    var d:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/volumetric-combat-replay.json"))
    scene.ingest_terrain(d.terrain)
    var frames:Array=d.segments.back().frames
    scene.ingest(frames[0])
    var fx=scene.weapon_fx
    check(fx.history.is_empty(),"no historical event on load")
    for i in range(1,38):scene.ingest(frames[i])
    var last:Dictionary=frames[37].duplicate(true)
    scene.apply_camera(3,true);scene.set_render_quality(1)
    fx.draw_at(float(last.time))
    check(fx.history.any(func(e):return e.family=="mer_air" and e.stage=="launch"),"actual public SAM launch")
    check(fx.used_traces>0 and fx.used_traces<=fx.TRACE_LIMIT,"retrospective recorded-endpoint trace batched")
    check(fx.used_lights>0 and fx.used_lights<=fx.LIGHT_LIMIT,"bounded launch light")
    check(fx.used_sparks>0 and fx.spark_batch.multimesh.visible_instance_count==fx.used_sparks,"batched sparks")
    check(fx.used_missiles==0,"instant resolution never invents flight")
    await capture("v018-SAM-replay-F4")
    scene.apply_camera(2,true)
    scene.camera.position=Vector3(703,95,511);scene.camera.look_at(Vector3(703,0,434),Vector3.UP);scene.camera.size=200.
    fx.draw_at(float(last.time))
    await capture("v018-SAM-replay-F3")
    check(scene.last_snapshot==last,"render leaves snapshot unchanged")
    # Test fixture only: two observed samples, explicit public launch and explicit result.
    var layer:=CanvasLayer.new();layer.layer=10;root.add_child(layer)
    var note:=Label.new();note.text="BANC VFX • DTO SYNTHÉTIQUES (PAS UN COMBAT DE MISSION)"
    note.position=Vector2(730,1160);note.add_theme_font_size_override("font_size",25);note.modulate=Color("#ffce88")
    layer.add_child(note)
    var b:Dictionary=last.duplicate(true);b.runId=-180;b.weaponEvents=[];b.projectiles=[];b.defenseEvents=[];b.paused=false;b.time=100.
    scene.ingest(b);scene.apply_camera(3,true)
    var center:Vector3=scene.camera_pivot()
    fx.animate_live=true
    var a:=center+Vector3(-1.,0.,-.7)
    var z:=center+Vector3(1.,0.,-.7)
    var p1:Dictionary={"pid":"QA-M","family":"antinavire","x":a.x,"y":a.z}
    var p2:Dictionary={"pid":"QA-M","family":"antinavire","x":z.x,"y":z.z}
    b.time=100.25;b.weaponEvents=[{"id":1,"time":100.2,"family":"antinavire","stage":"launch","pid":"QA-M","unit":scene.selected_unit,"point":{"x":center.x,"y":center.z},"result":null}];b.projectiles=[p1]
    fx.ingest(b)
    b.time=100.75;b.projectiles=[p2];fx.ingest(b)
    fx.draw_at(100.5)
    check(fx.used_missiles==1 and fx.used_exhausts==1,"one observed missile and exhaust")
    var mid:Vector3=fx.projectile_pose("QA-M",100.5).head
    check(absf(mid.x-center.x)<.001 and absf(mid.z-a.z)<.001,"interpolation is inside actual two samples")
    fx.draw_at(108.)
    var end:Vector3=fx.projectile_pose("QA-M",108.).head
    check(absf(end.x-z.x)<.001,"never extrapolates beyond latest position")
    var t:float=fx.visual_time;fx.advance_visual(.12,false)
    check(fx.visual_time==t,"paused visual clock is frozen")
    fx.advance_visual(2.,true)
    check(fx.visual_time==fx.last_time,"visual clock bounded by authoritative timestamp")
    fx.draw_at(100.4);await capture("v018-missile-DTO")
    # Explicit resolution only; separate torpedo/impact and fake disappearance prohibited.
    b.time=101.;b.projectiles=[];fx.ingest(b);fx.draw_at(101.)
    check(fx.used_missiles==0 and not fx.history.any(func(e):return e.stage=="resolve"),"missing projectile does not create an impact")
    b.time=101.1;b.weaponEvents.append({"id":2,"time":101.1,"family":"antinavire","stage":"resolve","pid":"QA-M","point":{"x":center.x+1.,"y":center.z},"result":"hit"})
    fx.ingest(b);fx.draw_at(101.3)
    check(fx.used_rings==1 and fx.used>0,"explicit surface hit creates burst and ring")
    await capture("v018-impact-DTO")
    fx.culling_enabled=true
    var used:int=fx.used
    fx.puff(center+Vector3(10000.,0.,10000.),.1,Color.WHITE,1.,0.,0.)
    check(fx.used==used and fx.culled>0,"far off-screen volume skipped")
    fx.set_quality(0);fx.draw_at(101.3)
    check(fx.used<=56 and fx.used_lights==0,"Eco budget and no combat lights")
    fx.set_quality(2);fx.draw_at(101.3)
    check(fx.used<=fx.LIMIT and fx.used_sparks<=fx.SPARK_LIMIT,"Ultra bounded")
    fx.set_view(1,false);fx.draw_at(101.3)
    check(fx.used==0 and fx.used_traces==0 and fx.used_missiles==0,"tactical view retains only tactical UI")
    fx.set_view(3,true);fx.draw_at(101.3)
    check(fx.used==0 and fx.used_rings==0 and fx.used_sparks==0 and fx.used_missiles==0,"reduced animations hide transient 3D FX")
    fx.set_view(3,false)
    b.time=107.;b.weaponEvents=[];fx.ingest(b);fx.draw_at(107.)
    check(fx.history.is_empty() and fx.trails.is_empty() and fx.used==0 and fx.used_rings==0,"expiry removes effects")
    b.runId=-181;fx.ingest(b)
    check(fx.active_projectiles.is_empty() and fx.launches.is_empty(),"session reset removes projectile state")
    scene.prepare_shutdown();scene.queue_free();layer.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
