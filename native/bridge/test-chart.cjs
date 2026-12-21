"use strict";
const assert=require("node:assert/strict"),e=require("./engine.cjs");
let n=0;
function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
for (const country of ["FR","US"]){
 e.start("rescue",country,101);
 let s=e.snapshot(),u=s.units.filter(x=>x.surface)[1],run=s.runId;
 const cmd=(action,more={})=>e.intent({action,run,unit:u.id,x:u.x-15,y:u.y,...more});
 check(!cmd("chart_move").ok,"crisis blocks drag");
 while(s.pendingCrisis){e.intent({action:"crisis_ack",crisis:s.pendingCrisis});s=e.snapshot()}
 const land=require("./headless-harness.cjs").run('(()=>{for(let y=10;y<H;y+=20)for(let x=10;x<W;x+=20)if(!seaAt(x,y))return {x,y}})()');
 check(land&&cmd("chart_preview",land).reason==="Destination en mer requise","land preview refused");
 check(!cmd("chart_move",land).ok,"land release refused");
 const baseline=JSON.stringify(s);
 const preview=cmd("chart_preview");console.log(country,preview);
 check(preview.ok&&preview.path.length&&preview.seconds>0,"engine route and ETA");
 check(JSON.stringify(e.snapshot())===baseline,"no observable change on hover");
 check(!cmd("chart_preview",{x:-2}).ok&&!cmd("chart_move",{x:-2}).ok,"map limits");
 check(!cmd("chart_move",{unit:s.units.find(x=>!x.surface).id}).ok,"non-ship rejected");
 check(!cmd("chart_move",{unit:"MAYDAY"}).ok,"track rejected");
 check(!cmd("chart_move",{run:run-1}).ok,"stale session rejected");
 check(e.snapshot().selectedUnit===s.selectedUnit,"rejections preserve selection");
 check(cmd("chart_menu",{enabled:true}).ok&&cmd("chart_menu",{enabled:true}).ok,"idempotent pause");
 check(e.snapshot().pauseCauses.filter(x=>x==="native-menu").length===1,"one menu cause");
 check(!cmd("chart_move").ok,"modal blocks map order");
 cmd("chart_menu",{enabled:false});
 check(e.snapshot().pauseCauses.includes("native-user")&&!e.snapshot().pauseCauses.includes("native-menu"),"user pause remains");
 cmd("chart_menu",{enabled:true});cmd("pause",{enabled:false});
 check(!e.advance(12).done,"menu independent of player pause");
 check(cmd("chart_menu",{enabled:false,choice:{action:"chart_move",unit:u.id,x:u.x-15,y:u.y}}).ok,"atomic menu choice");
 check(!cmd("chart_menu",{enabled:false,choice:{action:"chart_move",unit:u.id,x:u.x-15,y:u.y}}).ok,"no replay on close");
 let a=e.snapshot().units.find(x=>x.id===u.id);
 check(a.x===u.x&&a.y===u.y&&e.snapshot().selectedUnit===u.id,"no teleport");
 check(JSON.stringify(a.route)===JSON.stringify(preview.path),"preview matches installed route");
 e.advance(60);a=e.snapshot().units.find(x=>x.id===u.id);
 check(a.x<u.x&&a.x>u.x-15,"movement over time");
 check(cmd("chart_cancel").ok&&!e.snapshot().units.find(x=>x.id===u.id).route,"cancel route");
 check(cmd("chart_move").ok,"direct drag");
}
console.log("RESULT",n+"/"+n);
