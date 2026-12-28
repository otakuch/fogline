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
    scene.ingest_terrain(read_json("air-terrain"))
    var data:=read_json("air-ui")
    scene.ingest(data)
    scene.crisis_console.hide()
    await process_frame
    ck(root.size==Vector2i(2560,1440),"QHD headless viewport")
    ck(scene.stock_label.text.contains("AIR COMMAND") and scene.stock_label.text.contains("Autonomie"),"own air telemetry visible")
    ck(scene.stock_label.get_global_rect().end.x<=root.size.x,"air labels fit QHD horizontally")
    var idx:=-1
    var ret:=-1
    for i in scene.order_selector.item_count:
        var o:Dictionary=scene.order_selector.get_item_metadata(i)
        if o.id=="air:patrol":idx=i
        if o.id=="air:return":ret=i
    ck(idx>=0 and ret>=0,"patrol and recall commands exposed")
    if idx>=0:
        scene.order_selector.select(idx);scene.refresh_order_button()
        ck(scene.order_button.disabled and scene.order_button.tooltip_text.length()>0,"duplicate patrol refused with reason")
    if ret>=0:
        scene.order_selector.select(ret);scene.refresh_order_button()
        ck(not scene.order_button.disabled,"return selectable")
    for unit in data.units:
        if unit.surface:
            data.selectedUnit=unit.id
            break
    scene.ingest(data)
    ck(not scene.stock_label.text.contains("AIR COMMAND"),"unrelated surface unit has no flight telemetry")
    print("DISPLAY ",DisplayServer.get_name()," viewport ",root.size)
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
