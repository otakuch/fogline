'use strict';
// Fictional visibility/reporting regime for the opt-in game variant.
// No physical weather simulation, propagation model, platform data, or real-world calibration.
exports.install=run=>run(`
const ENV_PHASES=Object.freeze([
 {id:'clear',label:'Conditions stables',quality:'bonne',interval:1},
 {id:'variable',label:'Conditions variables',quality:'irrégulière',interval:5},
 {id:'poor',label:'Perturbations',quality:'dégradée',interval:15}
]);
const ENV_PERIOD=36; // compressed game clock, not a meteorological timescale
globalThis.__envReset=()=>{S.nativeEnvironment=null};
globalThis.__envStart=()=>{
 const order=[0,1,2],offset=Math.floor(__acHash(S.seed,'environment-game')*3);
 S.nativeEnvironment={schema:1,start:S.t,order:order.slice(offset).concat(order.slice(0,offset)),index:0,next:S.t,reportAt:null,events:[]};
};
const __envPhase=(e,i=e.index)=>ENV_PHASES[e.order[i%e.order.length]];
globalThis.__envTick=()=>{
 const e=S.nativeEnvironment;if(!e)return;
 const i=Math.max(0,Math.floor((S.t-e.start)/ENV_PERIOD));
 if(i!==e.index){e.index=i;e.next=S.t;e.events.push({time:S.t,label:__envPhase(e).label});if(e.events.length>12)e.events.shift();}
 if(S.t+1e-8>=e.next){e.reportAt=S.t;e.next=S.t+__envPhase(e).interval;}
};
globalThis.__envReportDue=()=>!S.nativeEnvironment||S.nativeEnvironment.reportAt===S.t;
globalThis.__envPublic=()=>{
 const e=S?.nativeEnvironment;if(!e)return null;
 const p=__envPhase(e),next=__envPhase(e,e.index+1);
 return {profile:p.id,conditions:p.label,quality:p.quality,forecast:next.label,remaining:Math.max(0,Math.ceil(e.start+(e.index+1)*ENV_PERIOD-S.t)),events:e.events.map(x=>({...x})),scope:S.nativeJoint?.mode==='relief'?'Conditions abstraites de transfert':'Actualisation des pistes aériennes de cet exercice'};
};
`);
