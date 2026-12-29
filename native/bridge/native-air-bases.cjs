"use strict";
// Public geographic reference only. All deployments and times below are fictional game parameters.
// The position is a coarse map anchor, not a runway or navigation-grade coordinate.
exports.install=run=>run(`
const AB_CATALOG={
 natl:[{id:'ORL',name:'Ørland',host:'NO',anchor:'Trondheim',source:'https://www.forsvaret.no/om-forsvaret/tjenestesteder/orland'},{id:'LOS',name:'RAF Lossiemouth',host:'UK',anchor:'Aberdeen',source:'https://www.raf.mod.uk/our-organisation/stations/raf-lossiemouth/'}],
 eu:[{id:'JAG',name:'Jagel',host:'DE',anchor:'Hambourg',source:'https://www.bundeswehr.de/de/organisation/luftwaffe/aktuelles/winter-im-hohen-norden-eindruecke-vom-fliegerhorst-jagel-5726140'}],
 gn:[{id:'ABI',name:'Abidjan',host:'CI',anchor:'Abidjan',source:'https://www.defense.gouv.fr/operations/actualites/efci-premier-partenariat-militaire-au-profit-larmee-lair-ivoirienne'}],
 ad:[{id:'DJI',name:'Djibouti – Ambouli',host:'DJ',anchor:'Djibouti',source:'https://cnreurafcent.cnic.navy.mil/Installations/Camp-Lemonnier-Djibouti/About/Installation-Guide/'}],
 em:[{id:'AKR',name:'RAF Akrotiri',host:'UK',anchor:'Limassol',source:'https://www.raf.mod.uk/our-organisation/stations/raf-akrotiri/'}],
 ml:[{id:'PLB',name:'Paya Lebar',host:'SG',anchor:'Singapour',source:'https://www.mindef.gov.sg/news-and-events/latest-releases/14jan26-pq/'}]
};
const AB_GROUND=1000000000;
const abAssigned=u=>!!u?.nativeAirBase&&!!S?.nativeAirBases;
const abRole=u=>['fighter','recon','awacs'].includes(u.type)&&!!u.base;
const abGround=u=>abAssigned(u)&&['stationed','preparing','service'].includes(u.nativeAirBase.phase);
const abAlert=(s)=>{s.events.push({time:S.t,label:s.notice});if(s.events.length>24)s.events.shift();};
const abPoint=([x,y])=>{for(let r=0;r<=36;r+=4)for(let k=0;k<16;k++){const a=k*Math.PI/8,p={x:Math.round(x+r*Math.cos(a)),y:Math.round(y+r*Math.sin(a))};if(p.x>12&&p.y>12&&p.x<W-12&&p.y<H-12&&!seaPt(p.x,p.y))return p;}return null;};
globalThis.__baseStart=()=>{
 if(S.nativeAirBases)return true;
 const bases=(AB_CATALOG[thId]||[]).map(b=>({...b,point:P[b.anchor]?abPoint(P[b.anchor]):null})).filter(b=>b.point);
 const aircraft=S.units.filter(abRole);if(!bases.length||!aircraft.length)return false;
 const s=S.nativeAirBases={schema:1,bases,events:[],notice:'Détachement de scénario prêt',track:null,alertAt:S.t+3,completed:false,cause:S.seed%3===0?'noncooperative':'civil'};
 // Use the existing mission inventory; no extra aircraft or real-world basing claims.
 aircraft.forEach((u,i)=>{const b=bases[u.type==='awacs'&&bases.length>1?1:0];u.base={...b.point};Object.assign(u,b.point);u.path=[];u.task=null;u.rtb=false;u.ready=AB_GROUND;u.sp=0;u.nativeAirBase={id:b.id,phase:'stationed',remaining:0,mission:null};delete u.nativeOpeningRole;});
 // Simulated report location near the public mission area. No sovereign boundary is asserted.
 const b=bases[0],x=clamp(b.point.x+ (b.point.x<W/2?48:-48),20,W-20),y=clamp(b.point.y-24,20,H-20);
 s.zone={x,y};s.notice='Appareils stationnés · détachement autorisé par le scénario';abAlert(s);return true;
};
const abFresh=s=>!!s.track&&s.track.state==='reported'&&S.t<s.track.until;
const abWhy=(u,k)=>{
 if(!abAssigned(u)||!S.units.includes(u)||u.hp<=0)return 'Appareil indisponible';
 const s=S.nativeAirBases,f=u.nativeAirBase;
 if(k==='return')return ['transit','escort','observe','watch'].includes(f.phase)?null:'Aucune sortie rappelable';
 if(k==='cancel')return f.phase==='preparing'?null:'Aucune préparation à annuler';
 if(f.phase!=='stationed')return 'Appareil occupé ou en remise en condition';
 if(!['watch','escort','recon'].includes(k))return 'Ordre inconnu';
 if(k!=='watch'&&!abFresh(s))return 'Aucun contact aérien actuel signalé';
 if(k==='escort'&&u.type==='awacs')return 'Guet aérien : escorte indisponible';
 if(k==='escort'&&S.units.some(v=>v!==u&&v.nativeAirBase?.mission==='escort'&&v.nativeAirBase.phase!=='stationed'))return 'Une escorte est déjà attribuée';
 const p=k==='watch'?s.zone:s.track.point;
 if(__airCost(u,dist(u,p)+dist(p,u.base))+12>u.fuel)return 'Autonomie insuffisante pour la sortie et le retour';
 return null;
};
globalThis.__baseOrders=u=>!abAssigned(u)?[]:[['watch','Décoller : veille de zone'],['recon','Décoller : reconnaissance du contact'],['escort','Décoller : escorte du contact'],['return','Rappeler à la base'],['cancel','Annuler la préparation']].map(([k,label])=>{const why=abWhy(u,k);return {id:'airbase:'+k,label,ok:!why,why,point:false};});
const abReturn=(u,reason)=>{const f=u.nativeAirBase;u.path=[{...u.base}];u.task=null;u.rtb=true;f.phase='returning';f.mission=null;const s=S.nativeAirBases;s.notice=u.id+' : '+reason;abAlert(s);};
globalThis.__baseOrder=(u,id)=>{const k=id.split(':')[1],why=abWhy(u,k);if(why)return {ok:false,reason:why};const s=S.nativeAirBases,f=u.nativeAirBase;
 if(k==='return')abReturn(u,'retour demandé');
 else if(k==='cancel'){f.phase='stationed';f.mission=null;f.remaining=0;s.notice=u.id+' : préparation annulée';abAlert(s);}
 else {f.phase='preparing';f.mission=k;f.remaining=4;s.notice=u.id+' : préparation au décollage';abAlert(s);}
 return {ok:true,reason:'transmitted_to_engine'};
};
const abOrigOrders=__nativeUnitOrders;__nativeUnitOrders=u=>abAssigned(u)?__baseOrders(u):abOrigOrders(u);
const abOrigOrder=__nativeUnitOrder;__nativeUnitOrder=(u,k,d)=>abAssigned(u)?String(k).startsWith('airbase:')?__baseOrder(u,k):{ok:false,reason:'Utiliser Air Command de la base'}:abOrigOrder(u,k,d);
const abMove=orderMove;orderMove=function(u,x,y){if(abAssigned(u))return false;return abMove(u,x,y)};
const abPat=patrolStart;patrolStart=function(u,p){if(abAssigned(u))return false;return abPat(u,p)};
const abPublicOld=__airPublic;__airPublic=u=>{const p=abPublicOld(u);if(!p||!abAssigned(u))return p;const f=u.nativeAirBase;return {...p,phase:f.phase,readyIn:Math.ceil(f.remaining||0),baseId:f.id,mission:f.mission};};
globalThis.__basePre=dt=>{
 const s=S.nativeAirBases;if(!s)return;
 if(!s.track&&S.t>=s.alertAt){s.track={id:'AIR-REPORT-1',point:{...s.zone},state:'reported',classification:'unknown',until:S.t+180,identified:false};s.notice='Alerte : contact aérien non identifié dans la zone opérationnelle';abAlert(s);}
 if(s.track?.state==='reported'&&S.t>=s.track.until){s.track.state='expired';s.notice='Contact hors suivi';abAlert(s);}
 for(const u of S.units.filter(abAssigned)){
  const f=u.nativeAirBase;
  if(f.phase==='preparing'){f.remaining=Math.max(0,f.remaining-dt);if(f.remaining>0)continue;
   if(f.mission!=='watch'&&!abFresh(s)){f.phase='stationed';f.mission=null;continue;}
   u.ready=S.t;u.path=[{...(f.mission==='watch'?s.zone:s.track.point)}];f.phase='transit';f.remaining=0; s.notice=u.id+' : décollage';abAlert(s);continue;}
  if(['stationed','service','transfer','divert_wait'].includes(f.phase))continue;
  if(f.phase==='returning'){u.path=[{...u.base}];if(dist(u,u.base)>=8){u.fuel=Math.max(0,u.fuel-__airBurn()*dt);if(u.fuel<=0)hitUnit(u,u.hp);}continue;}
  if(u.rtb||u.fuel<=__airReserve(u)){abReturn(u,'réserve de retour');continue;}
  if(f.mission!=='watch'&&!abFresh(s)){abReturn(u,'contact non disponible');continue;}
  const p=f.mission==='watch'?s.zone:s.track.point;
  if(f.phase==='escort'){const dir=s.zone.x<W/2?1:-1;s.track.point.x=clamp(s.track.point.x+dir*dt*.8,20,W-20);u.path=[{...s.track.point}];if(dist(u,s.track.point)>12)continue;}
  if(f.phase==='transit'){
   if(dist(u,p)>7){u.path=[{...p}];continue;}
   u.path=[];f.phase=f.mission==='escort'?'escort':f.mission==='recon'?'observe':'watch';f.remaining=8;
  }
  f.remaining=Math.max(0,f.remaining-dt);
  if(f.remaining<=0){
   if(f.phase==='observe'||f.phase==='escort'){s.track.classification=s.cause==='civil'?'neutral':'suspect';s.track.identified=true;if(f.phase==='escort'&&s.cause==='civil'){s.completed=true;s.track.state='escorted';s.notice='Escorte accomplie · contact identifié et sortie de zone simulée';}else s.notice=s.cause==='civil'?'Reconnaissance terminée · contact neutre identifié':'Contact non coopératif · hostilité non confirmée';abAlert(s);}
   abReturn(u,'mission terminée');
  }
 }
};
globalThis.__basePost=dt=>{const s=S.nativeAirBases;if(!s)return;for(const u of S.units.filter(abAssigned)){const f=u.nativeAirBase;
 if(f.phase==='returning'&&!u.rtb&&dist(u,u.base)<8){Object.assign(u,u.base);u.path=[];u.sp=0;f.phase='service';f.remaining=15;u.ready=AB_GROUND;s.notice=u.id+' : remise en condition';abAlert(s);}
 else if(f.phase==='service'&&!S.nativeWing){f.remaining=Math.max(0,f.remaining-dt);if(!f.remaining){f.phase='stationed';f.mission=null;s.notice=u.id+' : disponible';abAlert(s);}}
 }};
globalThis.__basePublic=()=>{const s=S?.nativeAirBases;if(!s)return null;return {bases:s.bases.map(b=>({...b,aircraft:S.units.filter(u=>u.nativeAirBase?.id===b.id).map(u=>({id:u.id,type:u.type,phase:u.nativeAirBase.phase,remaining:Math.ceil(u.nativeAirBase.remaining),fuel:Math.round(u.fuel),mission:u.nativeAirBase.mission}))})),zone:{...s.zone},track:s.track?{...s.track,point:{...s.track.point},remaining:Math.max(0,Math.ceil(s.track.until-S.t))}:null,completed:s.completed,notice:s.notice,events:s.events.slice(-8)};};
`);
