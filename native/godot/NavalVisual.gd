extends Node3D
## Presentation-only; root position is always authoritative public position.
## Child interpolates between the last two known positions — no extrapolation.
const PROFILES = {"fremm":3.0,"floreal":2.5,"ddg":3.2,"lcs":2.6,"humanitarian":3.0}
const AIR_PROFILES = {"atl2":1.8,"p8":2.0,"guet":1.4,"e2d":1.4,"helo":1.0}
var is_air := false
const PaintedMetal = preload("res://PaintedMetal.gd")
var textured_surfaces := 0
var wake_clock := 0.0
static var scene_cache: Dictionary = {}
var profile := ""
var lod := -1
var levels: Array[Node3D] = []
var display: Node3D
var wake: MeshInstance3D
var wake_material: ShaderMaterial
var contact_patch:MeshInstance3D
var contact_material:ShaderMaterial
var sample_start := Vector3.ZERO
var sample_elapsed := 0.5
var sample_duration := 0.5
var last_motion := 0.0
var length_on_map := 0.0
var initialized := false
var reduced := false
const SEA=preload("res://CinematicSea.gd")
const FINISH=preload("res://shaders/ship_finish.gdshader")
const FINISH_TEX=preload("res://assets/materials/paint_albedo.png")
var finish_materials:Array[ShaderMaterial]=[]
var radar:Node3D
var launcher:Node3D
var turret:Node3D
var turret_flash:MeshInstance3D
var damage_stage:=0
var turret_home:=Vector3.ZERO
var hull_condition:=0.0
var subsystem_condition:=Vector3.ZERO
var material_quality:=1.0
var fire_condition:=0.0
var sensors_available:=true
var close_pose:=false
var last_sea_geometry:=false

static func profile_for(u: Dictionary, owned: bool) -> String:
    if not owned:
        return "humanitarian" if u.get("kind")=="h" and u.get("knownType")=="navire_humanitaire" else ""
    var id := str(u.get("id",""))
    var known := str(u.get("knownType",""))
    if known=="fregate":
        if id.begins_with("FREMM-"): return "fremm"
        if id.begins_with("DDG-"): return "ddg"
    if known=="navire_surface":
        if id.begins_with("FS-"): return "floreal"
        if id.begins_with("LCS-"): return "lcs"
    if known=="avion":
        if id.begins_with("ATL2-"): return "atl2"
        if id.begins_with("P8-"): return "p8"
        if id.begins_with("GUET-"): return "guet"
        if id.begins_with("E2D-"): return "e2d"
    if known=="helicoptere" and u.get("type")=="helo": return "helo"
    return ""

func setup(kind: String, p: Vector3) -> void:
    profile = kind
    position = p
    is_air=AIR_PROFILES.has(kind)
    if not PROFILES.has(kind) and not is_air: return
    length_on_map = AIR_PROFILES[kind] if is_air else PROFILES[kind]
    display = Node3D.new()
    add_child(display)
    for i in range(3):
        var path := "res://assets/ships/%s_%d.glb"%[kind,i]
        if not scene_cache.has(path): scene_cache[path] = load(path)
        var packed: PackedScene = scene_cache[path]
        var instance: Node3D = packed.instantiate()
        instance.scale = Vector3.ONE*length_on_map
        if is_air:instance.position.y=.35 # schematic separation, NOT actual altitude
        if i>0:textured_surfaces+=PaintedMetal.apply(instance)
        if i==2 and not is_air:
            apply_finish(instance)
            radar=instance.find_child("VisualRadar",true,false) as Node3D
            turret=instance.find_child("VisualTurret",true,false) as Node3D
            if is_instance_valid(turret):
                turret_home=turret.position
                # Original decorative flash for the published close-defense
                # cannon cue; does not encode a real mount or firing cadence.
                turret_flash=MeshInstance3D.new()
                var flash_mesh:=SphereMesh.new();flash_mesh.radius=1.;flash_mesh.height=2.;flash_mesh.radial_segments=8;flash_mesh.rings=4
                turret_flash.mesh=flash_mesh
                var flash_mat:=ShaderMaterial.new();flash_mat.shader=preload("res://shaders/defense_flash.gdshader")
                turret_flash.material_override=flash_mat
                turret_flash.position=Vector3(0.,.024,-.078);turret_flash.scale=Vector3(.010,.010,.030)
                turret_flash.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
                turret.add_child(turret_flash);turret_flash.hide()
            # Original illustrative panel, only animated on a published missile launch.
            if kind in ["ddg","fremm"] and is_instance_valid(turret):
                launcher=Node3D.new()
                launcher.position=turret_home+Vector3(0.,.010,.084)
                var panel:=MeshInstance3D.new();var plate:=BoxMesh.new()
                plate.size=Vector3(.058,.006,.043);panel.mesh=plate
                panel.position.z=.021
                var mat:=StandardMaterial3D.new();mat.albedo_color=Color("#52666a");mat.metallic=.55;mat.roughness=.60
                panel.material_override=mat;launcher.add_child(panel);instance.add_child(launcher)
        if i<2: disable_shadow(instance)
        display.add_child(instance)
        instance.hide()
        levels.append(instance)
    wake = MeshInstance3D.new()
    var plane := PlaneMesh.new()
    plane.size = Vector2(length_on_map*1.65,length_on_map*3.4)
    plane.subdivide_width=6;plane.subdivide_depth=30
    wake.mesh = plane
    wake.position = Vector3(0,.012,length_on_map*(.5+1.7))
    wake.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    wake_material = ShaderMaterial.new()
    wake_material.shader = preload("res://shaders/wake.gdshader")
    wake.material_override = wake_material
    display.add_child(wake)
    wake.hide()
    if not is_air:
        contact_patch=MeshInstance3D.new()
        var patch_plane:=PlaneMesh.new();patch_plane.size=Vector2(length_on_map*.27,length_on_map*1.13)
        patch_plane.subdivide_width=6;patch_plane.subdivide_depth=24
        contact_patch.mesh=patch_plane;contact_patch.position.y=.018
        contact_patch.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        contact_material=ShaderMaterial.new();contact_material.shader=preload("res://shaders/ship_contact.gdshader")
        contact_material.set_shader_parameter("sea_noise",preload("res://assets/materials/sea_noise.png"))
        contact_patch.material_override=contact_material
        display.add_child(contact_patch);contact_patch.hide()
    initialized = true
    set_lod(0)

