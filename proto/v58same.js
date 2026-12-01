// Version 58, cas 12 du prompt audio V2 : mêmes résultats physiques quels que soient les réglages audio.
// La partie est jouée par la VRAIE boucle de la page (méthode de v56speed.js), servie en HTTP, son actif, effets d'armes chargés.
// Score, issues des crises, état final et journal doivent être identiques. La partie est jouée d'un trait : l'horloge audio n'avance pas,
// donc l'écart de 100 ms par émetteur retient presque tous les effets ; le test prouve la neutralité, pas la lecture (voir uiv58.js).
// Usage : node v58same.js [missions] [tirage]     défaut : l9,a4 21
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), MIME = { '.html': 'text/html; charset=utf-8', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.json': 'application/json', '.js': 'text/javascript', '.webp': 'image/webp' };
(async () => {
  const ids = (process.argv[2] || 'l9,a4').split(','), seed0 = +(process.argv[3] || 21);
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/proto/t.html';
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); let fails = 0;
  const RUNS = [['complet', '0', []], ['effets', '1', []], ['silence', '2', []], ['armes 0 et confort', '0', ['weapons:0', 'comfort:1']], ['mono et voix aucune', '0', ['mono:1', 'voice:none']]];
  for (const sc of ids) {
    const out = [];
    for (const [name, snd, sets] of RUNS) {
      const p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.route(/fonts\.g/, r => r.abort());
      await p.addInitScript(snd => { window.__audLog = 1; window.__rafQ = []; window.requestAnimationFrame = cb => { window.__rafQ.push(cb); return window.__rafQ.length }; window.cancelAnimationFrame = () => { }; window.__pump = ts => { const q = window.__rafQ; window.__rafQ = []; for (const cb of q) cb(ts) }; try { localStorage.setItem('seuil.lang', 'fr'); localStorage.removeItem('seuil.aud'); localStorage.setItem('seuil.snd', snd) } catch (_) { } }, snd);
      await p.goto(URL0); await p.addScriptTag({ path: path.join(__dirname, 'bots.js') }); await p.mouse.click(3, 3);
      await p.evaluate(sets => { const A = __S; A.ensureAudio && A.ensureAudio(); sets.forEach(s => A.audSet(s)) }, sets);
      await p.evaluate(({ sc, seed }) => { const A = __S; window.__noBudget = 1; window.__subZone = 0; window.__noEsc = true; A.newGame(seed, { sc, deck: A.SC[sc].rec, guided: false }); A.startJams() }, { sc, seed: seed0 });
      for (let i = 0; i < 80; i++) { const w = await p.evaluate(() => { const s = __S.audState(); return !s.on || (s.w && s.w.bufs >= 8) }); if (w) break; await p.waitForTimeout(150) }
      const r = await p.evaluate(() => {
        const A = __S, S = A.s, pol = mkBot({}), J = [], skip = [A.I18N.fr['l.x1'], A.I18N.fr['l.x14']]; let next = 0, top = S.log[0], steps = 0;
        S.running = true; S.speed = 1;
        window.__onStep = s => { if (s !== S) return; steps++; for (let i = 0; i < s.log.length && s.log[i] !== top; i++) if (!skip.includes(s.log[i].m)) J.push(s.t.toFixed(2) + ' ' + s.log[i].m); top = s.log[0]; if (s.t >= next - 1e-9) { next += 5; pol(s) } if (!s.over) { s.running = true; if (s.tmode !== 'turn') s.speed = 1 } };
        let ts = 1000, i = 0; __pump(ts); for (; i < 400000 && !S.over; i++) { ts += 33.34; __pump(ts) }
        window.__onStep = null; const q = A.score(); let h = 0; const str = J.join('\n'); for (let k = 0; k < str.length; k++) h = (h * 31 + str.charCodeAt(k)) | 0;
        const L = A.audLog(); return { over: S.over, s: q.s, ok: q.ok, steps, cr: S.crises.map(c => c.type + ':' + (c.closed ? (+c.out).toFixed(3) : 'ouverte')).join(' '), fin: JSON.stringify([+S.tension.toFixed(6), S.units.map(u => [u.id, u.x === undefined ? 0 : +u.x.toFixed(4), u.y === undefined ? 0 : +u.y.toFixed(4), u.hp])]), jn: J.length, jh: h, seen: A.audState().w.seen, wplay: L.filter(e => e.k === 'wplay').length, wev: L.filter(e => /^w(play|sup|dup|gen|late)$/.test(e.k)).length }
      });
      r.name = name; r.errs = errs; out.push(r); await p.close();
    }
    const a = out[0]; console.log(`${sc} tirage ${seed0} : score ${a.s}, mission ${a.ok ? 'réussie' : 'échouée'}, ${a.steps} pas, ${a.jn} lignes de journal`);
    for (const r of out) { const same = r.over && r.s === a.s && r.ok === a.ok && r.cr === a.cr && r.fin === a.fin && r.jn === a.jn && r.jh === a.jh && !r.errs.length; if (!same) fails++; console.log(`  ${same ? 'ok  ' : 'ÉCHEC'} ${r.name} : ${r.seen} événements d'armes reçus par le son, ${r.wplay} joués ; score ${r.s}${r.errs.length ? ' ; erreurs ' + r.errs.join(' | ') : ''}`) }
  }
  console.log(fails ? fails + ' écart(s)' : 'mêmes résultats quels que soient les réglages audio'); await b.close(); srv.close(); process.exit(fails ? 1 : 0)
})();
