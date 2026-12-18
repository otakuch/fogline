extends SceneTree
# Isolated diagnostic render with synthetic DTOs, explicitly not a gameplay replay.
func _initialize()->void:call_deferred("run")
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate();scene.offline_test=true;root.add_child(scene)
    var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/volumetric-combat-replay.json"))
    scene.ingest_terrain(data.terrain);scene.feedback.set_ambience(0);scene.feedback.set_alerts(0)
    # Use the known terrain and friendly units from public data; replace combat DTOs only here.
    var base:Dictionary=data.segments.back().frames[0].duplicate(true)
    base.weaponEvents=[];base.projectiles=[];base.defenseEvents=[];base.runId=-100
    scene.ingest(base);scene.apply_camera(2,true)
    var hud:=CanvasLayer.new();hud.layer=10;root.add_child(hud)
    var panel:=ColorRect.new();panel.color=Color("#081923");panel.position=Vector2(490,100);panel.size=Vector2(1520,146);hud.add_child(panel)
    var label:=Label.new();label.text="BANC DE TEST VFX  /  DONNÉES SYNTHÉTIQUES";label.position=Vector2(516,120);label.add_theme_font_override("font",preload("res://fonts/IBMPlexMono.ttf"));label.add_theme_font_size_override("font_size",34);label.modulate=Color("#e9c59e");hud.add_child(label)
    var desc:=Label.new();desc.text="Missile antinavire et torpille — animation 1×, hors combat simulé";desc.position=Vector2(516,173);desc.add_theme_font_size_override("font_size",27);hud.add_child(desc)
    var status:=Label.new();status.position=Vector2(2106,1050);status.add_theme_font_size_override("font_size",26);status.modulate=Color("#b7f1df");hud.add_child(status)
    var labels:Array[Label]=[]
    for name in ["MISSILE / TEST","TORPILLE / TEST"]:
        var l:=Label.new();l.text=name;l.add_theme_font_size_override("font_size",24);l.modulate=Color("#a8e7d8");hud.add_child(l);labels.append(l)
    var folder:=ProjectSettings.globalize_path("res://../weapon_profile_frames");DirAccess.make_dir_recursive_absolute(folder)
    var origin:=Vector2(662,479);var m_end:=Vector2(688,492);var t_end:=Vector2(645,501)
    var events:Array=[]
    var cursor:=0
    var t0:float=base.time
    for i in range(96):
        var t:=float(i)/12.;var s:=base.duplicate(true);s.time=t0+t
        if i==12:
            events.append({"id":1,"time":s.time,"family":"antinavire","stage":"launch","pid":"QA-M","unit":"QA","point":{"x":origin.x,"y":origin.y},"result":null})
        if i==24:
            events.append({"id":2,"time":s.time,"family":"torpille","stage":"launch","pid":"QA-T","unit":"QA","point":{"x":origin.x,"y":origin.y},"result":null})
        if i==52:
            events.append({"id":3,"time":s.time,"family":"antinavire","stage":"resolve","pid":"QA-M","unit":"QA","point":{"x":m_end.x,"y":m_end.y},"result":"hit"})
        if i==67:
            events.append({"id":4,"time":s.time,"family":"torpille","stage":"resolve","pid":"QA-T","unit":"QA","point":{"x":t_end.x,"y":t_end.y},"result":"hit"})
        s.weaponEvents=events.duplicate(true)
        var mp:=origin.lerp(m_end,clampf((t-1.)/(52./12.-1.),0,1))
        var tp:=origin.lerp(t_end,clampf((t-2.)/(67./12.-2.),0,1))
        var tracks:Array=[]
        if i>=12 and i<52:tracks.append({"pid":"QA-M","family":"antinavire","x":mp.x,"y":mp.y})
        if i>=24 and i<67:tracks.append({"pid":"QA-T","family":"torpille","x":tp.x,"y":tp.y})
        s.projectiles=tracks
        scene.ingest(s);scene.ocean_clock=t*.5;scene.apply_camera(2,true)
        var center:=Vector3(667,0,490)
        scene.camera.position=center+Vector3(0,90,77);scene.camera.look_at(center,Vector3.UP);scene.camera.size=46.
        labels[0].position=scene.camera.unproject_position(Vector3(mp.x,2.,mp.y))+Vector2(20,-32);labels[0].visible=i>=12 and i<52
        labels[1].position=scene.camera.unproject_position(Vector3(tp.x,.1,tp.y))+Vector2(-125,-45);labels[1].visible=i>=24 and i<67
        status.text="PROFILS VFX\n"+("PROPULSION\n" if i>=12 and i<52 else "")+("SILLAGE\n" if i>=24 and i<67 else "")+("IMPACT TEST\n" if i>=52 else "")
        await process_frame;await RenderingServer.frame_post_draw
        var img:=root.get_texture().get_image()
        if img==null or img.get_size()!=Vector2i(2560,1440):quit(1);return
        if img.save_jpg(folder+"/frame-%03d.jpg"%i,.96)!=OK:quit(1);return
        print("FRAME ",i," ",t)
    quit(0)
