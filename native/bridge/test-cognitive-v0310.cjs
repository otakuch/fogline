"use strict";
const assert=require("node:assert/strict"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs"),fs=require("node:fs");
let n=0;function ck(v,m){assert(v,m);console.log("PASS",m);n++}
const s=()=>e.snapshot(),c=()=>s().cognitive;
const order=(id,extra={})=>e.intent({action:"cognitive_order",run:s().runId,option:id,...extra});
function ack(){while(s().pendingCrisis)assert(e.intent({action:"crisis_ack",crisis:s().pendingCrisis}).ok)}
function tick(sec=1){for(let i=0;i<sec;i++){ack();e.advance(60)}}
function wait(fn,max=180){for(let i=0;i<max&&!fn();i++)tick();return fn()}
function fixture(name){if(process.env.FIXTURES)fs.writeFileSync(process.env.FIXTURES+"/"+name+".json",JSON.stringify(c()))}
function begin(country,seed){e.start("cognitive",country,seed);ack();assert(e.intent({action:"pause",enabled:false}).ok)}
for(const country of ["FR","US"])for(const seed of [101,102]){
 begin(country,seed);ck(s().mission==="cognitive"&&s().hybrid&&s().airWing.sites.some(b=>b.kind==="carrier"),country+" "+seed+" dedicated joint scenario");
 ck(!order("publish").ok&&!order("unknown").ok,"no order before a report");
 ck(wait(()=>c().report),"seeded report arrives");fixture("cg-alert");
 ck(c().report.status==="Non confirmé"&&c().report.confidence===20&&!JSON.stringify(c()).includes('"cause"'),"public report not truth");
 ck(!order("publish").ok&&!order("cross").ok&&!order("review",{run:-1}).ok,"evidence gate and stale run");
 const load0=c().pressure;ck(order("triage").ok&&!order("review").ok,"exclusive team");
 ck(!e.intent({action:"hybrid_order",run:s().runId,option:"prepare"}).ok,"mutual exclusion with hybrid staff");
 ck(wait(()=>!c().task)&&c().pressure<load0,"triage reduces workload");
 ck(order("review").ok,"review accepted");
 e.intent({action:"pause",enabled:true});const remaining=c().task.remaining;ck(e.advance(600).done===0&&c().task.remaining===remaining,"pausing freezes analysis");fixture("cg-busy");e.intent({action:"pause",enabled:false});
 ck(wait(()=>!c().task)&&c().report.confidence===55&&!order("review").ok,"one source not sufficient; cannot repeat");
 ck(order("cross").ok&&wait(()=>!c().task),"independent corroboration");
 ck(c().report.status===(seed%2?"Fait partiel confirmé":"Rapport contredit")&&c().report.confidence===90&&!order("cross").ok,"cause fixed, confidence bounded");fixture("cg-evidence");
 ck(order("liaison").ok&&wait(()=>!c().task),"partner consultation");
 const trust=c().trust,coh=c().cohesion;ck(order("publish").ok&&wait(()=>!c().task),"fact-based communication");
 ck(c().verified===1&&c().trust>=trust&&c().cohesion>=coh&&!order("publish").ok,"bounded effect not farmable");
 ck(wait(()=>c().report?.id==="CG-2",250),"next report independent");
 ck(!s().hybrid.incident,"no simultaneous hybrid and cognitive incident");
 ck(order("review").ok&&wait(()=>!c().task)&&order("cross").ok&&wait(()=>!c().task)&&order("publish").ok&&wait(()=>!c().task),"second report assessed");
 ck(c().verified===2&&c().verdict==="success"&&s().objectives.some(o=>o.name.includes("deux rapports")&&o.state===1),"non-kinetic objective succeeds");
 ck(wait(()=>s().hybrid.incident,100),"hybrid incidents still occur");
}
begin("FR",101);ck(wait(()=>c().report),"inaction path");
let initial=c().trust,coal=c().cohesion;ck(wait(()=>c().missed===1,90),"deadline enforced");ck(c().trust<initial&&c().cohesion<coal&&!c().report,"inaction reduces actual confidence and coalition");
begin("FR",101);ck(wait(()=>c().report),"cautious path");initial=c().trust;ck(order("brief").ok&&wait(()=>!c().task),"provisional statement accepted");ck(!order("brief").ok,"cannot repeatedly brief");ck(wait(()=>c().missed===1,90)&&c().trust>=initial-4,"provisional communication mitigates timeout");
e.start("hybrid","FR",101);ck(!s().cognitive&&s().hybrid,"v30 remains standalone");
e.start("hc","FR",101);ck(!s().cognitive&&!s().hybrid,"naval scenario unaffected");
console.log("RESULT "+n+"/"+n);
