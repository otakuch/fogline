extends Control
## Modal public-crisis UI. All action availability and outcomes come from the engine.
signal intent_requested(data: Dictionary)
var current_id := ""
var cursor_hint :=""
var current_mode := ""
var action_key := ""
var confirmation_option := ""
var connected := true
var body: VBoxContainer
var title_label: Label
var meta_label: Label
var desc_label: Label
var actions: VBoxContainer
var status: Label
var close_button: Button
var current: Dictionary = {}
var open_key := ""
const MINT = Color("#93e3cb")
const AMBER = Color("#dfa65a")
const INK = Color("#cbdce2")
func label_text(text: String, color: Color, font_size: int) -> Label:
    var l := Label.new()
    l.text=text
    l.add_theme_color_override("font_color",color)
    l.add_theme_font_size_override("font_size",font_size)
    l.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
    return l
func _ready() -> void:
    set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    mouse_filter=Control.MOUSE_FILTER_STOP
    var shade:=ColorRect.new();shade.color=Color(0.012,0.024,0.035,.83)
    add_child(shade);shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    var center:=CenterContainer.new();add_child(center);center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    var box:=PanelContainer.new();center.add_child(box);box.custom_minimum_size=Vector2(940,680)
    var frame:=VBoxContainer.new();box.add_child(frame);frame.add_theme_constant_override("separation",14)
    title_label=label_text("",MINT,38);frame.add_child(title_label)
    meta_label=label_text("",AMBER,22);frame.add_child(meta_label)
    var scroll:=ScrollContainer.new();scroll.custom_minimum_size=Vector2(880,490);scroll.size_flags_vertical=Control.SIZE_EXPAND_FILL;scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;frame.add_child(scroll)
    body=VBoxContainer.new();body.size_flags_horizontal=Control.SIZE_EXPAND_FILL;body.add_theme_constant_override("separation",14);scroll.add_child(body)
    desc_label=label_text("",INK,25);body.add_child(desc_label)
    actions=VBoxContainer.new();actions.add_theme_constant_override("separation",10);body.add_child(actions)
    status=label_text("",AMBER,20);frame.add_child(status)
    close_button=Button.new();close_button.custom_minimum_size.y=50;close_button.pressed.connect(close_current);frame.add_child(close_button)
    hide()

func set_connection(ok: bool) -> void:
    if connected==ok:return
    connected=ok
    close_button.disabled=not connected and current_mode!="debrief"
    if not ok:status.text="Moteur indisponible — aucune action transmise"
    else:status.text=""
    rebuild_actions()

func display_snapshot(s: Dictionary) -> void:
    if s.get("over",false):
        if current_mode!="debrief" or not visible:
            show_debrief(s)
        return
    var pending = s.get("pendingCrisis")
    var dossier = s.get("dossierCrisis")
    var id := str(pending) if pending!=null else (str(dossier) if dossier!=null else "")
    if id.is_empty():
        current_id="";current_mode="";open_key="";confirmation_option="";hide();return
    var c: Dictionary={}
    for item in s.get("crises",[]):
        if str(item.id)==id:c=item;break
    if c.is_empty():return
    var mode: String="notice" if pending!=null else "dossier"
    var key:=id+mode
    if key!=open_key:
        status.text="";confirmation_option="";action_key="";open_key=key
    current_id=id;current_mode=mode;current=c
    title_label.text=str(c.title)
    meta_label.text="CRISE "+id+"  •  PAUSE DE DÉCISION  •  "+("Délai : "+str(c.remaining)+" s" if c.get("remaining")!=null else "Sans échéance affichée")
    desc_label.text=str(c.description)+("\n\nUne réponse est en cours." if c.get("status")=="response_pending" else "")
    for d in s.get("defense",[]):
        if d.crisis==id:
            var auth: String={"not_requested":"non demandée","pending":"en attente","authorized":"accordée"}.get(d.authorization,"—")
            desc_label.text += "\n\nAutorisation : "+auth+(" • %s s"%d.remaining if d.authorization=="pending" else "")+"\nPistes détectées : "+str(d.detected)+" • Tri "+("strict" if d.strict else "standard")
    close_button.text="Accuser réception et fermer" if mode=="notice" else "Fermer le dossier"
    close_button.disabled=not connected
    if action_key!=str(c.get("actions",[])):
        action_key=str(c.get("actions",[]));confirmation_option="";rebuild_actions()
    if not visible:show();close_button.grab_focus()

