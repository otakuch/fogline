extends Node3D
## Retrospective presentation ONLY. Public resolved points are preserved.
## Flight duration, arc, recoil and particles are illustrative; no changes to simulation.
var gun:Node3D
var barrel:MeshInstance3D
var flash:MeshInstance3D
var glow:MeshInstance3D
var tracer:MeshInstance3D
var head:MeshInstance3D
var impact:MeshInstance3D
var smoke:Array[MeshInstance3D]=[]
var sparks:Array[MeshInstance3D]=[]
var ring:MeshInstance3D
var ship:Node3D
func mat(color:Color,unlit:=true)->StandardMaterial3D:
    var m:=StandardMaterial3D.new()
    m.albedo_color=color
    if unlit:m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
    if color.a<1:m.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
    return m
func mesh_node(parent:Node3D,mesh:Mesh,material:Material)->MeshInstance3D:
    var n:=MeshInstance3D.new()
    n.mesh=mesh
    n.material_override=material
    n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    parent.add_child(n)
    return n
func cylinder(rad:float,length:float)->CylinderMesh:
    var m:=CylinderMesh.new()
    m.top_radius=rad;m.bottom_radius=rad;m.height=length;m.radial_segments=12
    return m
func sphere(rad:float)->SphereMesh:
    var m:=SphereMesh.new()
    m.radius=rad;m.height=rad*2;m.radial_segments=12;m.rings=6
    return m
func gradient_sprite(parent:Node3D,size:float,color:Color,softness:float)->MeshInstance3D:
    var tex:=Image.create(64,64,false,Image.FORMAT_RGBA8)
    for y in range(64):
        for x in range(64):
            var r:=Vector2(x-31.5,y-31.5).length()/31.5
            var a:=pow(maxf(0,1.0-r),softness)
            tex.set_pixel(x,y,Color(1,1,1,a))
    var m:=mat(color)
    m.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
    m.billboard_mode=BaseMaterial3D.BILLBOARD_ENABLED
    m.albedo_texture=ImageTexture.create_from_image(tex)
    m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
    var plane:=QuadMesh.new();plane.size=Vector2.ONE*size
    return mesh_node(parent,plane,m)
func setup(model:Node3D)->void:
    ship=model
    gun=Node3D.new();ship.display.add_child(gun)
    # Original illustrative articulated assembly mounted over existing deck housing.
    gun.position=Vector3(0,.255,-1.035)
    var base:=mesh_node(gun,cylinder(.065,.055),mat(Color("#657279"),false))
    var housing:=BoxMesh.new();housing.size=Vector3(.15,.105,.17)
    var box:=mesh_node(gun,housing,mat(Color("#899596"),false));box.position.y=.065
    barrel=mesh_node(gun,cylinder(.017,.29),mat(Color("#3a484e"),false))
    barrel.rotation.x=PI/2
    flash=gradient_sprite(gun,.52,Color(1,.54,.10,.95),1.75)
    glow=gradient_sprite(gun,.25,Color(1,.97,.72,1),2.1)
    tracer=mesh_node(self,cylinder(.085,1),mat(Color(1,.66,.23,.95)))
    head=gradient_sprite(self,1.05,Color(1,.91,.62,1),1.5)
    impact=gradient_sprite(self,4.0,Color(1,.62,.27,.95),1.7)
    var r:=TorusMesh.new();r.inner_radius=.83;r.outer_radius=1.0;r.rings=40;r.ring_segments=8
    ring=mesh_node(self,r,mat(Color(.99,.78,.42,.68)))
    for i in range(7):
        smoke.append(gradient_sprite(self,.75,Color(.55,.64,.65,.42),1.4))
    for i in range(8):
        sparks.append(mesh_node(self,sphere(.075),mat(Color(1,.69,.32,1))))
func arc(a:Vector3,b:Vector3,p:float)->Vector3:
    return a.lerp(b,p)+Vector3.UP*(sin(p*PI)*3.2)
func update_at(now:float,events:Array)->void:
    var chosen:Dictionary={}
    var age:=99.0
    for e in events:
        var d:=now-float(e.time)
        if d>=-.00001 and d<age:
            age=maxf(0,d);chosen=e
    var target:Dictionary=chosen.get("point",events[0].point)
    var end:=Vector3(float(target.x),.65,float(target.y))
    var local_end:Vector3=ship.display.to_local(end)
    var direction:=local_end-gun.position
    gun.rotation.y=atan2(-direction.x,-direction.z)
    var recoil:=.095*exp(-age*10.0) if age<.5 else 0.0
    barrel.position=Vector3(0,.065,-.19+recoil)
    flash.position=Vector3(0,.065,-.36+recoil)
    glow.position=flash.position
    flash.visible=age<.16;glow.visible=age<.12
    flash.scale=Vector3.ONE*(1.0+age*2.0)
    var start:=Vector3(float(chosen.get("origin",events[0].origin).x),.4,float(chosen.get("origin",events[0].origin).y))
    var flight:=.66 # illustrative playback duration, not a ballistic parameter
    var p:=clampf(age/flight,0,1)
    var tail:=arc(start,end,maxf(0,p-.18))
    var tip:=arc(start,end,p)
    tracer.visible=age>=0 and age<flight and tip.distance_to(tail)>.01
    if tracer.visible:
        tracer.position=(tail+tip)*.5
        tracer.quaternion=Quaternion(Vector3.UP,(tip-tail).normalized())
        tracer.scale=Vector3(1,tip.distance_to(tail),1)
    head.visible=tracer.visible;head.position=tip
    var hit:=age-flight
    impact.visible=hit>=0 and hit<.5
    impact.position=end
    impact.scale=Vector3.ONE*(.45+maxf(0,hit)*3.0)
    ring.visible=hit>=0 and hit<.85
    ring.position=end-Vector3.UP*.1
    ring.scale=Vector3.ONE*(.5+maxf(hit,0)*5.0)
    ring.material_override.albedo_color=Color(.99,.78,.42,clampf(.7-hit*.78,0,.7))
    for i in range(smoke.size()):
        var dt:=age-i*.045
        var n:=smoke[i]
        n.visible=dt>=0 and dt<.8
        n.position=gun.to_global(Vector3(sin(i*2.4)*dt*.6,.08+dt*.7,-.36-dt*.42))
        n.scale=Vector3.ONE*(.35+maxf(0,dt)*1.5)
        n.material_override.albedo_color=Color(.56,.64,.66,clampf(.42-dt*.52,0,.42))
    for i in range(sparks.size()):
        var a:=i*TAU/sparks.size()
        var n:=sparks[i]
        n.visible=hit>=0 and hit<.48
        n.position=end+Vector3(cos(a)*hit*4,sin(hit*PI)*1.5,sin(a)*hit*4)
