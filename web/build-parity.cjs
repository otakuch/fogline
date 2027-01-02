"use strict";
// Rebuild with Node from the checked-in native sources, never hand-copy rules.
const fs=require('node:fs'),path=require('node:path');
const bridge=path.resolve(__dirname,'../native/bridge');
const names=['native-damage','native-navigation','native-spectrum','native-silent-waters'];
const modules=names.map(n=>require(path.join(bridge,n+'.cjs')));
const raw=fs.readFileSync(path.join(bridge,'engine.cjs'),'utf8');
const runs=[...raw.matchAll(/^run\(`[\s\S]*?`\);/gm)].map(x=>x[0]);
if(runs.length!==2)throw Error('Engine bridge structure changed: '+runs.length);
const code=[];modules[0].install(s=>code.push(s));runs.forEach(s=>Function('run',s)(v=>code.push(v)));modules.slice(1).forEach(m=>m.install(s=>code.push(s)));require(path.join(bridge,'native-air-command.cjs')).install(s=>code.push(s));require(path.join(bridge,'native-air-superiority.cjs')).install(s=>code.push(s));require(path.join(bridge,'native-environment.cjs')).install(s=>code.push(s));require(path.join(bridge,'native-joint.cjs')).install(s=>code.push(s));require(path.join(bridge,'native-opening.cjs')).install(s=>code.push(s));
require(path.join(bridge,'native-air-bases.cjs')).install(s=>code.push(s));
require(path.join(bridge,'native-air-wing.cjs')).install(s=>code.push(s));
require(path.join(bridge,'native-hybrid.cjs')).install(s=>code.push(s));
require(path.join(bridge,'native-cognitive.cjs')).install(s=>code.push(s));
const build= `/* GENERATED from native modules by web/build-parity.cjs. */
window.FoglineParity={
 patch(source){
 const patches=[${modules.map(m=>'('+m.patch.toString()+')').join(',\n')}];
 for(const p of patches)source=p(source);
 const once=(a,b)=>{if(source.split(a).length!==2)throw Error('Web anchor changed: '+a);source=source.replace(a,b)};
 once("versions='0.1.0-alpha.2'","versions='0.31.0-candidate-web'");
 once("const SVK='seuil.save',SV_V=1;","const SVK='fogline.web.0261.save',SV_V=1;");
 // QHD recording uses the existing scene canvas and the actual game audio bus.
 once("c.width=1920;c.height=1080;","c.width=2560;c.height=1440;");
 once("const parts=[],stream=c.captureStream(30);","const parts=[],stream=c.captureStream(30);ensureAudio();const tap=ac&&sndOut&&ac.createMediaStreamDestination?ac.createMediaStreamDestination():null;if(tap){sndOut.connect(tap);for(const track of tap.stream.getAudioTracks())stream.addTrack(track);}");
 once("stream.getTracks().forEach(t=>t.stop());download(new Blob(parts,{type:'video/webm'}),'webm')","if(tap&&sndOut)sndOut.disconnect(tap);stream.getTracks().forEach(t=>t.stop());download(new Blob(parts,{type:'video/webm'}),'webm')");
 once("videoBitsPerSecond:9000000","videoBitsPerSecond:16000000,audioBitsPerSecond:160000");
 once("R démarre ou arrête la vidéo WebM sans son.","R démarre ou arrête la vidéo WebM QHD avec le son du jeu.");
 once("R starts or stops silent WebM recording.","R starts or stops QHD WebM recording with game audio.");

 return source;
 },
 install:${JSON.stringify(code.join('\n'))}
};
`;
fs.writeFileSync(path.join(__dirname,'parity-patches.js'),build);
