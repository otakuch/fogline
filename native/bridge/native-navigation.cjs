"use strict";
// Native-only adapter. Uses the original route, order, acceleration and separation model.
exports.patch=source=>{
 const anchor="const a=i*2.1,tx=cv.x+Math.cos(a)*20,ty=cv.y+Math.sin(a)*20;u.path=UT[u.type].air?[{x:tx,y:ty}]:(route(u.x,u.y,tx,ty)||u.path)";
 if(source.split(anchor).length!==2)throw Error("Escort hook changed");
 return source.replace(anchor,"if(u.nativeEscort){globalThis.__nativeEscortRoute(u,cv)}else{"+anchor+"}");
};
exports.install=run=>run(`
globalThis.__navEvent=(u,msg)=>{u.nativeNavNotice=msg;};
globalThis.__navSurface=u=>!!u&&UT[u.type]?.naval&&!UT[u.type].fixed&&!UT[u.type].sub&&!UT[u.type].air&&u.type!=="ally";
globalThis.__navEligible=u=>__navSurface(u)&&u.hp>0&&usable(u)&&!u.board&&!u.da&&!u.assist&&!u.task&&!u.chase&&!u.seek&&!u.follow&&!u.pressing&&!u.rtb&&!u.grp&&!u.grpL&&!u.react&&!(u.evadeUntil>S.t);
globalThis.__navList=ids=>{
 if(!Array.isArray(ids)||ids.length===0||ids.length>12||new Set(ids).size!==ids.length)return null;
 const publicIds=new Set(fzItems("detail").filter(i=>i.kd==="u").map(i=>i.o.id));
 const us=ids.map(id=>S.units.find(u=>u.id===id&&publicIds.has(id)));
 return us.every(__navEligible)?us:null;
};
globalThis.__navClear=(u,stop=false)=>{
 delete u.nativeRoutePlan;delete u.nativeEscort;delete u.nativeNavNotice;
 if(stop){if(u.patrol)patrolStop(u);u.path=[];u.escort=false;S.queue=S.queue.filter(q=>!(q.k==="mv"&&q.u===u.id));u._nc=null;}
};
globalThis.__navPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<W&&p.y>=0&&p.y<H;
globalThis.__navLeg=(u,from,p)=>{
 if(!__navPoint(p)||!seaAt(p.x,p.y))return null;
 const [x,y]=offCoast(p.x,p.y),rs=route(from.x,from.y,x,y),end=rs?.at(-1);
 if(!end||Math.hypot(end.x-x,end.y-y)>4)return null;
 let a=from;for(const b of rs){if(!seaAt(b.x,b.y)||!navLos(a.x,a.y,b.x,b.y,0,0))return null;a=b;}
 return {target:{x:end.x,y:end.y},path:rs.map(p=>({x:p.x,y:p.y}))};
};
globalThis.__navPlan=(d,commit)=>{
 const us=__navList(d.units);
 if(!us)return {ok:false,reason:"Groupe indisponible ou unité occupée"};
 if(!Array.isArray(d.points)||!d.points.length||d.points.length>8||!d.points.every(__navPoint))return {ok:false,reason:"1 à 8 points dans la carte"};
 // Keep selected ships' relative positions around the primary ship.
 const lead=us[0],plans=[];
 for(const u of us){
   if(!__nativeUnitOrders(u).some(o=>o.id==="move"&&o.ok))return {ok:false,reason:u.id+" : déplacement indisponible"};
   const legs=[];let from={x:u.x,y:u.y},distance=0;
   for(let i=0;i<d.points.length;i++){
     const p=d.points[i],target={x:p.x+u.x-lead.x,y:p.y+u.y-lead.y};
     const l=__navLeg(u,from,target);
     if(!l)return {ok:false,reason:u.id+" : passage "+(i+1)+" inaccessible"};
     if(!FE.commands(u,l.target).some(o=>o.id==="move"&&o.ok))return {ok:false,reason:u.id+" : ordre indisponible"};
     let a=from;for(const b of l.path){distance+=dist(a,b);a=b;}
     if(dist(from,l.target)<1)return {ok:false,reason:u.id+" : passage trop proche"};
     legs.push(l);from=l.target;
   }
   const speed=uSpd(u)*SLOW*MORS[morT()]*dmgF(u);
   plans.push({unit:u.id,legs,seconds:speed>0?Math.ceil(distance/speed):null});
 }
 if(us.length>1){
   for(let i=0;i<plans.length;i++)for(let j=i+1;j<plans.length;j++)for(let k=0;k<d.points.length;k++)
     if(dist(plans[i].legs[k].target,plans[j].legs[k].target)<SEP.sea-0.1)return {ok:false,reason:"Postes trop proches après correction côtière"};
 }
 if(commit){
   // All members and all legs validated before mutation. Original move order carries command delays.
   us.forEach((u,i)=>{
     __navClear(u,true);
     const p=plans[i];
     const pts=p.legs.map(l=>l.target);
     const r=FE.order(u,"move",pts[0]);
     if(!r.ok)throw Error("Prevalidated movement unexpectedly rejected");
     u.nativeRoutePlan={points:pts,index:0,paths:p.legs.map(l=>l.path),lastProgress:S.t,lastPosition:{x:u.x,y:u.y}};
     __navEvent(u,"Route programmée");
   });
 }
 return {ok:true,plans};
};
globalThis.__navTick=()=>{
 for(const u of S.units){
   if(u.nativeEscort&&(!u.escort||!__navEligible(u)||!S.hc||S.hc.done)){
     // Leave priority task intact. Remove only the escort route if it owns navigation.
     u.escort=false;
     if(!u.assist&&!u.task&&!u.chase&&!u.da&&!u.rtb&&!u.follow&&!u.seek&&!u.pressing&&!u.react)u.path=[];
     delete u.nativeEscort;__navEvent(u,"Escorte terminée ou suspendue");
   }
   const p=u.nativeRoutePlan;if(!p)continue;
   if(!__navEligible(u)||u.escort||u.patrol){
     delete u.nativeRoutePlan;__navEvent(u,"Route interrompue par une autre mission");continue;
   }
   if(S.queue.some(q=>q.k==="mv"&&q.u===u.id))continue;
   const target=p.points[p.index];
   if(dist(u,p.lastPosition)>.5){p.lastPosition={x:u.x,y:u.y};p.lastProgress=S.t;}
   if(u.path.length){
     if(dist(u.path.at(-1),target)>4){delete u.nativeRoutePlan;__navEvent(u,"Route remplacée");}
     else if(S.t-p.lastProgress>45){u.path=[];u._nc=null;delete u.nativeRoutePlan;__navEvent(u,"Passage bloqué : ordre arrêté");}
     continue;
   }
   if(dist(u,target)>2){
     const l=__navLeg(u,u,target);
     if(l&&S.t-p.lastProgress<30){u.path=l.path;u._nc=null;}
     else {delete u.nativeRoutePlan;__navEvent(u,"Passage inaccessible");}
     continue;
   }
   p.index++;p.lastProgress=S.t;p.lastPosition={x:u.x,y:u.y};
   if(p.index>=p.points.length){delete u.nativeRoutePlan;__navEvent(u,"Route achevée");continue;}
   const l=__navLeg(u,u,p.points[p.index]);
   if(!l){delete u.nativeRoutePlan;__navEvent(u,"Passage suivant inaccessible");continue;}
   u.path=l.path;u._nc=null;
 }
};
globalThis.__navConvoyFrame=()=>{
 const H=S.hc,L=H&&!H.done?hcAfloat():[];
 if(!L.length)return null;
 // Follow the current convoy heading and length, not an unseen contact.
 const ref=L[Math.floor(L.length/2)],end=ref.path?.find(p=>dist(p,ref)>1)||L[0].path?.at(-1);
 const angle=end?Math.atan2(end.y-ref.y,end.x-ref.x):(H.nativeHeading||0);
 const fx=Math.cos(angle),fy=Math.sin(angle),sx=-fy,sy=fx;
 const x=L.reduce((a,b)=>a+b.x,0)/L.length,y=L.reduce((a,b)=>a+b.y,0)/L.length;
 const half=Math.max(9,...L.map(s=>Math.abs((s.x-x)*fx+(s.y-y)*fy)));
 return {x,y,fx,fy,sx,sy,half,angle,L};
};
globalThis.__navStation=(f,mode,k,n,offsets)=>{
 let a=0,b=0;
 if(mode==="screen"){a=f.half+15;b=(k-(n-1)/2)*18;}
 else if(mode==="column"){a=-f.half-15-k*12;b=0;}
 else if(mode==="line"){a=0;b=(k-(n-1)/2)*22+(k<(n-1)/2?-16:16);}
 else if(mode==="echelon"){a=f.half+15-k*15;b=18+k*14;}
 else if(mode==="custom"){a=offsets[k].forward;b=offsets[k].lateral;}
 else { // Ellipse around the manifest.
   const an=2*Math.PI*k/n;a=Math.cos(an)*(f.half+16);b=Math.sin(an)*24;
 }
 return {x:f.x+a*f.fx+b*f.sx,y:f.y+a*f.fy+b*f.sy};
};
globalThis.__navSafeStation=(u,f,p,occupied=[])=>{
 // A station must be valid at sea and clear of known convoy vessels and other slots.
 const candidates=[p];
 for(const r of [7,14,21])for(let i=0;i<8;i++){const a=i*Math.PI/4;candidates.push({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r});}
 for(const q of candidates){
   if(!__navPoint(q)||!seaAt(q.x,q.y)||f.L.some(s=>dist(s,q)<SEP.ct+6)||occupied.some(s=>dist(s,q)<SEP.sea+2))continue;
   const l=__navLeg(u,u,q);
   if(l&&!f.L.some(s=>dist(s,l.target)<SEP.ct+6)&&!occupied.some(s=>dist(s,l.target)<SEP.sea+2))return l;
 }
 return null;
};
globalThis.__navFormation=(d,commit)=>{
 const us=__navList(d.units),f=__navConvoyFrame();
 if(!us||us.length<2||!us.every(u=>navals().includes(u)))return {ok:false,reason:"Sélectionnez au moins deux escorteurs disponibles"};
 if(!f)return {ok:false,reason:"Aucun convoi actif"};
 if(!["screen","column","ring","line","echelon","custom"].includes(d.mode))return {ok:false,reason:"Formation inconnue"};
 const offsets=d.mode==="custom"?d.offsets:null;
 if(d.mode==="custom"&&(!Array.isArray(offsets)||offsets.length!==us.length||!offsets.every(p=>p&&Number.isFinite(p.forward)&&Number.isFinite(p.lateral)&&Math.abs(p.forward)<=100&&Math.abs(p.lateral)<=100)))return {ok:false,reason:"Postes personnalisés : coordonnées de -100 à 100"};
 if(offsets&&offsets.some((p,i)=>offsets.slice(i+1).some(q=>Math.hypot(p.forward-q.forward,p.lateral-q.lateral)<SEP.sea+2)))return {ok:false,reason:"Postes personnalisés trop proches"};
 const occupied=[],plans=[];
 // One organized escort per convoy. Changing shape replaces only this organized escort after full validation.
 for(let k=0;k<us.length;k++){
   const u=us[k],p=__navStation(f,d.mode,k,us.length,offsets),l=__navSafeStation(u,f,p,occupied);
   if(!l)return {ok:false,reason:u.id+" : poste inaccessible"};
   occupied.push(l.target);plans.push({unit:u.id,target:l.target,path:l.path,adjusted:dist(p,l.target)>1});
 }
 if(commit){
   for(const u of S.units)if(u.nativeEscort&&!us.includes(u))__navClear(u,true);
   us.forEach((u,i)=>{
     __navClear(u,true);u.escort=true;u.nativeEscort={mode:d.mode,slot:i,count:us.length,target:plans[i].target,state:"joining",...(offsets?{offsets:offsets.map(p=>({forward:p.forward,lateral:p.lateral}))}:{})};
     u.path=plans[i].path;u._nc=null;__navEvent(u,"Escorte organisée");
   });
   S.hc.nativeHeading=f.angle;sfx("order");
 }
 return {ok:true,plans};
};
globalThis.__nativeEscortRoute=(u,cv)=>{
 const e=u.nativeEscort,f=__navConvoyFrame();
 if(!e||!f||!__navEligible(u)){u.escort=false;delete u.nativeEscort;return;}
 S.hc.nativeHeading=f.angle;
 const p=__navStation(f,e.mode,e.slot,e.count,e.offsets);
 const occupied=S.units.filter(v=>v!==u&&v.nativeEscort?.target).map(v=>v.nativeEscort.target);
 const l=__navSafeStation(u,f,p,occupied);
 if(!l){u.path=[];e.target=null;e.state="blocked";return;}
 e.target=l.target;
 e.state=dist(u,e.target)<5?"on_station":"joining";
 u.path=e.state==="on_station"?[]:l.path;u._nc=null;
};
globalThis.__navIntent=d=>{
 if(d.run!==__nativeRunId)return {ok:false,reason:"Session modifiée"};
 switch(d.action){
 case "nav_preview":return __navPlan(d,false);
 case "nav_route":return __navPlan(d,true);
 case "nav_formation_preview":return __navFormation(d,false);
 case "nav_formation":return __navFormation(d,true);
 case "nav_cancel":{
   const us=__navList(d.units);
   if(!us)return {ok:false,reason:"Groupe indisponible"};
   us.forEach(u=>{__navClear(u,true);__navEvent(u,"Navigation annulée")});return {ok:true};
 }
 }
 return {ok:false,reason:"Ordre inconnu"};
};
`);
