"use strict";
// Verify the exact generated browser script and hooks with the original no-display harness.
// Browser rendering and real input must be tested separately.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),bridge=path.join(root,'native','bridge');
const loader={window:{}};vm.createContext(loader);vm.runInContext(fs.readFileSync(path.join(__dirname,'parity-patches.js'),'utf8'),loader);
const P=loader.window.FoglineParity;
const H=fs.readFileSync(path.join(bridge,'headless-harness.cjs'),'utf8');
const anchor="vm.runInContext(require('./native-silent-waters.cjs').patch(require('./native-spectrum.cjs').patch(require('./native-navigation.cjs').patch(require('./native-damage.cjs').patch(parts[3])))),context";
assert(H.includes(anchor));
const patched=H.replace(anchor,"vm.runInContext(parity.patch(parts[3])+'\\n'+parity.install+'\\n'+ui,context");
const mod={exports:{}};
Function('require','__dirname','module','parity','ui',patched)(require,bridge,mod,P,fs.readFileSync(path.join(__dirname,'parity-ui.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'immersion.js'),'utf8'));
const run=mod.exports.run;
let n=0;function ck(b,m){assert(b,m);console.log('PASS',m);n++}
const state=()=>JSON.parse(run('JSON.stringify(FOGLINE_WEB.state())'));
function start(mission,country,seed,deferred=false){run(`(()=>{const mission=${JSON.stringify(mission)},country=${JSON.stringify(country)},seed=${seed};LANG='fr';const deck=SC[mission].rec.slice(),pf=nvProf(mission),plan=natPlan(mission,country,deck,pf?nvFleet(mission).ships:[]);newGame(seed,{sc:mission,deck,contested:true,nat:country,natPlan:plan,tmode:'rt',ideal:true,nativeOpeningDeferred:${deferred},fleet:pf?plan.ships.map(q=>({cls:q.cls,cfg:q.cfg,id:q.id||null})):null});setHome(false);window.__noCW=true;$('over').hidden=true;pzClear();S.running=false;S.sel=S.units.find(u=>UT[u.type].sub)||S.units.find(u=>__navEligible(u));startJams()})()`);}
function advance(sec){run(`for(let i=0;i<${sec}*60&&!S.over;i++)step(STEP)`)}
ck(state().active===false&&run("FOGLINE_WEB.version==='0.31.0-candidate'"),'browser bootstrap initialized; version');
ck(run("FOGLINE_VISUAL.state().version==='0.27.0'&&!FOGLINE_VISUAL.state().semi3D&&!FOGLINE_VISUAL.state().slow"),'visual extension initialized; safe default');
start('hc','FR',101);
ck(run('S.nativeOpening.moving>0&&S.hc.state==="underway"'),'web convoy and own units already underway');
const opening=run('JSON.stringify(S.units.map(u=>({id:u.id,x:u.x,y:u.y,path:u.path,sp:u.sp,hd:u.hd})))');
ck(run('saveGame(false)&&!loadGame()'),'web underway start saved and loaded');
ck(run('JSON.stringify(S.units.map(u=>({id:u.id,x:u.x,y:u.y,path:u.path,sp:u.sp,hd:u.hd})))')===opening,'web opening position, route and speed restored exactly');
run('window.__noCW=true;$("over").hidden=true;pzClear()');
advance(1);ck(run('JSON.stringify(S.units.map(u=>({id:u.id,x:u.x,y:u.y,path:u.path,sp:u.sp,hd:u.hd})))')!==opening,'web actual movement on resume');

for(const country of ['FR','US']){
 start('asw',country,101);ck(state().active&&state().country===country,country+' browser actual mission');
 ck(state().acoustic&&state().acoustic.sample===null,country+' no initial invented profile');
 ck(run('__nativeUnitOrder(S.sel,"asm:profile",{}).ok'),country+' actual acoustic order');
 ck(!run('__nativeUnitOrder(S.sel,"asm:profile",{}).ok'),country+' concurrent survey refused');
 advance(16);ck(state().acoustic.sample!=null,country+' browser step runs Silent Waters tick');
 ck(run('!__silentDepthSafe(S.sel,S.sel,{x:-100,y:-100})'),country+' route depth gate');
 ck(run('unitCmds(S.sel,S.sel).some(o=>o.id==="asm:profile")'),country+' context menu gains ASM orders');
 ck(run('S.units.filter(u=>u.type==="recon").every(u=>!__silentCommands(u).some(o=>o.id==="asm:profile"))'),country+' aircraft no survey command');
 start('hc',country,101);ck(run('!!S.sel.nativeDamage&&!!__spectrumPublic(S.sel)'),country+' damage and EW initialized');
 ck(run('__nativeUnitOrder(S.sel,"ew:auto",{}).ok&&S.sel.nativeEW.auto'),country+' EW enabled');
 ck(run('(()=>{let u=S.sel;u.hp=80;u.nativeDamage.fire=20;return __nativeUnitOrder(u,"dc:fire",{}).ok})()'),country+' damage control command');
 advance(4);ck(run('S.sel.nativeDamage.fire===0'),country+' damage control tick');
 ck(run('(()=>{let u=S.sel;for(let i=35;i<170;i+=15){const points=[{x:u.x+i,y:u.y},{x:u.x+i,y:u.y+15}];const p=__navPlan({units:[u.id],points},false);if(p.ok){return __navPlan({units:[u.id],points},true).ok&&u.nativeRoutePlan.points.length===2}}return false})()'),country+' actual validated multiple waypoints');
 ck(run('(()=>{let ids=S.units.filter(__navEligible).slice(0,2).map(u=>u.id);return __navFormation({units:ids,mode:"column"},false).ok&&__navFormation({units:ids,mode:"column"},true).ok})()'),country+' actual escort formation');
 start('c4',country,102);ck(state().services.some(x=>x.status!=='nominal'),country+' public degraded service');
 let s=state().services.find(x=>x.status!=='nominal');ck(run(`__spectrumCyber(${JSON.stringify(s.id)},"investigate").ok`),country+' actual cyber investigation');
 advance(21);ck(state().services.find(x=>x.id===s.id).checked,country+' web clock updates cyber');
 ck(run('!S.units.some(u=>u.nativeAcousticSample)'),country+' no previous session acoustic sample');
}
console.log('RESULT '+n+'/'+n);
for(const country of ['FR','US']){
 start('hc',country,101);run('S.sel=S.units.find(u=>u.type==="recon")');
 ck(state().air.phase==='available',country+' web Air Command DTO');
 ck(run('!__nativeUnitOrder(S.sel,"air:patrol",{x:-1,y:0}).ok'),country+' web invalid patrol refused');
 ck(run('(()=>{const u=S.sel;for(const dx of [72,-72,100,-100]){const pt={x:u.x+dx,y:u.y};if(__airPlan(u,pt).ok)return __nativeUnitOrder(u,"air:patrol",pt).ok}return false})()'),country+' web actual patrol');
 const fuel=state().air.fuel;advance(12);ck(state().air.fuel<fuel&&state().air.phase==='patrol',country+' web step burns fuel');
 ck(run('!__nativeUnitOrder(S.sel,"move",{x:100,y:100}).ok'),country+' web conflicting order refused');
 // Actual browser serialization, using its localStorage implementation in the VM harness.
 const id=state().selection,events=run('__airState().events.length');
 ck(run('saveGame(false)'),country+' web save in flight');
 ck(run('!loadGame()'),country+' web load in flight');run(`S.sel=S.units.find(u=>u.id===${JSON.stringify(id)});window.__noCW=true;$("over").hidden=true;pzClear()`);
 ck(state().air.phase==='patrol'&&run('__airState().events.length')===events,country+' web reload preserves sortie and events');
 ck(run('__nativeUnitOrder(S.sel,"air:return",{}).ok'),country+' web return');advance(1);ck(state().air.phase==='returning',country+' web return advances');
 start('asw',country,101);ck(run('__airState().events.length===0'),country+' web session reset');
}
console.log('EXTENDED AIR RESULT '+n+'/'+n);
// Actual generated web combat resolver, with explicit public commands and persistence.
start('i5','US',101,true);run('__acStart();__openingApply("aircombat");S.sel=S.units.find(u=>u.type==="fighter")');
ck(state().airCombat.tracks.length===0,'web combat no unseen tracks');
ck(run('__nativeUnitOrder(S.sel,"air:patrol",__acPublic().sector).ok'),'web CAP begins');
function waitAir(f,t=90){for(let i=0;i<t;i++){if(f())return true;advance(1)}return f()}
ck(waitAir(()=>state().airCombat.tracks.length===2),'web observes contacts');
ck(state().airCombat.tracks.every(t=>t.state==='unknown'),'web unknown classification');
for(const t of state().airCombat.tracks){let id='aircombat:identify:'+t.id;ck(waitAir(()=>run(`__nativeUnitOrders(S.sel).some(o=>o.id===${JSON.stringify(id)}&&o.ok)`)),'web identification available');ck(run(`__nativeUnitOrder(S.sel,${JSON.stringify(id)},{}).ok`),'web identification received');ck(waitAir(()=>{const q=state().airCombat.tracks.find(x=>x.id===t.id);if(q&&q.state!=='unknown')return true;run(`__nativeUnitOrder(S.sel,${JSON.stringify(id)},{})`);return false}),'web identification result');}
const h=state().airCombat.tracks.find(t=>t.state==='hostile'),c=state().airCombat.tracks.find(t=>t.state==='neutral');
ck(run(`!__nativeUnitOrder(S.sel,"aircombat:authorize:${c.id}",{confirm:true}).ok`),'web neutral refused');
ck(run(`!__nativeUnitOrder(S.sel,"aircombat:authorize:${h.id}",{}).ok`),'web confirms separately');
ck(run(`__nativeUnitOrder(S.sel,"aircombat:authorize:${h.id}",{confirm:true}).ok`),'web authorized');
ck(waitAir(()=>run(`__nativeUnitOrders(S.sel).some(o=>o.id==="aircombat:fire:${h.id}"&&o.ok)`)),'web fire offered');
ck(run(`__nativeUnitOrder(S.sel,"aircombat:fire:${h.id}",{confirm:true}).ok`),'web release real projectile');
const stock=run('S.sel.def'),pid=state().airCombat.projectiles[0].pid,sel=state().selection;
ck(run('saveGame(false)&&!loadGame()'),'web combat save/reload');run(`S.sel=S.units.find(u=>u.id===${JSON.stringify(sel)});window.__noCW=true;$("over").hidden=true;pzClear()`);
ck(state().airCombat.projectiles.some(p=>p.pid===pid)&&run('S.sel.def')===stock,'projectile and consumed resource preserved');
ck(waitAir(()=>!state().airCombat.projectiles.some(p=>p.pid===pid),20),'web projectile resolves once');
ck(state().airCombat.events.some(x=>x.kind==='hit'||x.kind==='miss'),'web public combat outcome');
console.log('AIR COMBAT RESULT '+n+'/'+n);
// Weather preset: exact generated engine with real browser serialization in VM.
start('i5','US',101,true);run('__acStart();__envStart();__openingApply("airweather");S.sel=S.units.find(u=>u.type==="fighter")');
ck(state().environment!==null&&state().airCombat.tracks.length===0,'weather web public initial bulletin');
ck(run('__nativeUnitOrder(S.sel,"air:patrol",__acPublic().sector).ok'),'weather web patrol');
advance(43);ck(state().environment.events.length===1,'weather web phase change');
const w=state().environment, aWeather=state().airCombat;
ck(run('saveGame(false)&&!loadGame()'),'weather web save/reload');
run('window.__noCW=true;$("over").hidden=true;pzClear()');
ck(JSON.stringify(state().environment)===JSON.stringify(w),'weather web retains bulletin and countdown');
ck(JSON.stringify(state().airCombat.tracks)===JSON.stringify(aWeather.tracks),'weather web reload retains public reports');
advance(36);ck(state().environment.events.length===2,'weather web next phase once');
start('hc','FR',101);ck(state().environment===null,'weather web reset preserves baseline');
console.log('WEATHER RESULT '+n+'/'+n);
// Integrated coastal operation in the actual generated browser resolver.
start('hc','FR',101,true);ck(run('__envStart();__jointStart("relief")&&__openingApply("jointrelief")'),'web joint relief starts');
run('S.sel=S.units.find(u=>u.id===S.nativeJoint.carrier)');
const jointOrder=(k,d={})=>run(`__nativeUnitOrder(S.sel,${JSON.stringify(k)},${JSON.stringify(d)}).ok`);
const jointOK=k=>run(`__nativeUnitOrders(S.sel).some(o=>o.id===${JSON.stringify(k)}&&o.ok)`);
function waitJoint(fn,limit=120){for(let i=0;i<limit;i++){if(fn())return true;advance(1)}return !!fn()}
ck(!jointOrder('joint:land',{confirm:true}),'web no remote landing');
ck(run('__nativeUnitOrder(S.sel,"move",__jointPublic().coast.sea).ok'),'web actual ship movement');
ck(waitJoint(()=>jointOK('joint:load'),90),'web transport point reached');
ck(jointOrder('joint:load')&&waitJoint(()=>!state().joint.job,10),'web material loaded');
ck(jointOrder('joint:land',{confirm:true}),'web landing accepted');
advance(2);const saved=state().joint,teamCarrier=state().joint.carrier;
ck(saved.team.phase==='landing'&&saved.job!==null,'web active transfer snapshot');
ck(run('saveGame(false)&&!loadGame()'),'web active transfer saved and reloaded');
run(`S.sel=S.units.find(u=>u.id===${JSON.stringify(teamCarrier)});window.__noCW=true;$("over").hidden=true;pzClear()`);
ck(JSON.stringify(state().joint)===JSON.stringify(saved),'web exact transfer and inventory restored');
ck(waitJoint(()=>!state().joint.job,30),'web landing completes once');
for(const k of ['walk','survey','secure','deliver','evac','return','board']){
 ck(jointOrder('joint:'+k,{confirm:true})&&waitJoint(()=>!state().joint.job,35),'web '+k+' completes');
}
ck(state().joint.verdict==='success'&&state().joint.evacuated===1,'web complete relief outcome');
ck(state().joint.inventory.cargo+state().joint.team.cargo+state().joint.delivered===2,'web supply conservation');
start('i5','US',101,true);run('__envStart();__acStart();__jointStart("air");__openingApply("jointair")');
ck(state().joint.mode==='air'&&state().airCombat.tracks.length===0,'web joint air preset');
ck(run('(()=>{const z=__acPublic().sector,a=S.units.find(u=>u.type==="awacs"),f=S.units.find(u=>u.type==="fighter");S.sel=a;return __nativeUnitOrder(a,"air:patrol",z).ok&&__nativeUnitOrder(f,"air:patrol",z).ok})()'),'web two sorties');
ck(waitJoint(()=>jointOK('joint:report'),90),'web independent sources detected');
ck(jointOrder('joint:report')&&waitJoint(()=>state().joint.lastReport!==null,25),'web coordinated report');
ck(state().airCombat.tracks.every(t=>t.state==='unknown'),'web report reveals no affiliation');
start('hc','US',101);ck(state().joint===null,'web reset joint module');
console.log('JOINT RESULT '+n+'/'+n);
// Advanced relief: finite fuel and resource reservation survive browser saves.
start('hc','FR',101,true);ck(run('__envStart();__jointStart("relief",true)&&__openingApply("jointreliefplus")'),'web advanced mission starts');
run('S.sel=S.units.find(u=>u.id===S.nativeJoint.carrier)');
ck(state().joint.goal===2&&state().joint.boatFuel===2,'web advanced initial goals');
ck(run('__nativeUnitOrder(S.sel,"move",__jointPublic().coast.sea).ok'),'web advanced moves actual ship');
ck(waitJoint(()=>jointOK('joint:load'),90),'web advanced reaches transfer');
ck(jointOrder('joint:load')&&jointOrder('joint:cancel')&&state().joint.inventory.cargo===2,'web cancellation conserved');
for(const k of ['load','land','walk','survey','secure','deliver','evac','return','board'])ck(jointOrder('joint:'+k,{confirm:true})&&waitJoint(()=>!state().joint.job,40),'web advanced '+k);
ck(state().joint.evacuated===1&&state().joint.boatFuel===0&&state().joint.verdict===null,'web advanced first trip not sufficient');
ck(!jointOrder('joint:land',{confirm:true}),'web advanced fuel gate');
ck(jointOrder('joint:refuel'),'web advanced refuel begins');
advance(2);const advancedSaved=state().joint,advancedCarrier=state().joint.carrier;
ck(run('saveGame(false)&&!loadGame()'),'web refuel save/reload');
run(`S.sel=S.units.find(u=>u.id===${JSON.stringify(advancedCarrier)});window.__noCW=true;$("over").hidden=true;pzClear()`);
ck(JSON.stringify(state().joint)===JSON.stringify(advancedSaved),'web advanced inventory and active job restored');
ck(waitJoint(()=>!state().joint.job,20)&&state().joint.boatFuel===2&&state().joint.inventory.fuel===0,'web finite refuel completes once');
for(const k of ['load','land','walk','deliver','evac','return','board'])ck(jointOrder('joint:'+k,{confirm:true})&&waitJoint(()=>!state().joint.job,40),'web second trip '+k);
ck(state().joint.verdict==='success'&&state().joint.evacuated===2,'web advanced two-trip outcome');
console.log('SUSTAIN RESULT '+n+'/'+n);

start('i5','US',101,true);run('__baseStart();__openingApply("airpolice-i5");S.sel=S.units.find(u=>u.type==="fighter")');
ck(state().airBases.bases.length===2,'web two geographic bases');ck(run('S.sel.nativeAirBase.phase==="stationed"&&!usable(S.sel)'),'web stationed aircraft');
ck(run('!__nativeUnitOrder(S.sel,"airbase:escort",{}).ok'),'web rejects no contact');
advance(4);ck(state().airBases.track.classification==='unknown','web public report');
ck(run('__nativeUnitOrder(S.sel,"airbase:escort",{}).ok'),'web same bridge accepts escort');
advance(6);ck(['transit','escort'].includes(state().air.phase),'web actual clock progresses sortie');
ck(run('saveGame(false)&&!loadGame()'),'web saves airborne sortie');
ck(state().airBases.bases[0].aircraft.some(a=>a.mission==='escort'),'web saved assignment restored');
run('window.__noCW=true;$("over").hidden=true;pzClear()');
advance(40);ck(state().airBases.completed&&state().air.phase==='stationed','web restored sortie completes and services');
start('hc','FR',101);ck(state().airBases===null,'web no cross-session contamination');
console.log('RESULT V0280 TOTAL '+n+'/'+n);

function startWing(m,c){run(`(()=>{const mission=${JSON.stringify(m)},country=${JSON.stringify(c)},seed=101;LANG='fr';const deck=SC[mission].rec.slice(),pf=nvProf(mission),plan=natPlan(mission,country,mission==='a4'?deck.concat('fighter'):deck,__wingFleet(mission));newGame(seed,{sc:mission,deck,contested:true,nat:country,natPlan:plan,tmode:'rt',ideal:true,nativeOpeningDeferred:true,fleet:pf?plan.ships.map(q=>({cls:q.cls,cfg:q.cfg,id:q.id||null})):null});setHome(false);window.__noCW=true;$('over').hidden=true;pzClear();S.running=false;__baseStart();__openingApply('airwing-'+mission);__wingStart();S.sel=S.units.find(u=>u.caps?.includes('aviation_hub'))||S.units.find(u=>u.nativeAirBase);})()`);}
startWing('i5','US');ck(state().airWing.sites.length===2,'web squadron and reserve');
ck(run('__nativeUnitOrder(S.sel,"wing:supply:LOS",{}).ok'),'web logistics dispatch');
advance(5);ck(state().airWing.shipments.length===1,'web transit not instant');
ck(run('saveGame(false)&&!loadGame()'),'web saves logistic transit');run('window.__noCW=true;$("over").hidden=true;pzClear()');
advance(20);ck(state().airWing.sites[1].fuel===290&&state().airWing.shipments.length===0,'web saves and resolves stock once');
for(const [m,c] of [['a4','US'],['e6','FR']]){startWing(m,c);let b=state().airWing.sites.find(x=>x.hostUnit),h=b.aircraft.find(x=>x.type==='helo');ck(!!b&&b.aircraft.length>=2,'web actual host '+m);ck(run(`__nativeUnitOrder(S.sel,"wing:launch:${h.id}",{}).ok`),'web helo launch '+m);advance(7);ck(run('saveGame(false)&&!loadGame()'),'web saves sortie '+m);run(`window.__noCW=true;$("over").hidden=true;pzClear();S.sel=S.units.find(u=>u.id===${JSON.stringify(b.hostUnit)})`);ck(run(`__nativeUnitOrder(S.sel,"wing:recall:${h.id}",{}).ok`),'web recall '+m);advance(75);let a=state().airWing.sites.find(x=>x.id===b.id).aircraft.find(x=>x.id===h.id);ck(a.ready&&a.sorties===1,'web same recovered record '+m);}
start('hc','FR',101);ck(state().airWing===null,'web no contamination');
console.log('RESULT V0290 TOTAL '+n+'/'+n);

startWing('a4','FR');ck(run('__hybridStart()'),'hybrid preset starts with carrier');
ck(state().hybrid.communications===100&&state().airWing.sites.some(b=>b.kind==='carrier'),'hybrid common data');
ck(run('__hybridOrder("prepare").ok&&!__hybridOrder("prepare").ok'),'web team exclusivity');
advance(9);ck(state().hybrid.logistics===70&&state().hybrid.incident.classification==='Origine indéterminée','web seeded incident');
ck(run('__hybridOrder("investigate").ok'),'web investigate');
advance(3);const savedHybrid=state().hybrid;
ck(run('saveGame(false)&&!loadGame()'),'web saves ongoing hybrid intervention');
ck(JSON.stringify(state().hybrid)===JSON.stringify(savedHybrid),'web restores incident and intervention');
run('window.__noCW=true;$("over").hidden=true;pzClear()');
advance(6);ck(state().hybrid.incident.technical&&!state().hybrid.incident.corroborated,'web source gate');
ck(run('__hybridOrder("corroborate").ok'),'web second source');
advance(8);ck(state().hybrid.incident.classification==='Panne technique','web seed stable after save');
ck(run('__hybridOrder("fallback").ok'),'web fallback');
advance(6);ck(state().hybrid.logistics===85,'web partial continuity');
ck(run('__hybridOrder("isolate").ok'),'web confinement');
advance(6);ck(run('__hybridOrder("restore").ok'),'web restore');
advance(11);ck(state().hybrid.completed===1&&state().hybrid.logistics===100,'web resolved without repeat');
advance(17);ck(state().hybrid.communications===50&&state().hybrid.incident.service==='communications','web subsequent independent incident');
start('hc','FR',102);ck(state().hybrid===null,'web normal scenario unaffected');
console.log('RESULT V0300 TOTAL '+n+'/'+n);

startWing('a4','FR');ck(run('__hybridStart()&&__cognitiveStart()'),'web cognitive starts on joint base');
advance(5);ck(state().mission==='cognitive'&&state().cognitive.report.status==='Non confirmé','web report public');
ck(!JSON.stringify(state().cognitive).includes('"cause"'),'web DTO hides cause');
ck(run('!__cognitiveOrder("publish").ok&&!__cognitiveOrder("cross").ok'),'web proof gate');
ck(run('__cognitiveOrder("review").ok&&!__hybridOrder("prepare").ok'),'web shared team');
advance(3);const saveCog=state().cognitive;
ck(run('saveGame(false)&&!loadGame()'),'web saves ongoing cognitive job');
ck(JSON.stringify(state().cognitive)===JSON.stringify(saveCog),'web save restores report and task');
run('window.__noCW=true;$("over").hidden=true;pzClear()');
advance(6);ck(state().cognitive.report.confidence===55&&!run('__cognitiveOrder("review").ok'),'web review not farmable');
ck(run('__cognitiveOrder("cross").ok'),'web independent source');
advance(13);ck(state().cognitive.report.confidence===90&&state().cognitive.report.status==='Fait partiel confirmé','web seed stable');
ck(run('__cognitiveOrder("publish").ok'),'web verified communication accepted');
advance(9);ck(state().cognitive.verified===1&&!run('__cognitiveOrder("publish").ok'),'web report closed, no repeat');
start('hc','FR',102);ck(state().cognitive===null&&state().hybrid===null,'web existing mission isolated');
for(const [m,c] of [['i5','US'],['asw','FR'],['hc','US'],['a4','US'],['e5','US'],['c4','US'],['m4','US']]){
 start(m,c,101);
 ck(run('S.units.every(u=>!__openingExcluded(u)&&(!u.path.length||__openingPathSafe(u,u,u.path)))'),'web starts and paths safe '+m);
 ck(run('(()=>{const u=mkUnit("QA-ALLY","ally",...TH.ally,null);return !__openingExcluded(u)&&seaAt(u.x,u.y)&&seaPt(u.x,u.y)})()'),'web ally start safe '+m);
}
console.log('RESULT V0310 TOTAL '+n+'/'+n);
