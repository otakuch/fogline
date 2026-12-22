extends Node3D
## Persistent smoke based on own public incident state. Not a physical impact location.
const VOL=preload("res://shaders/projectile_volume.gdshader")
const MAX_SHIPS=6
const PUFFS=7
var pool:Array[MeshInstance3D]=[]
var flames:Array[MeshInstance3D]=[]
var flame_ids:Array[String]=[]
var flame_count:=0
var ships:Array=[]
var fx_time:=0.0
var level:=2
var reduced:=false
var active_count:=0
var anchor_ids:Array[String]=[]
var anchor_offsets:Array[Vector3]=[]
func _ready()->void:
    var mesh:=SphereMesh.new();mesh.radius=1.;mesh.height=2.;mesh.radial_segments=12;mesh.rings=6
    for i in range(MAX_SHIPS*PUFFS):
        var n:=MeshInstance3D.new();n.mesh=mesh
        var mat:=ShaderMaterial.new();mat.shader=VOL
        mat.set_shader_parameter("noise_tex",preload("res://assets/materials/sea_noise.png"))
        mat.set_shader_parameter("tint",Color(.18,.21,.23,.70))
        mat.set_shader_parameter("density",1.5)
        n.material_override=mat;n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        add_child(n);n.hide();pool.append(n)
    for i in range(MAX_SHIPS):
        var f:=MeshInstance3D.new();var mesh_fire:=QuadMesh.new();mesh_fire.size=Vector2(.41,.70);f.mesh=mesh_fire
        var m:=ShaderMaterial.new();m.shader=preload("res://shaders/deck_fire.gdshader");f.material_override=m
        f.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF;add_child(f);f.hide();flames.append(f)
func ingest(s:Dictionary)->void:
    fx_time=float(s.get("time",0))
    ships=[]
    if s.get("active",false):
        for u in s.get("units",[]):
            if float(u.get("damage",{}).get("fire",0))>0:ships.append(u)
    redraw()
func set_view(v:int,r:bool)->void:
    level=v;reduced=r;redraw()
func redraw()->void:
    active_count=0;flame_count=0;flame_ids.clear()
    for f in flames:f.hide()
    anchor_ids.clear();anchor_offsets.clear()
    for n in pool:n.hide()
    if reduced or level<2:return
    for i in range(mini(ships.size(),MAX_SHIPS)):
        var u:Dictionary=ships[i]
        var severity:=clampf(float(u.damage.fire)/100.0,.1,1.)
        if level==3:
            var f:=flames[flame_count];flame_count+=1;flame_ids.append(str(u.id))
            f.position=Vector3(float(u.x),.25,float(u.y));f.scale=Vector3.ONE*(.45+severity*.85)
            f.material_override.set_shader_parameter("severity",severity)
            f.material_override.set_shader_parameter("phase",fx_time*.9);f.show()
        for k in range(PUFFS):
            var phase:=fmod(fx_time*.6+float(k)/PUFFS,1.)
            var n:=pool[active_count];active_count+=1
            var off:=Vector3(phase*.78,.38+phase*1.62,phase*.49)
            n.position=Vector3(float(u.x),0,float(u.y))+off
            anchor_ids.append(str(u.id));anchor_offsets.append(off)
            n.scale=Vector3.ONE*(.17+phase*.58)*(.65+severity*.55)
            n.material_override.set_shader_parameter("phase",fx_time*.4+float(k))
            n.material_override.set_shader_parameter("density",severity*(2.25-phase*1.35))
            n.material_override.set_shader_parameter("glow",maxf(0.,(.15-phase)*5.)*severity)
            n.show()

func align_to_models(models:Dictionary)->void:
    # The smoke follows the visible interpolated own model, never a hidden location.
    for i in range(active_count):
        var model= models.get(anchor_ids[i])
        if is_instance_valid(model) and model.initialized:
            pool[i].position=model.display.global_position+anchor_offsets[i]

    for i in range(flame_count):
        var model=models.get(flame_ids[i])
        if is_instance_valid(model) and model.initialized:
            # Standardized fire cue at own visible midship, not an asserted impact position.
            var f:=flames[i];f.position=model.display.global_position+Vector3(0,.27,0)
            var cam:=get_viewport().get_camera_3d()
            if is_instance_valid(cam):
                var target:=Vector3(cam.position.x,f.position.y,cam.position.z)
                if f.global_position.distance_to(target)>.001:f.look_at(target,Vector3.UP)
