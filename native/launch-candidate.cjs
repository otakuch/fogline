'use strict';
// Start the existing loopback bridge and open a compiled Godot data pack.
// Godot 4.8 and Node 24 are required, not bundled.
const {spawn}=require('node:child_process'),path=require('node:path'),fs=require('node:fs');
const mission=process.argv[2]||'jointreliefplus',country=(process.argv[3]||'FR').toUpperCase(),seed=Number(process.argv[4]||101);
const allowed=['cognitive','hybrid','hc','asw','c4','i5','rescue','aircombat','airweather','jointair','jointrelief','jointreliefplus','airpolice-i5','airpolice-asw','airpolice-hc','airpolice-c5','airpolice-a4','airpolice-e5','airpolice-m4','airpolice-g4','airwing-i5','airwing-asw','airwing-a4','airwing-e6'];
if(!allowed.includes(mission)||!['FR','US'].includes(country)||!Number.isSafeInteger(seed))throw Error('Usage: node native/launch-candidate.cjs jointrelief FR 101');
const pack=path.join(__dirname,'..','build','FOGLINE-v0.31.0-candidate.pck'),exported=path.join(__dirname,'..','build','FOGLINE.exe'),standalone=process.platform==='win32'&&fs.existsSync(exported),godot=standalone?exported:process.env.GODOT_BIN||'godot';
if(!standalone&&!fs.existsSync(pack))throw Error('Data pack absent. Exécuter le build Godot ou télécharger le candidat compilé.');
const service=spawn(process.execPath,[path.join(__dirname,'bridge','server.cjs'),mission,country,String(seed)],{stdio:['ignore','pipe','inherit'],env:{...process.env,FOGLINE_PORT:'8765',FOGLINE_TEST_ACCEL:'0'}});
let game=null,seen='',exiting=false;
function stop(code){if(exiting)return;exiting=true;clearTimeout(timer);process.exitCode=code;game?.kill();service.kill();}
const timer=setTimeout(()=>{console.error('Le moteur local ne répond pas.');stop(1)},15000);
service.stdout.on('data',chunk=>{
 process.stdout.write(chunk);seen=(seen+chunk.toString()).slice(-8192);
 if(game||!seen.includes('FOGLINE API'))return;
 clearTimeout(timer);
 const args=standalone?['--resolution','2560x1440']:['--main-pack',pack,'--resolution','2560x1440'];
 if(process.argv.includes('--test'))args.push('--headless','--max-fps','60','--quit-after','240');
 game=spawn(godot,args,{stdio:'inherit',cwd:path.dirname(pack)});
 game.on('error',e=>{console.error(e.message);stop(1)});
 game.on('exit',code=>stop(code??1));
});
service.on('error',e=>{console.error(e.message);stop(1)});
service.on('exit',code=>{if(!exiting){console.error('Le moteur local s’est arrêté.');stop(code||1)}});
process.on('SIGINT',()=>stop(0));
