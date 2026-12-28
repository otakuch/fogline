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
Function('require','__dirname','module','parity','ui',patched)(require,bridge,mod,P,fs.readFileSync(path.join(__dirname,'parity-ui.js'),'utf8'));
const run=mod.exports.run;
let n=0;function ck(b,m){assert(b,m);console.log('PASS',m);n++}
const state=()=>JSON.parse(run('JSON.stringify(FOGLINE_WEB.state())'));
function start(mission,country,seed){run(`(()=>{const mission=${JSON.stringify(mission)},country=${JSON.stringify(country)},seed=${seed};LANG='fr';const deck=SC[mission].rec.slice(),pf=nvProf(mission),plan=natPlan(mission,country,deck,pf?nvFleet(mission).ships:[]);newGame(seed,{sc:mission,deck,contested:true,nat:country,natPlan:plan,tmode:'rt',ideal:true,fleet:pf?plan.ships.map(q=>({cls:q.cls,cfg:q.cfg,id:q.id||null})):null});setHome(false);window.__noCW=true;$('over').hidden=true;pzClear();S.running=false;S.sel=S.units.find(u=>UT[u.type].sub)||S.units.find(u=>__navEligible(u));startJams()})()`);}
function advance(sec){run(`for(let i=0;i<${sec}*60&&!S.over;i++)step(STEP)`)}
ck(state().active===false&&run("FOGLINE_WEB.version==='0.23.2'"),'browser bootstrap initialized; version');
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
start('i5','US',101);run('__acStart();S.sel=S.units.find(u=>u.type==="fighter")');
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
start('i5','US',101);run('__acStart();__envStart();S.sel=S.units.find(u=>u.type==="fighter")');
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
