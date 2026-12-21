"use strict";
const e=require("./engine.cjs"),{run}=require("./headless-harness.cjs"),assert=require("node:assert/strict");
const mode=process.argv[2]||"ring",country=process.argv[3]||"FR",seed=Number(process.argv[4]||101);
const audit=process.argv.includes("--audit");
const opts=["assist","auth","repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];
e.start("rescue",country,seed);let s=e.snapshot(),id=s.nativeMission.ship,assigned=false,lastLog=[],n=0,minSep=1e9,formationTime=0,station=0,outside=0,validSamples=0;
const order=option=>{const r=e.intent({action:"unit_order",unit:id,option});assert(r.ok,JSON.stringify(r));};
let group=[],switched=false;
if(audit)run(`globalThis.__formAudit={frames:0,shipSteps:0,landSteps:0,unsafeSegments:0,minEscort:1e9,minConvoy:1e9,belowNominal:0,prior:{}};
 const __auditTickOriginal=__navTick;
 __navTick=()=>{__auditTickOriginal();const A=__formAudit,L=S.units.filter(u=>u.nativeEscort&&u.escort),C=hcAfloat();
 if(L.length)A.frames++;
 for(let i=0;i<L.length;i++){const u=L[i],p=A.prior[u.id];A.shipSteps++;
 if(!seaAt(u.x,u.y))A.landSteps++;
 if(p&&dist(p,u)>0&&!navLos(p.x,p.y,u.x,u.y,0,0))A.unsafeSegments++;
 for(const v of L.slice(i+1)){const d=dist(u,v);A.minEscort=Math.min(A.minEscort,d);if(d<SEP.sea-.1)A.belowNominal++;}
 for(const v of C)A.minConvoy=Math.min(A.minConvoy,dist(u,v));}
 A.prior=Object.fromEntries(L.map(u=>[u.id,{x:u.x,y:u.y}]));};`);
e.intent({action:"pause",enabled:false});
while(!s.over&&n++<3500){
 s=e.snapshot();
 if(s.pendingCrisis){
   const c=s.crises.find(c=>c.id===s.pendingCrisis);
   const a=opts.filter(x=>mode!=="inaction"||x!=="auth").map(x=>c.actions.find(y=>y.id===x&&y.ok&&(!y.confirmation||x==="auth"))).find(Boolean);
   if(a){const r=e.intent({action:"crisis_action",crisis:c.id,option:a.id,confirm:!!a.confirmation});assert(r.ok,JSON.stringify(r));lastLog.push([Math.round(s.time),c.title,a.id]);}
   assert(e.intent({action:"crisis_ack",crisis:c.id}).ok);s=e.snapshot();continue;
 }
 const u=s.units.find(u=>u.id===id);
 if(u){
  const d=u.damage;
  if(!d.team){if(d.fire>0)order("dc:fire");else if(d.flood>0)order("dc:flood");else if(d.propulsion<60&&d.kits>0)order("dc:repair:propulsion");}
 }
 if(!assigned&&s.nativeMission.goals[2].state===1&&s.nativeMission.goals[1].state===1&&mode!=="inaction"){
   group=s.units.filter(u=>u.groupEligible).map(u=>u.id);
   if(group.length>=2){
     const r=e.intent({action:"nav_formation",mode:mode==="switch"?"screen":mode,run:s.runId,units:group,...(mode==="custom"?{offsets:group.map((_,i)=>({forward:i===0?36:-10,lateral:i===0?0:(i===1?-31:31)}))}:{})});
     if(r.ok){assigned=true;lastLog.push([Math.round(s.time),mode,group]);}
   }
 }
 if(mode==="switch"&&assigned&&!switched&&s.time>=180){
   const r=e.intent({action:"nav_formation",mode:"ring",run:s.runId,units:group});
   if(r.ok){switched=true;lastLog.push([Math.round(s.time),"switch:ring"]);}
 }
 const before=s.time;let step=e.advance(300);s=e.snapshot();
 if(assigned&&s.units.some(u=>u.formation)){
   formationTime+=Math.max(0,s.time-before);
   const a=run('(()=>{const L=S.units.filter(u=>u.nativeEscort&&u.escort),C=hcAfloat();return {size:L.length,sea:L.every(u=>seaAt(u.x,u.y)),min:Math.min(1e9,...L.flatMap((u,i)=>L.slice(i+1).map(v=>dist(u,v)))),station:L.filter(u=>u.nativeEscort.state==="on_station").length,near:L.filter(u=>dist(u,S.convoy)<90).length}})()');
   validSamples++;station+=a.station;outside+=a.size-a.near;minSep=Math.min(minSep,a.min);
   assert(a.sea,"escort samples on land");
 }
}
assert(s.over,"natural end");
let metrics={country,seed,mode,assigned,switched,group,time:s.time,score:s.debrief.score,goals:s.nativeMission.goals.map(g=>g.state),success:s.nativeMission.success,arrived:s.convoy.arrived,lost:s.convoy.lost,escorted:s.nativeMission.escortSeconds,formationTime:Math.round(formationTime),sampledStation:station,shipSamplesOutsideEscortRadius:outside,minSampledSeparation:Math.round(minSep*100)/100,samples:validSamples,log:lastLog};
if(audit){const a=run("JSON.parse(JSON.stringify(__formAudit))");delete a.prior;metrics.fixedStepAudit=a;assert(a.frames>0&&a.landSteps===0&&a.unsafeSegments===0,"fixed-step maritime safety");}
console.log(JSON.stringify(metrics));
if(mode!=="inaction"){
 assert(assigned&&formationTime>30&&station>0&&validSamples>0,"formation actually exercised");
 assert(s.convoy.arrived+s.convoy.lost+s.convoy.sheltered===s.convoy.total,"manifest consistency");
 if(mode==="switch")assert(switched,"formation changed in live mission");
}
console.log("PASS simulation and formation invariants; mission success="+s.nativeMission.success);
