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
'hull':((.135,.19,.205,1),.22,.62),'waterline':((.035,.051,.056,1),.1,.72),
'deck':((.069,.102,.107,1),.04,.83),'super':((.245,.30,.31,1),.15,.62),
'glass':((.035,.10,.13,1),.2,.22),'mark':((.82,.83,.72,1),.05,.76),
'metal':((.27,.30,.31,1),.62,.42),'cargo1':((.30,.16,.12,1),.10,.76),
'cargo2':((.17,.28,.30,1),.1,.76),'cargo3':((.39,.38,.28,1),.08,.77),
'black':((.016,.025,.029,1),.12,.7),'red':((.42,.09,.07,1),.1,.55),
'edge':((.33,.39,.39,1),.23,.63),'panel':((.11,.16,.17,1),.3,.55),'rubber':((.025,.032,.033,1),.05,.84),'safety':((.52,.38,.15,1),.1,.66), 'green':((.055,.33,.23,1),.2,.35)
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
    if detail==2:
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
    sections=[(-.5,.50),(-.475,.84),(-.41,.97),(-.25,1),(.04,1),(.24,.94),(.33,.79),(.40,.58),(.46,.29),(.5,.015)]
    if detail==2:
        # Finer stations only at hero LOD; not engineering/shipyard dimensions.
        sections=[(-.5,.36),(-.48,.61),(-.46,.83),(-.42,.94),(-.32,1),(-.14,1),(.03,1),(.17,.96),(.25,.91),(.32,.79),(.38,.66),(.43,.45),(.46,.29),(.485,.10),(.5,.015)]
    if detail==0: sections=[sections[i] for i in [0,2,4,6,9]]
    for off,bscale in ([(-beam*.31,.44),(beam*.31,.44)] if cat else [(0,1)]):
      rings=[]
      for y,w in sections:
        half=beam*.5*w*bscale
        sheer=deck+max(0,y-.30)*.075
        rings.append([(off-half*.36,y,-.021),(off-half*.80,y,-.012),(off-half*.96,y,.002),(off-half,y,sheer),(off+half,y,sheer),(off+half*.96,y,.002),(off+half*.80,y,-.012),(off+half*.36,y,-.021)])
      v=[p for ring in rings for p in ring];faces=[]
      for i in range(len(rings)-1):
        for j in range(8):faces.append((i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j))
      faces += [tuple(reversed(range(8))),tuple(range((len(rings)-1)*8,len(rings)*8))]
      o=mesh('Flared hull',v,faces,'hull');o.data.materials.append(material('waterline'));o.data.materials.append(material('deck'))
      for f in o.data.polygons:
        if f.index<(len(rings)-1)*8:
          j=f.index%8;f.material_index=2 if j==3 else 1 if j in [0,1,5,6,7] else 0
      # Recalculate consistent outward normals, preserve faceted plating.
      bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False)
    if cat: cube('Connecting deck',(0,-.06,deck-.005),(beam*.9,.77,.018),'deck',.004 if detail else 0)

