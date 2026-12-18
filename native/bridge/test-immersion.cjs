"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");let checks=0;
function check(v,l){assert.ok(v,l);console.log("PASS",l);checks++}
e.start("hc","FR",101);
let s=e.snapshot();check(!s.defenseEvents.length,"fresh session contains no past events");
check(s.convoy.roughWeather===false,"no upcoming weather disclosed");
const terrain=e.terrain();
const weatherScheduled=run('S.hc.evs.some(e=>e.k==="meteo")');
const allowed=["auth","repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];
let assigned=false,fixture=false,observed=0,weather=false,prev=s,lastEventId=0;
run(`globalThis.__qaObserved=[];for(const k of ["gun","icp"])FE.on(k,(kind,d)=>{if(d?.c&&["swarm","salvo"].includes(d.c.type)&&!d.c.silent&&!hid(d.c)&&d.m?.det&&S.units.includes(d.u))__qaObserved.push({time:S.t,unit:d.u.id,track:__nativeAirTrackId(d.c,d.m),result:d.ok?"intercepted":"attempt_failed",origin:{x:d.u.x,y:d.u.y},point:{x:d.m.x,y:d.m.y}})},"qa-public-fixture")`);
e.intent({action:"pause",enabled:false});
for(let i=0;i<800&&!e.snapshot().over;i++){
 s=e.snapshot();
 if(s.convoy.roughWeather)weather=true;
 if(s.pendingCrisis){
   const c=s.crises.find(c=>c.id===s.pendingCrisis);
   const a=allowed.map(x=>c.actions.find(y=>y.id===x&&y.ok&&(!y.confirmation||x==="auth"))).find(Boolean);
   if(a)e.intent({action:"crisis_action",crisis:c.id,option:a.id,confirm:a.confirmation});
   e.intent({action:"crisis_ack",crisis:c.id});
 }else if(!assigned){
   for(let j=0;j<20&&e.snapshot().convoy.commands?.some(c=>c.id==="esc"&&c.ok);j++)if(!e.intent({action:"convoy_command",option:"esc"}).ok)break;
   assigned=true;
 }
 for(const v of s.defenseEvents){
   if(v.id<=lastEventId)continue;
   lastEventId=v.id;observed++;
   const exact=JSON.parse(run("JSON.stringify(__qaObserved)")).find(o=>o.time===v.time&&o.track===v.track&&o.unit===v.unit&&o.result===v.result);
   assert(exact,"event from genuine public FE callback");assert.deepEqual(v.origin,exact.origin);assert.deepEqual(v.point,exact.point);
   assert(!("civ" in v)&&!("truth" in v));
   if(!fixture&&s.active&&!s.paused&&!s.pendingCrisis&&s.time-v.time<=3){
     fs.writeFileSync("godot/tests/immersion-before.json",JSON.stringify(prev));
     fs.writeFileSync("godot/tests/immersion-event.json",JSON.stringify(s));
     fs.writeFileSync("godot/tests/immersion-terrain.json",JSON.stringify(terrain));
     fixture=true;
   }
 }
 prev=s;
 e.advance(s.defense.length?60:600);
}
s=e.snapshot();check(s.over&&s.debrief.success,"original mission natural victory");
check(s.convoy.arrived===6&&s.convoy.lost===0,"six ships arrived");
check(observed>0,"public event positions verified against engine emission");
check(fixture,"actual public event and preceding snapshot captured for render tests");
if(weatherScheduled)check(weather,"scheduled rough-weather state observed");else console.log("SKIP seed contains no scheduled weather incident; see controlled fixture in test-mechanics-v090.cjs");
check(s.defenseEvents.length<=12,"bounded event list");
const end=s;
e.start("hc","FR",101);
check(e.snapshot().defenseEvents.length===0,"same seed new session resets event history");
console.log("OUTCOME",JSON.stringify({score:end.debrief.score,arrived:end.convoy.arrived,observed,weather,fixture}));
console.log("RESULT",checks+"/"+checks);
