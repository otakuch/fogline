extends SceneTree
# Original engine-generated public fixtures only; isolated render, not live mission.
var n:=0
var bad:=0
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    n+=1;print(("PASS " if v else "FAIL ")+msg)
    if not v:bad+=1
func read_fixture(name:String)->Dictionary:
    return JSON.parse_string(FileAccess.get_file_as_string("res://tests/"+name+".json"))
func capture(name:String)->void:
    if DisplayServer.get_name()=="headless":return
    await process_frame;await RenderingServer.frame_post_draw
    var im:=root.get_texture().get_image()
    check(im.get_size()==Vector2i(2560,1440),"actual QHD "+name)
    check(im.save_png(OS.get_environment("FOGLINE_QA_OUT")+"/QHD-"+name+".png")==OK,"wrote "+name)
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate();scene.offline_test=true;root.add_child(scene)
    var d:=read_fixture("volumetric-combat-replay")
    scene.ingest_terrain(d.terrain)
    var frames:Array=d.segments[0].frames
    for i in range(34):scene.ingest(frames[i])
    scene.crisis_console.hide();scene.apply_camera(3,true);scene.set_render_quality(1)
    await process_frame;await process_frame
    var fx=scene.weapon_fx
    var e:Dictionary={}
    for w in fx.history:
        if w.family=="canon" and w.stage=="launch":e=w
    check(not e.is_empty(),"real recorded public defense cannon launch")
    var naval=scene.models[e.unit] if not e.is_empty() else null
    check(is_instance_valid(naval) and naval.turret_flash.visible,"recorded cannon triggers decorative visible pulse")
    await capture("v020-defense-replay")
    scene.ingest(read_fixture("avaries-before"));scene.ingest(read_fixture("avaries-event"))
    scene.crisis_console.hide();scene.apply_camera(3,true)
    await process_frame;await process_frame
    var own=scene.models[scene.selected_unit]
    check(own.damage_stage==2 and own.fire_condition>.0,"recorded own hull damage and fire state")
    check(scene.ship_damage_fx.flame_count==1 and scene.ship_damage_fx.active_count>0,"recorded incident creates persistent fire and smoke")
    await capture("v020-fire-replay")
    scene.ingest(read_fixture("avaries-clear"));scene.crisis_console.hide()
    check(scene.ship_damage_fx.flame_count==0 and scene.ship_damage_fx.active_count==0 and own.damage_stage==2,"recorded intervention extinguishes fire, damage remains")
    scene.prepare_shutdown();scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
