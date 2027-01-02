"use strict";
// Fictional decision-making model. Evidence, uncertainty and responsible communication only.
exports.install=run=>run(`
const CG_REPORTS=[
 {title:'Rapport contradictoire sur le corridor',claim:'Un rapport externe affirme que le corridor est fermé.',verified:'Les deux sources confirment une obstruction ponctuelle ; origine inconnue.',refuted:'Les deux sources ne constatent aucune fermeture du corridor.'},
 {title:'Alerte sur le soutien de la coalition',claim:'Une alerte non vérifiée affirme que le soutien allié a été suspendu.',verified:'Les deux sources confirment un retard administratif ; pas de retrait confirmé.',refuted:'Les deux sources confirment que le soutien reste disponible.'}
];
globalThis.__cognitiveStart=()=>{
 if(!S.nativeHybrid)return false;if(S.nativeCognitive)return true;
 const seed=Number(S.seed)||0;
 S.nativeCognitive={schema:1,phase:0,causes:[0,1].map(i=>(Math.abs(seed)+i)%2?'partial':'false'),nextAt:S.t+4,active:null,task:null,history:[],feed:[],resolved:0,verified:0,missed:0,pressure:0,baseline:{trust:Math.round(pil()),cohesion:Math.round(dipCoh()),tension:S.tension}};
 S.nativeHybrid.nextAt=S.t+75;return true;
};
const cg=()=>S?.nativeCognitive;
const cgEvent=(label,kind='status')=>{const c=cg();if(!c)return;c.feed.push({time:Math.floor(S.t),label,kind});if(c.feed.length>12)c.feed.shift();};
const cgBusy=c=>!!c.task||S.teamBusy>S.t;
globalThis.__cognitiveActions=()=>{
 const c=cg();if(!c||S.over)return [];
 const a=c.active,busy=cgBusy(c)?'Cellule de coordination occupée':null,absent=!a?'Aucun rapport actif':null;
 const duration=x=>Math.ceil(x*(1+c.pressure/100*.5));
 const item=(id,label,why,t)=>({id,label,ok:!why,why:why||null,duration:duration(t)});
 return [
  item('triage','Prioriser les rapports',busy||absent||(a?.triaged?'Priorité déjà définie':null),4),
  item('review','Vérifier la source primaire',busy||absent||(a?.review?'Source déjà vérifiée':null),6),
  item('cross','Recouper une source indépendante',busy||absent||(!a?.review?'Vérification primaire requise':a?.cross?'Source déjà recoupée':null),8),
  item('brief','Informer : situation non confirmée',busy||absent||(a?.brief?'Information déjà transmise':null),4),
  item('liaison','Consulter le partenaire',busy||absent||(a?.liaison?'Partenaire déjà consulté':null),6),
  item('publish','Communiquer les faits vérifiés',busy||absent||(!a?.cross?'Deux sources indépendantes requises':null),5)
 ];
};
globalThis.__cognitiveOrder=id=>{
 const c=cg(),a=__cognitiveActions().find(o=>o.id===id);
 if(!a?.ok)return {ok:false,reason:a?.why||'Ordre cognitif indisponible'};
 c.task={id,end:S.t+a.duration,incident:c.active.id};S.teamBusy=c.task.end;cgEvent(a.label+' · cellule mobilisée');return {ok:true,reason:'Ordre transmis'};
};
const cgImpact=(trust,cohesion,tension)=>{adj(trust,trust,cohesion);const partner=dipL()[0];if(partner&&cohesion)dipAdj(partner.k,cohesion);S.tension=Math.max(0,S.tension+tension);};
globalThis.__cognitiveTick=()=>{
 const c=cg();if(!c||S.over)return;
 if(!c.active&&c.phase<2&&S.t>=c.nextAt&&!S.nativeHybrid?.active&&!S.nativeHybrid?.task&&!cgBusy(c)){
  const i=c.phase++,r=CG_REPORTS[i];c.active={id:'CG-'+(i+1),index:i,at:S.t,expires:S.t+60,cause:c.causes[i],triaged:false,review:false,cross:false,brief:false,liaison:false};c.pressure=28;cgEvent(r.claim,'unverified');cgEvent('Rapports en attente : risque de confusion, pas de preuve hostile.','alert');
 }
 const finish=(a,verified)=>{
  c.resolved++;if(verified)c.verified++;else c.missed++;
  c.history.push({id:a.id,outcome:verified?'Faits communiqués':'Délai expiré · non attribué',confidence:a.cross?90:a.review?55:20,elapsed:Math.round(S.t-a.at)});
  c.active=null;c.pressure=0;c.nextAt=S.t+24;
  if(S.nativeHybrid&&S.nativeHybrid.phase<2&&!S.nativeHybrid.active)S.nativeHybrid.nextAt=Math.max(S.nativeHybrid.nextAt,S.t+8);
 };
 const a=c.active;if(!a)return;
 c.pressure=Math.round(clamp(28+(S.t-a.at)*.85-(a.triaged?30:0)-(a.brief?14:0),0,100));
 if(c.task&&S.t>=c.task.end){
  const t=c.task;c.task=null;
  if(t.incident===a.id){
   if(t.id==='triage'){a.triaged=true;c.pressure=Math.max(0,c.pressure-30);cgEvent('Rapports classés par urgence ; charge de coordination réduite.');}
   if(t.id==='review'){a.review=true;cgEvent('Source primaire consultée : information incomplète.','evidence');}
   if(t.id==='cross'){a.cross=true;cgEvent(a.cause==='partial'?CG_REPORTS[a.index].verified:CG_REPORTS[a.index].refuted,'evidence');}
   if(t.id==='brief'){a.brief=true;c.pressure=Math.max(0,c.pressure-14);cgEvent('Point de situation transmis avec réserves.');}
   if(t.id==='liaison'){a.liaison=true;cgEvent('Partenaire consulté ; aucune attribution ni promesse de renfort.');}
   if(t.id==='publish'){cgImpact(2,a.liaison?2:0,-.08);cgEvent('Faits vérifiés communiqués sans attribution spéculative.','resolved');finish(a,true);return;}
  }
 }
 if(S.t>=a.expires){
  if(c.task){c.task=null;S.teamBusy=S.t;}
  cgImpact(a.brief?-3:-8,a.liaison?-1:-5,a.brief?.08:.18);cgEvent('Délai expiré : incertitude persistante et perte de confiance.','resolved');finish(a,false);
 }
};
globalThis.__cognitivePublic=()=>{
 const c=cg();if(!c)return null;const a=c.active,r=a?CG_REPORTS[a.index]:null;
 return {phase:c.phase,resolved:c.resolved,verified:c.verified,missed:c.missed,verdict:c.resolved===2?(c.verified===2?'success':'partial'):null,pressure:c.pressure,trust:Math.round(pil()),cohesion:Math.round(dipCoh()),escalation:Math.round(S.tension*100)/100,busy:cgBusy(c),task:c.task?{id:c.task.id,remaining:Math.max(0,Math.ceil(c.task.end-S.t))}:null,
 report:a?{id:a.id,title:r.title,claim:r.claim,confidence:a.cross?90:a.review?55:20,status:a.cross?(a.cause==='partial'?'Fait partiel confirmé':'Rapport contredit'):'Non confirmé',remaining:Math.max(0,Math.ceil(a.expires-S.t)),review:a.review,cross:a.cross,triaged:a.triaged,brief:a.brief,liaison:a.liaison}:null,actions:__cognitiveActions(),feed:c.feed.slice(-5),history:c.history.slice()};
};
`);
