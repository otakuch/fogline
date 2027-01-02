extends SceneTree
var count := 0
var failures := 0
var chosen := ""
func ck(ok: bool, msg: String) -> void:
    count += 1
    if ok: print("PASS ",msg)
    else:
        failures += 1
        push_error("FAIL "+msg)
func dto(name: String) -> Dictionary:
    return JSON.parse_string(FileAccess.get_file_as_string("res://tests/cg-"+name+".json"))
func _initialize() -> void:
    call_deferred("test")
func test() -> void:
    root.size = Vector2i(2560,1440)
    root.content_scale_size = Vector2i(2560,1440)
    var scroll := ScrollContainer.new()
    scroll.position = Vector2(2060,100)
    scroll.size = Vector2(420,1220)
    root.add_child(scroll)
    var control = load("res://CognitiveConsole.gd").new()
    control.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    scroll.add_child(control)
    await process_frame
    control.order_requested.connect(func(option:String):chosen=option)
    ck(root.size==Vector2i(2560,1440),"QHD viewport")
    control.update_data(dto("alert"),true)
    await process_frame
    ck(control.visible,"panel visible in mission")
    ck(control.details.text.contains("Non confirmé"),"uncertainty visible")
    ck(control.details.text.contains("NON VÉRIFIÉ"),"source badge")
    ck(control.details.text.contains("Confiance 20 %"),"confidence")
    ck(control.details.text.contains("Charge information"),"workload")
    ck(control.select.item_count==6,"six actions")
    ck(control.select.is_item_disabled(5),"publication blocked without verification")
    ck(not control.select.is_item_disabled(1),"primary verification enabled")
    control.select.select(1)
    control.refresh()
    ck(not control.send.disabled,"valid action button enabled")
    control.send.pressed.emit()
    ck(chosen=="review","signal routes exact action")
    control.update_data(dto("busy"),true)
    await process_frame
    ck(control.send.disabled,"busy action unavailable")
    ck(control.details.text.contains("Intervention"),"busy duration")
    control.update_data(dto("evidence"),true)
    await process_frame
    ck(control.details.text.contains("Confiance 90 %"),"corroborated confidence")
    ck(not control.select.is_item_disabled(5),"verified publication enabled")
    control.update_data(dto("evidence"),false)
    await process_frame
    ck(control.send.disabled and control.select.disabled,"read-only gate")
    ck(control.position.x+control.size.x<=scroll.size.x+1,"console inside QHD column")
    ck(control.details.size.x<=scroll.size.x+1 and control.details.autowrap_mode!=TextServer.AUTOWRAP_OFF,"wrapped details fit")
    ck(control.send.size.x<=scroll.size.x+1,"button fits column")
    control.update_data(null,true)
    ck(not control.visible,"old missions hide panel")
    print("RESULT %d/%d"%[count-failures,count])
    quit(1 if failures else 0)
