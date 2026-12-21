"use strict";
const assert=require("node:assert/strict"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");let n=0;
function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
function acknowledge(){let s=e.snapshot();while(s.pendingCrisis){e.intent({action:"crisis_ack",crisis:s.pendingCrisis});s=e.snapshot()}return s}
for(const country of ["FR","US"]){
 e.start("rescue",country,101);let s=e.snapshot(),us=s.units.filter(u=>u.groupEligible),u=us[0],ids=us.map(u=>u.id),runId=s.runId;
 const cmd=(action,extra={})=>e.intent({action,run:runId,units:ids,points:[{x:u.x-10,y:u.y},{x:u.x-22,y:u.y+12},{x:u.x-34,y:u.y+4}],...extra});
 check(!cmd("nav_route").ok,"initial modal blocks");
 s=acknowledge();
 const before=JSON.stringify(s),p=cmd("nav_preview");
 check(p.ok&&p.plans.length===ids.length&&p.plans.every(p=>p.legs.length===3&&p.seconds>0),"all paths previewed");
 check(JSON.stringify(e.snapshot())===before,"preview no visible side effect");
 check(!cmd("nav_route",{units:[u.id,u.id]}).ok,"duplicate refused");
 check(!cmd("nav_route",{units:[u.id,"HV-1"]}).ok,"neutral refused");
 check(!cmd("nav_route",{units:[u.id,s.units.find(x=>!x.surface).id]}).ok,"air unit refused");
 check(!cmd("nav_route",{run:runId-1}).ok,"stale session refused");
 check(!cmd("nav_route",{points:[{x:u.x-3,y:u.y},{x:-1,y:0}]}).ok,"invalid later waypoint rejected");
 const land=run('(()=>{for(let y=10;y<H;y+=20)for(let x=10;x<W;x+=20)if(!seaAt(x,y))return {x,y}})()');
 check(!cmd("nav_route",{points:[{x:u.x-10,y:u.y},land]}).ok,"land in later segment rejected");
 check(!cmd("nav_route",{points:Array(9).fill({x:u.x-10,y:u.y})}).ok,"limit eight");
 check(!cmd("nav_route",{points:[{x:u.x,y:u.y}]}).ok,"zero-length refused");
 check(JSON.stringify(e.snapshot())===before,"failed group orders atomic");
 check(cmd("nav_route").ok,"group route accepted");
 s=e.snapshot();
 check(s.paused&&s.units.every(v=>!v.navigation||v.navigation.index===0),"starts paused");
 check(us.every(q=>{const v=s.units.find(v=>v.id===q.id);return v.x===q.x&&v.y===q.y}),"no teleport");
 check(!e.advance(600).done,"pause freezes routes");
 e.intent({action:"pause",enabled:false});
 const visited=new Map(ids.map(id=>[id,new Set([0])]));
 let minSep=Infinity,sea=true;
 for(let i=0;i<60;i++){
   e.advance(60);s=acknowledge();
   for(const v of s.units.filter(q=>ids.includes(q.id)))if(v.navigation)visited.get(v.id).add(v.navigation.index);
   const audit=run('(()=>{const L=S.units.filter(u=>u.nativeRoutePlan);return {sea:L.every(u=>seaAt(u.x,u.y)),min:Math.min(1e9,...L.flatMap((u,i)=>L.slice(i+1).map(v=>dist(u,v))))}})()');
   sea&&=audit.sea;minSep=Math.min(minSep,audit.min);
   if(ids.every(id=>!s.units.find(v=>v.id===id).navigation))break;
 }
 console.log(country,"visited",JSON.stringify([...visited].map(([id,S])=>[id,[...S]])),"min sampled separation",minSep);
 check(ids.every(id=>visited.get(id).has(1)&&visited.get(id).has(2)),"all three legs in order");
 check(ids.every(id=>{const v=s.units.find(v=>v.id===id),q=p.plans.find(p=>p.unit===id).legs[2].target;return v.navNotice==="Route achevée"&&Math.hypot(v.x-q.x,v.y-q.y)<3}),"all final destinations reached");
 check(sea&&minSep>=6.8,"sampled separation and sea validity");
 e.intent({action:"pause",enabled:true});
 for(const mode of ["screen","column","ring"]){
  const res=cmd("nav_formation",{mode});
  check(res.ok,mode+" assigned");
  s=e.snapshot();check(ids.every((id,i)=>{const v=s.units.find(v=>v.id===id);return v.formation.mode===mode&&v.formation.slot===i&&v.defense.escort}),mode+" slots and escort flags");
  check(new Set(res.plans.map(x=>JSON.stringify(x.target))).size===ids.length,mode+" distinct slots");
 }
 check(!cmd("nav_formation",{mode:"cheat"}).ok,"invalid shape rejected");
 check(!cmd("nav_formation",{units:[u.id],mode:"ring"}).ok,"single vessel no group formation");
 check(cmd("nav_cancel").ok&&e.snapshot().units.filter(v=>ids.includes(v.id)).every(v=>!v.formation&&!v.defense.escort&&!v.route),"group cancel");
 check(cmd("nav_formation",{mode:"column"}).ok,"reassign");
 const id=ids[1],v=e.snapshot().units.find(x=>x.id===id);
 check(e.intent({action:"chart_move",run:runId,unit:id,x:v.x-8,y:v.y}).ok,"individual override");
 check(!e.snapshot().units.find(v=>v.id===id).formation&&e.snapshot().units.filter(v=>v.formation).length===ids.length-1,"override only one");
 e.start("rescue",country,102);s=acknowledge();check(!s.units.some(u=>u.navigation||u.formation),"new session reset");
}
console.log("RESULT",n+"/"+n);
