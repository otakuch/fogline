// FOGLINE alpha 0.1.0 : 10 cycles sauvegarde/chargement pendant une partie réelle (vrai lancement, vraie
// sauvegarde localStorage, vrai chargement), comparés à la même partie jouée d'un trait.
// Critère : même état final (positions, crises, score, générateur) ; aucune unité ni crise dupliquée.
// Usage : node tools/alpha/saveload.js [missions=c4,asw,hc]
const { chromium } = require('playwright'); const path = require('path');
const P = path.resolve(__dirname, '../../proto'); const MIS = (process.argv[2] || 'c4,asw,hc').split(',');
(async () => {
  const b = await chromium.launch(); let fails = 0, n = 0;
  for (const sc of MIS) for (const nat of ['US', 'FR']) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 860 } }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { window.__noAutoSave = 1 });
    await p.goto('file://' + P + '/seuil-prototype.html'); await p.addScriptTag({ path: P + '/bots.js' }); await p.waitForTimeout(400);
    const r = await p.evaluate(({ sc, nat }) => {
      const A = window.__S, bot = mkBot();
      const dig = () => { const S = A.s, f = v => Math.round(v * 1e4) / 1e4;
        return JSON.stringify({ t: f(S.t), turn: S.turn, ten: f(S.tension), p: [f(S.se), f(S.cs), f(S.ri)], R: R.get(),
          u: S.units.map(u => [u.id, u.type, f(u.x), f(u.y), f(u.hp || 0), f(u.fuel || 0)]),
          s: S.ships.map(s => [s.id, f(s.x), f(s.y), s.hp]), c: S.crises.map(c => [c.type, f(c.start), !!c.closed, c.out]),
          hc: S.hc ? [S.hc.state, S.hc.lostIds.length] : null, mis: (S.mis || []).length, sc: A.score().s }) };
      const start = (seed) => { NAT = nat; pickSc = sc; draft = SC[sc].rec.slice(); begin(seed); A.s.running = false; };
      const run = (sec, withBot) => { for (let i = 0; i < sec * 10 && !A.s.over; i++) { A.step(.1); if (withBot && i % 50 === 0) bot(A.s) } };
      // partie d'un trait
      start(41); const nat0 = A.s.nat; run(330, true); const ref = dig(); const units0 = A.s.units.length, crises0 = A.s.crises.length;
      // même partie, 10 cycles de 30 s : sauvegarde, chargement, contrôle
      start(41); const log = []; let dupU = 0, dupC = 0, mid = [];
      for (let k = 0; k < 10; k++) { run(30, true); const before = dig(); if (!saveGame(true)) { log.push('save KO ' + (window.__svErr || '')); break }
        const e = loadGame(); if (e) { log.push('load KO ' + e); break }
        const after = dig(); if (before !== after) mid.push(k);
        const ids = A.s.units.map(u => u.id); if (new Set(ids).size !== ids.length) dupU++;
        const cid = A.s.crises.map(c => c.id); if (new Set(cid).size !== cid.length) dupC++; }
      run(30, true); const got = dig();
      return { nat0, same: got === ref, mid, dupU, dupC, log, units0, crises0, t: A.s.t, refT: JSON.parse(ref).t, scoreRef: JSON.parse(ref).sc, scoreGot: JSON.parse(got).sc,
        diff: got === ref ? null : Object.keys(JSON.parse(ref)).filter(k => JSON.stringify(JSON.parse(ref)[k]) !== JSON.stringify(JSON.parse(got)[k])) };
    }, { sc, nat });
    n++; const ok = r.same && !r.mid.length && !r.dupU && !r.dupC && !r.log.length && !errs.length && r.nat0 === nat; if (!ok) fails++;
    console.log((ok ? 'ok   ' : 'ÉCHEC ') + `${sc} ${nat} : 10 cycles, état identique à la partie d'un trait=${r.same}, écarts après chargement=${r.mid.join(',') || 'aucun'}, doublons unités=${r.dupU} crises=${r.dupC}, pays=${r.nat0}, t=${r.t}/${r.refT}, score ${r.scoreGot}/${r.scoreRef}${r.diff ? ' diff=' + r.diff.join(',') : ''}${r.log.length ? ' ' + r.log.join(';') : ''}${errs.length ? ' erreurs=' + errs.slice(0, 2).join(' | ') : ''}`);
    await ctx.close();
  }
  console.log(`\n${n - fails}/${n} contrôles réussis`); await b.close(); process.exit(fails ? 1 : 0);
})();
