extends SceneTree
# Automated stereo bus capture from original SFX, controlled source positions.
func _initialize()->void:call_deferred("run")
func sample(audio:Node,record:AudioEffectRecord,x:float)->Vector2:
    audio.stop_all()
    await create_timer(.15).timeout
    record.set_recording_active(true)
    audio.dispatch("canon",false,{"x":x,"y":-5.})
    await create_timer(.65).timeout
    record.set_recording_active(false)
    var wav:AudioStreamWAV=record.get_recording()
    if wav==null or not wav.stereo or wav.format!=AudioStreamWAV.FORMAT_16_BITS:return Vector2.ZERO
    var sums:=Vector2.ZERO
    var data:PackedByteArray=wav.data
    var count:=data.size()/4
    if count==0:return Vector2.ZERO
    for i in range(count):
        var l:=float(data.decode_s16(i*4))/32768.
        var r:=float(data.decode_s16(i*4+2))/32768.
        sums+=Vector2(l*l,r*r)
    return Vector2(sqrt(sums.x/count),sqrt(sums.y/count))
func run()->void:
    var scene:=Node3D.new();root.add_child(scene)
    var cam:=Camera3D.new();scene.add_child(cam);cam.current=true
    var audio=load("res://CombatFeedback.gd").new();scene.add_child(audio);audio.listener_camera=cam;audio.set_view(3,false)
    var record:=AudioEffectRecord.new();record.format=AudioStreamWAV.FORMAT_16_BITS
    AudioServer.add_bus_effect(0,record)
    var right:=await sample(audio,record,5.)
    var left:=await sample(audio,record,-5.)
    print("STEREO RMS [L,R] right source=",right," left source=",left)
    var ok:=right.y>right.x*1.10 and left.x>left.y*1.10 and right.y>.00001 and left.x>.00001
    print("RESULT ", "PASS" if ok else "FAIL", " stereo pan follows side of public source")
    audio.stop_all();AudioServer.remove_bus_effect(0,0);record=null;scene.queue_free()
    await process_frame;await create_timer(.20).timeout;await process_frame
    quit(0 if ok else 1)
