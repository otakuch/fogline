/* Web v0.22.1: original 3D/map/mission UI + browser-native rule bridge.
   All new telemetry is own-unit or publicly observed; no hidden target is drawn. */
(()=>{
"use strict";
const version='0.29.0-candidate';
const web={open:false,mode:'',points:[],ids:[],message:'',preview:null,gesture:null};
const E=s=>esc(String(s??'')),pct=x=>Math.round(Number(x)||0),isActive=()=>S&&!HOME&&!S.over&&S.demoT===undefined&&!S.tuto;
const isMap=e=>e.target===cv||e.target===document.getElementById('v3d');
const blocked=()=>!isActive()||!$('over').hidden||CW.cur||UM.open||Watch.cine||!!document.querySelector('#wt-wheel[open],#wt-guide');
const own=()=>S?.units?.includes(S.sel)?S.sel:null;
const known=()=>S?.ships?.includes(S.sel)&&S.sel.visible&&!S.sel.gone?S.sel:null;
const knownSub=()=>S?.crises?.includes(S.sel)&&S.sel.type==='sub'&&!S.sel.closed&&!S.sel.silent&&!hid(S.sel)?S.sel:null;
function reset(clear=true){
 if(clear){__nativeRunId++;__nativeDefenseEvents=[];__nativeDefenseSeq=0;__nativeWeaponEvents=[];__nativeWeaponSeq=0;__nativeOwnProjectiles.clear();__nativeDamageEvents=[];__nativeSupportEvents=[];__nativeDamageSeq=0;__nativeSupportSeq=0;__spectrumReset();__silentReset();__airReset();__acReset();__envReset();__jointReset();}
 else {if(!S.nativeSpectrum)__spectrumReset();if(!S.nativeSilent)__silentReset();if(!S.nativeAir)__airReset();}
 S.units.forEach(__nativeDamageState);web.ids=[];web.points=[];web.preview=null;web.mode='';web.airOrder=null;web.message='';web.open=false;pzFree('web221-panel');
}
const origNew=newGame;newGame=function(...args){const result=origNew(...args);reset();if(!CFG.nativeOpeningDeferred&&CFG.nat&&!S.tuto)__openingApply(S.sc.id);return result};
const origLoad=loadGame;loadGame=function(...args){const result=origLoad(...args);if(!result){__nativeRunId++;reset(false);}return result};
const origStep=step;step=function(dt){if(isActive()){__airPre(dt);__wingPre(dt);__basePre(dt); }origStep(dt);if(isActive()){__envTick();__acTick(dt);__jointTick(dt);__airPost();__basePost(dt);__wingPost(dt);__nativeDamageTick(dt);__navTick();__spectrumTick(dt);__silentTick();if(S.nativeRescue){const m=S.nativeRescue;if(hcAfloat().length&&navals().some(u=>u.escort&&!u.assist&&dist(u,S.convoy)<90))m.escortSeconds+=dt;m.intercepted||=__nativeWeaponEvents.some(e=>e.stage==='resolve'&&e.result==='intercepted');}}};
reset();
const origMove=orderMove;
orderMove=function(u,x,y){
 if(isActive()&&S.units.includes(u)&&UT[u.type].sub){const why=__nativeRouteCheck(u,{x,y},'move');if(why){logm(why,1);web.message=why;D();return false}}
 if(isActive()&&S.units.includes(u)&&(u.nativeRoutePlan||u.nativeEscort))__navClear(u);
 return origMove(u,x,y);
};
const origCrisis=crisisActions;
crisisActions=function(c){return origCrisis(c).map(a=>{
 if(c.type==='sub'&&(a.id==='kill'||a.id.startsWith('torpu:'))){const why=!asmTgt(c)?'Localisation inférieure à 90 %':fzSub(c).affiliation!=='hostile'?'Hostilité non confirmée':null;if(why)return {...a,ok:false,why};}
 return a;
})};
// Appended unit orders are also reachable in the classic context menu.
const origCommands=unitCmds;
unitCmds=function(u,pt){const list=origCommands(u,pt);if(!isActive()||!S.units.includes(u))return list;if(u.nativeAirFlight)for(const o of list)if(['move','pat','rtb','buoy'].includes(o.id)){o.ok=false;o.why='Sortie Air Command active ; utiliser retour'}
 return list.concat([...__nativeDamageOrders(u),...__spectrumOrders(u),...__silentCommands(u),...__airCommands(u),...__acCommands(u),...__jointCommands(u)].map(a=>({...a,run(){const yes=!a.confirmation||confirm(a.label+' ?');if(!yes)return;const r=__nativeUnitOrder(u,a.id,a.point?{x:pt.x,y:pt.y}:{confirm:yes});report(r);D();}})));
};
const toggle=document.createElement('button');toggle.id='fw221-toggle';toggle.textContent='Commandement · v'+version;toggle.setAttribute('aria-expanded','false');toggle.hidden=true;
const panel=document.createElement('aside');panel.id='fw221-panel';panel.hidden=true;panel.setAttribute('aria-label','Commandement Air Command');
const rect=document.createElement('div');rect.id='fw221-rect';rect.hidden=true;
const pathCanvas=document.createElement('canvas');pathCanvas.id='fw221-path';pathCanvas.hidden=true;
const phare=document.createElement('button');phare.hidden=true;phare.id='fw221-phare';phare.textContent='Opération PHARE · v'+version;
const briefing=document.createElement('dialog');briefing.id='fw221-briefing';briefing.innerHTML='<form method="dialog"><h2>Opération PHARE</h2><p>Protégez le convoi humanitaire. Stabilisez les avaries, portez secours au MAYDAY et maintenez une escorte active.</p><label>Force <select id="fw-country"><option value="FR">France</option><option value="US">États-Unis</option></select></label><label>Graine <select id="fw-seed"><option>101</option><option>102</option></select></label><div><button value="cancel">Retour</button><button type="button" id="fw-start-phare">Démarrer la mission</button></div></form>';
document.body.append(toggle,panel,rect,pathCanvas,phare,briefing);
const airEntry=document.createElement('button');airEntry.hidden=true;airEntry.id='fw230-air';airEntry.textContent='Commandement · missions';
const airBrief=document.createElement('dialog');airBrief.id='fw230-brief';airBrief.innerHTML='<form method="dialog"><h2>Commandement interarmées</h2><p>Choisissez une mission. Les unités disponibles ont déjà une route initiale liée à la mission. La pause de briefing permet de reprendre leurs ordres.</p><label>Mission et pays <select id="fw-air-mission"><option value="airwing-i5:US">Escadrilles · bases terrestres · US</option><option value="airwing-asw:FR">Escadrilles · bases terrestres · FR</option><option value="airwing-a4:US">Escadrilles · porte-avions · US</option><option value="airwing-e6:US">Escadrilles · porte-hélicoptères · US</option><option value="airwing-a4:FR">Escadrilles · porte-avions · FR</option><option value="airwing-e6:FR">Escadrilles · porte-hélicoptères · FR</option><option value="airpolice-i5:US">Air Command · Atlantique Nord · US</option><option value="airpolice-asw:FR">Air Command · Atlantique Nord · FR</option><option value="airpolice-hc:FR">Air Command · Golfe de Guinée · FR</option><option value="airpolice-hc:US">Air Command · Golfe de Guinée · US</option><option value="airpolice-c5:US">Air Command · Europe · US</option><option value="airpolice-a4:US">Air Command · Mer Rouge · US</option><option value="airpolice-e5:US">Air Command · Méditerranée · US</option><option value="airpolice-m4:US">Air Command · Malacca · US</option><option value="hc:FR">Convoi · France (reconnaissance et veille)</option><option value="hc:US">Convoi · États-Unis</option><option value="asw:FR">ASM · France (hélicoptères)</option><option value="asw:US">ASM · États-Unis</option><option value="i5:US">Fenêtre étroite · États-Unis (CAP)</option><option value="aircombat:US">Air Superiority · États-Unis (combat aérien)</option><option value="airweather:US">Invisible Forces · États-Unis (météo variable)</option><option value="jointair:US">Joint Air Command · États-Unis</option><option value="jointrelief:FR">Opération Rivage · France</option><option value="jointrelief:US">Opération Rivage · États-Unis</option><option value="jointreliefplus:FR">Rivage · soutien prolongé · France</option><option value="jointreliefplus:US">Rivage · soutien prolongé · États-Unis</option></select></label><label>Graine <select id="fw-air-seed"><option>101</option><option>102</option></select></label><div><button value="cancel">Retour</button><button type="button" id="fw-air-start">Démarrer</button></div></form>';
document.body.append(airEntry,airBrief);airEntry.onclick=()=>airBrief.showModal();
airBrief.addEventListener('click',e=>{if(e.target.id!=='fw-air-start')return;const [preset,country]=airBrief.querySelector('#fw-air-mission').value.split(':'),mission=preset.startsWith('airwing-')?preset.slice(8):preset.startsWith('airpolice-')?preset.slice(10):['aircombat','airweather','jointair'].includes(preset)?'i5':['jointrelief','jointreliefplus'].includes(preset)?'hc':preset,seed=Number(airBrief.querySelector('#fw-air-seed').value);if(!natOpts(mission).includes(country))return;airBrief.close();ensureAudio();const deck=SC[mission].rec.slice(),pf=nvProf(mission),plan=natPlan(mission,country,preset==='airwing-a4'?deck.concat('fighter'):deck,preset.startsWith('airwing-')?__wingFleet(mission):pf?nvFleet(mission).ships:[]);globeStop();newGame(seed,{sc:mission,deck,contested:true,nat:country,natPlan:plan,tmode:'rt',ideal:true,nativeOpeningDeferred:true,fleet:pf?plan.ships.map(q=>({cls:q.cls,cfg:q.cfg,id:q.id||null})):null});setHome(false);startJams();$('over').hidden=true;$('over').innerHTML='';S.running=false;pzClear();if(['aircombat','airweather','jointair'].includes(preset))__acStart();if(['airweather','jointair','jointrelief','jointreliefplus'].includes(preset))__envStart();if(['jointair','jointrelief','jointreliefplus'].includes(preset)){if(!__jointStart(preset==='jointair'?'air':'relief',preset==='jointreliefplus')){web.message='Mission indisponible';return;}}if((preset.startsWith("airpolice-")||preset.startsWith("airwing-"))&&!__baseStart()){web.message="Base ou appareil indisponible";return;}__openingApply(preset);if(preset.startsWith("airwing-")&&!__wingStart()){web.message="Escadrilles indisponibles";return;}S.sel=['jointrelief','jointreliefplus'].includes(preset)?S.units.find(u=>u.id===S.nativeJoint.carrier):S.units.find(u=>__airEligible(u))||S.units[0];applyCam();resize();D();});

phare.onclick=()=>briefing.showModal();
briefing.addEventListener('click',e=>{if(e.target.id!=='fw-start-phare')return;const country=briefing.querySelector('#fw-country').value,seed=Number(briefing.querySelector('#fw-seed').value);briefing.close();ensureAudio();startPhare(country,seed)});
function startPhare(country,seed){
 const mission='hc',deck=SC[mission].rec.slice(),pf=nvProf(mission),plan=natPlan(mission,country,deck,pf?nvFleet(mission).ships:[]);
 globeStop();newGame(seed,{sc:mission,deck,contested:true,nat:country,natPlan:plan,tmode:'rt',ideal:true,nativeOpeningDeferred:true,fleet:pf?plan.ships.map(q=>({cls:q.cls,cfg:q.cfg,id:q.id||null})):null});
 setHome(false);startJams();$('over').hidden=true;$('over').innerHTML='';S.running=false;pzClear();
 const u=S.units.find(q=>q.nativeDamage?.defense===100),rescueShip=S.units.filter(q=>q.nativeDamage&&q!==u).at(-1);
 if(!u||!rescueShip){web.message='Force de secours indisponible';return}
 u.hp=75;Object.assign(u.nativeDamage,{propulsion:40,sensors:70,fire:24,flood:30});__nativeSupportEvent(u,'fire');__nativeSupportEvent(u,'flood');
 const c=startCrisis('sar',null,{nativeRescue:true,x:rescueShip.x+10,y:rescueShip.y});
 c.title='MAYDAY • navire civil en détresse';c.desc='Un navire civil appelle au secours. Rejoignez-le, maîtrisez les avaries et escortez le convoi.';
 S.nativeRescue={ship:u.id,sar:c.id,escortSeconds:0,intercepted:false};__openingApply('rescue');S.sel=u;applyCam();resize();D();
}
function phareStatus(){const m=S.nativeRescue;if(!m)return '';const u=S.units.find(q=>q.id===m.ship),s=u?.nativeDamage,c=S.crises.find(q=>q.id===m.sar),h=S.hc;
 const goals=[['Maîtriser les avaries',s&&s.fire===0&&s.flood===0],['Réparer la propulsion',s&&s.propulsion>=60],['Secourir le MAYDAY',c?.closed&&c.key==='assist'&&c.out>=.5],['Escorte et convoi à bon port',m.escortSeconds>=30&&h?.manifest?.length===h?.ships?.filter(x=>x.st==='arrived').length],['Intercepter une menace (facultatif)',m.intercepted]];
 return '<section><h3>Opération PHARE · objectifs</h3>'+goals.map(([label,ok])=>'<p>'+(ok?'✓ ':'□ ')+E(label)+'</p>').join('')+'</section>';
}
function syncSelection(){
 const multi=[...(Watch.multi||[])].filter(id=>__navEligible(S.units.find(u=>u.id===id)));
 if(multi.length)web.ids=multi.slice(0,12);else if(!web.mode)web.ids=__navEligible(own())?[own().id]:[];
 return web.ids.filter(id=>__navEligible(S.units.find(u=>u.id===id)));
}
function report(r){web.message=r?.ok?'Ordre transmis':r?.reason||r?.why||'Ordre refusé';D();return !!r?.ok}
function visible(){return isActive()&&!blocked()}
function setOpen(value){web.open=!!value;toggle.setAttribute('aria-expanded',String(web.open));panel.hidden=!web.open;if(web.open){pzHold('web221-panel');render(true)}else{pzFree('web221-panel');web.mode='';web.airOrder=null;web.points=[];web.preview=null;rect.hidden=true;pathCanvas.hidden=true;}}
toggle.onclick=()=>setOpen(!web.open);
function button(action,label,disabled=false,title=''){return '<button type="button" data-fw="'+E(action)+'" '+(disabled?'disabled ':'')+'title="'+E(title)+'">'+E(label)+'</button>'}
function opts(orders,selected){return orders.map(o=>'<option value="'+E(o.id)+'" '+(o.id===selected?'selected ':'')+'>'+E(o.label)+(o.ok?'':' — '+E(o.why||'Indisponible'))+'</option>').join('')}
function profile(a){
 if(!a)return '';
 const s=a.sample,L=s?.layer,z=a.depth,f=s?.floor??a.floor,scale=Math.max(100,Math.min(f||0,420),z!=null?z+20:0,L?L.base+20:0),pos=v=>Math.max(0,Math.min(100,v/scale*100));
 return '<h3>Profil acoustique local</h3><div class="fwprofile"><div class="fwdepth" aria-hidden="true">'+(L?'<i class="fwlayer" style="top:'+pos(L.top)+'%;height:'+(pos(L.base)-pos(L.top))+'%"></i>':'')+(z!=null?'<i class="fwsub" style="top:'+pos(z)+'%"></i><i class="fwtarget" style="top:'+pos(a.targetDepth)+'%"></i>':'')+'</div><div><b>'+E(a.role==='search'?'Recherche':a.role==='follow'?'Suivi':'Disponible')+'</b>'+(a.contact?' · '+E(a.contact):'')+'<p>'+(a.remaining!=null?'Relevé en cours : '+a.remaining+' s':s?'Relevé '+s.age+' s · ± '+s.uncertainty+' m (jeu)':'Profil non relevé')+'</p>'+(s?'<p>'+(L?'Couche '+L.top+'–'+L.base+' m':'Aucune couche relevée')+'</p>':'')+(z!=null?'<p>Immersion '+z+' m · consigne '+a.targetDepth+' m</p>':'')+(f!=null?'<p>Fond ≈ '+f+' m</p>':'')+'<small>Unité propre · environnement simulé</small></div></div>'+(a.notice?'<p>'+E(a.notice)+'</p>':'');
}
function airProfile(a){if(!a)return '';const phase={stationed:'Stationné',preparing:'Préparation',transit:'En vol',escort:'Escorte',observe:'Reconnaissance',watch:'Veille',available:'Disponible',patrol:'Patrouille',returning:'Retour',service:'Remise en condition',deploying:'Décollage',recovering:'Récupération'};return '<h3>Air Command</h3>'+(a.role?'<p>'+E(phase[a.phase]||a.phase)+' · autonomie '+a.fuelPercent+' % · réserve retour '+a.reserve+'</p><p>'+ (a.readyIn>0?'Disponibilité : '+a.readyIn+' s':E(a.reason||''))+'</p>':'')+a.embarked.map(r=>'<p>'+E(r.id)+' · '+E(({aboard:'À bord',deploying:'Décollage',deployed:'En vol',returning:'Retour',recovering:'Récupération',lost:'Perdu'})[r.state]||r.state)+' · '+r.readyIn+' s</p>').join('');}
function environmentProfile(){const e=__envPublic();return e?'<section aria-label="Bulletin environnemental"><h3>Bulletin environnemental</h3><p>'+E(e.conditions)+' · Qualité des rapports : '+E(e.quality)+'</p><p>Prévision : '+E(e.forecast)+' · '+e.remaining+' s jeu</p><p>La portée affichée reste nominale. Les rapports peuvent vieillir entre deux actualisations.</p></section>':''}
function jointProfile(){const j=__jointPublic();if(!j)return '';const head='<section aria-label="Coordination interarmées"><h3>'+E(j.mode==='air'?'Joint Air Command':'Opération Rivage')+'</h3><p>Qualité des rapports : '+E(j.quality)+'</p>';if(j.mode==='air')return head+(j.report?'<p>Rapport en cours · '+j.report.remaining+' s</p>':j.lastReport?'<p>Dernier rapport : '+j.lastReport.age+' s · '+j.lastReport.tracks.length+' piste(s) déjà observée(s)</p>':'<p>Aucun rapport croisé transmis.</p>')+'</section>';return head+'<p>Navire de soutien : '+E(j.carrier)+'</p><p>Équipe : '+E(j.team.label)+' · état '+j.team.condition+' %</p><p>Matériel transporté : '+j.team.cargo+' · en réserve : '+j.inventory.cargo+' · kits : '+j.inventory.kits+'</p><p>Site : '+E(j.assessment||'Situation non évaluée')+' · '+(j.secured?'stabilisé':'à stabiliser')+'</p><p>Livraison '+j.delivered+'/'+j.goal+' · groupes évacués '+j.evacuated+'/'+j.goal+'</p>'+(j.advanced?'<p>Navette : '+j.boatFuel+'/2 · carburant en réserve : '+j.inventory.fuel+' · défense : '+j.inventory.defense+' · soin : '+j.inventory.medical+'</p>':'')+(j.job?'<p>'+E(j.job.label)+' · '+j.job.remaining+' s</p>':'')+(j.verdict?'<p role="status">'+E(j.verdict==='success'?'Objectifs de secours atteints':'Mission incomplète')+'</p>':'')+'</section>'}
function airCombatProfile(){const a=__acPublic();if(!a)return '';return '<section><h3>Air Superiority</h3><p>'+E(a.verdict==='success'?'Objectifs atteints':a.verdict==='incomplete'?'Objectifs incomplets':'Fenêtre restante : '+a.remaining+' s')+' · tirs '+a.weaponCount+'</p><p>Zone de veille : '+Math.round(a.sector.x)+' / '+Math.round(a.sector.y)+'</p>'+a.tracks.map(t=>'<p>'+E(t.id)+' · '+E(({unknown:'Inconnu',neutral:'Neutre',hostile:'Hostile confirmé'})[t.state])+' · '+t.freshness+' s'+(t.authorized?' · autorisé':'')+'</p>').join('')+(a.events.length?'<p>'+E(a.events.at(-1).label)+'</p>':'')+'</section>'}
function wingProfile(){const w=__wingPublic();if(!w)return '';const phase={aboard:'À bord',stationed:'Stationné',preparing:'Préparation',transit:'En vol',deployed:'En vol',returning:'Retour',recovering:'Récupération',service:'Maintenance',transfer:'Redéploiement',escort:'Escorte',observe:'Reconnaissance',watch:'Veille',lost:'Perdu'};return '<section aria-label="Gestion des escadrilles"><h3>Escadrilles · équipages et logistique</h3>'+w.sites.map(b=>'<div class="wing-site"><h4>'+E(b.name)+' · '+E(({land:'Base terrestre',carrier:'Porte-avions',helicopter:'Porte-hélicoptères'})[b.kind])+'</h4><p>Carburant '+b.fuel+' · pièces '+b.parts+' · relève '+E(b.reserve.id)+' ('+Math.round(b.reserve.fatigue)+' %) · '+b.aircraft.filter(x=>x.ready).length+'/'+b.aircraft.length+' prêts</p>'+(b.hostUnit?button('wing-select:'+b.hostUnit,'Commander le pont'):'')+b.aircraft.map(a=>'<p><strong>'+E(a.id)+'</strong> · '+E(a.group)+' · '+E(phase[a.phase]||a.phase)+'<br><small>'+E(a.crew)+' · fatigue '+a.fatigue+' % · état '+a.condition+' % · carburant '+a.fuel+(a.service!==null?' · atelier '+E(a.service):'')+'</small></p>'+(a.type!=='helo'&&a.phase!=='lost'?button('wing-select:'+a.id,'Commander '+a.id):'')).join('')+'</div>').join('')+w.shipments.map(x=>'<p>Transfert '+E(x.from)+' → '+E(x.to)+' · '+x.remaining+' s</p>').join('')+'</section>'}
function baseProfile(){const a=__basePublic();if(!a)return '';return '<section><h3>Bases aériennes · Air Command</h3><p>'+E(a.notice)+'</p>'+a.bases.map(b=>'<p><strong>'+E(b.name)+' · '+E(b.host)+'</strong></p>'+b.aircraft.map(u=>'<div class="fwrow"><span>'+E(u.id)+' · '+E(({stationed:'Disponible',preparing:'Préparation',transit:'En vol',escort:'Escorte',observe:'Reconnaissance',watch:'Veille',returning:'Retour',service:'Maintenance'})[u.phase]||u.phase)+' · '+u.fuel+'</span>'+button('base-select:'+u.id,'Sélectionner')+'</div>').join('')).join('')+(a.track?'<p>Contact '+E(a.track.classification==='neutral'?'neutre identifié':a.track.classification==='suspect'?'suspect, hostilité non confirmée':'non identifié')+' · '+E(a.track.state)+'</p>':'<p>Veille en attente de signalement</p>')+'<small>Implantations régionales publiques ; détachement et délais de jeu.</small></section>'}
function render(force=false){
 if(!isActive())return;
 const u=own(),ids=syncSelection(),c=knownSub(),tgt=known(),sp=__spectrumServices(),o=u?__nativeUnitOrders(u).filter(o=>/^(ew:|dc:|asm:|air:|aircombat:|airbase:|wing:|joint:|sonar_ping|z:|cancel_nav)/.test(o.id)):[],selected=panel.querySelector('#fw-order')?.value,service=panel.querySelector('#fw-service')?.value,mode=panel.querySelector('#fw-formation')?.value||'screen';
 const services=sp.flatMap(v=>v.actions.map(a=>({...a,id:v.id+':'+a.id,label:v.name+' · '+a.label})));
 const contact=tgt?__spectrumContactActions(tgt):[];
 const oldContact=panel.querySelector('#fw-contact')?.value,active=document.activeElement,wasInside=panel.contains(active),focusId=active?.id,actionKey=active?.dataset?.fw;
 const d=u?__nativeDamageState(u):null,ew=u?__spectrumPublic(u):null,a=u?__silentPublic(u):null,air=u?__airPublic(u):null,dt=c?__nativeAsw(c):null;
 const ftext=ids.length+' unité(s) · '+web.points.length+' passage(s)';
 const formHtml='<select id="fw-formation" aria-label="Formation"><option value="screen">Écran</option><option value="column">Colonne</option><option value="ring">Périmètre</option><option value="line">Ligne de front</option><option value="echelon">Échelon</option><option value="custom">Personnalisée</option></select><div id="fw-offsets" '+(mode==='custom'?'':'hidden')+'>'+ids.map((id,i)=>'<div class="fwrow"><span>'+E(id)+'</span><input class="fw-forward" type="number" min="-100" max="100" value="'+(i%2?25:-25)+'" aria-label="Avant arrière '+E(id)+'"><input class="fw-lateral" type="number" min="-100" max="100" value="'+(i*15-15)+'" aria-label="Latéral '+E(id)+'"></div>').join('')+'</div>';
 const html='<header><h2>FOGLINE · '+version+'</h2>'+button('close','Fermer')+'</header><p class="fwlabel" role="status">'+E(web.message||'')+'</p>'+phareStatus()+environmentProfile()+jointProfile()+airCombatProfile()+wingProfile()+baseProfile()+'<section><h3>Navigation de flotte</h3><p>'+E(ftext)+'</p><div class="fwrow">'+button('box','Rectangle')+button('route','Planifier route',!ids.length)+button('undo','Retirer passage',!web.points.length)+'</div><p><small>Maj + clic : passage · glisser une unité : trajet · clic droit : menu · glisser droit : orbite 3D.</small></p><div class="fwrow">'+button('commit','Confirmer route',!web.preview?.ok)+button('cancel','Annuler navigation',!ids.length)+'</div>'+formHtml+'<div class="fwrow">'+button('formation','Former escorte',ids.length<2||!S.hc)+'</div></section>'+
 '<section><h3>Unité '+E(u?.id||'—')+'</h3>'+(d?'<p>Coque '+pct(u.hp)+' % · propulsion '+d.propulsion+' % · capteurs '+d.sensors+' %</p><p>Incendie '+pct(d.fire)+' % · voie d’eau '+pct(d.flood)+' % · kits '+d.kits+'</p>':'')+(ew?'<p>EW '+(ew.auto?'AUTO':'MANUEL')+' · réserves '+ew.stock+' · récupération '+ew.remaining+' s</p>':'')+profile(a)+airProfile(air)+(o.length?'<select id="fw-order" aria-label="Ordre unité">'+opts(o,selected)+'</select>'+button('order','Transmettre l’ordre'):'<p>Sélectionnez une unité équipée.</p>')+'</section>'+
 '<section><h3>Spectre / Cyber · liaison '+pct(__spectrumLink()*100)+' %</h3>'+sp.map(v=>'<p>'+E(v.name)+' : '+E(({nominal:'nominal',isolated:'confiné',fallback:'secours',degraded:'dégradé'})[v.status]||v.status)+(v.task?' · '+v.task.remaining+' s':'')+'</p>').join('')+(services.length?'<select id="fw-service" aria-label="Intervention cyber">'+opts(services,service)+'</select>'+button('cyber','Engager cellule cyber'):'')+(S.nativeSpectrum.events.at(-1)?'<p>'+E(S.nativeSpectrum.events.at(-1).label)+'</p>':'')+'</section>'+
 (contact.length?'<section><h3>Contact '+E(tgt.id)+'</h3><select id="fw-contact" aria-label="Effet contact">'+opts(contact,oldContact)+'</select>'+button('contact','Confirmer effet')+'</section>':'')+
 (dt?'<section><h3>Estimation ASM '+E(c.id)+'</h3><p>Localisation '+dt.confidence.toFixed(1)+' % · '+(dt.targetable?'ciblable':'non ciblable')+' · '+E(dt.affiliation)+'</p><p>'+dt.observationCount+' mesures / '+dt.sourceCount+' sources</p><div class="fwbar"><i style="width:'+pct(dt.bands[0]*100)+'%"></i><i style="width:'+pct(dt.bands[1]*100)+'%"></i></div><p>Haut '+pct(dt.bands[0]*100)+' % · bas '+pct(dt.bands[1]*100)+' % · hors région '+pct(dt.outsideMass*100)+' %</p><small>Localisation ≠ autorisation. Aucune profondeur ennemie certaine.</small></section>':'');
 if(!force&&html===panel._html)return;
 if(!force&&wasInside&&active.matches('input,select'))return; // preserve in-progress entry
 const offsets=[...panel.querySelectorAll('#fw-offsets input')].map(e=>e.value);
 const top=panel.scrollTop;panel.innerHTML=html;panel._html=html;panel.scrollTop=top;panel.querySelector('#fw-formation').value=mode;
 if(mode==='custom')panel.querySelectorAll('#fw-offsets input').forEach((el,i)=>{if(offsets[i]!=null)el.value=offsets[i]});
 if(wasInside){const el=focusId?document.getElementById(focusId):[...panel.querySelectorAll('[data-fw]')].find(e=>e.dataset.fw===actionKey);el?.focus({preventScroll:true});}
}
function planPreview(){const ids=syncSelection();web.preview=__navPlan({units:ids,points:web.points},false);web.message=web.preview.ok?'Trajet validé · '+web.points.length+' passage(s)':web.preview.reason;render(true);return web.preview.ok;}
function point(e){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,q=V3D.on?s3dW(x,y):toWorld(x,y);return q?{x:q[0],y:q[1]}:null}
function addPoint(e,append){const p=point(e);if(!p||!__navPoint(p)){web.message='Point hors carte';render(true);return false}if(!append)web.points=[];if(web.points.length>=8){web.message='8 passages maximum';render(true);return false}web.points.push(p);return planPreview()}
function selectGroup(units){web.ids=units.map(u=>u.id).slice(0,12);Watch.multi=new Set(web.ids);if(units.length)Watch.select(units[0]);web.message=web.ids.length+' unités sélectionnées';web.points=[];web.preview=null;render(true)}
panel.addEventListener('change',e=>{if(e.target.id==='fw-formation')panel.querySelector('#fw-offsets').hidden=e.target.value!=='custom'});
panel.addEventListener('click',e=>{
 const b=e.target.closest('[data-fw]');if(!b||blocked())return;e.stopPropagation();const k=b.dataset.fw,u=own(),ids=syncSelection();
 if(k.startsWith('wing-select:')){const v=S.units.find(x=>x.id===k.slice(12));if(v){Watch.select(v);render(true);}return;}
 if(k.startsWith('base-select:')){const v=S.units.find(x=>x.id===k.slice(12)&&x.nativeAirBase);if(v){Watch.select(v);render(true);}return;}
 if(k==='close'){setOpen(false);return}
 if(k==='box'||k==='route'){web.mode=k;web.points=[];web.preview=null;web.message=k==='box'?'Glissez un rectangle sur la carte.':'Cliquez destination ; Maj ajoute un passage.'}
 else if(k==='undo'){web.points.pop();web.preview=null;if(web.points.length)planPreview()}
 else if(k==='commit'){if(report(__navPlan({units:ids,points:web.points},true))){web.mode='';web.points=[];web.preview=null}}
 else if(k==='cancel'){report(__navIntent({action:'nav_cancel',run:__nativeRunId,units:ids}));web.mode='';web.points=[];web.preview=null}
 else if(k==='formation'){const mode=panel.querySelector('#fw-formation').value,offsets=[...panel.querySelectorAll('.fw-forward')].map((x,i)=>({forward:Number(x.value),lateral:Number(panel.querySelectorAll('.fw-lateral')[i].value)}));const q={units:ids,mode,offsets};const p=__navFormation(q,false);if(p.ok&&confirm('Confirmer la formation d’escorte ?'))report(__navFormation(q,true));else if(!p.ok)report(p)}
 else if(k==='order'&&u){const id=panel.querySelector('#fw-order').value,offer=__nativeUnitOrders(u).find(x=>x.id===id);if(!offer?.ok){web.message=offer?.why||'Ordre indisponible'}else if(offer.point&&id.startsWith('air:')){web.mode='air';web.airOrder={unit:u.id,id};web.message='Choisissez le centre de la patrouille sur la carte.'}else if(!offer.confirmation||confirm(offer.label+' ?'))report(__nativeUnitOrder(u,id,{confirm:!!offer.confirmation}))}
 else if(k==='cyber'){const [service,id]=panel.querySelector('#fw-service').value.split(':');report(__spectrumCyber(service,id))}
 else if(k==='contact'&&known()){const id=panel.querySelector('#fw-contact').value;if(confirm('Confirmer cet effet temporaire sur le contact ?'))report(__spectrumContact(known(),id,true))}
 render(true);
});
const eat=e=>{e.preventDefault();e.stopImmediatePropagation()};
let suppressContext=0;
window.addEventListener('pointerdown',e=>{
 if(!isMap(e)||blocked()||e.pointerType!=='mouse'||patrolEdit||buoyEdit||exclEdit)return;
 if(e.button===2&&V3D.on){web.gesture={kind:'orbit',x:e.clientX,y:e.clientY,az:V3D.az,tilt:V3D.tilt};eat(e);return}
 if(e.button===1){web.gesture={kind:'pan',x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,ox:V3D.uox,oy:V3D.uoy};eat(e);return}
 if(e.button!==0)return;
 const r=cv.getBoundingClientRect(),hit=V3D.on?v3dHit(e.clientX-r.left,e.clientY-r.top):Watch.on?WatchView.pick(e.clientX-r.left,e.clientY-r.top):pickAt(e.clientX-r.left,e.clientY-r.top);
 if(web.mode==='air'){web.gesture={kind:'air',x:e.clientX,y:e.clientY};eat(e);return}
 if(web.mode==='route'||(e.shiftKey&&web.points.length)){web.gesture={kind:'point',x:e.clientX,y:e.clientY};eat(e);return}
 if(web.mode==='box'||e.shiftKey&&!hit){web.gesture={kind:'box',x:e.clientX,y:e.clientY};eat(e);return}
 if(__navEligible(hit)&&!e.shiftKey){web.gesture={kind:'ship',x:e.clientX,y:e.clientY,unit:hit};eat(e);}
},true);
window.addEventListener('pointermove',e=>{
 const g=web.gesture;if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.hypot(dx,dy)>6)g.moved=true;
 if(g.kind==='orbit'&&g.moved){v3dGesture();V3D.az=g.az-dx*.006;Watch.tilt=clamp(g.tilt+dy*.004,0,1.26);Watch.orbit=false}
 else if(g.kind==='pan'&&g.moved){if(V3D.on){const p=v3dPan(dx,dy);V3D.uox=g.ox+p[0];V3D.uoy=g.oy+p[1]}else{cam.x=g.cx-dx/cam.z;cam.y=g.cy-dy/cam.z;clampCam()}}
 else if(g.kind==='box'){rect.hidden=false;Object.assign(rect.style,{left:Math.min(g.x,e.clientX)+'px',top:Math.min(g.y,e.clientY)+'px',width:Math.abs(dx)+'px',height:Math.abs(dy)+'px'})}
 else if(g.kind==='ship'&&g.moved){cv.style.cursor='crosshair'}
 eat(e);
},true);
function project(u){const r=cv.getBoundingClientRect(),q=V3D.on?v3dProj(u.x,u.y,0):toScr(u.x,u.y);return q?[q[0]+r.left,q[1]+r.top,q[2]]:null}
window.addEventListener('pointerup',e=>{
 const g=web.gesture;if(!g)return;web.gesture=null;rect.hidden=true;eat(e);if(blocked())return;
 if(g.kind==='orbit'){if(g.moved)suppressContext=performance.now()+400;else ctxShow(e);return}
 if(g.kind==='pan')return;
 if(g.kind==='box'){const a=Math.min(g.x,e.clientX),b=Math.max(g.x,e.clientX),c=Math.min(g.y,e.clientY),d=Math.max(g.y,e.clientY);selectGroup(S.units.filter(u=>__navEligible(u)&&(()=>{const q=project(u);return q&&q[2]!==false&&q[0]>=a&&q[0]<=b&&q[1]>=c&&q[1]<=d})()));web.mode='';setOpen(true);return}
 if(g.kind==='air'){const p=point(e),q=web.airOrder,u=S.units.find(z=>z.id===q?.unit);if(p&&u&&S.sel===u){if(report(__nativeUnitOrder(u,q.id,p))){web.mode='';web.airOrder=null}}else web.message='Point ou appareil indisponible';render(true);return}
 if(g.kind==='point'){addPoint(e,e.shiftKey);return}
 if(g.kind==='ship'){if(!g.moved){Watch.on?Watch.select(g.unit):S.sel=g.unit;D();return}
 if(!Watch.multi.has(g.unit.id))selectGroup([g.unit]);else Watch.select(g.unit);
 setOpen(true);web.mode='route';addPoint(e,false);return}
},true);
window.addEventListener('pointercancel',()=>{web.gesture=null;rect.hidden=true},true);
window.addEventListener('contextmenu',e=>{if(isMap(e)&&(performance.now()<suppressContext||V3D.on)){eat(e)}},true);
window.addEventListener('keydown',e=>{if(blocked()||e.target.matches('input,select,textarea'))return;
 if(e.code==='Escape'&&web.open){eat(e);setOpen(false)}
 else if(e.code==='Enter'&&web.open&&web.preview?.ok){eat(e);panel.querySelector('[data-fw=commit]')?.click()}
 else if(e.code==='Backspace'&&web.open&&web.points.length){eat(e);panel.querySelector('[data-fw=undo]')?.click()}
 else if(e.ctrlKey&&/^Digit[1-9]$/.test(e.code)){eat(e);const ids=syncSelection();if(ids.length){S.watchGroups??={};S.watchGroups[e.key]={name:'Groupe '+e.key,ids};web.message='Groupe '+e.key+' mémorisé';render(true)}}
 else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^Digit[1-9]$/.test(e.code)&&S.watchGroups?.[e.key]){eat(e);selectGroup(S.units.filter(u=>S.watchGroups[e.key].ids.includes(u.id)&&__navEligible(u)));setOpen(true)}
},true);
const acOverlay=document.createElement('canvas');acOverlay.id='fw-ac-overlay';acOverlay.hidden=true;document.body.append(acOverlay);
function drawAirCombat(){const a=isActive()?__acPublic():null,bases=isActive()?__basePublic():null;acOverlay.hidden=!a&&!bases;if(!a&&!bases)return;const w=innerWidth,h=innerHeight;if(acOverlay.width!==w||acOverlay.height!==h){acOverlay.width=w;acOverlay.height=h}const g=acOverlay.getContext('2d');g.clearRect(0,0,w,h);g.font='14px system-ui';g.lineWidth=2;if(bases){for(const b of bases.bases){const q=project(b.point);if(!q||q[2]===false)continue;g.strokeStyle='#89eaca';g.strokeRect(q[0]-10,q[1]-10,20,20);g.fillStyle='#89eaca';g.fillText(b.name,q[0]+14,q[1]-9);}const t=bases.track;if(t?.state==='reported'){const q=project(t.point);if(q&&q[2]!==false){g.strokeStyle=t.identified?'#70d9dc':'#c3c4c6';g.strokeRect(q[0]-12,q[1]-12,24,24);g.fillStyle=g.strokeStyle;g.fillText(t.id,q[0]+16,q[1]);}}}if(!a)return;const zone=project(a.sector);if(zone&&zone[2]!==false){g.strokeStyle='#92e7d3';g.setLineDash([4,4]);g.strokeRect(zone[0]-18,zone[1]-18,36,36);g.setLineDash([]);g.fillStyle='#92e7d3';g.fillText('ZONE AIR',zone[0]+22,zone[1]);}for(const t of a.tracks){const p=project(t);if(!p||p[2]===false)continue;g.strokeStyle=t.state==='hostile'?'#ff7373':t.state==='neutral'?'#8ae2df':'#a9b5c3';g.fillStyle=g.strokeStyle;g.beginPath();g.moveTo(p[0],p[1]-9);g.lineTo(p[0]+9,p[1]);g.lineTo(p[0],p[1]+9);g.lineTo(p[0]-9,p[1]);g.closePath();g.stroke();g.fillText(t.id+' · '+({unknown:'?',neutral:'N',hostile:'H'}[t.state]),p[0]+12,p[1]);}for(const p of a.projectiles){const q=project(p);if(!q||q[2]===false)continue;g.fillStyle=p.side==='own'?'#c9ffff':'#ffd09b';g.beginPath();g.arc(q[0],q[1],3,0,Math.PI*2);g.fill();}}
const jointOverlay=document.createElement('canvas');jointOverlay.id='fw-joint-overlay';jointOverlay.hidden=true;document.body.append(jointOverlay);
function drawJoint(){const j=isActive()?__jointPublic():null;jointOverlay.hidden=j?.mode!=='relief';if(jointOverlay.hidden)return;const w=innerWidth,h=innerHeight;if(jointOverlay.width!==w||jointOverlay.height!==h){jointOverlay.width=w;jointOverlay.height=h}const g=jointOverlay.getContext('2d');g.clearRect(0,0,w,h);g.font='16px system-ui';g.lineWidth=2;for(const [p,label,col] of [[j.coast.sea,'TRANSFERT','#8be7d4'],[j.coast.shore,'RIVE','#9bbce7'],[j.coast.site,'SECOURS','#f3c384'],[j.team.point,'ÉQUIPE','#f0f8ff']]){if(label==='ÉQUIPE'&&j.team.phase==='embarked')continue;const q=project(p);if(!q||q[2]===false)continue;g.strokeStyle=col;g.fillStyle=col;g.strokeRect(q[0]-7,q[1]-7,14,14);g.fillText(label,q[0]+12,q[1]-6);}}
function drawPaths(){
 if(!web.open||!web.preview?.ok){pathCanvas.hidden=true;return}
 pathCanvas.hidden=false;const w=innerWidth,h=innerHeight;if(pathCanvas.width!==w||pathCanvas.height!==h){pathCanvas.width=w;pathCanvas.height=h}
 const g=pathCanvas.getContext('2d');g.clearRect(0,0,w,h);g.strokeStyle='#92e7d3';g.fillStyle='#92e7d3';g.lineWidth=2;g.setLineDash([6,5]);
 for(const p of web.preview.plans){const u=S.units.find(u=>u.id===p.unit);if(!u)continue;const q=project(u);if(!q)continue;g.beginPath();g.moveTo(q[0],q[1]);for(const l of p.legs)for(const t of l.path){const v=project(t);if(v)g.lineTo(v[0],v[1])}g.stroke();}
}
setInterval(()=>{const show=visible();phare.hidden=!HOME||!!document.getElementById('wt-title');airEntry.hidden=phare.hidden;toggle.hidden=!show;if(!show&&web.open){setOpen(false)}if(show&&web.open)render();drawPaths();drawAirCombat();drawJoint();},250);
// Public readout for automated UI checks, not a second simulation.
window.FOGLINE_WEB={version,state:()=>({active:isActive(),mission:S?.nativeJoint?.mode==='relief'?(S.nativeJoint.advanced?'jointreliefplus':'jointrelief'):S?.nativeJoint?.mode==='air'?'jointair':S?.sc?.id,country:S?.nat,time:S?.t,paused:!!pzHeld()||!S?.running,selection:own()?.id||null,group:syncSelection().slice(),points:web.points.length,preview:web.preview?.ok??false,acoustic:own()?__silentPublic(own()):null,air:own()?__airPublic(own()):null,airCombat:__acPublic(),airBases:__basePublic(),airWing:__wingPublic(),environment:__envPublic(),joint:__jointPublic(),services:isActive()?__spectrumServices():[],errors:FE.errors.length})};
})();
