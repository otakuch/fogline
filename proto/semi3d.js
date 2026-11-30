/* ---------- v57 : mode semi-3D (module semi3d.js) ----------
   Module d'affichage posé sur la vue rapprochée v56 (vue3d.js), inséré par build.py au marqueur S3DJS, dans la même portée que le jeu.
   Il reprend la démonstration « engagements en vue rapprochée » : caméra orthographique inclinée, entrée et sortie avec hystérésis,
   désignation à la souris ou au doigt sur la mer, surfaces radar et bandes d'interception, faisceaux qui suivent les pistes,
   croix jaunes aux interceptions, chute des bouées et câbles des capteurs, sonar trempé, mini-carte, commandes de caméra, 3D sur téléphone.
   Règles : il ne lit jamais truth, ne change aucun état du jeu, ne tire aucun nombre par R(). Les ordres donnés dans la vue passent
   par mapClick et ctxShow, exactement comme sur la carte. Les portées viennent de uRanges et RNG, les pistes de S.mis et c.tracks
   (pistes détectées seulement), les issues de S.trkFx et des effets v56 que le moteur a déjà décidés. */
var S3D={ortho:true,mob:true,gold:'#FFD400',xs:new Map(),splash:new Set(),land:null,landTh:null,miniT:0,ctl:null,mini:null,lostMsg:false,
 drop:2.4,/* chute d'une bouée, en secondes simulées */dipD:60,/* immersion d'affichage du sonar trempé, en m */beams:12};
try{if(localStorage.getItem('seuil.s3dm')==='0')S3D.mob=false}catch(_){}
V3D.out=4.8;/* hystérésis : entrée au facteur 6 (V3D.in), sortie sous 4,8 */V3D.tiltMax=.9;
const s3dPhone=()=>window.innerWidth<=980;
/* caméra : orthographique, l'échelle est la même partout à l'écran ; l'inclinaison reste bornée (V3D.tiltMax) */
function s3dMkCam(){return S3D.ortho?new THREE.OrthographicCamera(-1,1,1,-1,1,5000):new THREE.PerspectiveCamera(32,16/9,1,5000)}
function s3dCamSet(cm,v,zE){if(!cm.isOrthographicCamera)return;cm.left=-v.w/2;cm.right=v.w/2;cm.top=v.h/2;cm.bottom=-v.h/2;cm.zoom=zE}
/* point de la mer sous un point de l'écran : même repère que la carte (x, y du jeu) */
function s3dW(sx,sy){const G=V3D.G;if(!G||!G.w)return null;const a=new THREE.Vector3(sx/G.w*2-1,1-sy/G.h*2,-1).unproject(G.cm),b=new THREE.Vector3(sx/G.w*2-1,1-sy/G.h*2,1).unproject(G.cm),dy=b.y-a.y;if(Math.abs(dy)<1e-6)return null;const k=-a.y/dy;if(k<0)return null;return[clamp(a.x+(b.x-a.x)*k,0,W),clamp(a.z+(b.z-a.z)*k,0,H)]}
/* le pointeur dit ce que fera le clic, comme sur la carte */
function s3dCur(sx,sy){if(exclEdit||buoyEdit||patrolEdit)return'place';if(v3dHit(sx,sy))return'pick';const s=S.sel;if(s&&UT[s.type]&&S.units.includes(s)&&!UT[s.type].off){if(!UT[s.type].air&&!UT[s.type].fixed){const p=s3dW(sx,sy);return p&&seaAt(p[0],p[1])?'move':'nogo'}return'move'}return'map'}
/* ----- matériaux propres au module ----- */
const S3DM={};
function s3dLine(col,op,xray){op=Math.round(op*20)/20;const k=col+'|'+op+'|'+(xray?1:0);return S3DM[k]||(S3DM[k]=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,depthTest:!xray}))}
function s3dSeg(x0,h0,y0,x1,h1,y1,col,op,xray){const o=v3Seg(x0,h0,y0,x1,h1,y1,col,op);o.material=s3dLine(col,op,xray);o.renderOrder=xray?3:0;return o}
/* surface : disque ou anneau translucide, liseré lumineux, balayage facultatif */
const S3DSH={vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'precision mediump float;uniform vec3 col;uniform float a;uniform float r0;uniform float sw;uniform float sa;uniform float rim;uniform float fl;varying vec2 vP;void main(){float r=length(vP);if(r>1.||r<r0)discard;float al=(fl>.5?a:a*(.45+.55*r))+rim*a*3.*smoothstep(.93,1.,r)+rim*a*1.5*(1.-smoothstep(r0,r0+.04,r))*step(.001,r0);if(sw>0.){float an=atan(vP.y,vP.x);float d=mod(sa-an,6.2831853);al+=sw*exp(-d*2.4)*(.35+.65*r);}gl_FragColor=vec4(col,min(al,.85));}'};
function s3dSurf(key,x,y,r,col,a,o){o=o||{};const m=v3Pool('S'+key,()=>{const g=new THREE.CircleGeometry(1,120),mt=new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(col)},a:{value:a},r0:{value:0},sw:{value:0},sa:{value:0},rim:{value:1},fl:{value:0}},vertexShader:S3DSH.vertexShader,fragmentShader:S3DSH.fragmentShader,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),q=new THREE.Mesh(g,mt);q.rotation.x=Math.PI/2;q.renderOrder=1;q.frustumCulled=false;return q});
 const u=m.material.uniforms;u.col.value.set(col);u.a.value=a;u.r0.value=o.r0||0;u.sw.value=o.sw||0;u.sa.value=o.sa||0;u.rim.value=o.rim===undefined?1:o.rim;u.fl.value=o.fl?1:0;m.position.set(x,o.h||.04,y);m.scale.set(r,r,1);return m}
