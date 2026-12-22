extends Node3D
## Presentation of public DTOs. No physics, target selection, or hidden coordinates.
## Burst scale and illustrative defence tracers are art parameters, not weapon data.
const VOL=preload("res://shaders/projectile_volume.gdshader")
const FAMILIES=["antinavire","mer_air","canon","torpille"]
const LIMIT=112
const TRACE_LIMIT=72
const PROJECTILE_LIMIT=24
const RING_LIMIT=18
const LIGHT_LIMIT=3
const SPARK_LIMIT=28
const DEBRIS_LIMIT=36
const WATER_LIMIT=64
var water_batch:MultiMeshInstance3D
var used_water:=0
var water_bounds:=AABB()
var debris_bounds:=AABB()
var phase_flash:=0
var phase_bloom:=0
var phase_smoke:=0

const GLARE_SHADER=preload("res://shaders/combat_glare.gdshader")
var debris_batch:MultiMeshInstance3D
var glares:Array[MeshInstance3D]=[]
var used_debris:=0
var used_glares:=0
var last_draw_time:=-1.0
var sea_clock:=0.0
var sea_weather:=0.0
var sea_center:=Vector2.ZERO
var flashes:Array[OmniLight3D]=[]
var spark_batch:MultiMeshInstance3D
var trace_batch:MultiMeshInstance3D
var missile_batch:MultiMeshInstance3D
var exhaust_batch:MultiMeshInstance3D
var used_traces:=0
var used_missiles:=0
var projectile_bounds:=AABB()
var used_exhausts:=0
var quality:=1
var view_camera:Camera3D
var culling_enabled:=false
var culled:=0
var animate_live:=false
var visual_time:=-1.0
var refresh_elapsed:=0.0
var last_camera_key:Variant=null
var active_projectiles:Dictionary={}
var close_lighting:=true
var used_lights:=0
var used_sparks:=0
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
    ring_mesh=PlaneMesh.new();ring_mesh.size=Vector2(2,2);ring_mesh.subdivide_width=8;ring_mesh.subdivide_depth=8
    var spark_mesh:=SphereMesh.new();spark_mesh.radius=1.;spark_mesh.height=2.;spark_mesh.radial_segments=6;spark_mesh.rings=4
    spark_batch=make_batch(spark_mesh,SPARK_LIMIT,true)
    var fragment:=BoxMesh.new();fragment.size=Vector3(1.,.36,.62)
    debris_batch=make_batch(fragment,DEBRIS_LIMIT,true)
    var drop:=SphereMesh.new();drop.radius=1.;drop.height=2.;drop.radial_segments=5;drop.rings=3
    water_batch=make_batch(drop,WATER_LIMIT,true)
    var glare_plane:=PlaneMesh.new();glare_plane.size=Vector2(2.,2.)
    glare_plane.subdivide_width=8;glare_plane.subdivide_depth=8
    for i in range(LIGHT_LIMIT):
        var glare:=MeshInstance3D.new();glare.mesh=glare_plane
        var mat:=ShaderMaterial.new();mat.shader=GLARE_SHADER;glare.material_override=mat
        glare.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        add_child(glare);glare.hide();glares.append(glare)
    var trace_mesh:=CylinderMesh.new();trace_mesh.top_radius=.20;trace_mesh.bottom_radius=.50;trace_mesh.height=1.;trace_mesh.radial_segments=6;trace_mesh.rings=0
    trace_batch=make_batch(trace_mesh,TRACE_LIMIT,true)
    # A generic original projectile silhouette: not a real weapon model.
    var body:=CapsuleMesh.new();body.radius=.035;body.height=.30;body.radial_segments=8;body.rings=3
    missile_batch=make_batch(body,PROJECTILE_LIMIT,false)
    var plume:=SphereMesh.new();plume.radius=1.;plume.height=2.;plume.radial_segments=8;plume.rings=4
    exhaust_batch=make_batch(plume,PROJECTILE_LIMIT,true)
    for i in range(LIGHT_LIMIT):
        var l:=OmniLight3D.new();l.light_color=Color("#ffd39a")
        l.omni_range=2.2;l.omni_attenuation=1.4;l.shadow_enabled=false
        add_child(l);l.hide();flashes.append(l)
