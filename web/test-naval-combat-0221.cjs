const fs=require('node:fs'),path=require('node:path');
// Execute the published test harness unchanged, then additional controlled checks.
const filename=path.join(__dirname,'test-parity.cjs');
const src=fs.readFileSync(filename,'utf8')+`\nfor(const country of ['FR','US']){
 start('hc',country,101);ck(run('__nativeUnitOrder(S.sel,"ew:auto",{}).ok'),'web '+country+' EW enabled before controlled incoming projectile');
 run(\x60globalThis.qaU=S.sel;globalThis.qaN=1;while(!__spectrumTrial('defense',{n:qaN}))qaN++;globalThis.qaM={x:qaU.x+1,y:qaU.y,tg:qaU,side:'r',v:1,n:qaN,pk:1};S.mis=[qaM];globalThis.qaHP=qaU.hp;stepCombat(.1);\x60);
 ck(run('!!qaM.nativeEWDeflection&&qaU.nativeEW.stock===1&&qaU.hp===qaHP'),'web '+country+' incoming diversion actual resolver and reserve');
 run('S.t+=2;stepCombat(.1)');ck(run('!S.mis.includes(qaM)&&qaU.hp===qaHP&&qaU.nativeEW.stock===1'),'web '+country+' deflection no impact or double charge');
 run(\x60qaU.nativeEW.readyAt=0;qaN++;while(__spectrumTrial('defense',{n:qaN}))qaN++;qaM={x:qaU.x+1,y:qaU.y,tg:qaU,side:'r',v:1,n:qaN,pk:1};S.mis=[qaM];stepCombat(.1);\x60);
 ck(run('qaM.nativeEWAttempt&&!qaM.nativeEWDeflection&&qaU.nativeEW.stock===0'),'web '+country+' EW failure and exhaustion');
 start('hc',country,101);run(\x60globalThis.qaU=S.sel;globalThis.qaT=S.ships[0];qaT.truth='rouge';qaN=1;while(!__spectrumTrial('defense',{n:qaN}))qaN++;qaM={x:qaT.x+1,y:qaT.y,tg:qaT,side:'b',by:qaU.id,v:1,n:qaN,pk:1};S.mis=[qaM];__nativeOwnProjectiles.add('M-'+qaN);stepCombat(.1)\x60);
 ck(run('!!qaM.nativeEWDeflection&&qaT.nativeEWStock===1'),'web '+country+' outgoing diversion actual resolver');
 run('S.t+=2;stepCombat(.1)');ck(run('__nativeWeaponEvents.some(x=>x.result==="no_confirmed_hit")'),'web '+country+' outgoing not reported as hit');
 start('hc',country,101);ck(run('(()=>{const u=S.sel;hitUnit(u,17);return u.hp===83&&u.nativeDamage.propulsion===66})()'),'web '+country+' damage actual movement subsystem');
 start('hc',country,101);ck(run('S.sel.hp===100&&S.sel.nativeDamage.propulsion===100'),'web '+country+' reset damage state');
}\nconsole.log('EXTENDED RESULT '+n+'/'+n);`;
const Module=require('node:module');const m=new Module(filename,module);m.filename=filename;m.paths=Module._nodeModulePaths(path.dirname(filename));m._compile(src,filename);
