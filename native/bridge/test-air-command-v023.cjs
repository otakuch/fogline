'use strict';
const assert=require('node:assert/strict'),e=require('./engine.cjs'),{run}=require('./headless-harness.cjs');let n=0;
function ck(v,m){assert(v,m);console.log('PASS',m);n++}
const snap=()=>e.snapshot(),act=d=>e.intent(d),u=id=>snap().units.find(x=>x.id===id);
function ack(){while(snap().pendingCrisis){const c=snap().pendingCrisis;assert(act({action:'crisis_ack',crisis:c}).ok)}}
function start(m,c){e.start(m,c,101);ack()}
function order(id,k,pt={}){assert(act({action:'select',unit:id}).ok);return act({action:'unit_order',unit:id,option:k,...pt})}
function step(sec){for(let i=0;i<sec&&!snap().over;i++){ack();e.advance(60)}}
function plan(id){return JSON.parse(run(`JSON.stringify((()=>{const u=S.units.find(x=>x.id===${JSON.stringify(id)});for(const dx of [72,-72,100,-100])for(const dy of [0,70,-70]){const pt={x:u.x+dx,y:u.y+dy};if(__airPlan(u,pt).ok)return pt}return null})())`))}
for(const country of ['FR','US']){
 start('hc',country);let s=snap(),a=s.units.find(x=>x.type==='recon'),id=a.id;
 ck(s.airCommand.events.length===0,country+' new session independent');
 ck(a.air.phase==='available'&&a.air.fuelPercent>0&&a.air.fuelPercent<100,country+' real aircraft capacity');
 ck(!order(id,'air:patrol',{x:-1,y:0}).ok,country+' outside map refused');
 let pt=plan(id);ck(!!pt,country+' reachable zone');ck(order(id,'air:patrol',pt).ok,country+' actual patrol accepted');
 ck(!order(id,'air:patrol',pt).ok,country+' duplicate sortie refused');ck(!order(id,'move',{x:pt.x+20,y:pt.y}).ok,country+' conflicting movement refused');
 ck(e.advance(600).done===0&&u(id).air.fuelPercent===a.air.fuelPercent,country+' paused simulation');
 act({action:'pause',enabled:false});let before=u(id);step(12);let b=u(id);ck(Math.hypot(b.x-before.x,b.y-before.y)>5&&b.air.fuel<before.air.fuel,country+' own aircraft moved and consumed fuel');
 ck(order(id,'air:return').ok,country+' manual recall accepted');let old=u(id).air.fuel;step(1);ck(u(id).air.phase==='returning'&&u(id).air.fuel<=old,country+' return burns fuel');
 for(let t=0;t<150&&u(id)?.air.phase!=='available';t++)step(1);
 ck(u(id)?.air.phase==='available'&&u(id).air.fuelPercent>95,country+' real landing and finite turnaround');
 ck(snap().airCommand.events.some(x=>x.label.includes('remise en condition')),country+' actual service transition');
 ck(order(id,'air:patrol',plan(id)).ok,country+' next sortie after service');
 // Controlled low-fuel condition only, real automatic resolver.
 run(`S.units.find(x=>x.id===${JSON.stringify(id)}).fuel=5`);step(1);ck(u(id)?.air.phase==='returning'||u(id)?.air.phase==='service',country+' reserve forces return');
 ck(snap().airCommand.events.every(x=>Object.keys(x).sort().join(',')==='id,label,time,unit'),country+' event DTO own-only');
 start('asw',country);let p=snap().units.find(x=>x.air?.embarked.length),r=p.air.embarked.find(x=>x.state==='aboard');ck(!!r,country+' actual embarked inventory');
 ck(order(p.id,'air:launch').ok,country+' original launch accepts compatible ship');
 let ship=u(p.id),flight=snap().units.find(x=>x.id===r.id);ck(ship.air.embarked.find(x=>x.id===r.id).state==='deploying'&&flight,country+' same id, no duplicated aircraft');
 act({action:'pause',enabled:false});step(7);flight=u(r.id);ck(flight&&flight.air.phase==='available',country+' launch delay elapsed');
 pt=plan(r.id);ck(!!pt&&order(r.id,'air:patrol',pt).ok,country+' embarked helicopter patrol');step(8);ck(order(r.id,'air:return').ok,country+' embarked recall');
 for(let i=0;i<130&&u(r.id);i++)step(1);
 ck(!u(r.id)&&u(p.id).air.embarked.find(x=>x.id===r.id).state==='aboard',country+' original recovery updates same record');
 ck(snap().airCommand.events.some(x=>x.label==='Appareil récupéré à bord'),country+' recovery event');
}
start('i5','US');let cap=snap().units.find(x=>x.type==='fighter');ck(cap?.air.role==='cap','real fighter role');ck(order(cap.id,'air:patrol',plan(cap.id)).ok,'CAP zone order');act({action:'pause',enabled:false});step(15);ck(u(cap.id).air.phase==='patrol','CAP active, no synthetic authorization');
start('hc','FR');const watch=snap().units.find(x=>x.type==='awacs');ck(watch?.air.role==='watch','real AWACS watch role');ck(order(watch.id,'air:patrol',plan(watch.id)).ok,'AWACS patrol accepted');
// Controlled handoff of an original task: verify new overlay cannot clear old task or invent an engagement.
run(`S.units.find(x=>x.id===${JSON.stringify(watch.id)}).task={kind:'intercept'}`);run('__airPre(STEP)');ck(run(`(()=>{const a=S.units.find(x=>x.id===${JSON.stringify(watch.id)});return !a.nativeAirFlight&&a.task.kind==='intercept'})()`),'existing crisis task takes precedence without cancellation');
console.log('RESULT '+n+'/'+n);