func make_batch(mesh:Mesh,limit:int,transparent:bool)->MultiMeshInstance3D:
    var mm:=MultiMesh.new()
    mm.transform_format=MultiMesh.TRANSFORM_3D;mm.use_colors=true
    mm.mesh=mesh;mm.instance_count=limit;mm.visible_instance_count=0
    var m:=StandardMaterial3D.new()
    m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
    m.vertex_color_use_as_albedo=true
    if transparent:m.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
    var n:=MultiMeshInstance3D.new();n.multimesh=mm;n.material_override=m
    n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF;add_child(n)
    return n

func set_quality(v:int)->void:
    quality=clampi(v,0,2);close_lighting=quality>0
    for n in pool:n.material_override.set_shader_parameter("quality",quality)
    draw_at(visual_time if animate_live else last_time)

func in_view(p:Vector3,r:float)->bool:
    if not culling_enabled or not is_instance_valid(view_camera):return true
    if view_camera.global_position.distance_to(p)<r*2.+1.:return true
    if view_camera.is_position_behind(p):culled+=1;return false
    var px:=view_camera.unproject_position(p)
    var rect:=view_camera.get_viewport().get_visible_rect()
    var span:=view_camera.size if view_camera.projection==Camera3D.PROJECTION_ORTHOGONAL else 2.*view_camera.global_position.distance_to(p)*tan(deg_to_rad(view_camera.fov*.5))
    var margin:=90.+r*rect.size.y/maxf(span,.1)*2.
    if not rect.grow(margin).has_point(px):culled+=1;return false
    return true

func clear()->void:
    history.clear();trails.clear();launches.clear();active_projectiles.clear();seen_id=0;last_time=-1.;visual_time=-1.;last_draw_time=-1.;refresh_elapsed=0.;last_camera_key=null;session=""
    for n in pool:n.hide()
    for n in rings:n.hide()
    used=0;used_rings=0
    hide_close_fx()
func valid_point(p:Variant)->bool:
    return p is Dictionary and p.has("x") and p.has("y") and (p.x is float or p.x is int) and (p.y is float or p.y is int) and is_finite(float(p.x)) and is_finite(float(p.y))
func pos(p:Dictionary,y:float)->Vector3:return Vector3(float(p.x),y,float(p.y))
func set_view(v:int,r:bool)->void:
    level=v;reduced=r
    if r or v<2:
        for n in pool:n.hide()
        for n in rings:n.hide()
        used=0;used_rings=0
    if r or v<2:hide_close_fx()
    elif v<3:
        for l in flashes:l.hide()
        if is_instance_valid(spark_batch):spark_batch.multimesh.visible_instance_count=0
        used_lights=0;used_sparks=0
        hide_cinematic_fx()
func hide_cinematic_fx()->void:
    for g in glares:g.hide()
    if is_instance_valid(debris_batch):debris_batch.multimesh.visible_instance_count=0
    used_debris=0;used_glares=0
    used_water=0;phase_flash=0;phase_bloom=0;phase_smoke=0
    if is_instance_valid(water_batch):water_batch.multimesh.visible_instance_count=0
func hide_close_fx()->void:
    hide_cinematic_fx()
    for l in flashes:l.hide()
    if is_instance_valid(spark_batch):spark_batch.multimesh.visible_instance_count=0
    if is_instance_valid(trace_batch):trace_batch.multimesh.visible_instance_count=0
    if is_instance_valid(missile_batch):missile_batch.multimesh.visible_instance_count=0
    if is_instance_valid(exhaust_batch):exhaust_batch.multimesh.visible_instance_count=0
    used_lights=0;used_sparks=0;used_traces=0;used_missiles=0;used_exhausts=0
