extends SceneTree
# Original engine SAM replay followed by isolated, visibly labelled public DTO tests.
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
func key(scene:Node,k:Key)->void:
    var e:=InputEventKey.new();e.keycode=k;e.pressed=true
    scene._unhandled_key_input(e)
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate();scene.offline_test=true;root.add_child(scene)
    var d:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/volumetric-combat-replay.json"))
    scene.ingest_terrain(d.terrain)
    var frames:Array=d.segments.back().frames
    scene.ingest(frames[0]);scene.crisis_console.hide()
    scene.toggle_engagement_camera()
    check(not scene.engagement_mode,"no historical engagement on initial baseline")
    for i in range(1,38):scene.ingest(frames[i])
    var fx=scene.weapon_fx
    scene.crisis_console.hide();scene.apply_camera(2,true)
    var prior_zoom:float=scene.zoom_value
    var prior_follow:bool=scene.following
    var e:Dictionary=fx.latest_engagement(fx.visual_time)
    check(not e.is_empty() and e.stage=="resolve" and e.result=="intercepted","actual public engine interception available")
    key(scene,KEY_F6)
    check(scene.engagement_mode and scene.read_only_view() and scene.level==3,"F6 opens read-only combat camera")
    check(scene.engagement_point.distance_to(Vector3(float(e.point.x),0,float(e.point.y)))<.001,"F6 frames recorded public event")
    check(scene.engagement_button.get_global_rect().end.x<=root.size.x and scene.quality_picker.get_global_rect().end.x<=root.size.x,"QHD combat and quality controls fit screen")
    scene.send_intent({"action":"move","x":0,"y":0})
    check(not scene.command_inflight,"combat camera blocks tactical orders")
    scene.begin_point_order("move")
    check(not scene.move_pending,"combat camera blocks pending targeting")
    fx.draw_at(fx.visual_time)
    check(fx.used_water==0,"air interception does not invent surface splash")
    await capture("v020-engagement-replay")
    key(scene,KEY_ESCAPE)
    check(not scene.engagement_mode and scene.zoom_value==prior_zoom and scene.following==prior_follow,"Escape restores prior camera")
    scene.toggle_engagement_camera();scene.apply_camera(1,true)
    check(not scene.engagement_mode and scene.level==1,"F1–F4 exit combat camera")
    scene.apply_camera(3,true);scene.set_render_quality(1)
    var original:Dictionary=frames[37].duplicate(true)
    var b:Dictionary=original.duplicate(true);b.runId=-200;b.time=100.;b.paused=false;b.pauseCauses=[];b.pendingCrisis=null;b.dossierCrisis=null;b.weaponEvents=[];b.defenseEvents=[];b.projectiles=[]
    scene.ingest(b.duplicate(true));scene.crisis_console.hide();scene.apply_camera(3,true)
    var pivot:Vector3=scene.camera_pivot()
    var layer:=CanvasLayer.new();layer.layer=10;root.add_child(layer)
    var note:=Label.new();note.text="BANC VFX • DTO SYNTHÉTIQUES (PAS UN COMBAT DE MISSION)"
    note.position=Vector2(650,1160);note.add_theme_font_size_override("font_size",25);note.modulate=Color("#ffce88");layer.add_child(note)
    # A hit at a known point near the selected ship only. Does not change simulation.
    var p:Dictionary={"x":pivot.x+1.3,"y":pivot.z+.55}
    b.time=100.15;b.weaponEvents=[{"id":1,"time":100.1,"family":"antinavire","stage":"resolve","pid":"QA-H","unit":scene.selected_unit,"point":p,"result":"hit"}]
    scene.ingest(b.duplicate(true));fx.draw_at(100.18)
    check(fx.phase_flash>0 and fx.phase_bloom==0 and fx.phase_smoke>0,"initial incandescent flash precedes expanding lobes")
    check(fx.used_water>0 and fx.used_water<=fx.WATER_LIMIT and fx.used_rings==1,"confirmed surface hit creates bounded column and ring")
    scene.change_pivot(false,Vector3(p.x,0.,p.y));scene.set_zoom(3.,true)
    fx.draw_at(100.60)
    check(fx.phase_bloom>0 and fx.used_debris>0 and fx.used_water>0,"expanding fireball with fragments and sea spray")
    await capture("v020-impact-DTO")
    fx.draw_at(101.6)
    check(fx.phase_flash==0 and fx.phase_bloom==0 and fx.phase_smoke>0 and fx.used>0,"late smoke remains after flash and expansion")
    await capture("v020-smoke-DTO")
    fx.draw_at(104.)
    check(fx.used_water==0 and fx.used==0 and fx.used_rings==0,"transient effects expire")
    # Failed attempt may be visible as a launch but never as confirmed damage.
    b.time=104.2;b.weaponEvents=[{"id":2,"time":104.2,"family":"canon","stage":"resolve","pid":"QA-FAIL","unit":scene.selected_unit,"point":p,"result":"attempt_failed"}]
    scene.ingest(b.duplicate(true));fx.draw_at(104.3)
    check(fx.used_water==0 and fx.phase_flash==0 and fx.phase_bloom==0 and fx.latest_engagement(104.3).is_empty(),"failed defense never invents impact or F6 target")
    scene.toggle_engagement_camera();check(not scene.engagement_mode,"F6 refuses absent public event")
    # Cannon event comes from the existing public defense family (no specific real mount inferred).
    b.time=104.35;b.weaponEvents.append({"id":3,"time":104.25,"family":"canon","stage":"launch","pid":"QA-C","unit":scene.selected_unit,"point":{"x":pivot.x,"y":pivot.z},"result":null})
    scene.ingest(b.duplicate(true));scene.change_pivot(true);scene.set_zoom(3.,true)
    var ship=scene.models[scene.selected_unit]
    ship.set_lod(2);ship.advance_visual(0.,false,0.,0.,true,Vector2.ZERO,.08)
    check(ship.turret_flash.visible and ship.turret.position.z>ship.turret_home.z,"close-defense public cannon cue creates pulse and recoil")
    await capture("v020-defense-DTO")
    ship.advance_visual(0.,true,0.,0.,true,Vector2.ZERO,.08)
    check(not ship.turret_flash.visible and ship.turret.position==ship.turret_home,"motion reduction resets defense pulse")
    # Explicit own reported condition only: persistent scorch after fire is extinguished.
    for u in b.units:
        if u.id==scene.selected_unit:
            u.surface=true;u.damage={"hull":86,"fire":22,"flood":0,"propulsion":100,"sensors":100,"defense":100,"kits":2,"team":null}
    b.time=105.;scene.ingest(b.duplicate(true));scene.apply_camera(3,true)
    check(ship.damage_stage==1 and scene.ship_damage_fx.flame_count==1,"minor recorded hull damage and active fire")
    for u in b.units:
        if u.id==scene.selected_unit:u.damage.hull=22;u.damage.fire=80;u.damage.propulsion=30;u.damage.flood=40
    b.time=105.5;scene.ingest(b.duplicate(true))
    check(ship.damage_stage==3 and ship.hull_condition>.7 and ship.fire_condition>.7,"severe progressive damage based on own status")
    check(scene.ship_damage_fx.active_count<=scene.ship_damage_fx.MAX_SHIPS*scene.ship_damage_fx.PUFFS,"persistent fire smoke bounded")
    await capture("v020-fire-DTO")
    var dt:float=scene.ship_damage_fx.render_time
    scene.ship_damage_fx.advance_visual(.5,false)
    check(scene.ship_damage_fx.render_time==dt,"paused fire animation frozen")
    for u in b.units:
        if u.id==scene.selected_unit:u.damage.fire=0
    b.time=106.;scene.ingest(b.duplicate(true))
    check(scene.ship_damage_fx.flame_count==0 and scene.ship_damage_fx.active_count==0 and ship.damage_stage==3,"extinguished fire stops, reported damage remains")
    ship.sync_public({"damage":{"hull":1,"fire":100}},false)
    check(ship.damage_stage==0 and ship.fire_condition==0.,"no damage inference on non-owned model")
    # Explicit water effects disabled in reduced motion; quality is presentation-only.
    b.time=106.2;b.weaponEvents=[{"id":4,"time":106.1,"family":"torpille","stage":"resolve","pid":"QA-T","unit":scene.selected_unit,"point":p,"result":"hit"}]
    scene.ingest(b.duplicate(true));fx.draw_at(106.5)
    check(fx.used_water>0 and fx.phase_flash==0,"torpedo cue uses water, not airborne fireball")
    fx.set_view(3,true);fx.draw_at(106.5)
    check(fx.used_water==0 and fx.used==0,"reduced animation hides transient immersion effects")
    fx.set_view(3,false)
    scene.toggle_engagement_camera();check(scene.engagement_mode,"F6 accepts fresh published resolution")
    var fixed:Vector3=scene.engagement_anchor
    scene.update_engagement_camera(1.,false)
    check(scene.engagement_anchor==fixed,"paused combat framing does not pan")
    b.time=111.;b.weaponEvents=[];scene.ingest(b.duplicate(true));scene.update_engagement_camera(.1,true)
    check(not scene.engagement_mode,"F6 exits when public event expires")
    b.time=111.1;b.weaponEvents=[{"id":5,"time":111.1,"family":"canon","stage":"launch","pid":"QA-C2","unit":scene.selected_unit,"point":p,"result":null}]
    scene.ingest(b.duplicate(true));scene.toggle_engagement_camera()
    check(scene.engagement_mode,"F6 can be opened on a later engagement")
    b.runId=-201;b.time=0.;b.weaponEvents=[];scene.ingest(b.duplicate(true))
    check(not scene.engagement_mode and fx.history.is_empty(),"session change clears combat camera and history")
    check(scene.last_snapshot==b,"presentation leaves latest public snapshot unchanged")
    scene.prepare_shutdown();scene.queue_free();layer.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
