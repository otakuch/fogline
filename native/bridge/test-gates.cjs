"use strict";
const assert=require("node:assert/strict"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");let n=0;
function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
e.start("asw","FR",101);
let s=e.snapshot();
if(s.pendingCrisis)e.intent({action:"crisis_ack",crisis:s.pendingCrisis});
e.intent({action:"pause",enabled:false});
// Run until the original engine creates an undersea crisis; then use a dedicated controlled fixture.
for(let i=0;i<36&&!run('S.crises.some(c=>c.type==="sub")');i++){
 s=e.snapshot();if(s.pendingCrisis)e.intent({action:"crisis_ack",crisis:s.pendingCrisis});e.advance(600);
}
check(run('S.crises.some(c=>c.type==="sub")'),"real crisis instantiated");
const results=JSON.parse(run(`JSON.stringify((()=>{
 const c=S.crises.find(c=>c.type==="sub");
 c.found=true;c.silent=false;c.closed=false;c.choice=null;c.cov=.899;c.located=true;
 const ids=()=>__nativeCrisisActions(c).filter(a=>a.id==="kill"||a.id.startsWith("torpu:"));
 const low=ids().map(a=>({ok:a.ok,why:a.why}));
 c.cov=.9;c.cls=null;
 const unknown=ids().map(a=>({ok:a.ok,why:a.why,confirmation:a.confirmation}));
 return {low,unknown};
})())`));
check(results.low.length>0&&results.low.every(a=>!a.ok&&a.why.includes("90 %")),"native weapon gate refuses 89.9% localization");
check(results.unknown.length>0&&results.unknown.every(a=>!a.ok&&a.why==="Hostilité non confirmée"),"90% not sufficient for hostility");
check(results.unknown.every(a=>a.confirmation),"all exposed ASW weapon actions require explicit confirmation");
console.log("RESULT",n+"/"+n);
