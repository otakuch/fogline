extends SceneTree
func _initialize()->void:call_deferred("run")
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true;root.add_child(scene)
    var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/rescue-replay.json"))
    scene.ingest_terrain(data.terrain)
    scene.feedback.set_ambience(0);scene.feedback.set_alerts(0)
    var hud:=CanvasLayer.new();hud.layer=10;root.add_child(hud)
    var panel:=ColorRect.new();panel.color=Color("#081923");panel.position=Vector2(840,1220);panel.size=Vector2(880,90);hud.add_child(panel)
    var title:=Label.new();title.position=Vector2(865,1231);title.add_theme_font_override("font",preload("res://fonts/IBMPlexMono.ttf"));title.add_theme_font_size_override("font_size",24);title.modulate=Color("#b7f1df");hud.add_child(title)
    var folder:=ProjectSettings.globalize_path("res://../rescue_frames");DirAccess.make_dir_recursive_absolute(folder)
    var i:=0
    for s in data.frames:
        var t:float=s.time
        var chapter:=""
        var center:=Vector3(625,0,574)
        var zoom:=17.0
        if t<3.8:
            chapter="01 / AVARIES — intervention de l’équipe"
        elif t>=4.0 and t<8.0:
            chapter="02 / SAUVETAGE — intervention navale"
            center=Vector3(704,0,574);zoom=24.0
        elif t>=15.0 and t<20.0:
            chapter="03 / RÉPARATION — escorte en cours"
            center=Vector3(float(s.units[0].x),0,float(s.units[0].y));zoom=18.0
        elif t>=289.0 and t<299.0:
            chapter="04 / COMBAT — défense du convoi"
            center=Vector3(675,0,501);zoom=145.0
        else:continue
        scene.ingest(s)
        scene.ocean_clock=t*.5
        scene.apply_camera(2,true)
        for model in scene.models.values():model.advance_visual(.2,false)
        scene.camera.position=center+Vector3(0,90,77);scene.camera.look_at(center,Vector3.UP);scene.camera.size=zoom
        title.text=chapter+"\nREJEU MOTEUR 1×  |  QHD  |  T+%02d:%04.1f"%[int(t)/60,fmod(t,60.0)]
        await process_frame;await RenderingServer.frame_post_draw
        var img:=root.get_texture().get_image()
        if img==null or img.get_size()!=Vector2i(2560,1440):quit(1);return
        if img.save_jpg(folder+"/frame-%04d.jpg"%i,.95)!=OK:quit(1);return
        print("FRAME ",i," ",t)
        i+=1
    scene.ingest(data.debrief)
    title.text="05 / DÉBRIEFING — résultat moteur\nFIN DE MISSION • coupe temporelle"
    await process_frame;await RenderingServer.frame_post_draw
    var img:=root.get_texture().get_image()
    for j in range(15):
        img.save_jpg(folder+"/frame-%04d.jpg"%(i+j),.95)
    quit(0)