func clear_actions() -> void:
    for child in actions.get_children():
        actions.remove_child(child);child.queue_free()

func rebuild_actions() -> void:
    if not is_instance_valid(actions):return
    clear_actions()
    cursor_hint=""
    if current_mode=="debrief":return
    for a in current.get("actions",[]):
        var b:=Button.new()
        b.text=("CONFIRMER — " if confirmation_option==a.id else "")+str(a.label)
        b.custom_minimum_size.y=52
        b.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
        b.disabled=not connected or not a.ok
        b.tooltip_text=str(a.get("why",""))
        b.pressed.connect(choose.bind(a))
        var cursor: String="blocked" if b.disabled else ("target" if a.id=="kill" or str(a.id).begins_with("torpu:") else ("rescue" if a.id in ["resc","assist"] else ("inspect" if a.kind=="collect" else "")))
        b.mouse_entered.connect(func():cursor_hint=cursor)
        b.mouse_exited.connect(func():cursor_hint="")
        actions.add_child(b)
        if not a.ok and a.get("why")!=null:actions.add_child(label_text(str(a.why),Color("#8dabb6"),18))
    if current.get("actions",[]).is_empty():actions.add_child(label_text("Aucune nouvelle action disponible.",INK,22))

func choose(a: Dictionary) -> void:
    if not connected or not a.get("ok",false):return
    if a.get("confirmation",false) and confirmation_option!=a.id:
        confirmation_option=a.id;status.text="Cette action demande confirmation. Relisez puis confirmez, ou fermez le dossier.";rebuild_actions();return
    var confirmed: bool=confirmation_option==a.id
    confirmation_option=""
    intent_requested.emit({"action":"crisis_action","crisis":current_id,"option":a.id,"confirm":confirmed})
    status.text="Transmission de l'ordre…"
    rebuild_actions()

func close_current() -> void:
    if current_mode=="debrief":hide();return
    if not connected or current_id.is_empty():return
    intent_requested.emit({"action":"crisis_ack" if current_mode=="notice" else "crisis_close","crisis":current_id})
    status.text="Transmission…"
func command_result(message: String) -> void:
    if visible:status.text=message
func show_debrief(s: Dictionary) -> void:
    current_mode="debrief";current_id="";current={};open_key="debrief"
    clear_actions()
    var d: Dictionary=s.get("debrief",{})
    title_label.text=str(d.get("verdict","Mission terminée"))
    meta_label.text="DÉBRIEFING  •  "+str(s.get("country",""))+"  •  GRAINE "+str(s.get("seed",""))
    desc_label.text=str(d.get("description",""))+"\n\nScore : "+str(d.get("score","—"))+" / 1000     Objectifs : "+str(d.get("objectivesDone","—"))+" / "+str(d.get("objectivesTotal","—"))
    if s.get("nativeMission") is Dictionary:
        desc_label.text+="\nPHARE : "+("objectifs essentiels validés" if s.nativeMission.success else "objectifs essentiels non validés")+" • score Alpha 2 distinct"
    var listed: Array=s.get("objectives",[])
    if s.get("nativeMission") is Dictionary:
        var native_goals:Array=s.nativeMission.goals
        listed=native_goals+listed.slice(0,listed.size()-native_goals.size())
    for o in listed:
        var state: int=int(o.get("state",0))
        actions.add_child(label_text(("✓ " if state==1 else ("– " if state==3 else "✕ "))+str(o.name),MINT if state==1 else (INK if state==3 else AMBER),23))
    var cv:Dictionary=s.get("convoy",{})
    if not cv.is_empty():
        actions.add_child(label_text("CONVOI   Arrivés : %s  •  Abrités : %s  •  Perdus : %s  •  En route : %s / %s"%[cv.arrived,cv.sheltered,cv.lost,cv.afloat,cv.total],INK,24))
    var axes:Dictionary=d.get("axes",{})
    for k in ["classification","decisions","coordination","mission"]:
        if axes.has(k):actions.add_child(label_text(k.capitalize()+" : "+str(axes[k])+" %",INK,22))
    status.text="Résultat calculé par Alpha 2."
    close_button.disabled=false;close_button.text="Fermer le débriefing"
    show();close_button.grab_focus()
