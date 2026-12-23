"use strict";
// Spectrum policy: same natural mission runner, opt-in EW before escort.
const assert=require("node:assert/strict"), e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");
const country=process.argv[2]||"FR",seed=Number(process.argv[3]||101),policy=process.argv[4]||"defense";
const allowed=["repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];
let enabled=0,ewEvents=new Map();let n=0;function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
e.start("hc",country,seed);let s=e.snapshot(),assigned=false,auth=0,strict=0,seen=0,peakTracks=0,ids=new Set(),engagements=new Map(),initialStock=0,stockDrops=0,decisions=0,alerts=0,guardChecked=false,trackChecks=0,pendingSeen=false,authorizedSeen=false;
initialStock=s.units.reduce((a,u)=>a+u.defense.stock,0);
check(initialStock>0,"own defense resources exposed");
check(s.defense.length===0&&s.defenseEvents.length===0,"no hidden initial defense data");
check(s.convoy.ships.length===s.convoy.total,"complete humanitarian manifest");
e.intent({action:"pause",enabled:false});
for(let i=0;i<900&&!e.snapshot().over;i++){
 s=e.snapshot();
 for(const ev of s.spectrum.events)if(ev.kind==='defense')ewEvents.set(ev.id,ev);
 for(const t of s.tracks.filter(t=>t.kind==="a")){
   ids.add(t.id);trackChecks++;
   assert(!("civ" in t)&&!("truth" in t)&&!("target" in t)&&t.confidence===null);
   assert(["suspect","unknown"].includes(t.state));
 }
 peakTracks=Math.max(peakTracks,s.tracks.filter(t=>t.kind==="a").length);
 for(const d of s.defense){if(d.authorization==="pending")pendingSeen=true;if(d.authorization==="authorized")authorizedSeen=true;assert(d.detected===s.tracks.filter(t=>t.defenseCrisis===d.crisis).length);}
 for(const a of s.defenseEvents){engagements.set(a.id,a);assert(!("civ" in a)&&!("truth" in a)&&["intercepted","attempt_failed"].includes(a.result));}
 // Test-only verification: the game's track visibility cannot be bypassed by the DTO.
 const nVisible=Number(run('S.crises.filter(c=>["swarm","salvo"].includes(c.type)&&!c.closed&&!c.silent&&!hid(c)).flatMap(c=>c.tracks.filter(k=>k.det)).length'));
 assert.equal(s.tracks.filter(t=>t.kind==="a").length,nVisible);
 stockDrops=Math.max(stockDrops,initialStock-s.units.reduce((a,u)=>a+u.defense.stock,0));
 if(s.pendingCrisis){
   const c=s.crises.find(c=>c.id===s.pendingCrisis);assert(c);alerts++;
   if(policy==="defense"||policy==="strict"){
     let a=c.actions.find(a=>a.id==="auth"&&a.ok);
     if(a){
       if(!guardChecked){check(a.confirmation===true,"authorization requires confirmation");check(e.intent({action:"crisis_action",crisis:c.id,option:a.id}).reason==="confirmation_required","unconfirmed authorization rejected");guardChecked=true;}
       if(policy==="strict"&&s.defense.some(d=>d.crisis===c.id&&!d.strict)){
         const st=c.actions.find(a=>a.id==="strict"&&a.ok);if(st&&e.intent({action:"crisis_action",crisis:c.id,option:"strict"}).ok)strict++;
       }
       if(e.intent({action:"crisis_action",crisis:c.id,option:a.id,confirm:true}).ok){auth++;decisions++;assert(e.snapshot().defense.some(d=>d.crisis===c.id&&d.authorization==="pending"));assert(!e.intent({action:"crisis_action",crisis:c.id,option:"auth",confirm:true}).ok);}
     }else{
       let a=allowed.map(x=>c.actions.find(y=>y.id===x&&y.ok&&!y.confirmation)).find(Boolean);if(a&&e.intent({action:"crisis_action",crisis:c.id,option:a.id}).ok)decisions++;
     }
   }else if(policy==="baseline"){
     let a=allowed.map(x=>c.actions.find(y=>y.id===x&&y.ok&&!y.confirmation)).find(Boolean);if(a&&e.intent({action:"crisis_action",crisis:c.id,option:a.id}).ok)decisions++;
   }
   assert(e.intent({action:"crisis_ack",crisis:c.id}).ok);
 }else if(!assigned&&policy!=="inaction"){
   for(const u of s.units.filter(u=>u.ew&&u.ew.stock>0&&!u.ew.auto)){
     if(e.intent({action:"select",unit:u.id}).ok&&e.intent({action:"unit_order",unit:u.id,option:"ew:auto"}).ok)enabled++;
   }
   for(let j=0;j<20&&e.snapshot().convoy.commands?.some(c=>c.id==="esc"&&c.ok);j++){if(!e.intent({action:"convoy_command",option:"esc"}).ok)break;}
   assigned=true;
 }
 // Faster sampling while an active aerial crisis is known, without altering dt.
 e.advance(s.defense.length?120:600);
 // active crisis sometimes requires extra batches; extend bound below.
}
while(!e.snapshot().over){let s=e.snapshot();if(s.pendingCrisis)throw Error("policy exceeded iteration budget");if(!e.advance(600).done)throw Error("stalled");}
s=e.snapshot();
check(s.over&&!!s.debrief,"natural end");check(s.convoy.arrived+s.convoy.sheltered+s.convoy.lost+s.convoy.afloat===s.convoy.total,"manifest conservation");
check(s.convoy.thresholdTriggered===(s.convoy.lost*2>=s.convoy.total),"loss threshold invariant");
check(run('S.hc.events.filter(e=>e.id==="humanitarian-loss-threshold").length')===(s.convoy.thresholdTriggered?1:0),"threshold exactly once");
check(s.defense.length===0&&s.tracks.length===0,"no tactical orders after mission");
check(!e.intent({action:"crisis_action",crisis:"K1",option:"auth",confirm:true}).ok,"no command after end");
if(policy==="defense"||policy==="strict"){
 check(auth>0&&guardChecked,"confirmed defense authorization sent");
 check(authorizedSeen,"authorization became active in simulation");
 check(trackChecks>0&&ids.size>0,"real detected aerial contacts sampled");
 check(engagements.size>0&&stockDrops>0,"original attempts and stock consumption observed");
}
check(enabled>0,"EW auto activated via real orders");
const result={country,seed,policy,enabled,ewEvents:[...ewEvents.values()].map(x=>x.result),auth,strict,decisions,alerts,peakTracks,uniqueTracks:ids.size,engagements:engagements.size,intercepted:[...engagements.values()].filter(x=>x.result==="intercepted").length,stockDrops,pendingSeen,authorizedSeen,score:s.debrief.score,success:s.debrief.success,objectives:s.debrief.objectivesDone,totalObjectives:s.debrief.objectivesTotal,arrived:s.convoy.arrived,lost:s.convoy.lost,sheltered:s.convoy.sheltered,tension:s.tension,unitsLost:s.debrief.unitsLost,threshold:s.convoy.thresholdTriggered};
console.log("OUTCOME",JSON.stringify(result));console.log("RESULT",n+"/"+n);
require("node:fs").writeFileSync("docs/qa-0211/outcome-ew-"+policy+"-"+country+"-"+seed+".json",JSON.stringify(result,null,2));