PROFILES={
'fremm':(.143,.04,'frigate'), 'floreal':(.135,.045,'patrol'), 'ddg':(.136,.05,'destroyer'),
'lcs':(.158,.045,'lcs_freedom'), 'humanitarian':(.18,.052,'cargo')
}
def build(profile,detail):
    reset();beam,deck,kind=PROFILES[profile];bev=.0018 if detail==2 else 0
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
        bridge_y={'frigate':.115,'destroyer':.14,'patrol':.18,'lcs_freedom':.105}[kind]
        main_len={'frigate':.25,'destroyer':.24,'patrol':.175,'lcs_freedom':.30}[kind]
        main_h={'frigate':.069,'destroyer':.085,'patrol':.086,'lcs_freedom':.059}[kind]
        t('Forward deckhouse',0,bridge_y,deck+main_h*.5,beam*.82,main_len,main_h,'super',(.73,.88) if kind!='patrol' else (.95,.93))
        t('Bridge upper',0,bridge_y+.033,deck+.087,beam*.70,.104,.029,'super',(.89,.84))
        b('Bridge glazing',0,bridge_y+.078,deck+.089,beam*.68,.013,.012,'glass')
        if detail:
            for i in range(7):
                b('Bridge window frames',(i-3)*beam*.092,bridge_y+.086,deck+.089,.0016,.003,.014,'edge')
            b('Bridge brow',0,bridge_y+.077,deck+.102,beam*.71,.022,.005,'edge')
        t('Aft deckhouse',0,-.16,deck+.034,beam*.78,.16,.068,'super',(.84,.90))
        if kind=='destroyer':
            t('Raised mid superstructure',0,-.045,deck+.078,beam*.66,.14,.075,'super',(.84,.80))
            b('Aft funnel',0,-.135,deck+.087,beam*.42,.067,.041,'hull')
        elif kind=='patrol':
            b('Raised funnel',0,-.045,deck+.08,beam*.44,.07,.07,'hull')
        elif kind=='lcs_freedom':
            t('Low angular signature',0,-.012,deck+.075,beam*.56,.15,.105,'super',(.48,.75))
            t('Aft stepped funnel',0,-.145,deck+.078,beam*.44,.065,.044,'hull',(.60,.78))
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
            t('Deck service housing',0,.345,deck+.008 if detail==2 else deck+.015,beam*.40,.065,.016 if detail==2 else .03,'super',(.70,.80))
            b('Hangar door',0,-.243,deck+.028,beam*.53,.003,.048,'hull')
            for i in range(5):
                b('Hangar seams',0,-.245,deck+.011+i*.008,beam*.52,.001,.001,'metal')
            for x in [-beam*.36,beam*.36]:
                for i in range(3):
                    b('Side ventilation',x,-.12+i*.018,deck+.027,.002,.013,.012,'black')
                b('Rescue locker',x,.006,deck+.019,.012,.040,.026,'metal')
    if detail:
        z=deck+(.141 if kind=='lcs_freedom' else .15);y=0 if kind!='cargo' else -.34
        rod('Main mast',(0,y,z),(0,y,z+.065),.004,'metal')
        rod('Cross arm',(-beam*.24,y,z+.041),(beam*.24,y,z+.041),.0025,'metal')
        if detail<2:b('Navigation panel',0,y,z+.049,beam*.33,.018,.012,'glass')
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
    if detail:
        # Original artist-authored surface fittings and trims. No working equipment.
        for side in (-1,1):
            # Longitudinal rubbing strips follow the parallel midship body.
            b('Hull sheer strake',side*beam*.493,-.045,deck-.008,.002,.48,.005,'edge')
            b('Waterline belt',side*beam*.479,-.045,.007,.002,.48,.005,'black')
            for j in range(6 if detail==2 else 3):
                y=-.21+j*(.075 if detail==2 else .15)
                b('Side access panel',side*beam*.489,y,deck-.019,.002,.013,.011,'panel')
            for y in (-.31,.24):
                b('Service bollard',side*beam*.33,y,deck+.009,.010,.012,.014,'black')
            if kind!='cargo':
                b('Navigation lamp',side*beam*.35,bridge_y+.029,deck+.110,.006,.008,.006,'red' if side<0 else 'green')
                b('Walkway trim',side*beam*.425,-.045,deck+.004,.002,.34,.002,'mark')
                for j in range(4):
                    b('Panel seam',side*beam*.368,-.17+j*.034,deck+.038,.002,.0015,.028,'panel')
                for j in range(5 if detail==2 else 2):
                    b('Air grille',side*beam*.362,-.13+j*.009,deck+.060,.004,.004,.017,'black')
                b('Utility recess',side*beam*.34,-.052,deck+.023,.011,.061,.027,'panel')
                t('Covered service boat',side*beam*.39,-.052,deck+.033,.019,.053,.019,'edge',(.65,.75))
                b('Aft deck safety strip',side*beam*.39,-.375,deck+.005,.004,.135,.002,'safety')
                for y in (-.37,-.35,-.33):
                    b('Deck tie-down',side*beam*.21,y,deck+.004,.005,.005,.002,'metal')
            else:
                rod('Cargo handrail',(side*beam*.45,-.11,deck+.013),(side*beam*.45,.27,deck+.013),.0014,'metal',6)
                b('Bridge aft trim',side*beam*.36,-.35,deck+.105,.006,.12,.012,'edge')
        if kind!='cargo':
            # Raised service platforms, stack caps, ring marking and fine roof trim.
            if detail<2:t('Foredeck angular fairing',0,.336,deck+.029,beam*.37,.060,.044,'super',(.59,.62))
            b('Fairing base',0,.336,deck+.008,beam*.43,.070,.009,'panel')
            for y in (.22,.265):
                b('Access cover',0,y,deck+.005,beam*.38,.026,.004,'panel')
                for x in (-beam*.12,0,beam*.12):
                    b('Hatch',x,y,deck+.008,beam*.10,.020,.003,'edge')
            if kind in ('destroyer','patrol','lcs_freedom'):
                b('Funnel dark crown',0,-.135 if kind!='patrol' else -.045,deck+(.112 if kind!='patrol' else .117),beam*.34,.046,.006,'black')
            # original landing guide: segmented circle, not an actual insignia
            for j in range(12):
                a=j*math.tau/12
                c=a+.36
                r=beam*.26
                rod('Landing arc',(r*math.cos(a),-.375+r*math.sin(a),deck+.005),(r*math.cos(c),-.375+r*math.sin(c),deck+.005),.0013,'mark',5)
            if detail==2:
                for side in (-1,1):
                    for y in (.16,.20):
                        b('Small deck cabinet',side*beam*.42,y,deck+.014,.008,.023,.024,'edge')
                    for j in range(5):
                        yy=-.38+j*.041
                        rod('Fine rail support',(side*beam*.40,yy,deck+.002),(side*beam*.40,yy,deck+.014),.00075,'metal',5)
                for y in (-.08,-.03,.01):
                    rod('Roof aerial',(beam*.16,y,deck+.10),(beam*.16,y,deck+.155),.0007,'metal',5)
        else:
            b('Bridge brow',0,-.28,deck+.138,beam*.85,.017,.007,'edge')
            for j in range(9):b('Bridge mullion',(j-4)*beam*.084,-.276,deck+.121,.002,.006,.021,'edge')
            b('Stack crown',0,-.395,deck+.171,.036,.035,.006,'black')
            if detail==2:
                for y in (-.22,.34):
                    rod('Cargo service tower',(0,y,deck),(0,y,deck+.11),.005,'edge')
                    rod('Cargo boom',(0,y,deck+.10),(beam*.28,y+.06,deck+.066),.003,'metal')
    if detail==2:
        # Fine fittings are representational, not technical schematics.
        for side in (-1,1):
            # Bow guard follows the flared hull and sheer rather than a straight floating rail.
            rail=[]
            for yy,w in [(0.245,.93),(.27,.88),(.30,.83),(.33,.79),(.36,.70),(.40,.58),(.43,.43),(.46,.29)]:
                x=side*beam*.48*w
                zz=deck+max(0,yy-.30)*.075
                rod('Bow guard post',(x,yy,zz),(x,yy,zz+.010),.00065,'metal',6)
                rail.append((x,yy,zz+.010))
            for a,c in zip(rail,rail[1:]):
                rod('Bow guard upper rail',a,c,.00058,'metal',6)
                rod('Bow guard lower rail',(a[0],a[1],a[2]-.0045),(c[0],c[1],c[2]-.0045),.00048,'metal',5)
            if kind!='cargo':
                # Finer side access lines / ladder and representative deck equipment.
                xx=side*beam*.373
                for yy in (-.185,-.11,.025,.102,.15):
                    b('Raised edge panel',xx,yy,deck+.037,.002,.023,.023,'panel')
                    b('Access handle',xx*1.013,yy+.005,deck+.036,.0025,.0014,.006,'edge')
                for k in range(6):
                    rod('Ladder rung',(xx,-.18,deck+.011+k*.005),(xx,-.163,deck+.011+k*.005),.0008,'metal',6)
                for yy in (-.18,-.160):
                    rod('Ladder side',(xx,yy,deck+.010),(xx,yy,deck+.043),.0008,'metal',6)
                for j in range(5):
                    b('Walkway box',side*beam*.30,.255+j*.009,deck+.005,.008,.006,.003,'edge')
            else:
                for yy in (-.15,-.02,.11,.24):
                    b('Cargo deck service cover',side*beam*.418,yy,deck+.012,.007,.021,.022,'panel')
    if detail==2:
        # Hero-level service fittings: bevelled vents, window dividers, stairs, mooring hardware.
        for side in (-1,1):
            for yy in (-.43,-.29,.24,.31):
                x=side*beam*.39
                cube('Mooring sill',(x,yy,deck+.003),(.012,.012,.005),'metal',.0009)
                for dy in (-.003,.003):
                    rod('Mooring fitting',(x,yy+dy,deck+.004),(x,yy+dy,deck+.011),.0017,'metal',8)
            if kind!='cargo':
                by=.10 if kind!='patrol' else .18
                for j in range(7):
                    y=by-.013+j*.012
                    cube('Window mullion',(side*beam*.326,y,deck+.089),(.0023,.0018,.013),'edge',.0004)
                for yy in (-.11,.095):
                    for j in range(5):
                        cube('Vent slat',(side*beam*.34,yy+j*.003,deck+.044),(.003,.0014,.013),'black',.00025)
                for j in range(8):
                    yy=-.235+j*.0038
                    cube('Access stair',(side*beam*.34,yy,deck+.006+j*.0038),(.014,.0048,.0028),'metal',.00035)
            else:
                for yy in (-.18,.00,.18):
                    for j in range(5):
                        cube('Cargo deck grating',(side*beam*.41,yy+j*.004,deck+.0035),(.011,.0015,.002),'metal',.0003)
        if kind!='cargo':
            by=.10 if kind!='patrol' else .18
            for j in range(9):
                cube('Bridge frame',((j-4)*beam*.073,by+.085,deck+.089),(.0018,.003,.013),'edge',.0004)
            for x in (-beam*.19,beam*.19):
                cube('Roof duct',(x,by+.025,deck+.108),(.014,.029,.008),'panel',.0012)
        else:
            for j in range(9):
                cube('Cargo bridge frame',((j-4)*beam*.077,-.270,deck+.121),(.0018,.004,.021),'edge',.0004)
    # Join to one object per static body. Animated details are exported separately below.

    bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=bpy.context.selected_objects[0];bpy.ops.object.join()
    o=bpy.context.object;o.name=profile+'_LOD'+str(detail)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR',center='MEDIAN')
    if detail==2:
        # Cosmetic rotor and deck housing; animation never follows a target.
        def join_part(name,pivot,objects):
            bpy.ops.object.select_all(action='DESELECT')
            for item in objects:item.select_set(True)
            bpy.context.view_layer.objects.active=objects[0]
            if len(objects)>1:bpy.ops.object.join()
            part=bpy.context.object;part.name=name
            old_cursor=bpy.context.scene.cursor.location.copy()
            bpy.context.scene.cursor.location=pivot
            bpy.ops.object.origin_set(type='ORIGIN_CURSOR',center='MEDIAN')
            bpy.context.scene.cursor.location=old_cursor
            return part
        z=deck+(.141 if kind=='lcs_freedom' else .15);y=0 if kind!='cargo' else -.34
        radar=[cube('Radar support',(0,y,z+.053),(.018,.014,.010),'metal',.001),
               cube('Rotor blade',(0,y,z+.060),(beam*.49,.014,.010),'panel',.001),
               cube('Array face',(0,y+.008,z+.060),(beam*.43,.003,.008),'edge',.0006)]
        join_part('VisualRadar',(0,y,z+.053),radar)
        if kind!='cargo':
            piv=(0,.336,deck+.014)
            turret=[trapezoid('Deck housing',(0,.336,deck+.034),(beam*.35,.055,.038),'super',(.59,.70),2),
                    rod('Decorative tube',(0,.355,deck+.036),(0,.400,deck+.038),.0032,'metal',10),
                    cube('Housing dark panel',(0,.355,deck+.032),(.015,.005,.009),'panel',.001)]
            join_part('VisualTurret',piv,turret)
    return o
def main():
  import json, os
  lods=[int(x) for x in os.environ.get("FOGLINE_LODS","0,1,2").split(",")]
  selected=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(PROFILES)
  if not selected or any(p not in PROFILES for p in selected):raise ValueError('Unknown profile')
  statsfile=ROOT/'asset_source/mesh_stats.json'
  stats=[x for x in json.loads(statsfile.read_text()) if x['profile'] not in selected or x['detail'] not in lods] if statsfile.exists() else []
  for profile in selected:
    for detail in lods:
      o=build(profile,detail)
      tris=0
      for mesh_obj in bpy.context.scene.objects:
        if mesh_obj.type=='MESH':
          mesh_obj.data.calc_loop_triangles();tris+=len(mesh_obj.data.loop_triangles)
      file=OUT/f'{profile}_{detail}.glb'
      bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_apply=True,export_yup=True)
      stats.append({'profile':profile,'detail':detail,'triangles':tris,'bytes':file.stat().st_size})
  statsfile.write_text(json.dumps(stats,indent=2))
if __name__=='__main__':main()
