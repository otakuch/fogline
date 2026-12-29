extends Node3D
## Bounded public EW indications. Never draws a hidden missile or enemy unit.
var events:Array=[]
var last_run:Variant=null
var rings:Array[MeshInstance3D]=[]
const MAX_RINGS=12
func _ready()->void:
    var mesh:=TorusMesh.new()
    mesh.inner_radius=.92
    mesh.outer_radius=1.
    mesh.rings=32
    mesh.ring_segments=6
    for i in MAX_RINGS:
        var n:=MeshInstance3D.new()
        n.mesh=mesh
        var mat:=StandardMaterial3D.new()
        mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
        mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
        mat.albedo_color=Color(.68,.61,.97,.55)
        n.material_override=mat
        n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        add_child(n)
        n.hide()
        rings.append(n)
func ingest(s:Dictionary)->void:
    if last_run!=s.get("runId"):
        events.clear()
        last_run=s.get("runId")
    events=s.get("spectrum",{}).get("events",[])
func draw_at(now:float,level:int,reduced:bool)->void:
    for n in rings:n.hide()
    if reduced or level<2:return
    var i:=0
    for e in events:
        if not e is Dictionary or e.get("kind")!="defense":continue
        var p:Variant=e.get("point")
        if not p is Dictionary or not p.has("x") or not p.has("y"):continue
        var age:=now-float(e.get("time",now))
        if age<0. or age>=3.:continue
        if not is_finite(float(p.x)) or not is_finite(float(p.y)):continue
        for k in 2:
            if i>=MAX_RINGS:return
            var n:=rings[i]
            var radius:float=(.6+age*.9)*(1.+float(k)*.6) if level==3 else (3.+age*4.)*(1.+float(k)*.6)
            n.position=Vector3(float(p.x),.18+float(k)*.04,float(p.y))
            n.scale=Vector3(radius,.08,radius)
            n.material_override.albedo_color=Color(.68,.61,.97,.7*(1.-age/3.))
            n.show()
            i+=1
