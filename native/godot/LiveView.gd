extends "res://CameraUI.gd"
## Read-only public snapshots; movement/pause/select are sent back to Alpha 2.
const CrisisConsole = preload("res://CrisisConsole.gd")
const NavalVisual = preload("res://NavalVisual.gd")
const PublicFeedback = preload("res://PublicFeedback.gd")
var feedback: Node3D
var weapon_fx: Node3D
var combat_feedback: Node3D
var ship_damage_fx: Node3D
var radio_status: Label
var weather_value := 0.0
const BASE_URL = "http://127.0.0.1:8765"
var snapshot_request: HTTPRequest
var terrain_request: HTTPRequest
var command_request: HTTPRequest
var poll_timer: Timer
var snapshot_inflight:=false
var terrain_inflight:=false
var command_inflight:=false
var shutting_down:=false
var models: Dictionary = {}
var unit_markers: Dictionary = {}
var selector: OptionButton
var acoustic_profile:Control
var cognitive_console
var hybrid_console
var spectrum_label:Label
var spectrum_selector:OptionButton
var spectrum_command:Button
var spectrum_key:=""
var contact_spectrum:OptionButton
var contact_spectrum_button:Button
var contact_confirm:ConfirmationDialog
var contact_payload:Dictionary={}
var contact_key:=""
var move_button: Button
var connection_label: Label
var objective_label: Label
var last_snapshot: Dictionary = {}
var terrain_root: Node3D
var terrain_loaded := false
var move_pending := false
var pending_order := "move"
var order_selector: OptionButton
var order_button: Button
var stock_label: Label
var defense_label: Label
var defense_ring: MeshInstance3D
var defense_range := 0.0
var orders_key := ""
var datum_mesh: MeshInstance3D
var datum_key := ""
var sonar_ring: MeshInstance3D
var sensor_radius := 0.0
var last_track_key := ""
var sea_material: ShaderMaterial
var cinematic_sea:MeshInstance3D
var scene_sky:ProceduralSkyMaterial
var scene_sun:DirectionalLight3D
var scene_environment:Environment
var render_weather:=0.0
var applied_weather:=-1.0
var last_units_key := ""
var offline_test := false
var crisis_console: Control
var crisis_selector: OptionButton
var crisis_open_button: Button
var convoy_label: Label
var crisis_list_key := ""
var debrief_seen := false
var convoy_actions: VBoxContainer
var convoy_key := ""
var convoy_route: MeshInstance3D
var route_key := ""
var ocean_clock := 0.0
var connected_live := false
var chart
var following := true
var chart_center := Vector3.ZERO
var chart_size := Vector2.ZERO
var home_offsets: Array
var yaw_delta := 0.0
var elevation_delta := 0.0
var zoom_value := 2.0
var following_group := false
var fleet_panel: PanelContainer
var fleet_stack: VBoxContainer
var fleet_summary: Label
var fleet_rows: VBoxContainer
var fleet_signature := ""
var inspect_panel: Control
var inspect_viewport: SubViewport
var inspect_pivot: Node3D
var inspect_camera: Camera3D
var inspect_grid: MeshInstance3D
var inspect_heading: Label
var inspect_title: Label
var inspect_stats: Label
var inspect_id := ""
var inspect_run := -1
var inspect_yaw := 0.65
var inspect_elevation := 0.38
var inspect_zoom := 1.0
const EngagementReplay=preload("res://EngagementReplay.gd")
var replay:Control
var photo_mode:=false
var photo_state:Dictionary={}
var photo_distance:=1.0
var photo_tip:Label
var photo_capture_busy:=false
var photo_last_path:=""
var night_view:=false
var applied_night:=false
var quality_mode:=1
var quality_picker:OptionButton
var rain:ColorRect
var photo_button:Button
var replay_button:Button
var night_button:Button
var projectile_button:Button
var tracking_id:=""
var tracking_state:Dictionary={}
var engagement_button:Button
var engagement_mode:=false
var engagement_event_id:=-1
var engagement_state:Dictionary={}
var engagement_anchor:=Vector3.ZERO
var engagement_point:=Vector3.ZERO
var spectrum_visual:Node3D
var orbit_button:Button
var slow_button:Button
var auto_orbit:=false

func toggle_engagement_camera()->void:
    if engagement_mode:leave_engagement_camera();return
    if reduced_motion or photo_mode or replay.visible or crisis_console.visible or inspect_panel.visible or not last_snapshot.get("active",false):
        chart.tell("Caméra d’engagement indisponible");return
    var e:Dictionary=weapon_fx.latest_engagement(weapon_fx.visual_time)
    if e.is_empty():
        chart.tell("Aucun engagement public récent");return
    leave_projectile_follow()
    chart.interrupt();move_pending=false
    engagement_state={"zoom":zoom_value,"yaw":yaw_delta,"elevation":elevation_delta,"following":following,"group":following_group,"center":chart_center}
    engagement_event_id=int(e.id)
    engagement_point=Vector3(float(e.point.x),0.,float(e.point.y))
    engagement_anchor=engagement_point
    change_pivot(false,engagement_anchor)
    set_zoom(3.,true)
    engagement_mode=true
    engagement_button.text="QUITTER · F6"
    update_engagement_camera(0.,false)

func leave_engagement_camera()->void:
    if not engagement_mode:return
    engagement_mode=false;engagement_event_id=-1
    engagement_button.text="COMBAT · F6"
    yaw_delta=float(engagement_state.yaw);elevation_delta=float(engagement_state.elevation)
    change_pivot(bool(engagement_state.following),engagement_state.center,bool(engagement_state.group))
    set_zoom(float(engagement_state.zoom),true)
    engagement_state.clear()

func leave_cinematic_modes()->void:
    leave_projectile_follow()
    leave_engagement_camera()

func update_engagement_camera(delta:float,running:bool)->void:
    if not engagement_mode:return
    if reduced_motion or not last_snapshot.get("active",false) or crisis_console.visible:
        leave_engagement_camera();return
    var e:Dictionary=weapon_fx.latest_engagement(weapon_fx.visual_time)
    if e.is_empty():
        leave_engagement_camera();return
    if int(e.id)!=engagement_event_id:
        engagement_event_id=int(e.id)
        engagement_point=Vector3(float(e.point.x),0.,float(e.point.y))
        # Cut between distant events: do not imply a flight between them.
        if not running or engagement_anchor.distance_to(engagement_point)>4.:
            engagement_anchor=engagement_point
    if running:engagement_anchor=engagement_anchor.lerp(engagement_point,1.-exp(-maxf(delta,0.)*7.))
    change_pivot(false,engagement_anchor)
    camera.position=engagement_anchor+zoom_offset(3.)+Vector3(0.,1.15,0.)
    target_pos=camera.position
    camera.look_at(engagement_anchor+Vector3(0.,1.0 if e.get("result")=="intercepted" else .42,0.),Vector3.UP)

func toggle_projectile_follow()->void:
    if engagement_mode:leave_engagement_camera()
    if not tracking_id.is_empty():leave_projectile_follow();return
    if reduced_motion or photo_mode or replay.visible or crisis_console.visible or not last_snapshot.get("active",false):
        chart.tell("Suivi indisponible dans cette vue");return
    var ids:Array=weapon_fx.active_projectiles.keys()
    ids.sort()
    if ids.is_empty():
        chart.tell("Aucun projectile propre observé en vol");return
    chart.interrupt();move_pending=false
    tracking_state={"zoom":zoom_value,"yaw":yaw_delta,"elevation":elevation_delta,"following":following,"group":following_group,"center":chart_center}
    var pose:Dictionary=weapon_fx.projectile_pose(ids[0],weapon_fx.visual_time)
    if pose.is_empty():tracking_state.clear();return
    change_pivot(false,pose.head)
    set_zoom(3.,true)
    tracking_id=ids[0]
    projectile_button.text="QUITTER · F5"
    update_projectile_follow()

func leave_projectile_follow()->void:
    if tracking_id.is_empty():return
    tracking_id="";projectile_button.text="SUIVI · F5"
    yaw_delta=float(tracking_state.yaw);elevation_delta=float(tracking_state.elevation)
    change_pivot(bool(tracking_state.following),tracking_state.center,bool(tracking_state.group))
    set_zoom(float(tracking_state.zoom),true)
    tracking_state.clear()

func update_projectile_follow()->void:
    if tracking_id.is_empty():return
    if reduced_motion or not last_snapshot.get("active",false) or crisis_console.visible:
        leave_projectile_follow();return
    var pose:Dictionary=weapon_fx.projectile_pose(tracking_id,weapon_fx.visual_time)
    if pose.is_empty():leave_projectile_follow();return
    change_pivot(false,pose.head)
    # A raised relative offset keeps sea and nearby ships in frame rather than
    # looking horizontally from the sea-level unit camera.
    camera.position=pose.head+zoom_offset(3.)+Vector3(0.,1.4,0.)
    target_pos=camera.position
    camera.look_at(pose.head,Vector3.UP)

func read_only_view()->bool:
    return photo_mode or engagement_mode or not tracking_id.is_empty() or (is_instance_valid(replay) and replay.visible)

func build_realism_controls()->void:
    # Compact controls in the common top bar: usable at every camera level.
    var bar:=pause_button.get_parent()
    photo_button=button("PHOTO · F9",toggle_photo);bar.add_child(photo_button)
    photo_button.tooltip_text="Pause joueur puis sélectionner un bâtiment. F12 enregistre un PNG sans interface."
    replay_button=button("REJEU · R",toggle_replay);bar.add_child(replay_button)
    replay_button.tooltip_text="Mettre en pause pour consulter le journal public de la session."
    night_button=button("NUIT · L",toggle_night);bar.add_child(night_button)
    projectile_button=button("SUIVI · F5",toggle_projectile_follow);bar.add_child(projectile_button)
    projectile_button.tooltip_text="Suivre un projectile propre observé ; F5 ou Échap pour revenir."
    engagement_button=button("COMBAT · F6",toggle_engagement_camera);bar.add_child(engagement_button)
    engagement_button.tooltip_text="Caméra des derniers événements publics (F6 / Échap pour revenir)."
    orbit_button=button("ORBITE · 360°",toggle_auto_orbit);bar.add_child(orbit_button)
    orbit_button.tooltip_text="Orbite visuelle autour de l’unité ou du champ. Désactivée en mouvement réduit."
    slow_button=button("VITESSE ×1",toggle_clock_rate);bar.add_child(slow_button)
    slow_button.tooltip_text="Ralentissement volontaire de la simulation (sans changer le pas fixe ni les règles)."
    quality_picker=OptionButton.new()
    for title in ["Éco","Équilibré","Ultra"]:quality_picker.add_item(title)
    quality_picker.selected=1
    quality_picker.item_selected.connect(set_render_quality)
    quality_picker.tooltip_text="Qualité du rendu, sans effet sur la simulation"
    bar.add_child(quality_picker)
    var decoration:=CanvasLayer.new();decoration.layer=-1;add_child(decoration)
    rain=ColorRect.new();rain.mouse_filter=Control.MOUSE_FILTER_IGNORE
    decoration.add_child(rain);rain.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    var rm:=ShaderMaterial.new();rm.shader=preload("res://shaders/maritime_rain.gdshader");rain.material=rm;rain.hide()
    # Rain belongs above the 3D world but below the main HUD (default CanvasLayer 1).
    decoration.layer=0
    var toast_layer:=CanvasLayer.new();toast_layer.layer=3;add_child(toast_layer)
    photo_tip=label("PHOTO • clic droit : orbite | clic milieu : translation | molette : distance | F12 : PNG | Échap : retour",MINT,19)
    toast_layer.add_child(photo_tip);photo_tip.set_anchors_and_offsets_preset(Control.PRESET_CENTER_TOP)
    photo_tip.position.y=22;photo_tip.hide()
    replay=EngagementReplay.new();hud.add_child(replay)
    set_render_quality(1)

