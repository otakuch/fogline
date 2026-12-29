'use strict';
// Fictional, opt-in campaign layer. Timings and inventory are game parameters only.
// No changes to the frozen naval, EW, ASW or legacy air resolvers.
exports.install=run=>run(`
globalThis.__jointReset=()=>{S.nativeJoint=null};
const JPH={embarked:'Embarquée',landing:'Transfert vers la rive',shore:'Sur la rive',walking:'En route',site:'Sur site',returning:'Retour à la rive',boarding:'Rembarquement'};
const JACT={land:'Débarquer équipe de secours',walk:'Rejoindre le site',survey:'Évaluer la situation',secure:'Protéger et stabiliser le site',deliver:'Livrer le matériel',evac:'Prendre en charge les civils',return:'Rejoindre la rive',board:'Rembarquer équipe',load:'Charger matériel de secours',service:'Transférer un kit de maintenance',report:'Croiser les rapports aériens',refuel:'Ravitailler la navette',reload:'Transférer une munition de défense',rest:'Remettre l’équipe en condition',cancel:'Annuler intervention'};
const __jointLand=p=>!seaAt(p.x,p.y)&&!seaPt(p.x,p.y);
const __jointSea=p=>seaAt(p.x,p.y)&&seaPt(p.x,p.y);
const __jointSegment=(a,b,predicate)=>{const n=Math.max(1,Math.ceil(dist(a,b)/2));for(let i=0;i<=n;i++){const p={x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n};if(!predicate(p))return false;}return true;};
const __jointCross=(a,b)=>{let landSeen=false;const n=Math.max(1,Math.ceil(dist(a,b)/2));for(let i=0;i<=n;i++){const p={x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n};if(__jointLand(p))landSeen=true;else if(landSeen&&!__jointLand(p))return false;}return __jointSea(a)&&__jointLand(b);};
const __jointCoast=u=>{
 const picks=[];for(let r=12;r<=420;r+=8)for(let k=0;k<24;k++){const a=k*Math.PI/12,dx=Math.cos(a),dy=Math.sin(a),p={x:u.x+r*dx,y:u.y+r*dy};if(p.x<30||p.y<30||p.x>W-30||p.y>H-30||!__jointSea(p))continue;
 for(let j=0;j<8;j++){const v=j*Math.PI/4,b={x:p.x+24*Math.cos(v),y:p.y+24*Math.sin(v)},c={x:b.x+16*Math.cos(v),y:b.y+16*Math.sin(v)};
 if(c.x<5||c.y<5||c.x>W-5||c.y>H-5||!__jointLand(b)||!__jointLand(c)||!__jointCross(p,b)||!__jointSegment(b,c,__jointLand))continue;
 const l=__navLeg(u,u,p);if(l&&dist(l.target,p)<3){picks.push({sea:l.target,shore:b,site:c});if(picks.length>=3)break;}}
 if(picks.length>=3)return picks.find(p=>__jointCross(p.sea,p.shore))||null;}
 return picks.find(p=>__jointCross(p.sea,p.shore))||null;
};
const __jointEvent=(j,label)=>{j.events.push({time:S.t,label});if(j.events.length>24)j.events.shift();};
globalThis.__jointStart=(mode,advanced=false)=>{
 if(mode==='air'){S.nativeJoint={schema:1,mode,start:S.t,events:[],report:null,lastReport:null};return true;}
 const carrier=S.units.find(u=>u.type==='patrol'&&__navEligible(u));if(!carrier)return false;
 const coast=__jointCoast(carrier);if(!coast)return false;
 S.nativeJoint={schema:1,mode:'relief',start:S.t,carrier:carrier.id,coast,team:{phase:'embarked',point:{x:carrier.x,y:carrier.y},cargo:0,condition:100,people:0},inventory:{cargo:2,kits:1},delivered:0,evacuated:0,assessment:null,cause:__acHash(S.seed,'relief-incident')<.5?'incident':'opposition',secured:false,job:null,events:[],verdict:null};
 if(advanced){const j=S.nativeJoint;j.advanced=true;j.goal=2;j.inventory.fuel=2;j.inventory.defense=2;j.inventory.medical=1;j.boatFuel=2;j.defenseCap=Number.isFinite(carrier.def)?carrier.def:0;}
 return true;
};
const __jointNear=(u,j)=>!!u&&dist(u,j.coast.sea)<=6&&__jointSea(u)&&__jointCross(u,j.coast.shore);
const __jointCarrier=(u,j)=>u?.id===j.carrier&&S.units.includes(u)&&usable(u)&&u.hp>0;
const __jointQuality=()=>{const env=__envPublic(),link=__spectrumLink();return env?.profile==='poor'||link<.8?'dégradée':env?.profile==='variable'||link<1?'irrégulière':'bonne';};
const __jointSources=()=>{const a=__acPublic();return a?.tracks.filter(t=>t.sources.length>=2).map(t=>({id:t.id,sources:t.sources.slice(),freshness:t.freshness}))||[];};
const __jointWhy=(u,k)=>{
 const j=S.nativeJoint;if(!j||S.over||j.verdict)return 'Mission indisponible ou terminée';
 if(j.mode==='air'){
  if(k!=='report'||!u||!__acAirborne(u)||!['awacs','recon'].includes(u.type))return 'Veille aérienne disponible requise';
  if(j.report)return 'Rapport en cours';
  if(!__jointSources().some(t=>t.sources.includes(u.id)))return 'Deux observations indépendantes fraîches requises';
  if(j.lastReport&&S.t-j.lastReport.time<12)return 'Rapport déjà transmis';
  return null;
 }
 if(!__jointCarrier(u,j))return 'Navire de soutien désigné indisponible';
 if(k==='cancel')return j.advanced&&j.job&&!j.job.to?null:'Aucune intervention stationnaire annulable';
 if(j.job)return 'Équipe déjà en intervention';
 const p=j.team.phase,near=__jointNear(u,j)&&!u.path?.length&&!(u.sp>.1);
 if(k==='load')return p!=='embarked'||!near?'Équipe embarquée au point de transfert requise':j.team.cargo>0?'Capacité de transport occupée':j.inventory.cargo<=0?'Matériel épuisé':null;
 if(k==='land')return p!=='embarked'||!near?'Équipe embarquée au point de transfert requise':j.advanced&&j.boatFuel<2?'Carburant aller-retour insuffisant':null;
 if(k==='walk')return p==='shore'?null:'Équipe sur la rive requise';
 if(k==='survey')return p!=='site'?'Équipe sur site requise':j.assessment?'Situation déjà évaluée':null;
 if(k==='secure')return p!=='site'||!j.assessment?'Évaluation préalable requise':j.secured?'Site déjà stabilisé':null;
 if(k==='deliver')return p!=='site'||!j.secured?'Site stabilisé requis':j.team.cargo<=0?'Aucun matériel transporté':j.delivered>=(j.goal||1)?'Livraison effectuée':null;
 if(k==='evac')return p!=='site'||!j.secured||j.delivered<=j.evacuated?'Stabilisation et matériel requis':j.team.people||j.evacuated>=(j.goal||1)?'Civils déjà pris en charge':null;
 if(k==='return')return p==='site'?null:'Équipe sur site requise';
 if(k==='board')return p!=='shore'||!near?'Équipe sur la rive et navire au point de transfert requis':j.advanced&&j.boatFuel<1?'Carburant retour insuffisant':null;
 if(['refuel','reload','rest'].includes(k)){if(!j.advanced)return 'Ordre indisponible';if(p!=='embarked'||!near)return 'Navire et équipe au point de transfert requis';if(k==='refuel')return j.boatFuel>=2?'Réservoir plein':j.inventory.fuel<=0?'Réserve épuisée':null;if(k==='reload')return !Number.isFinite(u.def)||u.def>=j.defenseCap?'Stock de défense suffisant':j.inventory.defense<=0?'Réserve épuisée':null;if(k==='rest')return j.team.condition>=100?'Équipe en condition':j.inventory.medical<=0?'Réserve médicale épuisée':null;}
 if(k==='service'){const d=__nativeDamageState(u);return !near||p!=='embarked'?'Navire et équipe au point de transfert requis':!d||d.kits>=2?'Stock de maintenance suffisant':j.inventory.kits<=0?'Réserve épuisée':null;}
 return 'Ordre inconnu';
};
globalThis.__jointCommands=u=>{
 const j=S.nativeJoint;if(!j)return [];
 const keys=j.mode==='air'?(['awacs','recon'].includes(u?.type)?['report']:[]):u?.id===j.carrier?['load','land','walk','survey','secure','deliver','evac','return','board','service',...(j.advanced?['refuel','reload','rest','cancel']:[])]:[];
 return keys.map(k=>{const why=__jointWhy(u,k);return {id:'joint:'+k,label:JACT[k],ok:!why,why,point:false,confirmation:['secure','land','board'].includes(k)}});
};
globalThis.__jointOrder=(u,id,d={})=>{
 const k=String(id).split(':')[1],j=S.nativeJoint;if(id!=='joint:'+k)return {ok:false,reason:'Ordre inconnu'};const why=__jointWhy(u,k);
 if(why)return {ok:false,reason:why};if(['secure','land','board'].includes(k)&&d.confirm!==true)return {ok:false,reason:'Confirmation requise'};
 if(k==='cancel'){j.job=null;__jointEvent(j,'Intervention annulée, aucun stock transféré');return {ok:true,reason:'transmitted_to_engine'};}
 if(j.mode==='air'){j.report={unit:u.id,remaining:__jointQuality()==='bonne'?3:7};__jointEvent(j,'Rapprochement de rapports en cours');return {ok:true,reason:'transmitted_to_engine'};}
 const from=k==='land'?{x:u.x,y:u.y}:{...j.team.point},to=k==='land'?j.coast.shore:k==='walk'?j.coast.site:k==='return'?j.coast.shore:k==='board'?{x:u.x,y:u.y}:null;
 const prior=j.team.phase;const duration=({load:2,land:7,walk:8,survey:5,secure:8,deliver:3,evac:5,return:8,board:7,service:4,refuel:4,reload:4,rest:5})[k];
 if(!duration)return {ok:false,reason:'Ordre inconnu'};
 if(to)j.team.phase=({land:'landing',walk:'walking',return:'returning',board:'boarding'})[k];
 j.job={kind:k,remaining:duration,duration,from,to,prior};__jointEvent(j,JACT[k]+' : en cours');
 return {ok:true,reason:'transmitted_to_engine'};
};
const __jointBaseOrders=__nativeUnitOrders;__nativeUnitOrders=u=>__jointBaseOrders(u).concat(__jointCommands(u));
const __jointBaseOrder=__nativeUnitOrder;__nativeUnitOrder=(u,k,d)=>String(k).startsWith('joint:')?__jointOrder(u,k,d):__jointBaseOrder(u,k,d);
globalThis.__jointTick=dt=>{
 const j=S.nativeJoint;if(!j||j.verdict)return;
 if(j.mode==='air'){
  if(!j.report)return;const u=S.units.find(u=>u.id===j.report.unit);j.report.remaining-=dt;
  if(!u||!__acAirborne(u)){j.report=null;__jointEvent(j,'Rapport interrompu');return;}
  if(j.report.remaining<=0){const tracks=__jointSources().filter(t=>t.sources.includes(u.id));j.report=null;if(tracks.length){j.lastReport={time:S.t,tracks};__jointEvent(j,'Rapport croisé transmis : '+tracks.length+' piste(s) déjà observée(s)');}else __jointEvent(j,'Rapport non confirmé');}
  return;
 }
 const u=S.units.find(u=>u.id===j.carrier),t=j.team;
 if(!__jointCarrier(u,j)){j.verdict='incomplete';j.job=null;__jointEvent(j,'Navire de soutien indisponible');return;}
 if(t.phase==='embarked')t.point={x:u.x,y:u.y};
 if(!j.job)return;const b=j.job,k=b.kind,transfer=k==='land'||k==='board';
 // A boat already in transit returns to its last safe endpoint if carrier leaves the transfer area.
 if((transfer||['load','service','refuel','reload','rest'].includes(k))&&(!__jointNear(u,j)||(transfer&&dist(u,k==='land'?b.from:b.to)>2))){t.phase=b.prior;t.point=k==='land'?{x:u.x,y:u.y}:b.from;j.job=null;__jointEvent(j,'Intervention interrompue : navire hors point de transfert');return;}
 b.remaining=Math.max(0,b.remaining-dt*(transfer&&__envPublic()?.profile==='poor'?.65:1));
 if(b.to){const f=1-b.remaining/b.duration;t.point={x:b.from.x+(b.to.x-b.from.x)*f,y:b.from.y+(b.to.y-b.from.y)*f};}
 if(b.remaining>0)return;j.job=null;
 if(k==='load'){j.inventory.cargo--;t.cargo++;}
 if(k==='land'){if(j.advanced)j.boatFuel--;t.phase='shore';t.point={...j.coast.shore};}
 if(k==='walk'){t.phase='site';t.point={...j.coast.site};}
 if(k==='survey')j.assessment=j.cause==='opposition'?'Opposition locale confirmée':'Incident civil confirmé';
 if(k==='secure'){j.secured=true;if(j.cause==='opposition')t.condition=Math.max(0,t.condition-15);}
 if(k==='deliver'){t.cargo--;j.delivered++;}
 if(k==='evac')t.people=1;
 if(k==='return'){t.phase='shore';t.point={...j.coast.shore};}
 if(k==='board'){if(j.advanced)j.boatFuel--;t.phase='embarked';t.point={x:u.x,y:u.y};j.evacuated+=t.people;t.people=0;}
 if(k==='service'){const d=__nativeDamageState(u);if(d&&d.kits<2&&j.inventory.kits>0){j.inventory.kits--;d.kits++;}}
 if(k==='refuel'){const qty=Math.min(2-j.boatFuel,j.inventory.fuel);j.boatFuel+=qty;j.inventory.fuel-=qty;}
 if(k==='reload'&&u.def<j.defenseCap&&j.inventory.defense>0){u.def++;j.inventory.defense--;}
 if(k==='rest'&&j.inventory.medical>0){j.inventory.medical--;t.condition=Math.min(100,t.condition+25);}
 __jointEvent(j,JACT[k]+' : terminé');
 if(j.delivered>=(j.goal||1)&&j.evacuated>=(j.goal||1)&&t.phase==='embarked'){j.verdict='success';__jointEvent(j,'Objectifs de secours atteints');}
};
globalThis.__jointPublic=()=>{
 const j=S?.nativeJoint;if(!j)return null;
 const common={mode:j.mode,quality:__jointQuality(),events:j.events.map(x=>({...x}))};
 if(j.mode==='air')return {...common,report:j.report?{unit:j.report.unit,remaining:Math.ceil(j.report.remaining)}:null,lastReport:j.lastReport?{age:Math.floor(S.t-j.lastReport.time),tracks:j.lastReport.tracks.map(t=>({...t,sources:t.sources.slice()}))}:null};
 return {...common,advanced:!!j.advanced,goal:j.goal||1,boatFuel:j.advanced?j.boatFuel:null,carrier:j.carrier,coast:{sea:{...j.coast.sea},shore:{...j.coast.shore},site:{...j.coast.site}},team:{phase:j.team.phase,label:JPH[j.team.phase],point:{...j.team.point},condition:j.team.condition,cargo:j.team.cargo,people:j.team.people},inventory:{...j.inventory},assessment:j.assessment,secured:j.secured,delivered:j.delivered,evacuated:j.evacuated,job:j.job?{label:JACT[j.job.kind],remaining:Math.ceil(j.job.remaining)}:null,verdict:j.verdict||(S.over?'incomplete':null)};
};
`);
