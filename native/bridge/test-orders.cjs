"use strict";
const assert=require("node:assert/strict"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");let n=0;
function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
e.start("asw","FR",102);
let s=e.snapshot();if(s.pendingCrisis)e.intent({action:"crisis_ack",crisis:s.pendingCrisis});
let u=s.units.find(u=>u.id==="FREMM-1");
check(e.intent({action:"select",unit:u.id}).ok,"select own frigate");
check(e.intent({action:"unit_order",unit:u.id,option:"pat",x:u.x,y:u.y-15}).ok,"patrol order received");
check(run('S.sel.patrol?.length===2')===true,"original patrol route installed");
s=e.snapshot();u=s.units.find(u=>u.id==="SNA-1");
check(e.intent({action:"select",unit:u.id}).ok,"select submarine");
let z=u.orders.find(o=>o.id.startsWith("z:")&&o.ok);
check(!!z,"engine offers depth change");
check(e.intent({action:"unit_order",unit:u.id,option:z.id}).ok,"depth order transmitted");
check(!e.intent({action:"unit_order",unit:u.id,option:"kill"}).ok,"arbitrary attack not allowed");
console.log("RESULT",n+"/"+n);
