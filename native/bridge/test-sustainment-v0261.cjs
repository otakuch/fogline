'use strict';
const assert=require('node:assert/strict'),engine=require('./engine.cjs'),{run}=require('./headless-harness.cjs'),fs=require('node:fs'),path=require('node:path');
let n=0;const ck=(b,m)=>{assert(b,m);console.log('PASS',m);n++};
const s=()=>engine.snapshot(),a=d=>engine.intent(d);let id;
function ack(){while(s().pendingCrisis)assert(a({action:'crisis_ack',crisis:s().pendingCrisis}).ok)}
function ticks(sec){for(let i=0;i<sec&&!s().over;i++){ack();engine.advance(60)}}
function wait(fn,limit=120){for(let i=0;i<limit&&!s().over;i++){if(fn())return true;ticks(1)}return !!fn()}
function order(k,d={}){ack();a({action:'select',unit:id});return a({action:'unit_order',unit:id,option:k,run:s().runId,...d})}
const allowed=k=>s().units.find(u=>u.id===id)?.orders.find(o=>o.id===k)?.ok;
function task(k){ck(order('joint:'+k,{confirm:true}).ok,k+' accepted');ck(wait(()=>!s().joint.job,40),k+' completes');}
for(const country of ['FR','US']){
 engine.start('jointreliefplus',country,101);ack();id=s().joint.carrier;
 ck(s().mission==='jointreliefplus'&&s().joint.goal===2,'advanced preset '+country);
 ck(s().joint.boatFuel===2&&s().joint.inventory.fuel===2,'finite initial fuel');
 ck(!order('joint:refuel').ok,'no remote refill');
 ck(order('move',s().joint.coast.sea).ok,'actual naval movement');a({action:'pause',enabled:false});
 ck(wait(()=>allowed('joint:load'),90),'transfer point reached');
 ck(!order('joint:refuel').ok,'full tank refused');
 ck(order('joint:load').ok&&order('joint:cancel').ok,'stationary load cancelled');
 ck(s().joint.inventory.cargo===2&&s().joint.team.cargo===0,'cancel conserves material');
 task('load');ck(!order('joint:land').ok,'confirmation required');
 task('land');ck(s().joint.boatFuel===1,'outbound leg consumes fuel');
 task('walk');task('survey');task('secure');task('deliver');task('evac');task('return');task('board');
 ck(s().joint.boatFuel===0&&s().joint.evacuated===1&&s().joint.verdict===null,'first cycle not sufficient');
 ck(!order('joint:land',{confirm:true}).ok,'empty tank prevents launch');
 task('refuel');ck(s().joint.inventory.fuel===0&&s().joint.boatFuel===2,'finite fuel transferred');
 ck(!order('joint:refuel').ok,'repeat fuel refused');
 if(allowed('joint:rest')){task('rest');ck(s().joint.team.condition===100&&s().joint.inventory.medical===0,'limited recovery');}
 if(country==='FR')fs.writeFileSync(path.join(__dirname,'../godot/tests/sustain-active-ui.json'),JSON.stringify(s()));
 task('load');task('land');task('walk');task('deliver');task('evac');task('return');task('board');
 const j=s().joint;ck(j.verdict==='success'&&j.delivered===2&&j.evacuated===2,'two complete trips');
 ck(j.inventory.cargo===0&&j.team.cargo===0&&j.boatFuel===0&&j.inventory.fuel===0,'resources conserved');
 console.log('OUTCOME',country,s().time,j.verdict);
 if(country==='FR')for(const [f,v] of [['sustain-ui',s()],['sustain-terrain',engine.terrain()]])fs.writeFileSync(path.join(__dirname,'../godot/tests',f+'.json'),JSON.stringify(v));
}
// Controlled stock fixture, not a gameplay outcome.
engine.start('jointreliefplus','US',103);ack();id=s().joint.carrier;
run('const sf=S.units.find(u=>u.id===S.nativeJoint.carrier);Object.assign(sf,S.nativeJoint.coast.sea,{path:[],sp:0});sf.def-=2;');
a({action:'pause',enabled:false});const before=run('sf.def');task('reload');ck(run('sf.def')===before+1&&s().joint.inventory.defense===1,'actual shared stock replenished once');
task('reload');ck(run('sf.def')===before+2&&s().joint.inventory.defense===0,'second physical reserve transferred');
ck(!order('joint:reload').ok,'no unlimited ammo');
engine.start('jointrelief','FR',101);ck(!s().joint.advanced&&s().joint.goal===1,'original scenario unchanged');
engine.start('hc','FR',101);ck(s().joint===null,'frozen naval isolated');
console.log('RESULT '+n+'/'+n);
