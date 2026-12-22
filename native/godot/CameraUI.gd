extends Node3D
## Presentation-only module. All tracks originate from a public view snapshot.
## No authority, combat logic, real map distances, or hidden world truth is supplied.
signal order_requested(track_id: String, verb: String)
signal camera_changed(level: int)
signal pause_changed(reasons: Array)

const MINT = Color("#8fe6c6")
const CYAN = Color("#79d9ee")
const AMBER = Color("#e7b46d")
const GREY = Color("#a3b2bb")
const NAMES = ["STRATÉGIQUE", "TACTIQUE", "OPÉRATIONNEL", "CINÉMATIQUE"]
const SIZES = [2600.0, 1000.0, 335.0, 155.0]
const OFFSETS = [Vector3(0, 2200, 850), Vector3(0, 1050, 780), Vector3(-310, 260, 440), Vector3(-115, 49, 235)]
var live_mode := false
var camera_sizes = SIZES.duplicate()
var camera_offsets = OFFSETS.duplicate()
var mission_label: Label
var clock_label: Label
var tension_label: Label
var mandate_label: Label
var objectives: VBoxContainer
var unit_kind_label: Label
var level: int = 2
var selected_track: String = "C-014"
var selected_unit: String = "FREMM-01"
var pause_reasons: Dictionary = {}
var public_tracks: Array[Dictionary] = [
    {"id":"CV-01","state":"neutral","classification":"Marchand","confidence":100,"freshness":0,"position":Vector3(-65,0,-100)},
    {"id":"C-014","state":"suspect","classification":"Non confirmée","confidence":62,"freshness":18,"position":Vector3(160,0,-135)},
    {"id":"C-015","state":"unknown","classification":"Inconnue","confidence":24,"freshness":31,"position":Vector3(260,0,-245)}
]
var reduced_motion: bool = false
var camera: Camera3D
var sensor_disc: MeshInstance3D
var ring: MeshInstance3D
var hud: Control
var camera_buttons: Array[Button] = []
var track_buttons: Array[Button] = []
var detail: VBoxContainer
var track_list: VBoxContainer
var detail_panel: PanelContainer
var right_panel: PanelContainer
var marker_rings: Dictionary = {}
var unit_label: Label
var unit_card_title: Label
var objectives_panel: PanelContainer
var status_label: Label
var pause_button: Button
var marker_label: Label
var warning_label: Label
var cinematic_hint: Label
var identify_button: Button
var watch_button: Button
var engage_button: Button
var confidence: ProgressBar
var detail_title: Label
var detail_info: Label
var overlays: Dictionary = {}
var unit_model: Node3D
var transition_active: bool = false
var target_pos: Vector3
var target_size: float
var bridge_connected: bool = false
var initialized: bool = false

func _ready() -> void:
    build_world()
    build_hud()
    apply_camera(2, true)
    update_tracks()
    set_pause("player", true)
    initialized = true

func mat(col: Color, unlit: bool = false) -> StandardMaterial3D:
    var m := StandardMaterial3D.new()
    m.albedo_color = col
    m.roughness = 0.65
    if unlit:
        m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
    if col.a < 1:
        m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
    return m

func box(parent: Node3D, size: Vector3, pos: Vector3, material: Material) -> MeshInstance3D:
    var node := MeshInstance3D.new()
    var mesh := BoxMesh.new()
    mesh.size = size
    node.mesh = mesh
    node.position = pos
    node.material_override = material
    parent.add_child(node)
    return node

func prism(parent: Node3D, outline: PackedVector2Array, h: float, y: float, material: Material) -> MeshInstance3D:
    var st := SurfaceTool.new()
    st.begin(Mesh.PRIMITIVE_TRIANGLES)
    var tris := Geometry2D.triangulate_polygon(outline)
    for i in range(0,tris.size(),3):
        for j in [0,2,1]:
            var p := outline[tris[i+j]]
            st.add_vertex(Vector3(p.x,y+h,p.y))
        for j in [0,1,2]:
            var p := outline[tris[i+j]]
            st.add_vertex(Vector3(p.x,y,p.y))
    for i in outline.size():
        var a := outline[i]
        var b := outline[(i+1)%outline.size()]
        for p in [Vector3(a.x,y,a.y),Vector3(b.x,y,b.y),Vector3(b.x,y+h,b.y),Vector3(a.x,y,a.y),Vector3(b.x,y+h,b.y),Vector3(a.x,y+h,a.y)]:
            st.add_vertex(p)
    st.generate_normals()
    var node := MeshInstance3D.new()
    node.mesh = st.commit()
    node.material_override = material
    parent.add_child(node)
    return node

