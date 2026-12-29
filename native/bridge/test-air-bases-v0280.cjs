'use strict';
const assert=require('node:assert/strict'),e=require('./engine.cjs'),{run}=require('./headless-harness.cjs');let n=0,id;
const ck=(b,m)=>{assert(b,m);console.log('PASS',m);n++};const s=()=>e.snapshot(),a=d=>e.intent(d);
function tick(seconds){for(let j=0;j<seconds;j++){while(s().pendingCrisis)assert(a({action:'crisis_ack',crisis:s().pendingCrisis}).ok);e.advance(60);}}
function start(m,c,seed=101){e.start('airpolice-'+m,c,seed);id=s().selectedUnit;}
function select(type){id=s().units.find(u=>u.type===type&&u.air?.baseId).id;assert(a({action:'select',unit:id}).ok);}
const order=(k,extra={})=>a({action:'unit_order',unit:id,run:s().runId,option:'airbase:'+k,...extra});
const unit=()=>s().units.find(u=>u.id===id);
const wait=(p,seconds=70)=>{for(let i=0;i<seconds&&!p();i++)tick(1);return p();};
for(const [m,c] of [['i5','US'],['asw','FR'],['hc','FR'],['hc','US'],['c5','US'],['a4','US'],['e5','US'],['m4','US']]){
 start(m,c);const b=s().airBases;ck(b.bases.length>0&&b.bases.every(x=>x.source&&x.point.x>0&&x.point.y>0),m+' '+c+' public geographic catalogue');
 const ids=b.bases.flatMap(x=>x.aircraft.map(y=>y.id));ck(ids.length>0&&new Set(ids).size===ids.length,m+' inventory unique');
 ck(b.bases.every(x=>x.aircraft.every(y=>y.phase==='stationed'))&&b.track===null,m+' initially stationed; no contact disclosure');
 ck(run('S.units.filter(u=>u.nativeAirBase).every(u=>!usable(u)&&!u.path.length&&!seaPt(u.x,u.y))'),m+' aircraft parked, sensors inactive, land point');
 ck(!order('escort').ok,m+' refuse escort without public report');
}
for(const type of ['fighter','recon']){
 start('i5','US');select(type);const stock=unit().defense.stock;
 ck(!order('watch',{run:-1}).ok,'stale session refused '+type);
 ck(order('watch').ok&&unit().air.phase==='preparing','preparation '+type);
 ck(!order('watch').ok,'duplicate refused '+type);
 ck(e.advance(600).done===0,'pause preparation '+type);
 ck(order('cancel').ok&&unit().air.phase==='stationed','cancel preparation '+type);
 a({action:'pause',enabled:false});tick(4);
 ck(s().airBases.track.classification==='unknown'&&!('cause' in s().airBases),'unknown contact publicly reported '+type);
 ck(order('escort').ok,'escort assigned '+type);
 ck(wait(()=>unit().air.phase==='transit'),'actual takeoff '+type);
 const departure={x:unit().x,y:unit().y};
 ck(wait(()=>unit().air.phase==='escort'),'actual contact reached '+type);
 ck(Math.hypot(unit().x-departure.x,unit().y-departure.y)>10,'movement not teleport '+type);
 ck(wait(()=>s().airBases.completed),'escorted '+type);
 ck(wait(()=>unit().air.phase==='service'),'return and service '+type);
 ck(wait(()=>unit().air.phase==='stationed'),'same aircraft available '+type);
 ck(unit().defense.stock===stock,'escort no weapons '+type);
 ck(!order('escort').ok,'closed report cannot be farmed '+type);
}
start('i5','US',102);select('recon');a({action:'pause',enabled:false});tick(4);ck(order('recon').ok,'recon order');
ck(wait(()=>s().airBases.track.identified),'contact observed');ck(s().airBases.track.classification==='suspect'&&!s().airBases.completed,'noncooperative is not hostile or successful escort');
start('i5','US');select('fighter');a({action:'pause',enabled:false});tick(4);ck(order('watch').ok,'watch launches');ck(wait(()=>unit().air.phase==='transit'),'watch in flight');ck(order('return').ok,'manual recall');ck(wait(()=>unit().air.phase==='stationed'),'recall recovers aircraft');
start('i5','US');select('fighter');run('S.units.find(u=>u.type==="fighter").fuel=1');ck(!order('watch').ok,'fuel gate');
e.start('asw','FR',101);ck(s().airBases===null,'legacy ASM untouched');
console.log('RESULT '+n+'/'+n);
