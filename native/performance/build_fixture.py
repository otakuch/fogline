"""Build shared engine-neutral fixture from our own GLB. No external downloads."""
import pathlib,struct,json,re,base64
R=pathlib.Path(__file__).resolve().parents[1]
P=R/'godot/benchmark'
P.mkdir(exist_ok=True)
glb=(R/'godot/assets/ships/fremm_1.glb').read_bytes()
magic,version,total=struct.unpack_from('<III',glb)
assert magic==0x46546c67 and version==2 and total==len(glb)
n,kind=struct.unpack_from('<II',glb,12);doc=json.loads(glb[20:20+n]);p=20+n
bn,bkind=struct.unpack_from('<II',glb,p);binary=glb[p+8:p+8+bn]
types={5126:'f',5125:'I',5123:'H',5121:'B'};counts={'SCALAR':1,'VEC3':3}
def arr(i):
 a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];code=types[a['componentType']];count=counts[a['type']];fmt='<'+code*count
 step=v.get('byteStride',struct.calcsize(fmt));off=v.get('byteOffset',0)+a.get('byteOffset',0)
 return [k for j in range(a['count']) for k in struct.unpack_from(fmt,binary,off+j*step)]
surfaces=[]
for o in doc['meshes'][0]['primitives']:
 assert o.get('mode',4)==4
 color=doc['materials'][o['material']]['pbrMetallicRoughness']['baseColorFactor'][:3]
 surfaces.append({'vertices':arr(o['attributes']['POSITION']),'indices':arr(o['indices']),'color':color})
fixture={'schema':1,'resolution':[2560,1440],'source':'fremm_1.glb','surfaces':surfaces,'density':[12,48,96],
         'cameras':[{'ortho_height':96,'position':[0,110,40]},{'ortho_height':60,'position':[0,60,35]},{'ortho_height':26,'position':[-25,27,34]},{'ortho_height':12,'position':[-9,7,12]}],
         'layout':{'spacing':4.7,'scale':3.0,'columns':12},'sea_color':[.025,.10,.13],'background':[.08,.14,.17],
         'warmup_s':30,'measure_s':120}
(P/'fixture.json').write_text(json.dumps(fixture,separators=(',',':')))
# The original Alpha 2 embeds Three.js. Extract exact licensed library without altering original.
html=(R/'alpha2/index.html').read_text()
scripts=re.findall(r'<script(?:\s[^>]*)?>([\s\S]*?)</script\s*>',html,re.I)
assert 'Three.js Authors' in scripts[2][:250]
(R/'performance/three-alpha2.js').write_text(scripts[2])
(R/'performance/three.LICENSE').write_bytes((R/'alpha2/proto/vendor/three.LICENSE').read_bytes())
print('fixture surfaces',len(surfaces),'triangles',sum(len(o['indices'])//3 for o in surfaces))
