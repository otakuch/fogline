const e=require("./engine.cjs"),assert=require("node:assert/strict");e.start("rescue","FR",101);
let s=e.snapshot();const ship=s.nativeMission.ship;const initial=s.units.find(u=>u.id===ship).damage.hull;
assert(s.tracks.some(t=>t.id==="MAYDAY"&&t.state==="unknown"));
while(s.pendingCrisis){assert(e.intent({action:"crisis_ack",crisis:s.pendingCrisis}).ok);s=e.snapshot();}
assert(!e.intent({action:"unit_order",unit:ship,option:"dc:repair:propulsion"}).ok);
e.intent({action:"pause",enabled:false});
while(s.time<100&&!s.over){if(s.pendingCrisis)e.intent({action:"crisis_ack",crisis:s.pendingCrisis});e.advance(600);s=e.snapshot();}
assert(!s.nativeMission.success);assert(s.nativeMission.goals[2].state===2,"unanswered distress fails");
const u=s.units.find(u=>u.id===ship);assert(!u||u.damage.hull<initial,"untreated hazards damage hull");
assert(!s.tracks.some(t=>t.id==="MAYDAY"),"resolved alert no longer shown");
console.log("PASS inaction: rescue failed, hull deteriorated/lost, no mission success");
