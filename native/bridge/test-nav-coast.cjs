"use strict";
const e=require("./engine.cjs"),{run}=require("./headless-harness.cjs"),assert=require("node:assert/strict");let n=0;
function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
function ack(){let s=e.snapshot();while(s.pendingCrisis){e.intent({action:"crisis_ack",crisis:s.pendingCrisis});s=e.snapshot()}return s}
for(const country of ["FR","US"]){
 e.start("rescue",country,101);let s=ack(),u=s.units.filter(x=>x.surface)[0],id=u.id;
 const found=run('(()=>{const u=S.units[0];for(let x=565;x<820;x+=9)for(let y=450;y<700;y+=9){if(seaAt(x,y)&&!navLos(u.x,u.y,x,y,0,0)){const l=__navLeg(u,u,{x,y});if(l&&l.path.length>=2)return {p:{x,y},end:l.target}}}})()');
 check(!!found,country+" coastal route fixture from actual map");
 let p={units:[id],run:s.runId,points:[found.p,{x:u.x,y:u.y}]};
 let preview=e.intent({action:"nav_preview",...p});
 check(preview.ok&&preview.plans[0].legs[0].path.length>1,"real routed segments");
 const legs=preview.plans[0].legs;
 const safe=run("(()=>{let a=S.units[0];const legs="+JSON.stringify(legs)+";for(const leg of legs)for(const b of leg.path){if(!navLos(a.x,a.y,b.x,b.y,0,0)||!seaAt(b.x,b.y))return false;a=b}return true})()");
 check(safe,"all preview segments safe");
 check(e.intent({action:"nav_route",...p}).ok,"multi-leg coastal route committed");
 e.intent({action:"pause",enabled:false});
 let reached=false,complete=false,allSea=true,minSep=1e9,maxDisplacement=0,last={x:u.x,y:u.y};
 for(let i=0;i<5000;i++){
   const tick=e.advance(1);
   if(tick.done===0){ack();continue;}
   const a=run('(()=>{const u=S.units[0];return {x:u.x,y:u.y,sea:seaAt(u.x,u.y),index:u.nativeRoutePlan?.index,notice:u.nativeNavNotice}})()');
   allSea&&=a.sea;maxDisplacement=Math.max(maxDisplacement,Math.hypot(a.x-last.x,a.y-last.y));last=a;
   if(a.index===1){reached=true;check(Math.hypot(a.x-found.end.x,a.y-found.end.y)<=2,"first waypoint actually visited");break;}
 }
 check(reached,"first coastal waypoint not skipped");
 check(allSea&&maxDisplacement<1.6,"every fixed step sampled: sea and continuous movement");
 s=e.snapshot();e.intent({action:"pause",enabled:true});
 check(e.intent({action:"nav_cancel",run:s.runId,units:[id]}).ok,"cancel between passages");
 check(!e.snapshot().units.find(u=>u.id===id).navigation,"remaining leg removed");
}
console.log("RESULT",n+"/"+n);
