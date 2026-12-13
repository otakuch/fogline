// Production HTML, no __S manipulation and no test-page flags.
const { chromium } = require('playwright');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = path.resolve(process.env.ALPHA_REPORT || path.join(root, 'alpha-report'));
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript',
  '.json':'application/json','.woff2':'font/woff2','.ttf':'font/ttf','.svg':'image/svg+xml',
  '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const server = http.createServer((req,res)=>{
  let file;
  try { file=path.resolve(root, '.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname)); }
  catch (_) { res.writeHead(400).end(); return; }
  if(file===root) file=path.join(root,'index.html');
  if(!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){
    res.writeHead(404).end(); return;
  }
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const result={status:'failed',cases:[],scope:'production home and mission menu; not full gameplay'};
  let browser;
  try {
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
    const origin='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch();
    for(const lang of ['fr','en']){
      const ctx=await browser.newContext({viewport:{width:2560,height:1440}});
      const p=await ctx.newPage(), errors=[], blocked=[], localFailures=[];
      const item={lang,errors,blocked,localFailures,status:'failed'};
      result.cases.push(item);
      try{
        await ctx.route('**/*',route=>{
          const u=route.request().url();
          if(u.startsWith(origin+'/')||/^(data:|blob:)/.test(u)) return route.continue();
          blocked.push(u); return route.abort();
        });
        p.on('pageerror',e=>errors.push(e.message));
        p.on('response',r=>{if(r.url().startsWith(origin+'/')&&r.status()>=400) localFailures.push(r.status()+' '+r.url())});
        await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
        await p.locator('.hs [data-a=lang][data-v='+lang+']').click({timeout:20000});
        await p.locator('.hs [data-a=play]').waitFor({state:'visible'});
        await p.screenshot({path:path.join(out,'home-'+lang+'.png')});
        await p.locator('.hs [data-a=play]').click();
        await p.locator('.hs [data-a=play]').waitFor({state:'hidden'});
        await p.screenshot({path:path.join(out,'missions-'+lang+'.png')});
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'horizontal overflow');
        assert.deepEqual(errors,[],'page errors');
        assert.deepEqual(localFailures,[],'local resources');
        item.status='passed';
      }catch(e){item.error=String(e);await p.screenshot({path:path.join(out,'failure-'+lang+'.png')}).catch(()=>{});}
      finally{await ctx.close();}
    }
    result.status=result.cases.every(c=>c.status==='passed')?'passed':'failed';
  }catch(e){result.error=String(e);}
  finally{
    if(browser) await browser.close();
    if(server.listening) await new Promise(r=>server.close(r));
    fs.writeFileSync(path.join(out,'production-smoke.json'),JSON.stringify(result,null,2)+'\n');
    console.log(JSON.stringify(result,null,2));
    process.exitCode=result.status==='passed'?0:1;
  }
})();
