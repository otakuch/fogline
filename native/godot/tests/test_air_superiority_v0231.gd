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
    scene.ingest_terrain(read_json("aircombat-terrain"))
    var data:=read_json("aircombat-ui")
    scene.ingest(data);scene.crisis_console.hide()
    await process_frame
    ck(root.size==Vector2i(2560,1440),"QHD headless viewport")
    ck(scene.stock_label.text.contains("AIR SUPERIORITY") and scene.stock_label.text.contains("Tirs"),"public air combat status")
    ck(scene.stock_label.get_global_rect().end.x<=root.size.x,"air status fits QHD horizontally")
    ck(data.airCombat.projectiles.size()>0,"actual projectile sample")
    var unauthorized:=false
    for i in scene.order_selector.item_count:
        var o:Dictionary=scene.order_selector.get_item_metadata(i)
        if str(o.id).begins_with("aircombat:fire:"):
            unauthorized=unauthorized or (o.get("confirmation",false) and not o.ok)
    ck(unauthorized,"fire confirmation and refusal after launch")
    ck(data.airCombat.tracks.all(func(t):return not t.has("truth")),"no truth in published aircraft tracks")
    scene.chart.queue_redraw();await process_frame
    print("DISPLAY ",DisplayServer.get_name()," viewport ",root.size)
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
