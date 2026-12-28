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
    scene.ingest_terrain(read_json("joint-terrain"))
    var data:=read_json("joint-active-ui")
    scene.ingest(data);scene.crisis_console.hide()
    await process_frame
    ck(root.size==Vector2i(2560,1440),"QHD headless viewport")
    ck(scene.stock_label.text.contains("RIVAGE") and scene.stock_label.text.contains(str(data.joint.carrier)),"public relief profile")
    ck(scene.stock_label.text.contains("Livraison") and scene.stock_label.text.contains("Matériel"),"logistic status visible")
    ck(scene.stock_label.get_global_rect().end.x<=root.size.x,"profile fits QHD horizontally")
    var ready:=false
    for i in scene.order_selector.item_count:
        var o:Dictionary=scene.order_selector.get_item_metadata(i)
        if o.id=="joint:land":ready=o.get("ok",false) and o.get("confirmation",false)
    ck(ready,"transfer order and confirmation exposed")
    ck(not data.joint.has("cause"),"unassessed cause not exposed")
    data.environment.profile="poor";scene.ingest(data);await process_frame
    ck(scene.weather_value==1.0,"public phase drives existing sea renderer")
    scene.chart.queue_redraw();await process_frame
    data=read_json("joint-ui");scene.ingest(data);await process_frame
    ck(scene.stock_label.text.contains("Objectifs de secours atteints"),"actual mission outcome shown")
    ck(data.joint.delivered==1 and data.joint.evacuated==1,"actual relief outcome fixture")
    data.joint=null;scene.ingest(data);await process_frame
    ck(not scene.stock_label.text.contains("RIVAGE"),"legacy profile clears joint status")
    scene.prepare_shutdown()
    await create_timer(.25,true).timeout
    scene.queue_free();await process_frame
    await create_timer(.15,true).timeout
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