func apply_finish(node:Node)->void:
    if node is MeshInstance3D and node.mesh!=null:
        for i in node.mesh.get_surface_count():
            var orig:Material=node.mesh.surface_get_material(i)
            if not orig is StandardMaterial3D:continue
            var kind:int=["hull","super","deck","waterline","glass","metal","panel","edge"].find(orig.resource_name.to_lower())
            if kind<0:continue
            var m:=ShaderMaterial.new();m.shader=FINISH
            m.set_shader_parameter("base_tint",orig.albedo_color)
            m.set_shader_parameter("surface_kind",kind)
            m.set_shader_parameter("metalness",orig.metallic)
            m.set_shader_parameter("surface_roughness",orig.roughness)
            m.set_shader_parameter("finish_tex",FINISH_TEX)
            m.set_shader_parameter("rough_tex",preload("res://assets/materials/paint_roughness.png"))
            m.set_shader_parameter("normal_tex",preload("res://assets/materials/paint_normal.png"))
            node.set_surface_override_material(i,m)
            finish_materials.append(m)
    for child in node.get_children():apply_finish(child)

func sync_public(u:Dictionary,owned:bool)->void:
    # Only own reported damage. Shared asset materials never receive per-unit mutation.
    var d:Dictionary=u.get("damage",{}) if owned else {}
    var h:=clampf(1.-float(d.get("hull",100.))/100.,0.,1.)
    var f:=clampf(float(d.get("fire",0.))/100.,0.,1.)
    sensors_available=float(d.get("sensors",100.))>0.
    var zones:=Vector3(clampf(1.-float(d.get("propulsion",100.))/100.,0.,1.),clampf(1.-float(d.get("sensors",100.))/100.,0.,1.),clampf(float(d.get("flood",0.))/100.,0.,1.))
    if is_equal_approx(h,hull_condition) and is_equal_approx(f,fire_condition) and subsystem_condition.is_equal_approx(zones):return
    subsystem_condition=zones
    hull_condition=h;fire_condition=f
    damage_stage=0 if h<.12 else (1 if h<.38 else (2 if h<.7 else 3))
    for m in finish_materials:
        m.set_shader_parameter("damage_amount",h)
        m.set_shader_parameter("damage_stage",float(damage_stage))
        m.set_shader_parameter("burn_amount",f)
        m.set_shader_parameter("propulsion_damage",zones.x)
        m.set_shader_parameter("sensor_damage",zones.y)
        m.set_shader_parameter("flood_damage",zones.z)

func set_material_quality(q:float)->void:
    if is_equal_approx(q,material_quality):return
    material_quality=q
    for m in finish_materials:m.set_shader_parameter("high_detail",q)

func reset_close_pose()->void:
    if not close_pose:return
    var hero:=levels[2]
    hero.position.y=0.
    hero.rotation=Vector3.ZERO
    if is_instance_valid(radar):radar.rotation.y=0.
    if is_instance_valid(turret):
        turret.rotation.y=0.
        turret.position=turret_home
    if is_instance_valid(turret_flash):turret_flash.hide()
    if is_instance_valid(launcher):launcher.rotation.x=0.
    close_pose=false

func disable_shadow(node:Node)->void:
    if node is GeometryInstance3D:node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    for child in node.get_children():disable_shadow(child)

func set_lod(next: int) -> void:
    if not initialized: return
    next = clampi(next,0,2)
    if next==lod: return
    lod = next
    for i in range(levels.size()): levels[i].visible = i==lod
    if is_instance_valid(wake): wake.visible = not is_air and lod>0 and last_motion>0.0 and not reduced
    if lod!=2:reset_close_pose()

