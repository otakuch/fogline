'use strict';
const assert=require('node:assert/strict'),engine=require('./engine.cjs'),{run}=require('./headless-harness.cjs');
let n=0;function ck(b,m){assert(b,m);console.log('PASS',m);n++}
const cases=['hc','asw','c4','rescue','jointrelief','jointreliefplus'].flatMap(m=>['FR','US'].map(c=>[m,c])).concat(['i5','aircombat','airweather','jointair'].map(m=>[m,'US']));
const raw=()=>JSON.parse(run('JSON.stringify(S.units.map(u=>({id:u.id,x:u.x,y:u.y,path:u.path,sp:u.sp||0,hd:u.hd??null,role:u.nativeOpeningRole||null,fuel:u.fuel,ready:u.ready,domain:UT[u.type].sub?"sub":UT[u.type].air?"air":"sea",fixed:!!UT[u.type].fixed})))'));
for(const [m,c] of cases)for(const seed of [101,102]){
 const key=m+' '+c+' '+seed;engine.start(m,c,seed);const a=raw(),s=engine.snapshot();
 ck(s.time===0&&s.paused&&engine.advance(60).done===0&&JSON.stringify(raw())===JSON.stringify(a),key+' briefing freeze');
 ck(a.some(u=>u.role&&u.path.length&&u.sp>0)&&a.every(u=>!u.role||u.path.length&&u.sp>0&&Number.isFinite(u.hd)),key+' coherent underway state');
 ck(a.every(u=>!(u.fixed||u.ready>0)||!u.role&&!u.path.length),key+' unavailable and fixed untouched');
 ck(new Set(a.map(u=>u.id)).size===a.length,key+' no duplicates');
 ck(run('S.units.filter(u=>u.nativeOpeningRole&&(UT[u.type].naval||UT[u.type].dom==="sea")).every(u=>{let p=u;return seaAt(u.x,u.y)&&u.path.every(q=>{const ok=seaAt(q.x,q.y)&&navLos(p.x,p.y,q.x,q.y,0,0);p=q;return ok})&&(!UT[u.type].sub||__silentRouteSafe(u,u.path))})'),key+' complete maritime routes valid');
 ck(run('S.units.filter(u=>u.nativeOpeningRole&&UT[u.type].air&&u.base).every(u=>u.fuel>__airReserve(u))'),key+' aircraft retain return reserve');
 ck(run('(()=>{const l=S.units.filter(u=>u.nativeOpeningRole);return l.every((u,i)=>l.slice(i+1).every(v=>!!UT[u.type].air!==!!UT[v.type].air||!!UT[u.type].sub!==!!UT[v.type].sub||dist(u,v)>=19.99))})()'),key+' same domain separation');
 if(m==='hc'){ck(run('S.hc.state==="underway"&&S.hc.t0<=S.t-5'),key+' convoy already underway');ck(run('S.units.filter(u=>u.nativeOpeningRole&&(UT[u.type].naval||UT[u.type].dom==="sea")).every(u=>dist(u,S.convoy)<300)'),key+' convoy proximity');}
 if(m==='asw')ck(run('S.units.filter(u=>u.nativeOpeningRole&&u.nativeOpeningRole==="veille_zone").every(u=>dist(u,S.objs.find(o=>o.k==="patrol").zone)<300)'),key+' patrol area proximity');
 if(m.startsWith('jointrelief'))ck(run('(()=>{const j=S.nativeJoint,u=S.units.find(u=>u.id===j.carrier);return u.nativeOpeningRole==="transit_secours"&&dist(u,j.coast.sea)>6&&dist(u.path.at(-1),j.coast.sea)<5&&dist(u,j.team.point)<.01})()'),key+' actual carrier approaches transfer, team aboard');
 ck(s.airCombat?.tracks.length===0||!s.airCombat,key+' no initially revealed air contacts');
 ck(!run('__openingApply()')&&JSON.stringify(raw())===JSON.stringify(a),key+' idempotent');
 engine.start(m,c,seed);ck(JSON.stringify(raw())===JSON.stringify(a),key+' deterministic restart');
 while(engine.snapshot().pendingCrisis)engine.intent({action:'crisis_ack',crisis:engine.snapshot().pendingCrisis});
 engine.intent({action:'pause',enabled:false});engine.advance(60);
 const b=raw();ck(a.some(u=>u.role&&b.some(v=>v.id===u.id&&Math.hypot(u.x-v.x,u.y-v.y)>.2)),key+' actual motion after resume');
 ck(run('S.units.filter(u=>u.nativeOpeningRole&&(UT[u.type].naval||UT[u.type].dom==="sea")).every(u=>seaAt(u.x,u.y))'),key+' movement remains in sea');
}
console.log('RESULT '+n+'/'+n);