/* faisceau : cône translucide de l'antenne vers la piste, avec son axe */
let S3DB=null;
function s3dBeam(x0,h0,y0,x1,h1,y1,col,w){if(!S3DB)S3DB=new THREE.CylinderGeometry(1,.06,1,12,1,true);const m=v3Pool('Sb',()=>{const q=new THREE.Mesh(S3DB,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));q.frustumCulled=false;q.renderOrder=2;return q});
 m.material.color.set(col);const A=new THREE.Vector3(x0,h0,y0),B=new THREE.Vector3(x1,h1,y1),dv=B.clone().sub(A),L=dv.length();if(L<1e-4){m.visible=false;return}m.position.copy(A).addScaledVector(dv,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dv.multiplyScalar(1/L));m.scale.set(w,L,w);s3dSeg(x0,h0,y0,x1,h1,y1,col,.55)}
/* croix jaune d'interception, posée quand l'animation de l'intercepteur arrive (ou, sans animation, à l'issue du moteur) */
function s3dX(x,y,h,n){if(n===undefined||n===null||n==='')n='x'+S3D.xs.size;S3D.xs.set(String(n),{x,y,h,t0:S.t})}
function s3dCross(x,y,h,s,op){const c=S3D.gold;s3dSeg(x-s,h,y-s,x+s,h,y+s,c,op);s3dSeg(x-s,h,y+s,x+s,h,y-s,c,op);if(h>s*.5){s3dSeg(x,h,y,x,.1,y,c,op*.45);const t2=s*.55;s3dSeg(x-t2,.1,y-t2,x+t2,.1,y+t2,c,op*.6);s3dSeg(x-t2,.1,y+t2,x+t2,.1,y-t2,c,op*.6)}}
/* défenseur qui engagera la piste : même critère que stepCombat (radar actif, réserve de défense, à portée d'interception) ; le plus proche */
function s3dDef(m){let b=null,bd=RNG.icp;for(const u of S.units){if(u.x===undefined||!usable(u)||u.active===false||!((u.def||0)>0))continue;const d=dist(u,m);if(d<bd){bd=d;b=u}}return b}
/* pistes adverses connues du joueur : missiles rouges en vol, pistes d'essaim ou de salve détectées */
function s3dHost(){const L=[];S.mis.forEach(m=>{if(m.side==='r')L.push({o:m,k:'trk',n:m.n})});S.crises.forEach(c=>{if(c.closed||!c.tracks||(c.type!=='swarm'&&c.type!=='salvo'))return;c.tracks.forEach(q=>{if(q.det&&q.x!==undefined&&!q.dead&&!q.gone)L.push({o:q,k:c.salvo?'trk':'dr',n:q.n})})});return L}
/* ----- couches de la vue, une fois par image, juste avant les effets v56 ----- */
function s3dLayers(X){const{A,tx,ty,sc,aS,raid,Rm,its}=X,rm=reduced(),hT=V3D.alt.trk*aS,near=(o,r)=>o&&o.x!==undefined&&Math.hypot(o.x-tx,o.y-ty)<r,sa=rm?0:S.t*Math.PI*2/4;
 /* 1. surfaces de l'unité suivie : capteur (balayage si le radar émet), écoute, bande d'interception pendant un raid */
 if(A&&UT[A.type]&&S.units.includes(A)){const Q=uRanges(A),vz=A===S.sel&&umCtl(A);for(const q of Q){if(q.tac)continue;
   /* v59 : disque de vision plein, projeté sur la mer (ellipse à l'écran), même rayon qu'en 2D ; Vision et Détection règlent l'affichage seul */
   if(q.k==='sen'){if(vz&&!DISP.vision)continue;s3dSurf('sen',A.x,A.y,q.r,vz?VIS.line:q.c,vz?VIS.a3:.035,{sw:A.active===false||rm||UT[A.type].off?0:.22,sa,rim:vz?1.6:1,fl:vz})}
   else if(q.k==='son'){if(vz&&!DISP.det)continue;s3dSurf('son',A.x,A.y,q.r,'#75C46B',.03,{h:.03})}
   else if(q.k==='icp'&&raid){s3dSurf('icp',A.x,A.y,q.r,'#F5BF54',.03,{r0:V3D.gun/q.r,h:.05});s3dSurf('gun',A.x,A.y,V3D.gun,S3D.gold,.06,{h:.055});v3Ring(A.x,A.y,V3D.gun,S3D.gold,.7,1,.06);const s=v3dProj(A.x-V3D.gun*1.15,A.y,0);if(s&&s[2])v3Txt('S3Dgun','vr',s[0],s[1],t('s3d.gun')+' · '+t('v.mi',{a:mi(V3D.gun)}),S3D.gold)}}}
 /* autres unités proches : leur bande d'interception pendant un raid, leur capteur si la couche est allumée */
 let ni=0;S.units.forEach(u=>{if(u===A||u.x===undefined||!near(u,Rm*2)||!usable(u))return;if(raid&&u.active!==false&&(u.def||0)>0&&ni<6){s3dSurf('icp'+ni,u.x,u.y,RNG.icp,'#F5BF54',.018,{r0:V3D.gun/RNG.icp,rim:.6,h:.05});ni++}});
 /* 2. faisceaux : chaque piste adverse à portée d'un défenseur est suivie par son radar, à chaque image */
 let nb=0;const H=s3dHost();for(const p of H){const m=p.o;if(!near(m,Rm*3))continue;const h=(p.k==='dr'?V3D.alt.dr:V3D.alt.trk)*aS,D=s3dDef(m);if(D&&nb<S3D.beams){const hm=8*sc;s3dBeam(D.x,hm,D.y,m.x,h,m.y,'#6AD9EF',Math.max(1.2*sc,dist(D,m)*.035));nb++;if(!rm)v3Ring(m.x,m.y,7*sc,S3D.gold,.85,1,h)}}
 /* 3. croix jaunes : issue « interceptée » du moteur ; pendant que l'animation de l'intercepteur vole, la croix attend son arrivée */
 const live=new Set(V3D.fxs.filter(f=>(f.k==='sam'||f.k==='gun')&&f.ok&&!f.end).map(f=>String(f.n)));
 (S.trkFx||[]).forEach(f=>{if(f.st!=='int')return;const k=String(f.n);if(live.has(k)||S3D.xs.has(k))return;S3D.xs.set(k,{x:f.x,y:f.y,h:hT,t0:f.until-TRKFX})});
 S3D.xs.forEach((c,k)=>{const age=S.t-c.t0;if(age>TRKFX||age<0){S3D.xs.delete(k);return}if(!near(c,Rm*3))return;s3dCross(c.x,c.y,c.h,4.5*sc+.6,.95*(1-Math.max(0,age-TRKFX*.6)/(TRKFX*.4)))});
 /* 4. lutte sous-marine : chute des bouées, câble de l'hydrophone, sonar trempé de l'hélicoptère */
 let nd=0;S.buoys.forEach(b=>{if(!near(b,Rm*2))return;const dep=b.dep||S3D.dipD,hd=-(14+Math.min(457,dep)*.25)*aS;
  if(b.bid&&b.t0!==undefined){const age=S.t-b.t0,u=S.units.find(x=>x.id===b.by),ha=(u&&V3D.alt[u.type]||110)*aS,col=b.act?'#F5BF54':'#7CF2C2';
   if(age<S3D.drop&&age>=0){const q=age/S3D.drop,h=ha*(1-q*q),c=26*sc;s3dSeg(b.x,h,b.y,b.x,h+c*1.1,b.y,col,.9);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])s3dSeg(b.x,h+c*1.1,b.y,b.x+dx*c*.8,h+c*1.6,b.y+dy*c*.8,'#EAF4FC',.7);s3dSeg(b.x-c*.8,h+c*1.6,b.y,b.x+c*.8,h+c*1.6,b.y,'#EAF4FC',.5);s3dSeg(b.x,h+c*1.6,b.y-c*.8,b.x,h+c*1.6,b.y+c*.8,'#EAF4FC',.5);return}
   if(!S3D.splash.has(b.bid)){S3D.splash.add(b.bid);if(!rm&&age<S3D.drop+2)v3Wave(b.x,b.y,'#EAF4FC',5,1.1)}
   const k=b.hw?clamp((age-S3D.drop)/Math.max(1,ASW.settle-S3D.drop)):1,z=hd*k;s3dSeg(b.x,0,b.y,b.x,z,b.y,col,.75,1);if(k>=1){const pu=rm?1:.6+.4*Math.sin(performance.now()/260+b.x);s3dSeg(b.x-8*sc,z,b.y,b.x+8*sc,z,b.y,col,pu,1);s3dSeg(b.x,z,b.y-8*sc,b.x,z,b.y+8*sc,col,pu,1);s3dSeg(b.x-5*sc,.1,b.y,b.x+5*sc,.1,b.y,col,.9);s3dSeg(b.x,.1,b.y-5*sc,b.x,.1,b.y+5*sc,col,.9);s3dSeg(b.x,.1,b.y,b.x,9*sc,b.y,col,.9)}}
  else if(b.dip){/* sonar trempé : câble de l'hélicoptère jusqu'au transducteur, surface d'écoute de la portée du moteur */const hv=S.units.find(u=>u.type==='helo'&&u.x!==undefined&&(b.ping===u.id||dist(u,b)<12));if(nd>5)return;s3dSurf('dip'+(nd++),b.x,b.y,b.r,'#75C46B',.08,{h:.035});
   if(hv){const hh=V3D.alt.helo*aS*v3Air(hv),zd=-(14+S3D.dipD*.25)*aS;s3dSeg(hv.x,hh,hv.y,hv.x,0,hv.y,'#EAF4FC',.8);s3dSeg(hv.x,0,hv.y,hv.x,zd,hv.y,'#EAF4FC',.75,1);s3dSeg(hv.x-4*sc,zd,hv.y,hv.x+4*sc,zd,hv.y,'#75C46B',.9,1);s3dSeg(hv.x,zd,hv.y-4*sc,hv.x,zd,hv.y+4*sc,'#75C46B',.9,1)}
   const s=v3dProj(b.x,b.y,-(14+S3D.dipD*.25)*aS);if(s&&s[2])v3Txt('S3Ddip'+Math.round(b.x),'vr',s[0]+14,s[1]+10,t('s3d.dip',{a:mi(b.r)}),'#75C46B')}});
 /* cible désignée d'un ordre en cours : couloir pointillé jusqu'au point visé (trajets, bouées, torpilles d'aéronef) */
 S.units.forEach(u=>{if(u.x===undefined||!near(u,Rm*1.5)||!u.task||!u.task.z)return;const z=u.task.z;s3dSeg(u.x,.12,u.y,z.x,.12,z.y,'#F5BF54',.35);v3Ring(z.x,z.y,4*sc+1,'#F5BF54',.7,1,.08)})}
