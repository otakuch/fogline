// Version 63 : captures du briefing (QHD et autres formats). Usage : node shot63.js [dossier]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = process.argv[2] || '/tmp/s63', MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/proto/t.html'; fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const shot = async (name, o, fn) => { const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.dpr || 1 }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(([l, n]) => { try { localStorage.setItem('seuil.lang', l); localStorage.setItem('seuil.nat', n) } catch (_) { } }, [o.lang || 'fr', o.nat || 'US']);
    await p.goto(URL0); await p.waitForTimeout(900); await p.evaluate(() => { window.__noCW = 1 });
    await p.evaluate(([m, g]) => __S.brief(m, g), [o.m || 'asw', !!o.g]); await p.waitForTimeout(500);
    if (fn) await fn(p); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(OUT, name + '.png') }); console.log(name, errs.length ? 'ERREURS ' + errs.join(' | ') : 'ok'); await ctx.close() };
  const sel = id => async p => { await p.click(`[data-a=bfsel][data-v="${id}"]`) };
  await shot('qhd-asw-us', { w: 2560, h: 1440 }, sel('DDG-1-H1'));
  await shot('qhd-asw-fr', { w: 2560, h: 1440, nat: 'FR' }, sel('FREMM-1-H1'));
  await shot('qhd-e6-fr', { w: 2560, h: 1440, nat: 'FR', m: 'e6' });
  await shot('qhd-g3-us-sof', { w: 2560, h: 1440, m: 'g3' }, sel('NSW-1'));
  await shot('qhd-c1-en', { w: 2560, h: 1440, m: 'c1', lang: 'en' });
  await shot('1440-hc', { w: 1440, h: 900, m: 'hc' });
  await shot('390-asw', { w: 390, h: 844, m: 'asw', nat: 'FR' });
  await shot('qhd-live', { w: 2560, h: 1440, m: 'l12' }, async p => { await p.click('[data-a=begin]'); await p.waitForTimeout(600); await p.evaluate(() => { const ok = document.querySelector('[data-a=frago],[data-a=go],#over .go'); if (ok) ok.click() }); await p.waitForTimeout(400); await p.evaluate(() => { __S.s.running = true; for (let i = 0; i < 600; i++) __S.step(.1) }); await p.evaluate(() => { const o = document.getElementById('over'); o.hidden = true; o.innerHTML = '' }); await p.evaluate(() => bfLive()) });
  await b.close(); srv.close() })();