func ship(pos: Vector3, escort: bool) -> Node3D:
    var n := Node3D.new()
    add_child(n)
    n.position = pos
    n.add_to_group("ship_visual")
    var hull := mat(Color("#667c85") if escort else Color("#405e69"))
    hull.cull_mode = BaseMaterial3D.CULL_DISABLED
    var deck := mat(Color("#384d57"))
    var top := mat(Color("#a2afb0"))
    var dark := mat(Color("#283942"))
    var half := 8.5 if escort else 10.0
    var length := 67.0 if escort else 42.0
    var shape := PackedVector2Array([Vector2(0,-length*.54),Vector2(half,-length*.27),Vector2(half,length*.40),Vector2(half*.73,length*.5),Vector2(-half*.73,length*.5),Vector2(-half,length*.4),Vector2(-half,-length*.27)])
    prism(n,shape,3.8,-1.0,hull)
    prism(n,shape,0.25,2.82,deck)
    if escort:
        box(n,Vector3(12,5,17),Vector3(0,5,-11),top)
        box(n,Vector3(11,3,9),Vector3(0,9,-14),top)
        box(n,Vector3(8,0.8,1.0),Vector3(0,9.3,-19),dark)
        box(n,Vector3(9,4,13),Vector3(0,5,8),top)
        box(n,Vector3(1.3,12,1.3),Vector3(0,11,-5),dark)
        box(n,Vector3(8,0.35,0.85),Vector3(0,16,-5),top)
        box(n,Vector3(0.7,0.05,9),Vector3(0,3.1,23),mat(Color("#d8e6e5")))
    else:
        for i in range(4):
            box(n,Vector3(13,3.5,6),Vector3(0,4.6,-12+i*7),mat(Color("#9c7058") if i%2==0 else Color("#667f88")))
        box(n,Vector3(14,8,7),Vector3(0,7,17),top)
    return n

func island(center: Vector3, radius: float, seed_value: int) -> void:
    var rng := RandomNumberGenerator.new()
    rng.seed = seed_value
    var st := SurfaceTool.new()
    st.begin(Mesh.PRIMITIVE_TRIANGLES)
    var points := PackedVector3Array()
    for i in range(40):
        var a := TAU*float(i)/40.0
        var r := radius*rng.randf_range(0.76,1.17)
        points.append(center+Vector3(cos(a)*r,0.6,sin(a)*r*0.54))
    for i in points.size():
        var a := points[i]
        var b := points[(i+1)%points.size()]
        for p in [center+Vector3(0,radius*.14,0),b,a]:
            st.add_vertex(p)
    st.generate_normals()
    var mesh := MeshInstance3D.new()
    mesh.mesh = st.commit()
    var m := mat(Color("#43575a"))
    m.cull_mode = BaseMaterial3D.CULL_DISABLED
    mesh.material_override = m
    add_child(mesh)
    mesh.add_to_group("fixture_island")

func circle_mesh(radius: float, filled: bool) -> MeshInstance3D:
    var st := SurfaceTool.new()
    st.begin(Mesh.PRIMITIVE_TRIANGLES if filled else Mesh.PRIMITIVE_LINES)
    for i in range(192):
        var a := TAU*float(i)/192.0
        var b := TAU*float(i+1)/192.0
        var p := Vector3(cos(a)*radius,0,sin(a)*radius)
        var q := Vector3(cos(b)*radius,0,sin(b)*radius)
        if filled: st.add_vertex(Vector3.ZERO)
        st.add_vertex(p)
        st.add_vertex(q)
    var node := MeshInstance3D.new()
    node.mesh = st.commit()
    var m := mat(Color(0.56,0.90,0.78,0.07 if filled else 0.8),true)
    m.cull_mode = BaseMaterial3D.CULL_DISABLED
    node.material_override = m
    add_child(node)
    node.position.y = 0.42
    return node

