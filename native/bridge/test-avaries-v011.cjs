"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");let n=0;
function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
function ack(){const s=e.snapshot();if(s.pendingCrisis)e.intent({action:"crisis_ack",crisis:s.pendingCrisis})}
function advance(seconds){let target=e.snapshot().time+seconds;for(let i=0;i<30&&e.snapshot().time<target-.02;i++){ack();e.advance(Math.min(600,Math.ceil((target-e.snapshot().time)*60)));}assert.ok(e.snapshot().time>=target-.025)}
for(const country of ["FR","US"]){
 e.start("hc",country,101);ack();
 let s=e.snapshot(),id=s.units.find(u=>u.damage?.defense===100).id;const expr=`S.units.find(u=>u.id===${JSON.stringify(id)})`;
 e.intent({action:"select",unit:id});
 const get=()=>e.snapshot().units.find(u=>u.id===id),cmd=option=>{ack();return e.intent({action:"unit_order",unit:id,option})};
 if(country==="FR")fs.writeFileSync("godot/tests/avaries-before.json",JSON.stringify(e.snapshot()));
 // Fixture through authoritative combat hit path.
 run(`hitUnit(${expr},25);hitUnit(${expr},15)`);
 s=e.snapshot();check(get().damage.fire>0&&get().damage.flood>0,country+" impacts create both evolving incidents");
 check(s.supportEvents.filter(x=>["fire","flood"].includes(x.kind)).length===2,country+" one event per newly active incident");
 if(country==="FR")fs.writeFileSync("godot/tests/avaries-event.json",JSON.stringify(s));
 const old=get().damage;check(e.advance(600).done===0&&get().damage.hull===old.hull,country+" pause freezes all damage");
 check(!cmd("dc:repair:propulsion").ok,country+" no repair until hazards stabilize");
 e.intent({action:"pause",enabled:false});advance(8);
 check(get().damage.fire>old.fire&&get().damage.hull<old.hull,country+" unattended hazards grow and damage hull in actual advance");
 check(cmd("dc:fire").ok,country+" team assigned");
 check(!cmd("dc:flood").ok,country+" one team cannot do two jobs");
 advance(10);
 check(get().damage.fire===0&&get().damage.team===null,country+" actual tick extinguishes flame");
 check(cmd("dc:flood").ok,country+" crew reassigned to flooding");advance(10);
 check(get().damage.flood===0&&get().damage.team===null,country+" flooding stabilized");
 const hull=get().damage.hull;
 check(cmd("dc:repair:propulsion").ok,country+" repair initiated");
 check(get().damage.kits===1,country+" material consumed once");
 check(!cmd("dc:repair:propulsion").ok,country+" duplicate repair refused");
 advance(13);
 check(get().damage.propulsion===60&&get().damage.hull===hull&&get().damage.team===null,country+" temporary repair capped; no hull healing");
 check(!cmd("dc:repair:propulsion").ok,country+" no repeated free repair");
 if(country==="FR")fs.writeFileSync("godot/tests/avaries-clear.json",JSON.stringify(e.snapshot()));
 const sonar=e.snapshot().units.find(u=>u.orders.some(o=>o.id==="sonar_ping"&&o.ok));
 check(!!sonar,country+" equipped sonar selectable");
 ack();e.intent({action:"select",unit:sonar.id});
 check(e.intent({action:"unit_order",unit:sonar.id,option:"sonar_ping"}).ok,country+" real active sonar emitted");
 check(!e.intent({action:"unit_order",unit:sonar.id,option:"sonar_ping"}).ok,country+" cooldown enforced");
 let ping=e.snapshot().supportEvents.at(-1);
 check(ping.kind==="ping"&&!Object.hasOwn(ping,"echo")&&!Object.hasOwn(ping,"truth"),country+" no hidden echo information in sound event");
 if(country==="FR")fs.writeFileSync("godot/tests/avaries-ping.json",JSON.stringify(e.snapshot()));
 e.start("hc",country,101);check(e.snapshot().supportEvents.length===0&&e.snapshot().units.find(u=>u.id===id).damage.kits===2,country+" session resets resource and events");
}
// Actual timed destruction via untreated hazard, not a fabricated final state.
e.start("hc","FR",101);ack();
let id=e.snapshot().units.find(u=>u.damage?.defense===100).id;const expr=`S.units.find(u=>u.id===${JSON.stringify(id)})`;
run(`hitUnit(${expr},95)`);e.intent({action:"pause",enabled:false});advance(25);
check(!e.snapshot().units.some(u=>u.id===id),"untreated severe hazard can cause real original unit loss");
check(e.snapshot().supportEvents.filter(x=>x.unit===id&&x.kind==="lost").length===1,"hazard loss event emitted once");
e.start("asw","FR",101);ack();let sub=e.snapshot().units.find(u=>u.underwater);
check(!!sub&&e.intent({action:"select",unit:sub.id}).ok,"actual submarine selected");
e.intent({action:"pause",enabled:false});
fs.writeFileSync("godot/tests/avaries-sub.json",JSON.stringify(e.snapshot()));
console.log("RESULT",n+"/"+n);
