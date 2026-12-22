extends SceneTree
# Original recorded SAM event, then a clearly identified synthetic public DTO contract.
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
    if name=="v019-follow-DTO":
        # Actual raster check, not just transform/instance count.
        var white:=0;var orange:=0
        for y in range(680,761,3):
            for x in range(1220,1341,3):
                var c:=im.get_pixel(x,y)
                if c.r>.65 and c.g>.65 and c.b>.65:white+=1
                if c.r>.7 and c.g>.25 and c.g<.72 and c.b<.35:orange+=1
        check(white>10 and orange>10,"visible missile body and exhaust pixels around screen center")
    check(im.save_png(OS.get_environment("FOGLINE_QA_OUT")+"/QHD-"+name+".png")==OK,"wrote "+name)
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate();scene.offline_test=true;root.add_child(scene)
    var d:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/volumetric-combat-replay.json"))
    scene.ingest_terrain(d.terrain)
    var frames:Array=d.segments.back().frames
    scene.ingest(frames[0])
    for i in range(1,38):scene.ingest(frames[i])
    var fx=scene.weapon_fx
    scene.crisis_console.hide()
    scene.apply_camera(3,true);scene.set_render_quality(1)
    var last:Dictionary=frames[37].duplicate(true)
    fx.draw_at(float(last.time))
    check(fx.history.any(func(e):return e.stage=="resolve" and e.result=="intercepted"),"recorded engine interception")
    check(fx.used_glares>0 and fx.used_glares<=fx.LIGHT_LIMIT,"bounded sea glare on public flash")
    check(fx.used_debris>0 and fx.used_debris<=fx.DEBRIS_LIMIT,"bounded confirmed impact debris")
    check(fx.used_missiles==0,"instant weapon never creates trackable projectile")
    scene.toggle_projectile_follow();check(scene.tracking_id=="","F5 refuses retrospective streak")
    await capture("v019-SAM-replay")
    var label:=Label.new();label.text="BANC VFX • DTO SYNTHÉTIQUES (PAS UN COMBAT DE MISSION)"
    label.position=Vector2(730,1160);label.add_theme_font_size_override("font_size",25);label.modulate=Color("#ffce88")
    var layer:=CanvasLayer.new();layer.layer=10;root.add_child(layer);layer.add_child(label)
    var b:Dictionary=last.duplicate(true);b.runId=-190;b.weaponEvents=[];b.projectiles=[];b.defenseEvents=[];b.paused=false;b.time=100.
    scene.ingest(b);scene.crisis_console.hide()
    scene.apply_camera(2,true)
    var pivot:Vector3=scene.camera_pivot()
    var old_zoom:float=scene.zoom_value
    var old_follow:bool=scene.following
    var x:=pivot+Vector3(-1.,0.,-.7);var z:=pivot+Vector3(1.,0.,-.7)
    b.time=100.25;b.weaponEvents=[{"id":1,"time":100.2,"family":"antinavire","stage":"launch","pid":"QA-M","unit":scene.selected_unit,"point":{"x":pivot.x,"y":pivot.z},"result":null}]
    b.projectiles=[{"pid":"QA-M","family":"antinavire","x":x.x,"y":x.z}]
    scene.ingest(b);scene.crisis_console.hide()
    scene.toggle_projectile_follow()
    check(scene.tracking_id=="QA-M" and scene.read_only_view() and scene.level==3,"F5 enters read-only cinematic follow")
    check(scene.camera_pivot().distance_to(Vector3(x.x,0,x.z))<.01,"camera follows observed position")
    b.time=100.75;b.projectiles=[{"pid":"QA-M","family":"antinavire","x":z.x,"y":z.z}]
    scene.ingest(b);scene.crisis_console.hide()
    scene.update_projectile_follow()
    check(scene.camera_pivot().distance_to(Vector3(z.x,0,z.z))<.01,"camera follows next published sample")
    check(fx.projectile_pose("QA-M",999.).head.x==z.x,"no look-ahead")
    var screen:Vector2=scene.camera.unproject_position(fx.projectile_pose("QA-M",fx.visual_time).head)
    check(screen.distance_to(Vector2(root.size)*.5)<2.,"published projectile is framed at screen center")
    check(scene.projectile_button.get_global_rect().end.x<=root.size.x,"QHD follow control on screen")
    await capture("v019-follow-DTO")
    scene.toggle_projectile_follow()
    check(scene.tracking_id=="" and scene.zoom_value==old_zoom and scene.following==old_follow,"F5 restores previous camera")
    scene.toggle_projectile_follow()
    b.projectiles=[];b.time=101.;scene.ingest(b);scene.update_projectile_follow()
    check(scene.tracking_id=="" and fx.used_debris==0,"disappearance ends follow without impact")
    scene.apply_camera(3,true)
    b.time=101.2;b.weaponEvents.append({"id":2,"time":101.1,"family":"antinavire","stage":"resolve","pid":"QA-M","point":{"x":pivot.x+1.,"y":pivot.z},"result":"hit"})
    scene.ingest(b);fx.draw_at(101.3)
    check(fx.used_debris>0 and fx.used_glares>0 and fx.used_rings==1,"explicit hit produces debris, glare, ring")
    check(scene.last_snapshot==b,"render does not mutate public DTO")
    await capture("v019-impact-DTO")
    fx.set_quality(0);fx.draw_at(101.3);check(fx.used_debris==0 and fx.used_glares==0,"Eco skips costly cinematic options")
    fx.set_quality(2);fx.draw_at(101.3);check(fx.used_debris<=fx.DEBRIS_LIMIT and fx.used_glares<=fx.LIGHT_LIMIT,"Ultra budgets bounded")
    fx.set_view(3,true);fx.draw_at(101.3);check(fx.used_debris==0 and fx.used_glares==0,"reduced animation hides cinematic FX")
    var ship=scene.models.get(scene.selected_unit)
    if ship==null or not is_instance_valid(ship.launcher):
        ship=load("res://NavalVisual.gd").new();root.add_child(ship);ship.setup("fremm",Vector3.ZERO)
    ship.set_lod(2);ship.advance_visual(.0,false,0.,0.,true,Vector2.ZERO,-1.,.2)
    check(ship.launcher.rotation.x<-.5 and ship.turret.position==ship.turret_home,"missile opens decorative launcher only")
    ship.advance_visual(.0,false,0.,0.,true,Vector2.ZERO,.08,-1.)
    check(absf(ship.launcher.rotation.x)<.001 and ship.turret.position.z>ship.turret_home.z,"cannon recoils without opening launcher")
    ship.advance_visual(.0,true,0.,0.,true,Vector2.ZERO,.08,.2)
    check(ship.launcher.rotation.x==0. and ship.turret.position==ship.turret_home,"motion reduction resets moving parts")
    var audio=scene.combat_feedback
    audio.stop_all();audio.set_volume(.6);audio.set_view(3,false)
    var point:Dictionary={"x":pivot.x,"y":pivot.z}
    for i in range(audio.MAX_VOICES):audio.dispatch("canon",false,point)
    var before:int=audio.dispatch_count
    audio.dispatch("damage",true,point)
    check(audio.dispatch_count==before+1 and audio.voice_rank.values().count(3)==1,"urgent audio preempts routine voice")
    for i in range(10):audio.dispatch("canon",false,point)
    check(audio.voice_rank.values().count(3)==1,"routine launches cannot preempt urgent cue")
    var near:float=audio.spatial_gain(scene.camera.global_position)
    var far:float=audio.spatial_gain(scene.camera.global_position+Vector3(120.,0,0))
    check(near>far,"camera-relative distance attenuates audio")
    check(audio.voices.size()==6 and audio.voices[0].panning_strength>.9,"bounded spatial mix with close-view panning")
    audio.stop_all();check(audio.voice_rank.is_empty() and audio.voices.all(func(p):return not p.playing),"pause/reset clears voices and priorities")
    scene.prepare_shutdown();scene.queue_free();layer.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