func build_world() -> void:
    var env := Environment.new()
    env.background_mode = Environment.BG_COLOR
    env.background_color = Color("#546976")
    env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    env.ambient_light_color = Color("#a5bac6")
    env.ambient_light_energy = 0.7
    var w := WorldEnvironment.new()
    w.environment = env
    add_child(w)
    var light := DirectionalLight3D.new()
    light.rotation_degrees = Vector3(-48,-35,0)
    light.light_color = Color("#e0e8e7")
    light.light_energy = 1.15
    light.shadow_enabled = true
    add_child(light)
    var water := MeshInstance3D.new()
    var mesh := PlaneMesh.new()
    mesh.size = Vector2(7000,7000)
    mesh.subdivide_width = 180
    mesh.subdivide_depth = 180
    water.mesh = mesh
    var water_mat := ShaderMaterial.new()
    water_mat.shader = preload("res://shaders/ocean.gdshader")
    water.material_override = water_mat
    add_child(water)
    water.add_to_group("ocean_surface")
    island(Vector3(-520,0,-570),360,7)
    island(Vector3(-1050,0,-260),510,18)
    island(Vector3(820,0,-720),270,29)
    island(Vector3(550,0,580),390,41)
    unit_model = ship(Vector3.ZERO,true)
    ship(Vector3(-65,0,-100),false)
    ship(Vector3(-115,0,-160),false)
    sensor_disc = circle_mesh(105,true)
    ring = circle_mesh(105,false)
    camera = Camera3D.new()
    camera.projection = Camera3D.PROJECTION_ORTHOGONAL
    camera.far = 6000
    camera.current = true
    add_child(camera)

func make_theme() -> Theme:
    var theme := Theme.new()
    theme.default_font_size = 24
    theme.default_font = preload("res://fonts/Inter.ttf")
    theme.set_color("font_color","Label",Color("#cfdee3"))
    theme.set_color("font_color","Button",Color("#d1e8e6"))
    theme.set_color("font_hover_color","Button",MINT)
    theme.set_color("font_pressed_color","Button",MINT)
    theme.set_color("font_disabled_color","Button",Color("#7d8992"))
    for style in ["normal","hover","pressed","disabled","focus"]:
        var f := StyleBoxFlat.new()
        f.bg_color = Color("#16353e") if style in ["hover","pressed"] else Color("#10242f")
        f.border_color = MINT if style in ["focus","pressed"] else Color("#39555f")
        f.set_border_width_all(1)
        f.set_corner_radius_all(3)
        f.content_margin_left = 14
        f.content_margin_right = 14
        f.content_margin_top = 8
        f.content_margin_bottom = 8
        theme.set_stylebox(style,"Button",f)
    var panel := StyleBoxFlat.new()
    panel.bg_color = Color(0.025,0.075,0.105,0.95)
    panel.border_color = Color("#42616c")
    panel.set_border_width_all(1)
    panel.set_corner_radius_all(5)
    panel.content_margin_left = 20
    panel.content_margin_right = 20
    panel.content_margin_top = 16
    panel.content_margin_bottom = 16
    theme.set_stylebox("panel","PanelContainer",panel)
    return theme

func label(text: String, col: Color = Color("#cfdee3"), size: int = 24) -> Label:
    var l := Label.new()
    l.text = text
    l.add_theme_color_override("font_color",col)
    l.add_theme_font_size_override("font_size",size)
    l.mouse_filter = Control.MOUSE_FILTER_IGNORE
    return l

func button(text: String, action: Callable) -> Button:
    var b := Button.new()
    b.text = text
    b.pressed.connect(action)
    return b

func attach_panel(parent: Node, anchors: Vector4, offsets: Vector4) -> PanelContainer:
    var p := PanelContainer.new()
    parent.add_child(p)
    p.anchor_left = anchors.x
    p.anchor_top = anchors.y
    p.anchor_right = anchors.z
    p.anchor_bottom = anchors.w
    p.offset_left = offsets.x
    p.offset_top = offsets.y
    p.offset_right = offsets.z
    p.offset_bottom = offsets.w
    return p

func vertical(parent: Node) -> VBoxContainer:
    var v := VBoxContainer.new()
    v.add_theme_constant_override("separation",12)
    parent.add_child(v)
    return v

func horizontal(parent: Node) -> HBoxContainer:
    var h := HBoxContainer.new()
    h.add_theme_constant_override("separation",14)
    parent.add_child(h)
    return h

