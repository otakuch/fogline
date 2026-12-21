extends Node3D
## Presentation of public DTOs. No physics, target selection, or hidden coordinates.
## Burst scale and illustrative defence tracers are art parameters, not weapon data.
const VOL=preload("res://shaders/projectile_volume.gdshader")
const FAMILIES=["antinavire","mer_air","canon","torpille"]
const LIMIT=144
const RING_LIMIT=18
const RING_SHADER=preload("res://shaders/impact_spray.gdshader")
var rings:Array[MeshInstance3D]=[]
var used_rings:=0
var ring_mesh:PlaneMesh
var pool:Array[MeshInstance3D]=[]
var history:Array[Dictionary]=[]
var trails:Dictionary={}
var launches:Dictionary={}
var seen_id:=0
var session:=""
var last_time:=-1.0
var level:=2
var reduced:=false
var used:=0
var _mesh:SphereMesh
var cue_count:=0
func _ready()->void:
    _mesh=SphereMesh.new();_mesh.radius=1.;_mesh.height=2.;_mesh.radial_segments=16;_mesh.rings=8
    ring_mesh=PlaneMesh.new();ring_mesh.size=Vector2(2,2)
func clear()->void:
    history.clear();trails.clear();launches.clear();seen_id=0;last_time=-1.;session=""
    for n in pool:n.hide()
    for n in rings:n.hide()
    used_rings=0
func valid_point(p:Variant)->bool:
    return p is Dictionary and p.has("x") and p.has("y") and (p.x is float or p.x is int) and (p.y is float or p.y is int) and is_finite(float(p.x)) and is_finite(float(p.y))
func pos(p:Dictionary,y:float)->Vector3:return Vector3(float(p.x),y,float(p.y))
func set_view(v:int,r:bool)->void:
    level=v;reduced=r
    if r or v<2:
        for n in pool:n.hide()
        for n in rings:n.hide()
        used_rings=0
func puff(p:Vector3,s:float,color:Color,density:float,phase:float,glow:float)->void:
    if used>=LIMIT:return
    if used==pool.size():
        var n:=MeshInstance3D.new();n.mesh=_mesh;n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        var mat:=ShaderMaterial.new();mat.shader=VOL;n.material_override=mat;add_child(n);pool.append(n)
    var n:=pool[used];used+=1;n.position=p;n.scale=Vector3.ONE*s;n.show()
    var m:ShaderMaterial=n.material_override
    m.set_shader_parameter("tint",color);m.set_shader_parameter("density",density)
    m.set_shader_parameter("phase",phase);m.set_shader_parameter("glow",glow)
func spray(p:Vector3,age:float,radius:float)->void:
    if used_rings>=RING_LIMIT or age>2.1:return
    if used_rings==rings.size():
        var node:=MeshInstance3D.new()
        node.mesh=ring_mesh
        node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        var mat:=ShaderMaterial.new();mat.shader=RING_SHADER;node.material_override=mat
        add_child(node);rings.append(node)
    var node:=rings[used_rings];used_rings+=1
    node.position=p;node.scale=Vector3(radius,1.,radius)
    node.material_override.set_shader_parameter("age",age)
    node.show()

func ingest(s:Dictionary)->void:
    var now:=float(s.get("time",0))
    var key:=str(s.get("runId","legacy"))+"/"+str(s.get("mission",""))+"/"+str(s.get("country",""))+"/"+str(s.get("seed",""))
    var baseline:=key!=session or now<last_time
    if baseline:
        clear();session=key
    var dt:=now-last_time
    last_time=now
    if not s.get("active",false):
        clear();return
    for e in s.get("weaponEvents",[]):
        var id:=int(e.get("id",0))
        if id<=seen_id:continue
        seen_id=id
        if baseline or not e.get("family") in FAMILIES or not e.get("stage") in ["launch","resolve"] or not valid_point(e.get("point")):continue
        var age:=now-float(e.get("time",now))
        if age<0 or age>3.6:continue
        if e.stage=="launch":
            launches[str(e.pid)]=e.duplicate(true)
        elif e.stage=="resolve" and e.family in ["mer_air","canon"]:
            var l:Dictionary=launches.get(str(e.pid),{})
            if not l.is_empty() and l.family==e.family and l.unit==e.unit and l.time==e.time:
                e=e.duplicate(true);e["origin"]=l.point
            launches.erase(str(e.pid))
        history.append(e.duplicate(true))
        cue_count+=1
    history=history.filter(func(e):return now-float(e.time)<=3.6)
    while history.size()>24:history.pop_front()
    for k in launches.keys():
        if now-float(launches[k].time)>3.6:launches.erase(k)
    # Only actual past samples of own projectiles; never extrapolate.
    var active:Dictionary={}
    for p in s.get("projectiles",[]):
        if not valid_point(p) or not p.get("family") in ["antinavire","torpille"]:continue
        var id:=str(p.pid);active[id]=true
        if not trails.has(id):trails[id]=[]
        var samples:Array=trails[id]
        if samples.is_empty() or (dt>0 and now-float(samples.back().time)>=.12):
            samples.append({"time":now,"point":p.duplicate(true)})
        while samples.size()>24:samples.pop_front()
    for k in trails.keys():
        var samples:Array=trails[k]
        trails[k]=samples.filter(func(v):return now-float(v.time)<=2.8)
        if trails[k].is_empty():trails.erase(k)
    draw_at(now)
