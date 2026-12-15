/* Real pointer order, contact card and save/load in an isolated profile. Optional fixed-step capture. */
const {chromium}=require('playwright'),{enter}=require('./watch-paths.cjs'),fs=require('fs'),path=require('path');
const out=path.resolve(process.argv[2]||'../watch-evidence'),frames=+(process.argv[3]||0);
fs.mkdirSync(out,{recursive:true});
const state={errors:[]};
async function run(){
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:2560,height:1440}});
 p.setDefaultTimeout(75000);const ev=f=>p.evaluate(f);
 const shot=async n=>{await p.waitForTimeout(380);await p.screenshot({path:path.join(out,'FOGLINE-'+n+'.png')})};
 p.on('pageerror',e=>{console.error(e.message);state.errors.push(e.message)});
 p.on('console',e=>{if(e.type()==='error'&&/shader|webgl|three/i.test(e.text())){state.errors.push(e.text().slice(0,240));console.log(e.text().slice(0,400))}});
 try{
  await enter(p,'asw','FR','fr');
  const start=await ev(()=>{
   const {x,y,u}=WatchView.icons.find(i=>i.u.type==='frigate'),r=cv.getBoundingClientRect();
   const pt=toScr(u.x-95,u.y-42);
   return {id:u.id,x:u.x,y:u.y,cx:x+r.x,cy:y+r.y,px:pt[0]+r.x,py:pt[1]+r.y}
  });
  await p.mouse.click(start.cx,start.cy,{button:'right'});
  await p.keyboard.press('1');await p.locator('[data-wt=execute][data-val=move]').click();
  state.targetMode=await ev(()=>UM.open&&UM.st.k==='pt');
  await p.mouse.click(start.px,start.py);
  const route=await p.evaluate(start=>{const u=S.units.find(u=>u.id===start.id);S.running=false;return {n:u.path.length,modal:UM.open,order:unitTask(u),t:S.t}},start);
  console.log(route);state.accepted=route.n>0&&!route.modal;
  if(!state.accepted)throw Error('Ordre non transmis');
  await p.evaluate(id=>{Watch.select(S.units.find(u=>u.id===id));D()},start.id);
  await shot('10');
  state.moved=await p.evaluate(st=>{
   const u=S.units.find(u=>u.id===st.id);
   for(let i=0;i<55;i++)__S.step(.1);
   if(CW.cur)cwClose('x');S.running=false;D();
   return Math.hypot(u.x-st.x,u.y-st.y)>.1
  },start);
  console.log('moving',state.moved);
  await p.evaluate(()=>document.querySelector('[data-wt=panel][data-val=track]').click());
  const track=await ev(()=>{
   let n=0;
   while(!S.ships.some(s=>s.visible)&&n++<45){for(let j=0;j<10;j++)__S.step(.1);if(CW.cur)cwClose('x')}
   S.running=false;
   const o=S.ships.find(s=>s.visible);if(!o)return false;
   Watch.select(o);D();return o.id
  });
  console.log('contact',track);
  state.observed=!!track;
  if(track){
   await shot('11');
   state.contactSheet=await ev(()=>{const s=$('wt-card').innerText;return !/undefined|NaN|src\.|stg\./.test(s)&&s.includes('Classification')});
   console.log(await ev(()=>$('wt-card').innerText.slice(0,395)));
   // Propriété d'isolation sur un contact perdu. On restaure immédiatement les valeurs initiales.
   state.staleProtected=await ev(()=>{
    const o=S.sel,old={visible:o.visible,seen:o.seen,last:o.last,x:o.x,y:o.y};
    try{
     o.visible=false;o.seen=true;o.last={x:o.x,y:o.y,t:S.t};Watch.render();const card=$('wt-card').innerText;
     o.x+=20;o.y-=20;Watch.render();
     return card===$('wt-card').innerText&&!$('wt-card').querySelector('[data-wt=dossier]')&&WatchView.known(o)===o.last
    }finally{Object.assign(o,old);Watch.render()}
   });
  }
  await p.evaluate(id=>{document.querySelector('[data-wt=panel][data-val=track]').click();Watch.select(S.units.find(u=>u.id===id),true);D()},start.id);
  if(frames){
   const dst=path.join(out,'frames');fs.mkdirSync(dst,{recursive:true});
   await p.setViewportSize({width:1920,height:1080});
   await p.keyboard.press('F4');await p.waitForFunction(()=>V3D.on&&V3D.k>.99&&!V3D.zTo);
   await p.keyboard.press('h');
   await p.exposeFunction('keepFrame',(n,uri)=>fs.writeFileSync(path.join(dst,'orb'+String(n).padStart(4,'0')+'.jpg'),Buffer.from(uri.split(',')[1],'base64')));
   // Même scène, même caméra et même shader que le jeu. Capture sans saut de trame, 1 pas moteur par image.
   for(let i=0;i<frames;i+=10){
    await p.evaluate(async ({i,frames})=>{
     if(!Watch.cine||!V3D.on)throw Error('La caméra ne suit plus le sujet');
     for(let j=i;j<Math.min(i+10,frames);j++){
      if(CW.cur||S.over||!v3dAlive(S.sel))throw Error('Fin de prise');
      const f=j/Math.max(1,frames-1);
      const u=S.sel;S.running=true;
      try{
       __S.step(.1);V3D.dtR=.04;V3D.az=u.hd-.78+f*1.85;Watch.tilt=V3D.tilt=.98-.32*f;
       V3D.ox=V3D.oy=V3D.uox=V3D.uoy=0;
       v3dCam();FE.draw();
       const image=$('v3d').toDataURL('image/jpeg',.95);
       S.running=false;await window.keepFrame(j,image);
      }finally{S.running=false}
     }
    },{i,frames});console.log(Math.min(i+10,frames),'frames')
   }
   await p.keyboard.press('Escape');
  }
  state.saved=await ev(()=>{
   S.running=false;
   const t=S.t,seed=S.seed,cr=S.crises.length,task=S.units.map(u=>u.path?.length).join(',');
   if(!saveGame(true))return false;
   const raw=localStorage.getItem(SVK);
   localStorage.setItem(SVK,'{bad');
   const fail=saveInfo()===null;
   localStorage.setItem(SVK,raw);
   const err=loadGame();
   return {rejectedMalformed:fail,reloaded:!err&&S.seed===seed&&S.t===t&&S.crises.length===cr&&task===S.units.map(u=>u.path?.length).join(','),t,cr}
  });
  console.log(state)
 }finally{fs.writeFileSync(path.join(out,'run.json'),JSON.stringify(state,null,2));await b.close()}
 if(!state.saved?.reloaded||!state.saved.rejectedMalformed||!state.accepted||!state.contactSheet||!state.moved||!state.staleProtected||state.errors.length)process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1});
