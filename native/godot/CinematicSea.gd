extends MeshInstance3D
## Single grid patch and four flat outer strips. Visual-only, no collision/navigation.
const HALF:=16.0
const GRID:=64
const OUTER:=3500.0
var center:=Vector2.ZERO
var flat:MeshInstance3D
var mat:ShaderMaterial
var active:=false

static func height(p:Vector2,t:float,weather:float)->float:
    return (.018*sin(p.dot(Vector2(2.4,.85))+t*.94)+.013*sin(p.dot(Vector2(-1.1,3.8))-t*1.12)+.006*sin(p.dot(Vector2(4.3,-1.7))+t*1.46))*lerpf(1.,1.58,weather)

static func weight(p:Vector2,c:Vector2)->float:
    var d:Vector2=(p-c).abs()
    return 1.-smoothstep(10.,15.,maxf(d.x,d.y))

func setup(base:MeshInstance3D,material:ShaderMaterial)->void:
    flat=base;mat=material
    material_override=mat
    cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    var vs:=PackedVector3Array()
    var ix:=PackedInt32Array()
    for z in range(GRID+1):
        for x in range(GRID+1):
            vs.append(Vector3(lerpf(-HALF,HALF,float(x)/GRID),0.,lerpf(-HALF,HALF,float(z)/GRID)))
    for z in range(GRID):
        for x in range(GRID):
            var i:=z*(GRID+1)+x
            ix.append_array(PackedInt32Array([i,i+GRID+1,i+1,i+1,i+GRID+1,i+GRID+2]))
    # No overlapping surface. Outer strip boundary matches the flat patch edge.
    for rect in [Vector4(-OUTER,-OUTER,OUTER,-HALF),Vector4(-OUTER,HALF,OUTER,OUTER),Vector4(-OUTER,-HALF,-HALF,HALF),Vector4(HALF,-HALF,OUTER,HALF)]:
        var i:=vs.size()
        vs.append_array(PackedVector3Array([Vector3(rect.x,0,rect.y),Vector3(rect.z,0,rect.y),Vector3(rect.x,0,rect.w),Vector3(rect.z,0,rect.w)]))
        ix.append_array(PackedInt32Array([i,i+2,i+1,i+1,i+2,i+3]))
    var normals:=PackedVector3Array()
    normals.resize(vs.size())
    normals.fill(Vector3.UP)
    var a:=[];a.resize(Mesh.ARRAY_MAX)
    a[Mesh.ARRAY_VERTEX]=vs;a[Mesh.ARRAY_NORMAL]=normals;a[Mesh.ARRAY_INDEX]=ix
    var m:=ArrayMesh.new();m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,a);mesh=m
    extra_cull_margin=.10
    hide()

func update_view(enabled:bool,pivot:Vector3)->void:
    if enabled!=active:
        active=enabled
        visible=enabled
        flat.visible=not enabled
        mat.set_shader_parameter("geometry_detail",1. if enabled else 0.)
    if enabled:
        # Snap translation to cell spacing: no sliding pattern, phases remain world-space.
        var next:=Vector2(snappedf(pivot.x,.5),snappedf(pivot.z,.5))
        if next!=center:
            center=next
            position=Vector3(center.x,0,center.y)
            mat.set_shader_parameter("sea_center",center)