func toggle_auto_orbit()->void:
    if reduced_motion or read_only_view() or crisis_console.visible:return
    auto_orbit=not auto_orbit
    orbit_button.text="ARRÊT ORBITE" if auto_orbit else "ORBITE · 360°"

func toggle_clock_rate()->void:
    if not last_snapshot.get("active",false) or crisis_console.visible:return
    var rate:=0.5 if float(last_snapshot.get("clockRate",1.))>=1. else 1.0
    send_intent({"action":"clock_rate","run":last_snapshot.get("runId"),"rate":rate})

func stop_auto_orbit()->void:
    auto_orbit=false
    if is_instance_valid(orbit_button):orbit_button.text="ORBITE · 360°"

func set_render_quality(next:int)->void:
    quality_mode=clampi(next,0,2)
    get_viewport().msaa_3d=[Viewport.MSAA_DISABLED,Viewport.MSAA_2X,Viewport.MSAA_4X][quality_mode]
    if is_instance_valid(inspect_viewport):inspect_viewport.msaa_3d=get_viewport().msaa_3d
    if is_instance_valid(scene_sun):scene_sun.shadow_enabled=quality_mode>0
    if is_instance_valid(sea_material):sea_material.set_shader_parameter("quality",float(quality_mode))
    if is_instance_valid(weapon_fx):weapon_fx.set_quality(quality_mode)
    if is_instance_valid(ship_damage_fx):ship_damage_fx.set_quality(quality_mode)
    for m in models.values():m.set_material_quality(0. if quality_mode==0 else 1.)
    if is_instance_valid(quality_picker):quality_picker.select(quality_mode)

func toggle_night()->void:
    night_view=not night_view
    applied_weather=-1.
    apply_weather_lighting(render_weather if level>=2 else 0.)
    night_button.text="JOUR · L" if night_view else "NUIT · L"

func can_review()->bool:
    return not last_snapshot.is_empty() and bool(last_snapshot.get("paused",false)) and not crisis_console.visible and not inspect_panel.visible and not chart.shield.visible and not chart.menu_busy and not chart.menu_held and not command_inflight and not chart.draft_commit

func toggle_replay()->void:
    leave_cinematic_modes()
    if replay.visible:replay.close();return
    if photo_mode:return
    if not can_review():
        chart.tell("Mettre la mission en pause avant le rejeu");return
    if replay.frames.is_empty():chart.tell("Aucun échantillon enregistré");return
    chart.interrupt();replay.open()

func toggle_photo()->void:
    leave_cinematic_modes()
    if photo_mode:leave_photo();return
    if not can_review() or replay.visible or not models.has(selected_unit):
        chart.tell("Mettre la mission en pause et sélectionner un navire avant le mode photo");return
    chart.interrupt()
    photo_state={"zoom":zoom_value,"yaw":yaw_delta,"elevation":elevation_delta,"following":following,"group":following_group,"center":chart_center}
    apply_camera(3,true)
    var pivot:=camera_pivot()
    change_pivot(false,pivot)
    photo_distance=1.;photo_mode=true
    hud.hide()
    photo_tip.text="PHOTO • clic droit : orbite | clic milieu : translation | molette : distance | F12 : PNG | Échap : retour"
    photo_tip.show();update_photo_camera()

func update_photo_camera()->void:
    camera.position=camera_pivot()+zoom_offset(3.)*photo_distance
    camera.look_at(camera_pivot()+Vector3(0,.08,0),Vector3.UP)
    target_pos=camera.position;transition_active=false
    camera.fov=38.;camera.projection=Camera3D.PROJECTION_PERSPECTIVE
    update_model_lods()

func leave_photo()->void:
    if not photo_mode:return
    photo_mode=false;photo_tip.hide();hud.show()
    yaw_delta=float(photo_state.yaw);elevation_delta=float(photo_state.elevation)
    change_pivot(bool(photo_state.following),photo_state.center,bool(photo_state.group))
    set_zoom(float(photo_state.zoom),true)
    photo_state.clear()

func photo_input(e:InputEvent)->void:
    if e is InputEventMouseMotion:
        if e.button_mask&MOUSE_BUTTON_MASK_RIGHT:
            yaw_delta=wrapf(yaw_delta-e.relative.x*.006,-PI,PI)
            elevation_delta=clampf(elevation_delta+e.relative.y*.004,-.18,.88)
            update_photo_camera()
        elif e.button_mask&MOUSE_BUTTON_MASK_MIDDLE:
            var right:=camera.global_transform.basis.x
            var fwd:=Vector3(camera.global_transform.basis.z.x,0,camera.global_transform.basis.z.z).normalized()
            var shift:Vector3=(-right*e.relative.x+fwd*e.relative.y)*.005*photo_distance
            change_pivot(false,camera_pivot()+shift);update_photo_camera()
    if e is InputEventMouseButton and e.pressed and e.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN]:
        photo_distance=clampf(photo_distance*(.88 if e.button_index==MOUSE_BUTTON_WHEEL_UP else 1.14),.48,5.)
        update_photo_camera()

func save_photo()->void:
    if not photo_mode or photo_capture_busy or DisplayServer.get_name()=="headless":return
    photo_capture_busy=true;photo_tip.hide()
    await RenderingServer.frame_post_draw
    if not photo_mode:
        photo_capture_busy=false;return
    var img:=get_viewport().get_texture().get_image()
    var folder:="user://photos"
    DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(folder))
    var stamp:=Time.get_datetime_string_from_system().replace(":","-")
    var fname:=folder+"/FOGLINE-"+stamp+"-"+str(Time.get_ticks_msec())+".png"
    var err:=img.save_png(fname)
    photo_last_path=ProjectSettings.globalize_path(fname) if err==OK else ""
    photo_tip.text="PNG enregistré : "+ProjectSettings.globalize_path(fname) if err==OK else "Échec de l'enregistrement PNG"
    photo_tip.show();photo_capture_busy=false


func camera_pivot() -> Vector3:
    if following and following_group and is_instance_valid(chart):
        var sum:=Vector3.ZERO
        var n:=0
        for id in chart.group_ids:
            if models.has(id):
                sum+=models[id].position
                n+=1
        if n>0:return sum/n
    return unit_model.position if following else chart_center

func change_pivot(follow: bool, point := Vector3.ZERO, group := false) -> void:
    var old := camera_pivot()
    following = follow
    following_group = follow and group
    chart_center = Vector3(clampf(point.x,0,chart_size.x),0,clampf(point.z,0,chart_size.y))
    var shift := camera_pivot()-old
    camera.position += shift
    target_pos += shift

func zoom_offset(z:float) -> Vector3:
    var lo:=clampi(floori(z),0,3)
    var hi:=mini(lo+1,3)
    var t:=z-lo
    var a:Vector3=home_offsets[lo]
    var b:Vector3=home_offsets[hi]
    var r:=exp(lerpf(log(a.length()),log(b.length()),t))
    var el:=clampf(lerpf(asin(a.normalized().y),asin(b.normalized().y),t)+elevation_delta,deg_to_rad(10),deg_to_rad(86))
    return Vector3(sin(yaw_delta)*cos(el),sin(el),cos(yaw_delta)*cos(el))*r

func zoom_span(z:float) -> float:
    var lo:=clampi(floori(z),0,3)
    var hi:=mini(lo+1,3)
    return exp(lerpf(log(float(camera_sizes[lo])),log(float(camera_sizes[hi])),z-lo))

func orbit(delta: Vector2, north := false) -> void:
    stop_auto_orbit()
    yaw_delta = 0.0 if north else wrapf(yaw_delta-delta.x*.006,-PI,PI)
    if not north:
        var base:=asin(zoom_offset(zoom_value).normalized().y)-elevation_delta
        elevation_delta=clampf(base+elevation_delta+delta.y*.004,deg_to_rad(10),deg_to_rad(86))-base
    transition_active=false
    target_pos=camera_pivot()+zoom_offset(zoom_value)
    camera.position=target_pos
    camera.size=zoom_span(zoom_value)
    camera.look_at(camera_pivot(),Vector3.UP)

func wheel_zoom(step:float, pixel:Vector2) -> void:
    var next:=clampf(zoom_value+step*.16,0,3)
    if is_equal_approx(next,zoom_value):return
    var before=chart.sea(pixel)
    var was_following:=following
    var was_group:=following_group
    set_zoom(next,true)
    var after=chart.sea(pixel)
    if before!=null and after!=null and before.distance_to(after)>.001:
        change_pivot(false,camera_pivot()+before-after)
    elif was_following:
        following=true
        following_group=was_group

func orient(idx: int) -> void:
    camera_offsets[idx] = zoom_offset(float(idx))


