'use strict';
// Generate real public UI fixture from the exercise; no hidden-state edits.
const fs=require('node:fs'),path=require('node:path'),e=require('./engine.cjs');
e.start('aircombat','US',101);const s=()=>e.snapshot(),a=x=>e.intent(x),id=s().units.find(u=>u.type==='fighter').id;
const order=(option,d={})=>a({action:'unit_order',unit:id,option,run:s().runId,...d});
function ack(){while(s().pendingCrisis)a({action:'crisis_ack',crisis:s().pendingCrisis})}
function wait(p){for(let i=0;i<100;i++){if(p())return;ack();e.advance(60)}throw Error('timeout')}
ack();a({action:'select',unit:id});if(!order('air:patrol',s().airCombat.sector).ok)throw Error('patrol');a({action:'pause',enabled:false});
wait(()=>s().airCombat.tracks.length===2);for(const t of s().airCombat.tracks){wait(()=>order('aircombat:identify:'+t.id).ok);wait(()=>s().airCombat.tracks.some(x=>x.id===t.id&&x.state!=='unknown'))}
const h=s().airCombat.tracks.find(t=>t.state==='hostile');if(!order('aircombat:authorize:'+h.id,{confirm:true}).ok)throw Error('auth');wait(()=>order('aircombat:fire:'+h.id,{confirm:true}).ok);
for(const [f,v] of [['aircombat-ui',s()],['aircombat-terrain',e.terrain()]])fs.writeFileSync(path.join(__dirname,'../godot/tests',f+'.json'),JSON.stringify(v));