func flash(p:Vector3,a:float,strength:float)->void:
    if not close_lighting or level!=3 or used_lights>=LIGHT_LIMIT or a<0. or a>=.6 or not in_view(p,2.2):return
    var l:=flashes[used_lights];used_lights+=1
    l.position=p;l.light_energy=strength*pow(1.-a/.6,2.);l.show()
    if used_glares<glares.size():
        var g:=glares[used_glares];used_glares+=1
        g.position=Vector3(p.x,.032,p.z);g.scale=Vector3(2.5,1.,2.5)
        var m:ShaderMaterial=g.material_override
        m.set_shader_parameter("energy",l.light_energy*.78)
        m.set_shader_parameter("ocean_time",sea_clock)
        m.set_shader_parameter("weather",sea_weather)
        m.set_shader_parameter("sea_center",sea_center)
        g.show()
func scatter(p:Vector3,age:float,seed:int)->void:
    # Deterministic decorative fragments: no collision or damage authority.
    if level!=3 or quality==0 or age<0. or age>=1.3 or not in_view(p,2.):return
    for i in range(10 if quality==1 else 16):
        if used_debris>=DEBRIS_LIMIT:return
        var angle:=float(i)*2.399+float(seed%17)*.37
        var speed:=.45+float(i%5)*.24
        var h:=maxf(.05,p.y+age*(1.9+float(i%3)*.25)-age*age*2.15)
        var center:=Vector3(p.x+cos(angle)*speed*age,h,p.z+sin(angle)*speed*age)
        var size:=.035+float(i%4)*.009
        var basis:=Basis.from_euler(Vector3(age*5.+angle,angle,age*4.)).scaled_local(Vector3.ONE*size)
        debris_batch.multimesh.set_instance_transform(used_debris,Transform3D(basis,center))
        var hot:=1.-smoothstep(.0,.65,age)
        debris_batch.multimesh.set_instance_color(used_debris,Color(.18+.82*hot,.23+.35*hot,.25-.12*hot,1.-smoothstep(.85,1.3,age)))
        var bound:=AABB(center-Vector3.ONE*.15,Vector3.ONE*.3)
        debris_bounds=bound if used_debris==0 else debris_bounds.merge(bound)
        used_debris+=1
func water_column(p:Vector3,age:float,magnitude:float,seed:int)->void:
    # Decorative spray only on explicit public surface impact. Not ballistic data.
    if level!=3 or age<0. or age>=1.8 or not in_view(p,2.4):return
    var count:=12 if quality==0 else (22 if quality==1 else 32)
    for i in range(count):
        if used_water>=WATER_LIMIT:return
        var angle:=float(i)*2.399+float(seed%19)*.28
        var variation:=float(i%7)/6.
        var radial:=age*(.20+variation*.68)*magnitude
        var height:=maxf(.04,(age*(2.5+variation*1.1)-age*age*2.15)*magnitude)
        var at:=p+Vector3(cos(angle)*radial,height,sin(angle)*radial)
        var width:float=(.009+.007*variation)*magnitude
        var stretch:=Vector3(width,width*(2.3+variation*1.9),width)
        var basis:=Basis.from_euler(Vector3(sin(angle)*age*.4,angle,cos(angle)*age*.4)).scaled_local(stretch)
        water_batch.multimesh.set_instance_transform(used_water,Transform3D(basis,at))
        water_batch.multimesh.set_instance_color(used_water,Color(.80,.92,.97,(1.-smoothstep(.75,1.8,age))*.78))
        var bounds:=AABB(at-Vector3.ONE*.3,Vector3.ONE*.6)
        water_bounds=bounds if used_water==0 else water_bounds.merge(bounds)
        used_water+=1

func latest_engagement(now:float)->Dictionary:
    # Use only already received launch or positively resolved public events.
    for j in range(history.size()-1,-1,-1):
        var e:Dictionary=history[j]
        var age:=now-float(e.time)
        if age>=0. and age<=3.6 and (e.stage=="launch" or (e.stage=="resolve" and e.get("result") in ["hit","intercepted"])):
            return e
    return {}

func spark(p:Vector3,r:float)->void:
    if level!=3 or used_sparks>=SPARK_LIMIT or not in_view(p,r):return
    spark_batch.multimesh.set_instance_transform(used_sparks,Transform3D(Basis.from_scale(Vector3(r,r*2.7,r)),p))
    spark_batch.multimesh.set_instance_color(used_sparks,Color(1.,.69,.25,.95))
    used_sparks+=1

