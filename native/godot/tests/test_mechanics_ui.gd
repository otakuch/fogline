extends SceneTree
var count:=0
var failures:=0
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    count+=1
    print(("PASS " if v else "FAIL ")+msg)
    if not v:failures+=1
func read_json(name:String)->Dictionary:
    return JSON.parse_string(FileAccess.get_file_as_string("res://tests/"+name+".json"))
func run()->void:
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    scene.ingest_terrain(read_json("mechanics-terrain"))
    var data:=read_json("mechanics-ui")
    scene.ingest(data)
    check(scene.stock_label.text.contains("Missiles") and scene.stock_label.text.contains("Torpilles"),"real selected frigate stocks displayed")
    check(scene.stock_label.text.contains("État"),"activity displayed")
    var index=-1
    for i in scene.order_selector.item_count:
        if scene.order_selector.get_item_metadata(i).id=="cancel_nav":index=i
    check(index>=0,"cancel navigation present")
    if index>=0:
        scene.order_selector.select(index)
        scene.refresh_order_button()
        check(scene.order_button.disabled,"cancel unavailable without route")
        scene.execute_selected_order()
        check(not scene.move_pending,"disabled command cannot arm map")
    var fixture:=data.duplicate(true)
    fixture.canMove=false
    for unit in fixture.units:
        if unit.id==fixture.selectedUnit:
            for order in unit.orders:
                if order.id=="move":order.ok=false
    fixture.convoy.ships[0].disabled=true
    scene.begin_point_order("move")
    scene.ingest(fixture)
    check(scene.move_button.disabled,"unavailable movement disabled (UI fixture)")
    check(not scene.move_pending,"armed order cancelled when unavailable (UI fixture)")
    check(scene.convoy_label.text.contains("Navires immobilisés : 1"),"convoy disabled count displayed (UI fixture)")
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[count-failures,count])
    quit(1 if failures else 0)