func spacer(parent: Node) -> void:
    var s := Control.new()
    s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    s.mouse_filter = Control.MOUSE_FILTER_IGNORE
    parent.add_child(s)

func build_hud() -> void:
    var layer := CanvasLayer.new()
    add_child(layer)
    hud = Control.new()
    layer.add_child(hud)
    hud.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
    hud.theme = make_theme()
    var top := attach_panel(hud,Vector4(0,0,1,0),Vector4(12,12,-12,84))
    var bar := horizontal(top)
    bar.add_child(label("FOGLINE",MINT,32))
    bar.add_child(label("VEILLE SATELLITAIRE",GREY,22))
    spacer(bar)
    mission_label = label("BALTIC WATCH",Color.WHITE,27)
    bar.add_child(mission_label)
    clock_label = label("08:50 Z",GREY)
    bar.add_child(clock_label)
    pause_button = button("PAUSE",func(): set_pause("player",not pause_reasons.has("player")))
    bar.add_child(pause_button)
    spacer(bar)
    mandate_label = label("MANDAT : DÉFENSIF",CYAN,22)
    bar.add_child(mandate_label)
    tension_label = label("TENSION : MODÉRÉE",AMBER,22)
    bar.add_child(tension_label)
    objectives_panel = attach_panel(hud,Vector4(0,0,0,0),Vector4(22,112,400,310))
    var obj := vertical(objectives_panel)
    objectives = obj
    obj.add_child(label("OBJECTIFS",MINT,27))
    for text in ["Protéger le convoi","Identifier les contacts","Maîtriser l’escalade"]:
        obj.add_child(label("□  "+text,Color("#cfdee3"),23))
    right_panel = attach_panel(hud,Vector4(1,0,1,1),Vector4(-470,112,-22,-185))
    var stack := vertical(right_panel)
    stack.add_child(label("PISTES TACTIQUES",MINT,27))
    var scroll := ScrollContainer.new()
    scroll.custom_minimum_size.y = 220
    scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
    stack.add_child(scroll)
    track_list = vertical(scroll)
    track_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    stack.add_child(HSeparator.new())
    detail_panel = PanelContainer.new()
    stack.add_child(detail_panel)
    detail = vertical(detail_panel)
    detail_title = label("CONTACT",AMBER,26)
    detail.add_child(detail_title)
    detail_info = label("",Color("#cfdee3"),22)
    detail_info.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    detail.add_child(detail_info)
    confidence = ProgressBar.new()
    confidence.min_value = 0
    confidence.max_value = 100
    confidence.custom_minimum_size.y = 36
    confidence.show_percentage = true
    detail.add_child(confidence)
    identify_button = button("IDENTIFIER",func(): request_order("identify"))
    detail.add_child(identify_button)
    watch_button = button("SURVEILLER",func(): request_order("watch"))
    detail.add_child(watch_button)
    engage_button = button("ENGAGEMENT INDISPONIBLE",func(): pass)
    engage_button.disabled = true
    detail.add_child(engage_button)
    warning_label = label("Module de présentation — moteur d’ordres non relié",GREY,18)
    warning_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    detail.add_child(warning_label)
    var unit := attach_panel(hud,Vector4(0,1,0,1),Vector4(22,-172,400,-22))
    var unit_box := vertical(unit)
    unit_card_title=label("FREMM-01  /  FR",MINT,26)
    unit_box.add_child(unit_card_title)
    unit_kind_label = label("■  ESCORTE",CYAN,24)
    unit_box.add_child(unit_kind_label)
    status_label = label("F3 — OPÉRATIONNEL",GREY,22)
    unit_box.add_child(status_label)
    var dock := attach_panel(hud,Vector4(.5,1,.5,1),Vector4(-620,-145,620,-22))
    var dock_v := vertical(dock)
    var modes := horizontal(dock_v)
    for i in range(4):
        var b := button("F%d  %s"%[i+1,NAMES[i]],apply_camera.bind(i,false))
        b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        b.toggle_mode = true
        camera_buttons.append(b)
        modes.add_child(b)
    var note := horizontal(dock_v)
    note.add_child(label("Maj + clic : passage   •   Ctrl + 1–9 : mémoriser   •   Droit : menu / orbite" if live_mode else "F1–F4   •   Échap  Retour",GREY,18))
    spacer(note)
    var reduce := CheckButton.new()
    reduce.text = "Animations réduites"
    reduce.toggled.connect(func(on: bool): reduced_motion=on)
    note.add_child(reduce)
    cinematic_hint = label("VUE CINÉMATIQUE  —  F1 / F2 / F3 POUR REVENIR",GREY,22)
    hud.add_child(cinematic_hint)
    cinematic_hint.set_anchors_and_offsets_preset(Control.PRESET_CENTER_TOP)
    cinematic_hint.position.y = 100
    cinematic_hint.hide()
    unit_label=label("◇  FREMM-01",MINT,25)
    hud.add_child(unit_label)