func segment(a:Vector3,b:Vector3,width:float,col:Color)->void:
    if used_traces>=TRACE_LIMIT or a.distance_squared_to(b)<.00001:return
    var c:Vector3=(a+b)*.5
    if not in_view(c,a.distance_to(b)*.5):return
    var d:=b-a
    var basis:=Basis(Quaternion(Vector3.UP,d.normalized())).scaled_local(Vector3(width,d.length(),width))
    trace_batch.multimesh.set_instance_transform(used_traces,Transform3D(basis,c))
    trace_batch.multimesh.set_instance_color(used_traces,col)
    used_traces+=1

func projectile_pose(id:String,now:float)->Dictionary:
    var p:Dictionary=active_projectiles.get(id,{})
    var samples:Array=trails.get(id,[])
    if samples.is_empty() or p.is_empty():return {}
    var torp:bool=p.family=="torpille"
    var altitude:=.15 if torp else 2.0 # visual separation only, no altitude telemetry
    var head:=pos(p,altitude)
    var direction:=Vector3.FORWARD
    if samples.size()>1:
        var a:Dictionary=samples[-2];var b:Dictionary=samples[-1]
        var prior:=pos(a.point,altitude);var last:=pos(b.point,altitude)
        head=prior.lerp(last,clampf((now-float(a.time))/maxf(.001,float(b.time)-float(a.time)),0.,1.))
        if last.distance_squared_to(prior)>.00001:direction=(last-prior).normalized()
    return {"head":head,"direction":direction,"torpedo":torp}

func draw_projectile(id:String,now:float)->void:
    if used_missiles>=PROJECTILE_LIMIT:return
    var pose:=projectile_pose(id,now)
    if pose.is_empty():return
    var head:Vector3=pose.head;var direction:Vector3=pose.direction;var torp:bool=pose.torpedo
    if not in_view(head,.5):return
    # Capsule has Y as its longitudinal axis. No future samples or target positions.
    var basis:=Basis(Quaternion(Vector3.UP,direction))
    missile_batch.multimesh.set_instance_transform(used_missiles,Transform3D(basis,head))
    missile_batch.multimesh.set_instance_color(used_missiles,Color("#b7c8c8") if torp else Color("#e6ebe7"))
    var bound:=AABB(head-Vector3.ONE*.48,Vector3.ONE*.96)
    projectile_bounds=bound if used_missiles==0 else projectile_bounds.merge(bound)
    used_missiles+=1
    if not torp and used_exhausts<PROJECTILE_LIMIT:
        var exhaust:=head-direction*.20
        exhaust_batch.multimesh.set_instance_transform(used_exhausts,Transform3D(basis.scaled_local(Vector3(.047,.16,.047)),exhaust))
        exhaust_batch.multimesh.set_instance_color(used_exhausts,Color(1.,.59,.18,.93))
        used_exhausts+=1

func advance_visual(delta:float,running:bool)->void:
    if not animate_live or reduced or level<2 or last_time<0.:return
    if history.is_empty() and trails.is_empty() and active_projectiles.is_empty():return
    if running:visual_time=minf(last_time,visual_time+maxf(delta,0.))
    var camera_key:Variant=null
    if is_instance_valid(view_camera):camera_key=[view_camera.global_transform,view_camera.projection,view_camera.size,view_camera.fov]
    refresh_elapsed+=maxf(delta,0.)
    # FX age follows observed time. Paused camera changes may redraw frozen FX.
    if refresh_elapsed>=1./30. and (last_draw_time!=visual_time or camera_key!=last_camera_key):
        refresh_elapsed=0.;last_camera_key=camera_key
        draw_at(visual_time)

