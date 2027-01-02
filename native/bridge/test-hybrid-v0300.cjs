"use strict";
const assert=require("node:assert/strict"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs"),fs=require("node:fs");let n=0;
function ck(v,msg){assert(v,msg);console.log("PASS",msg);n++}
const s=()=>e.snapshot(),h=()=>s().hybrid;
const order=(option,extra={})=>e.intent({action:"hybrid_order",run:s().runId,option,...extra});
function ack(){while(s().pendingCrisis)assert(e.intent({action:"crisis_ack",crisis:s().pendingCrisis}).ok)}
function tick(sec){for(let i=0;i<sec;i++){ack();e.advance(60)}}
function wait(fn,max=120){for(let i=0;i<max&&!fn();i++)tick(1);return fn()}
function start(c,seed){e.start("hybrid",c,seed);ack()}
function resume(){assert(e.intent({action:"pause",enabled:false}).ok)}
function fixture(name){if(process.env.FIXTURES)fs.writeFileSync(process.env.FIXTURES+"/"+name+".json",JSON.stringify(h()))}
for(const c of ["FR","US"]){
 for(const seed of [101,102]){
  start(c,seed);ck(s().mission==="hybrid"&&s().country===c&&s().airWing.sites.some(b=>b.kind==="carrier"),c+" "+seed+" carrier and hybrid context");
  ck(!JSON.stringify(h()).includes('"cause"')&&!JSON.stringify(h()).includes('"causes"'),"no hidden cause in public DTO");
  ck(!order("restore").ok&&!order("unknown").ok&&!order("prepare",{run:-1}).ok,"invalid orders rejected");
  ck(order("prepare").ok&&!order("prepare").ok,"team assigned once");
  ck(e.advance(600).done===0&&h().task.remaining===5,"briefing pause freezes task");
  fixture("briefing");resume();ck(wait(()=>!!h().incident),"incident occurs in simulation");
  ck(h().incident.classification==="Origine indéterminée"&&h().logistics===70&&h().communications===100,"prepared logistics degraded only");
  fixture("incident");
  // A real in-flight shipment, using normal wing order, takes longer on degraded logistics.
  const w=s().airWing,b=w.sites.find(x=>x.hostUnit),land=w.sites.find(x=>!x.hostUnit);
  ck(e.intent({action:"select",unit:b.hostUnit}).ok,"carrier remains selectable");
  ck(e.intent({action:"unit_order",unit:b.hostUnit,run:s().runId,option:"wing:supply:"+land.id}).ok,"stock transfer accepted during incident");
  const rem=s().airWing.shipments[0].remaining;tick(4);
  ck(s().airWing.shipments[0].remaining>rem-4,"degraded logistics delays actual stock arrival");
  ck(!order("restore").ok&&!order("corroborate").ok,"verification gates");
  ck(order("fallback").ok&&!order("investigate").ok,"exclusive team");
  ck(wait(()=>!h().task)&&h().logistics===85,"fallback restores partial capacity");
  ck(order("investigate").ok&&wait(()=>!h().task),"analysis completes");
  ck(h().incident.technical&&!h().incident.corroborated&&h().incident.classification==="Origine indéterminée","single source does not establish cause");
  ck(order("corroborate").ok&&wait(()=>!h().task),"independent corroboration completes");
  ck(h().incident.classification===(seed%2?"Panne technique":"Perturbation intentionnelle ; auteur inconnu"),"seeded cause; no attacker attribution");
  ck(!order("corroborate").ok,"repeat evidence blocked");
  ck(order("isolate").ok&&wait(()=>!h().task)&&h().logistics===80,"confined fallback limited");
  ck(order("restore").ok&&wait(()=>!h().task)&&h().completed===1&&h().logistics===100,"restore permanent progress");
  ck(wait(()=>h().incident?.service==="communications"),"second independent incident");
  ck(h().communications===50&&h().logistics===100&&s().spectrum.link<=50,"existing spectrum link affected");
  fixture("communications");
  ck(wait(()=>h().completed===2,110)&&h().communications===100,"inaction eventually allows service recovery");
  ck(h().history.length===2&&!h().incident&&h().phase===2,"bounded one incident at a time");
 }
}
e.start("airwing-a4","FR",101);ck(s().hybrid===null&&s().airWing!==null,"legacy airwing unchanged");
e.start("hc","FR",101);ck(s().hybrid===null&&s().airWing===null,"legacy naval unaffected");
console.log("RESULT "+n+"/"+n);