func track_color(state: String) -> Color:
    return {"neutral":CYAN,"suspect":AMBER,"unknown":GREY,"hostile":Color("#d96965")}.get(state,GREY)

func track_symbol(state: String) -> String:
    return {"neutral":"□","suspect":"◇","unknown":"○","hostile":"◈"}.get(state,"○")

func state_label(state: String) -> String:
    return {"neutral":"NEUTRE","suspect":"SUSPECT","unknown":"INCONNU","hostile":"HOSTILE CONFIRMÉ"}.get(state,"INCONNU")

func set_public_tracks(snapshot: Array) -> void:
    # Explicitly copy only whitelisted public fields. The caller must filter hidden tracks.
    public_tracks.clear()
    for item in snapshot:
        if not item is Dictionary: continue
        if not item.has("id") or not item.has("position"): continue
        if typeof(item.position) != TYPE_VECTOR3: continue
        var state := str(item.get("state","unknown"))
        if state not in ["neutral","suspect","unknown","hostile"]: state = "unknown"
        public_tracks.append({"id":str(item.id),"state":state,"classification":str(item.get("classification","Inconnue")),"confidence":clampi(int(item.get("confidence",0) if item.get("confidence") != null else 0),0,100),"freshness":maxi(int(item.get("freshness",0) if item.get("freshness") != null else 0),0),"position":item.position,"confidence_known":item.get("confidence") != null,"freshness_known":item.get("freshness") != null})
    if not find_track(selected_track):
        selected_track = str(public_tracks[0].id) if not public_tracks.is_empty() else ""
    if initialized: update_tracks()

func find_track(id: String) -> Dictionary:
    for t in public_tracks:
        if t.id == id: return t
    return {}

func update_tracks() -> void:
    for child in track_list.get_children():
        track_list.remove_child(child)
        child.queue_free()
    for marker in overlays.values(): marker.queue_free()
    for r in marker_rings.values(): r.queue_free()
    marker_rings.clear()
    overlays.clear()
    track_buttons.clear()
    for t in public_tracks:
        var b := button("%s  %s  %s"%[track_symbol(t.state),t.id,state_label(t.state)],select_track.bind(t.id))
        b.toggle_mode = true
        b.set_pressed_no_signal(t.id==selected_track)
        b.add_theme_color_override("font_color",track_color(t.state))
        track_list.add_child(b)
        track_buttons.append(b)
        var m := label("%s  %s"%[track_symbol(t.state),t.id],track_color(t.state),25)
        hud.add_child(m)
        overlays[t.id]=m
        if not live_mode and (t.state=="suspect" or t.state=="unknown"):
            var r := circle_mesh(18.0,false)
            r.position=t.position+Vector3(0,0.5,0)
            r.scale=Vector3(1.7,1.0,0.7)
            r.material_override=mat(Color(track_color(t.state),0.65),true)
            r.visible=level!=3
            marker_rings[t.id]=r
    update_detail()

func select_track(id: String) -> void:
    if find_track(id).is_empty(): return
    selected_track=id
    update_tracks()

func update_detail() -> void:
    var t := find_track(selected_track)
    detail_panel.visible = not t.is_empty() and level != 3
    if t.is_empty(): return
    detail_title.text = t.id+" — CONTACT"
    detail_title.add_theme_color_override("font_color",track_color(t.state))
    detail_info.text = "État : %s\nClassification : %s\nFraîcheur : %s"%[state_label(t.state),t.classification,("%d s"%t.freshness) if t.get("freshness_known",true) else "Non fournie"]
    confidence.visible = t.get("confidence_known",true)
    confidence.value = t.confidence
    identify_button.disabled = not bridge_connected or t.state=="neutral"
    watch_button.disabled = not bridge_connected
    engage_button.disabled = true
    warning_label.text = "Autorité et règles d’engagement non raccordées." if bridge_connected else "Module de présentation — moteur d’ordres non relié"

