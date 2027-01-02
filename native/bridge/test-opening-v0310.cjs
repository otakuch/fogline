"use strict";
const assert=require("node:assert/strict"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");let n=0,rows=0,units=0;
function ck(v,msg){assert(v,msg);console.log("PASS",msg);n++}
const inspect=()=>JSON.parse(run(`JSON.stringify({bad:S.units.filter(u=>__openingExcluded(u)||u.path.length&&!__openingPathSafe(u,u,u.path)||u.type==="sof"&&!u.aboard).map(u=>u.id),n:S.units.length,moving:S.units.filter(u=>u.path.length).length,opening:S.nativeOpening})`));
function check(label){const j=inspect();ck(j.bad.length===0&&j.moving>0,label+" · "+j.n+" units / "+j.moving+" routes");rows++;units+=j.n}
const missions=['hc','asw','c4','i5','rescue','aircombat','airweather','jointair','jointrelief','jointreliefplus','airpolice-i5','airpolice-asw','airpolice-hc','airpolice-c5','airpolice-a4','airpolice-e5','airpolice-m4','airpolice-g4','airwing-i5','airwing-asw','airwing-a4','airwing-e6','hybrid','cognitive'];
for(const m of missions)for(const country of ['FR','US'])for(const seed of [101,102]){try{e.start(m,country,seed)}catch(err){if(!String(err).includes("mission/pays/graine invalide"))throw err;continue}check("native "+m+" "+country+" "+seed)}
const all=JSON.parse(run('JSON.stringify(Object.values(SC).filter(s=>!s.tuto).map(s=>({m:s.id,c:natOpts(s.id)})))'));
for(const {m,c} of all)for(const country of c)for(const seed of [101,102]){
 run(`(()=>{const m="${m}",country="${country}";const deck=SC[m].rec.slice(),pf=nvProf(m),plan=natPlan(m,country,deck,pf?nvFleet(m).ships:[]);newGame(${seed},{sc:m,deck,contested:true,nat:country,natPlan:plan,tmode:"rt",ideal:true,fleet:pf?plan.ships.map(q=>({cls:q.cls,cfg:q.cfg,id:q.id||null})):null});__nativeDamageEvents=[];S.units.forEach(__nativeDamageState);__spectrumReset();__silentReset();__airReset();__acReset();__envReset();__jointReset();__openingApply(m)})()`);
 check("classic "+m+" "+country+" "+seed);
}
for(const m of ["hc","asw","c4","airpolice-a4","airpolice-e5","airpolice-m4"]){
 e.start(m,"US",101);
 ck(run('(()=>{const u=mkUnit("QA-ALLY","ally",TH.ally[0],TH.ally[1],null);return !__openingExcluded(u)&&seaAt(u.x,u.y)&&seaPt(u.x,u.y)})()'),"ally arrival "+m);
 ck(run('(()=>{const r=TH.red;const u=mkUnit("QA-ALLY","ally",(r[0]+r[1])/2,(r[2]+r[3])/2,null);return !__openingExcluded(u)&&seaAt(u.x,u.y)&&seaPt(u.x,u.y)})()'),"forced excluded allied arrival "+m);
}
console.log("MATRIX "+rows+" starts / "+units+" unit records");
console.log("RESULT "+n+"/"+n);
