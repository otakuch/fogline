extends SceneTree
const Naval=preload("res://NavalVisual.gd")
const Sea=preload("res://CinematicSea.gd")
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
    for profile in Naval.PROFILES:
        var v:=Naval.new();root.add_child(v);v.setup(profile,Vector3(10,0,20));v.set_lod(2)
        check(is_instance_valid(v.radar),profile+" separate animated radar")
        check(is_instance_valid(v.turret)==(profile!="humanitarian"),profile+" appropriate cosmetic turret")
        check(v.finish_materials.size()>0,profile+" local ship finish")
        var peer:=Naval.new();root.add_child(peer);peer.setup(profile,Vector3(20,0,20));peer.set_lod(2)
        v.sync_public({"damage":{"hull":36,"fire":55,"sensors":100}},true)
        check(is_equal_approx(v.hull_condition,.64) and is_equal_approx(v.fire_condition,.55),profile+" own public condition")
        check(peer.hull_condition==0. and peer.finish_materials[0]!=v.finish_materials[0],profile+" per-ship material isolation")
        v.sync_public({"damage":{"hull":2,"fire":99}},false)
        check(v.hull_condition==0. and v.fire_condition==0.,profile+" no condition inference from non-owned DTO")
        var base:=v.position
        v.advance_visual(.2,false,1.,1.,true,Vector2(10,20),.22)
        check(v.position==base and v.display.position.is_zero_approx(),profile+" no change to authoritative world position")
        check(v.contact_patch.visible,profile+" local hull contact wash in F4")
        check(absf(v.levels[2].rotation.x)<=.046 and absf(v.levels[2].rotation.z)<=.066 and absf(v.levels[2].position.y)<.06,profile+" bounded wave motion")
        if is_instance_valid(v.radar):
            var a:float=v.radar.rotation.y
            v.advance_visual(.2,false,2.,1.,true,Vector2(10,20),.25)
            check(v.radar.rotation.y!=a,profile+" visible radar motion")
            var b:float=v.radar.rotation.y
            v.advance_visual(.2,false,2.,1.,true,Vector2(10,20),.25)
            check(is_equal_approx(v.radar.rotation.y,b),profile+" frozen visual time does not advance rotor")
        if is_instance_valid(v.turret):
            check(v.turret.position.distance_to(v.turret_home)>.001 and is_zero_approx(v.turret.rotation.y),profile+" public launch recoil, no aiming")
        v.advance_visual(.2,true,2.,1.,true,Vector2(10,20),.25)
        check(v.levels[2].rotation.is_zero_approx() and v.levels[2].position.y==0.,profile+" reduced motion returns neutral pose")
        v.advance_visual(.2,false,2.,1.,false,Vector2(10,20),-1.)
        check(not v.contact_patch.visible,profile+" tactical view has no hull contact wash")
        v.queue_free();peer.queue_free()
    await process_frame
    check(Sea.weight(Vector2(15.,0.),Vector2.ZERO)==0.,"patch displacement fades before boundary")
    check(absf(Sea.height(Vector2(2,3),4.,1.))<.06,"weather wave elevation bounded")
    var scene=load("res://Main.tscn").instantiate();scene.offline_test=true;root.add_child(scene)
    var d:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/cinematic-weather-replay.json"))
    scene.ingest_terrain(d.terrain);scene.ingest(d.before)
    var sea=scene.cinematic_sea
    check(sea.mesh.get_faces().size()/3==8200,"bounded 8,200 triangle patch and rim")
    for level in range(3):
        scene.apply_camera(level,true);await process_frame
        check(not sea.active and sea.flat.visible,"flat water F%d"%(level+1))
    scene.apply_camera(3,true);await process_frame
    check(sea.active and not sea.flat.visible,"local wave geometry only in cinematic perspective")
    var pivot:Vector3=scene.camera_pivot()
    check(sea.center.distance_to(Vector2(pivot.x,pivot.z))<=.36,"grid follows public camera pivot")
    scene.reduced_motion=true;await process_frame
    check(not sea.active and sea.flat.visible,"reduced animation keeps flat sea")
    scene.reduced_motion=false
    var sun_before:float=scene.scene_sun.light_energy
    var initial_weather:bool=d.before.convoy.roughWeather
    var active_weather:bool=d.weather.convoy.roughWeather
    check(not initial_weather and active_weather and d.weather.time>d.before.time,"weather replay contains actual public transition")
    scene.ingest(d.weather);scene.apply_camera(3,true)
    scene._process(3.)
    check(scene.render_weather>.99 and scene.scene_sun.light_energy<sun_before,"public weather softens sun and changes ocean")
    check(scene.cinematic_hint.text.begins_with("MER DÉGRADÉE"),"public weather status visible in cinematic view")
    check(scene.last_snapshot==d.weather,"presentation leaves snapshot untouched")
    # Replay capture at observed public event, not an invented environment.
    scene.ocean_clock=float(d.weather.time)
    await capture("weather-replay")
    scene.apply_camera(1,true);await process_frame;await process_frame
    print("TACTICAL sea=%s light=%.5f level=%d"%[sea.active,scene.scene_sun.light_energy,scene.level])
    check(not sea.active and is_equal_approx(scene.scene_sun.light_energy,1.18),"tactical lighting restored")
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