func puff(p:Vector3,s:float,color:Color,density:float,phase:float,glow:float,stretch:=Vector3.ONE)->void:
    if used>=([56,84,LIMIT][quality]) or not in_view(p,s*maxf(stretch.x,maxf(stretch.y,stretch.z))):return
    if used==pool.size():
        var n:=MeshInstance3D.new();n.mesh=_mesh;n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        var mat:=ShaderMaterial.new();mat.shader=VOL;mat.set_shader_parameter("noise_tex",preload("res://assets/materials/sea_noise.png"));mat.set_shader_parameter("quality",quality);n.material_override=mat;add_child(n);pool.append(n)
    var n:=pool[used];used+=1;n.position=p;n.scale=stretch*s;n.show()
    var m:ShaderMaterial=n.material_override
    m.set_shader_parameter("tint",color);m.set_shader_parameter("density",density)
    m.set_shader_parameter("phase",phase);m.set_shader_parameter("glow",glow)
func spray(p:Vector3,age:float,radius:float)->void:
    if used_rings>=RING_LIMIT or age>2.1 or not in_view(p,radius):return
    if used_rings==rings.size():
        var node:=MeshInstance3D.new()
        node.mesh=ring_mesh
        node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        var mat:=ShaderMaterial.new();mat.shader=RING_SHADER;node.material_override=mat
        add_child(node);rings.append(node)
    var node:=rings[used_rings];used_rings+=1
    node.position=p;node.scale=Vector3(radius,1.,radius)
    node.material_override.set_shader_parameter("age",age)
    node.material_override.set_shader_parameter("ocean_time",sea_clock)
    node.material_override.set_shader_parameter("weather",sea_weather)
    node.material_override.set_shader_parameter("sea_center",sea_center)
    node.material_override.set_shader_parameter("sea_geometry",1. if level==3 and not reduced else 0.)
    node.show()

func ingest(s:Dictionary)->void:
    var now:=float(s.get("time",0))
    var key:=str(s.get("runId","legacy"))+"/"+str(s.get("mission",""))+"/"+str(s.get("country",""))+"/"+str(s.get("seed",""))
    var baseline:=key!=session or now<last_time
    if baseline:
        clear();session=key
    var dt:=now-last_time
    last_time=now
    if baseline or visual_time<0. or not animate_live:visual_time=now
    elif dt>0.:visual_time=maxf(visual_time,now-minf(dt,.65))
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
        # The existing audio cue is dispatched on snapshot receipt. Start a fresh
        # public flash on that same frame, then ease towards the received time.
        if animate_live and not s.get("paused",true) and age<=.65:
            visual_time=maxf(visual_time,float(e.time))
        cue_count+=1
    history=history.filter(func(e):return now-float(e.time)<=3.6)
    while history.size()>24:history.pop_front()
    for k in launches.keys():
        if now-float(launches[k].time)>3.6:launches.erase(k)
    # Only actual past samples of own projectiles; never extrapolate.
    active_projectiles={}
    for p in s.get("projectiles",[]):
        if not valid_point(p) or not p.get("family") in ["antinavire","torpille"]:continue
        var id:=str(p.pid);active_projectiles[id]=p.duplicate(true)
        if not trails.has(id):trails[id]=[]
        var samples:Array=trails[id]
        if samples.is_empty() or (dt>0 and now-float(samples.back().time)>=.12):
            samples.append({"time":now,"point":p.duplicate(true)})
        while samples.size()>24:samples.pop_front()
    for k in trails.keys():
        var samples:Array=trails[k]
        trails[k]=samples.filter(func(v):return now-float(v.time)<=2.8)
        if trails[k].is_empty():trails.erase(k)
    draw_at(visual_time if animate_live else now)
