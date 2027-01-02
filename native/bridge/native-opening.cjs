'use strict';
// Fictional scenario staging. Only public briefing geometry and own units are used.
// Never advances simulation time, consumes random numbers or creates contacts.
exports.install=run=>run(`
// TH.red is a public scenario exclusion at insertion, NOT a sovereign border.
globalThis.__openingExcluded=p=>{
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return true;
 const r=TH.red;
 if(r&&p.x>=r[0]-12&&p.x<=r[1]+12&&p.y>=r[2]-12&&p.y<=r[3]+12)return true;
 // Additional map-wide scenario restrictions around the northern red-side coast
 // and the western Red Sea contested shore; fictional game areas, not legal borders.
 const q=thId==='natl'?P.Murmansk:thId==='ad'?P.Hodeidah:null;
 return !!q&&Math.hypot(p.x-q[0],p.y-q[1])<(thId==='natl'?76:55);
};
globalThis.__openingPathSafe=(u,p,path)=>{
 const T=UT[u.type],base=u.base;
 const safe=q=>!__openingExcluded(q)&&q.x>=12&&q.y>=12&&q.x<=W-12&&q.y<=H-12&&
  (T.air?(seaAt(q.x,q.y)&&seaPt(q.x,q.y)||base&&!__openingExcluded(base)&&dist(base,q)<=100):seaAt(q.x,q.y)&&seaPt(q.x,q.y));
 let a=p;if(!safe(a))return false;
 for(const b of path){const n=Math.max(1,Math.ceil(dist(a,b)/2));for(let i=1;i<=n;i++)if(!safe({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false;a=b;}
 return true;
};
// Allied arrivals use the same insertion policy, even when the legacy theatre
// has an outdated reinforcement waypoint inside the red deployment rectangle.
globalThis.__openingAllyPoint=(origin)=>{
 const safe=p=>p.x>=12&&p.y>=12&&p.x<=W-12&&p.y<=H-12&&!__openingExcluded(p)&&seaAt(p.x,p.y)&&seaPt(p.x,p.y)&&S.units.every(u=>!UT[u.type]?.naval||dist(u,p)>=20);
 if(safe(origin))return origin;
 for(let r=12;r<=Math.hypot(W,H);r+=12)for(let k=0;k<32;k++){
  const a=k*Math.PI/16,q={x:origin.x+r*Math.cos(a),y:origin.y+r*Math.sin(a)};
  if(safe(q))return q;
 }
 throw Error('Aucun point de déploiement allié valide');
};
const mkOpeningUnit=mkUnit;
mkUnit=function(id,type,x,y,base){
 if(type!=='ally'||!S||S.tuto)return mkOpeningUnit(id,type,x,y,base);
 const p=__openingAllyPoint({x,y});const u=mkOpeningUnit(id,type,p.x,p.y,base);
 if(__openingExcluded(u)||!seaAt(u.x,u.y)||!seaPt(u.x,u.y))Object.assign(u,p);
 return u;
};
globalThis.__openingApply=(preset=S.sc.id)=>{
 if(S.t!==0||S.tuto||S.nativeOpening)return false;
 const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=12&&p.y>=12&&p.x<=W-12&&p.y<=H-12;
 const point=p=>({x:p.x,y:p.y});
 const free=u=>{const T=UT[u.type];return T&&!T.fixed&&!T.off&&!T.land&&!u.aboard&&!u.recov&&!u.par&&u.hp>0&&usable(u)&&!u.task&&!u.path.length&&!u.rtb;};
 const publicZone=S.objs.find(o=>o.k==='patrol'&&valid(o.zone))?.zone;
 const site=SITES.find(s=>valid(s)&&s.id==='PLAT')||SITES.find(valid);
 const convoy=S.hc&&hcAfloat().length?S.convoy:null;
 const relief=S.nativeJoint?.mode==='relief'?S.nativeJoint:null;
 const sar=S.nativeRescue&&S.crises.find(c=>c.id===S.nativeRescue.sar&&!c.silent&&!hid(c));
 const primary=publicZone||convoy||site;
 const maritime=u=>!!(UT[u.type].naval||UT[u.type].dom==='sea');
 const placed=[],civil=convoy?hcAfloat():[];
 const clear=(u,p)=>!__openingExcluded(p)&&placed.every(v=>v.domain!==domain(u)||dist(v,p)>=20)&&(!maritime(u)||UT[u.type].sub||civil.every(v=>dist(v,p)>=18));
 const domain=u=>UT[u.type].sub?'sub':UT[u.type].air?'air':'sea';
 const remember=u=>placed.push({...point(u),domain:domain(u)});
 const commit=(u,p,path,role)=>{
  if(!path.length||dist(p,path[0])<2||!__openingPathSafe(u,p,path))return false;
  Object.assign(u,point(p));u.path=path.map(point);u._nc=null;u.hd=Math.atan2(path[0].y-u.y,path[0].x-u.x);u.hdK=1;
  u.sp=Math.max(0,uSpd(u)*SLOW*MORS[morT()]*dmgF(u));u.nativeOpeningRole=role;remember(u);return true;
 };
 const sea=(u,anchor,role,index)=>{
  if(!valid(anchor))anchor=u;
  const depth=UT[u.type].sub;
  // Search around the public objective, not an enemy or the hidden cause.
  const radii=role==='transit_secours'?[38,58,78,100,130,165,220]:[42,62,82,110,150,210,280];
  for(const r of radii)for(let k=0;k<16;k++){
   const a=(index*3+k)*Math.PI/8,p={x:anchor.x+r*Math.cos(a),y:anchor.y+r*Math.sin(a)};
   if(!valid(p)||!seaAt(p.x,p.y)||!seaPt(p.x,p.y)||!clear(u,p))continue;
   if(depth&&!__silentDepthSafe(u,p,p))continue;
   const targets=role==='transit_secours'?[anchor]:[{x:anchor.x+(r-20)*Math.cos(a+.35),y:anchor.y+(r-20)*Math.sin(a+.35)},{x:p.x+24*Math.cos(a+Math.PI/2),y:p.y+24*Math.sin(a+Math.PI/2)},{x:p.x+24*Math.cos(a-Math.PI/2),y:p.y+24*Math.sin(a-Math.PI/2)}];
   for(const q of targets){
    if(!valid(q)||!seaAt(q.x,q.y)||dist(p,q)<12)continue;
    const leg=__navLeg(u,p,q);if(!leg)continue;const path=leg.path.filter((v,j)=>j>0||dist(p,v)>=2);if(!path.length||dist(p,path[0])<2||!navLos(p.x,p.y,path[0].x,path[0].y,0,0)||depth&&!__silentRouteSafe({...u,x:p.x,y:p.y},path))continue;
    if(commit(u,p,path,role))return true;
   }
  }
  // Existing position remains valid fallback only if a verified local leg exists.
  if(valid(u)&&seaAt(u.x,u.y)&&clear(u,u))for(let k=0;k<16;k++){
   const a=k*Math.PI/8,q={x:u.x+24*Math.cos(a),y:u.y+24*Math.sin(a)};
   if(!valid(q))continue;const l=__navLeg(u,u,q);
   if(l&&(!depth||__silentRouteSafe(u,l.path))&&commit(u,u,l.path,role))return true;
  }
  return false;
 };
 const air=(u,anchor,index)=>{
  const T=UT[u.type],base=u.base||u;
  if(!valid(anchor))anchor=base;
  const bearing=Math.atan2(anchor.y-base.y,anchor.x-base.x);
  for(const r of [36,26,18,48,60,78,100,130,165])for(let k=0;k<12;k++){
   const a=bearing+(index%2?1:-1)*.52+k*Math.PI/6,p={x:base.x+r*Math.cos(a),y:base.y+r*Math.sin(a)};
   if(!valid(p)||!clear(u,p)||!__openingPathSafe(u,p,[]))continue;
   const toward=Math.atan2(anchor.y-p.y,anchor.x-p.x),q={x:p.x+48*Math.cos(toward),y:p.y+48*Math.sin(toward)};
   if(!valid(q)||!__openingPathSafe(u,p,[q]))continue;
   const spent=T.fuel&&u.base?Math.ceil(__airCost(u,dist(base,p))):0;
   if(T.fuel&&u.base&&u.fuel-spent<__airCost(u,dist(p,q)+dist(q,base))+7)continue;
   if(commit(u,p,[q],u.type==='fighter'?'veille_aerienne':'reconnaissance')){if(spent)u.fuel-=spent;return true;}
  }
  return false;
 };
 // Keep units in maintenance, attached craft and fixed infrastructure untouched.
 const eligible=S.units.filter(free), counts={moving:0,waiting:0};
 for(const [i,u] of eligible.entries()){
  const T=UT[u.type];let anchor=primary||u,role='patrouille';
  if(relief&&u.id===relief.carrier){anchor=relief.coast.sea;role='transit_secours';}
  else if(sar&&T.naval&&!T.sub&&u.id!==S.nativeRescue.ship&&u===eligible.filter(v=>UT[v.type].naval&&!UT[v.type].sub&&v.id!==S.nativeRescue.ship).at(-1)){anchor=sar.zone||anchor;role='transit_secours';}
  else if(convoy){role='veille_convoi';anchor=convoy;}
  else if(u.type==='repair'&&site){role='veille_infrastructure';anchor=site;}
  else if(publicZone){role='veille_zone';anchor=publicZone;}
  else if(site){role='veille_infrastructure';anchor=site;}
  if(T.air&&S.nativeAirCombat?.sector)anchor=S.nativeAirCombat.sector;
  const ok=maritime(u)?sea(u,anchor,role,i):T.air?air(u,anchor,i):false;
  if(ok)counts.moving++;else{counts.waiting++;remember(u);}
 }
 const repairs=[];
 const waterSafe=(u,p)=>valid(p)&&clear(u,p)&&seaAt(p.x,p.y)&&seaPt(p.x,p.y)&&(!UT[u.type].sub||__silentDepthSafe(u,p,p));
 const findSafe=(u,origin,pred)=>{
  if(pred(origin))return point(origin);
  for(let r=12;r<=Math.hypot(W,H);r+=12)for(let k=0;k<32;k++){
   const a=k*Math.PI/16,p={x:origin.x+r*Math.cos(a),y:origin.y+r*Math.sin(a)};if(pred(p))return p;
  }return null;
 };
 for(const u of S.units){
  const T=UT[u.type];if(!T||T.off||T.fixed||u.type==='sof'||u.aboard||u.par||!valid(u))continue;
  const moving=!!u.path.length;const parked=T.air&&u.base&&(u.nativeAirBase||!moving&&dist(u,u.base)<8);
  if(parked&&!__openingExcluded(u)&&!__openingExcluded(u.base))continue;
  if((T.naval||T.dom==='sea'||T.air)&&!__openingPathSafe(u,u,u.path)){
   // Search staging waters, never enemy deployment regions. Preserve unavailable/ready state.
   const before=point(u),p=findSafe(u,u,q=>waterSafe(u,q));
   if(!p)throw Error('Zone de départ sûre introuvable : '+u.id);
   Object.assign(u,p);u.path=[];u.sp=0;u._nc=null;delete u.nativeOpeningRole;
   if(T.air&&u.base&&__openingExcluded(u.base))u.base=null;
   if(usable(u)&&!parked){if(T.air)air(u,p,0);else sea(u,p,'patrouille',0);}
   repairs.push(u.id);if(dist(u,before)<.1&&__openingExcluded(u))throw Error('Départ interdit : '+u.id);
  }
 }
 // The old engine initialized special forces on the first tick. Attach in briefing.
 for(const u of S.units.filter(u=>u.type==='sof')){
  if(typeof sofInit==='function')sofInit(u);
  const host=S.units.find(v=>v.id===u.host);
  if(host&&u.aboard){Object.assign(u,point(host));u.path=[];}
 }
 // A fixed installation represents the scenario's own site, not a deployed manoeuvre unit.
 if(relief){const carrier=S.units.find(u=>u.id===relief.carrier);if(carrier&&relief.team.phase==='embarked')relief.team.point=point(carrier);}
 if(convoy&&!S.hc.hold&&S.hc.state==='preparing'){S.hc.t0=S.t-5;S.hc.state='underway';}
 S.nativeOpening={schema:2,preset,...counts,repairs};return true;
};
`);
