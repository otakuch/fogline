extends SceneTree
func _initialize()->void:call_deferred("run")
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/ship-fire-replay.json"))
    scene.ingest_terrain(data.terrain)
    scene.feedback.set_ambience(0);scene.feedback.set_alerts(0)
    scene.ingest(data.frames[0])
    scene.apply_camera(2,true)
    var ship=scene.models["FREMM-DA-1"]
    var fx=load("res://ReplayGunnery.gd").new()
    scene.add_child(fx);fx.setup(ship)
    var sub:=SubViewport.new()
    sub.size=Vector2i(860,430)
    sub.world_3d=root.world_3d
    sub.render_target_update_mode=SubViewport.UPDATE_ALWAYS
    scene.add_child(sub)
    var close:=Camera3D.new();close.projection=Camera3D.PROJECTION_ORTHOGONAL;close.size=2.3
    sub.add_child(close);close.make_current()
    var layer:=CanvasLayer.new();layer.layer=10;root.add_child(layer)
    var border:=ColorRect.new();border.color=Color("#78b9ad");border.position=Vector2(24,105);border.size=Vector2(872,474);layer.add_child(border)
    var panel:=ColorRect.new();panel.color=Color("#07151d");panel.position=Vector2(27,108);panel.size=Vector2(866,468);layer.add_child(panel)
    var rect:=TextureRect.new();rect.texture=sub.get_texture();rect.position=Vector2(30,140);rect.size=Vector2(860,430);rect.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;layer.add_child(rect)
    var label:=Label.new();label.text="F3  /  DÉTAIL DE LA TOURELLE";label.position=Vector2(40,111);label.add_theme_font_size_override("font_size",24);layer.add_child(label)
    var folder:=ProjectSettings.globalize_path("res://../semi_fire_frames")
    DirAccess.make_dir_recursive_absolute(folder)
    var i:=0
    for s in data.frames:
        scene.ingest(s)
        scene.ocean_clock=float(s.time)*.5
        scene.apply_camera(2,true)
        scene.feedback.mesh_node.hide()
        for model in scene.models.values(): model.advance_visual(.5,false)
        var center:=Vector3(614,0,513)
        scene.camera.position=center+Vector3(0,90,77)
        scene.camera.look_at(center,Vector3.UP)
        scene.camera.size=92.0
        fx.update_at(float(s.time),data.events)
        var target:Vector3=ship.display.to_global(Vector3(0,.28,-.45))
        var offset:Vector3=ship.display.global_transform.basis*Vector3(3.9,3.8,-3.3)
        close.global_position=target+offset;close.look_at(target,Vector3.UP)
        await process_frame
        await RenderingServer.frame_post_draw
        var img:=root.get_texture().get_image()
        if img==null or img.get_size()!=Vector2i(2560,1440):quit(1);return
        if img.save_jpg(folder+"/frame-%03d.jpg"%i,.96)!=OK:quit(1);return
        print("FRAME ",i," ",s.time)
        i+=1
    quit(0)