func _ready() -> void:
    live_mode = true
    camera_sizes = [1000.0,350.0,45.0,3.8]
    camera_offsets = [Vector3(0,1000,130),Vector3(0,350,120),Vector3(-44,40,58),Vector3(-3.1,2.1,4.8)]
    home_offsets=camera_offsets.duplicate()
    yaw_delta=atan2(-44.0,58.0)
    super._ready()
    for child in get_children():
        if child is WorldEnvironment:
            var sky_material:=ProceduralSkyMaterial.new()
            scene_sky=sky_material
            scene_environment=child.environment
            sky_material.sky_top_color=Color("#233848")
            sky_material.sky_horizon_color=Color("#829da8")
            sky_material.ground_bottom_color=Color("#1c3038")
            sky_material.ground_horizon_color=Color("#526872")
            var sky:=Sky.new()
            sky.sky_material=sky_material
            child.environment.sky=sky
            child.environment.background_mode=Environment.BG_SKY
            child.environment.ambient_light_color=Color("#a3bbc9")
            child.environment.ambient_light_energy=.43
        if child is DirectionalLight3D:
            scene_sun=child
            child.rotation_degrees=Vector3(-38,-48,0)
            child.light_color=Color("#ffe5ca")
            child.light_energy=1.18
            child.directional_shadow_max_distance=36.0
    feedback=PublicFeedback.new()
    add_child(feedback)
    feedback.set_view(level,reduced_motion)
    weapon_fx=load("res://LiveWeaponFX.gd").new()
    add_child(weapon_fx)
    weapon_fx.set_view(level,reduced_motion)
    weapon_fx.view_camera=camera
    spectrum_visual=preload("res://SpectrumVisual.gd").new();add_child(spectrum_visual)
    combat_feedback=load("res://CombatFeedback.gd").new()
    add_child(combat_feedback)
    combat_feedback.set_view(level,reduced_motion)
    combat_feedback.listener_camera=camera
    ship_damage_fx=load("res://ShipDamageFX.gd").new();add_child(ship_damage_fx)
    ship_damage_fx.set_view(level,reduced_motion)
    sea_material = ShaderMaterial.new()
    sea_material.shader = preload("res://shaders/ocean_live.gdshader")
    sea_material.set_shader_parameter("sea_noise",preload("res://assets/materials/sea_noise.png"))
    for water in get_tree().get_nodes_in_group("ocean_surface"):
        # The live shader changes surface normals, not geometry; one plane is sufficient.
        var flat:=PlaneMesh.new()
        flat.size=water.mesh.size
        water.mesh=flat
        water.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        water.material_override = sea_material
        cinematic_sea=preload("res://CinematicSea.gd").new()
        add_child(cinematic_sea)
        cinematic_sea.setup(water,sea_material)
    for n in get_tree().get_nodes_in_group("fixture_island"):
        n.hide()
        n.queue_free()
    for n in get_tree().get_nodes_in_group("ship_visual"):
        n.hide()
        if n != unit_model: n.queue_free()
    public_tracks.clear()
    selected_unit = ""
    selected_track = ""
    update_tracks()
    mission_label.text = "EN ATTENTE DU MOTEUR"
    clock_label.text = "—"
    clock_label.add_theme_font_override("font",preload("res://fonts/IBMPlexMono.ttf"))
    mandate_label.hide()
    tension_label.text = "—"
    unit_card_title.text = "AUCUNE UNITÉ"
    unit_kind_label.text = ""
    unit_label.hide()
    sensor_disc.hide()
    ring.hide()
    for n in objectives.get_children():
        n.queue_free()
    objectives_panel.anchor_bottom=1.0
    objectives_panel.offset_bottom=-185
    var controls_scroll:=ScrollContainer.new()
    controls_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
    controls_scroll.size_flags_vertical=Control.SIZE_EXPAND_FILL
    objectives.add_child(controls_scroll)
    var tools := vertical(controls_scroll)
    tools.size_flags_horizontal=Control.SIZE_EXPAND_FILL
    tools.add_theme_constant_override("separation",8)
    objective_label = label("",CYAN,18)
    objective_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    tools.add_child(objective_label)
    tools.add_child(label("COMMANDEMENT DE FLOTTE",MINT,20))
    connection_label = label("Connexion locale…",GREY,18)
    connection_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    tools.add_child(connection_label)
    selector = OptionButton.new()
    selector.custom_minimum_size.x = 240
    selector.fit_to_longest_item=false
    selector.item_selected.connect(func(i: int): chart.on_primary_selected();send_intent({"action":"select","unit":selector.get_item_metadata(i)}))
    tools.add_child(selector)
    move_button = button("DÉPLACER",func(): begin_point_order("move"))
    move_button.disabled = true
    tools.add_child(move_button)
    order_selector = OptionButton.new()
    order_selector.custom_minimum_size.x = 240
    order_selector.fit_to_longest_item=false
    order_selector.item_selected.connect(func(_i: int): refresh_order_button())
    tools.add_child(order_selector)
    order_button = button("ORDRE TACTIQUE",execute_selected_order)
    order_button.disabled = true
    tools.add_child(order_button)
    stock_label = label("",CYAN,18)
    stock_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    tools.add_child(stock_label)
    acoustic_profile=preload("res://AcousticProfile.gd").new()
    tools.add_child(acoustic_profile)
    acoustic_profile.hide()
    tools.add_child(label("SPECTRE / CYBER",MINT,20))
    spectrum_label=label("",GREY,17)
    spectrum_label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
    tools.add_child(spectrum_label)
    spectrum_selector=OptionButton.new()
    spectrum_selector.fit_to_longest_item=false
    spectrum_selector.custom_minimum_size.x=240
    spectrum_selector.item_selected.connect(func(_i:int):refresh_spectrum_command())
    tools.add_child(spectrum_selector)
    spectrum_command=button("ORDRE CYBER",execute_spectrum_command)
    spectrum_command.disabled=true
    tools.add_child(spectrum_command)
    cognitive_console=preload("res://CognitiveConsole.gd").new()
    tools.add_child(cognitive_console)
    cognitive_console.order_requested.connect(func(option:String):send_intent({"action":"cognitive_order","run":last_snapshot.get("runId"),"option":option}))
    hybrid_console=preload("res://HybridConsole.gd").new()
    tools.add_child(hybrid_console)
    hybrid_console.order_requested.connect(func(option:String):send_intent({"action":"hybrid_order","run":last_snapshot.get("runId"),"option":option}))
    var mix:=HBoxContainer.new()
    mix.add_theme_constant_override("separation",6)
    mix.add_child(label("MER",GREY,16))
    var amb:=HSlider.new()
    amb.min_value=0;amb.max_value=1;amb.step=.05;amb.value=feedback.ambience_volume
    amb.custom_minimum_size.x=50
    amb.value_changed.connect(feedback.set_ambience)
    mix.add_child(amb)
    mix.add_child(label("ALERTES",GREY,16))
    var cue:=HSlider.new()
    cue.min_value=0;cue.max_value=1;cue.step=.05;cue.value=feedback.alert_volume
    cue.custom_minimum_size.x=50
    cue.value_changed.connect(feedback.set_alerts)
    mix.add_child(cue)
    tools.add_child(mix)
    var sfx_mix:=HBoxContainer.new()
    sfx_mix.add_child(label("COMBAT",GREY,16))
    var sfx:=HSlider.new()
    sfx.min_value=0;sfx.max_value=1;sfx.step=.05;sfx.value=combat_feedback.volume
    sfx.size_flags_horizontal=Control.SIZE_EXPAND_FILL
    sfx.value_changed.connect(combat_feedback.set_volume)
    sfx_mix.add_child(sfx);tools.add_child(sfx_mix)
    var radio_mix:=HBoxContainer.new()
    radio_mix.add_child(label("RADIO",GREY,16))
    var radio_slider:=HSlider.new()
    radio_slider.min_value=0;radio_slider.max_value=1;radio_slider.step=.05;radio_slider.value=combat_feedback.radio_volume
    radio_slider.size_flags_horizontal=Control.SIZE_EXPAND_FILL
    radio_slider.value_changed.connect(combat_feedback.set_radio_volume)
    radio_mix.add_child(radio_slider);tools.add_child(radio_mix)
    radio_status=label("",MINT,16);radio_status.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;tools.add_child(radio_status)
    contact_spectrum=OptionButton.new()
    contact_spectrum.fit_to_longest_item=false
    contact_spectrum.item_selected.connect(func(_i:int):refresh_contact_spectrum())
    detail.add_child(contact_spectrum)
    contact_spectrum_button=button("CONFIRMER L’EFFET",request_contact_spectrum)
    detail.add_child(contact_spectrum_button)
    contact_spectrum.hide();contact_spectrum_button.hide()
    contact_confirm=ConfirmationDialog.new()
    contact_confirm.title="Autoriser un effet temporaire ?"
    contact_confirm.dialog_text="Vérifier l’hostilité et le mandat. Le résultat n’est pas garanti."
    contact_confirm.confirmed.connect(func():send_intent({"action":"chart_menu","run":contact_payload.get("run"),"enabled":false,"choice":contact_payload}))
    contact_confirm.canceled.connect(func():send_intent({"action":"chart_menu","run":contact_payload.get("run"),"enabled":false}))
    add_child(contact_confirm)
    defense_label=label("",MINT,18)
    defense_label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
    var stack: Control=right_panel.get_child(0)
    stack.add_child(defense_label)
    stack.move_child(defense_label,1)
    defense_label.hide()
    defense_ring=circle_mesh(105,false)
    defense_ring.material_override=mat(Color(0.94,.69,.24,.75),true)
    defense_ring.hide()
    datum_mesh = MeshInstance3D.new()
    add_child(datum_mesh)
    sonar_ring = circle_mesh(105,false)
    sonar_ring.material_override = mat(Color("#75c46b"),true)
    sonar_ring.hide()
    convoy_label=label("",MINT,20)
    convoy_label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
    tools.add_child(convoy_label)
    convoy_actions=vertical(tools)
    crisis_selector=OptionButton.new()
    crisis_selector.custom_minimum_size.x=240
    crisis_selector.fit_to_longest_item=false
    tools.add_child(crisis_selector)
    crisis_open_button=button("OUVRIR LE DOSSIER",open_crisis)
    crisis_open_button.disabled=true
    tools.add_child(crisis_open_button)
    crisis_console=CrisisConsole.new()
    hud.add_child(crisis_console)
    crisis_console.intent_requested.connect(send_intent)
    for c in pause_button.pressed.get_connections():
        pause_button.pressed.disconnect(c.callable)
    pause_button.pressed.connect(toggle_engine_pause)
    pause_button.disabled = true
    convoy_route=MeshInstance3D.new()
    add_child(convoy_route)
    terrain_root = Node3D.new()
    add_child(terrain_root)
    snapshot_request = make_request(on_snapshot)
    terrain_request = make_request(on_terrain)
    command_request = make_request(on_command)
    chart = preload("res://ChartControl.gd").new()
    hud.add_child(chart)
    chart.setup(self)
    build_fleet_console(tools)
    build_inspector()
    build_realism_controls()
    if not offline_test:
        get_tree().auto_accept_quit=false
        poll_timer = Timer.new()
        poll_timer.wait_time = .5
        poll_timer.timeout.connect(poll)
        add_child(poll_timer)
        poll_timer.start()
        poll()

func make_request(cb: Callable) -> HTTPRequest:
    var r := HTTPRequest.new()
    r.timeout = 8.0
    r.use_threads = true
    add_child(r)
    r.request_completed.connect(cb)
    return r

func poll() -> void:
    if shutting_down:return
    if not snapshot_inflight:
        snapshot_inflight=snapshot_request.request(BASE_URL+"/snapshot")==OK
    if not terrain_loaded and not terrain_inflight:
        terrain_inflight=terrain_request.request(BASE_URL+"/terrain")==OK

func decoded(result: int, code: int, body: PackedByteArray) -> Dictionary:
    if result != HTTPRequest.RESULT_SUCCESS or code != 200: return {}
    var data = JSON.parse_string(body.get_string_from_utf8())
    return data if data is Dictionary else {}

