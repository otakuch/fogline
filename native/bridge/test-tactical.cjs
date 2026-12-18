"use strict";
const assert=require("node:assert/strict"), e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");
let n=0;function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
const action=d=>e.intent(d);
for(const country of ["FR","US"]){
 e.start("asw",country,101);let s=e.snapshot();
 check(s.mission==="asw"&&s.country===country,country+" ASW original mission");
 check(s.tracks.every(t=>!t.asw),country+" no initial submarine data");
 const aircraft=s.units.find(u=>u.buoys.active>0),sea=s.units.find(u=>u.sonar.length);
 check(aircraft&&sea,country+" equipment from actual units");
 check(aircraft.orders.every(o=>!o.id.startsWith("act:")),country+" no hidden actions");
 check(!action({action:"unit_order",unit:aircraft.id,option:"buoy",x:sea.x,y:sea.y}).ok,country+" crisis blocks order");
 if(s.pendingCrisis)action({action:"crisis_ack",crisis:s.pendingCrisis});
 check(action({action:"select",unit:aircraft.id}).ok,country+" aircraft selection");
 check(!action({action:"unit_order",unit:aircraft.id,option:"act:K2:kill",x:sea.x,y:sea.y}).ok,country+" arbitrary action rejected");
 check(!action({action:"unit_order",unit:aircraft.id,option:"buoy",x:-1,y:0}).ok,country+" out-of-bounds rejected");
 check(action({action:"unit_order",unit:aircraft.id,option:"buoy",x:sea.x,y:sea.y}).ok,country+" active buoy order accepted");
 check(run('S.sel.task.kind==="buoy" && S.sel.task.mode==="a"')===true,country+" active buoy task in original engine");
 action({action:"pause",enabled:false});
 let drop=false, echo=false, seen=0,steps=0;
 for(let i=0;i<110&&!e.snapshot().over;i++){
   s=e.snapshot();
   if(s.pendingCrisis){let c=s.crises.find(c=>c.id===s.pendingCrisis);let pick=c.actions.find(a=>a.id==="seekall"&&a.ok)||c.actions.find(a=>a.id==="facts"&&a.ok);if(pick&&!pick.confirmation)action({action:"crisis_action",crisis:c.id,option:pick.id});action({action:"crisis_ack",crisis:c.id});}
   if(s.units.some(u=>u.id===aircraft.id&&u.buoys.active<aircraft.buoys.active))drop=true;
   for(const t of s.tracks.filter(t=>t.asw)){
     echo=true;seen++;
     assert.equal(t.asw.targetable,t.asw.confidence>=90);
     assert(!Object.hasOwn(t.asw,"truth")&&!Object.hasOwn(t,"sb"));
     assert(t.asw.grid.region.every(x=>Number.isFinite(x.mass)&&x.mass>=0));
   }
   steps+=e.advance(600).done;
 }
 check(drop,country+" actual buoy inventory consumed");
 check(steps>0,country+" real simulation progressed");
 console.log("OUTCOME",JSON.stringify({country,steps,echo,observations:seen,over:e.snapshot().over,time:e.snapshot().time}));
}
// Controlled in-VM fixture (not a gameplay observation), invokes exact original predicate.
e.start("asw","FR",101);
for(const v of [.899,.9,.901]){
 const out=run('asmTgt({type:"sub",found:true,cov:'+v+'})');
 check(out===(v>=.9),"fixture threshold "+v);
}
check(!run('asmTgt({type:"sub",found:false,cov:1})'),"fixture hidden contact cannot be targeted");
console.log("RESULT",n+"/"+n);
