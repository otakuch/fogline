"use strict";
const assert=require("node:assert/strict");const e=require("./engine.cjs");const {run}=require("./headless-harness.cjs");const seed=Number(process.env.FOGLINE_TEST_SEED||101);
let n=0;function check(v,label){assert.ok(v,label);n++;console.log("PASS",label)}
const allowed=["repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];
for(const country of ["FR","US"]){
 e.start("hc",country,seed);let s=e.snapshot(),id=s.pendingCrisis;
 check(!!id&&s.crises.some(c=>c.id===id),country+" public alert present at start");
 check(s.pauseCauses.includes("native-user")&&s.pauseCauses.includes("native-crisis"),country+" independent pause reasons");
 check(!e.intent({action:"crisis_ack",crisis:"invalid"}).ok,country+" rejects invalid acknowledgement");
 check(!e.intent({action:"crisis_action",crisis:"invalid",option:"repli"}).ok,country+" rejects unknown crisis");
 check(!e.intent({action:"crisis_action",crisis:id,option:"invalid"}).ok,country+" rejects nonexistent action");
 check(!e.intent({action:"move",unit:s.selectedUnit,x:500,y:500}).ok,country+" modal blocks map orders");
 check(e.intent({action:"pause",enabled:false}).ok&&e.advance(600).done===0,country+" alert holds despite user resume");
 check(e.intent({action:"pause",enabled:true}).ok,country+" player re-pauses independently");
 let c=s.crises.find(c=>c.id===id);
 check(c.actions.some(a=>a.id==="repli"&&a.ok),country+" genuine engine option");
 check(e.intent({action:"crisis_action",crisis:id,option:"repli"}).ok,country+" real decision routed to FE.act");
 check(e.snapshot().crises.find(c=>c.id===id).actions.some(a=>a.id==="repli"&&!a.ok),country+" original engine marks repli already done");
 check(!e.intent({action:"crisis_action",crisis:id,option:"repli"}).ok,country+" repeated decision rejected");
 check(e.intent({action:"crisis_ack",crisis:id}).ok&&e.advance(600).done===0,country+" acknowledgement preserves player pause");
 check(e.intent({action:"crisis_open",crisis:id}).ok,country+" dossier can reopen");
 check(!e.intent({action:"crisis_close",crisis:"invalid"}).ok,country+" wrong dossier close rejected");
 check(e.intent({action:"crisis_close",crisis:id}).ok,country+" closes only own pause");
 check(e.intent({action:"convoy_command",option:"hold"}).ok,country+" convoy hold through original hcCmd");
 check(!e.intent({action:"convoy_command",option:"hold"}).ok,country+" duplicate convoy hold refused");
 check(e.intent({action:"convoy_command",option:"resume"}).ok,country+" convoy resume through original hcCmd");
 check(!e.intent({action:"convoy_command",option:"invalid"}).ok,country+" rejects unsupported convoy command");
 let before=e.snapshot().convoy.escorts;
 check(e.intent({action:"convoy_command",option:"esc"}).ok&&e.snapshot().convoy.escorts===before+1,country+" escort assigned by original hcCmd");
 // Test policy assigns all available escorts without hidden-state access.
 while(e.snapshot().convoy.commands.some(c=>c.id==="esc"&&c.ok)){if(!e.intent({action:"convoy_command",option:"esc"}).ok)break}
 check(e.intent({action:"pause",enabled:false}).ok,country+" resume after independent closes");
 let observed=1,decisions=1,ack=1,batches=0;
 while(!e.snapshot().over&&batches++<180){
   s=e.snapshot();
   // This policy is a test agent, not a feature or a claim of optimal play.
   // It only sees public DTO fields and chooses from a transparent allowlist.
   if(s.pendingCrisis){
     let alert=s.crises.find(c=>c.id===s.pendingCrisis);
     assert(alert,"pending refers to public alert");observed++;
     let a=allowed.map(x=>alert.actions.find(y=>y.id===x&&y.ok&&!y.confirmation)).find(Boolean);
     if(a){let r=e.intent({action:"crisis_action",crisis:alert.id,option:a.id});if(r.ok)decisions++;}
     let r=e.intent({action:"crisis_ack",crisis:alert.id});if(r.ok)ack++;
   }
   e.advance(600);
 }
 s=e.snapshot();
 check(s.over&&!!s.debrief,country+" natural end of original simulation");
 check(Number.isFinite(s.debrief.score)&&s.debrief.score>=0&&s.debrief.score<=1000,country+" authoritative end score range");
 check(s.convoy.total===s.convoy.arrived+s.convoy.sheltered+s.convoy.lost+s.convoy.afloat,country+" convoy manifest conservation");
 check(!e.intent({action:"pause",enabled:false}).ok,country+" no orders after end");
 // Test-only invariant probe; not a production DTO truth leak.
 const triggerCount=Number(run('S.hc.events.filter(e=>e.id==="humanitarian-loss-threshold").length'));
 check(triggerCount===(s.convoy.lost*2>=s.convoy.total?1:0)&&s.convoy.thresholdTriggered===(triggerCount===1),country+" single threshold event iff at least half lost");
 require("node:fs").writeFileSync(require("node:path").join(__dirname,"../godot/tests/debrief-"+country+(seed===101?"":"-"+seed)+".json"),JSON.stringify(s,null,2));
 console.log("OUTCOME",JSON.stringify({country,seed,time:s.time,observed,decisions,ack,score:s.debrief.score,verdict:s.debrief.verdict,success:s.debrief.success,convoy:s.convoy}));
}
console.log("RESULT",n+"/"+n)
