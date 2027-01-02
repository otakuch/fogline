"use strict";
// Fictional scenario logistics, not actual readiness or operating procedures.
exports.install=run=>run(`
const WG={fuel:240,parts:5,slot:1,restRate:2,service:12,shipment:20};
globalThis.__wingFleet=m=>m==='a4'?[{cls:'nimitz',cfg:'exercise'},{cls:'arleigh_burke',cfg:'std'},{cls:'lcs_freedom',cfg:'suw'}]:m==='e6'?[{cls:'wasp',cfg:'std'},{cls:'mercy',cfg:'std'}]:nvProf(m)?nvFleet(m).ships:[];
const wg=()=>S?.nativeWing;
const wgHost=b=>b?.hostUnit?S.units.find(u=>u.id===b.hostUnit):null;
const wgSite=id=>wg()?.sites.find(b=>b.id===id);
const wgAlive=b=>!!b&&(!b.hostUnit||!!wgHost(b));
const wgEvent=label=>{const w=wg();if(!w)return;w.events.push({time:S.t,label});if(w.events.length>32)w.events.shift();};
const wgRecord=id=>wg()?.aircraft[id];
const wgU=id=>S.units.find(u=>u.id===id);
const wgR=id=>allAir().find(r=>r.id===id);
const wgMax=(u,r)=>u?__airFuelMax(u):NAVAL_CAT.aircraft[r.kind].fuel;
const wgReady=(a)=>!!a&&a.fuel>=20&&a.condition>=40&&a.fatigue<=70&&!a.job&&!a.needsService&&wgAlive(wgSite(a.site));
const wgDeckBusy=(b,except=null)=>b?.hostUnit&&Object.values(wg().aircraft).some(a=>a.site===b.id&&a.id!==except&&(a.kind==='helo'?['deploying','recovering'].includes(wgR(a.id)?.st):['preparing','returning'].includes(wgU(a.id)?.nativeAirBase?.phase)));
const wgSites=()=>wg()?.sites||[];
globalThis.__wingStart=()=>{
 if(wg())return true;if(!S.nativeAirBases&&!__baseStart())return false;
 const s=S.nativeAirBases;
 const w=S.nativeWing={schema:1,sites:[],aircraft:{},shipments:[],events:[],seq:0};
 for(const b of s.bases)w.sites.push({id:b.id,name:b.name,kind:'land',hostUnit:null,fuel:WG.fuel,parts:WG.parts,reserve:{id:'RES-'+b.id,fatigue:0}});
 for(const u of S.units.filter(u=>u.caps?.includes('aviation_hub')&&u.air?.length)){
  const c=NV.classOf(UT[u.type].cls),kind=c?.family==='carrier'?'carrier':'helicopter';
  const b={id:'DECK-'+u.id,name:u.id,kind,hostUnit:u.id,fuel:WG.fuel,parts:WG.parts,reserve:{id:'RES-'+u.id,fatigue:0}};w.sites.push(b);
  if(kind==='carrier'){
   const f=S.units.find(x=>x.type==='fighter'&&x.nativeAirBase);
   if(f){s.bases.push({id:b.id,name:u.id,host:'coalition',point:{x:u.x,y:u.y},hostUnit:u.id,source:null});f.nativeAirBase.id=b.id;f.base={x:u.x,y:u.y};Object.assign(f,f.base);}
  }
  for(const r of u.air)w.aircraft[r.id]={id:r.id,site:b.id,kind:'helo',group:'H'+u.id,crew:'EQ-'+r.id,fatigue:0,condition:100,fuel:wgMax(null,r),needsService:false,job:null,sorties:0};
 }
 for(const u of S.units.filter(u=>u.nativeAirBase))w.aircraft[u.id]={id:u.id,site:u.nativeAirBase.id,kind:u.type,group:'ESC-'+u.type,crew:'EQ-'+u.id,fatigue:0,condition:100,fuel:u.fuel,needsService:false,job:null,sorties:0};
 wgEvent('Escadrilles et équipages affectés · stocks initiaux de scénario');return true;
};
const wgSiteFor=u=>{if(u?.nativeAirBase)return wgSite(u.nativeAirBase.id);return wgSites().find(b=>b.hostUnit===u?.id);};
const wgParked=a=>a.kind==='helo'?wgR(a.id)?.st==='aboard':['stationed','service'].includes(wgU(a.id)?.nativeAirBase?.phase);
const wgLive=a=>a.kind==='helo'?wgR(a.id)&&wgR(a.id).st!=='lost':!!wgU(a.id);
const wgService=(a)=>{if(!wgParked(a)||a.job||!a.needsService)return;const b=wgSite(a.site);if(!wgAlive(b)||b.parts<1||Object.values(wg().aircraft).filter(q=>q.site===a.site&&q.job).length>=WG.slot)return;b.parts--;a.job={remaining:WG.service};wgEvent(a.id+' : maintenance en cours');};
const wgSupply=(from,to)=>{
 if(!wgAlive(from)||!wgAlive(to)||from.id===to.id)return 'Destination indisponible';
 if(from.fuel<50||from.parts<1)return 'Réserve logistique insuffisante';
 if(wg().shipments.some(x=>x.from===from.id&&x.to===to.id))return 'Transfert déjà en cours';return null;
};
const wgLaunchWhy=(u,r)=>{const a=wgRecord(r.id),b=wgSite(a?.site);if(!a)return null;if(!wgReady(a)||a.fuel<20)return 'Appareil, équipage ou maintenance indisponible';if(wgDeckBusy(b,r.id))return 'Pont occupé';if(r.st!=='aboard'||r.readyAt>S.t||!usable(u)||u.board||!airCap().ok)return 'Appareil ou navire indisponible';return null;};
const wgOrigLaunch=nvLaunch;nvLaunch=function(p,need,id,tm){const r=pickAir(p,need,id);if(!r)return null;if(wg()&&wgLaunchWhy(p,r))return null;const h=wgOrigLaunch(p,need,id,tm);const a=wgRecord(r.id);if(h&&a){h.fuel=a.fuel;a.sorties++;a.fatigue=Math.min(100,a.fatigue+30);a.condition=Math.max(0,a.condition-15);wgEvent(h.id+' : sortie embarquée');}return h};
const wgOrigLand=heloLand;heloLand=function(u,p,r){const a=wgRecord(r?.id);if(a){a.fuel=Math.max(0,u.fuel);a.needsService=true;if(!p)a.lost=true;}return wgOrigLand(u,p,r);};
const wgGate=(u,k)=>{
 const a=wgRecord(u.id),b=wgSiteFor(u);if(!a||!u.nativeAirBase)return null;
 if(!['watch','recon','escort'].includes(k))return null;
 if(!wgReady(a))return 'Équipage ou maintenance indisponible';
 return wgDeckBusy(b,u.id)?'Pont occupé':null;
};
const wgPrevOrders=__nativeUnitOrders;__nativeUnitOrders=u=>{
 const q=wgPrevOrders(u);if(!wg())return q;
 const a=wgRecord(u?.id),b=wgSiteFor(u);
 const out=q.map(o=>{const why=o.id.startsWith('airbase:')?wgGate(u,o.id.split(':')[1]):null;return why?{...o,ok:false,why}:o});
 if(!b)return out;
 const add=(id,label,why)=>out.push({id:'wing:'+id,label,ok:!why,why:why||null,point:false});
 const rotate=(x)=>!wgParked(x)||x.fatigue<=b.reserve.fatigue?'Aucune rotation utile ou appareil en vol':null;
 if(a&&u.nativeAirBase){
  add('rotate:'+a.id,'Relève équipage '+a.id,rotate(a));
  if(b.kind==='land'){
   const members=Object.values(wg().aircraft).filter(x=>x.site===b.id&&x.group===a.group),why=members.length<2?'Escadrille à un appareil':members.some(x=>!wgU(x.id)||!__baseOrders(wgU(x.id)).find(o=>o.id==='airbase:watch')?.ok||wgGate(wgU(x.id),'watch'))?'Un membre indisponible':null;
   add('groupwatch:'+a.group,'Lancer la veille de l’escadrille',why);
  }
  for(const to of wgSites().filter(v=>v.id!==b.id&&v.kind==='land'&&b.kind==='land')){
   const why=!wgReady(a)||u.nativeAirBase.phase!=='stationed'?'Appareil indisponible':__airCost(u,dist(u,S.nativeAirBases.bases.find(x=>x.id===to.id).point))+10>u.fuel?'Autonomie insuffisante':null;
   add('transfer:'+to.id,'Redéployer vers '+to.name,why);
  }
  if(a.needsService)add('service:'+a.id,'Prioriser maintenance '+a.id,!wgParked(a)||a.job||b.parts<1?'Maintenance indisponible':null);
 }
 if(b.hostUnit===u.id){
  for(const x of Object.values(wg().aircraft).filter(x=>x.site===b.id&&x.kind==='fighter')){
   const f=wgU(x.id);if(!f)continue;
   const o=__baseOrders(f).find(v=>v.id==='airbase:watch'),ret=__baseOrders(f).find(v=>v.id==='airbase:return');
   add('launchjet:'+x.id,'Décoller '+x.id+' : veille',wgGate(f,'watch')||(!o?.ok?o.why:null));
   add('recalljet:'+x.id,'Rappeler '+x.id,!ret?.ok?ret.why:null);
   add('rotate:'+x.id,'Relève équipage '+x.id,rotate(x));
  }
  for(const r of u.air||[]){const x=wgRecord(r.id);if(!x)continue;
   add('launch:'+r.id,'Lancer '+r.id,wgLaunchWhy(u,r));add('rotate:'+r.id,'Relève équipage '+r.id,rotate(x));
   const h=wgU(r.id);add('recall:'+r.id,'Rappeler '+r.id,!h||h.rtb||h.teamOut||h.dep>S.t?'Aucun retour disponible':null);
   if(x.needsService)add('service:'+r.id,'Prioriser maintenance '+r.id,!wgParked(x)||x.job||b.parts<1?'Maintenance indisponible':null);
  }
 }
 for(const to of wgSites().filter(v=>v.id!==b.id))add('supply:'+to.id,'Transférer du stock vers '+to.name,wgSupply(b,to));
 return out;
};
const wgPrevOrder=__nativeUnitOrder;__nativeUnitOrder=(u,id,d)=>{
 if(!wg())return wgPrevOrder(u,id,d);
 if(id.startsWith('airbase:')){const why=wgGate(u,id.split(':')[1]);if(why)return {ok:false,reason:why};return wgPrevOrder(u,id,d);}
 if(!id.startsWith('wing:'))return wgPrevOrder(u,id,d);
 const o=__nativeUnitOrders(u).find(v=>v.id===id);if(!o?.ok)return {ok:false,reason:o?.why||'Ordre indisponible'};
 const [,k,target]=id.split(':'),a=wgRecord(u.id),b=wgSiteFor(u),w=wg();
 if(k==='rotate'){const x=wgRecord(target),reserve=b.reserve;[x.crew,reserve.id]=[reserve.id,x.crew];[x.fatigue,reserve.fatigue]=[reserve.fatigue,x.fatigue];wgEvent(target+' : relève d’équipage');}
 if(k==='groupwatch'){const group=Object.values(w.aircraft).filter(x=>x.site===b.id&&x.group===target);for(const x of group)__baseOrder(wgU(x.id),'airbase:watch');wgEvent('Veille coordonnée : '+group.length+' appareils');}
 if(k==='launchjet'||k==='recalljet'){const r=__baseOrder(wgU(target),k==='launchjet'?'airbase:watch':'airbase:return');if(!r.ok)return r;}
 if(k==='launch'){if(!nvLaunch(u,'any',target))return {ok:false,reason:'Lancement refusé'};}
 if(k==='recall'){const h=wgU(target);if(h.nativeAirFlight)__airReturn(h,'Retour demandé');else{h.rtb=true;h.task=null;h.path=[{x:u.x,y:u.y}];}}
 if(k==='service'){const r=wgRecord(target);wgService(r);if(!r.job)return {ok:false,reason:'Atelier occupé'};}
 if(k==='supply'){b.fuel-=50;b.parts--;w.shipments.push({id:++w.seq,from:b.id,to:target,fuel:50,parts:1,remaining:WG.shipment});wgEvent('Transfert logistique en transit : '+b.name+' → '+wgSite(target).name);}
 if(k==='transfer'){const dest=S.nativeAirBases.bases.find(x=>x.id===target);u.nativeAirBase.phase='transfer';u.nativeAirBase.mission='transfer';u.nativeAirBase.destination=target;u.ready=S.t;u.path=[{...dest.point}];a.sorties++;a.fatigue=Math.min(100,a.fatigue+30);a.condition-=15;wgEvent(u.id+' : redéploiement en transit');}
 return {ok:true,reason:'transmitted_to_engine'};
};
globalThis.__wingPre=dt=>{const w=wg();if(!w)return;
 for(const b of w.sites){if(!b.hostUnit)continue;const host=wgHost(b),base=S.nativeAirBases.bases.find(x=>x.id===b.id);if(host&&base){base.point={x:host.x,y:host.y};for(const u of S.units.filter(x=>x.nativeAirBase?.id===b.id)){u.base={...base.point};if(['stationed','preparing','service'].includes(u.nativeAirBase.phase))Object.assign(u,u.base);}}}
 for(const a of Object.values(w.aircraft)){const u=wgU(a.id),b=wgSite(a.site);if(!wgAlive(b)&&a.kind!=='helo'&&u){
   if(['stationed','preparing','service'].includes(u.nativeAirBase.phase)){hitUnit(u,u.hp);a.lost=true;continue;}
   const dest=w.sites.filter(x=>x.kind==='land'&&wgAlive(x)).map(x=>S.nativeAirBases.bases.find(y=>y.id===x.id)).filter(x=>__airCost(u,dist(u,x.point))+3<u.fuel).sort((x,y)=>dist(u,x.point)-dist(u,y.point))[0];
   if(dest){a.site=dest.id;u.nativeAirBase.id=dest.id;u.nativeAirBase.phase='returning';u.nativeAirBase.mission=null;u.base={...dest.point};u.rtb=true;u.path=[{...u.base}];wgEvent(u.id+' : déroutement vers '+dest.name);}
   else {u.fuel=Math.max(0,u.fuel-__airBurn()*dt);u.path=[];u.nativeAirBase.phase='divert_wait';u.rtb=false;if(u.fuel<=0){hitUnit(u,u.hp);a.lost=true;}continue;}
  }
  if(!u||!u.nativeAirBase)continue;
  const f=u.nativeAirBase;
  if(f.phase==='transfer'){
   const dest=S.nativeAirBases.bases.find(x=>x.id===f.destination);
   if(u.fuel<=__airCost(u,dist(u,dest.point))+3||u.rtb){f.phase='returning';f.mission=null;delete f.destination;u.rtb=true;u.path=[{...u.base}];}
   else if(dist(u,dest.point)<8){a.site=dest.id;f.id=dest.id;u.base={...dest.point};Object.assign(u,u.base);u.path=[];u.rtb=false;u.ready=AB_GROUND;f.phase='service';f.mission=null;delete f.destination;a.needsService=true;a.fuel=u.fuel;wgEvent(u.id+' : arrivé à '+dest.name);}
   else u.path=[{...dest.point}];
  }
  a.beforePhase=f.phase;
 }
};
globalThis.__wingPost=dt=>{const w=wg();if(!w)return;
 for(const b of w.sites){if(wgAlive(b))b.reserve.fatigue=Math.max(0,b.reserve.fatigue-WG.restRate*dt);const h=wgHost(b),base=S.nativeAirBases.bases.find(x=>x.id===b.id);if(h&&base){base.point={x:h.x,y:h.y};for(const u of S.units.filter(x=>x.nativeAirBase?.id===b.id&&['stationed','preparing','service'].includes(x.nativeAirBase.phase))){u.base={...base.point};Object.assign(u,u.base);}}}
 for(const a of Object.values(w.aircraft)){
  if(!wgLive(a)||a.lost)continue;const b=wgSite(a.site),u=wgU(a.id),r=wgR(a.id);if(!wgAlive(b))continue;
  if(u?.nativeAirBase){const f=u.nativeAirBase;
   if(a.beforePhase==='preparing'&&f.phase==='transit'){a.sorties++;a.fatigue=Math.min(100,a.fatigue+30);a.condition=Math.max(0,a.condition-15);wgEvent(u.id+' : sortie enregistrée');}
   if(a.beforePhase==='returning'&&f.phase==='service'){a.needsService=true;}
   a.fuel=u.fuel;
  }else if(u&&a.kind==='helo')a.fuel=u.fuel;
  if(!wgParked(a))continue;
  a.fatigue=Math.max(0,a.fatigue-WG.restRate*dt);
  if(a.job){a.job.remaining=Math.max(0,a.job.remaining-dt*(globalThis.__hybridFactor?.("logistics")??1));if(a.job.remaining<=0){a.job=null;a.needsService=false;a.condition=Math.min(100,a.condition+25);wgEvent(a.id+' : maintenance terminée');}}
  if(a.needsService&&!a.job)wgService(a);
  const max=wgMax(u,r);
  if(!a.needsService&&!a.job&&a.fuel<max&&b.fuel>0){const add=Math.min(dt*4*(globalThis.__hybridFactor?.("logistics")??1),b.fuel,max-a.fuel);b.fuel-=add;a.fuel+=add;if(u)u.fuel=a.fuel;}
  if(u?.nativeAirBase&&u.nativeAirBase.phase==='service'&&!a.needsService&&!a.job&&a.fatigue<=70){u.nativeAirBase.phase='stationed';u.nativeAirBase.remaining=0;}
 }
 for(const x of w.shipments){x.remaining=Math.max(0,x.remaining-dt*(globalThis.__hybridFactor?.("logistics")??1));if(x.remaining<=0){const b=wgSite(x.to);if(wgAlive(b)){b.fuel+=x.fuel;b.parts+=x.parts;wgEvent('Stock reçu : '+b.name);}else wgEvent('Transfert perdu : destination indisponible');}}
 w.shipments=w.shipments.filter(x=>x.remaining>0);
};
globalThis.__wingPublic=()=>{const w=wg();if(!w)return null;return {sites:w.sites.map(b=>({...b,fuel:Math.floor(b.fuel),alive:wgAlive(b),aircraft:Object.values(w.aircraft).filter(a=>a.site===b.id).map(a=>{const u=wgU(a.id),r=wgR(a.id);return {id:a.id,group:a.group,crew:a.crew,type:a.kind,phase:a.lost||!wgLive(a)?'lost':a.kind==='helo'?r.st:u.nativeAirBase.phase,ready:wgReady(a)&&wgParked(a)&&(a.kind!=='helo'||r.readyAt<=S.t),fatigue:Math.round(a.fatigue),condition:a.condition,fuel:Math.floor(a.fuel),service:a.job?Math.ceil(a.job.remaining):a.needsService?'queue':null,sorties:a.sorties};})})),shipments:w.shipments.map(x=>({...x,remaining:Math.ceil(x.remaining)})),events:w.events.slice(-8)};};
`);
