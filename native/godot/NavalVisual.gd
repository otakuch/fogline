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
var sample_start := Vector3.ZERO
var sample_elapsed := 0.5
var sample_duration := 0.5
var last_motion := 0.0
var length_on_map := 0.0
var initialized := false
var reduced := false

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
        if i<2: disable_shadow(instance)
        display.add_child(instance)
        instance.hide()
        levels.append(instance)
    wake = MeshInstance3D.new()
    var plane := PlaneMesh.new()
    plane.size = Vector2(length_on_map*1.65,length_on_map*3.4)
    wake.mesh = plane
    wake.position = Vector3(0,.012,length_on_map*(.5+1.7))
    wake.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    wake_material = ShaderMaterial.new()
    wake_material.shader = preload("res://shaders/wake.gdshader")
    wake.material_override = wake_material
    display.add_child(wake)
    wake.hide()
    initialized = true
    set_lod(0)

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

func advance_visual(delta: float, reduce_motion: bool) -> void:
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
