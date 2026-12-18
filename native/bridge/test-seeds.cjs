"use strict";
const assert=require("node:assert/strict");const e=require("./engine.cjs");const {run}=require("./headless-harness.cjs");let n=0;
function check(v,label){assert.ok(v,label);n++;console.log("PASS",label)}
const allowed=["repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];
for(const country of ["FR","US"]){
 const seed=102;e.start("hc",country,seed);let s=e.snapshot();
 check(s.seed===seed&&s.country===country,country+" independent seed");
 check(!s.debrief&&s.paused,country+" no score revealed at start");
 check(s.crises.every(c=>!Object.hasOwn(c,"truth")&&!Object.hasOwn(c,"zone")),country+" no hidden cause or zone DTO");
 let observed=0,decision=0,ack=0,riskChecks=0,assigned=false,batches=0;
 e.intent({action:"pause",enabled:false});
 while(!e.snapshot().over&&batches++<180){
   s=e.snapshot();
   if(s.pendingCrisis){
     let alert=s.crises.find(c=>c.id===s.pendingCrisis);
     assert(alert);observed++;
     assert(e.advance(600).done===0,"crisis freeze");
     let risky=alert.actions.find(y=>y.ok&&y.confirmation);
     if(risky){assert.equal(e.intent({action:"crisis_action",crisis:alert.id,option:risky.id}).reason,"confirmation_required");riskChecks++;}
     let action=allowed.map(x=>alert.actions.find(y=>y.id===x&&y.ok&&!y.confirmation)).find(Boolean);
     if(action&&e.intent({action:"crisis_action",crisis:alert.id,option:action.id}).ok)decision++;
     if(e.intent({action:"crisis_ack",crisis:alert.id}).ok)ack++;
   }else if(!assigned){
     for(let i=0;i<8;i++){if(!e.snapshot().convoy.commands?.some(c=>c.id==="esc"&&c.ok)||!e.intent({action:"convoy_command",option:"esc"}).ok)break}
     assigned=true;
   }
   e.advance(600);
 }
 s=e.snapshot();
 check(observed>0,country+" actual incident(s) observed");
 check(s.over&&!!s.debrief,country+" natural end");
 check(s.convoy.total===s.convoy.arrived+s.convoy.sheltered+s.convoy.lost+s.convoy.afloat,country+" manifest conserved");
 const triggerCount=Number(run('S.hc.events.filter(e=>e.id==="humanitarian-loss-threshold").length'));
 check(triggerCount===(s.convoy.lost*2>=s.convoy.total?1:0),country+" threshold exactly once if met");
 check(!e.intent({action:"convoy_command",option:"esc"}).ok,country+" cannot command after end");
 console.log("OUTCOME",JSON.stringify({country,seed,time:s.time,observed,decision,ack,riskChecks,score:s.debrief.score,verdict:s.debrief.verdict,success:s.debrief.success,convoy:s.convoy}));
}
console.log("RESULT",n+"/"+n)
