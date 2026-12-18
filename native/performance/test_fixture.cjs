const fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path');
const f=JSON.parse(fs.readFileSync(path.join(__dirname,'../godot/benchmark/fixture.json'),'utf8'));
const THREE=require('./three-alpha2.js');
let c=0;function check(v,m){assert(v,m);console.log('PASS',m);c++}
check(THREE.REVISION==='159','original embedded Three.js r159 loaded');
check(f.resolution.join('x')==='2560x1440','shared QHD');
check(f.cameras.length===4,'4 shared camera settings');
check(f.density.join(',')==='12,48,96','3 shared density settings');
check(f.warmup_s===30&&f.measure_s===120,'equal warmup/measurement');
let tri=0;
for(const s of f.surfaces){
 check(s.vertices.every(Number.isFinite)&&s.vertices.length%3===0,'finite XYZ surface');
 check(s.indices.length%3===0&&s.indices.every(i=>Number.isInteger(i)&&i>=0&&i<s.vertices.length/3),'valid triangle indices');
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(s.vertices,3));geo.setIndex(s.indices);tri+=geo.index.count/3
}
const expected=JSON.parse(fs.readFileSync(path.join(__dirname,'../asset_source/mesh_stats.json'),'utf8')).find(v=>v.profile==='fremm'&&v.detail===1).triangles;
check(tri===expected,'fixture triangle count matches real exported GLB: '+tri);
console.log('RESULT '+c+'/'+c);
