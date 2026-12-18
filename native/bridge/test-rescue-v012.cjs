"use strict";
const e=require("./engine.cjs"),fs=require("fs"),assert=require("node:assert/strict");
const opts=["assist","auth","repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];
const results=[];
for(const country of ["FR","US"]){
 e.start("rescue",country,101); const id=e.snapshot().nativeMission.ship;const frames=[];let s=e.snapshot(),assigned=false,log=[],n=0;
 const order=option=>{const r=e.intent({action:"unit_order",unit:id,option});assert(r.ok,JSON.stringify(r));log.push([s.time,option]);};
 assert(s.mission==="rescue"&&s.units.find(u=>u.id===id).damage.fire>0);
 assert(e.advance(600).done===0,"initial pause");
 e.intent({action:"pause",enabled:false});
 while(!s.over&&n++<2500){
  s=e.snapshot();
  if(s.pendingCrisis){
   const c=s.crises.find(c=>c.id===s.pendingCrisis),a=opts.map(x=>c.actions.find(y=>y.id===x&&y.ok&&(!y.confirmation||x==="auth"))).find(Boolean);
   if(a){const r=e.intent({action:"crisis_action",crisis:c.id,option:a.id,confirm:!!a.confirmation});assert(r.ok,JSON.stringify(r));log.push([s.time,c.title,a.id]);}
   assert(e.intent({action:"crisis_ack",crisis:c.id}).ok);
   s=e.snapshot();continue;
  }
  const u=s.units.find(u=>u.id===id);
  if(u){
   const d=u.damage;
   if(!d.team){if(d.fire>0)order("dc:fire");else if(d.flood>0)order("dc:flood");else if(d.propulsion<60&&d.kits>0)order("dc:repair:propulsion");}
  }
  if(!assigned&&s.nativeMission.goals[2].state===1){
   while(e.snapshot().convoy.commands?.some(c=>c.id==="esc"&&c.ok)){assert(e.intent({action:"convoy_command",option:"esc"}).ok);log.push([s.time,"esc"]);}
   assigned=true;
  }
  // 5 Hz chronological samples for small video segments; not a benchmark.
  const clip=s.time<32 || (s.time>=245&&s.time<305);
  if(country==="FR"&&clip)frames.push(e.snapshot());
  e.advance(clip?12:600);
  s=e.snapshot();
 }
 assert(s.over,"natural end");console.log(country,JSON.stringify({time:s.time,goals:s.nativeMission.goals,score:s.debrief.score,success:s.debrief.success,convoy:s.convoy,log}));
 results.push({country,time:s.time,goals:s.nativeMission.goals,success:s.nativeMission.success,score:s.debrief.score,convoy:s.convoy,log});
 if(country==="FR")fs.writeFileSync("godot/tests/rescue-replay.json",JSON.stringify({terrain:e.terrain(),frames,debrief:s}));
}
fs.writeFileSync("docs/mission-rescue-results.json",JSON.stringify(results,null,2));
assert(results.every(r=>r.success&&r.goals[4].state===1),"all mission objectives and actual combat");
console.log("PASS FR and US end-to-end goals");