func set_sample(p: Vector3, running: bool, reduce_motion: bool) -> void:
    if not initialized:
        position = p
        return
    reduced = reduce_motion
    var prev := position
    var traveled := p-prev
    var old_visual := display.global_position
    position = p
    if running and not reduced and traveled.length_squared()>0.00000001:
        # Keep the display behind actual knowledge, never ahead of it.
        sample_start = old_visual-p
        sample_duration = 0.5
        sample_elapsed = 0.0
        display.position = sample_start
        display.rotation.y = atan2(-traveled.x,-traveled.z)
        last_motion = clampf(traveled.length()/.12,.12,1.0)
    else:
        sample_elapsed = sample_duration
        display.position = Vector3.ZERO
        last_motion = 0.0
    update_wake()

func freeze() -> void:
    if not initialized: return
    sample_elapsed = sample_duration
    display.position = Vector3.ZERO
    last_motion = 0.0
    update_wake()

func update_wake() -> void:
    if not initialized: return
    wake.visible = not is_air and lod>0 and last_motion>0.0 and not reduced
    wake_material.set_shader_parameter("strength",last_motion if wake.visible else 0.0)

func advance_visual(delta: float, reduce_motion: bool, sea_clock:=0.0, weather:=0.0, close_view:=false, sea_center:=Vector2.ZERO, turret_age:=-1.0, launcher_age:=-1.0) -> void:
    if not initialized: return
    if reduce_motion and not reduced:
        reduced = true
        freeze()
    elif not reduce_motion: reduced = false
    if wake.visible and not reduce_motion:
        wake_clock += delta
        wake_material.set_shader_parameter("visual_time",wake_clock)
    sample_elapsed = minf(sample_duration,sample_elapsed+delta)
    display.position = sample_start.lerp(Vector3.ZERO,sample_elapsed/sample_duration) if sample_elapsed<sample_duration else Vector3.ZERO
    if wake.visible or close_view!=last_sea_geometry:
        wake_material.set_shader_parameter("sea_geometry",1. if close_view and not reduce_motion else 0.)
        wake_material.set_shader_parameter("sea_center",sea_center)
        wake_material.set_shader_parameter("ocean_time",sea_clock)
        wake_material.set_shader_parameter("weather",weather)
        last_sea_geometry=close_view
    if is_instance_valid(contact_patch):
        contact_patch.visible=lod==2 and close_view
        if contact_patch.visible:
            contact_material.set_shader_parameter("sea_geometry",1. if not reduce_motion else 0.)
            contact_material.set_shader_parameter("sea_center",sea_center)
            contact_material.set_shader_parameter("ocean_time",sea_clock if not reduce_motion else 0.)
            contact_material.set_shader_parameter("weather",weather)
            contact_material.set_shader_parameter("motion",last_motion if not reduce_motion else 0.)
            contact_material.set_shader_parameter("ship_length",length_on_map)
    if is_air or lod!=2 or not close_view or reduce_motion:
        reset_close_pose()
        return
    close_pose=true
    var p:=Vector2(display.global_position.x,display.global_position.z)
    var w:float=SEA.weight(p,sea_center)
    var h:float=SEA.height(p,sea_clock,weather)*w
    var right:=Vector2(cos(display.rotation.y),-sin(display.rotation.y))
    var bow:=Vector2(-sin(display.rotation.y),-cos(display.rotation.y))
    var dx:float=(SEA.height(p+right*.36,sea_clock,weather)-SEA.height(p-right*.36,sea_clock,weather))/.72*w
    var dz:float=(SEA.height(p+bow*.80,sea_clock,weather)-SEA.height(p-bow*.80,sea_clock,weather))/1.6*w
    levels[2].position.y=h*.86
    levels[2].rotation=Vector3(clampf(-dz*.85,-.045,.045),0.,clampf(dx*.85,-.065,.065))
    if is_instance_valid(radar) and sensors_available:radar.rotation.y=fposmod(sea_clock*.91,TAU)
    if is_instance_valid(turret):
        # Recoil is a visual response to a public launch; no target or aim data.
        var recoil:=0.
        if turret_age>=0. and turret_age<.55:
            recoil=smoothstep(0.,.075,turret_age)*(1.-smoothstep(.075,.55,turret_age))*.017
            # A brief visual pulse, not a simulated number of fired rounds.
            var pulse:=sin(turret_age*TAU*3.)
            recoil*=.65+.35*absf(pulse)
            if is_instance_valid(turret_flash):
                turret_flash.visible=turret_age<.30 and absf(pulse)>.35
                turret_flash.scale=Vector3(.010,.010,.030)*(.75+.5*absf(pulse))
        elif is_instance_valid(turret_flash):turret_flash.hide()
        turret.position=turret_home+Vector3(0.,0.,recoil)
        turret.rotation.y=0.

    if is_instance_valid(launcher):
        var opening:=0.
        if launcher_age>=0. and launcher_age<.85:
            opening=smoothstep(0.,.09,launcher_age)*(1.-smoothstep(.35,.85,launcher_age))
        launcher.rotation.x=-opening*1.35
