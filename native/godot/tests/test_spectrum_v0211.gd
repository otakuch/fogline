extends SceneTree
var n:=0
var bad:=0
func _initialize()->void:call_deferred("run")
func check(v:bool,msg:String)->void:
    n+=1;print(("PASS " if v else "FAIL ")+msg)
    if not v:bad+=1
func read_json(name:String)->Dictionary:
    return JSON.parse_string(FileAccess.get_file_as_string("res://tests/"+name+".json"))
func run()->void:
    root.size=Vector2i(2560,1440)
    var scene=load("res://Main.tscn").instantiate()
    scene.offline_test=true
    root.add_child(scene)
    scene.ingest_terrain(read_json("spectrum-terrain"))
    var data:=read_json("spectrum-ui")
    scene.ingest(data)
    scene.crisis_console.hide()
    await process_frame
    check(root.size==Vector2i(2560,1440),"QHD viewport dimensions")
    check(scene.stock_label.text.contains("EW AUTO"),"own real EW state presented")
    check(scene.spectrum_label.text.contains("Liaison") and scene.spectrum_label.text.contains("Commandement"),"real service DTO shown")
    check(scene.spectrum_label.get_global_rect().end.x<=root.size.x,"spectrum summary fits QHD horizontally")
    var ew_index:=-1
    for i in scene.order_selector.item_count:
        if scene.order_selector.get_item_metadata(i).id=="ew:auto":ew_index=i
    check(ew_index>=0,"EW unit command present")
    var fixture:=data.duplicate(true)
    fixture.spectrum.services[0].status="degraded"
    fixture.spectrum.services[0].actions=[{"id":"restore","label":"Restaurer","ok":false,"why":"Investigation nécessaire"},{"id":"investigate","label":"Investiguer","ok":true,"why":null}]
    scene.ingest(fixture)
    scene.crisis_console.hide()
    scene.update_spectrum(fixture)
    await process_frame
    check(scene.spectrum_selector.visible and scene.spectrum_command.visible,"degraded service exposes controls")
    scene.spectrum_selector.select(0);scene.refresh_spectrum_command()
    check(scene.spectrum_command.disabled and scene.spectrum_command.tooltip_text.contains("Investigation"),"refused cyber reason available")
    scene.spectrum_selector.select(1);scene.refresh_spectrum_command()
    check(not scene.spectrum_command.disabled,"allowed cyber action enabled")
    check(scene.spectrum_selector.get_global_rect().end.x<=root.size.x and scene.spectrum_command.get_global_rect().end.x<=root.size.x,"cyber controls fit QHD horizontally")
    fixture.active=false;scene.update_spectrum(fixture)
    check(scene.spectrum_command.disabled,"closed mission refuses new cyber orders")
    fixture.active=true;fixture.spectrum.events.append({"label":"Déviation confirmée"})
    scene.update_spectrum(fixture)
    check(scene.spectrum_label.text.contains("Déviation confirmée"),"public diversion receipt")
    print("DISPLAY ",DisplayServer.get_name()," viewport ",root.size)
    scene.queue_free();await process_frame
    print("RESULT %d/%d"%[n-bad,n]);quit(1 if bad else 0)
