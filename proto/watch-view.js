/* Veille satellitaire. La carte et la scène lisent le même filtre de connaissance.
   Les coordonnées d'affichage, les boîtes de texte et la caméra ne sont pas sérialisées. */
const WatchView=(()=>{
 const mint='#87f6ce',cyan='#79d9ee',amber='#ffc479';
 let canvas,ctx,tiles,tex,background,cacheKey='',modelCache,icons=[],boxes=[],phase=0;
 const xy=o=>Number.isFinite(o?.x)&&Number.isFinite(o?.y);
 const known=o=>{
   if(!o)return null;
   if(S.units.includes(o))return xy(o)&&!o.aboard?o:null;
   if(S.ships.includes(o))return o.gone?null:o.visible?o:o.seen&&xy(o.last)?o.last:null;
   if(S.crises.includes(o))return o.silent||o.closed||hid(o)?null:o.type==='incursion'?o.ic?.est||null:o.zone;
   if(o===S.convoy||o.hcs||S.signals.includes(o))return xy(o)?o:null;
   return null;
 };
 function items(){
   if(!S||S.over||HOME)return [];
   const l=Watch.layer;
   return fzItems('detail').filter(i=>{
     if(!xy(i))return false;
     if(i.kd==='c')return l.contacts&&!hid(i.o)&&!i.o.silent;
     if(i.kd==='s')return i.o.visible&&(i.c.affiliation==='neutral'?l.traffic:l.contacts);
     return i.kd==='u'||l.traffic;
   });
 }
 function ground(){
   if(tex?.id===thId)return;
   const cur=tex={id:thId};
   reliefData(thId,d=>{
     if(!d||cur!==tex)return;
     const c=document.createElement('canvas'),w=c.width=d.gw,h=c.height=d.gh;
     const q=c.getContext('2d'),im=q.createImageData(w,h),a=im.data,Ht=d.H;
     for(let j=0;j<w*h;j++){
       const z=Ht[j],dx=Ht[Math.max(0,j-1)]-Ht[Math.min(j+1,Ht.length-1)],dy=Ht[Math.max(0,j-w)]-Ht[Math.min(j+w,Ht.length-1)];
       const light=Math.tanh((dx+dy)/460),level=Math.exp(-Math.abs(z)*.00055),grain=((j*97^j*85>>>2)%23)/23;
       const contour=Number(Math.floor(z/420)!==Math.floor((Ht[j+1]||z)/420));
       const v=z>0?16*light+z*.006:7*light+2*contour;
       a.set([z>0?31+v:5+v*.45+level*5,z>0?56+v:24+level*28+v+grain*2,z>0?65+v:39+level*27+v+grain*3,255],j*4);
     }
     q.putImageData(im,0,0);cur.c=c;cacheKey='';
   });
 }
 function base(){
   if(!canvas){
     canvas=document.createElement('canvas');canvas.id='watch-plot';canvas.setAttribute('aria-hidden','true');
     mapw.append(canvas);ctx=canvas.getContext('2d');
   }
   canvas.hidden=false;
   if(V3D.k>=1){g.clearRect(0,0,cv.width,cv.height);return}
   const v=vc(),z=cam.z,l=Watch.layer;ground();
   const key=[thId,cv.width,cv.height,cam.x,cam.y,z,l.depth,dpr].join('/');
   if(cacheKey!==key){
     cacheKey=key;const q=background||(background=document.createElement('canvas').getContext('2d'));
     q.canvas.width=cv.width;q.canvas.height=cv.height;
     q.fillStyle='#061521';q.fillRect(0,0,cv.width,cv.height);
     q.setTransform(dpr*z,0,0,dpr*z,dpr*(v.cx-cam.x*z),dpr*(v.cy-cam.y*z));
     if(l.depth&&tex.c){q.globalAlpha=.94;q.drawImage(tex.c,0,0,W,H);q.globalAlpha=1}
     const V=vecOf(thId);
     if(V){
       q.fillStyle=l.depth&&tex.c?'#36566188':'#1c3442';q.fill(V.pLand,'evenodd');
       q.lineWidth=6/z;q.strokeStyle='#7edce812';q.stroke(V.pLand);
       q.lineWidth=1.15/z;q.strokeStyle='#81bdc5a6';q.stroke(V.pLand);
       q.lineWidth=.8/z;q.strokeStyle='#88c3d459';q.stroke(V.pBord);
       q.strokeStyle='#91ddea24';q.stroke(V.pGrat);
     }
     // Repères hexagonaux du théâtre, fixés au sol, sans effet sur la navigation.
     const r=24,h=r*Math.sqrt(3);
     q.beginPath();
     for(let i=0;i<42;i++)for(let j=-1;j<24;j++){
       let x=i*1.5*r,y=h*(j+.5*(i%2));
       q.moveTo(x-r,y);q.lineTo(x-r/2,y-h/2);q.lineTo(x+r/2,y-h/2);q.lineTo(x+r,y);
     }
     q.lineWidth=.7/z;q.strokeStyle='#8cd3f016';q.stroke();
     q.setTransform(1,0,0,1,0,0);let fade=q.createRadialGradient(cv.width/2,cv.height/2,cv.height*.23,cv.width/2,cv.height/2,cv.width*.61);
     fade.addColorStop(0,'rgba(2,9,15,0)');fade.addColorStop(1,'rgba(2,9,15,.53)');q.fillStyle=fade;q.fillRect(0,0,cv.width,cv.height);
   }
   g.setTransform(1,0,0,1,0,0);g.drawImage(background.canvas,0,0);
 }
 const project=(x,y,h=0)=>V3D.on&&V3D.G?.w?v3dProj(x,y,h):toScr(x,y);
 const overlap=(a,b)=>a.x+a.w+4>b.x&&a.x<b.x+b.w+4&&a.y+a.h+3>b.y&&a.y<b.y+b.h+3;
 function paint(){
   if(!canvas)return;
   if(!S||S.over||HOME){stop();return}
   if(canvas.width!==cv.width||canvas.height!==cv.height){canvas.width=cv.width;canvas.height=cv.height}
   const q=ctx,v=vc(),l=Watch.layer,near=V3D.on&&V3D.k>.45,metric=Watch.scale;
   q.setTransform(dpr,0,0,dpr,0,0);q.clearRect(0,0,v.w,v.h);icons=[];boxes=[];
   if(Watch.cine){captureFrame();return}
   const o=project(0,0),e=project(1,0),n=project(0,1);
   const p=(x,y)=>[o[0]+x*(e[0]-o[0])+y*(n[0]-o[0]),o[1]+x*(e[1]-o[1])+y*(n[1]-o[1])];
   const leg=(a,b,c,alpha=1,width=1,dash=[])=>{
     q.beginPath();q.moveTo(...a);q.lineTo(...b);q.setLineDash(dash);q.lineWidth=width;q.globalAlpha=alpha;q.strokeStyle=c;q.stroke();q.globalAlpha=1;q.setLineDash([]);
   };
   const circle=(a,r,c,f=.06,stroke=.55,dash=[])=>{
     if(!xy(a)||!(r>0))return;const [x,y]=p(a.x,a.y);
     q.save();q.translate(x,y);q.beginPath();q.ellipse(0,0,r*Math.hypot(e[0]-o[0],n[0]-o[0]),r*Math.hypot(e[1]-o[1],n[1]-o[1]),0,0,Math.PI*2);
     q.globalAlpha=f;q.fillStyle=c;q.fill();q.setLineDash(dash);q.strokeStyle=c;q.globalAlpha=stroke;q.lineWidth=1.35;q.stroke();q.restore()
   };
   const path=(a,c,alpha=.7,dash=[6,5],w=1.4)=>{
     let prev=null;for(const u of a){const x=Array.isArray(u)?u[0]:u.x,y=Array.isArray(u)?u[1]:u.y;
       if(!Number.isFinite(x+y))continue;const b=p(x,y);if(prev)leg(prev,b,c,alpha,w,dash);prev=b}
   };
   const labels=[],labelsAt=(x,y,str,col,priority,rad=12,sub='')=>labels.push({x,y,str,col,priority,rad,sub});
   const occupied=(x,y,w,h)=>boxes.push({x,y,w,h});
   const b=mapw.getBoundingClientRect();
   for(const a of document.querySelectorAll('#wt-panel:not([hidden]),#wt-card:not([hidden]),#wt-tools,#wt-brief:not([hidden]),#wt-alert:not([hidden]),#wt-foot,#wt-bar,#right:not([hidden]),#um:not([hidden]),#left')){
     if(a.offsetWidth){const t=a.getBoundingClientRect();occupied(t.left-b.left,t.top-b.top,t.width,t.height)}
   }
   if(!near)for(const [i,[x,y]] of LABELS.entries()){
     const k=TH.lp?.[i],d=k&&S.dip?.parts[k],name=I18N[LANG].map[i];
     if(name)labelsAt(...p(x,y),name.toLocaleUpperCase(),l.dip&&d?(d.rel>=60?mint:amber):'#9ab6c1',0,0,l.dip&&d?t('hud.coal')+'  '+Math.round(d.rel):'')
   }
   if(l.wx)for(const a of S.clouds){
     const [x,y]=p(a.x,a.y),r=a.r*cam.z;if(!(r>0)||x+r<0||y+r<0||x-r>v.w||y-r>v.h)continue;
     q.save();q.translate(x,y);q.scale(1,near?Math.cos(V3D.tilt):1);const cl=q.createRadialGradient(0,0,1,0,0,r);
     cl.addColorStop(0,a.dense?'#b4d2ec45':'#b4d2ec20');cl.addColorStop(1,'#93b7c800');q.fillStyle=cl;q.fillRect(-r,-r,r*2,r*2);q.restore()
   }
   if(l.sites){
     for(const a of CABLES)path(a.pts,a.hp<60?amber:'#5cc4d9',.58,[9,3,2,3],1.3);
     for(const a of SITES){
       const [x,y]=p(a.x,a.y),c=a.hp<60?amber:'#a0c8d8';q.fillStyle='#081921';q.strokeStyle=c;q.lineWidth=1.4;q.fillRect(x-6,y-6,12,12);q.strokeRect(x-6,y-6,12,12);
       q.fillStyle=c;q.fillRect(x-2,y-2,4,4);occupied(x-7,y-7,14,14);labelsAt(x,y,t('site.'+a.id),c,1)
     }
   }
   if(l.dip&&S.excl)circle(S.excl,S.excl.r||75,'#bfacff',.06,.8,[7,5]);
   if(l.traffic)for(const a of Object.values(laneCache))if(a)path(a,'#91bacb',.26,[2,6]);
   if(l.traffic)for(const a of S.air)if(xy(a)){const [x,y]=p(a.x,a.y);leg([x-3,y],[x+3,y],cyan,.5,2);leg([x,y-3],[x,y+3],cyan,.5,2)}
   if(l.objectives){
     for(const a of S.objs){if(a.st||a.ph>S.phaseI||!a.zone)continue;const z=a.zone;circle(z,z.r,mint,.055,.8,[8,5]);
       labelsAt(...p(z.x,z.y),objText(a),mint,4,10)}
     for(const a of S.crises)if(!a.closed&&!a.silent&&!hid(a)&&a.zone&&a.type!=='sub'){
       const z=a.zone;circle(z,z.r,amber,.05,.78,[4,5]);labelsAt(...p(z.x,z.y),a.title,amber,5,12)
     }
   }
   if(l.prob){
     for(const z of S.signals)if(!z.lock)circle(z,z.r,amber,.08,.75,[5,6]);
     for(const c of S.crises)if(c.type==='sub'&&!c.closed&&!c.silent&&!hid(c)&&c.zone){
       const D=c.dt;
       if(!near&&D&&D.n&&D.p?.length){
         const N=D.n*D.n,values=Array.from({length:N},(_,i)=>(D.p[i]||0)+(D.p[i+N]||0));
         const mx=Math.max(.0000001,...values);
         q.fillStyle=amber;
         values.forEach((value,i)=>{if(value<mx*.05)return;q.globalAlpha=.4*value/mx;
           const [x,y]=p(D.x0+i%D.n*D.g,D.y0+Math.floor(i/D.n)*D.g);
           q.fillRect(x,y,D.g*cam.z,D.g*cam.z)});q.globalAlpha=1
       }
       circle(c.zone,c.zone.r,amber,.04,.8,[4,5]);
     }
     for(const s of S.ships)if(!s.visible&&!s.gone&&s.seen&&s.last&&S.t-s.last.t<70&&(s.ais?l.traffic:l.contacts)){
       circle(s.last,6+(S.t-s.last.t)*(s.v||6)*.7,'#b3c2d8',.03,.65,[3,6]);labelsAt(...p(s.last.x,s.last.y),s.id+'  ·  '+Math.ceil(S.t-s.last.t)+' s','#b3c2d8',3)}
   }
   if(l.sensors){
     const u=S.sel;if(S.units.includes(u)&&xy(u)&&!u.aboard&&usable(u)){
       for(const r of uRanges(u)){
         if(r.tac)continue;
         if(r.k==='sen'&&DISP.vision)circle(u,r.r,cyan,near?.085:.14,.78);
         if(['son','act','id'].includes(r.k)&&DISP.det)circle(u,r.r,mint,.018,.58,r.k==='son'?[]:[4,6])
       }
     }
     for(const a of S.buoys)circle(a,a.r,mint,.03,.5,[2,3])
   }
   if(l.routes)for(const u of S.units){
     if(!xy(u)||u.aboard)continue;
     const pts=u.path||[];if(pts.length){
       path([u,...pts],mint,u===S.sel?1:.6,[7,5],1.7);
       const [x,y]=p(pts.at(-1).x,pts.at(-1).y);q.beginPath();q.arc(x,y,5,0,7);q.strokeStyle=mint;q.stroke()
     }
     if(u.patrol?.length)path([...u.patrol,u.patrol[0]],cyan,.45,[2,6])
   }
   if(patrolEdit?.pts)path([patrolEdit.u,...patrolEdit.pts],amber,1);
   if(l.routes&&S.convoy?.path?.length)path([S.convoy,...S.convoy.path],cyan,.67,[10,6]);
   if(!near&&l.contacts)for(const m of projList()){
     if(!xy(m))continue;const [x,y]=p(m.x,m.y);q.fillStyle=amber;q.fillRect(x-3,y-3,6,6);labelsAt(x,y,m.id||m.n||'',amber,5)
   }
   // Symboles d'abord. Toute étiquette réserve ensuite un rectangle mesuré.
   const list=items().sort((a,b)=>(b.o===S.sel)-(a.o===S.sel)||b.p-a.p);
   for(const it of list){
     const u=it.o,me=u===S.sel,own=it.kd==='u',multi=own&&Watch.multi.has(u.id);
     const hit=near?V3D.hits.find(h=>h.o===u):null,co=p(it.x,it.y);
     if(near&&!hit)continue;
     let x=hit?.sx??co[0],y=hit?.sy??co[1],sx=x,sy=y;
     if(x<-35||y<-35||x>v.w+35||y>v.h+35)continue;
     const af=fzAffOf(it.c),color=own?(u.type==='ally'?cyan:mint):FZA[af],size=me?40:32;
     if(!near){
       for(let j=0;j<90&&icons.some(a=>Math.hypot(x-a.x,y-a.y)<size/2+a.r+2);j++){
         const a=j*2.4,r=24+Math.sqrt(j+1)*22;x=sx+r*Math.cos(a);y=sy+r*Math.sin(a)
       }
       if(x!==sx)leg([sx,sy],[x,y],color,.65);
     }
     const rad=hit?Math.max(18,Math.min(hit.r,v.h*.32)):size/2;
     icons.push({x,y,r:Math.max(20,rad),u});occupied(x-rad,y-rad,rad*2,rad*2);
     if(!near||it.kd==='c'||it.c.classification==='detected'){
       const img=fzImg(fzKnownType(it.c),af);if(img.naturalWidth)q.drawImage(img,x-size/2,y-size/2,size,size)
     }
     if(me||multi){
       q.strokeStyle=color;q.lineWidth=2;
       const r=rad+6;for(let i=0;i<4;i++){q.beginPath();q.arc(x,y,r,i*Math.PI/2+.24,i*Math.PI/2+1.33);q.stroke()}
     }
     if(own&&Number.isFinite(u.hd)&&u.sp>.02){
       const t=p(it.x+Math.cos(u.hd),it.y+Math.sin(u.hd)),a=Math.atan2(t[1]-co[1],t[0]-co[0]);
       leg([x+Math.cos(a)*rad,y+Math.sin(a)*rad],[x+Math.cos(a)*(rad+27),y+Math.sin(a)*(rad+27)],color,.85,2)
     }
     const detail=own&&(me||fzFactor()>1.4),sub=detail?(me||near?cnClass(u).cls+'  ·  ':'')+unitTask(u):'';
     if(me||own||multi||af!=='neutral'||fzFactor()>1.12)labelsAt(x,y,it.lab+(own&&u.hp<100?'  '+Math.round(u.hp)+'%':''),color,me?10:it.p,rad+5,sub)
   }
   const mono='"IBM Plex Mono",monospace';
   for(const a of labels.sort((a,b)=>b.priority-a.priority)){
     const {x,y,str,col,priority,rad,sub}=a;if(!str||x<-50||y<-50||x>v.w+50||y>v.h+50)continue;
     const fs=Math.round((priority===10?16:priority===0?13:14)*metric);
     q.font=fs+'px '+mono;const w=Math.ceil(Math.max(q.measureText(str).width,q.measureText(sub).width))+18,h=fs*(sub?2.9:1.55);
     for(const [xx,yy] of [[x+rad+6,y-h/2],[x-w/2,y+rad+7],[x-w/2,y-rad-h-7],[x-w-rad-6,y-h/2],[x+rad,y+rad],[x-rad-w,y-rad-h]]){
       const r={x:xx,y:yy,w,h};if(xx<6||yy<6||xx+w>v.w-6||yy+h>v.h-6||boxes.some(b=>overlap(r,b)))continue;
       if(priority>0){q.fillStyle=priority===10?'#061b23ed':'#061720c9';q.fillRect(xx,yy,w,h);q.fillStyle=col;q.fillRect(xx,yy,2,h)}
       q.fillStyle=col;q.textBaseline='middle';q.fillText(str,xx+9,yy+fs*.8);
       if(sub){q.fillStyle='#d3e2e8';q.font=Math.round(fs*.91)+'px '+mono;q.fillText(sub,xx+9,yy+fs*2.1)}
       boxes.push({...r,text:str});break
     }
   }
   captureFrame()
 }
 function pick(x,y){
   const h=icons.filter(a=>Math.hypot(x-a.x,y-a.y)<=a.r).sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0];
   if(h)return h.u;
   const k=V3D.on?s3dW(x,y):toWorld(x,y);if(!k)return null;
   const within=z=>xy(z)&&Math.hypot(z.x-k[0],z.y-k[1])<z.r;
   return Watch.layer.objectives&&S.crises.find(c=>!c.closed&&!c.silent&&!hid(c)&&c.type!=='sub'&&within(c.zone))||
     Watch.layer.prob&&S.signals.find(z=>!z.lock&&within(z))||null
 }
 /* Découpe des ponts pour l'échelle rapprochée. Les couleurs font partie du maillage.
    Les volumes sont des silhouettes de jeu, sans inventaire ni fonction déduite du dessin. */
 const detailed=new Map();
 function geometry(k){
   const src=v3Geo(k);
   if(!src||!['ddg','lcs','pb','cargo','arc','aux'].includes(k))return src;
   if(detailed.has(k))return detailed.get(k);
   const shapes=[src.b.f],tones=[0xffffff];
   const block=(x,y,z,dx,dy,dz,paint,tilt=0)=>{
     const g=new THREE.BoxGeometry(dx,dy,dz);if(tilt)g.rotateZ(tilt);
     shapes.push(g.translate(x,y,z));tones.push(paint)
   };
   const taper=(x,y,z,r1,r2,h,paint)=>{
     shapes.push(new THREE.CylinderGeometry(r1,r2,h,12).translate(x,y,z));tones.push(paint)
   };
   const dark=0x456279,light=0xe0f3f5,blue=0x99b0bc,glass=0x25445d,white=0xfafffc;
   const ship=k==='ddg'||k==='lcs',civil=k==='cargo',service=k==='arc'||k==='aux';
   const H=civil||service?.066:.05,B=k==='ddg'?.0625:k==='pb'?.085:k==='arc'?.08:.075;
   for(const side of [-1,1]){
     block(-.144,H+.001,side*(B-.004),.54,.003,.003,light);
     block(-.144,H-.009,side*B,.54,.003,.001,dark);
     for(let j=0;j<20;j++){
       const x=-.398+j*.027;
       block(x,H-.017,side*(B+.00045),.009,.004,.0015,j%5===1?0xffdda8:glass);
       if(j%2===0)block(x,H+.005,side*(B-.004),.0015,.009,.0015,light)
     }
     block(-.146,H+.009,side*(B-.004),.526,.0014,.0014,light)
   }
   if(ship){
     const x=k==='ddg'?.192:.107,roof=k==='ddg'?.1055:.12,mast=k==='ddg'?.16:.05;
     block(x,roof+.001,0,.088,.006,.121,blue);
     block(x,roof+.013,0,.078,.02,.094,light);
     block(x,roof+.024,0,.084,.004,.106,white);
     for(let j=-4;j<=4;j++)block(x+.0396,roof+.015,j*.0098,.002,.009,.008,glass);
     for(const side of [-1,1]){
       for(let j=0;j<6;j++)block(x+.03-j*.011,roof+.015,side*.0478,.009,.009,.002,glass);
       block(x+.02,roof+.022,side*.056,.03,.004,.013,light);
       block(-.035,.069,side*(B-.01),.044,.013,.012,0xfab060);
       block(-.035,.078,side*(B-.01),.035,.004,.009,white);
       taper(mast-.006,.189,side*.032,.001,.002,.045,light);
       taper(mast-.056,roof+.017,side*.026,.008,.01,.025,light);
       for(let j=0;j<5;j++)block(-.207+.018*j,.078,side*.0458,.012,.014,.002,dark)
     }
     block(mast,.163,0,.018,.004,.095,blue);
     block(mast,.189,0,.021,.005,.058,light);
     taper(mast,.18,0,.009,.026,.067,blue);
     taper(mast,.23,0,.0013,.002,.051,light);
     if(k==='ddg'){
       for(const x of [-.1,0]){
         block(x-.006,.136,0,.052,.009,.055,dark,.2);
         block(x-.006,.141,0,.038,.004,.038,glass,.2)
       }
       block(-.17,.102,0,.154,.005,.088,blue);
       block(-.214,.111,0,.053,.015,.066,light);
       block(-.219,.12,0,.045,.002,.05,dark)
     }
     const h=.0578;
     block(-.374,h,0,.202,.003,.097,0x80939e);
     for(let j=0;j<24;j++){
       const a=j*Math.PI/12,g=new THREE.BoxGeometry(.0103,.0015,.0021);
       shapes.push(g.rotateY(-a).translate(-.373-.037*Math.sin(a),h+.002,Math.cos(a)*.037));tones.push(white)
     }
     for(const d of [-1,1])block(-.373,h+.002,.011*d,.037,.0017,.003,white);
     block(-.373,h+.002,0,.003,.002,.023,white);
     block(.27,H+.001,0,.056,.003,.058,blue);
     for(const dx of [.408,.43])taper(dx,H+.005,0,.005,.006,.008,dark)
   }else if(civil){
     const palette=[0x88afbb,0xb0684c,0x51687b,0x96a6a4,0xd7ae86];
     for(let i=0;i<3;i++)for(let j=-2;j<=2;j++){
       block(.22-.17*i,.105,j*.021,.134,.023,.019,palette[(i+j+5)%5])
     }
     block(-.38,.165,0,.14,.012,.134,glass);block(-.38,.173,0,.14,.004,.14,white)
   }else{
     const x=service?k==='arc'?.22:-.3:-.02,y=service?.151:.096;
     block(x,y,0,.125,.009,B*1.7,glass);block(x,y+.008,0,.134,.006,B*1.75,white);
     for(let j=-1;j<=1;j++)block(.32,H+.005,j*.017,.06,.008,.014,blue)
   }
   const mesh=v3Merge(shapes),colors=[];
   shapes.forEach((g,i)=>{
     const a=new THREE.Color(tones[i]),n=g.index?.count||g.attributes.position.count;
     for(let j=0;j<n;j++)colors.push(a.r,a.g,a.b);
     if(i)g.dispose()
   });
   mesh.f.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
   const dst={...src,b:mesh};detailed.set(k,dst);return dst
 }

 /* Matériaux spécifiques à la vue de commandement, sans modification des maillages du moteur. */
 function finish(col,alpha,under){
   const key='watch:'+col+':'+alpha+':'+under;
   if(V3D.mats[key])return V3D.mats[key];
   const ghost=!!under||alpha<.9;
   return V3D.mats[key]=new THREE.ShaderMaterial({
     uniforms:{tint:{value:new THREE.Color(col)},alpha:{value:under?.56:alpha}},
     vertexColors:true,vertexShader:`varying vec3 normalV;varying vec3 pos;varying vec3 pigment;
       void main(){pos=position;pigment=color;normalV=normalize(normalMatrix*normal);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec3 normalV;varying vec3 pos;varying vec3 pigment;
       uniform vec3 tint;uniform float alpha;
       void main(){
         vec3 n=normalize(normalV);if(!gl_FrontFacing)n=-n;
         vec3 L=normalize(vec3(-.6,.68,.58));
         float diffuse=max(0.,dot(n,L));
         float rim=pow(1.-abs(n.z),2.);
         vec3 metal=mix(vec3(.29,.37,.40),tint,.21);
         float deck=smoothstep(.04,.053,pos.y);
         vec3 c=metal*(.35+.65*deck)*(.42+diffuse*.94)+rim*tint*.21;
         c+=vec3(.18,.22,.21)*pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),14.);
         c+=tint*.45*(1.-smoothstep(.0,.004,abs(pos.y-.013)));
         gl_FragColor=vec4(c*pigment,alpha);
         #include <colorspace_fragment>
       }`,
     side:THREE.DoubleSide,transparent:ghost,depthWrite:!ghost,depthTest:!under,
     polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1
   });
 }
 function lengthPx(z,v){
   // La taille à l'écran est un choix de lecture. Les distances restent celles de S.
   const detail=clamp((z-12)/34);
   return clamp(FZLEN*z+Math.pow(detail,1.6)*Math.min(v.h*.47,v.w*.29),28,v.h*.65)
 }

 /* Matériau de l'océan. Les vagues sont décoratives et le couvert nuageux est lu dans S. */
 const ocean=`
 precision highp float;
 uniform float t; uniform sampler2D mask;uniform float hm; uniform float wx;
 uniform vec4 hull;uniform vec2 motion;uniform float chart;uniform vec2 ctr;uniform float rad;varying vec3 vW;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 float wave(vec2 p){
   mat2 rot=mat2(.84,.54,-.54,.84);
   float a=.52;float y=0.;
   for(int i=0;i<3;i++){y+=a*noise(p);p=rot*p*2.15;a*=.47;}return y;
 }
 void main(){
   vec2 p=vW.xz;
   if(hm>.5&&p.x>0.&&p.x<1440.&&p.y>0.&&p.y<900.&&texture2D(mask,vec2(p.x/1440.,1.-p.y/900.)).r>.5)discard;
   float n=wave(p*vec2(1.65,4.4)+vec2(.17*t,.28*t));
   float r=wave(p*vec2(.15,.43)-vec2(.08*t,.05*t));
   float spec=pow(clamp(n*.96+r*.47,0.,1.),9.);
   vec3 c=mix(vec3(.001,.008,.019),vec3(.014,.059,.087),r);
   c+=vec3(.06,.12,.14)*spec+vec3(.005,.009,.012)*n;
   float foam=smoothstep(.72,.88,n)*(.075+.11*wx);
   c+=vec3(foam*.5,foam*.9,foam);
   if(hull.z>.0){
     vec2 d=(p-hull.xy)/hull.z;
     vec2 local=vec2(dot(d,motion),dot(d,vec2(-motion.y,motion.x)));
     float along=local.x,side=abs(local.y);
     float shade=1.-smoothstep(.35,1.18,length((local-vec2(.01,.058))*vec2(1.85,7.3)));
     c*=1.-shade*.64;
     float stern=-along-.44;
     float gap=abs(side-(.084+max(0.,stern)*.35));
     float wake=(1.-smoothstep(.006,.026+.046*max(0.,stern),gap))*.62;
     wake+=.87*(1.-smoothstep(.0,.082+max(0.,stern)*.054,side));
     wake*=smoothstep(-.05,.08,stern)*(1.-smoothstep(.0,1.42,stern));
     float bow=1.-smoothstep(.003,.023,abs(side-.21*(.5-along)));
     bow*=smoothstep(-.19,.4,along)*(1.-smoothstep(.4,.55,along));
     c+=hull.w*(wake+bow)*(.04+.38*smoothstep(.24,.71,n))*vec3(.67,.92,1.);
   }
   vec2 g=abs(fract(p/5.+.5)-.5)/max(fwidth(p/5.),vec2(.0001));
   c+=chart*vec3(.008,.028,.031)*(1.-min(1.,min(g.x,g.y)));
   c*=1.-.2*wx;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`;
 function sea(G,x,y){
   const m=G.sea.material;
   if(!m.userData.watch){m.userData.watch=m.fragmentShader;m.fragmentShader=ocean;m.uniforms.wx={value:0};m.uniforms.chart={value:1};m.uniforms.hull={value:new THREE.Vector4()};m.uniforms.motion={value:new THREE.Vector2()};m.needsUpdate=true}
   m.uniforms.chart.value=Watch.cine?0:1;
   const obj=V3D.objs.get(V3D.anchor);
   if(obj?.wk&&!obj.sub){
     m.uniforms.hull.value.set(obj.g.position.x,obj.g.position.z,obj.g.scale.x,obj.wk.visible?1:0);
     m.uniforms.motion.value.set(Math.cos(obj.hd),Math.sin(obj.hd))
   }else m.uniforms.hull.value.z=0;
   m.uniforms.wx.value=S.clouds.some(c=>c.dense&&Math.hypot(c.x-x,c.y-y)<c.r)?1:0;
   if(G.rel?.M)G.rel.M.mesh.scale.z=Watch.layer.depth?V3D.vs:.0001;
   if(reduced()||pzHeld()||!S.running)G.ut.value=phase;else phase=G.ut.value=S.t*.4;
 }
 // Aperçu orthographique à partir du maillage utilisé dans la scène. Aucun deuxième contexte WebGL.
 function preview(u,angle){
   const c=$('wt-sil');if(!c||!u)return;
   const mk=v3dModel({o:u,kd:'u',c:fzUnit(u)}),m=geometry(mk);
   if(!m||mk==='pin'){c.hidden=true;return}
   const token=mk+':'+angle;
   if(c.dataset.draw===token)return;c.dataset.draw=token;
   const q=c.getContext('2d'),w=c.width,h=c.height,ca=Math.cos(angle),sa=Math.sin(angle),faces=[];
   q.clearRect(0,0,w,h);
   const part=(s,p=[0,0,0])=>{
     const a=s.f.attributes.position.array;
     for(let i=0;i<a.length;i+=9){
       const f=[];
       for(let j=i;j<i+9;j+=3){
         const x=a[j]+p[0],y=a[j+1]+p[1],z=a[j+2]+p[2],d=x*sa+z*ca;
         f.push([x*ca-z*sa,-y*.83+d*.56,d*.83+y*.56])
       }
       faces.push({f,d:f.reduce((v,a)=>v+a[2],0)})
     }
   };
   part(m.b);m.m.forEach(s=>part(s,s.p));faces.sort((a,b)=>a.d-b.d);
   const pts=faces.flatMap(o=>o.f),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
   const x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);
   const z=Math.min((w-45)/(x1-x0),(h-22)/(y1-y0));
   for(const {f} of faces){
     const [a,b,d]=f,det=(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]);
     const light=Math.round(36+Math.min(1,Math.sqrt(Math.abs(det))*9)*28);
     q.beginPath();f.forEach(([x,y])=>q.lineTo(w/2+(x-(x1+x0)*.5)*z,h/2+(y-(y1+y0)*.5)*z));q.closePath();
     q.fillStyle='hsl(173 26% '+light+'%)';q.fill();q.strokeStyle='#b9ffef99';q.lineWidth=.9;q.stroke()
   }
 }
 let recorder=null,recordCanvas=null;
 function download(b,ext){
   if(!b||!b.size){Watch.notify('Capture vide','Empty capture');return}
   const url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;
   a.download='FOGLINE-'+new Date().toISOString().replace(/[:.]/g,'-')+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 function shot(w){
   const G=V3D.G;if(!V3D.on||!G||V3D.k<.99){Watch.notify('Attendez la vue 3D','Wait for the 3D view');return false}
   const h=w*9/16,rr=G.rnd,c=G.cm.clone(),size=rr.getSize(new THREE.Vector2()),pr=rr.getPixelRatio();
   try{
     c.clearViewOffset();const span=Math.min(c.right-c.left,(c.top-c.bottom)*16/9);
     c.left=-span/2;c.right=span/2;c.top=span*9/32;c.bottom=-c.top;c.updateProjectionMatrix();
     rr.setPixelRatio(1);rr.setSize(w,h,false);rr.render(G.sc,c);
     rr.domElement.toBlob(b=>download(b,'png'),'image/png');return true
   }finally{rr.setPixelRatio(pr);rr.setSize(size.x,size.y,false);rr.render(G.sc,G.cm)}
 }
 function captureFrame(){
   if(!recorder||recorder.state!=='recording'||!V3D.on)return;
   const c=$('v3d'),r=recordCanvas,scale=Math.max(r.width/c.width,r.height/c.height);
   r.getContext('2d').drawImage(c,(r.width-c.width*scale)/2,(r.height-c.height*scale)/2,c.width*scale,c.height*scale)
 }
 function record(){
   if(recorder){stop();return}
   if(!V3D.on||V3D.k<.99||!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){Watch.notify('Vue 3D ou vidéo indisponible','3D or video unavailable');return}
   const c=recordCanvas=document.createElement('canvas');c.width=1920;c.height=1080;
   const parts=[],stream=c.captureStream(30);
   const m=recorder=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:9000000});
   m.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   m.onstop=()=>{stream.getTracks().forEach(t=>t.stop());download(new Blob(parts,{type:'video/webm'}),'webm')};
   m.start(1000);captureFrame()
 }
 function stop(){if(recorder&&recorder.state!=='inactive')recorder.stop();recorder=null;recordCanvas=null}
 function reset(){
   stop();icons=[];if(canvas)canvas.hidden=true;
   const G=V3D.G,mat=G?.sea.material;
   if(mat?.userData.watch){mat.fragmentShader=mat.userData.watch;delete mat.userData.watch;mat.needsUpdate=true}
   if(G?.rel?.M)G.rel.M.mesh.scale.z=V3D.vs
 }
 return {finish,geometry,lengthPx,items,known,base,paint,sea,preview,reset,project,pick,record,stop,shot,
   get recording(){return !!recorder},get labels(){return boxes.filter(a=>a.text)},get icons(){return icons}};
})();