func draw_at(now:float)->void:
    used=0;used_rings=0
    if level>=2 and not reduced:
        # Past samples remain only as fading smoke; disappearance never triggers an explosion.
        for samples in trails.values():
            for sample in samples:
                var a:=maxf(0,now-float(sample.time))
                var torp:bool=sample.point.family=="torpille"
                var col:=Color(.56,.81,.82,.64) if torp else Color(.77,.82,.83,.84)
                puff(pos(sample.point,.15 if torp else 2.0)+Vector3.UP*(a*.2 if not torp else 0.),.28+a*.24,col,maxf(.04,1.1-a*.36),a*3.,0. if torp else clampf(1.-a*5.,0,1))
        for e in history:
            var age:=now-float(e.time)
            if age<0:continue
            var family:String=e.family
            if e.stage=="launch" and age<1.6:
                var color:=Color(.74,.82,.83,.85) if family!="torpille" else Color(.56,.79,.80,.65)
                var scale:=.33 if family=="canon" else .62
                for i in range(4):
                    var a:=i*2.399
                    puff(pos(e.point,.36)+Vector3(cos(a)*age*.33,age*.46,sin(a)*age*.33),scale*(.65+age*.85),color,maxf(.04,1.7-age*.98),float(i)+age,clampf(1.-age*4.,0,1) if family!="torpille" else 0.)
                if family!="torpille" and age<.45:
                    puff(pos(e.point,.45),scale*(.85+age*.15),Color(1.,.72,.34,.95),2.6,age*3.,1.-age*2.)
            elif e.stage=="resolve" and e.result in ["hit","intercepted"] and age<2.8:
                var scale:=.52 if family=="canon" else 1.05
                var color:=Color(.69,.85,.89,.83) if family=="torpille" else Color(.34,.39,.42,.78)
                if e.result=="hit" and family!="mer_air":
                    spray(pos(e.point,.025),age,1.7 if family=="canon" else 2.9)
                for i in range(7):
                    var a:=i*2.399
                    var rise:=age*(.48 if family=="canon" else .78)
                    puff(pos(e.point,.38)+Vector3(cos(a)*(.12+age*.43),rise+abs(sin(a*.8))*.28,sin(a)*(.12+age*.43)),scale*(.45+minf(age,.95)),color,maxf(.04,1.8-age*.62),float(i)*1.3+age,clampf(1.-age*2.9,0,1) if family!="torpille" else 0.)
                if family!="torpille" and age<.6:
                    puff(pos(e.point,.43+age*.25),scale*(.75+age),Color(1.,.65,.24,.92),2.9,age*2.,1.-age*1.65)
                if e.result=="hit" and family!="mer_air" and age<1.6:
                    for i in range(4):
                        var a:=i*1.57+age*.4
                        puff(pos(e.point,.10)+Vector3(cos(a)*age*.70,age*(1.6-age)*1.2,sin(a)*age*.70),scale*.38,Color(.70,.88,.90,.72),maxf(.05,1.4-age*.82),float(i)+age,0.)
            # Instant defensive resolutions have no in-flight state in Alpha 2.
            # Brief, explicitly illustrative after-event trace, only between recorded points.
            if e.has("origin") and age<1.2:
                var pp:=clampf(age/.55,0,1)
                var a:=pos(e.origin,.6);var b:=pos(e.point,.6)
                var wide:=family=="mer_air"
                for i in range(36 if wide else 6):
                    var f:=float(i)/float(35 if wide else 5)
                    if f>pp:continue
                    var fade:=age-f*.55
                    if fade<0 or fade>.95:continue
                    var q:=a.lerp(b,f)+Vector3.UP*(sin(f*PI)*2.4 if wide else .1)
                    puff(q,(.75 if wide else .19)+fade*.30,Color(.81,.85,.85,.82) if wide else Color(1.,.72,.35,.82),maxf(.04,1.6-fade*1.4),float(i)+fade,clampf(1.-fade*5.,0,1))
    for i in range(used,pool.size()):pool[i].hide()
    for i in range(used_rings,rings.size()):rings[i].hide()
