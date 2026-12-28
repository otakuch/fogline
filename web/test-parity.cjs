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
ck(state().active===false&&run("FOGLINE_WEB.version==='0.23.0'"),'browser bootstrap initialized; version');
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
