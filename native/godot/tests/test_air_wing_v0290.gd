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
    for m in ["i5","a4","e6"]:
        scene.ingest_terrain(read_json("aircombat-terrain" if m=="i5" else "wing-"+m+"-terrain"))
        var data:=read_json("wing-"+m+"-ui")
        scene.ingest(data)
        scene.crisis_console.hide()
        await process_frame
        ck(root.size==Vector2i(2560,1440),m+" QHD headless viewport")
        ck(scene.stock_label.text.contains("ESCADRILLE") and scene.stock_label.text.contains("carburant"),m+" own stock and wing telemetry")
        ck(scene.stock_label.get_global_rect().end.x<=root.size.x,m+" wing label fits QHD width")
        var count:=0
        for i in scene.order_selector.item_count:
            var o:Dictionary=scene.order_selector.get_item_metadata(i)
            if str(o.id).begins_with("wing:"):
                count+=1
                scene.order_selector.select(i);scene.refresh_order_button()
                ck(scene.order_button.disabled==not o.ok,m+" correct state for "+str(o.id))
        ck(count>0,m+" wing controls exposed")
        if m!="i5":
            ck(scene.stock_label.text.contains("fatigue"),m+" crew roster visible on naval platform")
    print("DISPLAY ",DisplayServer.get_name()," viewport ",root.size)
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
