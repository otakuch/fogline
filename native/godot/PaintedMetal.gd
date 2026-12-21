extends RefCounted
## Original shared tile maps; application only for medium/high-detail visible assets.
static var cache: Dictionary={}
const MAP_ROOT="res://assets/materials/"
const PAINT=["hull","super","deck","waterline"]
static func apply(root: Node) -> int:
    var count:=0
    if root is MeshInstance3D and root.mesh!=null:
        for i in root.mesh.get_surface_count():
            var original:Material=root.mesh.surface_get_material(i)
            if not original is StandardMaterial3D:continue
            var name:=original.resource_name.to_lower()
            if not PAINT.has(name):continue
            var key:=name+str(original.albedo_color)+str(original.metallic)
            if not cache.has(key):
                var m:StandardMaterial3D=original.duplicate()
                m.albedo_texture=load(MAP_ROOT+"paint_albedo.png")
                m.roughness_texture=load(MAP_ROOT+"paint_roughness.png")
                m.roughness_texture_channel=BaseMaterial3D.TEXTURE_CHANNEL_RED
                m.roughness=1.0
                m.normal_enabled=true
                m.normal_texture=load(MAP_ROOT+"paint_normal.png")
                m.normal_scale=.065
                m.uv1_triplanar=true
                m.uv1_scale=Vector3(2.5,2.5,2.5)
                cache[key]=m
            root.set_surface_override_material(i,cache[key])
            count+=1
    for child in root.get_children():count+=apply(child)
    return count
