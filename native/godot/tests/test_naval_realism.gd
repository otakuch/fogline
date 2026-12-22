extends SceneTree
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
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true;root.add_child(scene)
    var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/volumetric-combat-replay.json"))
    scene.ingest_terrain(data.terrain)
    var seg:Dictionary=data.segments.back()
    for i in range(53):scene.ingest(seg.frames[i])
    var snap:Dictionary=seg.frames[52].duplicate(true)
    # Recorded public gameplay only; artificial pause solely for isolated UI test.
    snap.paused=true;snap.pauseCauses=["native-user"];snap.pendingCrisis=null;snap.dossierCrisis=null
    scene.ingest(snap)
    scene.crisis_console.hide()
    scene.apply_camera(3,true)
    await process_frame;await process_frame
    var model=scene.models[scene.selected_unit]
    check(model.initialized and model.lod==2,"hero LOD")
    check(model.finish_materials.size()>4,"paint, glass and metal material classes")
    var m:ShaderMaterial=model.finish_materials[0]
    check(m.get_shader_parameter("rough_tex")!=null and m.get_shader_parameter("normal_tex")!=null,"separate PBR roughness and normal maps")
    var original:Dictionary=scene.last_snapshot.duplicate(true)
    model.sync_public({"damage":{"hull":42,"fire":63,"flood":40,"propulsion":30,"sensors":55}},true)
    check(model.subsystem_condition.distance_to(Vector3(.70,.45,.40))<.001,"localized aesthetic subsystem damage")
    check(absf(float(m.get_shader_parameter("burn_amount"))-.63)<.001,"progressive fire parameter")
    model.sync_public({"damage":{"hull":1,"fire":99,"flood":99,"propulsion":1,"sensors":1}},false)
    check(model.subsystem_condition==Vector3.ZERO and model.fire_condition==0.,"no damage inference on non-owned")
    model.sync_public(scene.chart.unit(scene.selected_unit),true)
    scene.set_render_quality(0)
    check(root.msaa_3d==Viewport.MSAA_DISABLED and not scene.weapon_fx.close_lighting,"Eco disables MSAA and combat lights")
    check(float(m.get_shader_parameter("high_detail"))==0.,"Eco material path")
    scene.set_render_quality(2)
    check(root.msaa_3d==Viewport.MSAA_4X and scene.weapon_fx.close_lighting,"Ultra quality path")
    scene.set_render_quality(1)
    check(root.msaa_3d==Viewport.MSAA_2X and float(m.get_shader_parameter("high_detail"))==1.,"balanced quality")
    scene.toggle_night()
    check(scene.applied_night and scene.scene_sun.light_energy<.4,"night is local illumination mode")
    await capture("night")
    scene.apply_camera(1,true);await process_frame;await process_frame
    check(not scene.applied_night and is_equal_approx(scene.scene_sun.light_energy,1.18),"tactical light unaffected by night")
    scene.toggle_night();scene.apply_camera(3,true);await process_frame
    check(scene.last_snapshot==original,"visual quality and night do not mutate public DTO")
    snap.paused=false;scene.ingest(snap);scene.toggle_photo()
    check(not scene.photo_mode,"photo requires pause")
    snap.paused=true;scene.ingest(snap);scene.crisis_console.hide()
    scene.toggle_photo()
    check(scene.photo_mode and not scene.hud.visible and not scene.chart.enabled(),"photo hides HUD and disables orders")
    var p:Vector3=scene.camera.position
    var e:=InputEventMouseMotion.new();e.button_mask=MOUSE_BUTTON_MASK_RIGHT;e.relative=Vector2(45,-25)
    scene.photo_input(e)
    check(p.distance_to(scene.camera.position)>.12,"photo orbit")
    var old_pivot:Vector3=scene.camera_pivot()
    e.button_mask=MOUSE_BUTTON_MASK_MIDDLE;e.relative=Vector2(40,25);scene.photo_input(e)
    check(old_pivot.distance_to(scene.camera_pivot())>.03,"photo free translation")
    var wheel:=InputEventMouseButton.new();wheel.pressed=true;wheel.button_index=MOUSE_BUTTON_WHEEL_UP;scene.photo_input(wheel)
    check(scene.photo_distance<1.,"photo distance")
    await capture("photo")
    scene.leave_photo()
    check(not scene.photo_mode and scene.hud.visible and scene.level==3,"photo restores interface and camera")
    check(scene.replay.frames.size()>2 and scene.replay.frames.size()<=scene.replay.LIMIT,"bounded replay public history")
    check(scene.replay.frames.any(func(f):return not f.events.is_empty()),"actual recorded weapon events")
    scene.toggle_replay()
    check(scene.replay.visible and not scene.chart.enabled(),"replay input shield")
    var index:int=scene.replay.cursor
    scene.replay.seek.value=min(index+1,scene.replay.frames.size()-1)
    check(scene.replay.cursor>=index,"replay scrub")
    await capture("replay")
    scene.replay.close()
    check(not scene.replay.visible and not scene.command_inflight,"replay leaves live session unchanged")
    var weather:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/cinematic-weather-replay.json"))
    scene.ingest(weather.weather);scene.crisis_console.hide();scene.apply_camera(3,true);scene.ocean_clock=float(weather.weather.time);scene._process(3.)
    await process_frame;await process_frame
    check(scene.weather_value==1. and scene.scene_environment.fog_enabled and scene.rain.visible,"actual public rough weather enables fog and rain")
    await capture("storm")
    scene.reduced_motion=true;await process_frame;await process_frame
    check(not scene.rain.visible and not scene.cinematic_sea.active,"reduced animation hides rain and waves")
    scene.apply_camera(1,true);await process_frame;await process_frame
    check(not scene.scene_environment.fog_enabled and not scene.rain.visible,"tactical view free of fog and rain")
    check(scene.replay.session.contains(str(weather.weather.mission)),"history reset on mission change")
    scene.prepare_shutdown();scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
