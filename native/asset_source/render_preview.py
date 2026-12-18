"""Render exported GLB assets on a studio sea plane (Blender CPU; not gameplay)."""
import bpy,pathlib,math
from mathutils import Vector
ROOT=pathlib.Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for model,pos,angle in [('fremm',(-.76,.46,0),-.20),('floreal',(0,.46,0),.10),('ddg',(.76,.46,0),-.13),('lcs',(-.38,-.75,0),.10),('humanitarian',(.40,-.75,0),-.12)]:
    bpy.ops.import_scene.gltf(filepath=str(ROOT/'godot/assets/ships'/f'{model}_2.glb'))
    for o in bpy.context.selected_objects:
      if not o.parent:o.location=Vector(pos);o.rotation_euler.z=angle
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.002));o=bpy.context.object
m=bpy.data.materials.new('Studio sea');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
bs=n.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.014,.055,.072,1);bs.inputs['Roughness'].default_value=.31;bs.inputs['Metallic'].default_value=.2
tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=70;tex.inputs['Detail'].default_value=3
bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.18;bump.inputs['Distance'].default_value=.008;l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],bs.inputs['Normal']);o.data.materials.append(m)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.light_add(type='AREA',location=(-3,-1,5));o=bpy.context.object;o.data.energy=650;o.data.shape='DISK';o.data.size=4;aim(o,(0,0,0))
bpy.ops.object.light_add(type='AREA',location=(3,2,2));o=bpy.context.object;o.data.energy=350;o.data.color=(.57,.79,1);o.data.size=4;aim(o,(0,0,0))
bpy.ops.object.camera_add(location=(2.4,-3.3,4.0));o=bpy.context.object;aim(o,(0,0,0));o.data.type='ORTHO';o.data.ortho_scale=3.10;s=bpy.context.scene;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=24;s.cycles.use_denoising=False
s.world.color=(.18,.18,.18);s.render.resolution_x=1440;s.render.resolution_y=1000;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.filepath=str(ROOT/'previews'/'FOGLINE-Naval-Assets-Preview.png');s.render.threads_mode='FIXED';s.render.threads=4
bpy.ops.render.render(write_still=True)
