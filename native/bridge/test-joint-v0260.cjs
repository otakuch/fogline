'use strict';
const assert=require('node:assert/strict'),engine=require('./engine.cjs'),{run}=require('./headless-harness.cjs'),fs=require('node:fs'),path=require('node:path');
let n=0;const ck=(b,m)=>{assert(b,m);console.log('PASS',m);n++};
const s=()=>engine.snapshot(),a=d=>engine.intent(d);
function ack(){while(s().pendingCrisis)assert(a({action:'crisis_ack',crisis:s().pendingCrisis}).ok)}
function ticks(sec){for(let i=0;i<sec&&!s().over;i++){ack();engine.advance(60)}}
function wait(fn,limit=120){for(let i=0;i<limit&&!s().over;i++){if(fn())return true;ticks(1)}return !!fn()}
for(const country of ['FR','US'])for(const seed of [101,102]){
 engine.start('jointrelief',country,seed);ack();
 let j=s().joint,id=j.carrier;
 const order=(option,d={})=>{ack();a({action:'select',unit:id});return a({action:'unit_order',unit:id,option,run:s().runId,...d});};
 const allowed=k=>s().units.find(u=>u.id===id)?.orders.find(o=>o.id===k)?.ok;
 ck(j.mode==='relief'&&j.assessment===null&&!('cause' in j),'public briefing, hidden cause '+country+' '+seed);
 ck(run('(()=>{const c=S.nativeJoint.coast;return __jointCross(c.sea,c.shore)&&__jointSegment(c.shore,c.site,__jointLand)})()'),'valid sea/land corridor');
 ck(j.inventory.cargo===2&&j.team.cargo===0,'finite physical inventory');
 ck(!order('joint:land',{confirm:true}).ok,'no teleport from starting sea position');
 ck(order('move',j.coast.sea).ok,'actual naval order to transfer');
 ck(engine.advance(600).done===0,'pause holds movement and task clock');
 a({action:'pause',enabled:false});
 ck(wait(()=>allowed('joint:load'),90),'ship arrives by actual movement');
 if(country==='FR'&&seed===101)fs.writeFileSync(path.join(__dirname,'../godot/tests/joint-active-ui.json'),JSON.stringify(s()));
 ck(!order('joint:land',{run:-1,confirm:true}).ok,'stale session refused');
 ck(!order('joint:land').ok,'transfer confirmation required');
 ck(!order('joint:survey').ok,'assessment unavailable aboard');
 ck(order('joint:load').ok,'load stock started');
 ck(!order('joint:load').ok,'duplicate refused');
 ck(wait(()=>!s().joint.job,10),'load completed');
 ck(s().joint.inventory.cargo===1&&s().joint.team.cargo===1,'material moved once');
 ck(!order('joint:load').ok,'capacity guard');
 for(const k of ['land','walk','survey','secure','deliver','evac','return','board']){
  ck(wait(()=>allowed('joint:'+k),20),k+' offered');
  if(k==='secure')ck(!order('joint:secure').ok,'stabilization confirmation required');
  const result=order('joint:'+k,{confirm:true});if(!result.ok)console.log('REFUSAL',k,result,s().selectedUnit,s().time,s().pendingCrisis);ck(result.ok,k+' accepted');
  ck(!order('joint:'+k,{confirm:true}).ok,k+' concurrent repeat denied');
  if(k==='land'){const j0=s().joint; a({action:'pause',enabled:true});engine.advance(600);ck(s().joint.job.remaining===j0.job.remaining,'pause freezes transfer');a({action:'pause',enabled:false});}
  ck(wait(()=>!s().joint.job,35),k+' completed');
  if(k==='walk')ck(run('__jointLand(S.nativeJoint.team.point)'),'ground team is on valid land');
  if(k==='survey')ck(s().joint.assessment!==null,'cause only revealed after assessment');
  if(k==='deliver')ck(s().joint.delivered===1&&s().joint.team.cargo===0,'delivery consumes carried supply once');
  if(k==='evac')ck(s().joint.evacuated===0&&s().joint.team.people===1,'evacuation not counted before return');
 }
 j=s().joint;ck(j.verdict==='success'&&j.evacuated===1&&j.team.phase==='embarked','complete rescue loop');
 ck(j.inventory.cargo+j.team.cargo+j.delivered===2,'inventory conservation');
 ck(!order('joint:board',{confirm:true}).ok,'no replay after success');
 console.log('OUTCOME',country,seed,JSON.stringify({time:s().time,verdict:j.verdict,assessment:j.assessment,condition:j.team.condition}));
 if(country==='FR'&&seed===101)for(const [f,v] of [['joint-ui',s()],['joint-terrain',engine.terrain()]])fs.writeFileSync(path.join(__dirname,'../godot/tests',f+'.json'),JSON.stringify(v));
}
// Test maintenance stock and transfer interruption as controlled fixtures.
engine.start('jointrelief','US',103);ack();let j=s().joint,id=j.carrier;const order=(k,d={})=>a({action:'unit_order',unit:id,option:k,run:s().runId,...d});
run('const jf=S.units.find(u=>u.id===S.nativeJoint.carrier);Object.assign(jf,S.nativeJoint.coast.sea,{path:[],sp:0});jf.nativeDamage.kits=0;');
a({action:'pause',enabled:false});ck(order('joint:service').ok,'maintenance transfer available');ticks(5);ck(run('jf.nativeDamage.kits===1')&&s().joint.inventory.kits===0,'limited kit transferred to actual damage stock');ck(!order('joint:service').ok,'kit cannot be created repeatedly');
ck(order('joint:land',{confirm:true}).ok,'controlled transfer begins');run('jf.x+=40');ticks(1);ck(s().joint.team.phase==='embarked'&&!s().joint.job,'carrier leaves transfer zone: interruption');
engine.start('jointair','US',101);ack();
ck(s().joint.mode==='air'&&s().airCombat.tracks.length===0,'combined air preset active');
const f=s().units.find(u=>u.type==='fighter'),w=s().units.find(u=>u.type==='awacs');
function ao(u,option,d={}){ack();a({action:'select',unit:u.id});return a({action:'unit_order',unit:u.id,option,run:s().runId,...d})}
ck(!ao(w,'joint:report').ok,'grounded aircraft cannot submit report');
ck(ao(f,'air:patrol',s().airCombat.sector).ok&&ao(w,'air:patrol',s().airCombat.sector).ok,'two actual sorties accepted');
a({action:'pause',enabled:false});
ck(wait(()=>s().units.find(u=>u.id===w.id)?.orders.some(o=>o.id==='joint:report'&&o.ok),80),'independent sources observe same contact');
ck(ao(w,'joint:report').ok,'report requested');
ck(!ao(w,'joint:report').ok,'concurrent report refused');
ck(wait(()=>s().joint.lastReport!==null,25),'report cross-check delivered');
ck(s().joint.lastReport.tracks.every(t=>!('truth' in t))&&s().airCombat.tracks.every(t=>t.state==='unknown'),'cross-check not affiliation or targeting');
ck(!ao(w,'joint:report').ok,'repeat report throttled');
engine.start('airweather','US',101);ck(s().joint===null,'original weather preset isolated');
engine.start('hc','FR',101);ck(s().joint===null&&s().environment===null,'naval baseline isolated');
console.log('RESULT '+n+'/'+n);
