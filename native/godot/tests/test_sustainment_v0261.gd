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
    Engine.max_fps=60
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    scene.ingest_terrain(read_json("sustain-terrain"))
    var data:=read_json("sustain-active-ui")
    scene.ingest(data);scene.crisis_console.hide()
    await process_frame
    ck(root.size==Vector2i(2560,1440),"QHD headless viewport")
    ck(scene.stock_label.text.contains("Livraison 1/2") and scene.stock_label.text.contains("Évacuation 1/2"),"two-cycle progress")
    ck(scene.stock_label.text.contains("Navette 2/2") and scene.stock_label.text.contains("Réserve 0"),"fuel and finite reserve")
    ck(scene.stock_label.get_global_rect().end.x<=root.size.x,"profile fits horizontally")
    var ready:=false
    for i in scene.order_selector.item_count:
        var o:Dictionary=scene.order_selector.get_item_metadata(i)
        if o.id=="joint:load":ready=o.get("ok",false)
    ck(ready,"second trip order offered")
    scene.ingest(read_json("sustain-ui"));await process_frame
    ck(scene.stock_label.text.contains("Livraison 2/2"),"actual second trip outcome")
    scene.prepare_shutdown()
    ck(scene.shutting_down and scene.feedback.sea.stream==null and scene.combat_feedback.underwater.stream==null,"audio streams released")
    await create_timer(.25,true).timeout
    scene.queue_free();await process_frame
    await create_timer(.15,true).timeout
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
