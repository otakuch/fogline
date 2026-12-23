"use strict";
const e=require('./engine.cjs'),{run}=require('./headless-harness.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');let n=0;function ck(b,l){assert(b,l);console.log('PASS',l);n++}
const act=x=>e.intent(x), snap=()=>e.snapshot(), own=id=>snap().units.find(u=>u.id===id);
function ack(){while(snap().pendingCrisis)act({action:'crisis_ack',crisis:snap().pendingCrisis})}
function order(id,option){act({action:'select',unit:id});return act({action:'unit_order',unit:id,option})}
for(const country of ['FR','US']){
 e.start('asw',country,101);ack();let s=snap(),sub=s.units.find(u=>u.underwater),ship=s.units.find(u=>u.acoustic&&u.surface),plane=s.units.find(u=>u.type==='recon');ck(sub&&ship&&plane,country+' actual combined force');
 ck(!s.tracks.some(t=>t.asw),country+' no initial hidden datum');ck(!order(plane.id,'asm:profile').ok,country+' airplane cannot stop for survey');
 ck(order(sub.id,'asm:profile').ok,country+' submarine survey order');ck(!order(sub.id,'asm:profile').ok,country+' duplicate survey rejected');
 ck(e.advance(600).done===0&&own(sub.id).acoustic.remaining===15,country+' independent pause preserves time');
 act({action:'pause',enabled:false});let steps=0,sampled=false,roles=false,contacts=0,distinct=0;
 for(let i=0;i<140&&!snap().over;i++){
  s=snap();
  if(s.pendingCrisis){let c=s.crises.find(c=>c.id===s.pendingCrisis);let a=c.actions.find(a=>a.id==='seekall'&&a.ok)||c.actions.find(a=>a.id==='facts'&&a.ok);if(a&&!a.confirmation)act({action:'crisis_action',crisis:c.id,option:a.id});ack()}
  const u=own(sub.id);if(u?.acoustic?.sample&&!sampled){sampled=true;if(country==='FR'){act({action:'select',unit:sub.id});fs.writeFileSync('godot/tests/silent-ui.json',JSON.stringify(snap()));fs.writeFileSync('godot/tests/silent-terrain.json',JSON.stringify(e.terrain()));}}
  if(s.units.some(u=>u.acoustic?.role==='search'))roles=true;
  for(const t of s.tracks.filter(t=>t.asw)){contacts++;distinct=Math.max(distinct,t.asw.sourceCount);assert.equal(t.asw.targetable,t.asw.confidence>=90);assert(!('truth' in t.asw));assert(Math.abs(t.asw.bands.reduce((a,b)=>a+b,0)+t.asw.outsideMass-1)<.01);}
  steps+=e.advance(600).done;
 }
 ck(sampled,country+' survey completed in native clock');ck(steps>0,country+' native clock progressed');
 console.log('OUTCOME',JSON.stringify({country,steps,roles,contacts,distinct,time:snap().time,over:snap().over,debrief:snap().debrief||null}));
}
e.start('asw','FR',102);ack();let s=snap(),sub=s.units.find(u=>u.underwater),id=sub.id;
ck(!own(id).acoustic.sample,'new session clears survey');ck(order(id,'asm:profile').ok&&order(id,'asm:cancel').ok&&own(id).acoustic.remaining===null,'cancel pending survey');
run('globalThis.qaSub=S.units.find(u=>UT[u.type].sub);ENV().layer={top:40,base:80,k:.7}');
ck(run('layAt(qaSub)!==null&&layAt(qaSub).base>=layAt(qaSub).top+12'),'local layer valid');
ck(run('(()=>{const L=layAt(qaSub);for(let dx=20;dx<400;dx+=20){const q={x:qaSub.x+dx,y:qaSub.y};const B=layAt(q);if(B&&B.top!==L.top)return true;}return false})()'),'same theatre has variable layer');
ck(run('(()=>{const z=layAt(qaSub);return !zWhy(qaSub,"below")&&zCmd(qaSub,"below")&&qaSub.zT===z.base+ASW.zOff})()'),'depth order uses local layer');
ck(run('!__silentDepthSafe(qaSub,qaSub,{x:-100,y:-100})'),'unsafe segment refused');
ck(run('(()=>{const z=qaSub.zT;qaSub.zT=4000;const r=__silentRouteSafe(qaSub,[{x:qaSub.x,y:qaSub.y}]);qaSub.zT=z;return !r})()'),'depth limit checks full route');
ck(run('(()=>{qaSub.nativeAcousticSample={x:qaSub.x,y:qaSub.y,at:S.t-91,layer:null};return __silentPublic(qaSub).sample===null})()'),'stale local survey removed');
ck(run('(()=>{qaSub.nativeAcousticSample={x:qaSub.x+36,y:qaSub.y,at:S.t,layer:null};return __silentPublic(qaSub).sample===null})()'),'survey invalid beyond sampled sector');
ck(run('(()=>{qaSub.seek="not_public";return __silentPublic(qaSub).contact===null})()'),'private crisis ID not leaked');
console.log('RESULT '+n+'/'+n);
