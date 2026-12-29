'use strict';
const assert=require('node:assert/strict'),e=require('./engine.cjs'),{run}=require('./headless-harness.cjs');let n=0,id;
const ck=(b,m)=>{assert(b,m);console.log('PASS',m);n++};const s=()=>e.snapshot(), a=d=>e.intent(d);
function ack(){while(s().pendingCrisis)assert(a({action:'crisis_ack',crisis:s().pendingCrisis}).ok)}
function tick(sec){for(let j=0;j<sec;j++){ack();e.advance(60)}}
function start(m,c='US',seed=101){e.start('airwing-'+m,c,seed);ack();id=s().selectedUnit;}
function select(x){id=x;assert(a({action:'select',unit:id}).ok);}
const order=(k,d={})=>a({action:'unit_order',unit:id,run:s().runId,option:k,...d});
const wing=()=>s().airWing,site=x=>wing().sites.find(b=>b.id===x),record=x=>wing().sites.flatMap(b=>b.aircraft).find(a=>a.id===x);
const wait=(p,max=160)=>{for(let i=0;i<max&&!p();i++)tick(1);return p();};
const resume=()=>a({action:'pause',enabled:false});
for(const [m,c] of [['i5','US'],['asw','FR'],['a4','US'],['a4','FR'],['e6','US'],['e6','FR']]){
 start(m,c);const w=wing(),all=w.sites.flatMap(b=>b.aircraft);
 ck(w.sites.length>=2&&all.length>=2,m+' '+c+' sites and roster');
 ck(new Set(all.map(x=>x.id)).size===all.length&&new Set([...all.map(x=>x.crew),...w.sites.map(b=>b.reserve.id)]).size===all.length+w.sites.length,m+' unique aircraft and crews');
 if(m==='a4'||m==='e6'){const b=w.sites.find(x=>x.hostUnit);ck(!!b&&b.kind===(m==='a4'?'carrier':'helicopter'),'actual naval host '+m+' '+c);ck(b.aircraft.filter(x=>x.type==='helo').length===2,'allocated existing helos');}
 if(m==='a4')ck(w.sites.find(x=>x.kind==='carrier').aircraft.some(x=>x.type==='fighter'&&x.id.startsWith(c==='FR'?'RAFM':'FA18')),'national allocated fighter '+c);
}
start('i5');select(s().units.find(u=>u.type==='fighter').id);const b0=wing().sites[0],b1=wing().sites[1];
ck(!order('wing:supply:'+b1.id,{run:-1}).ok,'stale order rejected');
ck(order('wing:supply:'+b1.id).ok,'supply dispatched');ck(site(b0.id).fuel===190&&site(b1.id).fuel===240&&wing().shipments.length===1,'source debited destination not credited');
ck(!order('wing:supply:'+b1.id).ok,'duplicate rejected');ck(e.advance(600).done===0,'pause freezes transfer');resume();tick(21);
ck(site(b1.id).fuel===290&&site(b1.id).parts===6&&wing().shipments.length===0,'arrival credits exactly once');
ck(order('airbase:watch').ok,'land patrol ordered');ck(wait(()=>record(id).phase==='transit'),'actual takeoff');
ck(record(id).sorties===1&&record(id).fatigue>=30&&record(id).condition===85,'crew fatigue and wear charged once');
ck(wait(()=>record(id).phase==='service'),'return to workshop');
ck(site(b0.id).parts===3&&!record(id).ready,'maintenance consumes parts and gates readiness');
ck(order('wing:rotate:'+id).ok,'reserve crew rotates');ck(record(id).crew===b0.reserve.id,'crew identity exchanged');ck(!order('wing:rotate:'+id).ok,'no free repeated rotation');
ck(wait(()=>record(id).ready),'service completes');tick(5);ck(site(b0.id).fuel<190&&record(id).fuel===100,'fuel refilled only from finite stock');
ck(order('wing:transfer:'+b1.id).ok,'redeployment ordered');ck(record(id).phase==='transfer','no instant relocation');
ck(wait(()=>site(b1.id).aircraft.some(x=>x.id===id)),'actual arrival at second base');ck(wait(()=>record(id).ready),'transfer maintenance completes');
start('asw','FR');select(wing().sites[0].aircraft[0].id);ck(order('wing:groupwatch:'+record(id).group).ok,'squadron group order');ck(wing().sites[0].aircraft.every(x=>x.phase==='preparing'),'each member assigned once');
resume();ck(wait(()=>wing().sites[0].aircraft.every(x=>x.phase==='service')),'two squadron aircraft return');
ck(wing().sites[0].aircraft.filter(x=>typeof x.service==='number').length===1&&wing().sites[0].aircraft.filter(x=>x.service==='queue').length===1,'one workshop slot, other queued');
ck(wait(()=>wing().sites[0].aircraft.every(x=>x.ready)),'queue drains sequentially');ck(wing().sites[0].parts===3,'two separate service charges');
for(const [m,c] of [['a4','US'],['e6','US'],['a4','FR'],['e6','FR']]){
 start(m,c);const b=wing().sites.find(x=>x.hostUnit), h=b.aircraft.find(x=>x.type==='helo'), h2=b.aircraft.filter(x=>x.type==='helo')[1];select(b.hostUnit);
 ck(order('wing:launch:'+h.id).ok,'actual helo launch '+m+' '+c);
 ck(!order('wing:launch:'+h.id).ok&&!order('wing:launch:'+h2.id).ok,'duplicate and deck launch slot rejected');
 ck(s().units.filter(u=>u.id===h.id).length===1,'one live record');resume();ck(wait(()=>record(h.id).phase==='deployed'),'helicopter departs deck');
 ck(order('wing:recall:'+h.id).ok,'recall '+h.id);ck(wait(()=>record(h.id).phase==='aboard'),'same record recovered');
 ck(!record(h.id).ready,'turnaround locked');ck(wait(()=>record(h.id).ready),'recovered and serviced');
 ck(site(b.id).parts===4&&site(b.id).fuel<240&&record(h.id).sorties===1,'limited ship stores and crew tracked');
 if(m==='a4'){const f=b.aircraft.find(x=>x.type==='fighter');ck(order('wing:launchjet:'+f.id).ok,'fixed wing deck order '+c);ck(wait(()=>record(f.id).phase==='transit'),'fighter airborne');ck(order('wing:recalljet:'+f.id).ok,'fighter recalled');ck(wait(()=>record(f.id).ready),'fighter recovered on moving carrier');}
}
start('i5');select(s().units.find(u=>u.type==='fighter').id);run('S.nativeWing.aircraft[S.sel.id].fatigue=90');ck(!order('airbase:watch').ok,'crew fatigue gate');run('S.nativeWing.aircraft[S.sel.id].fatigue=0;S.nativeWing.sites[0].parts=0');ck(order('airbase:watch').ok,'sortie before spare depletion');resume();ck(wait(()=>record(id).phase==='service'),'return without spares');tick(20);ck(!record(id).ready&&record(id).service==='queue','no phantom maintenance');
e.start('hc','FR',101);ck(s().airWing===null,'legacy mission isolated');
console.log('RESULT '+n+'/'+n);
