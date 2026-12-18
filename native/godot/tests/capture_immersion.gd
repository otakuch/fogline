extends SceneTree
# Render the actual Main scene from two authentic recorded public engine snapshots.
# This is a snapshot replay, not live gameplay recording or benchmark.
func _initialize()->void:call_deferred("run")
func read_json(name:String)->Dictionary:
    return JSON.parse_string(FileAccess.get_file_as_string("res://tests/"+name+".json"))
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    scene.ingest_terrain(read_json("immersion-terrain"))
    scene.ingest(read_json("immersion-before"))
    scene.ingest(read_json("immersion-event"))
    scene.feedback.set_ambience(0)
    scene.feedback.set_alerts(0)
    for i in [0,1,2,3]:
        scene.apply_camera(i,true)
        await process_frame
        await RenderingServer.frame_post_draw
        await process_frame
        await RenderingServer.frame_post_draw
        var img:=root.get_texture().get_image()
        if img==null or img.get_size()!=Vector2i(2560,1440):
            printerr("invalid image size ",img.get_size() if img else "null")
            quit(1)
            return
        var path:=ProjectSettings.globalize_path("res://../previews/FOGLINE-v070-F%d-QHD.png"%(i+1))
        var ok:=img.save_png(path)
        print("CAPTURE ",path," ",img.get_size()," error=",ok)
        if ok!=OK:quit(1);return
    quit(0)
