"use strict";
const vm=require("node:vm");
const {run,context}=require("./headless-harness.cjs");
require("./native-damage.cjs").install(run);
function invoke(code,args={}) {
  context.__native_args=JSON.parse(JSON.stringify(args));
  try {return JSON.parse(run('JSON.stringify(('+code+')(__native_args))'));} finally {delete context.__native_args;}
}
// Equivalent native crisis notice pause, independent of the player's pause.
// Never publish a silent or unrevealed contact. No original HTML modifications.
run(`globalThis.__nativeCrisisSync=()=>{
 if(!S||S.over){__nativePending=null;__nativeDossier=null;pzFree("native-crisis");pzFree("native-dossier");return}
 const visible=c=>!c.closed&&!c.silent&&!hid(c);
 const pending=S.crises.find(c=>visible(c)&&!__nativeSeen.includes(c.id));
 __nativePending=pending?pending.id:null;
 if(pending)pzHold("native-crisis");else pzFree("native-crisis");
 if(__nativeDossier&&!S.crises.some(c=>c.id===__nativeDossier&&visible(c))){__nativeDossier=null;pzFree("native-dossier")}
};`);
run(`globalThis.__nativeOrderIds=["move","pat","buoy","rtb","z:above","z:below","cancel_nav"];
globalThis.__nativeBusy=u=>!usable(u)||!!(u.board||u.da||u.rtb);
globalThis.__nativeNavCancelable=u=>!!(UT[u.type].naval&&!UT[u.type].fixed&&!__nativeBusy(u)&&!u.assist&&!u.task&&!u.pressing&&!u.seek&&!u.follow&&!u.chase&&!u.grp&&!u.grpL&&!u.react&&(u.patrol||u.escort||u.path?.length||S.queue.some(q=>q.k==="mv"&&q.u===u.id)));
globalThis.__nativeUnitOrders=u=>{
 const list=FE.commands(u).filter(q=>__nativeOrderIds.includes(q.id)).map(q=>{
   let why=q.why,ok=q.ok;
   if(["move","pat","buoy"].includes(q.id)&&__nativeBusy(u)){ok=false;why="Unité occupée ou indisponible";}
   // The aircraft's current position may be over land; validate the selected buoy point later.
   if(q.id==="buoy"&&!__nativeBusy(u)){const P={pat:"one",mode:bStock(u,"a")>0?"a":"p",dep:ASWP.dep};why=buoyWhy(u,P)||null;ok=!why;}
   return {...q,ok,why:ok?null:why,point:["move","pat","buoy"].includes(q.id)};
 });
 list.push(...__nativeDamageOrders(u),...__spectrumOrders(u),...__silentCommands(u));
 if(pingR(u)>0||UT[u.type].sub){
   const why=__nativeBusy(u)||u.recov||(u.type==='helo'&&(u.dep>S.t||u.recT||u.hold>S.t))?'Unité indisponible':pingR(u)<=0?'Sonar indisponible':(u.pingT||0)>S.t?'Sonar en recharge':null;
   list.push({id:"sonar_ping",label:"Émettre un ping actif (perte de discrétion)",ok:!why,why,point:false});
 }
 if(UT[u.type].naval&&!UT[u.type].fixed)list.push({id:"cancel_nav",label:"Annuler la navigation / escorte",ok:__nativeNavCancelable(u),why:__nativeNavCancelable(u)?null:"Aucune navigation ordinaire annulable",point:false});
 return list;
};
globalThis.__nativeRouteCheck=(u,pt,k,preview=null)=>{
 if(!Number.isFinite(pt.x)||!Number.isFinite(pt.y)||pt.x<0||pt.y<0||pt.x>=W||pt.y>=H)return "Destination hors carte";
 if(k==="buoy")return seaPt(pt.x,pt.y)&&seaAt(pt.x,pt.y)?null:"Largage en mer requis";
 const T=UT[u.type];if(T.air)return null;
 if(!T.naval)return "Déplacement terrestre non pris en charge";
 if(!seaAt(pt.x,pt.y))return "Destination en mer requise";
 const q=k==="pat"?patrolPt(u,pt.x,pt.y):null;
 if(k==="pat"&&!q)return "Patrouille inaccessible";
 const dest=q||(()=>{const a=offCoast(pt.x,pt.y);return{x:a[0],y:a[1]}})();
 const r=route(u.x,u.y,dest.x,dest.y),end=r?.[r.length-1];
 if(!end||Math.hypot(end.x-dest.x,end.y-dest.y)>4)return "Destination maritime inaccessible";
 let prev=u;for(const p of r){if(!seaAt(p.x,p.y)||!navLos(prev.x,prev.y,p.x,p.y,0,0))return "Trajet maritime non sûr";prev=p;}
 if(T.sub&&!__silentRouteSafe(u,r))return "Profondeur insuffisante sur le trajet ; réduire la profondeur";
 if(preview){
   const speed=uSpd(u)*SLOW*MORS[morT()]*dmgF(u);
   let dist=0,a=u;
   preview.path=r.map(b=>{dist+=Math.hypot(b.x-a.x,b.y-a.y);a=b;return {x:b.x,y:b.y}});
   preview.seconds=speed>0?Math.ceil(dist/speed):null;
 }
 return null;
};
globalThis.__nativeUnitOrder=(u,k,d)=>{
 if(String(k).startsWith("asm:"))return __silentOrder(u,k);
 if(String(k).startsWith("ew:"))return __spectrumOrder(u,k);
 if(!__nativeOrderIds.includes(k)&&k!=="sonar_ping"&&!String(k).startsWith("dc:"))return {ok:false,reason:"unsupported"};
 const offered=__nativeUnitOrders(u).find(o=>o.id===k);
 if(!offered||!offered.ok)return {ok:false,reason:offered?.why||"order_unavailable"};
 if(k==="sonar_ping"){aswPing(u);return {ok:true,reason:"transmitted_to_engine"};}
 if(String(k).startsWith("dc:"))return {ok:__nativeDamageCommand(u,k),reason:"transmitted_to_engine"};
 if(k==="cancel_nav"){
   __navClear(u);if(u.patrol)patrolStop(u);u.path=[];u.escort=false;S.queue=S.queue.filter(q=>!(q.k==="mv"&&q.u===u.id));
   return {ok:true,reason:"transmitted_to_engine"};
 }
 const pt=offered.point?{x:d.x,y:d.y}:{x:u.x,y:u.y};
 if(offered.point){const why=__nativeRouteCheck(u,pt,k);if(why)return {ok:false,reason:why};}
 const c=FE.commands(u,pt).find(q=>q.id===k);if(!c||!c.ok)return {ok:false,reason:c?.why||"order_unavailable"};
 if(["move","pat"].includes(k)&&(u.nativeRoutePlan||u.nativeEscort)){
   S.queue=S.queue.filter(q=>!(q.k==="mv"&&q.u===u.id));
 }
 const result=FE.order(u,k,pt);if(result.ok&&["move","pat"].includes(k))__navClear(u);return {ok:!!result.ok,reason:result.ok?"transmitted_to_engine":result.why||"rejected"};
};
globalThis.__nativeCrisisActions=c=>crisisActions(c).filter(a=>a.run&&!/^focus(?:$|:)/.test(a.id)&&["collect","decide"].includes(a.kind)).map(a=>{
 const weapon=c.type==="sub"&&(a.id==="kill"||a.id.startsWith("torpu:"));
 const gate=weapon&&(!asmTgt(c)?"Localisation inférieure à 90 %":fzSub(c).affiliation!=="hostile"?"Hostilité non confirmée":null);
 return {...a,ok:!!a.ok&&!gate,why:gate||a.why,confirmation:weapon||(["swarm","salvo"].includes(c.type)&&a.id==="auth")||!!(confOn()&&actHigh(c,a))};
});
globalThis.__nativeAirDefense=c=>["swarm","salvo"].includes(c.type);
globalThis.__nativeDefenseEvents=[];
globalThis.__nativeDefenseSeq=0;
globalThis.__nativeAirTrackId=(c,k)=>(c.salvo?"M-":"D-")+String(k.n);
for(const k of ["gun","icp"])FE.on(k,(kind,d)=>{
 if(!S||!d||!d.c||!__nativeAirDefense(d.c)||d.c.silent||hid(d.c)||!d.m?.det||!S.units.includes(d.u)||![d.u.x,d.u.y,d.m.x,d.m.y].every(Number.isFinite))return;
 __nativeDefenseEvents.push({id:++__nativeDefenseSeq,time:S.t,unit:d.u.id,track:__nativeAirTrackId(d.c,d.m),result:d.ok?"intercepted":"attempt_failed",origin:{x:d.u.x,y:d.u.y},point:{x:d.m.x,y:d.m.y}});
 if(__nativeDefenseEvents.length>64)__nativeDefenseEvents.shift();
},"native-defense-public");
globalThis.__nativeWeaponEvents=[];
globalThis.__nativeWeaponSeq=0;
globalThis.__nativeOwnProjectiles=new Set();
globalThis.__nativeRunId=0;
globalThis.__nativePoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?{x:p.x,y:p.y}:null;
globalThis.__nativeWeaponEvent=(family,stage,pid,unit,p,result)=>{
 if(!S||!__nativePoint(p))return;
 __nativeWeaponEvents.push({id:++__nativeWeaponSeq,time:S.t,family,stage,pid:String(pid),unit:unit||null,point:__nativePoint(p),result:result||null});
 if(__nativeWeaponEvents.length>64)__nativeWeaponEvents.shift();
};
for(const k of ["fire","torp","trk","torpEnd","gun","icp"])FE.on(k,(kind,d)=>{
 if(!S||!d)return;
 const own=u=>u&&S.units.includes(u);
 if(kind==="fire"&&own(d.u)&&d.m?.side==="b"){
   const pid="M-"+d.m.n;__nativeOwnProjectiles.add(pid);__nativeWeaponEvent("antinavire","launch",pid,d.u.id,d.u,null);
 }else if(kind==="torp"&&own(d.u)&&d.T){
   const pid=d.T.pid;__nativeOwnProjectiles.add(pid);__nativeWeaponEvent("torpille","launch",pid,d.u.id,d.u,null);
 }else if(kind==="trk"&&d.idn==="own"&&d.o){
   const pid="M-"+d.o.n;if(!__nativeOwnProjectiles.has(pid))return;
   __nativeWeaponEvent("antinavire","resolve",pid,d.o.by,d.o,d.st==="arr"?"hit":"no_confirmed_hit");__nativeOwnProjectiles.delete(pid);
 }else if(kind==="torpEnd"&&d.T&&__nativeOwnProjectiles.has(d.T.pid)){
   __nativeWeaponEvent("torpille","resolve",d.T.pid,d.T.by,d.T,d.out==="hit"?"hit":"no_confirmed_hit");__nativeOwnProjectiles.delete(d.T.pid);
 }else if((kind==="gun"||kind==="icp")&&own(d.u)&&UT[d.u.type].naval&&d.c&&__nativeAirDefense(d.c)&&!d.c.silent&&!hid(d.c)&&d.m?.det){
   const family=kind==="gun"?"canon":"mer_air";
   const pid=__nativeAirTrackId(d.c,d.m);
   __nativeWeaponEvent(family,"launch",pid,d.u.id,d.u,null);
   __nativeWeaponEvent(family,"resolve",pid,d.u.id,d.m,d.ok?"intercepted":"attempt_failed");
 }
},"native-volumetric-public");
globalThis.__nativeAsw=c=>{
 const d=dtSnap(c);if(!d)return null;
 return {confidence:d.localizationConfidence*100,targetable:asmTgt(c),targetability:d.targetability,region:d.targetingRegion,
  grid:{n:d.n,g:d.g,x0:d.x0,y0:d.y0,region:Array.from(d.region||[]).map(k=>({index:k,mass:d.cells[k]+d.cells[k+d.n*d.n]})),partial:!!d.regionPartial},
  lastObservationAt:Number.isFinite(d.lastObservationAt)?d.lastObservationAt:null,
  affiliation:d.affiliation,nature:d.nature,bands:d.bands,outsideMass:d.outside,observationCount:d.observationIds.length,sourceCount:new Set(c.dt.obs.map(o=>o.sensorInstanceId).filter(Boolean)).size,review:dtReview(c).R.map(r=>({criterion:r.k,ok:r.ok,value:r.v}))};
};`);
require("./native-navigation.cjs").install(run);
require("./native-spectrum.cjs").install(run);
require("./native-silent-waters.cjs").install(run);
require("./native-air-command.cjs").install(run);
require("./native-air-superiority.cjs").install(run);
require("./native-environment.cjs").install(run);
require("./native-joint.cjs").install(run);
require("./native-opening.cjs").install(run);
require("./native-air-bases.cjs").install(run);
require("./native-air-wing.cjs").install(run);
require("./native-hybrid.cjs").install(run);
require("./native-cognitive.cjs").install(run);
function start(mission="hc",country="FR",seed=101){
  return invoke(`({mission,country,seed})=>{
    const cognitive=mission==="cognitive",hybrid=cognitive||mission==="hybrid";if(hybrid)mission="airwing-a4";
    const wing=mission.startsWith("airwing-"),police=wing||mission.startsWith("airpolice-"); if(police)mission=mission.slice(wing?8:10);
    const variant=mission==="rescue",jointAir=mission==="jointair",advanced=mission==="jointreliefplus",jointRelief=mission==="jointrelief"||advanced,weather=mission==="airweather"||jointAir||jointRelief,airCombat=mission==="aircombat"||mission==="airweather"||jointAir;if(variant||jointRelief)mission="hc";if(airCombat)mission="i5";
    if(!["hc","asw","c4","i5",...(police?["c5","e5","a4","e6","m4","g4"]:[])].includes(mission)||!natOpts(mission).includes(country)||!Number.isInteger(seed))throw Error("mission/pays/graine invalide");
    LANG="fr";const deck=SC[mission].rec.slice(),pf=nvProf(mission),ships=wing?__wingFleet(mission):pf?nvFleet(mission).ships:[],plan=natPlan(mission,country,wing&&mission==="a4"?deck.concat("fighter"):deck,ships);
    newGame(seed,{sc:mission,deck,contested:true,nat:country,natPlan:plan,tmode:"rt",ideal:true,fleet:pf?plan.ships.map(q=>({cls:q.cls,cfg:q.cfg,id:q.id||null})):null});
    setHome(false);window.fogWatch=true;window.__noCW=true;globalThis.__nativeSeen=[];__nativeDefenseEvents=[];__nativeDefenseSeq=0;__nativeWeaponEvents=[];__nativeWeaponSeq=0;__nativeOwnProjectiles.clear();__nativeDamageEvents=[];__nativeDamageSeq=0;__nativeSupportEvents=[];__nativeSupportSeq=0;S.units.forEach(__nativeDamageState);__spectrumReset();__silentReset();__airReset();__acReset();__envReset();__jointReset();__nativeRunId++;globalThis.__nativePending=null;globalThis.__nativeDossier=null;startJams();$("over").hidden=true;S.running=true;pzClear();pzHold("native-user");S.sel=S.units.find(u=>UT[u.type].naval&&u.x!==undefined)||S.units.find(u=>u.x!==undefined);if(variant){
      const u=S.units.find(q=>q.nativeDamage?.defense===100), rescueShip=S.units.filter(q=>q.nativeDamage&&q!==u).at(-1);
      if(!u||!rescueShip)throw Error("Rescue fleet unavailable");
      u.hp=75;Object.assign(u.nativeDamage,{propulsion:40,sensors:70,fire:24,flood:30});
      __nativeSupportEvent(u,"fire");__nativeSupportEvent(u,"flood");
      const c=startCrisis("sar",null,{nativeRescue:true,x:rescueShip.x+10,y:rescueShip.y});
      c.title="MAYDAY • navire civil en détresse";c.desc="Un appel de détresse a été reçu. Envoyez un navire disponible sur zone. Escortez ensuite le convoi. "+u.id+" signale un incendie et une voie d’eau au départ.";
      S.nativeRescue={ship:u.id,sar:c.id,escortSeconds:0,intercepted:false};
      S.sel=u;
    }
    if(airCombat){if(!__acStart())throw Error("Chasseur indisponible");S.sel=S.units.find(u=>u.type==="fighter");}
    if(weather)__envStart();if(jointAir||jointRelief){if(!__jointStart(jointAir?"air":"relief",advanced))throw Error("Mission de coordination indisponible");if(jointRelief)S.sel=S.units.find(u=>u.id===S.nativeJoint.carrier);}
    if(police){if(!__baseStart())throw Error("Base ou appareil indisponible");S.sel=S.units.find(u=>u.nativeAirBase);}
    __openingApply(variant?"rescue":jointAir?"jointair":jointRelief?(advanced?"jointreliefplus":"jointrelief"):weather?"airweather":airCombat?"aircombat":mission);
    if(wing){if(!__wingStart())throw Error("Escadrilles indisponibles");S.sel=S.units.find(u=>u.caps?.includes("aviation_hub"))||S.sel;}
    if(hybrid&&!__hybridStart())throw Error("Hybrid indisponible");
    if(cognitive&&!__cognitiveStart())throw Error("Cognitive indisponible");
    __nativeCrisisSync();return {mission:cognitive?"cognitive":hybrid?"hybrid":wing?"airwing-"+mission:police?"airpolice-"+mission:jointAir?"jointair":jointRelief?(advanced?"jointreliefplus":"jointrelief"):weather?"airweather":airCombat?"aircombat":variant?"rescue":S.sc.id,country:S.nat,seed:S.seed,theatre:thId};
  }`,{mission,country,seed});
}
function snapshot(){
  return invoke(`()=> {
    if(!S||HOME)return {schema:1,active:false};
    const out={schema:1,active:!S.over,over:!!S.over,mission:S.sc.id,title:L10(S.sc.title),country:S.nat,seed:S.seed,theatre:thId,time:S.t,tension:S.tension,paused:!S.running||pzHeld(),pauseCauses:Array.from(PZ.keys()),units:[],tracks:[],objectives:S.objs.map(o=>({name:objLabel(o),essential:!!o.ess,state:o.st,progress:Number.isFinite(o.p)?o.p:null})),crises:[],pendingCrisis:__nativePending,dossierCrisis:__nativeDossier,defenseEvents:__nativeDefenseEvents.slice(-12),defense:[],runId:__nativeRunId,weaponEvents:__nativeWeaponEvents.slice(-32),damageEvents:__nativeDamageEvents.slice(-24),supportEvents:__nativeSupportEvents.slice(-24),projectiles:[]};
    out.airBases=__basePublic();if(out.airBases){out.mission="airpolice-"+S.sc.id;out.title="Air Command — surveillance et escorte";}
    out.hybrid=__hybridPublic();out.airWing=__wingPublic();if(out.airWing){out.mission="airwing-"+S.sc.id;out.title="Air Wing Command";}if(out.hybrid){out.mission="hybrid";out.title="Hybrid Warfare";}out.cognitive=__cognitivePublic();if(out.cognitive){out.mission="cognitive";out.title="Cognitive Warfare";out.objectives.push({name:"Information : deux rapports vérifiés",essential:false,state:out.cognitive.verified===2?1:out.cognitive.resolved===2||S.over?2:0,progress:out.cognitive.verified/2});}
    out.airCombat=__acPublic();out.environment=__envPublic();out.joint=__jointPublic();if(out.environment){out.mission="airweather";out.title="Invisible Forces";}if(out.joint){out.mission=out.joint.mode==="air"?"jointair":out.joint.advanced?"jointreliefplus":"jointrelief";out.title=out.joint.mode==="air"?"Joint Air Command":out.joint.advanced?"Opération Rivage — soutien":"Opération Rivage";}
    if(out.airCombat)for(const t of out.airCombat.tracks)out.tracks.push({id:t.id,kind:"a",x:t.x,y:t.y,state:t.state,classification:t.state==="hostile"?"Hostile confirmé":t.state==="neutral"?"Neutre identifié":"Contact aérien",knownType:"air",freshness:t.freshness,confidence:null});
    if(out.airBases){for(const b of out.airBases.bases)out.tracks.push({id:b.id,kind:"report",x:b.point.x,y:b.point.y,state:"friendly",classification:"Base : "+b.name,knownType:"airbase"});const t=out.airBases.track;if(t?.state==="reported")out.tracks.push({id:t.id,kind:"a",x:t.point.x,y:t.point.y,state:t.classification,classification:"Contact aérien signalé",knownType:"air"});}
    out.airCommand={events:__airState().events.slice(-12)};
    out.silentWaters={events:S.nativeSilent.events.slice(-8)};
    out.spectrum={services:__spectrumServices(),link:Math.round(__spectrumLink()*100),events:S.nativeSpectrum.events.slice(-10),interference:__spectrumJam()};
    if(S.hc){const H=S.hc;out.convoy={state:H.state,roughWeather:!!(H.wxU>S.t),weatherRemaining:H.wxU>S.t?Math.ceil(H.wxU-S.t):0,holdReason:H.why?t(H.why):null,total:H.manifest.length,arrived:H.ships.filter(s=>s.st==="arrived").length,sheltered:H.ships.filter(s=>s.st==="sheltered").length,lost:H.lostIds.length,afloat:hcAfloat().length,thresholdTriggered:!!H.thr,escorts:navals().filter(u=>u.escort).length,wait:!!H.wait,hold:!!H.hold,ships:H.ships.map(s=>({id:s.id,name:s.name,state:s.st,health:Math.round(s.hp),disabled:s.st==="underway"&&s.dis>S.t})),rescued:H.resc,peopleLost:H.paxLost};if(!S.over&&!H.done&&hcAfloat().length){const lead=hcAfloat()[0];out.convoy.route=[{x:lead.x,y:lead.y},...lead.path.map(p=>({x:p.x,y:p.y}))];out.convoy.commands=[{id:H.hold?"resume":"hold",label:t(H.hold?"hc.k.resume":"hc.k.hold"),ok:true},{id:H.dest==="B"?"divert":"toB",label:t(H.dest==="B"?"hc.k.divert":"hc.k.toB",{a:hcPl(H.B)}),ok:H.dest!=="B"||!!(S.sc.hc.alt||[]).length},{id:"wait",label:t(H.wait?"hc.k.wait1":"hc.k.wait0"),ok:true},{id:"esc",label:t("hc.k.esc"),ok:navals().some(u=>!u.escort)}];}}
    if(S.nativeRescue){
      const m=S.nativeRescue,u=S.units.find(q=>q.id===m.ship), ds=u?.nativeDamage,c=S.crises.find(q=>q.id===m.sar);
      const state=(ok,failed=false)=>ok?1:failed||S.over?2:0;
      const goals=[
        {name:"Maîtriser incendie et voie d’eau",state:state(!!ds&&ds.fire===0&&ds.flood===0,!u)},
        {name:"Réparation temporaire propulsion",state:state(!!ds&&ds.propulsion>=60,!u)},
        {name:"Secours naval : rejoindre le MAYDAY",state:state(!!c?.closed&&c.key==="assist"&&c.out>=.5,!!c?.closed)},
        {name:"Escorte active (30 s min.) + convoi à bon port",state:state(m.escortSeconds>=30&&out.convoy.arrived===out.convoy.total)},
        {name:"Intercepter au moins une menace",essential:false,state:state(m.intercepted)}
      ].map(o=>({essential:true,progress:null,...o}));
      out.mission="rescue";out.title="Opération PHARE";out.nativeMission={ship:m.ship,escortSeconds:Math.floor(m.escortSeconds),goals,success:goals.filter(g=>g.essential).every(g=>g.state===1)};
      out.objectives.push(...goals);
    }
    if(S.over){const r=score();out.debrief={verdict:t(r.verdict),description:t(r.verdict+".d"),score:r.s,stars:r.stars,success:r.ok,objectivesDone:r.doneO,objectivesTotal:r.allO,axes:{classification:Math.round(r.C*100),decisions:Math.round(r.D*100),coordination:Math.round(r.T*100),mission:Math.round(r.MP*100)},losses:S.losses,unitsLost:S.unitsLost};return out;}
    for(const c of S.crises){
      if(c.closed||c.silent||hid(c))continue;
      if(__nativeAirDefense(c)){
        const valid=(c.tracks||[]).filter(k=>k.det&&Number.isFinite(k.x)&&Number.isFinite(k.y));
        const auth=c.authAt?(c.authAt<=S.t?"authorized":"pending"):"not_requested";
        out.defense.push({crisis:c.id,title:c.title,authorization:auth,remaining:auth==="pending"?Math.max(0,Math.ceil(c.authAt-S.t)):null,strict:!!c.strict,detected:valid.length});
        for(const k of valid)out.tracks.push({id:__nativeAirTrackId(c,k),kind:"a",x:k.x,y:k.y,state:k.lab==="host"?"suspect":"unknown",classification:k.nativeEWDeflection?"Trajectoire déviée":k.lab?"Estimation "+(k.lab==="host"?"hostile":"civile"):"Détecté",knownType:c.salvo?"missile":"drone",confidence:null,freshness:0,defenseCrisis:c.id});
      }
      out.crises.push({id:c.id,title:c.title,description:c.desc||"",remaining:Number.isFinite(c.deadline)?Math.max(0,Math.ceil(c.deadline-S.t)):null,pending:!__nativeSeen.includes(c.id),status:c.choice?"response_pending":"open",actions:__nativeCrisisActions(c).map(a=>({id:a.id,label:a.label,ok:!!a.ok,why:a.ok?null:a.why||null,kind:a.kind,confirmation:a.confirmation}))});
    }
    out.projectiles=projList().filter(p=>p.own&&__nativeOwnProjectiles.has(p.pid)&&__nativePoint(p)).slice(0,32).map(p=>({pid:p.pid,family:p.fam==="torpedo"?"torpille":"antinavire",x:p.x,y:p.y}));
    const items=fzItems("detail");for(const i of items){
      if(!Number.isFinite(i.x)||!Number.isFinite(i.y)||!i.c)continue;
      if(i.kd==="s"&&(!i.o.visible||i.o.gone))continue;
      if(i.kd==="c"&&(i.o.closed||i.o.silent||hid(i.o)))continue;
      const id=String(i.c.id||i.o.id||"");if(!id)continue;
      const o={id,kind:i.kd,x:i.x,y:i.y,state:i.c.affiliation==="friendly"?"friendly":i.c.affiliation==="neutral"?"neutral":i.c.affiliation==="hostile"?"hostile":i.c.affiliation==="unfriendly"?"suspect":"unknown",classification:String(i.c.classification||"detected"),knownType:i.c.knownType||null};
      if(i.kd==="u"){
        if(!S.units.includes(i.o))continue;
        o.heading=Number.isFinite(i.o.hd)?i.o.hd:null;o.type=i.o.type;
        o.sensorRadius=FE.ranges(i.o).find(r=>r.k==="sen")?.r??0;
        o.sonar=FE.ranges(i.o).filter(r=>["son","act"].includes(r.k)).map(r=>({kind:r.k,radius:r.r}));
        o.defense={stock:Number.isFinite(i.o.def)?Math.max(0,i.o.def):0,capable:!!UT[i.o.type].def||Number(i.o.def)>0,active:i.o.active!==false,escort:!!i.o.escort,range:FE.ranges(i.o).find(r=>r.k==="icp")?.r??0};
        o.ew=__spectrumPublic(i.o);o.acoustic=__silentPublic(i.o);o.air=__airPublic(i.o);
        o.buoys={active:bStock(i.o,"a"),passive:bStock(i.o,"p")};
        const U=i.o,T=UT[U.type];o.underwater=!!T.sub;
        o.surface=!!(T.naval&&!T.fixed&&!T.sub&&!T.air);
        o.groupEligible=__navEligible(U);
        if(U.nativeRoutePlan){const p=U.nativeRoutePlan;o.navigation={points:p.points,index:p.index,remaining:p.paths.slice(p.index+1)};}
        if(U.nativeEscort&&U.escort)o.formation={...U.nativeEscort};
        if(U.nativeNavNotice)o.navNotice=U.nativeNavNotice;
        if((o.surface||o.underwater||((T.air||T.dom==="sea")&&!T.fixed&&U.nativeOpeningRole))&&U.path?.length&&!U.chase&&!U.seek&&!U.follow&&!U.task&&!U.assist&&!U.react&&!U.escort){
          o.route=U.path.map(p=>({x:p.x,y:p.y}));
        }
        const ds=__nativeDamageState(U);if(ds)o.damage={hull:Math.max(0,Math.round(U.hp)),propulsion:ds.propulsion,sensors:ds.sensors,defense:ds.defense,fire:Math.round(ds.fire),flood:Math.round(ds.flood),team:ds.team?{...ds.team}:null,kits:ds.kits};
        if(ds&&ds.defense===0)o.defense.active=false;
        o.resources={fuelPercent:T.fuel>0?Math.max(0,Math.min(100,Math.round((U.fuel||0)/T.fuel*100))):null,missiles:T.ssm>0?Math.max(0,U.ssm||0):null,torpedoes:T.torp>0?Math.max(0,U.torp||0):null};
        o.activity=U.board||U.da?"occupied":U.rtb?"returning":!usable(U)?"unavailable":U.escort?"escort":U.patrol?"patrol":U.task?"task":U.path?.length?"moving":"ready";
        o.orders=__nativeUnitOrders(U);
        out.units.push(o);
      }else{
        o.confidence=i.kd==="c"&&Number.isFinite(i.o.cov)?Math.min(100,Math.max(0,i.o.cov*100)):null;
        o.freshness=i.kd==="c"&&Number.isFinite(i.o.seenT)?Math.max(0,S.t-i.o.seenT):i.kd==="s"?0:null;
        if(i.kd==="c")o.asw=__nativeAsw(i.o);
        if(i.kd==="s")o.spectrumActions=__spectrumContactActions(i.o);
        if(i.kd==="h"){o.health=Math.round(i.o.hp);o.name=i.o.name;}
        out.tracks.push(o);
      }
    }
    if(S.nativeRescue){
      const c=S.crises.find(q=>q.id===S.nativeRescue.sar);
      if(c&&!c.closed&&!c.silent&&!hid(c))out.tracks.push({id:"MAYDAY",kind:"report",x:c.zone.x,y:c.zone.y,state:"unknown",classification:"Position déclarée par appel de détresse",knownType:"Signal de détresse",confidence:null,freshness:Math.max(0,S.t-c.start)});
    }
    out.selectedUnit=S.units.includes(S.sel)&&out.units.some(u=>u.id===S.sel.id)?S.sel.id:out.units[0]?.id||null;
    const u=S.units.find(q=>q.id===out.selectedUnit);out.canMove=!!u&&__nativeUnitOrders(u).some(c=>c.id==="move"&&c.ok);
    return out;
  }`);
}
function terrain(){return invoke(`()=>({schema:1,theatre:thId,width:W,height:H,land:vecOf(thId)?.land||[]})`);}
function advance(steps){
  if(!Number.isInteger(steps)||steps<0||steps>600)throw Error("invalid steps");
  return invoke(`({steps})=>{let done=0;for(let i=0;i<steps;i++){
    if(S.over||!S.running||pzHeld())break;
    __airPre(STEP);__wingPre(STEP);__basePre(STEP);step(STEP);if(!S.over){__envTick();__acTick(STEP);__jointTick(STEP);__airPost();__basePost(STEP);__wingPost(STEP);__hybridTick();__cognitiveTick();__nativeDamageTick(STEP);__navTick();__spectrumTick(STEP);__silentTick();}
    if(S.nativeRescue){const m=S.nativeRescue;if(hcAfloat().length&&navals().some(u=>u.escort&&!u.assist&&dist(u,S.convoy)<90))m.escortSeconds+=STEP;m.intercepted||=__nativeWeaponEvents.some(e=>e.stage==="resolve"&&e.result==="intercepted");}
    done++;__nativeCrisisSync();
  }return {done,time:S.t,over:S.over}}`,{steps});
}
function intent(input){
  if(!input||typeof input!=="object")return {ok:false,reason:"invalid"};
  // Native commands are validated in the simulation. Movement remains in the original engine.
  return invoke(`d=>{
    if(!S||S.over||HOME)return {ok:false,reason:"mission_inactive"};
    if(d.action==="pause"&&typeof d.enabled==="boolean"){if(d.enabled)pzHold("native-user");else pzFree("native-user");return {ok:true};}
    if(d.action==="chart_menu"){
      if(d.run!==__nativeRunId)return {ok:false,reason:"Session modifiée"};
      if(d.enabled===true){
        if(__nativePending||__nativeDossier)return {ok:false,reason:"Dossier ouvert"};
        pzHold("native-menu");return {ok:true};
      }
      if(d.enabled!==false)return {ok:false,reason:"invalid"};
      const held=PZ.has("native-menu");
      pzFree("native-menu");
      if(!d.choice)return {ok:true};
      if(!held||!["chart_move","chart_pat","chart_cancel","select","nav_route","nav_formation","nav_cancel","spectrum_contact","unit_order"].includes(d.choice.action))
        return {ok:false,reason:"Menu expiré"};
      d={...d.choice,run:d.run};
    }
    const visible=c=>c&&!c.closed&&!c.silent&&!hid(c);
    if(d.action==="crisis_ack"){
      if(typeof d.crisis!=="string"||d.crisis!==__nativePending)return {ok:false,reason:"alert_not_current"};
      __nativeSeen.push(d.crisis);__nativeCrisisSync();return {ok:true};
    }
    if(d.action==="crisis_open"){
      if(__nativePending)return {ok:false,reason:"alert_pending"};
      const c=S.crises.find(c=>c.id===d.crisis);if(!visible(c))return {ok:false,reason:"crisis_unavailable"};
      if(__nativeDossier&&__nativeDossier!==d.crisis)return {ok:false,reason:"dossier_already_open"};
      __nativeDossier=c.id;pzHold("native-dossier");return {ok:true};
    }
    if(d.action==="crisis_close"){
      if(!__nativeDossier||d.crisis!==__nativeDossier)return {ok:false,reason:"dossier_not_current"};
      __nativeDossier=null;pzFree("native-dossier");return {ok:true};
    }
    if(d.action==="crisis_action"){
      const c=S.crises.find(c=>c.id===d.crisis);
      if(!visible(c)||d.crisis!==(__nativePending||__nativeDossier))return {ok:false,reason:"crisis_unavailable"};
      const a=__nativeCrisisActions(c).find(a=>a.id===d.option);
      if(!a||!a.ok)return {ok:false,reason:a?.why||"action_unavailable"};
      if(a.confirmation&&d.confirm!==true)return {ok:false,reason:"confirmation_required"};
      const r=FE.act(c,a.id);__nativeCrisisSync();return {ok:!!r.ok,reason:r.ok?"transmitted_to_engine":r.why||"rejected"};
    }
    if(__nativePending||__nativeDossier)return {ok:false,reason:"crisis_modal"};
    if(PZ.has("native-menu")&&!["nav_formation_preview","nav_preview","chart_preview"].includes(d.action))return {ok:false,reason:"Menu ouvert"};
    if(d.action==="spectrum_contact"){if(d.run!==__nativeRunId)return {ok:false,reason:"Session modifiée"};const target=S.ships.find(s=>s.id===d.track&&fzItems("detail").some(i=>i.kd==="s"&&i.o===s));return __spectrumContact(target,d.option,d.confirm);}
    if(d.action==="cognitive_order"){if(d.run!==__nativeRunId)return {ok:false,reason:"Session modifiée"};return __cognitiveOrder(d.option);}
    if(d.action==="hybrid_order"){if(d.run!==__nativeRunId)return {ok:false,reason:"Session modifiée"};return __hybridOrder(d.option);}
    if(d.action==="spectrum_cyber"){if(d.run!==__nativeRunId)return {ok:false,reason:"Session modifiée"};return __spectrumCyber(d.service,d.option);}
    if(["nav_preview","nav_route","nav_formation_preview","nav_formation","nav_cancel"].includes(d.action))return __navIntent(d);
    if(["chart_preview","chart_move","chart_pat","chart_cancel"].includes(d.action)){
      if(d.run!==__nativeRunId)return {ok:false,reason:"Session modifiée"};
      const u=S.units.find(q=>q.id===d.unit),t=u&&UT[u.type];
      if(!t?.naval||t.fixed||t.sub||t.air||!fzItems("detail").some(i=>i.kd==="u"&&i.o===u))
        return {ok:false,reason:"Navire indisponible"};
      if(d.action==="chart_preview"){
        const offer=__nativeUnitOrders(u).find(o=>o.id==="move");
        if(!offer?.ok)return {ok:false,reason:offer?.why||"Déplacement indisponible"};
        const result={ok:true},why=__nativeRouteCheck(u,{x:d.x,y:d.y},"move",result);
        return why?{ok:false,reason:why}:result;
      }
      const prev=S.sel;
      S.sel=u;
      const result=__nativeUnitOrder(u,({chart_move:"move",chart_pat:"pat",chart_cancel:"cancel_nav"})[d.action],d);
      if(!result.ok)S.sel=prev;
      return result;
    }
    if(d.action==="convoy_command"){
      const H=S.hc;
      if(!H||H.done||!hcAfloat().length)return {ok:false,reason:"convoy_unavailable"};
      const k=d.option;
      if(!["hold","resume","divert","toB","wait","esc"].includes(k))return {ok:false,reason:"unsupported"};
      if((k==="hold"&&H.hold)||(k==="resume"&&!H.hold)||(k==="divert"&&(H.dest!=="B"||!(S.sc.hc.alt||[]).length))||(k==="toB"&&H.dest==="B")||(k==="esc"&&!navals().some(u=>!u.escort)))return {ok:false,reason:"convoy_command_unavailable"};
      const ok=hcCmd(k);return {ok:!!ok,reason:ok?"transmitted_to_engine":"rejected"};
    }
    if(d.action==="select"&&typeof d.unit==="string"){
      const u=S.units.find(q=>q.id===d.unit);if(!u||!fzItems("detail").some(i=>i.kd==="u"&&i.o===u))return {ok:false,reason:"unit_unavailable"};S.sel=u;return {ok:true};
    }
    if(d.action==="unit_order"||d.action==="move"){
      const u=S.units.find(q=>q.id===d.unit),k=d.action==="move"?"move":d.option;
      if(!u||S.sel!==u||!fzItems("detail").some(i=>i.kd==="u"&&i.o===u))return {ok:false,reason:"unit_unavailable"};
      if(/^(aircombat:|joint:|airbase:|wing:)/.test(String(k))&&d.run!==__nativeRunId)return {ok:false,reason:"Session modifiée"};
      return __nativeUnitOrder(u,k,d);
    }
    return {ok:false,reason:"unsupported"};
  }`,input);
}
module.exports={start,snapshot,terrain,advance,intent};
