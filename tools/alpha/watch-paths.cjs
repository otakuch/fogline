// Parcours de la page produite. Le temps simulé avance par pas fixes, sans choix du joueur.
const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url');
const index=pathToFileURL(path.resolve(__dirname,'../../index.html')).href;
async function enter(p,id,nat,lang='fr',seed=101,capture=async()=>{}){
 await p.addInitScript(v=>localStorage.setItem('seuil.lang',v),lang);
 await p.goto(index,{timeout:90000});
 await p.evaluate(()=>document.querySelector('[data-wt="deck"]').click());
 await capture('01');
 await p.evaluate(id=>document.querySelector('[data-wt=mission][data-val="'+id+'"]').click(),id);
 await p.evaluate(({nat,seed})=>{BF.seed=seed;document.querySelector('[data-a=bfnat][data-v="'+nat+'"]').click()},{nat,seed});
 await capture('02');
 await p.evaluate(()=>{document.querySelector('[data-a=begin]').click();document.querySelector('[data-a=ack]')?.click();S.running=false});
 await p.waitForFunction(()=>Watch.on,null,{timeout:60000});
 await p.evaluate(()=>{if(CW.cur)cwClose('x');S.running=false;D()});
 await p.waitForFunction(()=>!!WatchView.icons.length,null,{timeout:60000});
 const state=await p.evaluate(()=>[S.sc.id,S.nat,LANG,S.seed]);
 if(JSON.stringify(state)!==JSON.stringify([id,nat,lang,seed]))throw Error('État initial '+state);
}
module.exports={enter};
async function paths(){
 const browser=await chromium.launch(),err=[],out=[];
 try{
 for(const id of ['asw','c4','hc'])for(const nat of ['FR','US']){
  const lang=nat==='US'?'en':'fr',p=await browser.newPage({viewport:{width:1366,height:768}});
  p.on('pageerror',e=>err.push(String(e)));let state={id,nat,lang};
  try{
   await enter(p,id,nat,lang);
   Object.assign(state,await p.evaluate(()=>{
    let t=0;while(!S.over&&t++<16000)__S.step(.1);
    return {seed:S.seed,done:S.over,time:Math.round(S.t),score:__S.score().s};
   }));
   await p.waitForFunction(()=>!!document.querySelector('.endx [data-a=again]'),null,{timeout:25000});
   Object.assign(state,await p.evaluate(()=>{
    let prev=S;document.querySelector('.endx [data-a=again]').click();document.querySelector('[data-a=ack]')?.click();
    return {replay:S!==prev&&!S.over&&S.t<1&&S.nat===prev.nat&&S.sc.id===prev.sc.id};
   }));
   await p.waitForFunction(()=>Watch.on,null,{timeout:20000});
  }catch(e){state.error=e.message;state.screen=await p.evaluate(()=>document.getElementById('over').innerText.slice(0,200))}
  out.push(state);console.error(state);await p.close();
 }
 }finally{await browser.close()}
 console.log(JSON.stringify({out,err},null,2));
 if(err.length||out.some(r=>!r.done||!r.replay||r.error))process.exitCode=1;
}
if(require.main===module)paths().catch(e=>{console.error(e);process.exitCode=1});
