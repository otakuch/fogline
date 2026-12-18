"use strict";
const assert=require("node:assert/strict"),{run}=require("./phare-test-harness.cjs");let n=0;
function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
const read=expr=>JSON.parse(run("JSON.stringify("+expr+")"));
for(const country of ["FR","US"]){
 run(`LANG=${JSON.stringify(country==="FR"?"fr":"en")};window.__noCW=true;phareStart(${JSON.stringify(country)})`);
 check(run("!!S.phare&&!HOME&&!S.running"),country+" mission initialised paused");
 check(run("pharePanel().includes(phareT().fireOrder)&&pharePanel().includes(phareT().goals[2])"),country+" localised panel and actions");
 check(run("S.units.find(u=>u.id===S.phare.ship).nativeDamage.fire===24"),country+" initial fire");
 check(run("!__nativeDamageCommand(S.units.find(u=>u.id===S.phare.ship),'dc:repair:propulsion')"),country+" repair blocked during incidents");
 check(run("saveGame(true)===false"),country+" PHARE save disabled");
 let result=read(`(()=>{const seen=new Set(),allowed=["assist","auth","repli","facts","stand","deleg","wait","nego","fact","prot","resc","iso","publish","close","sweep"];let assigned=false,orders=[],n=0;
 while(!S.over&&n++<100000){
   for(const c of S.crises.filter(c=>!c.closed&&!c.silent&&!hid(c)&&!seen.has(c.id))){seen.add(c.id);const a=allowed.map(x=>crisisActions(c).find(y=>y.id===x&&y.ok)).find(Boolean);if(a&&doAct(a))orders.push([S.t,c.title,a.id]);}
   const u=S.units.find(u=>u.id===S.phare.ship);
   if(u&&!u.nativeDamage.team){const d=u.nativeDamage,k=d.fire>0?"dc:fire":d.flood>0?"dc:flood":d.propulsion<60&&d.kits>0?"dc:repair:propulsion":null;if(k&&__nativeDamageCommand(u,k))orders.push([S.t,k]);}
   if(!assigned&&phareGoals()[2].state===1){while(navals().some(u=>!u.escort)){if(!hcCmd("esc"))break;}assigned=true;}
   S.running=true;step(STEP);
 }
 return {over:S.over,goals:phareGoals(),score:score().s,time:S.t,arrived:S.hc.ships.filter(s=>s.st==="arrived").length,lost:S.hc.lostIds.length,orders,escortSeconds:S.phare.escortSeconds}
 })()`);
 console.log(country,JSON.stringify(result));check(result.over&&result.goals.every(g=>g.state===1),country+" all five goals at natural end");check(result.arrived===6&&result.lost===0,country+" convoy conserved");
}
run('LANG="fr";phareStart("FR");S.running=true;for(let i=0;i<6000;i++)step(STEP)');
check(run("phareGoals()[2].state===2"),"inaction fails rescue");
check(run("!phareGoals().filter(g=>g.essential).every(g=>g.state===1)"),"inaction does not win");
run('setHome(true);newDemo();screenHome()');
check(run("!S.phare&&pharePanel()===''"),"original home and demo isolated");
check(run("document.getElementById('over').innerHTML.includes('data-a=\"phare\"')"),"home entry rendered");
console.log("RESULT",n+"/"+n);
