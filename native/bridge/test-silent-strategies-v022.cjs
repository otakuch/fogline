"use strict";
// Public DTO-only playthrough; no hidden state and no score mutation.
const e=require('./engine.cjs'), assert=require('node:assert/strict');
const [mission='asw',country='FR',seedRaw='102']=process.argv.slice(2),seed=Number(seedRaw);
const seen=new Set(),decisions=[],samples=new Set();let maxConfidence=0,steps=0;
e.start(mission,country,seed);
const a=d=>e.intent(d), ss=()=>e.snapshot();
function choose(c,id){let opt=c.actions.find(x=>x.id===id&&x.ok);if(!opt)return false;const key=c.id+':'+id;if(seen.has(key))return false;
 let opened=false;if(ss().pendingCrisis!==c.id){if(ss().pendingCrisis||!a({action:'crisis_open',crisis:c.id}).ok)return false;opened=true;}
 const r=a({action:'crisis_action',crisis:c.id,option:id,confirm:opt.confirmation});
 if(r.ok){seen.add(key);decisions.push(key);}
 if(opened&&ss().dossierCrisis===c.id)a({action:'crisis_close',crisis:c.id});return r.ok;}
function service(s){for(const v of s.spectrum.services){for(const id of ['investigate','fallback','isolate','restore']){if(v.actions.some(o=>o.id===id&&o.ok)&&a({action:'spectrum_cyber',run:s.runId,service:v.id,option:id}).ok){decisions.push(v.id+':'+id);return;}}}}
a({action:'pause',enabled:false});
for(let i=0;i<240&&!ss().over;i++){
 let s=ss();
 for(const t of s.tracks.filter(t=>t.asw))maxConfidence=Math.max(maxConfidence,t.asw.confidence);
 for(const u of s.units)if(u.acoustic?.sample)samples.add(u.id);
 if(s.pendingCrisis){const c=s.crises.find(x=>x.id===s.pendingCrisis);for(const id of ['seekall','forensic','facts','osint','repli','stand','auth'])if(choose(c,id))break;if(ss().pendingCrisis===c.id)a({action:'crisis_ack',crisis:c.id});}
 else {
  if(mission==='c4')service(s);
  for(const c of s.crises){
   const t=s.tracks.find(t=>t.id===c.id&&t.asw);
   if(t){if(choose(c,'acana'))continue;if(t.asw.targetable&&t.asw.affiliation==='hostile'&&choose(c,'press'))continue;}
   if(mission==='c4'){for(const id of ['forensic','hunt','iso','facts','refute','repli','stand','auth','osint'])if(choose(c,id))break;}
  }
  if(mission==='asw'){const u=s.units.find(u=>u.acoustic&&u.acoustic.role==='idle'&&!u.acoustic.sample&&u.acoustic.remaining===null&&!seen.has('sample:'+u.id)&&u.orders.some(o=>o.id==='asm:profile'&&o.ok));if(u&&a({action:'select',unit:u.id}).ok&&a({action:'unit_order',unit:u.id,option:'asm:profile'}).ok)seen.add('sample:'+u.id);}
 }
 steps+=e.advance(600).done;
}
let s=ss();assert(s.over&&s.debrief&&steps>0);console.log('OUTCOME',JSON.stringify({mission,country,seed,steps,maxConfidence,samples:[...samples],decisions,debrief:s.debrief}));console.log('RESULT 1/1');
