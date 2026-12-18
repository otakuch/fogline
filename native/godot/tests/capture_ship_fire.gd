extends SceneTree
# Public engine replay, close camera. Muzzle and smoke are presentation-only cues.
func _initialize()->void: call_deferred("run")
func orb(parent: Node3D, radius: float, color: Color)->MeshInstance3D:
    var node:=MeshInstance3D.new()
    var mesh:=SphereMesh.new()
    mesh.radius=radius
    mesh.height=radius*2.0
    node.mesh=mesh
    var mat:=StandardMaterial3D.new()
    mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
    mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
    mat.albedo_color=color
    node.material_override=mat
    node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    parent.add_child(node)
    return node
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    var data:Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://tests/ship-fire-replay.json"))
    scene.ingest_terrain(data.terrain)
    scene.feedback.set_ambience(0)
    scene.feedback.set_alerts(0)
    var folder:=ProjectSettings.globalize_path("res://../ship_fire_frames")
    DirAccess.make_dir_recursive_absolute(folder)
    var flash:MeshInstance3D
    var core:MeshInstance3D
    var smoke:MeshInstance3D
    var i:=0
    for s in data.frames:
        scene.ingest(s)
        scene.ocean_clock=float(s.time)*.5
        scene.apply_camera(3,true)
        for model in scene.models.values(): model.advance_visual(.5,false)
        var ship=scene.models["FREMM-DA-1"]
        var target:Vector3=ship.position+Vector3(0,.35,0)
        var offset:Vector3=ship.display.global_transform.basis*Vector3(4.4,1.9,-3.3)
        scene.camera.position=target+offset
        scene.camera.look_at(target,Vector3.UP)
        scene.camera.fov=36
        if not is_instance_valid(flash):
            flash=orb(ship.display,.17,Color(1,.49,.08,.85))
            core=orb(ship.display,.09,Color(1,.96,.72,1))
            smoke=orb(ship.display,.18,Color(.65,.68,.68,.36))
        var age:=99.0
        for e in data.events:
            var dt:float=float(s.time)-float(e.time)
            if dt>=-.00001:age=minf(age,maxf(0,dt))
        flash.visible=age<.25
        core.visible=age<.17
        smoke.visible=age<.75
        flash.position=Vector3(0,.37,-.98)
        core.position=flash.position
        smoke.position=flash.position+Vector3(.04,age*.24,0)
        flash.scale=Vector3(1.0,1.0,1.6)*(1.0-clampf(age/.34,0,.7))
        smoke.scale=Vector3.ONE*(1.0+minf(age,.75)*2.1)
        await process_frame
        await RenderingServer.frame_post_draw
        var img:=root.get_texture().get_image()
        if img==null or img.get_size()!=Vector2i(2560,1440):
            printerr("invalid image size")
            quit(1)
            return
        if img.save_png(folder+"/frame-%03d.png"%i)!=OK:quit(1);return
        print("FRAME ",i," time ",s.time," shot age ",age)
        i+=1
    quit(0)
