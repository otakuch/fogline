'use strict';
// Fictional scenario staging. Only public briefing geometry and own units are used.
// Never advances simulation time, consumes random numbers or creates contacts.
exports.install=run=>run(`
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
 const clear=(u,p)=>placed.every(v=>v.domain!==domain(u)||dist(v,p)>=20)&&(!maritime(u)||UT[u.type].sub||civil.every(v=>dist(v,p)>=18));
 const domain=u=>UT[u.type].sub?'sub':UT[u.type].air?'air':'sea';
 const remember=u=>placed.push({...point(u),domain:domain(u)});
 const commit=(u,p,path,role)=>{
  if(!path.length||dist(p,path[0])<2)return false;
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
  for(const r of [36,26,18])for(let k=0;k<12;k++){
   const a=bearing+(index%2?1:-1)*.52+k*Math.PI/6,p={x:base.x+r*Math.cos(a),y:base.y+r*Math.sin(a)};
   if(!valid(p)||!clear(u,p))continue;
   const toward=Math.atan2(anchor.y-p.y,anchor.x-p.x),q={x:p.x+48*Math.cos(toward),y:p.y+48*Math.sin(toward)};
   if(!valid(q))continue;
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
 if(relief){const carrier=S.units.find(u=>u.id===relief.carrier);if(carrier&&relief.team.phase==='embarked')relief.team.point=point(carrier);}
 if(convoy&&!S.hc.hold&&S.hc.state==='preparing'){S.hc.t0=S.t-5;S.hc.state='underway';}
 S.nativeOpening={schema:1,preset,...counts};return true;
};
`);
