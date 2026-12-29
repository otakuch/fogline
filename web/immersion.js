/* FOGLINE 0.27.0 — presentation only. Uses public event DTOs and own telemetry. */
(()=>{
"use strict";
const tr=(a,b)=>LANG==='fr'?a:b;
const active=()=>!!S&&!HOME&&!S.over&&S.demoT===undefined&&!S.tuto;
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
let run=-1,lastTime=-1,slow=null,previousDepth=null,depth=false,free=false,fieldPoint=null;
const trails=new Map();let puffGeo=null;
const bar=document.createElement('div');bar.id='fl270-tools';bar.hidden=true;
const buttons=[['unit','Unité','Unit'],['field','Champ','Field'],['orbit','Orbite 360°','360° orbit'],['slow','Ralentir ×½','Slow ×½'],['depth','Fond local','Local seabed']];
for(const [id,fr,en] of buttons){const b=document.createElement('button');b.type='button';b.dataset.fl270=id;b.textContent=tr(fr,en);b.setAttribute('aria-pressed','false');bar.appendChild(b)}
const profile=document.createElement('canvas');profile.id='fl270-profile';profile.width=540;profile.height=260;profile.hidden=true;profile.setAttribute('role','img');
document.body.append(bar,profile);
function endSlow(){if(slow!==null&&S){if(S.speed===.5)S.speed=slow;slow=null}}
function reset(){trails.clear();slow=null;free=false;fieldPoint=null;if(depth&&previousDepth!==null)Watch.layer.depth=previousDepth;depth=false;previousDepth=null;profile.hidden=true}
function own(){return S?.units?.includes(S.sel)?S.sel:null}
function selectView(i){Watch.zoom(i);free=false;fieldPoint=null;Watch.orbit=false}
function toggle(k){
 if(!active()||!$('over').hidden||CW.cur||UM.open||Watch.cine||document.querySelector('dialog[open],#wt-wheel[open],#wt-guide'))return;
 if(k==='unit'){selectView(3)}
 else if(k==='field'){selectView(2);free=true;fieldPoint=null}
 else if(k==='orbit'){if(reduced())return;if(!V3D.on)selectView(3);Watch.orbit=!Watch.orbit}
 else if(k==='slow'){if(S.tmode==='turn')return;if(slow!==null)endSlow();else{slow=S.speed;S.ff=false;S.speed=.5}}
 else if(k==='depth'){const u=own(),p=u&&__silentPublic(u);if(!p||p.depth==null)return;depth=!depth;if(depth){previousDepth=Watch.layer.depth;Watch.layer.depth=true}else{Watch.layer.depth=previousDepth;previousDepth=null}}
 D();
}
bar.addEventListener('click',e=>{const b=e.target.closest('button[data-fl270]');if(b)toggle(b.dataset.fl270)});
document.addEventListener('keydown',e=>{if(e.code==='Escape'&&(slow!==null||Watch.orbit||depth)){endSlow();Watch.orbit=false;if(depth){depth=false;Watch.layer.depth=previousDepth;previousDepth=null}}});
function profileDraw(p){
 const g=profile.getContext('2d'),w=profile.width,h=profile.height;
 g.clearRect(0,0,w,h);g.fillStyle='#0a1e2b';g.fillRect(0,0,w,h);
 g.font='bold 20px system-ui';g.fillStyle='#9af1db';g.fillText(tr('COUPE LOCALE · UNITÉ PROPRE','LOCAL SECTION · OWN UNIT'),18,28);
 const floor=Number(p.floor||p.sample?.floor),z=Number(p.depth),max=Math.max(100,floor||0,z+25),y=d=>64+Math.max(0,Math.min(1,d/max))*157;
 g.fillStyle='#193b4a';g.fillRect(20,64,270,157);g.fillStyle='#396478';g.beginPath();g.moveTo(20,64);g.lineTo(290,64);g.lineTo(324,46);g.lineTo(54,46);g.closePath();g.fill();
 g.fillStyle='#637b70';if(floor>0){g.beginPath();g.moveTo(20,y(floor));g.lineTo(290,y(floor));g.lineTo(324,y(floor)-18);g.lineTo(54,y(floor)-18);g.closePath();g.fill()}
 if(p.sample?.layer){const l=p.sample.layer;g.fillStyle='#b6924d65';g.fillRect(20,y(l.top),270,Math.max(3,y(l.base)-y(l.top)))}
 g.strokeStyle='#97e8df';g.lineWidth=2;g.beginPath();g.moveTo(20,64);g.lineTo(290,64);g.stroke();
 g.fillStyle='#9af1db';g.beginPath();g.ellipse(145,y(z),26,6,0,0,Math.PI*2);g.fill();g.fillRect(143,y(z)-10,8,6);
 g.font='17px system-ui';g.fillText(tr('Immersion ','Depth ')+z+' m',340,86);
 g.fillStyle='#c9d9db';g.fillText(tr('Fond ','Bottom ')+(floor>0?Math.round(floor)+' m':'—'),340,113);
 g.fillText(p.sample?.layer?tr('Couche relevée','Layer sampled'):tr('Couche inconnue','Layer unknown'),340,140);
 g.fillStyle='#a7bec7';g.font='15px system-ui';g.fillText(tr('Coupe schématique, sans contact adverse','Schematic section, no hostile contact'),18,249);
 profile.setAttribute('aria-label',tr('Coupe locale, profondeur ','Local section, depth ')+z+' m');
}
function update(){
 if(!active()){if(run!==-1){reset();run=-1}bar.hidden=true;return}
 if(run!==__nativeRunId||S.t<lastTime){reset();run=__nativeRunId}lastTime=S.t;
 bar.hidden=!Watch.on||Watch.cine||!$('over').hidden||!!CW.cur||UM.open||!!document.querySelector('dialog[open],#wt-wheel[open],#wt-guide');
 const p=own()&&__silentPublic(own()),can3d=v3dCan();if(depth&&(!p||p.depth==null)){depth=false;Watch.layer.depth=previousDepth;previousDepth=null}
 profile.hidden=bar.hidden||!depth;if(!profile.hidden)profileDraw(p);
 for(const b of bar.children){const k=b.dataset.fl270;b.disabled=(['unit','field','orbit'].includes(k)&&!can3d)||k==='orbit'&&reduced()||k==='depth'&&(!p||p.depth==null)||k==='slow'&&S.tmode==='turn';b.title=['unit','field','orbit'].includes(k)&&!can3d?tr('Vue 3D indisponible sur ce navigateur','3D view unavailable in this browser'):'';b.setAttribute('aria-pressed',String(k==='orbit'?Watch.orbit:k==='slow'?slow!==null:k==='depth'?depth:k==='field'?free:k==='unit'?V3D.on&&!free:false))}
 if(reduced())Watch.orbit=false;
 if(slow!==null&&S.speed!==.5)slow=null;
}
setInterval(update,150);
// Preserve an independent battlefield pivot; ordinary unit orbit retains the
// existing drag/selection behavior. It never changes world coordinates of units.
const originalCam=v3dCam,originalDrag=v3dDrag,originalKey=v3dKey;
v3dCam=function(){
 originalCam();
 if(!free||!V3D.on||!V3D.anchor)return;
 if(!fieldPoint)fieldPoint={x:cam.x,y:cam.y};
 cam.x=clamp(fieldPoint.x,0,W);cam.y=clamp(fieldPoint.y,0,H);
};
v3dDrag=function(d,dx,dy){
 if(!free||d.rot||!fieldPoint)return originalDrag(d,dx,dy);
 v3dGesture();if(!d.fl270Origin)d.fl270Origin={...fieldPoint};
 const q=v3dPan(dx,dy);fieldPoint={x:clamp(d.fl270Origin.x+q[0],0,W),y:clamp(d.fl270Origin.y+q[1],0,H)};
};
v3dKey=function(code,sh){
 if(!free||!fieldPoint||sh)return originalKey(code,sh);
 const n=.1*vc().w,m={ArrowLeft:[n,0],ArrowRight:[-n,0],ArrowUp:[0,n],ArrowDown:[0,-n]}[code];if(!m)return;
 const q=v3dPan(...m);fieldPoint={x:clamp(fieldPoint.x+q[0],0,W),y:clamp(fieldPoint.y+q[1],0,H)};
};
document.addEventListener('keydown',e=>{if(/^F[1-4]$/.test(e.code)){free=false;fieldPoint=null}},true);
document.addEventListener('click',e=>{if(e.target.closest('[data-wt=zoom]')){free=false;fieldPoint=null}},true);
// Use the existing renderer's pools, only during its actual draw. Each line is a
// sampled own projectile path, never a forecast or enemy truth.
const originalFrame=v3dFrame;
v3dFrame=function(){
 if(!active()||!V3D.on||!V3D.G||reduced()){trails.clear();return originalFrame()}
 const G=V3D.G,r=G.rnd,render=r.render; 
 r.render=function(scene,camera){
   if(scene===G.sc){
    const t=S.t,sc=1/Math.max(cam.z,.01),live=new Set();
    for(const m of S.mis){if(m.side!=='b'||!finite(m))continue;const id='M-'+m.n;live.add(id);let a=trails.get(id)||[];if(!a.length||t-a.at(-1).time>=.12)a.push({x:m.x,y:m.y,time:t});a=a.filter(p=>t-p.time<3).slice(-16);trails.set(id,a)}
    for(const [id,a] of trails){if(!live.has(id)){trails.delete(id);continue}for(let i=1;i<a.length;i++)v3Seg(a[i-1].x,8*sc,a[i-1].y,a[i].x,8*sc,a[i].y,'#c8e9f4',.2+.65*i/a.length)}
    const puff=(key,x,h,y,r,col,opacity)=>{if(!puffGeo)puffGeo=new THREE.SphereGeometry(1,10,7);const o=v3Pool('fl270-'+key,()=>new THREE.Mesh(puffGeo,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false})));o.material.color.set(col);o.material.opacity=Math.max(0,opacity);o.position.set(x,h,y);o.scale.set(r,r*.85,r);};
    const events=__nativeWeaponEvents.filter(e=>finite(e.point)&&t-e.time>=0&&t-e.time<2.1).slice(-8);
    for(const e of events){const age=t-e.time,p=e.point,col=e.stage==='launch'?'#f7d4a0':e.result==='intercepted'?'#bcebd7':e.result==='hit'?'#ff8b52':'#a0b7bc';if(e.stage==='resolve'&&!['hit','intercepted'].includes(e.result))continue;
      v3Ring(p.x,p.y,(12+age*28)*sc,col,.65*(1-age/2.1),0,.1);
      if(e.stage==='launch'&&age<1.6){
        for(let i=0;i<3;i++){const a=i*2.399;puff('smoke',p.x+Math.sin(a)*age*3*sc,(4+age*10+i*3)*sc,p.y+Math.cos(a)*age*3*sc,(3+age*5)*sc,'#cfdae1',.28*(1-age/1.6))}
        if(age<.4)puff('flash',p.x,5*sc,p.y,(4+age*8)*sc,'#ffb65c',.84*(1-age/.4));
      }
      if(e.stage==='resolve'){
        if(age<.65)puff('flash',p.x,9*sc,p.y,(6+age*15)*sc,'#ffbe70',.72*(1-age/.65));
        for(let i=0;i<4;i++){const a=i*2.399;puff('smoke',p.x+Math.sin(a)*age*8*sc,(7+age*11+i*2)*sc,p.y+Math.cos(a)*age*8*sc,(4+age*6)*sc,'#79858c',.32*(1-age/2.1))}
      }
      if(e.stage==='resolve')for(let i=0;i<6;i++){const a=i*Math.PI/3;v3Seg(p.x,6*sc,p.y,p.x+Math.sin(a)*(8+age*14)*sc,(6+age*8)*sc,p.y+Math.cos(a)*(8+age*14)*sc,col,.56*(1-age/2.1))}
    }
    for(const e of (S.nativeSpectrum?.events||[]).filter(e=>e.kind==='defense'&&finite(e.point)&&t-e.time>=0&&t-e.time<3).slice(-6)){const age=t-e.time;v3Ring(e.point.x,e.point.y,(18+age*26)*sc,'#b3a5f8',.8*(1-age/3),1,.25);v3Ring(e.point.x,e.point.y,(10+age*19)*sc,'#b3a5f8',.6*(1-age/3),1,.25)}
    for(const u of S.units.filter(u=>UT[u.type]?.naval&&!UT[u.type].sub&&finite(u)&&u.nativeDamage?.fire>0).slice(0,8)){const r=V3D.objs.get(u);if(!r?.g?.visible)continue;const x=u.x,y=u.y,l=r.g.scale.x;v3Ring(x,y,l*.35,'#eb9758',.45,0,l*.2);puff('fire',x,l*.28,y,l*.09,'#f49b4b',.65);for(let i=0;i<3;i++)puff('smoke',x+l*i*.045,l*(.4+i*.17),y,l*(.08+i*.045),'#555e63',.22)}
   }
   return render.call(r,scene,camera);
 };
 try{return originalFrame()}finally{r.render=render}
};
window.FOGLINE_VISUAL={state:()=>({version:'0.27.0',semi3D:!!V3D.on,blend:V3D.k,orbit:!!Watch.orbit,slow:slow!==null,depth,free,trails:trails.size,events:active()?__nativeWeaponEvents.length:0})};
})();
