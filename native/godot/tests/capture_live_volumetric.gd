extends SceneTree
func _initialize()->void:call_deferred("run")
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true;root.add_child(scene)
    var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/volumetric-combat-replay.json"))
    scene.ingest_terrain(data.terrain)
    scene.feedback.set_ambience(0);scene.feedback.set_alerts(0)
    var hud:=CanvasLayer.new();hud.layer=10;root.add_child(hud)
    var panel:=ColorRect.new();panel.color=Color("#081923");panel.position=Vector2(2100,885);panel.size=Vector2(438,159);hud.add_child(panel)
    var title:=Label.new();title.text="REJEU 1× / VFX";title.position=Vector2(2112,897);title.add_theme_font_override("font",preload("res://fonts/IBMPlexMono.ttf"));title.add_theme_font_size_override("font_size",29);title.modulate=Color("#b7f1df");hud.add_child(title)
    var subtitle:=Label.new();subtitle.text="Interceptions moteur\nTrajets défensifs illustratifs";subtitle.position=Vector2(2112,945);subtitle.add_theme_font_size_override("font_size",20);hud.add_child(subtitle)
    var status:=Label.new();status.position=Vector2(2106,1050);status.add_theme_font_size_override("font_size",26);status.modulate=Color("#b7f1df");hud.add_child(status)
    var folder:=ProjectSettings.globalize_path("res://../live_volumetric_frames");DirAccess.make_dir_recursive_absolute(folder)
    var segment:Dictionary=data.segments.back()
    var i:=0
    for s in segment.frames:
        scene.ingest(s)
        scene.ocean_clock=float(s.time)*.5
        scene.apply_camera(2,true)
        for model in scene.models.values():model.advance_visual(.5,false)
        var center:=Vector3(703,0,434)
        scene.camera.position=center+Vector3(0,90,77);scene.camera.look_at(center,Vector3.UP);scene.camera.size=200.
        var labels:Array[String]=[]
        for e in scene.weapon_fx.history:
            if e.stage=="resolve" and e.result=="intercepted" and float(s.time)-float(e.time)<3.0:
                labels.append("MER-AIR" if e.family=="mer_air" else "CANON")
        status.text="INTERCEPTIONS\n"+("\n".join(labels) if not labels.is_empty() else "EN VEILLE")
        await process_frame;await RenderingServer.frame_post_draw
        var img:=root.get_texture().get_image()
        if img==null or img.get_size()!=Vector2i(2560,1440):quit(1);return
        if img.save_jpg(folder+"/frame-%03d.jpg"%i,.96)!=OK:quit(1);return
        print("FRAME ",i," ",s.time," volumes ",scene.weapon_fx.used)
        i+=1
    quit(0)
