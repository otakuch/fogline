"use strict";
// Air Command: original, fictional game rules. No real-world flight or weapon model.
// This layer is opt-in per sortie; legacy air/sea and ASM orders are untouched otherwise.
exports.install=run=>run(`
globalThis.__airReset=()=>{S.nativeAir={seq:0,events:[],flights:{}}};
globalThis.__airState=()=>S.nativeAir||(S.nativeAir={seq:0,events:[],flights:{}});
globalThis.__airEvent=(u,label)=>{const a=__airState();a.events.push({id:++a.seq,time:S.t,unit:u.id,label});if(a.events.length>32)a.events.shift();};
globalThis.__airEligible=u=>!!u&&S.units.includes(u)&&['fighter','awacs','recon','helo'].includes(u.type)&&!!u.base&&UT[u.type].fuel>0;
globalThis.__airRole=u=>({fighter:'cap',awacs:'watch',recon:'recon',helo:'recon'}[u.type]||null);
globalThis.__airFuelMax=u=>u.type==='helo'&&u.kind?NAVAL_CAT.aircraft[u.kind]?.fuel||UT[u.type].fuel:UT[u.type].fuel;
globalThis.__airHome=u=>{const p=u.type==='helo'&&S.units.find(x=>x.id===u.par);return p?{x:p.x,y:p.y}:u.base};
globalThis.__airBurn=()=>SLOW*(qxv('wx')==='storm'?1.25:1);
globalThis.__airCost=(u,d)=>d/Math.max(.5,uSpd(u)*SLOW*MORS[morT()]*dmgF(u))*__airBurn()*1.35;
globalThis.__airReserve=u=>__airCost(u,dist(u,__airHome(u)))+7;
globalThis.__airUnavailable=u=>!__airEligible(u)?'Appareil sans base compatible':!usable(u)||u.recov||u.dep>S.t||u.recT||u.rtb?'Appareil indisponible':u.teamOut||u.task||u.seek||u.follow||u.chase||u.assist||u.board||u.escort||u.da?'Mission existante en cours':u.nativeAirFlight?'Sortie déjà active':null;
globalThis.__airCommands=u=>{
 const o=[],add=(id,label,why,point=false)=>o.push({id,label,ok:!why,why:why||null,point});
 if(!S.units.includes(u))return o;
 if(__airEligible(u)){
  const role=__airRole(u),labels={cap:'Patrouille de protection (CAP)',watch:'Veille aérienne',recon:'Reconnaissance de zone'};
  add('air:patrol',labels[role],__airUnavailable(u),true);
  add('air:return','Rentrer à la base',!u.nativeAirFlight||u.nativeAirFlight.phase==='service'||u.rtb?'Aucune sortie Air Command rappelable':null);
 }
 if(UT[u.type]?.naval&&!UT[u.type].sub&&!UT[u.type].fixed&&u.air?.length){
  const p=pickAir(u,'any');add('air:launch','Préparer et lancer hélicoptère embarqué',!usable(u)||u.board||u.da?'Navire indisponible':!p||!airCap().ok?'Aucun appareil disponible / capacité atteinte':null);
 }
 return o;
};
const __airOrigPatrol=patrolStart;
globalThis.__airPlan=(u,pt)=>{
 const why=__airUnavailable(u);if(why)return {ok:false,reason:why};
 if(!Number.isFinite(pt.x)||!Number.isFinite(pt.y)||pt.x<42||pt.y<42||pt.x>W-42||pt.y>H-42)return {ok:false,reason:'Zone trop proche de la limite de carte'};
 const h=__airHome(u),r=24,points=[{x:pt.x-r,y:pt.y-r},{x:pt.x+r,y:pt.y-r},{x:pt.x+r,y:pt.y+r},{x:pt.x-r,y:pt.y+r}];
 if(points.some(p=>dist(p,h)<18))return {ok:false,reason:'Zone de patrouille trop proche de la base'};
 const length=dist(u,points[0])+4*r*2+Math.max(...points.map(p=>dist(p,h)));
 if(__airCost(u,length)+7>u.fuel)return {ok:false,reason:'Autonomie insuffisante pour un circuit et le retour'};
 return {ok:true,points,role:__airRole(u)};
};
globalThis.__airReturn=(u,label)=>{
 const f=u.nativeAirFlight;if(!f||f.phase==='returning'||f.phase==='service')return;
 if(u.patrol)patrolStop(u,true);if(u.seek)seekSet(u,null);if(u.follow)followSet(u,null);u.task=null;u.chase=null;u.path=[{...__airHome(u)}];u.rtb=true;f.phase='returning';f.reason=label;__airEvent(u,label);
};
globalThis.__airOrder=(u,id,d={})=>{
 const o=__airCommands(u).find(q=>q.id===id);if(!o?.ok)return {ok:false,reason:o?.why||'Ordre aérien indisponible'};
 if(id==='air:launch'){const r=pickAir(u,'any'),h=nvLaunch(u,'any',r.id);if(!h)return {ok:false,reason:'Lancement refusé'};__airEvent(u,'Hélicoptère lancé : '+h.id);return {ok:true,reason:'transmitted_to_engine'};}
 if(id==='air:return'){__airReturn(u,'Retour demandé');return {ok:true,reason:'transmitted_to_engine'};}
 const p=__airPlan(u,d);if(!p.ok)return p;
 if(!__airOrigPatrol(u,p.points))return {ok:false,reason:'Patrouille refusée'};
 u.nativeAirFlight={role:p.role,phase:'patrol',center:{x:d.x,y:d.y},started:S.t,points:p.points,reason:null};__airState().flights[u.id]={type:u.type};__airEvent(u,'Patrouille engagée');return {ok:true,reason:'transmitted_to_engine'};
};
// Guard legacy manual point orders only during a managed sortie; this does not change ordinary naval navigation.
const __airOrigMove=orderMove;orderMove=function(u,x,y){if(u.nativeAirFlight){logm('Air Command : rappeler la sortie avant un nouvel ordre',1);return false}return __airOrigMove(u,x,y)};
patrolStart=function(u,pts){if(u.nativeAirFlight){logm('Air Command : sortie déjà active',1);return false}return __airOrigPatrol(u,pts)};
const __airBaseOrders=__nativeUnitOrders;__nativeUnitOrders=u=>__airBaseOrders(u).map(o=>u.nativeAirFlight&&['move','pat','rtb','buoy'].includes(o.id)?{...o,ok:false,why:'Sortie Air Command active ; utiliser retour'}:o).concat(__airCommands(u));
const __airBaseOrder=__nativeUnitOrder;__nativeUnitOrder=(u,k,d)=>String(k).startsWith('air:')?__airOrder(u,k,d):__airBaseOrder(u,k,d);
globalThis.__airPre=dt=>{
 for(const u of S.units.slice()){
  const f=u.nativeAirFlight;if(!f||f.phase==='service')continue;
  // Existing crisis/ASM task takes precedence; do not cancel or duplicate the original resolution.
  if(f.phase==='patrol'&&(u.task||u.seek||u.follow||u.chase)){if(u.patrol)patrolStop(u,true);delete u.nativeAirFlight;delete __airState().flights[u.id];__airEvent(u,'Patrouille transférée à une mission existante');continue;}
  if(f.phase==='patrol'&&(u.rtb||u.fuel<=__airReserve(u)||!u.patrol))__airReturn(u,u.fuel<=__airReserve(u)?'Réserve de retour atteinte':'Patrouille interrompue');
  if(f.phase==='returning'){
   if(u.type!=='helo')u.path=[{...__airHome(u)}];
   if(dist(u,__airHome(u))>=8){u.fuel=Math.max(0,u.fuel-__airBurn()*dt);if(u.fuel<=0){__airEvent(u,'Appareil perdu : autonomie épuisée');hitUnit(u,Math.max(1,u.hp));}}
  }
 }
};
globalThis.__airPost=()=>{
 const a=__airState();for(const u of S.units){const f=u.nativeAirFlight;if(!f)continue;
  if(f.phase==='returning'&&u.type!=='helo'&&!u.rtb&&dist(u,__airHome(u))<8&&u.ready>S.t){f.phase='service';__airEvent(u,'Appareil au sol : remise en condition');}
  if(f.phase==='service'&&u.ready<=S.t){delete u.nativeAirFlight;delete a.flights[u.id];__airEvent(u,'Appareil de nouveau disponible');}
 }
 for(const id of Object.keys(a.flights)){const u=S.units.find(x=>x.id===id&&!x.recov);if(u)continue;const r=allAir().find(x=>x.id===id);__airEvent({id},r?.st==='aboard'?'Appareil récupéré à bord':'Sortie terminée : appareil indisponible');delete a.flights[id];}
};
globalThis.__airPublic=u=>{
 if(!__airEligible(u)&&!u.air?.length)return null;
 const f=u.nativeAirFlight,role=__airRole(u),base=__airEligible(u)?__airHome(u):null;
 return {role:role||null,phase:f?.phase||(u.rtb?'returning':u.dep>S.t?'deploying':u.recT?'recovering':u.ready>S.t?'service':'available'),fuel:role?Math.round(Math.max(0,u.fuel)):null,fuelPercent:role?Math.round(clamp(u.fuel/__airFuelMax(u),0,1)*100):null,reserve:role?Math.ceil(__airReserve(u)):null,readyIn:Math.max(0,Math.ceil(Math.max(u.ready||0,u.dep||0,u.recT||0)-S.t)),home:base,center:f?.center||null,reason:f?.reason||null,embarked:(u.air||[]).map(r=>({id:r.id,state:r.st,readyIn:Math.max(0,Math.ceil((r.readyAt||0)-S.t))}))};
};
`);
