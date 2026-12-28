'use strict';
const assert=require('node:assert/strict'),e=require('./engine.cjs'),{run}=require('./headless-harness.cjs');let n=0;
const ck=(b,m)=>{assert(b,m);console.log('PASS',m);n++};const s=()=>e.snapshot();const a=d=>e.intent(d);let id;
function ack(){while(s().pendingCrisis){assert(a({action:'crisis_ack',crisis:s().pendingCrisis}).ok)}}
function start(seed){e.start('aircombat','US',seed);ack();id=s().units.find(u=>u.type==='fighter').id;a({action:'select',unit:id})}
function order(option,d={}){return a({action:'unit_order',unit:id,option,run:s().runId,...d})}
function tick(sec=1){for(let j=0;j<sec&&!s().over;j++){ack();e.advance(60)}}
function fighter(){return s().units.find(u=>u.id===id)}
function wait(p,limit=60){for(let j=0;j<limit&&!p();j++)tick();return p()}
const allowed=k=>fighter()?.orders.find(o=>o.id===k)?.ok;
for(const seed of [101,102,103]){
 start(seed);const p=s().airCombat.sector;ck(s().airCombat.tracks.length===0,'no hidden contacts '+seed);
 ck(!order('aircombat:fire:AC-1',{confirm:true}).ok,'blind fire refused');
 ck(order('air:patrol',p).ok,'actual patrol received');ck(e.advance(600).done===0,'pause holds combat clock');a({action:'pause',enabled:false});
 ck(wait(()=>s().airCombat.tracks.length===2),'both tracks detected in flight');
 ck(s().airCombat.tracks.every(t=>t.state==='unknown'&&!('truth' in t)),'detection not affiliation');
 ck(!order('aircombat:authorize:AC-1',{confirm:true}).ok,'unknown authorization refused');
 for(const t of s().airCombat.tracks){let k='aircombat:identify:'+t.id;ck(wait(()=>allowed(k)),'fighter observes '+t.id);ck(order(k).ok,'identification job accepted');ck(!order(k).ok,'duplicate identification refused');let identified=false;for(let j=0;j<90;j++){const v=s().airCombat.tracks.find(x=>x.id===t.id);if(v&&v.state!=='unknown'){identified=true;break}if(allowed(k))order(k);tick()}ck(identified,'identification resolves after valid observation');}
 let hostile=s().airCombat.tracks.find(t=>t.state==='hostile'),neutral=s().airCombat.tracks.find(t=>t.state==='neutral');ck(!!hostile&&!!neutral,'distinct affiliation');
 ck(!order('aircombat:authorize:'+neutral.id,{confirm:true}).ok,'civil/neutral engagement refused');
 const auth='aircombat:authorize:'+hostile.id,fire='aircombat:fire:'+hostile.id;
 ck(!order(auth).ok,'authorization explicitly confirmed');ck(!order(fire,{confirm:true}).ok,'fire without authorization refused');
 let shots=0;
 while(shots<3&&s().airCombat.tracks.some(t=>t.id===hostile.id)&&fighter()?.air.phase==='patrol'){
  if(!wait(()=>allowed(auth)||allowed(fire),25))break;
  if(allowed(auth)){ck(!order(auth,{confirm:true,run:-1}).ok,'stale session refused');ck(order(auth,{confirm:true}).ok,'authorization accepted');}
  if(!wait(()=>allowed(fire),25))break;
  ck(!order(fire).ok,'fire requires explicit confirmation');const stock=fighter().defense.stock;
  ck(order(fire,{confirm:true}).ok,'actual projectile released');shots++;ck(fighter().defense.stock===stock-1,'single shared stock charge');ck(!order(fire,{confirm:true}).ok,'duplicate shot refused');ck(s().airCombat.projectiles.some(p=>p.side==='own'),'public projectile visible');
  ck(wait(()=>!s().airCombat.projectiles.some(p=>p.side==='own'),20),'actual projectile resolved');
  if(s().airCombat.events.some(x=>x.kind==='hit'))break;
 }
 ck(shots>0,'engagement occurred');ck(s().airCombat.events.some(x=>x.kind==='warning'),'opposing response occurred');
 ck(s().airCombat.events.some(x=>['hit','miss'].includes(x.kind)),'public resolution recorded');
 // Let scenario finish; the original mission and its separate objectives are preserved.
 wait(()=>!!s().airCombat.verdict,200);ck(!!s().airCombat.verdict,'air exercise reaches outcome');
 console.log('OUTCOME',seed,JSON.stringify({verdict:s().airCombat.verdict,shots:s().airCombat.weaponCount,events:s().airCombat.events.map(x=>x.kind)}));
}
start(104);a({action:'pause',enabled:false});tick(182);ck(s().airCombat.verdict==='incomplete'&&s().airCombat.weaponCount===0,'inaction ends without invented engagement');
// Controlled gate fixtures: no gameplay assertions derived from these synthetic positions.
start(105);const pt=s().airCombat.sector;ck(order('air:patrol',pt).ok,'fixture sortie');a({action:'pause',enabled:false});tick(8);
run(`const qaF231=S.units.find(u=>u.type==='fighter'),qaT231=S.nativeAirCombat.tracks.find(t=>t.truth==='hostile');qaF231.x=qaT231.x-20;qaF231.y=qaT231.y;qaT231.seen={x:qaT231.x,y:qaT231.y,at:S.t,sources:[qaF231.id]};qaT231.ident={label:'hostile',at:S.t};`);
const tid=run('qaT231.id');const auth='aircombat:authorize:'+tid, fire='aircombat:fire:'+tid, revoke='aircombat:revoke:'+tid;
ck(order(auth,{confirm:true}).ok&&order(revoke).ok,'authorized shot can be revoked');ck(!order(fire,{confirm:true}).ok,'revoked fire refused');ck(order(auth,{confirm:true}).ok,'reauthorization');run('qaT231.seen.at=S.t-30');ck(!order(fire,{confirm:true}).ok,'stale observation refuses firing');run('qaT231.seen.at=S.t;qaT231.auth.until=S.t-1');ck(!order(fire,{confirm:true}).ok,'expired authorization refused');ck(order(auth,{confirm:true}).ok,'authorization renewed');run('qaF231.def=0');ck(!order(fire,{confirm:true}).ok,'empty shared stock refused');run('qaF231.def=1');ck(order(fire,{confirm:true}).ok,'fixture projectile launched');run('qaT231.state="departed";qaT231.seen.at=S.t-30;for(let i=0;i<800&&S.nativeAirCombat.shots.length;i++){S.t+=STEP;__acTick(STEP)}');ck(s().airCombat.events.some(x=>x.kind==='miss')&&!s().airCombat.events.some(x=>x.kind==='hit'),'lost contact does not produce invented hit');
start(101);ck(s().airCombat.weaponCount===0&&s().airCombat.events.length===0,'new exercise clears state');e.start('hc','FR',101);ck(s().airCombat===null,'naval scenario untouched by exercise');
console.log('RESULT '+n+'/'+n);
