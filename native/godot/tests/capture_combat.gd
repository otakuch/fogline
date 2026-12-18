extends SceneTree
# Offline replay of public snapshots from Alpha 2; no synthetic combat events.
func _initialize()->void:call_deferred("run")
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/combat-replay.json"))
    scene.ingest_terrain(data.terrain)
    scene.feedback.set_ambience(0)
    scene.feedback.set_alerts(0)
    var folder:=ProjectSettings.globalize_path("res://../video_frames")
    DirAccess.make_dir_recursive_absolute(folder)
    var i:=0
    for f in data.frames:
        scene.ingest(f.snapshot)
        scene.ocean_clock=float(f.snapshot.time)*.5
        scene.apply_camera(int(f.camera),true)
        # Freeze sample interpolation at the recorded public position.
        for model in scene.models.values():model.advance_visual(.5,false)
        await process_frame
        await RenderingServer.frame_post_draw
        var img:=root.get_texture().get_image()
        if img==null or img.get_size()!=Vector2i(2560,1440):
            printerr("invalid image size")
            quit(1)
            return
        var ok:=img.save_png(folder+"/frame-%03d.png"%i)
        if ok!=OK:quit(1);return
        print("FRAME ",i," ",f.phase," ",f.snapshot.time)
        i+=1
    quit(0)
