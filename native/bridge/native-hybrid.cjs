"use strict";
// Fictional systemic incidents. No real network, exploitation, or operational data.
exports.install=run=>run(`
globalThis.__hybridStart=()=>{
 if(!S.nativeWing)return false;
 const seed=Number(S.seed)||0;
 S.nativeHybrid={schema:1,phase:0,causes:[0,1].map(i=>(Math.abs(seed)+i)%2?'technical':'deliberate'),nextAt:S.t+8,active:null,prepared:false,task:null,history:[],feed:[],completed:0};
 return true;
};
globalThis.__hybridEvent=(label,kind='status')=>{const h=S.nativeHybrid;if(!h)return;h.feed.push({time:Math.floor(S.t),label,kind});if(h.feed.length>12)h.feed.shift();};
globalThis.__hybridFactor=(service)=>{const a=S?.nativeHybrid?.active;if(!a||a.service!==service)return 1;return a.isolated?(a.fallback?.8:.45):a.fallback?.85:a.severity;};
const hyLink=__spectrumLink;__spectrumLink=()=>hyLink()*__hybridFactor('communications');
globalThis.__hybridActions=()=>{
 const h=S?.nativeHybrid;if(!h||S.over)return [];
 const a=h.active, busy=h.task||S.teamBusy>S.t?'Équipe d’analyse occupée':null;
 const add=(id,label,why,duration)=>({id,label,ok:!why,why:why||null,duration});
 return [
 add('prepare','Préparer la continuité',busy||(h.prepared?'Préparation existante':a?'Incident en cours':h.phase>=2?'Cycle terminé':null),5),
 add('investigate','Vérifier le rapport technique',busy||(!a?'Aucun incident':a.technical?'Rapport vérifié':null),7),
 add('corroborate','Recouper une source indépendante',busy||(!a?'Aucun incident':!a.technical?'Rapport technique requis':a.corroborated?'Source déjà recoupée':null),7),
 add('fallback','Activer les services de secours',busy||(!a?'Aucun incident':a.fallback?'Secours déjà actif':null),5),
 add('isolate','Confiner le service dégradé',busy||(!a?'Aucun incident':a.isolated?'Service déjà confiné':null),5),
 add('restore','Restaurer le service',busy||(!a?'Aucun incident':!a.technical||!a.isolated?'Investigation et confinement requis':null),10)
 ];
};
globalThis.__hybridOrder=id=>{const h=S?.nativeHybrid,a=__hybridActions().find(o=>o.id===id);if(!a?.ok)return {ok:false,reason:a?.why||'Ordre hybride indisponible'};h.task={id,end:S.t+a.duration,incident:h.active?.id||null};S.teamBusy=h.task.end;__hybridEvent(a.label+' · équipe affectée');return {ok:true,reason:'Ordre transmis'};};
globalThis.__hybridTick=()=>{
 const h=S?.nativeHybrid;if(!h||S.over)return;
 if(!h.active&&h.phase<2&&S.t>=h.nextAt&&!h.task&&!S.nativeCognitive?.active){
  const i=h.phase++,service=i===0?'logistics':'communications',cause=h.causes[i];
  h.active={id:'HY-'+(i+1),service,cause,at:S.t,expires:S.t+90,severity:h.prepared?.7:.5,technical:false,corroborated:false,fallback:false,isolated:false};h.prepared=false;
  __hybridEvent(service==='logistics'?'Retard confirmé de soutien escadrille':'Liaison de commandement dégradée','alert');
  __hybridEvent('Rapport externe : acte hostile allégué. Aucune preuve indépendante.','unverified');
 }
 const resolve=note=>{const a=h.active;h.history.push({id:a.id,service:a.service,resolution:note,confirmed:a.corroborated,elapsed:Math.round(S.t-a.at)});h.active=null;h.completed++;h.nextAt=S.t+15;__hybridEvent(note,'resolved');};
 if(h.task&&S.t>=h.task.end){
  const t=h.task,a=h.active;h.task=null;
  if(t.id==='prepare'){h.prepared=true;__hybridEvent('Continuité préparée');}
  else if(a?.id===t.incident){
   if(t.id==='investigate'){a.technical=true;__hybridEvent('Anomalie technique constatée ; origine indéterminée','evidence');}
   if(t.id==='corroborate'){a.corroborated=true;__hybridEvent(a.cause==='technical'?'Sources concordantes : panne technique':'Sources concordantes : perturbation intentionnelle simulée ; auteur inconnu','evidence');}
   if(t.id==='fallback'){a.fallback=true;__hybridEvent('Service de secours actif · capacité partielle');}
   if(t.id==='isolate'){a.isolated=true;__hybridEvent('Service confiné · capacité réduite');}
   if(t.id==='restore'){if(a.technical&&a.isolated)resolve('Service restauré par intervention');}
  }
 }
 if(h.active&&S.t>=h.active.expires){if(h.task){h.task=null;S.teamBusy=S.t;}resolve('Continuité rétablie par procédure de secours automatique');}
};
globalThis.__hybridPublic=()=>{
 const h=S?.nativeHybrid;if(!h)return null;
 const a=h.active;return {phase:h.phase,completed:h.completed,prepared:h.prepared,busy:!!h.task||S.teamBusy>S.t,logistics:Math.round(100*__hybridFactor('logistics')),communications:Math.round(100*__hybridFactor('communications')),task:h.task?{id:h.task.id,remaining:Math.max(0,Math.ceil(h.task.end-S.t))}:null,incident:a?{id:a.id,service:a.service,technical:a.technical,corroborated:a.corroborated,classification:a.corroborated?(a.cause==='technical'?'Panne technique':'Perturbation intentionnelle ; auteur inconnu'):'Origine indéterminée',fallback:a.fallback,isolated:a.isolated}:null,actions:__hybridActions(),feed:h.feed.slice(-6),history:h.history.slice()};
};
`);
