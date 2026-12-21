extends SceneTree
# Actual replay plus isolated DTO contract for visual events not present in the replay.
var n:=0
var bad:=0
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    n+=1;print(("PASS " if v else "FAIL ")+msg)
    if not v:bad+=1
func capture(name:String)->void:
    if DisplayServer.get_name()=="headless":return
    await process_frame
    await RenderingServer.frame_post_draw
    var im:=root.get_texture().get_image()
    check(im.get_size()==Vector2i(2560,1440),"actual QHD "+name)
    check(im.save_png(OS.get_environment("FOGLINE_QA_OUT")+"/QHD-"+name+".png")==OK,"wrote "+name)
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true;root.add_child(scene)
    var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/volumetric-combat-replay.json"))
    scene.ingest_terrain(data.terrain)
    var seg:Dictionary=data.segments.back()
    scene.ingest(seg.frames[0])
    scene.apply_camera(2,true)
    var fx=scene.weapon_fx
    check(fx.history.is_empty(),"no historical effects at connection")
    var peak:=0
    var last:Dictionary
    for i in range(53):
        last=seg.frames[i];scene.ingest(last)
        peak=maxi(peak,fx.used)
    check(peak>0 and peak<=fx.LIMIT,"public engine events animate bounded FX")
    check(fx.history.any(func(e):return e.stage=="resolve" and e.result=="intercepted"),"recorded interception only")
    scene.apply_camera(3,true)
    fx.draw_at(float(last.time))
    check(fx.used>0,"cinematic camera displays combat effects")
    check(fx.used_lights>0 and fx.used_lights<=fx.LIGHT_LIMIT,"real public launch creates bounded cinematic lights")
    check(fx.used_sparks>0 and fx.used_sparks<=fx.SPARK_LIMIT,"real public event creates bounded sparks")
    var ship=scene.models.get("FREMM-DA-1")
    if ship!=null:
        scene.camera.position=ship.position+Vector3(-3.2,2.1,4.8)
        scene.camera.look_at(ship.position+Vector3(0,.15,0),Vector3.UP)
        scene.camera.fov=38.
        scene.update_model_lods()
        scene.ocean_clock=float(last.time)
        await capture("combat-replay-F4")
    scene.apply_camera(2,true)
    scene.camera.projection=Camera3D.PROJECTION_ORTHOGONAL
    scene.camera.position=Vector3(703,95,434+77);scene.camera.look_at(Vector3(703,0,434),Vector3.UP);scene.camera.size=200.
    await capture("combat-replay-F3")
    # Isolated public hit test. No gameplay victory or real target is implied.
    var dt:Dictionary=last.duplicate(true)
    dt.time=float(last.time)+.2
    dt.weaponEvents=[{"id":fx.seen_id+1,"time":dt.time,"family":"canon","stage":"resolve","pid":"QA-spray","point":{"x":660.0,"y":480.0},"result":"hit"}]
    scene.ingest(dt)
    check(fx.used_rings==1 and fx.rings.size()<=fx.RING_LIMIT,"surface hit creates one bounded spray ring (DTO)")
    var cue:int=fx.cue_count
    scene.ingest(dt)
    check(fx.cue_count==cue,"duplicate event never creates second cue")
    fx.set_view(3,true);fx.draw_at(float(dt.time))
    check(fx.used==0 and fx.used_rings==0 and fx.used_lights==0 and fx.used_sparks==0,"reduced animation hides smoke, rings, light and sparks")
    fx.set_view(1,false);fx.draw_at(float(dt.time))
    check(fx.used==0 and fx.used_rings==0,"strategic/tactical remain uncluttered")
    fx.set_view(3,false)
    dt.time=float(dt.time)+5.;dt.weaponEvents=[];dt.projectiles=[]
    scene.ingest(dt);fx.draw_at(float(dt.time))
    check(fx.history.is_empty() and fx.used_rings==0 and fx.used==0 and fx.used_lights==0 and fx.used_sparks==0,"all transient effects expire in simulation time")
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
