extends Node3D
## Persistent smoke based on own public incident state. Not a physical impact location.
const VOL=preload("res://shaders/projectile_volume.gdshader")
const MAX_SHIPS=6
const PUFFS=5
var pool:Array[MeshInstance3D]=[]
var ships:Array=[]
var fx_time:=0.0
var level:=2
var reduced:=false
var active_count:=0
func _ready()->void:
    var mesh:=SphereMesh.new();mesh.radius=1.;mesh.height=2.;mesh.radial_segments=12;mesh.rings=6
    for i in range(MAX_SHIPS*PUFFS):
        var n:=MeshInstance3D.new();n.mesh=mesh
        var mat:=ShaderMaterial.new();mat.shader=VOL
        mat.set_shader_parameter("tint",Color(.33,.36,.38,.72))
        mat.set_shader_parameter("density",1.5)
        n.material_override=mat;n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        add_child(n);n.hide();pool.append(n)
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
    active_count=0
    for n in pool:n.hide()
    if reduced or level<2:return
    for i in range(mini(ships.size(),MAX_SHIPS)):
        var u:Dictionary=ships[i]
        var severity:=clampf(float(u.damage.fire)/100.0,.1,1.)
        for k in range(PUFFS):
            var phase:=fmod(fx_time*.6+float(k)/PUFFS,1.)
            var n:=pool[active_count];active_count+=1
            n.position=Vector3(float(u.x)+phase*1.8,1.0+phase*2.7,float(u.y)+phase*.9)
            n.scale=Vector3.ONE*(.45+phase*1.15)*(.65+severity*.7)
            n.material_override.set_shader_parameter("phase",fx_time*.4+float(k))
            n.material_override.set_shader_parameter("density",severity*(2.2-phase))
            n.show()
