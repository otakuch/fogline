"use strict";
const assert=require("node:assert/strict"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");let n=0;
function check(v,m){assert.ok(v,m);console.log("PASS",m);n++}
e.start("hc","FR",101);
let s=e.snapshot(),old=s.runId;
check(s.weaponEvents.length===0&&s.projectiles.length===0,"new session empty");
// Isolated adapter contract tests, not gameplay: deliberate FE fixture emission.
run(`(()=>{const u=S.units.find(u=>UT[u.type].naval),p={x:u.x,y:u.y,n:999001,side:"b",by:u.id};
 FE.emit("fire",{u,m:p});FE.emit("fire",{u:{x:u.x,y:u.y,id:"enemy"},m:{x:u.x,y:u.y,n:999002,side:"b"}});
 FE.emit("fire",{u,m:{x:u.x,y:u.y,n:999003,side:"r"}});
 const T={pid:"QA-T",by:u.id,x:u.x,y:u.y};FE.emit("torp",{u,T});
 FE.emit("trk",{idn:"own",o:p,st:"lost"});FE.emit("torpEnd",{T,out:"wrong"});
 FE.emit("gun",{u,m:{det:0,x:0,y:0,n:42},c:{type:"swarm",silent:true},ok:true});
})()`);
s=e.snapshot();check(s.weaponEvents.length===4,"only owned launch/result fixture events accepted");
check(s.weaponEvents.map(x=>x.family).join(",")==="antinavire,torpille,antinavire,torpille","two real adapter families");
check(s.weaponEvents.filter(x=>x.stage==="resolve").every(x=>x.result==="no_confirmed_hit"),"no false or hidden impact outcome");
check(s.weaponEvents.every(x=>Object.keys(x).sort().join(",")==="family,id,pid,point,result,stage,time,unit"),"public DTO allowlist");
check(s.projectiles.length===0,"fixture event cannot create a simulated projectile");
e.start("hc","FR",101);s=e.snapshot();
check(s.runId!==old&&s.weaponEvents.length===0,"same seed new session resets stream");
console.log("RESULT",n+"/"+n);
