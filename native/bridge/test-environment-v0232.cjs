'use strict';
const assert=require('node:assert/strict'),engine=require('./engine.cjs'),{run}=require('./headless-harness.cjs');
const fs=require('node:fs'),path=require('node:path');
let n=0;const ck=(b,m)=>{assert(b,m);console.log('PASS',m);n++};
const s=()=>engine.snapshot(),a=d=>engine.intent(d);
function ack(){while(s().pendingCrisis)assert(a({action:'crisis_ack',crisis:s().pendingCrisis}).ok)}
function ticks(sec){for(let i=0;i<sec;i++){ack();engine.advance(60)}}
let initial;
for(const seed of [101,102,103]){
 const meta=engine.start('airweather','US',seed);ack();
 ck(meta.mission==='airweather'&&s().mission==='airweather','opt-in variant '+seed);
 const first=s().environment;ck(first&&first.forecast&&first.remaining===36,'initial public bulletin');
 ck(s().airCombat.tracks.length===0,'weather is not a detection source');
 ck(!Object.hasOwn(first,'order')&&!Object.hasOwn(first,'next'),'private scheduling state omitted');
 const id=s().units.find(u=>u.type==='fighter').id;
 const order=(option,d={})=>a({action:'unit_order',unit:id,option,run:s().runId,...d});
 a({action:'select',unit:id});ck(order('air:patrol',s().airCombat.sector).ok,'patrol starts');
 ck(engine.advance(600).done===0&&s().environment.remaining===36,'pause stops environment');
 a({action:'pause',enabled:false});
 const profiles=new Set([first.profile]);let observed=false,aged=false,reported=false;
 for(let i=0;i<114&&!s().over;i++){ticks(1);const q=s();profiles.add(q.environment.profile);observed||=q.airCombat.tracks.length>0;aged||=q.airCombat.tracks.some(t=>t.freshness>1);reported||=q.environment.events.length>=2;}
 ck(observed,'actual sortie obtains tracks');ck(aged,'aged reports occur in real gameplay');ck(profiles.size===3&&reported,'all three phases visited with history');
 ck(s().airCombat.tracks.every(t=>!Object.hasOwn(t,'truth')),'no truth exposed');
 console.log('OUTCOME',seed,JSON.stringify({profiles:[...profiles],events:s().environment.events,shots:s().airCombat.weaponCount}));
 if(seed===101)initial=first;
}
engine.start('airweather','US',101);ck(JSON.stringify(s().environment)===JSON.stringify(initial),'same seed same first bulletin');
ack();const id=s().units.find(u=>u.type==='fighter').id;
a({action:'select',unit:id});a({action:'unit_order',unit:id,option:'air:patrol',run:s().runId,...s().airCombat.sector});a({action:'pause',enabled:false});ticks(8);
// Controlled fixture to isolate data aging without dependence on aircraft movement.
run(`const wf=S.units.find(u=>u.type==='fighter'),wt=S.nativeAirCombat.tracks[0],we=S.nativeEnvironment;
 wf.x=wt.x-20;wf.y=wt.y;we.order=[2,0,1];we.index=0;we.start=S.t;we.next=S.t;
 __envTick();__acSample(wt);wt.ident={label:'hostile',at:S.t};`);
ck(run('__acFresh(wt)&&wt.seen.sources.includes(wf.id)'),'observed fixture is initially fresh');
run('S.t+=13;__envTick();__acSample(wt)');
ck(!run('__acFresh(wt)'),'disrupted feed becomes stale before next report');
ck(!s().airCombat.tracks.some(t=>t.id===run('wt.id')),'stale track omitted from known tracks');
ck(!a({action:'unit_order',unit:id,option:'aircombat:fire:'+run('wt.id'),run:s().runId,confirm:true}).ok,'stale fire rejected');
run('S.t+=2;__envTick();__acSample(wt)');
ck(run('__acFresh(wt)'),'report refreshes only on sample');
run('S.t+=36;__envTick()');ck(s().environment.events.length===1,'weather transition event preserved');
engine.start('airweather','US',101);ack();a({action:'select',unit:s().units.find(u=>u.type==='fighter').id});
for(const [f,v] of [['weather-ui',s()],['weather-terrain',engine.terrain()]])fs.writeFileSync(path.join(__dirname,'../godot/tests',f+'.json'),JSON.stringify(v));
engine.start('aircombat','US',101);ck(s().environment===null,'original air preset unaffected');
engine.start('hc','FR',101);ck(s().environment===null&&s().airCombat===null,'frozen naval preset unaffected');
console.log('RESULT '+n+'/'+n);
// Exercise the full public command chain under changing conditions with no hidden edits.
engine.start('airweather','US',101);ack();const playId=s().units.find(u=>u.type==='fighter').id;
a({action:'select',unit:playId});
const cmd=(option,d={})=>a({action:'unit_order',unit:playId,option,run:s().runId,...d});
ck(cmd('air:patrol',s().airCombat.sector).ok,'weather full-session patrol');a({action:'pause',enabled:false});
let lostReports=0, prior=0;
for(let i=0;i<190&&!s().over&&!s().airCombat.verdict;i++){
 const q=s(),f=q.units.find(u=>u.id===playId),orders=f?.orders||[];
 if(q.airCombat.tracks.length<prior)lostReports++;
 prior=q.airCombat.tracks.length;
 for(const o of orders.filter(x=>x.ok&&x.id.startsWith('aircombat:identify:')))cmd(o.id);
 const authorize=orders.find(o=>o.ok&&o.id.startsWith('aircombat:authorize:'));
 const fire=orders.find(o=>o.ok&&o.id.startsWith('aircombat:fire:'));
 if(fire)cmd(fire.id,{confirm:true});else if(authorize)cmd(authorize.id,{confirm:true});
 ticks(1);
}
ck(s().airCombat.events.some(e=>e.kind==='classify'),'weather natural identification progresses');
ck(s().airCombat.verdict!==null,'weather full-session reaches verdict');
console.log('WEATHER PLAYTHROUGH',JSON.stringify({result:s().airCombat.verdict,shots:s().airCombat.weaponCount,reportDrops:lostReports,events:s().airCombat.events.map(e=>e.kind)}));
console.log('FINAL RESULT '+n+'/'+n);
