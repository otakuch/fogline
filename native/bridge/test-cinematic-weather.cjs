"use strict";
// Real public snapshots from deterministic gameplay; no hidden fields or forced fixtures.
const e=require("./engine.cjs"),fs=require("node:fs"),assert=require("node:assert/strict");
const opts=["auth","repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];
e.start("hc","FR",103);let prev=e.snapshot(),before=prev,weather=null,assigned=false;const terrain=e.terrain();
assert(!prev.convoy.roughWeather,"no advance weather knowledge");
e.intent({action:"pause",enabled:false});
for(let i=0;i<1200&&!e.snapshot().over;i++){
  const s=e.snapshot();
  if(s.pendingCrisis){
    const c=s.crises.find(x=>x.id===s.pendingCrisis);
    const a=opts.map(x=>c.actions.find(y=>y.id===x&&y.ok&&(!y.confirmation||x==="auth"))).find(Boolean);
    if(a)assert(e.intent({action:"crisis_action",crisis:c.id,option:a.id,confirm:a.confirmation}).ok);
    assert(e.intent({action:"crisis_ack",crisis:c.id}).ok);
  }else if(!assigned){
    for(let j=0;j<20&&e.snapshot().convoy.commands?.some(c=>c.id==="esc"&&c.ok);j++)if(!e.intent({action:"convoy_command",option:"esc"}).ok)break;
    assigned=true;
  }
  const q=e.snapshot();
  if(q.active&&!q.paused&&!q.pendingCrisis){
    if(q.convoy.roughWeather){weather=q;break;}
    before=q;
  }
  e.advance(120);
}
assert(weather&&weather.convoy.roughWeather&&weather.convoy.weatherRemaining>0,"actual weather observed");
assert(!before.convoy.roughWeather&&before.time<weather.time,"public calm snapshot before weather");
fs.writeFileSync("godot/tests/cinematic-weather-replay.json",JSON.stringify({terrain,before,weather}));
console.log("PASS actual weather observed at t="+weather.time+"; public remaining="+weather.convoy.weatherRemaining);
console.log("PASS earlier snapshot has no weather flag");
console.log("RESULT 2/2");
