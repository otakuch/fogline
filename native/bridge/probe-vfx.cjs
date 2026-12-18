const e=require("./engine.cjs"),fs=require("fs");
const country=process.argv[2]||"FR",seed=Number(process.argv[3]||101);
e.start("hc",country,seed);e.intent({action:"pause",enabled:false});
let assigned=false,events=new Map(),history=[],segments=[],savedAt=-1;
const allowed=["auth","repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];
for(let i=0;i<2400&&!e.snapshot().over;i++){
 let s=e.snapshot();
 if(s.pendingCrisis){let c=s.crises.find(c=>c.id===s.pendingCrisis);let a=allowed.map(x=>c.actions.find(y=>y.id===x&&y.ok&&(!y.confirmation||x==="auth"))).find(Boolean);if(a)e.intent({action:"crisis_action",crisis:c.id,option:a.id,confirm:a.confirmation});e.intent({action:"crisis_ack",crisis:c.id});history=[];continue;}
 if(!assigned){while(e.snapshot().convoy.commands?.some(c=>c.id==="esc"&&c.ok)){if(!e.intent({action:"convoy_command",option:"esc"}).ok)break;}assigned=true;}
 for(const v of s.weaponEvents)if(!events.has(v.id)){events.set(v.id,v);console.log(JSON.stringify(v));}
 if(s.time>=250&&s.time<310){
   history.push(s);
   if(history.length===96){segments.push({start:history[0].time,frames:history.slice()});history=[];}
   e.advance(5);
 }else{e.advance(600);}
 if(s.time>310)break;
}
const wanted=segments.filter(g=>g.frames.at(-1).weaponEvents.some(v=>v.time>g.start+.5&&v.time<g.start+6.5));
fs.writeFileSync("godot/tests/volumetric-combat-replay.json",JSON.stringify({terrain:e.terrain(),segments:wanted,events:[...events.values()]}));
console.log("segments",wanted.map(g=>[g.start,g.frames.at(-1).weaponEvents.filter(v=>v.time>=g.start&&v.time<g.start+8).map(v=>v.family+":"+v.stage)]));
