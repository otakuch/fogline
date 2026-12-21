"use strict";
const assert=require("node:assert/strict"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");let n=0;
function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
function ack(){let s=e.snapshot();while(s.pendingCrisis){e.intent({action:"crisis_ack",crisis:s.pendingCrisis});s=e.snapshot()}return s}
for(const country of ["FR","US"]){
 e.start("rescue",country,101);let s=ack(),ids=s.units.filter(u=>u.groupEligible).map(u=>u.id),u=s.units.find(v=>v.id===ids[0]),rid=s.runId;
 const cmd=(action,extra={})=>e.intent({action,run:rid,units:ids,...extra});
 const offsets=ids.map((_,i)=>({forward:0,lateral:28+i*16}));
 check(cmd("nav_route",{points:[{x:u.x-10,y:u.y},{x:u.x-22,y:u.y+12},{x:u.x-34,y:u.y+4}]}).ok,"prepare coastal move");
 e.intent({action:"pause",enabled:false});
 for(let i=0;i<60;i++){e.advance(60);s=ack();if(!s.units.some(v=>v.navigation))break}
 e.intent({action:"pause",enabled:true});s=ack();
 check(!s.units.some(v=>v.navigation),"waypoints completed");
 check(cmd("chart_menu",{enabled:true}).ok,"menu pause");
 for(const mode of ["screen","column","ring","line","echelon","custom"]){
   let before=JSON.stringify(e.snapshot()),res=cmd("nav_formation_preview",{mode,offsets});
   check(res.ok&&res.plans.length===ids.length,mode+" preview");
   check(JSON.stringify(e.snapshot())===before,mode+" preview nonmutation");
   check(res.plans.every(p=>p.path.length&&p.target),mode+" paths and stations");
   check(!cmd("nav_formation",{mode,offsets}).ok,mode+" direct order blocked by menu");
   const result=cmd("chart_menu",{enabled:false,choice:{action:"nav_formation",units:ids,mode,offsets}});
   check(result.ok,mode+" confirm");
   s=e.snapshot();
   check(s.units.filter(u=>u.formation?.mode===mode).length===ids.length,mode+" ordered all");
   check(s.pauseCauses.includes("native-user")&&!s.pauseCauses.includes("native-menu"),mode+" player pause retained");
   check(ids.every(id=>{const a=JSON.parse(before).units.find(v=>v.id===id),b=s.units.find(v=>v.id===id);return a.x===b.x&&a.y===b.y}),mode+" no teleport");
   check(cmd("chart_menu",{enabled:true}).ok,"reopen menu");
 }
 let before=JSON.stringify(e.snapshot());
 for(const wrong of [[],[{forward:0,lateral:101}],ids.map(()=>({forward:0,lateral:30})),ids.map(()=>({forward:"0",lateral:25}))]){
   check(!cmd("nav_formation_preview",{mode:"custom",offsets:wrong}).ok,"invalid custom refused");
 }
 check(!cmd("nav_formation_preview",{mode:"custom",offsets,run:rid-1}).ok,"stale session refused");
 check(JSON.stringify(e.snapshot())===before,"invalid preview unchanged");
 check(cmd("chart_menu",{enabled:false}).ok,"close menu");
 check(cmd("nav_cancel").ok,"cancel");
 check(!e.snapshot().units.some(u=>u.formation),"all formations canceled");
}
console.log("RESULT",n+"/"+n);
