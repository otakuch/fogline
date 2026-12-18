"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),e=require("./engine.cjs"),{run}=require("./headless-harness.cjs");let n=0;
function check(v,l){assert.ok(v,l);console.log("PASS",l);n++}
for(const country of ["FR","US"]){
 e.start("hc",country,101);
 let s=e.snapshot();if(s.pendingCrisis)e.intent({action:"crisis_ack",crisis:s.pendingCrisis});
 s=e.snapshot();
 const id=s.units.find(u=>u.damage?.defense===100).id;const expr=`S.units.find(u=>u.id===${JSON.stringify(id)})`;
 e.intent({action:"select",unit:id});
 const get=()=>e.snapshot().units.find(u=>u.id===id);
 const healthy=get();check(healthy.damage.hull===100&&healthy.damage.propulsion===100&&healthy.damage.sensors===100,country+" starts intact");
 const speed=run(`dmgF(${expr})`),sensor=run(`sensorR(${expr})`),sonar=run(`sonR(${expr})`);
 if(country==="FR")fs.writeFileSync("godot/tests/damage-before.json",JSON.stringify(e.snapshot()));
 // Controlled damage through real Alpha 2 hitUnit; no API for fabricating hits.
 run(`hitUnit(${expr},17)`);
 check(get().damage.hull===83&&get().damage.propulsion===66,country+" first hit damages hull and propulsion");
 check(Math.abs(run(`dmgF(${expr})`)/speed-.66)<.00001,country+" actual engine movement factor reduced");
 check(get().damage.sensors===100&&get().damage.defense===100,country+" unrelated systems unaffected");
 run(`hitUnit(${expr},17)`);
 check(get().damage.hull===66&&get().damage.sensors===66,country+" second hit damages sensors");
 check(Math.abs(run(`sensorR(${expr})`)/sensor-.66)<.00001,country+" actual engine sensor range reduced");
 check(Math.abs(run(`sonR(${expr})`)/sonar-.66)<.00001,country+" actual passive sonar range reduced");
 const stock=get().defense.stock;
 run(`hitUnit(${expr},50)`);
 s=e.snapshot();
 check(get().damage.hull===16&&get().damage.defense===0,country+" ship survives with defence disabled");
 check(get().defense.stock===stock&&get().defense.range===0&&!get().defense.active,country+" stock preserved, defence range unavailable");
 check(run(`__nativeDamageFactor(${expr},'defense')===0`),country+" combat predicate disabled");
 check(s.damageEvents.length===3&&s.damageEvents.every(x=>x.unit===id&&!Object.hasOwn(x,"attacker")),country+" own public events only");
 check(s.paused,country+" original pause preserved");
 // Controlled engagement fixture using the actual Alpha 2 automatic resolver.
 const result=JSON.parse(run(`JSON.stringify((()=>{const u=${expr};for(const x of S.units)if(x!==u)x.def=0;
 const stock=u.def,oldT=S.t;S.t=10;const mk=()=>({prot:u,wave:0,waves:1,next:1e9,tracks:[{x:u.x+50,y:u.y,v:1,det:1,lab:'host',eng:100,n:'fixture',civ:false}],authAt:1,strict:true,tDet:1,total:1});
 stepSwarm(mk(),STEP);const disabled=u.def;
 u.nativeDamage.defense=100;stepSwarm(mk(),STEP);const restored=u.def;u.nativeDamage.defense=0;S.t=oldT;return {stock,disabled,restored};})())`));
 check(result.disabled===result.stock&&result.restored===result.stock-1,country+" real automatic resolver preserves disabled stock, consumes intact stock");
 if(country==="FR")fs.writeFileSync("godot/tests/damage-event.json",JSON.stringify(s));
 run(`hitUnit(${expr},20)`);
 check(!get()&&e.snapshot().damageEvents.at(-1).lost,country+" original destruction preserved");
 e.start("hc",country,101);
 check(e.snapshot().damageEvents.length===0&&e.snapshot().units.find(u=>u.id===id).damage.hull===100,country+" new session independent");
}
console.log("RESULT",n+"/"+n);
