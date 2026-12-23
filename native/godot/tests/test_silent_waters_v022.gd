extends SceneTree
var n:=0
var bad:=0
func _initialize()->void:call_deferred("run")
func ck(b:bool,l:String)->void:
    n+=1;print(("PASS " if b else "FAIL ")+l)
    if not b:bad+=1
func read_json(name:String)->Dictionary:
    return JSON.parse_string(FileAccess.get_file_as_string("res://tests/"+name+".json"))
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    scene.ingest_terrain(read_json("silent-terrain"))
    var data:=read_json("silent-ui")
    scene.ingest(data)
    scene.crisis_console.hide()
    await process_frame
    ck(root.size==Vector2i(2560,1440),"QHD viewport dimensions")
    ck(scene.acoustic_profile.visible,"acoustic view visible for own submarine")
    var p:Dictionary=scene.acoustic_profile.profile
    ck(p.get("sample") is Dictionary and p.get("depth")!=null,"real acoustic measurement and own depth")
    ck(not p.has("truth") and not p.has("enemyDepth"),"no hidden submarine data in diagram")
    ck(scene.acoustic_profile.size.x>=240 and scene.acoustic_profile.size.y>=190,"minimum diagram size")
    ck(scene.acoustic_profile.get_global_rect().end.x<=root.size.x,"diagram fits QHD horizontally")
    var idx:=-1
    for i in scene.order_selector.item_count:
        if scene.order_selector.get_item_metadata(i).id=="asm:profile":idx=i
    ck(idx>=0,"survey action in unit selector")
    var fixture:=data.duplicate(true)
    for u in fixture.units:
        if u.id==fixture.selectedUnit:u.acoustic.sample=null
    scene.ingest(fixture)
    ck(scene.acoustic_profile.visible and scene.acoustic_profile.profile.get("sample")==null,"unmeasured profile has no invented layer")
    for u in fixture.units:
        if u.type=="recon":fixture.selectedUnit=u.id;break
    scene.ingest(fixture)
    ck(not scene.acoustic_profile.visible,"diagram hidden for unrelated aircraft")
    print("DISPLAY ",DisplayServer.get_name()," viewport ",root.size)
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