func draw_at(now:float)->void:
    last_draw_time=now
    used_debris=0;used_glares=0;used_water=0;phase_flash=0;phase_bloom=0;phase_smoke=0
    used=0;used_rings=0;used_lights=0;used_sparks=0;used_traces=0;used_missiles=0;used_exhausts=0;culled=0
    if level>=2 and not reduced:
        # Spend the budget on latest confirmed events first, not old smoke.
        for id in active_projectiles:draw_projectile(id,now)
        for j in range(history.size()-1,-1,-1):
            var e:Dictionary=history[j]
            var age:=now-float(e.time)
            if age<0:continue
            var family:String=e.family
            if e.stage=="launch" and age<1.6:
                var torpedo:bool=family=="torpille"
                var missile:bool=family in ["mer_air","antinavire"]
                var color:=Color(.67,.74,.77,.66) if not torpedo else Color(.56,.79,.80,.58)
                var scale:=.18 if family=="canon" else (.27 if missile else .20)
                # A launch is not an impact: narrow incandescent base and pale
                # directed exhaust. No fictional launcher's exact coordinates.
                for i in range(3 if quality==0 else 5):
                    var a:=i*2.399
                    var rise:=age*(.66 if missile else .28)+float(i)*(.11 if missile else .025)
                    var drift:=age*(.20 if missile else .33)
                    puff(pos(e.point,.36)+Vector3(cos(a)*drift,rise,sin(a)*drift),scale*(.52+age*.60),color,maxf(.04,1.55-age*.90),float(i)+age,0.,Vector3(.78,1.45,.78) if missile else Vector3.ONE)
                if not torpedo and age<.55:
                    var heat:=clampf(1.-age*2.1,0.,1.)
                    puff(pos(e.point,.45),scale*(.68+age*.19),Color(1.,.75,.39,.91),2.3,age*3.,heat)
                    if missile:
                        puff(pos(e.point,.59+age*.48),scale*.36,Color(1.,.95,.74,.93),2.6,age*4.,heat,Vector3(.66,2.4,.66))
                    flash(pos(e.point,.52),age,1.55 if family=="canon" else 2.1)
                    for i in range(5):
                        var a:=i*2.399
                        spark(pos(e.point,.45)+Vector3(cos(a)*age*.55,age*.86,sin(a)*age*.55),.015*(1.-age))
            elif e.stage=="resolve" and e.result in ["hit","intercepted"] and age<3.6:
                var scale:=.43 if family=="canon" else .70
                var underwater:bool=family=="torpille"
                var air_lift:=.62 if e.result=="intercepted" else 0.
                var surface_hit:bool=e.result=="hit" and family!="mer_air"
                if surface_hit:
                    spray(pos(e.point,.035),age,1.7 if family=="canon" else 2.9)
                    water_column(pos(e.point,.035),age,.85 if family=="canon" else 1.15,int(e.id))
                # Flash, expanding hot lobes and slower cold smoke are distinct
                # art phases. A resolved defensive hit is not a new flight path.
                if not underwater and age<.60:
                    phase_flash+=1
                    var heat:=1.-smoothstep(.08,.40,age)
                    puff(pos(e.point,.48+air_lift+age*.18),scale*(.52+age*1.8),Color(1.,.75,.34,.95),2.7,age*3.,heat)
                    flash(pos(e.point,.65+air_lift),age,2.9)
                    for i in range(8):
                        var a:=i*2.399
                        spark(pos(e.point,.38+air_lift)+Vector3(cos(a)*age*1.35,age*(.65-age)*3.1,sin(a)*age*1.35),.021*(1.-age))
                if not underwater and age>=.12 and age<1.10:
                    phase_bloom+=1
                    var heat:=1.-smoothstep(.27,1.10,age)
                    for i in range(3 if quality==0 else 5):
                        var a:=i*2.399
                        var spread:=.12+age*.52
                        puff(pos(e.point,.39+air_lift)+Vector3(cos(a)*spread,age*.58+abs(sin(a))*.24,sin(a)*spread),scale*(.31+age*.62),Color(.67,.29,.07,.69),maxf(.25,1.5-age*.65),float(i)+age*2.,heat)
                if age>=.0:
                    phase_smoke+=1
                    var color:=Color(.67,.83,.88,.79) if underwater else Color(.20,.24,.27,.87)
                    var fade:=1.-smoothstep(1.7,3.6,age)
                    for i in range(4 if quality==0 else 6):
                        var a:=i*2.399
                        var rise:=age*(.47 if family=="canon" else .69)
                        puff(pos(e.point,.34+air_lift)+Vector3(cos(a)*(.10+age*.33),rise+abs(sin(a*.8))*.28,sin(a)*(.10+age*.33)),scale*(.42+minf(age,.98)*.87),color,maxf(.035,fade*(1.9-age*.23)),float(i)*1.3+age,0.)
                if not underwater:scatter(pos(e.point,.4+air_lift),age,int(e.get("id",0)))
                if surface_hit and age<1.4:
                    for i in range(3):
                        var a:=i*2.094+age*.4
                        puff(pos(e.point,.10)+Vector3(cos(a)*age*.50,age*(1.5-age)*1.5,sin(a)*age*.50),scale*.34,Color(.74,.89,.92,.71),maxf(.05,1.35-age*.82),float(i)+age,0.,Vector3(.64,1.8,.64))
            # Instant resolution has no flight state. This is a retrospective
            # schematic streak only, between the two recorded public event points.
            # Batched segments replace the previous 36 heavy raymarched puffs.
            if e.has("origin") and age<1.6:
                var a:=pos(e.origin,.6);var b:=pos(e.point,.6)
                var wide:=family=="mer_air"
                var steps:=12 if wide else 5
                var progress:=clampf(age/.55,0.,1.)
                for i in range(steps):
                    var f:=float(i)/steps;var g:=minf(float(i+1)/steps,progress)
                    if g<=f:continue
                    var fade:=age-f*.55
                    if fade<0. or fade>1.3:continue
                    var p1:=a.lerp(b,f)+Vector3.UP*(sin(f*PI)*2.4 if wide else .1)
                    var p2:=a.lerp(b,g)+Vector3.UP*(sin(g*PI)*2.4 if wide else .1)
                    var alpha:=clampf(1.-fade/1.3,0.,1.)
                    var width:float=(.045 if level==3 else .095) if wide else .025
                    # Thin tapered traces, with gaps: avoid a solid laser-like beam.
                    segment(p1.lerp(p2,.035),p2.lerp(p1,.035),width*(1.+fade*.65),Color(.78,.86,.88,alpha*.34) if wide else Color(1.,.63,.24,alpha*.72))
                    if wide and i%3==0:
                        puff(p1,.30+fade*.31,Color(.78,.83,.85,alpha*.74),maxf(.04,1.3-fade),float(i)+fade,0.)
        # Past samples are fading smoke; disappearance never triggers explosions.
        for trail_id in trails:
            var samples:Array=trails[trail_id]
            for sample in samples:
                var age:=now-float(sample.time)
                if age<0.:continue
                # Avoid burying the observed body inside a new smoke volume.
                if active_projectiles.has(trail_id):
                    var pose:=projectile_pose(trail_id,now)
                    if not pose.is_empty() and pos(sample.point,.15 if pose.torpedo else 2.).distance_to(pose.head)<.34:continue
                var torp:bool=sample.point.family=="torpille"
                var col:=Color(.56,.81,.82,.64) if torp else Color(.77,.82,.83,.84)
                puff(pos(sample.point,.15 if torp else 2.0)+Vector3.UP*(age*.2 if not torp else 0.),.28+age*.24,col,maxf(.04,1.1-age*.36),age*3.,0. if torp else clampf(1.-age*5.,0,1))
    if is_instance_valid(spark_batch):spark_batch.multimesh.visible_instance_count=used_sparks
    if is_instance_valid(trace_batch):trace_batch.multimesh.visible_instance_count=used_traces
    # Explicit bounds refreshed after batch transforms. The default cached AABB
    # could cull the first observed projectile when a batch was previously empty.
    if used_missiles>0:
        missile_batch.multimesh.custom_aabb=projectile_bounds
        exhaust_batch.multimesh.custom_aabb=projectile_bounds
    if is_instance_valid(missile_batch):missile_batch.multimesh.visible_instance_count=used_missiles
    if is_instance_valid(exhaust_batch):exhaust_batch.multimesh.visible_instance_count=used_exhausts
    for i in range(used,pool.size()):pool[i].hide()
    for i in range(used_rings,rings.size()):rings[i].hide()
    for i in range(used_lights,flashes.size()):flashes[i].hide()
    if used_debris>0:debris_batch.multimesh.custom_aabb=debris_bounds
    if is_instance_valid(debris_batch):debris_batch.multimesh.visible_instance_count=used_debris
    if used_water>0:water_batch.multimesh.custom_aabb=water_bounds
    if is_instance_valid(water_batch):water_batch.multimesh.visible_instance_count=used_water
    for i in range(used_glares,glares.size()):glares[i].hide()
