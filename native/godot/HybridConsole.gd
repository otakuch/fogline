extends VBoxContainer
signal order_requested(option: String)
var details: Label
var select: OptionButton
var send: Button
var current_key := ""
var enabled := false
func _ready() -> void:
    add_theme_constant_override("separation", 6)
    var heading := Label.new()
    heading.text = "HYBRID WARFARE • CELLULE DE CRISE"
    heading.add_theme_font_size_override("font_size", 20)
    heading.add_theme_color_override("font_color", Color("#92e7d3"))
    heading.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    add_child(heading)
    details = Label.new()
    details.add_theme_font_size_override("font_size", 17)
    details.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    add_child(details)
    select = OptionButton.new()
    select.fit_to_longest_item = false
    select.custom_minimum_size.x = 240
    select.add_theme_font_size_override("font_size", 16)
    select.item_selected.connect(func(_i: int): refresh())
    add_child(select)
    send = Button.new()
    send.text = "TRANSMETTRE ORDRE HYBRIDE"
    send.add_theme_font_size_override("font_size", 16)
    send.custom_minimum_size.y = 36
    send.pressed.connect(func(): 
        if not send.disabled and select.selected >= 0:
            order_requested.emit(str(select.get_item_metadata(select.selected).id)))
    add_child(send)
    hide()
func refresh() -> void:
    send.disabled = true
    send.tooltip_text = ""
    if select.selected < 0: return
    var o: Dictionary = select.get_item_metadata(select.selected)
    send.disabled = not enabled or not o.get("ok",false)
    if o.get("why") != null: send.tooltip_text = str(o.why)
func update_data(raw: Variant, can_order: bool) -> void:
    if not raw is Dictionary:
        hide()
        return
    show()
    var h: Dictionary = raw
    enabled = can_order
    var lines: Array[String] = [
        "Logistique %d %% • Liaison %d %%" % [int(h.logistics),int(h.communications)],
        "Incidents résolus %d/2 • %s" % [int(h.completed),"Équipe occupée" if h.busy else "Équipe disponible"]
    ]
    if h.get("task") is Dictionary: lines.append("Intervention : %d s" % int(h.task.remaining))
    if h.get("incident") is Dictionary:
        var a: Dictionary = h.incident
        lines.append("%s • %s" % [a.id,"Soutien escadrilles" if a.service=="logistics" else "Liaison"])
        lines.append(str(a.classification))
    else: lines.append("Aucun incident actif")
    for item in h.get("feed",[]):
        lines.append("%d s • %s%s" % [int(item.time),"NON VÉRIFIÉ • " if item.kind=="unverified" else "",str(item.label)])
    details.text = "\n".join(lines)
    var options: Array = h.get("actions",[])
    var key := str(options)
    if key != current_key:
        var prior: String = str(select.get_item_metadata(select.selected).id) if select.selected >= 0 else ""
        current_key = key
        select.clear()
        for o in options:
            select.add_item(str(o.label))
            select.set_item_metadata(select.item_count-1,o)
            select.set_item_disabled(select.item_count-1,not o.ok)
            if str(o.id)==prior: select.select(select.item_count-1)
        if select.selected < 0 or select.is_item_disabled(select.selected):
            select.select(-1)
            for i in range(select.item_count):
                if not select.is_item_disabled(i):
                    select.select(i)
                    break
    select.disabled = not enabled
    refresh()