/* effets supplémentaires à partir des événements du moteur (appel depuis v3dFx) */
function s3dFx(k,d){if(!V3D.G||!S||S.over||reduced())return;if(k==='helo'&&d.p&&d.h){v3Wave(d.p.x,d.p.y,'#6AD9EF',6,1.2);v3Lab(d.p.x,d.p.y,t('s3d.helo',{a:d.h.id}),'#6AD9EF',3)}else if(k==='heloBack'&&d.h){const p=d.p||d.h;v3Wave(p.x,p.y,'#6AD9EF',5,1);v3Lab(p.x,p.y,t('s3d.heloB',{a:d.h.id}),'#6AD9EF',3)}}
/* état de la vue dans la bannière : menu d'ordres ouvert, temps arrêté */
function s3dTag(){const m=$('ctxm'),mo=m&&!m.hidden&&m.style.display!=='none';return !S.running?' · <b>'+t(mo?'s3d.pmenu':'s3d.pause')+'</b>':mo?' · <b>'+t('s3d.menu')+'</b>':''}
/* ----- mini-carte : terre et mer de la grille du jeu, objets affichés, emprise de la vue ----- */
function s3dLand(){if(S3D.landTh===thId&&S3D.land)return S3D.land;const c=document.createElement('canvas'),nx=144,ny=90;c.width=nx;c.height=ny;const g=c.getContext('2d'),im=g.createImageData(nx,ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const s=seaAt((i+.5)*W/nx,(j+.5)*H/ny),q=(j*nx+i)*4;im.data[q]=s?5:40;im.data[q+1]=s?27:62;im.data[q+2]=s?43:74;im.data[q+3]=255}g.putImageData(im,0,0);S3D.land=c;S3D.landTh=thId;return c}
function s3dMini(its){let c=S3D.mini;if(!c){c=S3D.mini=document.createElement('canvas');c.id='s3dm';c.setAttribute('aria-hidden','true');$('mapw').appendChild(c)}
 const ph=s3dPhone(),w=ph?104:176,h=Math.round(w*H/W),v=vc(),pr=Math.min(2,window.devicePixelRatio||1),L=$('left'),lr=!ph&&L&&!L.hidden?L.getBoundingClientRect().right-$('mapw').getBoundingClientRect().left:0;if(ph&&v.h<380){c.hidden=true;return}if(c.width!==Math.round(w*pr)){c.width=Math.round(w*pr);c.height=Math.round(h*pr);c.style.width=w+'px';c.style.height=h+'px'}
 c.hidden=false;c.style.left=(ph?8:Math.max(8,lr+12,2*v.cx-v.w+12))+'px';c.style.bottom=(ph?8:14)+'px';const now=performance.now();if(now-S3D.miniT<160)return;S3D.miniT=now;
 const g=c.getContext('2d'),kx=w/W*pr,ky=h/H*pr;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(s3dLand(),0,0,c.width,c.height);
 g.lineWidth=1*pr;for(const k of S.crises){if(k.closed||k.silent||!k.zone||hid(k))continue;g.strokeStyle='#F5BF54';g.beginPath();g.arc(k.zone.x*kx,k.zone.y*ky,Math.max(2*pr,k.zone.r*kx),0,7);g.stroke()}
 for(const it of its){const col=V3D.col[it.c.affiliation]||V3D.col.unknown;g.fillStyle=col;const s=it.kd==='u'?2.4*pr:1.6*pr;g.fillRect(it.x*kx-s/2,it.y*ky-s/2,s,s)}
 const P=[[0,0],[v.w,0],[v.w,v.h],[0,v.h]].map(([a,b])=>s3dW(a,b));if(P.every(Boolean)){g.strokeStyle='#EAF4FC';g.globalAlpha=.85;g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*kx,p[1]*ky));g.closePath();g.stroke();g.globalAlpha=1}
 const A=V3D.anchor;if(A&&A.x!==undefined){g.strokeStyle='#6AD9EF';g.beginPath();g.arc(A.x*kx,A.y*ky,3.5*pr,0,7);g.stroke()}}