func set_unit_focus(id: String, position_on_map: Vector3) -> void:
    if id.is_empty() or not position_on_map.is_finite(): return
    selected_unit=id
    unit_model.position=position_on_map
    sensor_disc.position=position_on_map+Vector3(0,0.42,0)
    ring.position=sensor_disc.position
    unit_label.text="◇  "+id
    unit_card_title.text=id+"  /  FR"
    apply_camera(level,true)

func set_order_bridge_available(available: bool) -> void:
    bridge_connected = available
    if initialized: update_detail()

func request_order(verb: String) -> bool:
    if not bridge_connected or find_track(selected_track).is_empty(): return false
    if verb not in ["identify","watch"]: return false
    if verb=="identify" and find_track(selected_track).state=="neutral": return false
    order_requested.emit(selected_track,verb)
    return true

func set_pause(reason: String, enabled: bool) -> void:
    if reason.is_empty(): return
    if enabled: pause_reasons[reason]=true
    else: pause_reasons.erase(reason)
    if is_instance_valid(pause_button):
        pause_button.text="PAUSE  •  "+str(pause_reasons.size()) if not pause_reasons.is_empty() else "EN COURS  |  PAUSE"
    pause_changed.emit(pause_reasons.keys())

func camera_pivot() -> Vector3:
    return unit_model.position

func apply_camera(next: int, immediate: bool = false) -> void:
    if next<0 or next>=NAMES.size(): return
    level=next
    target_pos=camera_pivot()+camera_offsets[level]
    target_size=camera_sizes[level]
    transition_active=not immediate and not reduced_motion
    if not transition_active:
        camera.position=target_pos
        camera.size=target_size
        camera.look_at(camera_pivot(),Vector3.UP)
    sensor_disc.visible=level!=3
    ring.visible=level!=3
    objectives_panel.visible=level!=3
    for r in marker_rings.values(): r.visible=level!=3
    right_panel.anchor_bottom=0.0 if level==3 else 1.0
    right_panel.offset_bottom=410.0 if level==3 else -185.0
    cinematic_hint.visible=level==3
    unit_label.visible=level<2
    status_label.text="F%d — %s"%[level+1,NAMES[level]]
    for i in range(camera_buttons.size()):
        camera_buttons[i].set_pressed_no_signal(i==level)
    update_detail()
    camera_changed.emit(level)

func _process(delta: float) -> void:
    if not initialized: return
    if transition_active:
        var p := 1.0-exp(-delta*6.0)
        camera.position=camera.position.lerp(target_pos,p)
        camera.size=lerpf(camera.size,target_size,p)
        camera.look_at(camera_pivot(),Vector3.UP)
        if camera.position.distance_to(target_pos)<0.2 and absf(camera.size-target_size)<0.2:
            camera.position=target_pos
            camera.size=target_size
            transition_active=false
    var viewport_size := get_viewport().get_visible_rect().size
    unit_label.position=camera.unproject_position(unit_model.position+Vector3(0,3,0))+Vector2(12,-32)
    for t in public_tracks:
        var m: Label = overlays.get(t.id)
        if not is_instance_valid(m): continue
        if level==3:
            m.hide();continue
        var p: Vector2 = camera.unproject_position(t.position+Vector3(0,.1 if live_mode else 3,0))
        m.visible = level!=3 and not camera.is_position_behind(t.position) and Rect2(Vector2(400,95),viewport_size-Vector2(880,280)).has_point(p)
        m.position=p+Vector2(8,-20)

func _unhandled_key_input(event: InputEvent) -> void:
    if event is InputEventKey and event.pressed and not event.echo:
        var keys := [KEY_F1,KEY_F2,KEY_F3,KEY_F4]
        var nums := [KEY_1,KEY_2,KEY_3,KEY_4]
        var ix := keys.find(event.keycode)
        if ix<0: ix=nums.find(event.keycode)
        if ix>=0:
            apply_camera(ix)
            get_viewport().set_input_as_handled()
        elif event.keycode==KEY_ESCAPE:
            apply_camera(2)
            get_viewport().set_input_as_handled()
        elif event.keycode==KEY_SPACE:
            set_pause("player",not pause_reasons.has("player"))
            get_viewport().set_input_as_handled()
