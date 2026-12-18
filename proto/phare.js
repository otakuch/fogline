/* PHARE browser adapter. Core damage rules injected from Native at build time.
   The original Alpha 2 web remains available; this is not a Godot Web export. */
const PHARE_TEXT={
 fr:{title:"Opération PHARE",sub:"Escorte, avaries et sauvetage • mission expérimentale v0.12.0",brief:"Dans le golfe de Guinée, un convoi de six navires doit rejoindre son port. Votre navire de défense signale déjà un incendie et une voie d’eau. Un MAYDAY sera reçu au départ. Stabilisez les avaries, secourez le navire civil, escortez le convoi puis réagissez aux menaces identifiées.",start:"Lancer",back:"Retour",save:"Mission PHARE isolée : sauvegarde non disponible.",damage:"Contrôle des avaries",hull:"Coque",prop:"Propulsion",sensors:"Capteurs",def:"Défense",fire:"Incendie",flood:"Voie d’eau",kits:"Kits",crew:"Équipe",free:"Disponible",fireOrder:"Maîtriser l’incendie",floodOrder:"Maîtriser la voie d’eau",repair:"Réparation temporaire",cancel:"Rappeler l’équipe",busy:"Équipe occupée",hazards:"Stabiliser les avaries",empty:"Matériel épuisé",absent:"Aucune avarie / réparation requise",lost:"Navire indisponible",sar:"MAYDAY • navire civil en détresse",sarDesc:"Un appel de détresse a été reçu. Envoyez un navire disponible sur zone.",goals:["Maîtriser les deux avaries","Réparer la propulsion","Résoudre le MAYDAY par assistance navale","Escorte effective (30 s min.) et 6 navires arrivés","Intercepter une menace (facultatif)"],win:"Objectifs essentiels PHARE validés",fail:"Objectifs essentiels PHARE non validés",escort:"Escorte",intercept:"Interception confirmée",native:"Version desktop Godot / instructions"},
 en:{title:"Operation PHARE",sub:"Escort, damage control and rescue • experimental mission v0.12.0",brief:"In the Gulf of Guinea, a convoy of six ships must reach port. Your defence ship already reports fire and flooding. A MAYDAY is received at the start. Stabilise damage, rescue the civilian ship, escort the convoy and respond to identified threats.",start:"Launch",back:"Back",save:"Isolated PHARE mission: saving unavailable.",damage:"Damage control",hull:"Hull",prop:"Propulsion",sensors:"Sensors",def:"Defence",fire:"Fire",flood:"Flooding",kits:"Kits",crew:"Crew",free:"Available",fireOrder:"Control fire",floodOrder:"Control flooding",repair:"Temporary repair",cancel:"Recall crew",busy:"Crew busy",hazards:"Stabilise damage first",empty:"No kits remaining",absent:"No damage / repair required",lost:"Ship unavailable",sar:"MAYDAY • civilian vessel in distress",sarDesc:"A distress call was received. Send an available ship to the area.",goals:["Control both incidents","Repair propulsion","Resolve MAYDAY by naval assistance","Active escort (30 s min.) and 6 ships arrived","Intercept a threat (optional)"],win:"PHARE essential objectives achieved",fail:"PHARE essential objectives not achieved",escort:"Escort",intercept:"Confirmed interception",native:"Godot desktop / instructions"}
};
const phareT=()=>PHARE_TEXT[LANG]||PHARE_TEXT.en;
const phareNativeState=globalThis.__nativeDamageState;
globalThis.__nativeDamageState=u=>S?.phare?phareNativeState(u):null;
const phareNativeSupport=globalThis.__nativeSupportEvent;
globalThis.__nativeSupportEvent=(u,k)=>{if(S?.phare)phareNativeSupport(u,k)};
function phareBrief(){
 const l=phareT();$('over').hidden=false;
 $('over').innerHTML=`<div class="dlg" style="width:min(720px,100%)"><h1>${l.title}</h1><p>${l.sub}</p><p>${l.brief}</p><p>${l.save}</p><div class="fl"><button class="btn hot" data-a="phare-launch" data-v="FR">${l.start} · France</button><button class="btn hot" data-a="phare-launch" data-v="US">${l.start} · United States</button><button class="btn" data-a="home">${l.back}</button></div><p><a href="https://github.com/otakuch/fogline/tree/main/native" target="_blank" rel="noopener">${l.native}</a></p></div>`;
}
function phareStart(country){
 if(!["FR","US"].includes(country))return false;
 const deck=SC.hc.rec.slice(),pf=nvProf("hc"),plan=natPlan("hc",country,deck,pf?nvFleet("hc").ships:[]);
 globeStop();setHome(false);Object.keys(cache).forEach(k=>delete cache[k]);pickSc="hc";draft=deck.slice();lastSeed=101;exp.qx=null;fTh=thOf(SC.hc);leftTab="sit";
 newGame(101,{sc:"hc",deck,contested:true,nat:country,natPlan:plan,tmode:"rt",ideal:true,fleet:pf?plan.ships.map(q=>({cls:q.cls,cfg:q.cfg,id:q.id||null})):null});
 S.sc={...S.sc,title:{fr:"Opération PHARE",en:"Operation PHARE"}};
 S.phare={ship:null,sar:null,escortSeconds:0,intercepted:false};
 __nativeDamageEvents=[];__nativeDamageSeq=0;__nativeSupportEvents=[];__nativeSupportSeq=0;S.units.forEach(__nativeDamageState);
 S.speed=1;applyWin();applyCam();startJams();
 const u=S.units.find(q=>q.nativeDamage?.defense===100),rescueShip=S.units.filter(q=>q.nativeDamage&&q!==u).at(-1);
 if(!u||!rescueShip)throw Error("PHARE: unavailable fleet");
 u.hp=75;Object.assign(u.nativeDamage,{propulsion:40,sensors:70,fire:24,flood:30});__nativeSupportEvent(u,"fire");__nativeSupportEvent(u,"flood");
 const c=startCrisis("sar",null,{nativeRescue:true,x:rescueShip.x+10,y:rescueShip.y});c.title=phareT().sar;c.desc=phareT().sarDesc;
 S.phare.ship=u.id;S.phare.sar=c.id;S.sel=u;S.running=false;PZ.clear();$('over').hidden=true;$('over').innerHTML='';D();return true;
}
function phareGoals(){
 if(!S?.phare)return [];
 const m=S.phare,u=S.units.find(q=>q.id===m.ship),ds=u?.nativeDamage,c=S.crises.find(q=>q.id===m.sar),l=phareT(),H=S.hc;
 const st=(ok,failed=false)=>ok?1:failed||S.over?2:0;
 return [st(!!ds&&ds.fire===0&&ds.flood===0,!u),st(!!ds&&ds.propulsion>=60,!u),st(!!c?.closed&&c.key==="assist"&&c.out>=.5,!!c?.closed),st(m.escortSeconds>=30&&H.ships.filter(s=>s.st==="arrived").length===H.manifest.length),st(m.intercepted)].map((state,i)=>({name:l.goals[i],state,essential:i!==4}));
}
function phareOrderLabel(id){
 const l=phareT();return {"dc:fire":l.fireOrder,"dc:flood":l.floodOrder,"dc:repair:propulsion":l.repair+" · "+l.prop,"dc:repair:sensors":l.repair+" · "+l.sensors,"dc:repair:defense":l.repair+" · "+l.def,"dc:cancel":l.cancel}[id]||id;
}
function phareDamageShip(){return S.units.includes(S.sel)&&S.sel.nativeDamage?S.sel:S.units.find(q=>q.id===S.phare.ship);}
function pharePanel(summary=false){
 if(!S?.phare||HOME)return "";
 const l=phareT(),m=S.phare,u=phareDamageShip(),ds=u?.nativeDamage,goals=phareGoals(),success=goals.filter(g=>g.essential).every(g=>g.state===1);
 const rows=goals.map(g=>`<div style="font-size:14px;line-height:1.35;color:${g.state===1?'var(--green)':g.state===2?'var(--redT)':'inherit'}">${g.state===1?'✓':g.state===2?'✕':'□'} ${g.name}</div>`).join("");
 if(summary)return `<section class="sec"><h2>${l.title} · ${success?l.win:l.fail}</h2>${rows}</section>`;
 const commands=ds?__nativeDamageOrders(u).map(a=>{let why=ds.team?l.busy:ds.fire||ds.flood?l.hazards:ds.kits<=0?l.empty:l.absent;return `<button class="btn" data-a="phare-damage" data-v="${a.id}" ${a.ok?'':'disabled title="'+why+'"'}>${phareOrderLabel(a.id)}</button>`}).join(""):"";
 return `<section class="sec" aria-label="${l.title}"><h2>${l.title}</h2>${rows}<h3>${l.damage} · ${u?.id||m.ship}</h3>${ds?`<div class="q">${l.hull} ${Math.round(u.hp)}% · ${l.prop} ${ds.propulsion}% · ${l.sensors} ${ds.sensors}%<br>${l.fire} ${Math.round(ds.fire)}% · ${l.flood} ${Math.round(ds.flood)}% · ${l.kits} ${ds.kits}<br>${l.crew}: ${ds.team?phareOrderLabel("dc:"+ds.team.kind+(ds.team.zone?":"+ds.team.zone:"")):l.free}</div>${commands}`:`<div class="warn">${l.lost}</div>`}<p class="q">${l.escort}: ${Math.floor(m.escortSeconds)} s · ${l.save}</p></section>`;
}
function phareAction(a,v){
 if(a==="phare"){phareBrief();return true}
 if(a==="phare-launch"){phareStart(v);return true}
 if(a==="phare-damage"){
  if(S?.phare&&!HOME&&!S.over&&!MENU&&!CW.cur&&$('over').hidden&&!pzHeld()){
   const u=phareDamageShip();if(u)__nativeDamageCommand(u,v);D();
  }return true
 }
 return false
}
const phareStepBase=step;step=function(dt){phareStepBase(dt);if(!S?.phare||S.over)return;__nativeDamageTick(dt);if(hcAfloat().length&&navals().some(u=>u.escort&&!u.assist&&dist(u,S.convoy)<90))S.phare.escortSeconds+=dt;};
for(const k of ["gun","icp"])FE.on(k,(_,d)=>{if(S?.phare&&d?.ok&&d.c&&["swarm","salvo"].includes(d.c.type)&&!d.c.silent&&!hid(d.c)&&d.m?.det&&S.units.includes(d.u))S.phare.intercepted=true;},"phare-web-defense");
const phareBeginBase=begin;begin=function(seed){if(!HOME&&S?.phare){phareStart(S.nat);return}return phareBeginBase(seed)};
const phareSaveBase=saveGame;saveGame=function(manual){return S?.phare?false:phareSaveBase(manual)};
const phareSaveClearBase=saveClear;saveClear=function(){if(!S?.phare)phareSaveClearBase()};
const phareRecordBase=recordRun;recordRun=function(){if(!S?.phare)phareRecordBase()};
const phareEndBase=showEnd;showEnd=function(){phareEndBase();if(S?.phare){const d=$('over').querySelector('.dlg');if(d)d.insertAdjacentHTML('afterbegin',pharePanel(true));}};
