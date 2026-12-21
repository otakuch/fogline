"""Original normalized naval meshes. No source artwork or technical schematics.
Blender 4.3; bow +Y, up +Z; glTF converts bow to Godot -Z.
Representative visual assets only; dimensions are art proportions, not specs.
"""
import bpy, math, sys, pathlib
from mathutils import Vector
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'godot/assets/ships'
OUT.mkdir(parents=True,exist_ok=True)
PALETTE={
'hull':((.27,.34,.36,1),.23,.56),'waterline':((.075,.095,.105,1),.12,.68),
'deck':((.115,.17,.18,1),.05,.82),'super':((.43,.49,.50,1),.21,.63),
'glass':((.035,.10,.13,1),.2,.22),'mark':((.82,.83,.72,1),.05,.76),
'metal':((.27,.30,.31,1),.62,.42),'cargo1':((.30,.16,.12,1),.10,.76),
'cargo2':((.17,.28,.30,1),.1,.76),'cargo3':((.39,.38,.28,1),.08,.77),
'black':((.035,.05,.06,1),.12,.7),'red':((.42,.09,.07,1),.1,.55)
}
M={}
def reset():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def material(key):
    if key not in M:
        c,m,r=PALETTE[key]; mat=bpy.data.materials.new(key);mat.use_nodes=True
        bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=c;bs.inputs['Metallic'].default_value=m;bs.inputs['Roughness'].default_value=r
        mat.diffuse_color=c;M[key]=mat
    return M[key]
def mesh(name,verts,faces,key):
    m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.data.materials.append(material(key))
    return o
def cube(name,loc,dim,key,bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material(key))
    if bevel:
        b=o.modifiers.new('Edge radius','BEVEL');b.width=bevel;b.segments=2
        bpy.ops.object.modifier_apply(modifier=b.name)
        n=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');bpy.ops.object.modifier_apply(modifier=n.name)
    return o
