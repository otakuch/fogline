"use strict";
// Start the local PHARE session only after a successful Godot import.
const {spawn,spawnSync}=require("node:child_process");
const country=(process.argv[2]||"FR").toUpperCase();
const seed=Number(process.argv[3]||101);
if(!["FR","US"].includes(country)||!Number.isSafeInteger(seed))throw Error("Usage : node jouer.cjs FR 101");
const exe=process.env.GODOT_BIN||"godot";
const config={cwd:__dirname,stdio:"inherit"};
const r=spawnSync(exe,["--headless","--path","godot","--import"],config);
if(r.status!==0){console.error("Vérifiez Godot 4.8 ou le chemin GODOT_BIN.",r.error?.message||"");process.exit(1)}
const service=spawn(process.execPath,["bridge/server.cjs","rescue",country,String(seed)],{
 cwd:__dirname,stdio:["ignore","pipe","inherit"],env:{...process.env,FOGLINE_PORT:"8765",FOGLINE_TEST_ACCEL:"0"}});
let game=null;
service.stdout.on("data",chunk=>{
 process.stdout.write(chunk);
 if(game||!chunk.toString().includes("FOGLINE API"))return;
 const args=["--path","godot","--resolution","2560x1440"];
 if(process.argv[4]==="--test")args.push("--headless","--quit-after","120");
 game=spawn(exe,args,config);
 game.on("error",err=>{console.error(err.message);process.exitCode=1;service.kill()});
 game.on("exit",code=>{process.exitCode=code??1;service.kill()});
});
service.on("exit",code=>{
 if(!game||game.exitCode===null){console.error("Moteur arrêté. Vérifiez le port 8765.");process.exitCode=code||1;game?.kill()}
});
process.on("SIGINT",()=>{game?.kill();service.kill()});