func on_snapshot(result: int, code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
    snapshot_inflight=false
    if shutting_down:return
    var data := decoded(result,code,body)
    if data.is_empty():
        connection_label.text = "Moteur indisponible • état figé"
        connected_live=false
        leave_cinematic_modes()
        chart.interrupt()
        feedback.reset_connection()
        if is_instance_valid(combat_feedback):combat_feedback.reset_connection()
        if is_instance_valid(ship_damage_fx):ship_damage_fx.ingest({})
        if is_instance_valid(radio_status):radio_status.text=""
        if is_instance_valid(weapon_fx):weapon_fx.clear()
        if is_instance_valid(slow_button):slow_button.disabled=true
        crisis_console.set_connection(false)
        crisis_open_button.disabled=true
        for b in convoy_actions.get_children():b.disabled=true
        move_button.disabled = true
        order_button.disabled = true
        order_selector.disabled = true
        move_pending = false
        pause_button.disabled = true
        selector.disabled = true
        move_pending = false
        for model in models.values(): model.freeze()
        return
    connected_live=true
    crisis_console.set_connection(true)
    ingest(data)

func on_terrain(result: int, code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
    terrain_inflight=false
    if shutting_down:return
    var data := decoded(result,code,body)
    if not data.is_empty(): ingest_terrain(data)

func on_command(result: int, code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
    command_inflight=false
    if shutting_down:return
    var data := decoded(result,code,body)
    connection_label.text = "Ordre transmis" if data.get("ok",false) else "Ordre refusé : "+str(data.get("reason","connexion"))
    crisis_console.command_result(connection_label.text)
    if not data.get("ok",false):chart.tell(connection_label.text)
    poll()

func send_intent(data: Dictionary) -> void:
    if shutting_down:return
    if read_only_view() and not ((not tracking_id.is_empty() or engagement_mode) and data.get("action") in ["pause","clock_rate"]):
        if engagement_mode or not tracking_id.is_empty():chart.tell("Quittez la caméra de suivi pour donner un ordre")
        return
    if command_inflight:
        connection_label.text = "Ordre non transmis : requête en cours"
        crisis_console.command_result(connection_label.text)
        return
    var err := command_request.request(BASE_URL+"/intent",["Content-Type: application/json"],HTTPClient.METHOD_POST,JSON.stringify(data))
    command_inflight=err==OK
    if err != OK: connection_label.text = "Transmission impossible"

func toggle_engine_pause() -> void:
    send_intent({"action":"pause","enabled":not last_snapshot.get("pauseCauses",[]).has("native-user")})

func ingest_terrain(data: Dictionary) -> void:
    if int(data.get("schema",0)) != 1: return
    chart_size=Vector2(data.get("width",1440),data.get("height",900))
    for polygon in data.get("land",[]):
        if polygon.is_empty(): continue
        var outline := PackedVector2Array()
        for point in polygon[0]:
            outline.append(Vector2(float(point[0]),float(point[1])))
        if outline.size()<3: continue
        # Do not fill polygons with holes; preserve all outlines instead.
        if polygon.size()==1 and not Geometry2D.triangulate_polygon(outline).is_empty():
            var land_mat := mat(Color("#354c4d"))
            land_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
            prism(terrain_root,outline,.35,0.12,land_mat)
        var lines := ImmediateMesh.new()
        lines.surface_begin(Mesh.PRIMITIVE_LINES,mat(Color("#7a9a91"),true))
        for loop in polygon:
            for i in loop.size():
                var a = loop[i]
                var b = loop[(i+1)%loop.size()]
                lines.surface_add_vertex(Vector3(a[0],.65,a[1]))
                lines.surface_add_vertex(Vector3(b[0],.65,b[1]))
        lines.surface_end()
        var node := MeshInstance3D.new()
        node.mesh = lines
        terrain_root.add_child(node)
    terrain_loaded = true

func map_position(item: Dictionary) -> Vector3:
    return Vector3(float(item.x),0,float(item.y))

func ingest(data: Dictionary) -> void:
    if int(data.get("schema",0)) != 1: return
    if last_snapshot.get("runId")!=data.get("runId"):
        leave_cinematic_modes();stop_auto_orbit()
    var old_pivot:=camera_pivot()
    if last_snapshot.get("runId")!=data.get("runId"):
        chart.interrupt()
        chart.group_ids.clear()
        chart.saved_groups.clear()
        close_inspector()
        following=true
        following_group=false
    if is_instance_valid(spectrum_visual):spectrum_visual.ingest(data)
    if is_instance_valid(replay):replay.record(data)
    if photo_mode and (not data.get("paused",false) or last_snapshot.get("runId")!=data.get("runId")):leave_photo()
    if is_instance_valid(replay) and replay.visible and not data.get("paused",false):replay.close()
    last_snapshot = data
    if is_instance_valid(slow_button):
        slow_button.text="VITESSE ×½" if float(data.get("clockRate",1.))<1. else "VITESSE ×1"
        slow_button.disabled=not data.get("active",false)
    feedback.ingest(data)
    if is_instance_valid(combat_feedback):
        combat_feedback.ingest(data)
        radio_status.text=combat_feedback.radio_caption
    if is_instance_valid(ship_damage_fx):ship_damage_fx.ingest(data,connected_live and not offline_test)
    if is_instance_valid(weapon_fx):
        weapon_fx.animate_live=connected_live and not offline_test
        weapon_fx.culling_enabled=weapon_fx.animate_live
        weapon_fx.ingest(data)
    weather_value=1.0 if data.get("convoy",{}).get("roughWeather",false) else 0.0
    var joint_env:Variant=data.get("environment")
    if data.get("joint") is Dictionary and joint_env is Dictionary:
        # Fictional public environmental phase drives the existing visual-only sea renderer.
        weather_value=maxf(weather_value,float({"clear":0.0,"variable":0.45,"poor":1.0}.get(joint_env.get("profile"),0.0)))
    update_crises(data)
    if crisis_console.visible and read_only_view():
        leave_cinematic_modes()
        if photo_mode:leave_photo()
        if replay.visible:replay.close()
    var active: bool = data.get("active",false)
    mission_label.text = str(data.get("title","FOGLINE"))+" / "+str(data.get("country",""))
    var elapsed := int(data.get("time",0))
    clock_label.text = "T+ %02d:%02d"%[elapsed/60,elapsed%60]
    tension_label.text = "TENSION : "+str(data.get("tension","—"))
    if connection_label.text.begins_with("Connexion") or connection_label.text.begins_with("Moteur"):
        connection_label.text = "Simulation Alpha 2 connectée"
    if not active: connection_label.text = "Session terminée ou inactive"
    elif data.get("paused",false) and not data.get("pauseCauses",[]).has("native-user"):
        connection_label.text = "Pause moteur • "+str(data.get("pauseCauses",[]))
    pause_reasons.clear()
    for reason in data.get("pauseCauses",[]): pause_reasons[str(reason)] = true
    pause_button.text = "PAUSE • "+str(pause_reasons.size()) if data.get("paused",true) else "EN COURS | PAUSE"
    pause_button.disabled = not active
    identify_button.disabled = true
    watch_button.disabled = true
    selector.disabled = not active
    move_button.disabled = not active or not terrain_loaded or not data.get("canMove",false) or crisis_console.visible
    if crisis_console.visible or not active: chart.interrupt()
    var owned: Array = data.get("units",[])
    var tracks: Array = data.get("tracks",[])
    var ids: Array = []
    for u in owned: ids.append(u.id)
    var key := str(ids)
    if key != last_units_key:
        selector.clear()
        for u in owned:
            selector.add_item(str(u.id))
            selector.set_item_metadata(selector.item_count-1,u.id)
        last_units_key = key
    var visible_ids: Array = []
    var focus: Dictionary = {}
    for u in owned:
        visible_ids.append(u.id)
        sync_entity(u,true)
        if u.id == data.get("selectedUnit"): focus = u
    var track_data: Array = []
    for t in tracks:
        track_data.append({"id":t.id,"state":t.state,"classification":str(t.get("classification",""))+" / "+str(t.get("knownType","") if t.get("knownType")!=null else "—"),"confidence":t.get("confidence"),"freshness":t.get("freshness"),"position":map_position(t)})
        if t.get("kind") == "h":
            visible_ids.append(t.id)
            sync_entity(t,false)
    for id in models.keys():
        if not visible_ids.has(id):
            models[id].queue_free()
            models.erase(id)
    for id in unit_markers.keys():
        if not ids.has(id):
            unit_markers[id].queue_free()
            unit_markers.erase(id)
    var track_key := str(track_data)
    if track_key != last_track_key:
        set_public_tracks(track_data)
        last_track_key = track_key
    if not focus.is_empty():
        var pos := map_position(focus)
        var changed := selected_unit != str(focus.id)
        selected_unit = str(focus.id)
        unit_model.position = pos
        if following:
            var shift:=camera_pivot()-old_pivot
            camera.position += shift
            target_pos += shift
        sensor_radius = float(focus.get("sensorRadius",0))
        sensor_disc.position = pos+Vector3(0,.42,0)
        ring.position = sensor_disc.position
        sensor_disc.scale = Vector3(sensor_radius/105,1,sensor_radius/105)
        ring.scale = sensor_disc.scale
        sensor_disc.visible = sensor_radius>0 and level!=3
        ring.visible = sensor_disc.visible
        unit_label.text = "◇  "+selected_unit
        unit_card_title.text = selected_unit+" / "+str(data.country)
        unit_kind_label.text = unit_class(focus)+(" • alt. non fournie" if models[selected_unit].is_air else "")
        for i in selector.item_count:
            if selector.get_item_metadata(i)==selected_unit: selector.select(i)
        if changed:
            move_pending = false
            set_zoom(zoom_value,true)
        update_unit_orders(focus,active)
        if move_pending and not focus.get("orders",[]).any(func(o): return o.id==pending_order and o.ok):
            move_pending = false
            connection_label.text = "Ordre annulé : unité indisponible"
        var sonar: Array = focus.get("sonar",[])
        var passive := 0.0
        for r in sonar:
            if r.kind == "son": passive = float(r.radius)
        sonar_ring.position = pos+Vector3(0,.52,0)
        sonar_ring.scale = Vector3(passive/105,1,passive/105)
        sonar_ring.visible = passive>0 and level!=3
        var defense: Dictionary=focus.get("defense",{})
        defense_range=float(defense.get("range",0))
        defense_ring.position=pos+Vector3(0,.60,0)
        defense_ring.scale=Vector3(defense_range/105,1,defense_range/105)
        defense_ring.visible=defense_range>0 and level!=3
        if defense.get("capable",false) or int(defense.get("stock",0))>0:
            stock_label.text += ("\n" if not stock_label.text.is_empty() else "")+"Défense : %d • %s"%[int(defense.get("stock",0)),"escorte" if defense.get("escort",false) else "hors escorte"]
            stock_label.show()
    else:
        selected_unit = ""
        sensor_disc.hide()
        ring.hide()
        unit_label.hide()
        unit_card_title.text = "AUCUNE UNITÉ"
        sonar_ring.hide()
        defense_range=0
        defense_ring.hide()
        update_unit_orders({},false)
    update_defense(data)
    update_spectrum(data)
    cognitive_console.update_data(data.get("cognitive"),data.get("active",false) and not crisis_console.visible and not read_only_view())
    hybrid_console.update_data(data.get("hybrid"),data.get("active",false) and not crisis_console.visible and not read_only_view())
    acoustic_profile.set_profile(focus.get("acoustic"))
    update_detail()
    refresh_fleet()
    refresh_inspector()
    # Objective text from engine; no synthetic score.
    var obj_text := []
    for o in data.get("objectives",[]): obj_text.append(("✓ " if int(o.state)==1 else ("✕ " if int(o.state)==2 else "□ "))+str(o.name))
    objective_label.text = "\n".join(obj_text)
    connection_label.tooltip_text = "Pauses : "+str(data.get("pauseCauses",[]))

func open_crisis() -> void:
    if last_snapshot.get("over",false):
        crisis_console.show_debrief(last_snapshot)
        return
    if crisis_selector.selected>=0 and crisis_selector.item_count>0:
        send_intent({"action":"crisis_open","crisis":crisis_selector.get_item_metadata(crisis_selector.selected)})

func update_crises(data: Dictionary) -> void:
    var cv:Dictionary=data.get("convoy",{})
    convoy_label.text="" if cv.is_empty() else "CONVOI  %s/%s en route\nArrivés %s • Abrités %s • Perdus %s"%[cv.afloat,cv.total,cv.arrived,cv.sheltered,cv.lost]
    if not cv.is_empty():
        if cv.get("roughWeather",false): convoy_label.text += "\nMer dégradée • %d s" % int(cv.get("weatherRemaining",0))
        var disabled_ships: int = cv.get("ships",[]).filter(func(ship): return ship.get("disabled",false)).size()
        if disabled_ships>0: convoy_label.text += "\nNavires immobilisés : %d" % disabled_ships
        var reason = cv.get("holdReason")
        if reason != null and not str(reason).is_empty(): convoy_label.text += "\n"+str(reason)
        if cv.get("thresholdTriggered",false): convoy_label.text += "\nSeuil de pertes atteint"
    var commands:Array=cv.get("commands",[])
    if str(commands)!=convoy_key:
        convoy_key=str(commands)
        for child in convoy_actions.get_children():
            convoy_actions.remove_child(child);child.queue_free()
        for c in commands:
            var b:=button(str(c.label),func():send_intent({"action":"convoy_command","option":c.id}))
            b.disabled=not c.ok
            convoy_actions.add_child(b)
    var route:Array=cv.get("route",[])
    if route_key!=str(route):
        route_key=str(route)
        if route.size()>1:
            var line:=ImmediateMesh.new()
            line.surface_begin(Mesh.PRIMITIVE_LINE_STRIP,mat(Color("#7fcba4"),true))
            for p in route:line.surface_add_vertex(Vector3(p.x,.4,p.y))
            line.surface_end()
            convoy_route.mesh=line
        else:convoy_route.mesh=null
    convoy_route.visible=level<2
    var items:Array=data.get("crises",[])
    var rows:Array=[]
    for c in items:rows.append([c.id,c.title])
    if str(rows)!=crisis_list_key:
        crisis_list_key=str(rows);crisis_selector.clear()
        for row in rows:
            crisis_selector.add_item(str(row[0])+" · "+str(row[1]).left(26))
            crisis_selector.set_item_metadata(crisis_selector.item_count-1,row[0])
    var ended:bool=data.get("over",false)
    if ended:
        if not debrief_seen:crisis_console.display_snapshot(data);debrief_seen=true
        crisis_open_button.text="DÉBRIEFING";crisis_open_button.disabled=false
    else:
        crisis_console.display_snapshot(data)
        crisis_open_button.text="OUVRIR LE DOSSIER"
        crisis_open_button.disabled=rows.is_empty() or crisis_console.visible
    crisis_selector.disabled=ended or crisis_console.visible or rows.is_empty()
    for i in convoy_actions.get_child_count():
        convoy_actions.get_child(i).disabled=crisis_console.visible or ended or not commands[i].ok

func sync_entity(u: Dictionary, owned: bool) -> void:
    var id := str(u.id)
    if not models.has(id):
        var model := NavalVisual.new()
        add_child(model)
        model.setup(NavalVisual.profile_for(u,owned),map_position(u))
        models[id] = model
    var running: bool = last_snapshot.get("active",false) and not last_snapshot.get("paused",true)
    models[id].set_sample(map_position(u),running,reduced_motion)
    models[id].sync_public(u,owned)
    models[id].set_material_quality(0. if quality_mode==0 else 1.)
    if owned and not unit_markers.has(id):
        var m := label("◇ "+id,MINT,20)
        hud.add_child(m)
        unit_markers[id] = m

func apply_camera(next: int, immediate: bool = false) -> void:
    stop_auto_orbit()
    leave_cinematic_modes()
    if next<0 or next>=home_offsets.size(): return
    if next==3 and not selected_unit.is_empty() and models.has(selected_unit):change_pivot(true)
    set_zoom(float(next),immediate)

func set_zoom(z:float, immediate:=false) -> void:
    var prior_level:=level
    zoom_value=clampf(z,0,3)
    var next:=clampi(roundi(zoom_value),0,3)
    orient(next)
    # F4 enters perspective only at its endpoint, with matching vertical world span.
    if camera.projection==Camera3D.PROJECTION_PERSPECTIVE:
        camera.size=2.0*camera.position.distance_to(camera_pivot())*tan(deg_to_rad(camera.fov*.5))
        camera.projection=Camera3D.PROJECTION_ORTHOGONAL
    var prev_size:float=camera.size
    var prev_pos:Vector3=camera.position
    super.apply_camera(next,true)
    if prior_level!=level:applied_weather=-1.
    target_pos=camera_pivot()+zoom_offset(zoom_value)
    target_size=zoom_span(zoom_value)
    var smooth:=not immediate and not reduced_motion
    camera.position=prev_pos if smooth else target_pos
    camera.size=prev_size if smooth else target_size
    camera.look_at(camera_pivot(),Vector3.UP)
    transition_active=smooth
    if not smooth: finish_projection()
    sensor_disc.visible = sensor_radius>0 and level!=3
    ring.visible = sensor_disc.visible
    unit_label.hide()
    if is_instance_valid(convoy_route):convoy_route.visible=level<2
    if is_instance_valid(sonar_ring):sonar_ring.visible=level!=3 and sonar_ring.scale.x>0 and not selected_unit.is_empty()
    if is_instance_valid(defense_ring):defense_ring.visible=level!=3 and defense_range>0 and not selected_unit.is_empty()
    if is_instance_valid(datum_mesh):datum_mesh.visible=level<3
    if is_instance_valid(feedback):feedback.set_view(level,reduced_motion)
    if is_instance_valid(combat_feedback):combat_feedback.set_view(level,reduced_motion)
    if is_instance_valid(ship_damage_fx):ship_damage_fx.set_view(level,reduced_motion)
    if is_instance_valid(weapon_fx):
        weapon_fx.set_view(level,reduced_motion)
        weapon_fx.draw_at(weapon_fx.visual_time if weapon_fx.animate_live else weapon_fx.last_time)
    if is_instance_valid(sea_material):sea_material.set_shader_parameter("detail_level",lerpf(.18,1.,zoom_value/3.))
    if is_instance_valid(cinematic_sea) and (zoom_value<2.999 or reduced_motion):
        cinematic_sea.update_view(false,camera_pivot())
    if level<2 and is_instance_valid(scene_sun):
        apply_weather_lighting(0.)
    update_model_lods()

func finish_projection() -> void:
    if zoom_value>=2.999:
        camera.fov=rad_to_deg(2.0*atan(zoom_span(3.)/(2.*zoom_offset(3.).length())))
        camera.projection=Camera3D.PROJECTION_PERSPECTIVE
    else:
        camera.projection=Camera3D.PROJECTION_ORTHOGONAL

func update_model_lods() -> void:
    for id in models:
        var model = models[id]
        var detail := 0
        if model.initialized:
            var pixels:float=model.length_on_map*get_viewport().get_visible_rect().size.y/maxf(camera.size,.01)
            if camera.projection==Camera3D.PROJECTION_PERSPECTIVE:
                pixels=model.length_on_map*get_viewport().get_visible_rect().size.y/maxf(2.*camera.position.distance_to(model.position)*tan(deg_to_rad(camera.fov*.5)),.01)
            detail=2 if pixels>180 else (1 if pixels>34 else 0)
        model.set_lod(detail)

func _process(delta: float) -> void:
    var was_transition:=transition_active
    super._process(delta)
    if was_transition and not transition_active:finish_projection()
    if auto_orbit and (reduced_motion or read_only_view() or crisis_console.visible or move_pending):stop_auto_orbit()
    if auto_orbit and not transition_active:
        yaw_delta=wrapf(yaw_delta+delta*.22,-PI,PI)
        target_pos=camera_pivot()+zoom_offset(zoom_value)
        camera.position=target_pos
        camera.look_at(camera_pivot(),Vector3.UP)
    if is_instance_valid(spectrum_visual):
        spectrum_visual.draw_at(float(last_snapshot.get("time",0.)),level,reduced_motion)
    refresh_fleet()
    var running:bool=last_snapshot.get("active",false) and not last_snapshot.get("paused",true)
    var visual_delta:=delta*float(last_snapshot.get("clockRate",1.))
    if connected_live and not reduced_motion and running:ocean_clock+=visual_delta
    var close_view:bool=zoom_value>=2.999 and not transition_active and camera.projection==Camera3D.PROJECTION_PERSPECTIVE
    if is_instance_valid(cinematic_sea):
        cinematic_sea.update_view(close_view and not reduced_motion,camera_pivot())
    # Public weather selects a purely visual light mix. No extra weather simulation.
    render_weather=weather_value if reduced_motion or not running else move_toward(render_weather,weather_value,delta*.48)
    apply_weather_lighting(render_weather if level>=2 else 0.)
    if is_instance_valid(rain):
        rain.visible=close_view and render_weather>.18 and not reduced_motion and quality_mode>0
        rain.material.set_shader_parameter("strength",render_weather if rain.visible else 0.)
        rain.material.set_shader_parameter("visual_time",ocean_clock)
    var hint: String="MER DÉGRADÉE • VUE CINÉMATIQUE — F1 / F2 / F3" if weather_value>.5 else "VUE CINÉMATIQUE  —  F1 / F2 / F3 POUR REVENIR"
    if not tracking_id.is_empty():hint="SUIVI PROJECTILE PROPRE • Échap / F5 : retour | Espace : pause"
    elif engagement_mode:hint="CAMÉRA ENGAGEMENT PUBLIC • Échap / F6 : retour | Espace : pause"
    elif level==3:hint+=" • F5 : SUIVI | F6 : COMBAT"
    if night_view:hint+=" • ÉCLAIRAGE NOCTURNE (VISUEL)"
    if cinematic_hint.text!=hint:cinematic_hint.text=hint
    if is_instance_valid(sea_material):
        sea_material.set_shader_parameter("ocean_time",ocean_clock)
        sea_material.set_shader_parameter("weather",render_weather)
        sea_material.set_shader_parameter("detail_level",smoothstep(1.65,3.,zoom_value))
    if is_instance_valid(feedback) and feedback.motion_reduced!=reduced_motion:feedback.set_view(level,reduced_motion)
    if is_instance_valid(combat_feedback) and combat_feedback.reduced!=reduced_motion:combat_feedback.set_view(level,reduced_motion)
    if is_instance_valid(ship_damage_fx) and ship_damage_fx.reduced!=reduced_motion:ship_damage_fx.set_view(level,reduced_motion)
    if is_instance_valid(weapon_fx) and weapon_fx.reduced!=reduced_motion:
        weapon_fx.set_view(level,reduced_motion)
        weapon_fx.draw_at(weapon_fx.visual_time if weapon_fx.animate_live else weapon_fx.last_time)
    if is_instance_valid(weapon_fx):
        weapon_fx.sea_clock=ocean_clock
        weapon_fx.sea_weather=render_weather
        weapon_fx.sea_center=cinematic_sea.center if is_instance_valid(cinematic_sea) else Vector2.ZERO
        weapon_fx.advance_visual(visual_delta,running)
    update_projectile_follow()
    update_engagement_camera(delta,running)
    update_model_lods()
    var cues:Dictionary={}
    var launches:Dictionary={}
    if close_view and not reduced_motion and is_instance_valid(weapon_fx):
        for e in weapon_fx.history:
            if e.get("stage")=="launch":
                var a:float=(weapon_fx.visual_time if weapon_fx.animate_live else float(last_snapshot.get("time",0.)))-float(e.get("time",0.))
                if a>=0. and a<.55 and e.get("family")=="canon":cues[str(e.get("unit",""))]=a
                if a>=0. and a<.85 and e.get("family") in ["antinavire","mer_air"]:launches[str(e.get("unit",""))]=a
    var center:Vector2=cinematic_sea.center if is_instance_valid(cinematic_sea) else Vector2.ZERO
    for id in models:
        models[id].advance_visual(delta,reduced_motion,ocean_clock,render_weather,close_view,center,float(cues.get(id,-1.)),float(launches.get(id,-1.)))
    if is_instance_valid(ship_damage_fx):
        ship_damage_fx.advance_visual(visual_delta,running and connected_live and not offline_test)
        ship_damage_fx.align_to_models(models)
    for id in unit_markers:
        var marker: Label = unit_markers[id]
        if level==3:
            marker.hide();continue
        var p: Vector2 = camera.unproject_position(models[id].position)
        marker.visible = not camera.is_position_behind(models[id].position) and level!=3 and chart.inside(p)
        marker.position = p+Vector2(8,-20)
        var u:Dictionary=chart.unit(id)
        var symbol:="▱" if u.get("surface",false) else ("△" if models[id].is_air else "◇")
        marker.text = ((symbol+" "+id) if zoom_value<1.6 else id)
        if id==selected_unit or id in chart.group_ids:marker.text="[ "+marker.text+" ]"
    if level!=3:declutter_markers()

func apply_weather_lighting(w:float)->void:
    var night:=night_view and level>=2
    if absf(w-applied_weather)<.035 and (w!=0. or applied_weather==0.) and night==applied_night:return
    applied_weather=w;applied_night=night
    if is_instance_valid(scene_sun):
        scene_sun.light_color=Color("#ffe5ca").lerp(Color("#b8cbd8"),w)
        scene_sun.light_energy=lerpf(1.18,.60,w)
        scene_sun.shadow_blur=lerpf(.7,1.3,w)
        if night:
            scene_sun.light_color=Color("#86a4cc");scene_sun.light_energy=.24*(1.-w*.24)
    if is_instance_valid(scene_environment):
        scene_environment.ambient_light_color=Color("#a3bbc9").lerp(Color("#aebdc9"),w)
        scene_environment.ambient_light_energy=lerpf(.43,.64,w)
        if night:
            scene_environment.ambient_light_color=Color("#6b88af");scene_environment.ambient_light_energy=.25
        scene_environment.fog_enabled=level==3 and w>.15
        scene_environment.fog_light_color=Color("#253a50") if night else Color("#768e9a")
        scene_environment.fog_density=.018*w if level==3 else 0.
        scene_environment.fog_sky_affect=.55
    if is_instance_valid(scene_sky):
        scene_sky.sky_top_color=Color("#233848").lerp(Color("#4b5964"),w)
        scene_sky.sky_horizon_color=Color("#829da8").lerp(Color("#89939c"),w)
        if night:
            scene_sky.sky_top_color=Color("#071525");scene_sky.sky_horizon_color=Color("#243d54")
    if is_instance_valid(sea_material):sea_material.set_shader_parameter("night",1. if night else 0.)

func _unhandled_key_input(event: InputEvent) -> void:
    if photo_mode:
        if event is InputEventKey and event.pressed and not event.echo:
            if event.keycode in [KEY_ESCAPE,KEY_F9]:leave_photo()
            elif event.keycode==KEY_F12:save_photo()
            elif event.keycode==KEY_L:toggle_night()
        get_viewport().set_input_as_handled();return
    if is_instance_valid(replay) and replay.visible:
        if event is InputEventKey and event.pressed and event.keycode in [KEY_ESCAPE,KEY_R]:replay.close()
        get_viewport().set_input_as_handled();return
    if is_instance_valid(inspect_panel) and inspect_panel.visible:
        if event is InputEventKey and event.pressed and event.keycode==KEY_ESCAPE:close_inspector()
        get_viewport().set_input_as_handled()
        return
    if is_instance_valid(crisis_console) and crisis_console.visible:
        if event is InputEventKey and event.pressed and event.keycode==KEY_ESCAPE:crisis_console.close_current()
        get_viewport().set_input_as_handled()
        return
    if event is InputEventKey and event.pressed and not event.echo:
        if event.keycode==KEY_ESCAPE and auto_orbit:
            stop_auto_orbit();get_viewport().set_input_as_handled();return
        if event.keycode==KEY_F6 or (event.keycode==KEY_ESCAPE and engagement_mode):
            toggle_engagement_camera();get_viewport().set_input_as_handled();return
        if event.keycode==KEY_F5 or (event.keycode==KEY_ESCAPE and not tracking_id.is_empty()):
            toggle_projectile_follow();get_viewport().set_input_as_handled();return
        if (not tracking_id.is_empty() or engagement_mode) and event.keycode not in [KEY_SPACE,KEY_F1,KEY_F2,KEY_F3,KEY_F4,KEY_F9,KEY_R,KEY_L]:
            get_viewport().set_input_as_handled();return
        if event.keycode in [KEY_F9,KEY_R,KEY_L]:
            if event.keycode==KEY_F9:toggle_photo()
            elif event.keycode==KEY_R:toggle_replay()
            else:toggle_night()
            get_viewport().set_input_as_handled();return
        if chart.key(event.keycode,event.ctrl_pressed):
            get_viewport().set_input_as_handled()
            return
        if event.keycode == KEY_SPACE:
            if not pause_button.disabled: toggle_engine_pause()
            get_viewport().set_input_as_handled()
            return
        if event.keycode == KEY_ESCAPE and move_pending:
            move_pending = false
            connection_label.text = "Ordre annulé"
            get_viewport().set_input_as_handled()
            return
    super._unhandled_key_input(event)

func _unhandled_input(event: InputEvent) -> void:
    if event is InputEventMouseButton and event.pressed and auto_orbit:stop_auto_orbit()
    if photo_mode:
        photo_input(event);get_viewport().set_input_as_handled();return
    if is_instance_valid(replay) and replay.visible:
        get_viewport().set_input_as_handled();return
    if is_instance_valid(inspect_panel) and inspect_panel.visible:
        get_viewport().set_input_as_handled()
        return
    if is_instance_valid(crisis_console) and crisis_console.visible:
        get_viewport().set_input_as_handled()
        return
    if not tracking_id.is_empty() or engagement_mode:
        if event is InputEventMouse:get_viewport().set_input_as_handled()
        return
    if chart.handle(event): get_viewport().set_input_as_handled()

func begin_point_order(k: String) -> void:
    if read_only_view():
        if engagement_mode or not tracking_id.is_empty():chart.tell("Quittez la caméra de suivi pour donner un ordre")
        return
    pending_order = k
    move_pending = true
    connection_label.text = "Choisissez un point sur la carte • Échap annule"

func update_unit_orders(focus: Dictionary, active: bool) -> void:
    var orders: Array = focus.get("orders",[]).filter(func(o): return o.id!="move")
    var key := str(orders)
    if orders_key != key:
        orders_key = key
        order_selector.clear()
        for o in orders:
            order_selector.add_item(str(o.label))
            order_selector.set_item_metadata(order_selector.item_count-1,o)
    order_selector.visible = not orders.is_empty()
    order_button.visible = not orders.is_empty()
    order_selector.disabled = not active or crisis_console.visible
    var stocks: Dictionary = focus.get("buoys",{})
    var a := int(stocks.get("active",0))
    var p := int(stocks.get("passive",0))
    stock_label.text = "Bouées actives : %d • passives : %d"%[a,p] if a+p>0 else ""
    var r: Dictionary = focus.get("resources",{})
    var lines: Array[String] = []
    if not stock_label.text.is_empty(): lines.append(stock_label.text)
    if r.get("fuelPercent") != null: lines.append("Carburant : %d %%" % int(r.fuelPercent))
    if r.get("missiles") != null: lines.append("Missiles : %d" % int(r.missiles))
    if r.get("torpedoes") != null: lines.append("Torpilles : %d" % int(r.torpedoes))
    var air:Variant=focus.get("air")
    if air is Dictionary:
        var phase: String=str({"stationed":"stationné","preparing":"préparation","transit":"en vol","escort":"escorte","observe":"reconnaissance","watch":"veille","available":"disponible","patrol":"patrouille","returning":"retour","service":"remise en condition","deploying":"décollage","recovering":"récupération"}.get(air.phase,air.phase))
        if air.get("role")!=null:
            lines.append("AIR COMMAND • "+phase)
            if air.get("baseId")!=null:lines.append("Base : "+str(air.baseId))
            lines.append("Autonomie %d %% • réserve retour %d"%[int(air.fuelPercent),int(air.reserve)])
            if int(air.readyIn)>0:lines.append("Disponible dans %d s"%int(air.readyIn))
            if air.get("reason")!=null:lines.append(str(air.reason))
        for aircraft in air.get("embarked",[]):
            lines.append("%s • %s • %d s"%[aircraft.id,aircraft.state,int(aircraft.readyIn)])
    var wing:Variant=last_snapshot.get("airWing")
    if wing is Dictionary:
        for b in wing.get("sites",[]):
            var belongs: bool = b.get("hostUnit")==focus.get("id")
            for aircraft_entry in b.get("aircraft",[]):
                if aircraft_entry.id==focus.get("id"):belongs=true
            if belongs:
                lines.append("ESCADRILLE • %s • carburant %d • pièces %d"%[b.name,int(b.fuel),int(b.parts)])
                for aircraft_entry in b.get("aircraft",[]):
                    lines.append("%s • %s • fatigue %d %% • état %d %%"%[aircraft_entry.id,aircraft_entry.phase,int(aircraft_entry.fatigue),int(aircraft_entry.condition)])
    var damage: Dictionary=focus.get("damage",{})
    if not damage.is_empty():
        lines.append("Coque %d %% • Propulsion %d %%"%[int(damage.hull),int(damage.propulsion)])
        var systems: String="Capteurs %d %%"%int(damage.sensors)
        if damage.get("defense")!=null:systems+=" • Défense %d %%"%int(damage.defense)
        lines.append(systems)
        if damage.has("fire"):
            lines.append("Feu %d %% • Voie d’eau %d %%"%[int(damage.fire),int(damage.flood)])
            var team:Variant=damage.get("team")
            lines.append("Équipe : "+("libre" if team==null else str({"fire":"incendie","flood":"voie d’eau","repair":"réparation"}.get(team.kind,team.kind)))+" • Kits : "+str(damage.kits))
    var ew:Variant=focus.get("ew")
    if ew is Dictionary:
        lines.append("EW %s • Réserves %d • Expo. %d %%"%["AUTO" if ew.auto else "OFF",int(ew.stock),int(ew.exposure)])
        if int(ew.remaining)>0:lines.append("EW récupération : %d s"%int(ew.remaining))
        if ew.get("protected",false):lines.append("Protection locale active")
        if ew.get("job") is Dictionary:lines.append("EW intervention : %d s"%int(ew.job.remaining))
    if focus.has("activity"):
        var activity := str(focus.activity)
        lines.append("État : "+str({"occupied":"occupé","returning":"retour","unavailable":"indisponible","escort":"escorte","patrol":"patrouille","task":"en mission","moving":"en route","ready":"disponible"}.get(activity,activity)))
    var f:Dictionary=focus.get("formation",{})
    if not f.is_empty():
        lines.append("Escorte • "+str({"ring":"périmètre","screen":"écran","column":"colonne","line":"ligne","echelon":"échelon","custom":"personnalisée"}.get(f.mode,f.mode))+" • "+str({"joining":"ralliement","on_station":"en poste","blocked":"poste inaccessible"}.get(f.state,f.state)))
    var n:Dictionary=focus.get("navigation",{})
    if not n.is_empty():lines.append("Passage %d/%d"%[int(n.index)+1,n.points.size()])
    if focus.has("navNotice"):lines.append(str(focus.navNotice))
    var env:Variant=last_snapshot.get("environment")
    if env is Dictionary:
        lines.append("MÉTÉO • "+str(env.conditions))
        lines.append("Rapports : "+str(env.quality)+" • Prévision : "+str(env.forecast)+" (%d s jeu)"%int(env.remaining))
        lines.append("Portées nominales ; rapports parfois périmés.")
    var joint:Variant=last_snapshot.get("joint")
    if joint is Dictionary:
        lines.append("COORDINATION • "+str(joint.quality))
        if joint.mode=="relief":
            lines.append("RIVAGE • "+str(joint.carrier)+" • "+str(joint.team.label))
            lines.append("Matériel : %d / %d en réserve • Kits : %d"%[int(joint.team.cargo),int(joint.inventory.cargo),int(joint.inventory.kits)])
            lines.append("Site : "+str(joint.assessment if joint.assessment!=null else "non évalué"))
            lines.append("Livraison %d/%d • Évacuation %d/%d"%[int(joint.delivered),int(joint.get("goal",1)),int(joint.evacuated),int(joint.get("goal",1))])
            if joint.get("advanced",false):lines.append("Navette %d/2 • Réserve %d • Défense %d • Soin %d"%[int(joint.boatFuel),int(joint.inventory.fuel),int(joint.inventory.defense),int(joint.inventory.medical)])
            if joint.get("job") is Dictionary:lines.append(str(joint.job.label)+" • %d s"%int(joint.job.remaining))
            if joint.verdict!=null:lines.append("Objectifs de secours atteints" if joint.verdict=="success" else "Mission incomplète")
        elif joint.get("report") is Dictionary:lines.append("Rapport croisé • %d s"%int(joint.report.remaining))
        elif joint.get("lastReport") is Dictionary:lines.append("Rapport : %d piste(s), âge %d s"%[joint.lastReport.tracks.size(),int(joint.lastReport.age)])
    var ac:Variant=last_snapshot.get("airCombat")
    if ac is Dictionary:
        lines.append("AIR SUPERIORITY • "+str(ac.get("verdict") if ac.get("verdict")!=null else str(ac.remaining)+" s"))
        lines.append("Tirs : %d • zone %d / %d"%[int(ac.weaponCount),int(ac.sector.x),int(ac.sector.y)])
        for track in ac.get("tracks",[]):
            lines.append("%s • %s • %d s%s"%[track.id,str({"unknown":"inconnu","hostile":"hostile confirmé","neutral":"neutre"}.get(track.state,track.state)),int(track.freshness)," • autorisé" if track.authorized else ""])
        if not ac.get("events",[]).is_empty():lines.append(str(ac.events.back().label))
    stock_label.text = "\n".join(lines)
    stock_label.visible = not lines.is_empty()
    refresh_order_button()

func refresh_order_button() -> void:
    order_button.disabled = true
    if order_selector.selected<0 or order_selector.disabled: return
    var o: Dictionary = order_selector.get_item_metadata(order_selector.selected)
    order_button.disabled = not o.get("ok",false)
    order_button.tooltip_text = str(o.get("why","") if o.get("why")!=null else "")

func execute_selected_order() -> void:
    if order_selector.selected<0 or order_button.disabled: return
    var o: Dictionary = order_selector.get_item_metadata(order_selector.selected)
    if o.get("point",false): begin_point_order(o.id)
    elif str(o.id).begins_with("aircombat:") or str(o.id).begins_with("joint:") or str(o.id).begins_with("airbase:") or str(o.id).begins_with("wing:"):
        var payload={"action":"unit_order","option":o.id,"unit":selected_unit,"run":last_snapshot.get("runId")}
        if o.get("confirmation",false):
            payload["confirm"]=true
            contact_payload=payload
            contact_confirm.title=str(o.label)+" ?"
            contact_confirm.dialog_text="Confirmer l’ordre. Le résultat dépend de la situation."
            send_intent({"action":"chart_menu","run":last_snapshot.get("runId"),"enabled":true})
            contact_confirm.popup_centered(Vector2i(520,180))
        else:send_intent(payload)
    else: send_intent({"action":"unit_order","option":o.id,"unit":selected_unit})

func update_detail() -> void:
    super.update_detail()
    if not is_instance_valid(datum_mesh): return
    warning_label.text="Les décisions disponibles figurent dans les dossiers de crise."
    identify_button.hide()
    watch_button.hide()
    engage_button.hide()
    var raw: Dictionary={}
    for t in last_snapshot.get("tracks",[]):
        if t.id==selected_track:raw=t;break
    update_contact_spectrum(raw)
    if raw.get("kind")=="a":
        detail_info.text="Piste aérienne • "+str(raw.get("knownType",""))+"\n"+str(raw.get("classification",""))
        warning_label.text="Estimation du moteur. Autorisation et défense via le dossier de crise."
    elif raw.get("kind")=="h" and raw.has("health"):
        detail_info.text += "\n"+str(raw.get("name",""))+" • État : "+str(raw.health)+" %"
    var track: Dictionary = {}
    for t in last_snapshot.get("tracks",[]):
        if t.id == selected_track and t.get("asw") is Dictionary:
            track = t.asw
            break
    if track.is_empty():
        datum_mesh.hide()
        datum_mesh.mesh = null
        datum_key = ""
        return
    detail_info.text += "\nLocalisation : %.1f %% — %s"%[float(track.confidence),"CIBLABLE" if track.targetable else "NON CIBLABLE"]
    detail_info.text += "\nHostilité : "+("confirmée" if track.affiliation=="hostile" else "non confirmée")
    var age:Variant=track.get("lastObservationAt")
    if age!=null:detail_info.text+="\nDernier indice : %d s"%maxi(0,int(float(last_snapshot.get("time",0))-float(age)))
    if track.has("observationCount"):detail_info.text+=" • %d mesures / %d sources"%[int(track.observationCount),int(track.get("sourceCount",0))]
    var bands:Array=track.get("bands",[])
    if bands.size()==2:detail_info.text+="\nMasse estimée : haut %.0f %% / bas %.0f %% / hors zone %.0f %%"%[float(bands[0])*100,float(bands[1])*100,float(track.get("outsideMass",0))*100]
    warning_label.text = "Localisation ≠ autorisation. Ouvrir le dossier pour les ordres validés."
    var grid: Dictionary = track.grid
    if grid.get("partial",false): detail_info.text += "\nRégion partielle (masse hors fenêtre)."
    var key := str(grid)
    if key != datum_key:
        datum_key = key
        var st := SurfaceTool.new()
        st.begin(Mesh.PRIMITIVE_TRIANGLES)
        var g := float(grid.g)
        var n := int(grid.n)
        var cells: Array = grid.region
        var peak := 0.0
        for c in cells: peak=maxf(peak,float(c.mass))
        for c in cells:
            var i := int(c.index)
            var x := float(grid.x0)+float(i%n)*g
            var z := float(grid.y0)+floorf(float(i)/n)*g
            var alpha := .08+.42*sqrt(float(c.mass)/maxf(peak,.0000001))
            for v in [Vector3(x,.66,z),Vector3(x+g,.66,z),Vector3(x+g,.66,z+g),Vector3(x,.66,z),Vector3(x+g,.66,z+g),Vector3(x,.66,z+g)]:
                st.set_color(Color(0.94,.69,.24,alpha))
                st.add_vertex(v)
        datum_mesh.mesh = st.commit() if not cells.is_empty() else null
        var m := mat(Color.WHITE,true)
        m.vertex_color_use_as_albedo = true
        m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
        m.cull_mode = BaseMaterial3D.CULL_DISABLED
        datum_mesh.material_override = m
    datum_mesh.visible = level<3 and datum_mesh.mesh!=null

func update_defense(data: Dictionary) -> void:
    var lines: Array[String]=[]
    for d in data.get("defense",[]):
        var auth: String={"not_requested":"À AUTORISER","pending":"EN ATTENTE","authorized":"AUTORISÉE"}.get(d.authorization,"—")
        if d.authorization=="pending":auth+=" (%s s)"%d.remaining
        lines.append("DÉFENSE • "+auth+"\n%d pistes • %s"%[d.detected,"tri strict" if d.strict else "tri standard"])
    var events: Array=data.get("defenseEvents",[])
    if not events.is_empty():
        var e: Dictionary=events.back()
        lines.append("%s • %s"%[e.unit,"Interception" if e.result=="intercepted" else "Tentative non concluante"])
    defense_label.text="\n".join(lines)
    defense_label.visible=not lines.is_empty() and data.get("active",false)

func refresh_contact_spectrum()->void:
    if not is_instance_valid(contact_spectrum):return
    contact_spectrum_button.disabled=true
    if contact_spectrum.selected<0 or contact_spectrum.disabled:return
    var o:Dictionary=contact_spectrum.get_item_metadata(contact_spectrum.selected)
    contact_spectrum_button.disabled=not o.get("ok",false)
    contact_spectrum_button.tooltip_text=str(o.get("why","")) if o.get("why")!=null else ""

func update_contact_spectrum(raw:Dictionary)->void:
    if not is_instance_valid(contact_spectrum):return
    var options:Array=raw.get("spectrumActions",[])
    var key:=str(options)
    if key!=contact_key:
        contact_key=key;contact_spectrum.clear()
        for opt in options:
            contact_spectrum.add_item(str(opt.label));contact_spectrum.set_item_metadata(contact_spectrum.item_count-1,opt)
    contact_spectrum.visible=not options.is_empty()
    contact_spectrum_button.visible=not options.is_empty()
    contact_spectrum.disabled=not last_snapshot.get("active",false) or crisis_console.visible or read_only_view()
    refresh_contact_spectrum()

func request_contact_spectrum()->void:
    if contact_spectrum_button.disabled or contact_spectrum.selected<0:return
    var o:Dictionary=contact_spectrum.get_item_metadata(contact_spectrum.selected)
    contact_confirm.title="Autoriser un effet temporaire ?"
    contact_confirm.dialog_text="Vérifier l’hostilité et le mandat. Le résultat n’est pas garanti."
    contact_payload={"action":"spectrum_contact","run":last_snapshot.get("runId"),"track":selected_track,"option":o.id,"confirm":true}
    send_intent({"action":"chart_menu","run":last_snapshot.get("runId"),"enabled":true})
    contact_confirm.popup_centered(Vector2i(520,180))

func refresh_spectrum_command()->void:
    if not is_instance_valid(spectrum_selector):return
    spectrum_command.disabled=true
    spectrum_command.tooltip_text=""
    if spectrum_selector.selected<0 or spectrum_selector.disabled:return
    var o:Dictionary=spectrum_selector.get_item_metadata(spectrum_selector.selected)
    spectrum_command.disabled=not o.get("ok",false)
    spectrum_command.tooltip_text=str(o.get("why","")) if o.get("why")!=null else ""

func execute_spectrum_command()->void:
    if spectrum_command.disabled or spectrum_selector.selected<0:return
    var o:Dictionary=spectrum_selector.get_item_metadata(spectrum_selector.selected)
    send_intent({"action":"spectrum_cyber","run":last_snapshot.get("runId"),"service":o.service,"option":o.id})

func update_spectrum(data:Dictionary)->void:
    if not is_instance_valid(spectrum_label):return
    var sp:Dictionary=data.get("spectrum",{})
    var lines:Array[String]=[]
    var options:Array=[]
    if not sp.is_empty():
        lines.append("Liaison %d %% • %s"%[int(sp.get("link",100)),"perturbation" if sp.get("interference",false) else "spectre nominal"])
        for service in sp.get("services",[]):
            var status:String={"nominal":"nominal","degraded":"dégradé","fallback":"secours","isolated":"confiné"}.get(service.status,"—")
            lines.append(str(service.name)+" : "+status)
            if service.get("task") is Dictionary:lines.append("Intervention : %d s"%int(service.task.remaining))
            if service.status!="nominal":
                for action in service.actions:
                    var opt:Dictionary=action.duplicate()
                    opt.service=service.id
                    opt.label=str(service.name)+" • "+str(action.label)
                    options.append(opt)
        var events:Array=sp.get("events",[])
        if not events.is_empty():lines.append(str(events.back().label))
    spectrum_label.text="\n".join(lines)
    var key:=str(options)
    if key!=spectrum_key:
        spectrum_key=key
        spectrum_selector.clear()
        for opt in options:
            spectrum_selector.add_item(str(opt.label))
            spectrum_selector.set_item_metadata(spectrum_selector.item_count-1,opt)
    spectrum_selector.visible=not options.is_empty()
    spectrum_command.visible=not options.is_empty()
    spectrum_selector.disabled=not data.get("active",false) or crisis_console.visible or read_only_view()
    refresh_spectrum_command()

func build_fleet_console(parent:VBoxContainer) -> void:
    fleet_panel=PanelContainer.new()
    var style:StyleBoxFlat=hud.theme.get_stylebox("panel","PanelContainer").duplicate()
    for side in [SIDE_LEFT,SIDE_TOP,SIDE_RIGHT,SIDE_BOTTOM]:style.set_content_margin(side,8)
    fleet_panel.add_theme_stylebox_override("panel",style)
    parent.add_child(fleet_panel)
    parent.move_child(fleet_panel,4)
    fleet_stack=vertical(fleet_panel)
    fleet_stack.add_theme_constant_override("separation",6)
    fleet_stack.add_child(label("FLOTTE",MINT,19))
    fleet_summary=label("",GREY,16)
    fleet_summary.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
    fleet_stack.add_child(fleet_summary)
    var bar:=horizontal(fleet_stack)
    var follow_button:=button("Centrer",func():change_pivot(true,Vector3.ZERO,chart.group_ids.size()>1))
    follow_button.add_theme_font_size_override("font_size",16)
    bar.add_child(follow_button)
    var inspect_button:=button("Inspection 3D",open_inspector)
    inspect_button.add_theme_font_size_override("font_size",16)
    bar.add_child(inspect_button)
    var rows_scroll:=ScrollContainer.new()
    rows_scroll.custom_minimum_size.y=206
    rows_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
    fleet_stack.add_child(rows_scroll)
    fleet_rows=vertical(rows_scroll)
    fleet_rows.add_theme_constant_override("separation",3)
    fleet_rows.size_flags_horizontal=Control.SIZE_EXPAND_FILL

func refresh_fleet() -> void:
    if not is_instance_valid(fleet_summary):return
    var ids:Array=chart.active_ids()
    var slots:Array[String]=[]
    for k in chart.saved_groups.keys():
        slots.append(str(k)+":"+str(chart.saved_groups[k].size()))
    fleet_summary.text="%d sélectionné(s) • %d mémorisé(s)"%[ids.size(),slots.size()]+("\n"+ "  ".join(slots) if not slots.is_empty() else "")+"\nCtrl + 1–9 : enregistrer • 1–9 : rappeler"
    var rows:Array=[]
    for id in ids:
        var u:Dictionary=chart.unit(id)
        if u.is_empty():continue
        rows.append([id,u.get("activity",""),u.get("damage",{}).get("hull",null),u.get("resources",{}).get("fuelPercent",null),u.get("groupEligible",false)])
    var sig:=str(rows)
    if sig==fleet_signature:return
    fleet_signature=sig
    for child in fleet_rows.get_children():
        fleet_rows.remove_child(child)
        child.queue_free()
    for r in rows:
        var state:String={"ready":"prêt","moving":"en route","escort":"escorte","patrol":"patrouille","occupied":"occupé","returning":"retour","task":"mission","unavailable":"indisponible"}.get(r[1],r[1])
        var b:=button(str(r[0])+" • "+state,func():chart.select_ship(str(r[0]),true))
        b.add_theme_font_size_override("font_size",16)
        b.alignment=HORIZONTAL_ALIGNMENT_LEFT
        fleet_rows.add_child(b)
        var details:=label("Coque %s • Carburant %s"%[("—" if r[2]==null else str(r[2])+"%"),("—" if r[3]==null else str(r[3])+"%")],CYAN if r[4] else AMBER,16)
        fleet_rows.add_child(details)

func build_inspector() -> void:
    inspect_panel=Control.new()
    hud.add_child(inspect_panel)
    inspect_panel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    inspect_panel.mouse_filter=Control.MOUSE_FILTER_STOP
    var shade:=ColorRect.new()
    shade.color=Color(0.01,.035,.05,.80)
    shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    shade.mouse_filter=Control.MOUSE_FILTER_IGNORE
    inspect_panel.add_child(shade)
    var body:=attach_panel(inspect_panel,Vector4(.5,.5,.5,.5),Vector4(-500,-375,500,375))
    var stack:=vertical(body)
    var heading:=horizontal(stack)
    inspect_title=label("INSPECTION",MINT,24)
    heading.add_child(inspect_title)
    spacer(heading)
    heading.add_child(button("Fermer    Échap",close_inspector))
    inspect_viewport=SubViewport.new()
    inspect_viewport.size=Vector2i(956,480)
    inspect_viewport.own_world_3d=true
    inspect_viewport.msaa_3d=Viewport.MSAA_4X
    inspect_viewport.render_target_update_mode=SubViewport.UPDATE_DISABLED
    inspect_panel.add_child(inspect_viewport)
    var tex:=TextureRect.new()
    tex.texture=inspect_viewport.get_texture()
    tex.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
    tex.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
    tex.custom_minimum_size=Vector2(956,480)
    tex.size_flags_vertical=Control.SIZE_EXPAND_FILL
    stack.add_child(tex)
    tex.gui_input.connect(inspect_input)
    var env:=WorldEnvironment.new()
    env.environment=Environment.new()
    env.environment.background_mode=Environment.BG_COLOR
    env.environment.background_color=Color("#0c202a")
    env.environment.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
    env.environment.ambient_light_color=Color("#bacbda")
    env.environment.ambient_light_energy=.46
    inspect_viewport.add_child(env)
    var light:=DirectionalLight3D.new()
    light.rotation_degrees=Vector3(-50,-32,0)
    light.light_energy=1.35
    light.light_color=Color("#ffe9cf")
    light.shadow_enabled=true
    var rim:=DirectionalLight3D.new()
    rim.rotation_degrees=Vector3(-23,145,0)
    rim.light_color=Color("#87c8ef")
    rim.light_energy=.45
    inspect_viewport.add_child(rim)
    inspect_viewport.add_child(light)
    inspect_pivot=Node3D.new()
    inspect_viewport.add_child(inspect_pivot)
    inspect_grid=MeshInstance3D.new()
    inspect_viewport.add_child(inspect_grid)
    inspect_camera=Camera3D.new()
    inspect_camera.fov=34
    inspect_viewport.add_child(inspect_camera)
    inspect_camera.current=true
    inspect_stats=label("",CYAN,18)
    inspect_stats.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
    stack.add_child(inspect_stats)
    inspect_heading=label("",GREY,16)
    stack.add_child(inspect_heading)
    inspect_panel.hide()

func open_inspector() -> void:
    if not is_instance_valid(inspect_panel) or crisis_console.visible or not models.has(selected_unit):return
    var u:Dictionary=chart.unit(selected_unit)
    var model=models[selected_unit]
    if u.is_empty() or not model.initialized:
        chart.tell("Modèle 3D indisponible")
        return
    chart.interrupt()
    inspect_id=selected_unit
    inspect_run=int(last_snapshot.get("runId",-1))
    for c in inspect_pivot.get_children():
        inspect_pivot.remove_child(c)
        c.queue_free()
    var source:Node3D=model.levels[2]
    var copy:Node3D=source.duplicate(0)
    copy.show()
    inspect_pivot.add_child(copy)
    build_inspection_grid(float(model.length_on_map))
    inspect_zoom=1.0
    inspect_yaw=2.20
    inspect_elevation=.38
    inspect_viewport.render_target_update_mode=SubViewport.UPDATE_WHEN_VISIBLE
    inspect_panel.show()
    inspect_pose()
    refresh_inspector()

func close_inspector() -> void:
    if not is_instance_valid(inspect_panel):return
    inspect_panel.hide()
    inspect_viewport.render_target_update_mode=SubViewport.UPDATE_DISABLED
    inspect_id=""

func inspect_pose() -> void:
    if not models.has(inspect_id):return
    var radius:float=maxf(1.,models[inspect_id].length_on_map)*1.25*inspect_zoom
    inspect_camera.position=Vector3(sin(inspect_yaw)*cos(inspect_elevation),sin(inspect_elevation),cos(inspect_yaw)*cos(inspect_elevation))*radius
    inspect_camera.look_at(Vector3(0,.08,0),Vector3.UP)
    inspect_heading.text="Azimut %03d° • Zoom %.1f× • Glisser : orbite • Molette : zoom"%[posmod(roundi(rad_to_deg(inspect_yaw)),360),1./inspect_zoom]

func inspect_input(e:InputEvent) -> void:
    if e is InputEventMouseMotion and (e.button_mask&MOUSE_BUTTON_MASK_LEFT or e.button_mask&MOUSE_BUTTON_MASK_RIGHT):
        inspect_yaw=wrapf(inspect_yaw-e.relative.x*.008,-PI,PI)
        inspect_elevation=clampf(inspect_elevation+e.relative.y*.006,.14,1.42)
        inspect_pose()
    elif e is InputEventMouseButton and e.pressed and e.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN]:
        inspect_zoom=clampf(inspect_zoom*(.9 if e.button_index==MOUSE_BUTTON_WHEEL_UP else 1.11),.76,2.)
        inspect_pose()

func refresh_inspector() -> void:
    if not is_instance_valid(inspect_panel) or not inspect_panel.visible:return
    var u:Dictionary=chart.unit(inspect_id)
    if u.is_empty() or crisis_console.visible or inspect_run!=int(last_snapshot.get("runId",-1)):
        close_inspector()
        return
    inspect_title.text=inspect_id+" / "+str(last_snapshot.get("country",""))
    var d:Dictionary=u.get("damage",{})
    var r:Dictionary=u.get("resources",{})
    var lines:Array[String]=["Classe : "+unit_class(u),"État : "+str({"ready":"prêt","escort":"escorte","moving":"en route","patrol":"patrouille","occupied":"occupé","returning":"retour","task":"mission","unavailable":"indisponible"}.get(u.get("activity",""),u.get("activity","—")))]
    for pair in [["hull","Coque"],["propulsion","Propulsion"],["sensors","Capteurs"],["defense","Défense"]]:
        if d.get(pair[0])!=null:lines.append(pair[1]+" "+str(d[pair[0]])+" %")
    if r.get("fuelPercent")!=null:lines.append("Carburant "+str(r.fuelPercent)+" %")
    inspect_stats.text="  •  ".join(lines)

func declutter_markers() -> void:
    if not is_instance_valid(chart):return
    var candidates:Array=[]
    if unit_markers.has(selected_unit):candidates.append(unit_markers[selected_unit])
    if overlays.has(selected_track):candidates.append(overlays[selected_track])
    for id in chart.group_ids:
        if unit_markers.has(id) and unit_markers[id] not in candidates:candidates.append(unit_markers[id])
    for m in unit_markers.values()+overlays.values():
        if m not in candidates:candidates.append(m)
    var occupied:Array[Rect2]=[]
    for m in candidates:
        if not is_instance_valid(m) or not m.visible:continue
        var rect:Rect2=m.get_global_rect().grow(4)
        if not chart.inside(rect.position) or not chart.inside(rect.end) or occupied.any(func(r):return r.intersects(rect)):
            m.hide()
        else:occupied.append(rect)

func unit_class(u:Dictionary) -> String:
    var profile:=NavalVisual.profile_for(u,true)
    return str({"fremm":"FREMM","floreal":"Floréal","ddg":"Arleigh Burke","lcs":"LCS Freedom","atl2":"Atlantique 2","p8":"P-8A","guet":"E-2C","e2d":"E-2D","helo":"Hélicoptère"}.get(profile,u.get("knownType",u.get("type","—"))))

func build_inspection_grid(length:float) -> void:
    var mesh:=ImmediateMesh.new()
    var material:=mat(Color(0.39,.72,.69,.65),true)
    material.no_depth_test=false
    mesh.surface_begin(Mesh.PRIMITIVE_LINES,material)
    var radius:=length*.62
    for i in 96:
        var a:=TAU*i/96.
        var b:=TAU*(i+1)/96.
        mesh.surface_add_vertex(Vector3(sin(a)*radius,-.08,cos(a)*radius))
        mesh.surface_add_vertex(Vector3(sin(b)*radius,-.08,cos(b)*radius))
    for i in 24:
        var a:=TAU*i/24.
        var inner:=radius-(length*.035 if i%6==0 else length*.015)
        mesh.surface_add_vertex(Vector3(sin(a)*inner,-.08,cos(a)*inner))
        mesh.surface_add_vertex(Vector3(sin(a)*radius,-.08,cos(a)*radius))
    mesh.surface_end()
    inspect_grid.mesh=mesh

func prepare_shutdown() -> void:
    if shutting_down:return
    shutting_down=true
    if is_instance_valid(poll_timer):poll_timer.stop()
    for c in get_children():
        if c is HTTPRequest:c.cancel_request()
    if is_instance_valid(inspect_viewport):inspect_viewport.render_target_update_mode=SubViewport.UPDATE_DISABLED
    if is_instance_valid(feedback):feedback.shutdown_audio()
    if is_instance_valid(combat_feedback):combat_feedback.shutdown_audio()

func _notification(what: int) -> void:
    if what==NOTIFICATION_WM_CLOSE_REQUEST and not offline_test and not shutting_down:
        close_after_audio()

func close_after_audio() -> void:
    prepare_shutdown()
    # Allow the audio server to release stopped playback before destroying the tree.
    await get_tree().create_timer(.20,true).timeout
    get_tree().quit()

func _exit_tree() -> void:
    prepare_shutdown()