/* ----- commandes de caméra sur ordinateur : tourner, recentrer ; au doigt, la rotation se fait en tournant deux doigts ----- */
function s3dCtl(){const z=$('zoom');if(!z)return;let e=S3D.ctl;if(e&&e.dataset.lang!==LANG){S3D.ctl.forEach(b=>b.remove());e=S3D.ctl=null}
 if(!e){e=S3D.ctl=[['l','⟲','s3d.rotL'],['c','⌖','s3d.ctr'],['r','⟳','s3d.rotR']].map(([k,g,lb])=>{const b=document.createElement('button');b.className='btn s3dc';b.dataset.s3d=k;b.textContent=g;b.title=b.ariaLabel=t(lb);b.addEventListener('click',ev=>{ev.stopPropagation();if(k==='c')v3dCenter();else{v3dGesture();V3D.az+=(k==='l'?1:-1)*Math.PI/8;D()}});return b});e.dataset={lang:LANG};const ref=$('v3dBtn');let at=ref?ref.nextSibling:null;e.forEach(b=>z.insertBefore(b,at))}
 const show=!s3dPhone()&&!matchMedia('(pointer:coarse)').matches;e.forEach(b=>{b.hidden=!show})}
function s3dHide(){if(S3D.mini)S3D.mini.hidden=true;if(S3D.ctl)S3D.ctl.forEach(b=>{b.hidden=true});S3D.xs.clear()}
/* contexte WebGL perdu : la vue s'arrête et la carte 2D reprend ; le joueur est prévenu une fois */
function s3dLost(){s3dHide();if(!S3D.lostMsg){S3D.lostMsg=true;hintT=t('s3d.lost');D()}}
function s3dState(){return{ortho:!!(V3D.G&&V3D.G.cm.isOrthographicCamera),out:V3D.out,xs:[...S3D.xs].map(([k,c])=>[k,+c.x.toFixed(1),+c.y.toFixed(1)]),beams:V3D.G&&V3D.G.pool.Sb?V3D.G.pool.Sb.filter(o=>o.visible).length:0,surf:V3D.G?Object.keys(V3D.G.pool).filter(k=>k[0]==='S'&&k!=='Sb').filter(k=>V3D.G.pool[k].some(o=>o.visible)):[],mini:!!(S3D.mini&&!S3D.mini.hidden),ctl:!!(S3D.ctl&&S3D.ctl.some(b=>!b.hidden)),splash:S3D.splash.size}}
{const st=document.createElement('style');st.textContent=`#s3dm{position:absolute;z-index:3;border:1px solid #2A4559;background:#030C15;border-radius:3px;pointer-events:none;image-rendering:pixelated}
`;document.head.appendChild(st)}
Object.assign(I18N.fr,{'s3d.gun':'Défense rapprochée (affichage)','s3d.dip':'Sonar trempé · {a} milles','s3d.helo':'{a} décolle','s3d.heloB':'{a} se pose','s3d.menu':'MENU','s3d.pause':'PAUSE','s3d.pmenu':'PAUSE — MENU','s3d.lost':'Vue 3D interrompue : retour à la carte.','s3d.ctl':'Caméra de la vue 3D','s3d.rotL':'Tourner la vue à gauche','s3d.rotR':'Tourner la vue à droite','s3d.ctr':'Recentrer la vue (C)',
 'v3d.leg':'Vue rapprochée 3D : au-delà du zoom détaillé, l’unité navale ou aérienne sélectionnée apparaît en modèle, sous une caméra orthographique inclinée. Les modèles ne sont pas à l’échelle ; les distances et les portées restent exactes, partout à l’écran. Surfaces translucides : capteur (balayage si le radar émet), écoute, bande d’interception pendant un raid. Un faisceau relie chaque piste adverse au radar qui l’engagera ; une croix jaune marque chaque interception. Le clic et le clic droit donnent les mêmes ordres que sur la carte. Dans cette vue, le temps passe à ×¼ ; on en sort en dézoomant sous le seuil de sortie.'});
Object.assign(I18N.en,{'s3d.gun':'Close-in defence (display)','s3d.dip':'Dipping sonar · {a} miles','s3d.helo':'{a} lifts off','s3d.heloB':'{a} lands','s3d.menu':'MENU','s3d.pause':'PAUSE','s3d.pmenu':'PAUSE — MENU','s3d.lost':'3D view stopped: back to the map.','s3d.ctl':'3D view camera','s3d.rotL':'Rotate the view left','s3d.rotR':'Rotate the view right','s3d.ctr':'Recentre the view (C)',
 'v3d.leg':'Close 3D view: beyond the detailed zoom, the selected naval or air unit appears as a model, under a tilted orthographic camera. Models are not to scale; distances and ranges stay exact everywhere on screen. Translucent surfaces: sensor (sweep when the radar emits), listening, interception band during a raid. A beam links each hostile track to the radar that will engage it; a yellow cross marks each interception. Click and right-click give the same orders as on the map. In this view, time runs at ×¼; zoom out below the exit threshold to leave.'});
