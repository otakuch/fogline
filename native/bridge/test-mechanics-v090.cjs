"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");let n=0;
function check(v,label){assert.ok(v,label);console.log("PASS",label);n++}
for (const country of ["FR","US"]){
 e.start("hc",country,101);
 let s=e.snapshot();if(s.pendingCrisis)e.intent({action:"crisis_ack",crisis:s.pendingCrisis});
 s=e.snapshot();const u=s.units.find(u=>u.orders.some(o=>o.id==="cancel_nav")),id=u.id;
 const point=JSON.parse(run(`JSON.stringify((()=>{const u=S.units.find(u=>u.id===${JSON.stringify(id)});for(let dx of [8,-8,16,-16,0])for(let dy of [8,-8,16,-16,0]){if(!dx&&!dy)continue;const p={x:u.x+dx,y:u.y+dy};if(!__nativeRouteCheck(u,p,"move"))return p;}return null;})())`));
 check(point,country+" valid maritime destination");
 const land=JSON.parse(run('JSON.stringify((()=>{for(let x=2;x<W;x+=8)for(let y=2;y<H;y+=8)if(!seaAt(x,y))return {x,y};})())'));
 for(const action of ["move","unit_order"]){
   check(!e.intent({action,unit:id,option:"move",...land}).ok,country+" rejects land via "+action);
   check(!e.intent({action,unit:id,option:"move",x:Number(run("W")),y:point.y}).ok,country+" rejects exact boundary via "+action);
 }
 check(e.intent({action:"move",unit:id,...point}).ok,country+" normal movement accepted");
 check(e.snapshot().units.find(u=>u.id===id).orders.some(o=>o.id==="cancel_nav"&&o.ok),country+" cancellation advertised");
 check(e.intent({action:"unit_order",unit:id,option:"cancel_nav"}).ok,country+" cancellation accepted");
 check(!e.intent({action:"unit_order",unit:id,option:"cancel_nav"}).ok,country+" repeated cancellation refused");
 check(run(`S.units.find(u=>u.id===${JSON.stringify(id)}).path.length===0`),country+" actual path cleared");
 run(`S.units.find(u=>u.id===${JSON.stringify(id)}).rtb=true`);
 check(!e.snapshot().units.find(u=>u.id===id).orders.find(o=>o.id==="move").ok,country+" returning unit move disabled (fixture)");
 check(!e.intent({action:"move",unit:id,...point}).ok,country+" returning unit move refused (fixture)");
 run(`S.units.find(u=>u.id===${JSON.stringify(id)}).rtb=false`);
 check(e.snapshot().paused,country+" orders preserve user pause");
 check(e.intent({action:"unit_order",unit:id,option:"pat",...point}).ok,country+" patrol accepted");
 check(e.intent({action:"unit_order",unit:id,option:"cancel_nav"}).ok,country+" patrol cancelled");
 check(run(`!S.units.find(u=>u.id===${JSON.stringify(id)}).patrol`),country+" actual patrol cleared");
 check(e.intent({action:"convoy_command",option:"esc"}).ok,country+" assign escort");
 s=e.snapshot();const esc=s.units.find(u=>u.defense.escort);
 check(esc&&e.intent({action:"select",unit:esc.id}).ok,country+" select actual escort");
 check(e.intent({action:"unit_order",unit:esc.id,option:"cancel_nav"}).ok,country+" escort cancelled");
 check(e.snapshot().convoy.escorts===s.convoy.escorts-1,country+" convoy escort count updated");
 e.intent({action:"select",unit:id});

 check(s.units.every(u=>u.resources&&Object.values(u.resources).every(v=>v===null||Number.isFinite(v))),country+" resource DTO finite or null");
 if(country==="FR") {fs.writeFileSync("godot/tests/mechanics-ui.json",JSON.stringify(e.snapshot()));fs.writeFileSync("godot/tests/mechanics-terrain.json",JSON.stringify(e.terrain()));}
}
e.start("hc","FR",101);
check(e.snapshot().convoy.weatherRemaining===0,"future weather not disclosed");
run("S.hc.wxU=S.t+60;S.hc.ships[0].dis=S.t+45");
let s=e.snapshot();check(s.convoy.roughWeather&&s.convoy.weatherRemaining===60&&s.convoy.ships[0].disabled,"active weather and breakdown displayed (fixture)");
run("S.hc.wxU=S.t;S.hc.ships[0].dis=S.t");
s=e.snapshot();check(!s.convoy.roughWeather&&s.convoy.weatherRemaining===0&&!s.convoy.ships[0].disabled,"expired states cleared (fixture)");
run("hcDamage(S.hc.ships[0],1)");check(e.snapshot().convoy.lost===0&&!e.snapshot().convoy.thresholdTriggered,"damage is not loss (fixture)");
run("hcDamage(S.hc.ships[0],100);hcDamage(S.hc.ships[1],100)");check(e.snapshot().convoy.lost===2&&!e.snapshot().convoy.thresholdTriggered,"two of six losses below threshold (fixture)");
run("hcDamage(S.hc.ships[2],100);hcCheck();hcCheck()");s=e.snapshot();check(s.convoy.lost===3&&s.convoy.thresholdTriggered,"three of six losses trigger threshold (fixture)");
check(run('S.hc.events.filter(e=>e.id==="humanitarian-loss-threshold").length===1'),"one threshold event after repeated check (fixture)");
console.log("RESULT",n+"/"+n);
