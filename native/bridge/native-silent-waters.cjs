"use strict";
// Native-only fictional acoustic environment. No calibrated real-world acoustic model.
exports.patch=source=>{
 const once=(a,b)=>{if(source.split(a).length!==2)throw Error('Silent Waters anchor changed: '+a);source=source.replace(a,b)};
 once("function layAt(p){const L=ENV().layer;return L&&seaDepth(p.x,p.y)>L.base+20?L:null}","function layAt(p){if(typeof globalThis.__silentLocalLayer==='function')return __silentLocalLayer(p);const L=ENV().layer;return L&&seaDepth(p.x,p.y)>L.base+20?L:null}");
 once("function zWhy(u,k){const L=ENV().layer,","function zWhy(u,k){const L=layAt(u),");
 once("if(!u||!UT[u.type].sub||zWhy(u,k))return false;const L=ENV().layer;","if(!u||!UT[u.type].sub||zWhy(u,k))return false;const L=layAt(u);");
 once("/* v38 : un navire ne monte jamais sur une case de terre */if(!T.air","if(T.sub&&globalThis.__silentDepthSafe&&!__silentDepthSafe(u,{x:ox,y:oy},u)){u.x=ox;u.y=oy;u.path=[];u.sp=0;u._nc=null;u.nativeDepthNotice='Trajet interrompu : profondeur insuffisante';}/* v38 : un navire ne monte jamais sur une case de terre */if(!T.air");
 // A depth order can use the local profile; player receives an estimate, never the hidden target depth.
 return source;
};
exports.install=run=>run(`
globalThis.__silentReset=()=>{S.nativeSilent={events:[],seq:0};};
globalThis.__silentLocalLayer=p=>{
 const b=ENV().layer;if(!b||!seaAt(p.x,p.y))return null;
 const phase=(S.seed%97)*.17,shift=Math.round(17*Math.sin(p.x/170+phase)+12*Math.cos(p.y/150-phase));
 const top=Math.max(12,b.top+shift),base=Math.max(top+12,b.base+shift);
 return seaDepth(p.x,p.y)>base+20?{top,base,k:clamp(b.k*(.9+.1*Math.sin(p.x/210+p.y/160+phase)),.1,1)}:null;
};
globalThis.__silentDepthSafe=(u,a,b)=>{
 if(!UT[u.type]?.sub)return true;uz(u);
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/4)),z=Math.max(u.z,u.zT);
 for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(!seaAt(x,y)||seaDepth(x,y)<z+ASW.zSafe)return false;}
 return true;
};
globalThis.__silentRouteSafe=(u,r)=>{let a=u;for(const b of r){if(!__silentDepthSafe(u,a,b))return false;a=b;}return true;};
globalThis.__silentEligible=u=>!!(UT[u.type]?.naval&&!UT[u.type].fixed&&(UT[u.type].sub||pingR(u)>0));
globalThis.__silentEvent=(u,label)=>{const s=S.nativeSilent;if(!s)return;s.events.push({id:++s.seq,time:S.t,unit:u.id,label});if(s.events.length>24)s.events.shift();};
globalThis.__silentKnown=u=>S.crises.find(c=>c.type==='sub'&&!c.closed&&!c.silent&&!hid(c)&&(c.id===u.seek||c.id===u.follow));
globalThis.__silentCommands=u=>{
 const add=(id,label,why)=>({id,label,ok:!why,why:why||null,point:false}),out=[],busy=__nativeBusy(u)||u.nativeDamage?.sensors===0?'Unité ou capteurs indisponibles':null;
 const c=__silentKnown(u);
 if(__silentEligible(u)){
  out.push(add('asm:profile','ASM : relever le profil local',busy||(!seaAt(u.x,u.y)?'Relevé en mer requis':u.nativeAcousticJob?'Relevé en cours':null)));
  if(UT[u.type].sub)out.push(add('asm:shallow','ASM : réduire la profondeur',busy||(zWhy(u,'up')||null)));
 }
 if((c&&u.type!=='recon')||u.nativeAcousticJob)out.push(add('asm:cancel','ASM : interrompre recherche / relevé',busy));
 if(UT[u.type]?.naval&&!UT[u.type].sub&&!UT[u.type].fixed&&UT[u.type].helo)out.push(add('asm:launch','ASM : lancer hélicoptère équipé',busy||(!heloFree(u,'dip')?'Hélicoptère ASM indisponible':null)));
 return out;
};
globalThis.__silentOrder=(u,id)=>{
 const a=__silentCommands(u).find(o=>o.id===id);if(!a?.ok)return {ok:false,reason:a?.why||'Ordre non disponible'};
 if(id==='asm:profile')u.nativeAcousticJob={end:S.t+15};
 if(id==='asm:shallow'){u.nativeDepthNotice=null;if(!zCmd(u,'up'))return {ok:false,reason:'Profondeur indisponible'};}
 if(id==='asm:cancel'){u.nativeAcousticJob=null;if(__silentKnown(u)){if(u.follow)followSet(u,null);seekSet(u,null);u.pingAuto=null;if(u.task?.kind==='buoy'||u.task?.kind==='dip')u.task=null;if(UT[u.type].naval)u.path=[];else if(u.type==='helo'){u.rtb=true;u.path=[];}}}
 if(id==='asm:launch'){const h=heloLaunch(u,'dip');if(!h)return {ok:false,reason:'Appareil indisponible'};const c=__silentKnown(u);if(c)seekSet(h,c);}
 __silentEvent(u,a.label);return {ok:true,reason:'transmitted_to_engine'};
};
globalThis.__silentTick=()=>{
 for(const u of S.units){const j=u.nativeAcousticJob;if(!j)continue;if(__nativeBusy(u)||u.nativeDamage?.sensors===0||!seaAt(u.x,u.y)){u.nativeAcousticJob=null;__silentEvent(u,'Relevé interrompu');continue;}
 if(j.end<=S.t){const L=layAt(u);u.nativeAcousticJob=null;u.nativeAcousticSample={x:u.x,y:u.y,at:S.t,layer:L?{top:Math.round(L.top/5)*5,base:Math.round(L.base/5)*5}:null,uncertainty:5,floor:Math.round(seaDepth(u.x,u.y)/10)*10};__silentEvent(u,'Profil local relevé');}
 }
};
globalThis.__silentPublic=u=>{
 const c=__silentKnown(u),sub=!!UT[u.type]?.sub;if(!__silentEligible(u)&&!c)return null;
 const s=u.nativeAcousticSample,valid=s&&S.t-s.at<=90&&Math.hypot(u.x-s.x,u.y-s.y)<=35;
 if(sub)uz(u);
 return {role:c?(u.follow?'follow':'search'):'idle',contact:c?.id||null,depth:sub?Math.round(u.z):null,targetDepth:sub?Math.round(u.zT):null,floor:sub?seaDepth(u.x,u.y):null,notice:u.nativeDepthNotice||null,sample:valid?{...s,age:Math.max(0,Math.floor(S.t-s.at))}:null,remaining:u.nativeAcousticJob?Math.max(0,Math.ceil(u.nativeAcousticJob.end-S.t)):null};
};
`);
