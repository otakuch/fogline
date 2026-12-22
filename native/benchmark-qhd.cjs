"use strict";
// Reproducible desktop benchmark. Start no other FOGLINE session while running.
const {spawn,spawnSync}=require("node:child_process");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const choice=(process.argv[2]||"ALL").toUpperCase();
if(!["FR","US","ALL"].includes(choice)){console.error("Usage: node benchmark-qhd.cjs [FR|US|ALL]");process.exit(2);}
const countries=choice==="ALL"?["FR","US"]:[choice],exe=process.env.GODOT_BIN||"godot";
const out=path.resolve(process.env.FOGLINE_QA_OUT||path.join(__dirname,"qa-output",new Date().toISOString().replace(/[:.]/g,"-")));
fs.mkdirSync(out,{recursive:true});
const env={...process.env,FOGLINE_PORT:"8765",FOGLINE_TEST_ACCEL:"0",FOGLINE_QA_OUT:out};
let service=null,game=null;
const stop=()=>{if(game&&game.exitCode===null)game.kill();if(service&&service.exitCode===null)service.kill();};
process.on("SIGINT",()=>{stop();process.exitCode=130;});
process.on("SIGTERM",()=>{stop();process.exitCode=143;});
const cfg={cwd:__dirname,env,stdio:["ignore","pipe","pipe"]};
function start(country){
  return new Promise((resolve,reject)=>{
    const log=fs.createWriteStream(path.join(out,country+"-server.log"));
    service=spawn(process.execPath,["bridge/server.cjs","rescue",country,"101"],cfg);
    let s="",ready=false;
    const finish=(err)=>{clearTimeout(timer);if(err)reject(err);else{ready=true;resolve();}};
    const timer=setTimeout(()=>finish(new Error("Server startup timeout")),30000);
    service.stdout.on("data",b=>{log.write(b);s=(s+b).slice(-600);if(!ready&&s.includes("FOGLINE API"))finish();});
    service.stderr.on("data",b=>log.write(b));
    service.once("error",finish);service.once("close",c=>{log.end();if(!ready)finish(new Error("Server exited "+c+" (port 8765 in use?)"));});
  });
}
function run(country){
  return new Promise((resolve,reject)=>{
    const logfile=path.join(out,country+"-QHD.log");
    const log=fs.createWriteStream(logfile);
    const args=["--path","godot","--resolution","2560x1440","--max-fps","0","--script","res://tests/test_inspection_qhd.gd"];
    if(process.env.FOGLINE_BENCH_DUMMY_AUDIO==="1")args.unshift("--audio-driver","Dummy");
    game=spawn(exe,args,cfg);let all="";
    for(const pipe of [game.stdout,game.stderr])pipe.on("data",b=>{log.write(b);process.stdout.write(b);all+=b.toString();});
    let timed=false;const timer=setTimeout(()=>{timed=true;game.kill();},300000);
    game.once("error",e=>{clearTimeout(timer);log.end();reject(e);});
    game.once("close",code=>{
      clearTimeout(timer);log.end();
      const gpu=all.match(/DISPLAY .*? GPU=(.*)/)?.[1]?.trim()||"unknown";
      const software=/llvmpipe|swiftshader|software|basic render/i.test(gpu);
      const samples=[...all.matchAll(/RENDER SAMPLE (\S+) med_ms=([\d.]+) p95_ms=([\d.]+) samples=(\d+) draw_calls=([\d.]+) static_memory_bytes=([\d.]+)/g)].map(m=>({context:m[1],medianMs:+m[2],p95Ms:+m[3],frames:+m[4],drawCalls:+m[5],staticMemoryBytes:+m[6],medianFps:1000/+m[2],targetMet:+m[2]<=1000/60 && +m[3]<=1000/60}));
      const verdict=all.match(/RESULT (\d+)\/(\d+)/g)?.at(-1)?.match(/(\d+)\/(\d+)/);
      const uiOk=code===0&&!!verdict&&verdict[1]===verdict[2]&&samples.length===3&&all.includes("root=(2560, 1440)")&&!/SCRIPT ERROR|SHADER ERROR/.test(all);
      resolve({country,code,timedOut:timed,viewport:"2560x1440",gpu,softwareRendererDetected:software,uiOk,assertions:verdict?.[0]||null,samples,target60Fps:uiOk&&samples.every(x=>x.targetMet),log:logfile});
    });
  });
}
async function main(){
  const imported=spawnSync(exe,["--headless","--path","godot","--editor","--import","--quit"],{cwd:__dirname,env,encoding:"utf8",timeout:120000});
  fs.writeFileSync(path.join(out,"import.log"),(imported.stdout||"")+(imported.stderr||""));
  if(imported.status!==0)throw Error("Godot import failed. Check GODOT_BIN and 4.8.");
  const report={version:"0.19.0",platform:os.platform(),osRelease:os.release(),cpu:os.cpus()[0]?.model,logicalCores:os.cpus().length,memoryBytes:os.totalmem(),node:process.version,utc:new Date().toISOString(),quality:process.env.FOGLINE_BENCH_QUALITY||"1",target:"60 FPS QHD; median and p95 <= 16.67 ms, 20 frames/context",runs:[]};
  for(const country of countries){
    try{await start(country);report.runs.push(await run(country));}
    finally{const p=service;if(p&&p.exitCode===null){const done=new Promise(r=>p.once("close",r));p.kill();await done;}service=null;game=null;}
    fs.writeFileSync(path.join(out,"benchmark.json"),JSON.stringify(report,null,2));
  }
  console.log("Results:",path.join(out,"benchmark.json"));
  console.log("Hardware certification is not implied; short sample, adapter and machine reported separately.");
  if(!report.runs.every(r=>r.uiOk))process.exitCode=1;
}
main().catch(e=>{console.error(e.message);stop();process.exitCode=1;});
