"use strict";
const e=require("./engine.cjs"),fs=require("fs"),{run}=require("./headless-harness.cjs");e.start("hc","FR",101);
let frames=[],assigned=false;
const choices=["auth","repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];
run(`globalThis.__shotCapture=[];for(const k of ["gun","icp"])FE.on(k,(kind,d)=>{if(d?.c&&["swarm","salvo"].includes(d.c.type)&&!d.c.silent&&!hid(d.c)&&d.m?.det&&S.units.includes(d.u))__shotCapture.push({kind,time:S.t,unit:d.u.id,result:d.ok?"intercepted":"attempt_failed",origin:{x:d.u.x,y:d.u.y},point:{x:d.m.x,y:d.m.y}})},"video-test")`);
e.intent({action:"pause",enabled:false});
while(e.snapshot().time<260){
 let s=e.snapshot();
 if(s.pendingCrisis){const c=s.crises.find(c=>c.id===s.pendingCrisis);const a=choices.map(x=>c.actions.find(y=>y.id===x&&y.ok&&(!y.confirmation||x==="auth"))).find(Boolean);if(a)e.intent({action:"crisis_action",crisis:c.id,option:a.id,confirm:a.confirmation});e.intent({action:"crisis_ack",crisis:c.id});}
 else if(!assigned){for(let j=0;j<20&&e.snapshot().convoy.commands?.some(c=>c.id==="esc"&&c.ok);j++)if(!e.intent({action:"convoy_command",option:"esc"}).ok)break;assigned=true;}
 const steps=Math.max(1,Math.min(600,Math.round((260-s.time)*60)));
 e.advance(steps);
}
const start=e.snapshot().time;
for(let i=0;i<96;i++){
 let s=e.snapshot();
 if(s.paused||s.over)throw Error("unexpected pause");
 frames.push(s);e.advance(5); // 12 recorded samples per simulated second, unchanged fixed dt
}
const events=JSON.parse(run("JSON.stringify(__shotCapture)")).filter(v=>v.time>=start&&v.time<start+8&&v.unit==="FREMM-DA-1");
console.log({start,n:frames.length,events});if(!events.length)throw Error("no real naval event");
fs.writeFileSync("godot/tests/ship-fire-replay.json",JSON.stringify({terrain:e.terrain(),frames,start,events,fps:12}));
