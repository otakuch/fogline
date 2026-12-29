"use strict";
// Native-only hooks, guarded by exact anchors. Alpha 2 distribution remains byte-identical.
exports.patch = source => {
 const once=(a,b)=>{if(source.split(a).length!==2)throw Error("Native damage anchor changed: "+a);source=source.replace(a,b)};
 once("(!u.task&&!u.path.length&&u.fuel<T.fuel*(S.m.lowDepot?.6:1)-1)", "(!S.nativeWing?.aircraft?.[u.id]&&!u.task&&!u.path.length&&u.fuel<T.fuel*(S.m.lowDepot?.6:1)-1)");
 once("u.fuel=T.fuel*(S.m.lowDepot?.6:1);if(T.buoys)depotFill(u);if(T.torp)u.torp=T.torp;if(T.ssm)u.ssm=T.ssm;", "if(!S.nativeWing?.aircraft?.[u.id]){u.fuel=T.fuel*(S.m.lowDepot?.6:1);if(T.buoys)depotFill(u);if(T.torp)u.torp=T.torp;if(T.ssm)u.ssm=T.ssm;}");
 once("const dmgF=u=>S&&S.real&&u.hp<=50?.6:1,","const dmgF=u=>(S&&S.real&&u.hp<=50?.6:1)*(globalThis.__nativeDamageFactor?.(u,'propulsion')??1),");
 once("const sensorR=u=>UT[u.type].sensor*cloudFactor(u)*wxF(u)*(u.active===false?.45:1)*(S&&S.real&&u.hp<=50?.75:1);","const sensorR=u=>UT[u.type].sensor*cloudFactor(u)*wxF(u)*(u.active===false?.45:1)*(S&&S.real&&u.hp<=50?.75:1)*(globalThis.__nativeDamageFactor?.(u,'sensors')??1);");
 once("return(T.sub?ASW.ssnP:isK(u,'frigate')?48:(u.active===false?34:14))*ownNz(u)}","return(T.sub?ASW.ssnP:isK(u,'frigate')?48:(u.active===false?34:14))*ownNz(u)*(globalThis.__nativeDamageFactor?.(u,'sensors')??1)}");
 once("function aswPing(u){const hv=u.type==='helo',K=ASW.ping[UT[u.type].sub?'ssn':hv?'dip':'ship'],r=K.r;","function aswPing(u){const hv=u.type==='helo',K=ASW.ping[UT[u.type].sub?'ssn':hv?'dip':'ship'],r=K.r*(globalThis.__nativeDamageFactor?.(u,'sensors')??1);if(r<=0)return;");
 // Active sonar range and availability follow damage, consistently with the original emission.
 once("function pingR(u){const T=UT[u.type];","function pingR(u){return nativeBasePingR(u)*(globalThis.__nativeDamageFactor?.(u,'sensors')??1)} function nativeBasePingR(u){const T=UT[u.type];");
 // Authored distress incident; truth fixed before the original vessel is spawned.
 once("if(type==='sar'){const[gx,gy]=nearSea(rnd(SECT[S.sc.sector].box[0],SECT[S.sc.sector].box[1]),rnd(SECT[S.sc.sector].box[2],SECT[S.sc.sector].box[3]));","if(type==='sar'){if(pre?.nativeRescue)c.truth='detresse';const[gx,gy]=pre?.nativeRescue?nearSea(pre.x,pre.y):nearSea(rnd(SECT[S.sc.sector].box[0],SECT[S.sc.sector].box[1]),rnd(SECT[S.sc.sector].box[2],SECT[S.sc.sector].box[3]));");
 // Only the two actual auto-defence resolvers and displayed ranges.
 const a=source.indexOf("function stepCombat(dt)"),b=source.indexOf("function stepOps(dt)",a);
 if(a<0||b<a)throw Error("Defense anchors changed");
 const old=source.slice(a,b),patched=old.replaceAll("u.def>0","u.def>0&&(globalThis.__nativeDamageFactor?.(u,'defense')??1)>0");
 if(patched===old)throw Error("Defense predicate absent");
 source=source.slice(0,a)+patched+source.slice(b);
 const range="if((u.def||0)>0&&u.active!==false)";
 const start=source.indexOf("function uRanges(u)"),end=source.indexOf("const rngOf=",start);
 const orig=source.slice(start,end);if(!orig.includes(range))throw Error("Range anchor absent");
 source=source.slice(0,start)+orig.replaceAll("(u.def||0)>0&&u.active!==false","(u.def||0)>0&&(globalThis.__nativeDamageFactor?.(u,'defense')??1)>0&&u.active!==false")+source.slice(end);
 // The near-waypoint branch must respect the same propulsion degradation.
 once("Math.max(1.5,u.sp||0),dt)","Math.max(1.5,u.sp||0)*(globalThis.__nativeDamageFactor?.(u,'propulsion')??1),dt)");
 return source;
};
exports.install = run=>run(`
globalThis.__nativeDamageEvents=[];globalThis.__nativeDamageSeq=0;
globalThis.__nativeDamageState=u=>{
 if(!u||!UT[u.type]?.naval||UT[u.type].sub||UT[u.type].fixed)return null;
 if(!u.nativeDamage)u.nativeDamage={propulsion:100,sensors:100,defense:UT[u.type].def>0?100:null,hits:0,fire:0,flood:0,team:null,kits:2};
 return u.nativeDamage;
};
globalThis.__nativeDamageFactor=(u,k)=>{
 const v=u?.nativeDamage?.[k];if(v==null)return 1;
 return k==='propulsion'?Math.max(.25,v/100):k==='defense'?(v>0?1:0):v/100;
};
globalThis.__nativeHitOriginal=hitUnit;
hitUnit=function(u,d=50){
 const own=S.units.includes(u),before=u.hp;
 const st=own?__nativeDamageState(u):null;
 __nativeHitOriginal(u,d);
 if(!st||!Number.isFinite(before)||!(u.hp<before))return;
 const zones=['propulsion','sensors','defense'].filter(k=>st[k]!=null);
 // Abstract deterministic compartment selection; no claim of geometric impact location.
 const zone=zones[st.hits%zones.length];st.hits++;
 const delta=Math.max(0,before-Math.max(0,u.hp));
 st[zone]=Math.max(0,st[zone]-Math.round(delta*2));
 if(u.hp>0&&delta>0){
   const hazard=zone==='propulsion'?'flood':'fire';
   const old=st[hazard];st[hazard]=Math.min(100,old+delta*1.6);
   if(old===0)__nativeSupportEvent(u,hazard);
 }
 if(Number.isFinite(u.x)&&Number.isFinite(u.y)){
   __nativeDamageEvents.push({id:++__nativeDamageSeq,time:S.t,unit:u.id,zone,condition:st[zone],hull:Math.max(0,u.hp),lost:u.hp<=0,point:{x:u.x,y:u.y}});
   if(__nativeDamageEvents.length>64)__nativeDamageEvents.shift();
 }
};
globalThis.__nativeSupportEvents=[];globalThis.__nativeSupportSeq=0;
globalThis.__nativeSupportEvent=(u,kind)=>{
 if(!u||!Number.isFinite(u.x)||!Number.isFinite(u.y))return;
 __nativeSupportEvents.push({id:++__nativeSupportSeq,time:S.t,unit:u.id,kind,point:{x:u.x,y:u.y}});
 if(__nativeSupportEvents.length>64)__nativeSupportEvents.shift();
};
FE.on('ping',(kind,d)=>{if(d?.u&&S.units.includes(d.u))__nativeSupportEvent(d.u,'ping')},'native-own-ping');
globalThis.__nativeDamageOrders=u=>{
 const st=__nativeDamageState(u);if(!st)return [];
 const busy=!!st.team, hazards=st.fire>0||st.flood>0, L=[];
 const add=(id,label,ok,why)=>L.push({id,label,ok:!!ok,why:ok?null:why,point:false});
 for(const k of ['fire','flood'])add('dc:'+k,k==='fire'?'Équipe : maîtriser incendie':'Équipe : maîtriser voie d’eau',!busy&&st[k]>0,busy?'Équipe occupée':'Avarie absente');
 for(const k of ['propulsion','sensors','defense'])if(st[k]!=null)add('dc:repair:'+k,'Réparation temporaire : '+({propulsion:'propulsion',sensors:'capteurs',defense:'défense'}[k]),!busy&&!hazards&&st.kits>0&&st[k]<60,busy?'Équipe occupée':hazards?'Stabiliser les avaries avant réparation':st.kits<=0?'Matériel épuisé':'Réparation non requise');
 add('dc:cancel','Rappeler l’équipe',busy,'Aucune intervention');
 return L;
};
globalThis.__nativeDamageCommand=(u,k)=>{
 const st=__nativeDamageState(u),o=__nativeDamageOrders(u).find(q=>q.id===k);
 if(!st||!o?.ok)return false;
 if(k==='dc:cancel'){st.team=null;__nativeSupportEvent(u,'team_cancel');return true}
 const task=k.split(':').slice(1);
 if(task[0]==='repair'){st.kits--;st.team={kind:'repair',zone:task[1],remaining:12};}
 else st.team={kind:task[0],zone:null,remaining:null};
 __nativeSupportEvent(u,'team_start');return true;
};
globalThis.__nativeDamageTick=dt=>{
 for(const u of [...S.units]){
   const st=u.nativeDamage;if(!st||u.hp<=0)continue;
   for(const k of ['fire','flood']){
     if(st[k]<=0)continue;
     const prior=st[k];
     st[k]=Math.max(0,Math.min(100,st[k]+(st.team?.kind===k?-9:.30)*dt));
     if(prior>0&&st[k]===0){st.team=null;__nativeSupportEvent(u,'hazard_clear')}
   }
   if(st.team?.kind==='repair'){
     if(st.fire>0||st.flood>0){st.team=null;__nativeSupportEvent(u,'team_cancel')}
     else{
       st.team.remaining=Math.max(0,st.team.remaining-dt);
       if(st.team.remaining<=0){st[st.team.zone]=Math.min(60,st[st.team.zone]+35);st.team=null;__nativeSupportEvent(u,'repair_done')}
     }
   }
   const loss=(st.fire+st.flood)*.003*dt;
   if(loss>0){
     if(u.hp<=loss){__nativeHitOriginal(u,u.hp);__nativeSupportEvent(u,'lost')}
     else u.hp-=loss;
   }
 }
};
`);
