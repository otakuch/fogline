"""Original illustrative aircraft GLB assets. No official scale or altitude claims."""
import bpy,sys,pathlib,math,json
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from generate_ships import reset,material,mesh,cube,rod
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'godot/assets/ships'
PROFILES={'atl2':('turboprop',.88),'p8':('jet',.85),'guet':('radar',.92),'e2d':('radar',1.0),'helo':('rotor',.45)}
def ellipse(name,loc,dimensions,key,detail):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=[8,16,24][detail],ring_count=[4,8,12][detail],location=loc)
    o=bpy.context.object;o.name=name;o.dimensions=dimensions;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material(key))
    for f in o.data.polygons:f.use_smooth=True
    return o
def wing(name,outline,z,thick,key):
    n=len(outline);v=[(x,y,z-thick/2) for x,y in outline]+[(x,y,z+thick/2) for x,y in outline]
    # consistent winding via recalc
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    o=mesh(name,v,faces,key);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False)
def build(id,detail):
    reset();kind,span=PROFILES[id]
    if kind=='rotor':
        ellipse('Main cabin',(0,.10,.10),(.19,.62,.18),'super',detail)
        ellipse('Cockpit',(0,.31,.12),(.18,.22,.14),'glass',detail)
        rod('Tail boom',(0,-.12,.13),(0,-.49,.18),.027,'hull')
        rod('Rotor mast',(0,.10,.17),(0,.10,.24),.012,'metal')
        for k in range(4):
            a=k*math.pi/2
            o=cube('Main rotor blade',(math.cos(a)*.23,.10+math.sin(a)*.23,.24),(.46,.018,.006),'black');o.rotation_euler.z=a
        rod('Tail rotor',(-.06,-.49,.18),(.06,-.49,.18),.004,'metal')
        if detail:
            for x in [-.10,.10]:rod('Landing skid',(x,-.12,.028),(x,.29,.028),.009,'metal')
    else:
        ellipse('Fuselage',(0,0,.09),(.12,1,.13),'super',detail)
        ellipse('Cockpit glazing',(0,.37,.135),(.095,.13,.035),'glass',detail)
        for side in [-1,1]:
            x=side*span/2
            wing('Main wing',[(0,.16),(x,.01),(x,-.10),(0,-.11)],.065,.014,'hull')
            wing('Tailplane',[(0,-.30),(side*.19,-.36),(side*.19,-.42),(0,-.43)],.13,.010,'hull')
            for pos in ([.22] if kind=='jet' else [.14,.27] if kind=='turboprop' else [.20]):
                xx=side*pos
                ellipse('Engine nacelle',(xx,.045,.045),(.073,.21,.062),'hull',detail)
                if kind!='jet':
                    rod('Propeller blade',(xx-.076,.155,.05),(xx+.076,.155,.05),.005,'black')
                    rod('Propeller blade',(xx,.155,-.026),(xx,.155,.126),.005,'black')
                elif detail:ellipse('Intake',(xx,.15,.045),(.054,.012,.05),'glass',detail)
        # upright vertical tail
        v=[(-.008,-.36,.12),(-.008,-.43,.30),(-.008,-.49,.12),(.008,-.36,.12),(.008,-.43,.30),(.008,-.49,.12)]
        mesh('Vertical fin',v,[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],'hull')
        if kind=='radar':
            rod('Radar support',(0,0,.14),(0,0,.22),.012,'metal')
            ellipse('Radar disc',(0,0,.24),(.42,.42,.045),'hull',detail)
        if detail:
            for side in [-1,1]:
                for j in range(7):
                    ellipse('Window',(side*.058,.22-j*.045,.10),(.009,.013,.014),'glass',0)
            rod('Antenna',(0,-.16,.155),(0,-.18,.19),.004,'metal')
    bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=bpy.context.selected_objects[0];bpy.ops.object.join();o=bpy.context.object;o.name=id+'_LOD'+str(detail);bpy.ops.object.origin_set(type='ORIGIN_CURSOR',center='MEDIAN')
    o.data.calc_loop_triangles()
    return len(o.data.loop_triangles)
stats=[]
for id in PROFILES:
    for detail in range(3):
        tris=build(id,detail);f=OUT/f'{id}_{detail}.glb';bpy.ops.export_scene.gltf(filepath=str(f),export_format='GLB',export_apply=True,export_yup=True)
        stats.append({'profile':id,'detail':detail,'triangles':tris,'bytes':f.stat().st_size})
(ROOT/'asset_source/air_stats.json').write_text(json.dumps(stats,indent=2))
