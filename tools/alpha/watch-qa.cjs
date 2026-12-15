// Essais du fichier distribué. Usage : node tools/alpha/watch-qa.cjs dossier-de-preuves [fr|en]
const {chromium}=require('playwright'),{enter}=require('./watch-paths.cjs'),fs=require('fs'),path=require('path');
const out=path.resolve(process.argv[2]||'../watch-evidence'),lang=process.argv[3]||'fr',capture=process.env.FOG_CAPTURE==='1';
fs.mkdirSync(out,{recursive:true});
const results={lang,checks:[],errors:[],frames:[],orientation:[],sizes:[]};
const check=(name,ok,info)=>{results.checks.push({name,ok:!!ok,info});console.log(ok?'OK':'FAIL',name,JSON.stringify(info??'').slice(0,200))};
const save=()=>fs.writeFileSync(path.join(out,'watch-'+lang+'.json'),JSON.stringify(results,null,2));
async function run(){
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:2560,height:1440},acceptDownloads:true});
 p.setDefaultTimeout(75000);const ev=fn=>p.evaluate(fn);
 const press=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const act=(k,v)=>p.evaluate(([k,v])=>{
  const e=document.querySelector('[data-wt="'+k+'"]'+(v==null?'':'[data-val="'+v+'"]'));
  if(!e)throw Error('button '+k+' '+v);e.click()
 },[k,v]);
 const snap=async n=>{if(capture){await wait(300);await p.screenshot({path:path.join(out,'FOGLINE-'+n+'.png'),timeout:90000});console.log('PNG',n)}};
 const download=async(key,name)=>{const [d]=await Promise.all([p.waitForEvent('download'),press(key)]);await d.saveAs(path.join(out,name))};
 const clean=()=>ev(()=>{const boxes=WatchView.labels;return boxes.every((a,i)=>!boxes.slice(i+1).some(b=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y))});
 p.on('pageerror',e=>{results.errors.push(String(e));console.log('pageerror',e.stack.slice(0,270))});
 try{
  const tz=Date.now();
  await enter(p,'asw',lang==='fr'?'FR':'US',lang,101,snap);
  results.readyMs=Date.now()-tz;
  check('loaded',await ev(()=>Watch.on&&S.t===0));
  const xy=await ev(()=>{const a=WatchView.icons.find(i=>S.units.includes(i.u)&&UT[i.u.type].naval),r=cv.getBoundingClientRect();return [a.x+r.x,a.y+r.y,a.u.id,document.elementFromPoint(a.x+r.x,a.y+r.y).id]});
  await p.mouse.click(xy[0],xy[1]);await wait(420);
  check('pointer select',await ev(()=>S.sel?.id)===xy[2],xy);
  await snap('03');
  check('hidden tracks',await ev(()=>!S.ships.some(s=>!s.visible&&(!s.seen||!s.last)&&(WatchView.known(s)||WatchView.icons.some(i=>i.u===s)))));
  check('labels 2D',await clean());
  const sys=await ev(()=>{const u=S.sel,sys=cnSys(u),all=[...document.querySelectorAll('.wt-zone')].map(e=>e.dataset.val);return sys.length>0&&sys.every((s,i)=>s.k===all[i])&&sys.length===all.length});
  check('fitted systems',sys);await act('sys');
  check('simulated effect',await ev(()=>document.querySelector('.wt-outcome')?.innerText.includes(cnSys(S.sel)[0].d)));
  await act('rotate','1');await act('fold');check('collapsed',await ev(()=>$('wt-card').classList.contains('wt-mini')));await act('fold');
  await ev(()=>pzHold('independent'));
  await p.mouse.click(xy[0],xy[1],{button:'right'});await wait(150);
  check('right click and pause',await ev(()=>$('wt-wheel').open&&PZ.has('watch-wheel')&&document.querySelectorAll('[data-wt=category]').length===8));
  await snap('04');
  await press('1');check('submenu',await ev(()=>!!document.querySelector('.wt-submenu')));await press('Escape');
  check('back',await ev(()=>!!document.querySelector('.wt-radial')));
  await p.mouse.click(180,450);await wait(150);
  check('outside, no move, no unpause',await ev(()=>!$('wt-wheel').open&&PZ.has('independent')&&!PZ.has('watch-wheel')&&S.sel&&S.sel.path.length===0&&!S.running));
  await ev(()=>pzFree('independent'));await press('o');await press('Escape');
  check('keyboard close, manual pause',await ev(()=>!$('wt-wheel').open&&!S.running&&!PZ.has('watch-wheel')));
  await act('panel','forces');
  const ids=await ev(()=>[...document.querySelectorAll('[data-wt=multi]')].slice(0,2).map(b=>b.dataset.val));
  for(const id of ids)await act('multi',id);
  await ev(()=>{$('wt-name').value='Veille 07';$('wt-num').value='7'});await act('savegroup');
  await act('rename','7');await ev(()=>$('wt-name').value='Atlas');await act('savegroup');await press('7');
  check('create/rename/recall',await ev(()=>S.watchGroups['7']?.name==='Atlas'&&Watch.multi.size===2),ids);
  await snap('05');await act('panel','layers');
  const layers=await ev(()=>{const keys=Object.keys(Watch.layer);return keys.length===10&&keys.every(k=>{const before=Watch.layer[k],button=()=>document.querySelector('[data-wchange='+k+']');button().click();const changed=before!==Watch.layer[k];button().click();return changed&&before===Watch.layer[k]})});
  check('10 toggles',layers);await act('panel','log');
  check('event log',await ev(()=>{const n=S.watchLog.length;document.querySelector('[data-wt=event]')?.click();return n>0&&!!document.querySelector('[data-wt=event] b')}));
  await act('panel','settings');await act('guide');check('tutorial pause',await ev(()=>PZ.has('watch-tutorial')));await act('skip');
  check('skip tutorial',await ev(()=>!PZ.has('watch-tutorial')&&!$('wt-guide')));
  await act('clear');await act('panel','forces');await act('unit',xy[2]);await act('panel','forces');
  await act('all');await wait(200);
  check('native console',await ev(()=>UM.open&&$('um').getBoundingClientRect().width>0));await press('Escape');if(await ev(()=>UM.open))await press('Escape');
  for(const width of [1920,3840,2560,1280]){
   await p.setViewportSize({width,height:width*9/16});await wait(120);
   for(const z of [2,1]){
    await act('panel','settings');await act('scale',String(z));await act('panel','settings');
    const info=await ev(()=>{
     const limits=e=>{let b=e.getBoundingClientRect();return b.left>=-.1&&b.top>=-.1&&b.right<=innerWidth+.1&&b.bottom<=innerHeight+.1};
     const fit=['wt-bar','wt-card','wt-tools','wt-foot'].filter(k=>!limits($(k))||$(k).scrollWidth>$(k).clientWidth+2);
     const corners=[[0,0],[innerWidth,0],[0,innerHeight],[innerWidth,innerHeight]];
     const ok=corners.every(([x,y])=>{Watch.radial({clientX:x,clientY:y});const d=$('wt-wheel'),v=d.open&&limits(d)&&[...d.querySelectorAll('button')].every(limits);d.querySelector('[data-val="7"]')?.click();return v&&!d.open});
     return {w:innerWidth,scale:Watch.scale,fit,ok}
    });
    results.sizes.push(info);check(width+' × '+z,info.ok&&!info.fit.length&&await clean(),info);
    if(width===2560&&z===2)await snap('06');
   }
  }
  save();
  await p.setViewportSize({width:2560,height:1440});
  await press('F2');await p.waitForFunction(()=>Watch.level()===1&&V3D.zTo===0);
  check('operational',await clean());await snap('07');
  if(!capture)await p.setViewportSize({width:1366,height:768});
  await press('F3');await p.waitForFunction(()=>V3D.on&&V3D.k>.98&&V3D.zTo===0);
  check('tactical',await ev(()=>!!V3D.G&&V3D.hits.length>0));await snap('08');
  await press('F4');await p.waitForFunction(()=>V3D.on&&V3D.k>.99&&V3D.zTo===0);
  for(const pitch of [0,.45,.95])for(const yaw of [0,90,180,270]){
   const info=await p.evaluate(([pitch,yaw])=>{
    V3D.az=yaw*Math.PI/180;Watch.tilt=V3D.tilt=pitch;v3dCam();v3dFrame();WatchView.paint();
    const u=S.sel,[sx,sy]=v3dProj(u.x+1,u.y-2,0),[x,y]=s3dW(sx,sy);
    const i=WatchView.icons.find(i=>i.u===u);return {yaw,pitch,error:Math.hypot(u.x+1-x,u.y-2-y),hit:!!i&&WatchView.pick(i.x,i.y)===u}
   },[pitch,yaw]);
   results.orientation.push(info);check('angle '+yaw+' '+pitch,info.hit&&info.error<.01&&await clean(),info);
  }
  await ev(()=>{Watch.tilt=.88;V3D.az=.58});await wait(300);await snap('09');save();
  await act('panel','cine');await act('orbit');await press('h');
  check('cinema',await ev(()=>Watch.cine&&Watch.orbit&&$('wt').inert));
  if(capture){
   for(const [key,w] of [['q',2560],['k',3840]]){
    const file='FOGLINE-'+w+'.png';await download(key,file);
    const img=fs.readFileSync(path.join(out,file));check('native '+w,img.readUInt32BE(16)===w&&img.readUInt32BE(20)===w*9/16,img.length)
   }
   await press('r');await wait(8500);check('record',await ev(()=>WatchView.recording));await download('r','FOGLINE-orbite.webm');
  }
  await press('Escape');await press('F1');await p.waitForFunction(()=>!V3D.on&&V3D.zTo===0);
  check('exit camera',await ev(()=>!Watch.cine&&!WatchView.recording&&!$('wt').inert&&!S.running));
  await act('pause');await wait(1200);const t=await ev(()=>S.t);
  await press('o');const t0=await ev(()=>S.t);await wait(630);
  check('time frozen while open',await ev(()=>S.t)===t0&&t>0);await press('Escape');await wait(800);
  check('resumes',await ev(()=>S.t)>t0);
  check('no page errors',!results.errors.length,results.errors);
 }finally{save();await b.close()}
 if(results.checks.some(c=>!c.ok)||results.errors.length)process.exitCode=1;
}
run().catch(e=>{results.errors.push(String(e));save();console.error(e);process.exitCode=1});
