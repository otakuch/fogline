// Échantillonnage court, fenêtre QHD, premier plan. Aucune extrapolation à une carte graphique.
const {chromium}=require('playwright'),{enter}=require('./watch-paths.cjs'),os=require('node:os');
async function run(){
 const b=await chromium.launch();
 try{
  const p=await b.newPage({viewport:{width:2560,height:1440},deviceScaleFactor:1});
  p.setDefaultTimeout(90000);
  const cdp=await p.context().newCDPSession(p);
  const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(a=>[a.name,a.value]));
  await cdp.send('Performance.enable');
  const st=Date.now();await enter(p,'asw','FR','fr');
  const r={browser:b.version(),platform:process.platform,cpu:os.cpus()[0].model,logical:os.cpus().length,ramMiB:os.totalmem()/1048576,
    scene:'asw-FR-101',profile:'QHD 2560×1440, DPR 1',readyFromNavigationMs:Date.now()-st,samples:[]};
  const ev=f=>p.evaluate(f);
  await ev(()=>Watch.select(S.units.find(u=>u.type==='frigate')));
  for(const mode of [0,1,2,3]){
   await p.keyboard.press('F'+(mode+1));
   await p.waitForFunction(mode=>Watch.level()===mode&&V3D.zTo===0&&(mode<2||V3D.k>=.99),mode);
   if(mode===2)r.renderer=await ev(()=>{const gl=V3D.G.rnd.getContext(),d=gl.getExtension('WEBGL_debug_renderer_info');return d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)});
   await ev(()=>{S.running=true;S.speed=.5});
   const before=await metrics();
   const data=await ev(()=>new Promise(resolve=>{
    const d=[],sim=S.t;let prev;
    const frame=()=>{
     const now=performance.now();if(prev)d.push(now-prev);prev=now;
     if(d.length>=24){S.running=false;resolve({ms:d,t0:sim,t1:S.t,paused:pzHeld()});return}
     requestAnimationFrame(frame)
    };requestAnimationFrame(frame)
   }));
   const after=await metrics();
   const d=data.ms.slice().sort((a,b)=>a-b),total=d.reduce((a,b)=>a+b,0),fps=d.length*1000/total;
   r.samples.push({mode:mode+1,...data,fps,meanMs:total/d.length,p95Ms:d[Math.ceil(.95*d.length)-1],maxMs:d.at(-1),heapMiB:after.JSHeapUsedSize/1048576,
    taskMs:(after.TaskDuration-before.TaskDuration)*1000,framesOver33:d.filter(t=>t>33.3333).length});
   console.error(mode+1,fps,data.t0,data.t1)
  }
  console.log(JSON.stringify(r,null,2))
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
