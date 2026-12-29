'use strict';
const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),path=require('node:path');
const port=18760,base='http://127.0.0.1:'+port,wait=ms=>new Promise(r=>setTimeout(r,ms));
const server=spawn(process.execPath,[path.join(__dirname,'server.cjs'),'asw','FR','101'],{env:{...process.env,FOGLINE_PORT:String(port),FOGLINE_TEST_ACCEL:'0'},stdio:['ignore','pipe','pipe']});
let n=0;function ck(v,msg){assert(v,msg);console.log('PASS',msg);n++}
const get=()=>fetch(base+'/snapshot').then(r=>r.json());
const send=d=>fetch(base+'/intent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(r=>r.json());
(async()=>{try{
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('server timeout')),10000);server.once('exit',c=>{clearTimeout(timeout);reject(Error('server exit '+c))});server.stdout.on('data',d=>{if(d.toString().includes('FOGLINE API')){clearTimeout(timeout);resolve()}})});
 let s=await get();ck(s.clockRate===1&&s.paused,'default clock and briefing pause');
 ck(!(await send({action:'clock_rate',run:s.runId,rate:2})).ok,'invalid speed refused');
 ck(!(await send({action:'clock_rate',run:-1,rate:.5})).ok,'stale run refused');
 ck((await send({action:'clock_rate',run:s.runId,rate:.5})).ok,'half speed accepted');
 await wait(350);let a=await get();ck(a.time===s.time&&a.clockRate===.5,'slow clock cannot undo pause');
 while((await get()).pendingCrisis){const q=await get();await send({action:'crisis_ack',crisis:q.pendingCrisis});} ck((await send({action:'pause',enabled:false})).ok,'explicit resume');
 await wait(1200);let b=await get();console.log('CLOCK',a.time,b.time,b.pauseCauses);ck(b.time>a.time,'fixed steps at half rate');
 ck((await send({action:'clock_rate',run:s.runId,rate:1})).ok,'normal speed restored');
 await wait(1200);let c=await get();ck(c.time-b.time>(b.time-a.time)*1.3,'normal rate advances faster');
 console.log('RESULT '+n+'/'+n);
 }finally{server.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
