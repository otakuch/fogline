"use strict";
// QA-only copy of the loopback transport; never called by jouer.cjs.
// Rate changes batch the exact same fixed-step engine. Normal HC = 3 steps/tick.
if(!process.env.FOGLINE_QA_SPEED_FILE)throw Error("QA: set FOGLINE_QA_SPEED_FILE");
const fs=require("node:fs");
function qaSteps(){
 const v=Number(fs.readFileSync(process.env.FOGLINE_QA_SPEED_FILE,"utf8"));
 return Number.isInteger(v)&&v>=1&&v<=600?v:3;
}

const http=require("node:http");
const engine=require("./engine.cjs");
const mission=process.argv[2]||"hc",country=process.argv[3]||"FR",seed=Number(process.argv[4]||101);
const port=Number(process.env.FOGLINE_PORT||8765);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error("invalid port");
console.log("Started",engine.start(mission,country,seed));
const testAccelerated=process.env.FOGLINE_TEST_ACCEL==="1";
const testSteps=testAccelerated?Number(process.env.FOGLINE_TEST_ACCEL_STEPS||600):(mission==="rescue"?6:3);
if(!Number.isInteger(testSteps)||testSteps<1||testSteps>600)throw Error("invalid QA step count");
if(testAccelerated)console.log("QA ONLY: accelerated "+testSteps+" fixed simulation steps, not gameplay timing");
// A lost UI connection cannot leave an invisible menu pause permanently held.
let menuLease;
function dispatch(d){
 const result=engine.intent(d);
 if(d?.action==="chart_menu"&&result.ok){
   clearTimeout(menuLease);
   if(d.enabled)menuLease=setTimeout(()=>engine.intent({action:"chart_menu",run:d.run,enabled:false}),6000);
 }
 return result;
}
let timer=setInterval(()=>{try{engine.advance(qaSteps())}catch(e){console.error("ENGINE STOPPED",e.message);clearInterval(timer);timer=null}},100);
const server=http.createServer((req,res)=>{
 const send=(status,value)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(value));};
 if(req.headers.origin||!["127.0.0.1:"+port,"localhost:"+port].includes(req.headers.host))return send(403,{error:"loopback only"});
 try{
   if(req.method==="GET"&&req.url==="/snapshot")return send(200,engine.snapshot());
   if(req.method==="GET"&&req.url==="/terrain")return send(200,engine.terrain());
   if(req.method==="POST"&&req.url==="/intent"){
      if(!(req.headers["content-type"]||"").startsWith("application/json"))return send(415,{error:"JSON required"});
      let data="",size=0;req.on("data",c=>{size+=c.length;if(size>4096){res.destroy();return}data+=c});
      req.on("end",()=>{try{send(200,dispatch(JSON.parse(data)))}catch(e){send(400,{ok:false,reason:"invalid_request"})}});return;
   }
   send(404,{error:"not found"});
 }catch(e){console.error(e.message);send(500,{error:"engine_error"});}
});
server.listen(port,"127.0.0.1",()=>console.log("FOGLINE API http://127.0.0.1:"+port));
for(const signal of ["SIGINT","SIGTERM"])process.on(signal,()=>{if(timer)clearInterval(timer);server.close(()=>process.exit(0))});
