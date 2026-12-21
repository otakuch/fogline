extends Node3D
## Visual test only. Generic animation in arbitrary scene units; no guidance or ballistics.
const VOL=preload("res://shaders/projectile_volume.gdshader")
var puffs:Array[MeshInstance3D]=[]
var burst:Array[MeshInstance3D]=[]
var missile:MeshInstance3D
var core:MeshInstance3D
var sparks:Array[MeshInstance3D]=[]
var origin:=Vector3(-19,1.0,12)
var destination:=Vector3(17,12,-9)
const START=1.6
const END=4.8
func solid(c:Color)->StandardMaterial3D:
    var m:=StandardMaterial3D.new();m.albedo_color=c;m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED;return m
func make_mesh(mesh:Mesh,m:Material)->MeshInstance3D:
    var n:=MeshInstance3D.new();n.mesh=mesh;n.material_override=m;n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF;add_child(n);return n
func volume(color:Color)->MeshInstance3D:
    var s:=SphereMesh.new();s.radius=1;s.height=2;s.radial_segments=24;s.rings=12
    var m:=ShaderMaterial.new();m.shader=VOL;m.set_shader_parameter("noise_tex",preload("res://assets/materials/sea_noise.png"));m.set_shader_parameter("tint",color)
    return make_mesh(s,m)
func _ready()->void:
    for i in range(57):puffs.append(volume(Color(.68,.75,.77,.84)))
    for i in range(12):burst.append(volume(Color(.82,.71,.64,.92)))
    var cylinder:=CapsuleMesh.new();cylinder.radius=.12;cylinder.height=1.2
    missile=make_mesh(cylinder,solid(Color("#c5dad9")))
    var s:=SphereMesh.new();s.radius=.21;s.height=.42
    core=make_mesh(s,solid(Color("#fff0ad")))
    for i in range(16):
        var m:=SphereMesh.new();m.radius=.055;m.height=.11;sparks.append(make_mesh(m,solid(Color("#ffbc69"))))
func path(p:float)->Vector3:
    # Artist-defined curve; not a model of real-world projectile behavior.
    return origin.lerp(destination,p)+Vector3(0,sin(p*PI)*7.0,0)
func update_at(t:float)->void:
    var p:=clampf((t-START)/(END-START),0,1)
    var live:=t>=START and t<END
    missile.visible=live;core.visible=live
    missile.position=path(p)
    var dir:Vector3=(path(minf(1,p+.006))-path(maxf(0,p-.006))).normalized()
    missile.quaternion=Quaternion(Vector3.UP,dir)
    core.position=missile.position-dir*.65
    for i in range(puffs.size()):
        var emit:=START+float(i)/float(puffs.size()-1)*(END-START)
        var a:=t-emit
        var n:=puffs[i]
        n.visible=a>=0 and a<3.6
        if not n.visible:continue
        var pp:=float(i)/float(puffs.size()-1)
        n.position=path(pp)+Vector3(sin(i*1.77)*a*.36,a*.25,cos(i*2.7)*a*.42)
        var sz:=.65+a*.52
        n.scale=Vector3(sz*.92,sz,sz*.92)
        n.material_override.set_shader_parameter("phase",float(i)*.78+a*.35)
        n.material_override.set_shader_parameter("density",maxf(.04,1.55*(1.-a/3.6)))
        n.material_override.set_shader_parameter("glow",clampf(1.-a*5.,0,1))
    var hit:=t-END
    for i in range(burst.size()):
        var n:=burst[i];n.visible=hit>=0 and hit<2.8
        if not n.visible:continue
        var a:=float(i)*2.399
        var off:=Vector3(cos(a),sin(a*.8),sin(a))
        n.position=destination+off*(.45+hit*.95)+Vector3.UP*hit*.25
        n.scale=Vector3.ONE*(.45+minf(hit,.85)*1.25)
        n.material_override.set_shader_parameter("density",maxf(.05,1.8-hit*.62))
        n.material_override.set_shader_parameter("phase",float(i)*1.31+hit)
        n.material_override.set_shader_parameter("glow",clampf(1.-hit*1.9,0,1))
    for i in range(sparks.size()):
        var n:=sparks[i];n.visible=hit>=0 and hit<.75
        if n.visible:n.position=destination+Vector3(cos(i*2.4),sin(i*1.7),sin(i*2.4))*(.2+hit*4.)