def trapezoid(name,loc,dim,key,top_scale=(.77,.84),detail=0):
    x,y,z=loc;w,l,h=dim;tx,ty=top_scale
    verts=[(x+sx*w*.5,y+sy*l*.5,z-h*.5) for sx,sy in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    verts += [(x+sx*w*.5*tx,y+sy*l*.5*ty,z+h*.5) for sx,sy in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    o=mesh(name,verts,[(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],key)
    if detail:
        bpy.context.view_layer.objects.active=o
        mod=o.modifiers.new('Soft edges','BEVEL');mod.width=.0018;mod.segments=2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return o

def rod(name,a,b,r,key,vertices=8):
    a,b=Vector(a),Vector(b);d=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=d.length,location=(a+b)/2)
    o=bpy.context.object;o.name=name;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(material(key));return o
def hull(beam,deck,detail,cat=False):
    # Sectioned hull: continuous tapered bow, stern transom, flared upper sides.
    sections=[(-.5,.36),(-.46,.83),(-.32,1),(.03,1),(.25,.91),(.38,.66),(.46,.29),(.5,.015)]
    if detail==0: sections=[sections[i] for i in [0,2,4,6,7]]
    for off,bscale in ([(-beam*.31,.44),(beam*.31,.44)] if cat else [(0,1)]):
      rings=[]
      for y,w in sections:
        half=beam*.5*w*bscale
        rings.append([(off-half*.36,y,-.021),(off-half*.80,y,-.012),(off-half*.96,y,.002),(off-half,y,deck),(off+half,y,deck),(off+half*.96,y,.002),(off+half*.80,y,-.012),(off+half*.36,y,-.021)])
      v=[p for ring in rings for p in ring];faces=[]
      for i in range(len(rings)-1):
        for j in range(8):faces.append((i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j))
      faces += [tuple(reversed(range(8))),tuple(range((len(rings)-1)*8,len(rings)*8))]
      o=mesh('Flared hull',v,faces,'hull');o.data.materials.append(material('waterline'));o.data.materials.append(material('deck'))
      for f in o.data.polygons:
        if f.index<(len(rings)-1)*8:
          j=f.index%8;f.material_index=2 if j==3 else 1 if j in [0,6,7] else 0
      # Recalculate consistent outward normals, preserve faceted plating.
      bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False)
    if cat: cube('Connecting deck',(0,-.06,deck-.005),(beam*.9,.77,.018),'deck',.004 if detail else 0)

PROFILES={
'fremm':(.143,.04,'frigate'), 'floreal':(.135,.045,'patrol'), 'ddg':(.136,.05,'destroyer'),
'lcs':(.158,.045,'lcs_freedom'), 'humanitarian':(.18,.052,'cargo')
}
def build(profile,detail):
    reset();beam,deck,kind=PROFILES[profile];bev=.0025 if detail>=1 else 0
    hull(beam,deck,detail,kind=='catamaran')
    def b(n,x,y,z,w,l,h,k):return cube(n,(x,y,z),(w,l,h),k,bev)
    def t(n,x,y,z,w,l,h,k,top=(.77,.84)):return trapezoid(n,(x,y,z),(w,l,h),k,top,detail)
    if kind=='cargo':
        b('Accommodation',0,-.35,deck+.057,beam*.76,.13,.114,'super')
        b('Bridge',0,-.32,deck+.121,beam*.83,.085,.023,'glass')
        b('Funnel',0,-.395,deck+.143,.035,.035,.052,'hull')
        colors=['cargo1','cargo2','cargo3']
        for j in range(6 if detail else 3):
            y=-.16+j*(.086 if detail else .17)
            for i in range(3 if detail else 1):
                x=(i-1)*beam*.24 if detail else 0
                for layer in range(2 if detail else 1):
                    b('Cargo module',x,y,deck+.015+layer*.03,beam*.21 if detail else beam*.68,.076 if detail else .15,.029,colors[(i+j+layer)%3])
                    if detail==2:
                        for k in range(4):b('Container ribs',x,y-.027+k*.018,deck+.015+layer*.03,beam*.222,.0014,.029,'metal')
    else:
        bridge_y=.10 if kind!='patrol' else .18
        t('Forward deckhouse',0,bridge_y,deck+.038,beam*.82,.24,.076,'super',(.73,.88) if kind!='patrol' else (.95,.93))
        t('Bridge upper',0,bridge_y+.033,deck+.087,beam*.70,.104,.029,'super',(.89,.84))
        b('Bridge glazing',0,bridge_y+.078,deck+.089,beam*.68,.013,.012,'glass')
        t('Aft deckhouse',0,-.16,deck+.034,beam*.78,.16,.068,'super',(.84,.90))
        if kind=='destroyer':
            t('Raised mid superstructure',0,-.045,deck+.078,beam*.66,.14,.075,'super',(.84,.80))
            b('Aft funnel',0,-.135,deck+.087,beam*.42,.067,.041,'hull')
        elif kind=='patrol':
            b('Raised funnel',0,-.045,deck+.08,beam*.44,.07,.07,'hull')
        else:
            t('Tapered central tower',0,-.015,deck+.098,beam*.48,.085,.126,'super',(.52,.57))
        # Painted deck lines; material-only visual features, no combat simulation.
        b('Flight deck',0,-.376,deck+.002,beam*.84,.19,.003,'deck')
        if detail:
            for x in [-beam*.32,beam*.32]:
                b('Deck guide',x,-.375,deck+.004,.002,.147,.0015,'mark')
            for y in [-.44,-.31]:b('Deck boundary',0,y,deck+.004,beam*.64,.002,.0015,'mark')
            b('Deck center',0,-.375,deck+.004,.002,.07,.0015,'mark')
            b('Windows port',-beam*.32,bridge_y+.025,deck+.089,.002,.078,.012,'glass')
            b('Windows starboard',beam*.32,bridge_y+.025,deck+.089,.002,.078,.012,'glass')
            t('Deck service housing',0,.345,deck+.015,beam*.40,.065,.03,'super',(.53,.60))
            b('Hangar door',0,-.243,deck+.028,beam*.53,.003,.048,'hull')
            for i in range(5):
                b('Hangar seams',0,-.245,deck+.011+i*.008,beam*.52,.001,.001,'metal')
            for x in [-beam*.36,beam*.36]:
                for i in range(3):
                    b('Side ventilation',x,-.12+i*.018,deck+.027,.002,.013,.012,'black')
                b('Rescue locker',x,.006,deck+.019,.012,.040,.026,'metal')
    if detail:
        z=deck+.15 if kind!='cargo' else deck+.15;y=0 if kind!='cargo' else -.34
        rod('Main mast',(0,y,z),(0,y,z+.065),.004,'metal')
        rod('Cross arm',(-beam*.24,y,z+.041),(beam*.24,y,z+.041),.0025,'metal')
        b('Navigation panel',0,y,z+.049,beam*.33,.018,.012,'glass')
        if detail==2:
            for x in [-beam*.17,beam*.17]:
                rod('Mast support',(x,y-.014,z-.022),(0,y,z+.041),.0015,'metal')
            rod('Thin antenna',(0,y,z+.065),(0,y,z+.11),.0011,'metal')
            for side in [-1,1]:
                b('Signal array',side*beam*.20,y,z+.035,.018,.009,.012,'glass')
                rod('Secondary antenna',(side*beam*.17,y-.04,z-.025),(side*beam*.17,y-.04,z+.013),.0011,'metal')
            # Rail sections on exposed deck, not extending beyond hull.
            for x in [-beam*.43,beam*.43]:
                for yy in [-.38,-.29,-.20,.24,.33]:
                    rod('Stanchion',(x,yy,deck),(x,yy,deck+.012),.0011,'metal',6)
                for a,c in [(-.38,-.20),(.24,.33)]:rod('Rail',(x,a,deck+.012),(x,c,deck+.012),.001,'metal',6)
            for x in [-beam*.29,beam*.29]:
                b('Service locker',x,.245,deck+.009,.016,.026,.018,'metal')
                b('Deck bollard',x,-.29,deck+.006,.009,.012,.012,'black')
    # Join to one object with material surfaces (avoid hundreds of submissions).
    bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=bpy.context.selected_objects[0];bpy.ops.object.join()
    o=bpy.context.object;o.name=profile+'_LOD'+str(detail)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR',center='MEDIAN')
    return o
def main():
  import json
  selected=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(PROFILES)
  if not selected or any(p not in PROFILES for p in selected):raise ValueError('Unknown profile')
  statsfile=ROOT/'asset_source/mesh_stats.json'
  stats=[x for x in json.loads(statsfile.read_text()) if x['profile'] not in selected] if statsfile.exists() else []
  for profile in selected:
    for detail in range(3):
      o=build(profile,detail);o.data.calc_loop_triangles();tris=len(o.data.loop_triangles)
      file=OUT/f'{profile}_{detail}.glb'
      bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_apply=True,export_yup=True)
      stats.append({'profile':profile,'detail':detail,'triangles':tris,'bytes':file.stat().st_size})
  statsfile.write_text(json.dumps(stats,indent=2))
if __name__=='__main__':main()
