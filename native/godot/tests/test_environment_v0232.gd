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
    scene.ingest_terrain(read_json("weather-terrain"))
    var data:=read_json("weather-ui")
    scene.ingest(data);scene.crisis_console.hide()
    await process_frame
    ck(root.size==Vector2i(2560,1440),"QHD headless viewport")
    ck(scene.stock_label.text.contains("MÉTÉO") and scene.stock_label.text.contains(str(data.environment.conditions)),"public conditions")
    ck(scene.stock_label.text.contains("Prévision") and scene.stock_label.text.contains("Portées nominales"),"forecast and nominal-range caveat")
    ck(scene.stock_label.get_global_rect().end.x<=root.size.x,"weather profile horizontal QHD fit")
    ck(not data.environment.has("order"),"private schedule omitted")
    data.environment=null;scene.ingest(data);await process_frame
    ck(not scene.stock_label.text.contains("MÉTÉO"),"legacy snapshot clears bulletin")
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
