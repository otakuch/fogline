'use strict';
// Fictional arcade-scale air exercise. All distances, timings and probabilities are game units,
// not specifications or operational procedures. Only the opt-in exercise enables this resolver.
exports.install=run=>run(`
const AC={fresh:12,identify:4,window:180,reach:58,travel:32,auth:30};
globalThis.__acReset=()=>{S.nativeAirCombat=null};
globalThis.__acHash=(seed,key)=>{let h=(seed|0)^0x5a1234;for(const c of String(key))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>16;return (h>>>0)/4294967296};
globalThis.__acStart=()=>{
 const f=S.units.find(u=>u.type==='fighter'&&u.base);if(!f)return false;
 const side=f.x<W*.65?1:-1,y=f.y,dx=side*(60+Math.floor(__acHash(S.seed,'zone')*12));
 const mk=(id,truth,offset)=>({id,truth,x:f.x+dx,y:clamp(y+offset,35,H-35),vx:side*.19,vy:0,seen:null,evidence:null,ident:null,auth:null,job:null,state:'passing',until:S.t+AC.window,retaliated:false});
 const tracks=[mk('AC-1','hostile',-18),mk('AC-2','neutral',28)];
 if(__acHash(S.seed,'shuffle')>.5){tracks[0].truth='neutral';tracks[1].truth='hostile'}
 S.nativeAirCombat={start:S.t,sector:{x:f.x+side*72,y},seq:0,tracks,shots:[],events:[],verdict:null,initialStock:f.def,weaponCount:0,ownLoss:0,finished:null};return true;
};
const __acEvent=(kind,label,track=null,unit=null,point=null)=>{const a=S.nativeAirCombat;if(!a)return;a.events.push({id:++a.seq,time:S.t,kind,label,track,unit,point});if(a.events.length>48)a.events.shift();};
const __acAirborne=u=>!!u&&S.units.includes(u)&&['fighter','awacs','recon','helo'].includes(u.type)&&u.base&&usable(u)&&!u.rtb&&!u.recov&&!(u.dep>S.t)&&!u.recT&&dist(u,__airHome(u))>10&&u.fuel>0;
const __acFresh=t=>!!t?.seen&&S.t-t.seen.at<=AC.fresh&&t.state==='passing';
const __acIdent=t=>t?.ident&&__acFresh(t)?t.ident.label:'unknown';
const __acFighter=u=>__acAirborne(u)&&u.type==='fighter'&&u.nativeAirFlight?.phase==='patrol'&&!u.task&&!u.seek&&!u.follow&&u.fuel>__airReserve(u);
const __acKnown=()=>S.nativeAirCombat?.tracks.filter(t=>__acFresh(t))||[];
const __acReason=(u,t,k)=>{
 if(!S.nativeAirCombat||S.nativeAirCombat.verdict)return 'Exercice terminé ou indisponible';
 if(!__acFresh(t))return 'Contact non observé ou périmé';
 if(!__acFighter(u))return 'Chasseur en patrouille disponible requis';
 if(k==='identify'){if(t.ident)return 'Identification déjà établie';if(t.job)return 'Identification en cours';if(dist(u,t.seen)>sensorR(u))return 'Contact hors perception du chasseur';return null;}
 if(__acIdent(t)!=='hostile')return 'Hostilité non confirmée';
 if(k==='authorize')return t.auth&&t.auth.unit===u.id&&t.auth.until>S.t?'Autorisation déjà active':null;
 if(k==='revoke')return t.auth?.unit===u.id&&t.auth.until>S.t?null:'Aucune autorisation active';
 if(!t.auth||t.auth.unit!==u.id||t.auth.until<=S.t)return 'Autorisation requise';
 if(u.def<=0)return 'Munitions épuisées';
 if(S.nativeAirCombat.shots.some(s=>s.side==='own'&&s.unit===u.id))return 'Engagement déjà en cours';
 if(dist(u,t.seen)>AC.reach)return 'Contact hors portée de jeu';
 return null;
};
globalThis.__acCommands=u=>{
 if(u?.type!=='fighter'||!S.nativeAirCombat)return [];
 const out=[];for(const t of __acKnown())for(const [k,l] of [['identify','Identifier'],['authorize','Autoriser'],['fire','Engager'],['revoke','Révoquer']]){const why=__acReason(u,t,k);out.push({id:'aircombat:'+k+':'+t.id,label:l+' '+t.id,ok:!why,why,point:false,confirmation:k==='authorize'||k==='fire'})}return out;
};
globalThis.__acOrder=(u,id,d={})=>{
 const [,k,tid]=String(id).split(':'),a=S.nativeAirCombat,t=a?.tracks.find(x=>x.id===tid);if(!['identify','authorize','fire','revoke'].includes(k))return {ok:false,reason:'Ordre inconnu'};
 const why=__acReason(u,t,k);if(why)return {ok:false,reason:why};
 if((k==='authorize'||k==='fire')&&d.confirm!==true)return {ok:false,reason:'Confirmation requise'};
 if(k==='identify'){t.job={unit:u.id,end:S.t+AC.identify};__acEvent('identify','Identification en cours',tid,u.id)}
 if(k==='authorize'){t.auth={unit:u.id,until:S.t+AC.auth};__acEvent('authorize','Autorisation temporaire accordée',tid,u.id)}
 if(k==='revoke'){t.auth=null;__acEvent('revoke','Autorisation révoquée',tid,u.id)}
 if(k==='fire'){u.def--;a.weaponCount++;t.auth=null;const pid='AC-P'+(++a.seq);a.shots.push({pid,side:'own',unit:u.id,target:tid,x:u.x,y:u.y,aim:{x:t.seen.x,y:t.seen.y},born:S.t});__acEvent('launch','Projectile aérien lancé',tid,u.id,{x:u.x,y:u.y});sfx('order');}
 return {ok:true,reason:'transmitted_to_engine'};
};
const __acBaseOrders=__nativeUnitOrders;__nativeUnitOrders=u=>__acBaseOrders(u).concat(__acCommands(u));
const __acBaseOrder=__nativeUnitOrder;__nativeUnitOrder=(u,k,d)=>String(k).startsWith('aircombat:')?__acOrder(u,k,d):__acBaseOrder(u,k,d);
const __acSample=t=>{if(typeof __envReportDue==="function"&&!__envReportDue())return;const src=S.units.filter(u=>__acAirborne(u)&&dist(u,t)<sensorR(u));if(src.length)t.seen={x:Math.round(t.x),y:Math.round(t.y),at:S.t,sources:src.map(u=>u.id)};};
globalThis.__acTick=dt=>{
 const a=S.nativeAirCombat;if(!a||a.verdict)return;
 for(const t of a.tracks){if(t.state!=='passing')continue;
  t.x=clamp(t.x+t.vx*dt,10,W-10);t.y=clamp(t.y+t.vy*dt,10,H-10);__acSample(t);
  if(t.auth&&(!__acFresh(t)||t.auth.until<=S.t||!__acFighter(S.units.find(u=>u.id===t.auth.unit))))t.auth=null;
  if(t.job){const u=S.units.find(x=>x.id===t.job.unit);if(!__acFresh(t)||!__acFighter(u)||dist(u,t.seen)>sensorR(u)){t.job=null;__acEvent('identify','Identification interrompue',t.id,u?.id||null)}else if(S.t>=t.job.end){t.ident={label:t.truth,at:S.t,method:'observation de jeu distincte de la détection'};t.job=null;__acEvent('classify',t.ident.label==='hostile'?'Hostilité confirmée':'Contact neutre identifié',t.id,u.id)}}
  // Single abstract opposing response, only after an observed hostile has been engaged.
  if(!t.retaliated&&__acIdent(t)==='hostile'&&a.shots.some(p=>p.side==='own'&&p.target===t.id)){const u=S.units.find(x=>x.id===a.shots.find(p=>p.target===t.id)?.unit);if(u&&__acAirborne(u)){t.retaliated=true;a.shots.push({pid:'AC-R'+(++a.seq),side:'red',unit:t.id,target:u.id,x:t.seen.x,y:t.seen.y,aim:{x:u.x,y:u.y},born:S.t});__acEvent('warning','Menace aérienne détectée',t.id,u.id,{x:t.seen.x,y:t.seen.y});sfx('alarmS')}}
  if(S.t>=t.until){const observed=__acFresh(t);t.state='departed';t.auth=null;t.job=null;if(observed)__acEvent('depart','Contact sorti de zone',t.id);}
 }
 const pending=[];for(const p of a.shots){const t=a.tracks.find(x=>x.id===p.target),u=S.units.find(x=>x.id===p.target);
  if(p.side==='own'&&__acFresh(t))p.aim={x:t.seen.x,y:t.seen.y};if(p.side==='red'&&u)p.aim={x:u.x,y:u.y};
  const d=dist(p,p.aim),v=AC.travel*dt;if(d>v&&S.t-p.born<12){p.x+=(p.aim.x-p.x)*v/d;p.y+=(p.aim.y-p.y)*v/d;pending.push(p);continue;}
  const good=p.side==='own'&&__acFresh(t)&&__acIdent(t)==='hostile'&&d<=v&&dist(t,p.aim)<5&&__acHash(S.seed,p.pid)<.78;
  if(p.side==='own'){if(good){t.state='stopped';t.auth=null;t.job=null;__acEvent('hit','Menace neutralisée',t.id,p.unit,{x:p.aim.x,y:p.aim.y});sfx('impact')}else __acEvent('miss','Résultat non confirmé',p.target,p.unit,{x:p.aim.x,y:p.aim.y});}
  else if(u&&d<=v&&__acHash(S.seed,p.pid)<.45){hitUnit(u,20);__acEvent('damage','Appareil propre touché',p.unit,u.id,{x:u.x,y:u.y});sfx('impact')}else __acEvent('miss','Menace reçue sans impact confirmé',p.unit,p.target);
 }
 a.shots=pending;
 const f=S.units.find(u=>u.type==='fighter');if(!f)a.ownLoss=1;
 if(a.tracks.every(t=>t.state!=='passing')&&!a.shots.length){const h=a.tracks.find(t=>t.truth==='hostile');a.verdict=h.state==='stopped'&&!a.ownLoss?'success':'incomplete';a.finished=S.t;__acEvent('end',a.verdict==='success'?'Objectifs aériens atteints':'Objectifs aériens incomplets')}
};
globalThis.__acPublic=()=>{
 const a=S.nativeAirCombat;if(!a)return null;
 return {sector:{...a.sector},remaining:Math.max(0,Math.ceil(a.start+AC.window-S.t)),verdict:a.verdict,weaponCount:a.weaponCount,tracks:__acKnown().map(t=>({id:t.id,x:t.seen.x,y:t.seen.y,state:__acIdent(t),freshness:Math.max(0,Math.floor(S.t-t.seen.at)),sources:t.seen.sources.slice(),authorized:!!t.auth,authRemaining:t.auth?Math.max(0,Math.ceil(t.auth.until-S.t)):0,identifying:!!t.job})),projectiles:a.shots.map(p=>({pid:p.pid,side:p.side,x:p.x,y:p.y})),events:a.events.slice(-16)};
};
`);
