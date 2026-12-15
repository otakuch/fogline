// FOGLINE alpha 0.1.0 : matrice automatisée mission × pays × graine × stratégie, jouée par le vrai moteur
// de la page publiée (seuil-prototype.html), avec le même lancement que le bouton « Commencer la mission »
// (natPlan, flotte, pays). Ce n'est pas un playtest humain : les scripts ne lisent pas l'écran.
// Usage : node tools/alpha/matrix.js [graines=5] [missions=c4,asw,hc] > rapport.json
const { chromium } = require('playwright'); const path = require('path');
const ROOT = path.resolve(__dirname, '../..'), P = path.join(ROOT, 'proto');
const seeds = +(process.argv[2] || 5), MIS = (process.argv[3] || 'c4,asw,hc').split(',');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 860 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + P + '/seuil-prototype.html'); await p.addScriptTag({ path: P + '/bots.js' }); await p.waitForTimeout(400);
  const out = await p.evaluate(({ seeds, MIS }) => {
    const A = window.__S, rows = [];
    const STRAT = { prudence: () => mkBot({ noFire: true }), offensive: () => mkBot({ trigger: true, posture: 4 }), secours: () => {
      const base = mkBot({noFire:true, support:true});
      return S => {
        for(const c of S.crises.filter(c=>!c.closed&&!c.choice&&!c.silent&&['hcloss','evac','sar'].includes(c.type))){
          const a=A.crisisActions(c).find(a=>a.ok&&/^(resc|rescue|evac|help|lift|assist)$/.test(a.id));
          if(a) A.doAct(a);
        }
        base(S);
      };
    }, inaction: () => null };
    const play = (seed, sc, nat, pol) => {
      window.__noEsc = 1; window.__subZone = 0; window.__noDir = 0;
      const pf = (typeof nvProf === 'function' && !SC[sc].tuto) ? nvProf(sc) : null;
      const ships = pf ? nvFleet(sc).ships : [], deck = SC[sc].rec.slice();
      const opts = natOpts(sc), natC = opts.includes(nat) ? nat : null;
      if (!natC) return { na: 1, why: 'pays non proposé par la mission : ' + opts.join('/') };
      const natP = natPlan(sc, natC, deck, ships);
      A.newGame(seed, { sc, deck, contested: true, nat: natC, natPlan: natP, fleet: pf ? natP.ships.map(q => ({ cls: q.cls, cfg: q.cfg, id: q.id || null })) : null });
      A.startJams(); const S = A.s; S.running = false;
      const fp = S.units.map(u => [u.type, u.x | 0, u.y | 0, u.def || 0, u.ammo || 0].join(':')).sort().join('|');
      const codes = S.units.map(u => u.code || u.cs || u.id).slice(0, 8);
      let i = 0, tgtMax = 0, tensMax = 0, starts = [];
      for (; i < 16000 && !S.over; i++) {
        A.step(.1); if (pol && i % 50 === 0) pol(S);
        if (i % 10 === 0) { tensMax = Math.max(tensMax, S.tension || 0); (S.crises || []).forEach(c => { if (typeof c.cov === 'number' && isFinite(c.cov)) tgtMax = Math.max(tgtMax, c.cov) }) }
      }
      const r = A.score(); const cr = S.crises || [];
      cr.forEach(c => starts.push(c.start)); starts.sort((a, b) => a - b);
      let gap = Infinity; for (let k = 1; k < starts.length; k++) gap = Math.min(gap, starts[k] - starts[k - 1]);
      return { s: r.s, ok: r.ok ? 1 : 0, stars: r.stars, obj: +(r.doneO / r.allO).toFixed(2), done: S.over ? 1 : 0, t: Math.round(S.t),
        crises: cr.length, types: cr.map(c => c.type).join(','), lost: cr.filter(c => c.closed && c.out < .5).length, falseEng: (S.falseEng || 0) + (S.falseBoard || 0),
        unitsLost: S.unitsLost || 0, shots: S.shots || 0, tensMax: +tensMax.toFixed(2), seuil1: S.seuil1 ? 1 : 0, cgc: Math.round(r.cgc || 0),
        minGap: Number.isFinite(gap) ? Math.round(gap) : null, hcloss: cr.filter(c => c.type === 'hcloss').length,
        convoyLost: S.hc ? S.hc.lostIds.length : undefined, convoyN0: S.hc ? S.hc.initialProtectedShipIds.length : undefined, convoyThr: S.hc ? (S.hc.thr ? 1 : 0) : undefined, convoyState: S.hc ? S.hc.state : undefined,
        asmMax: +tgtMax.toFixed(3), asmTg: S.asmTg || 0,
        fuel: S.units.reduce((n,u)=>n+Math.round(u.fuel||0),0), remaining:Math.round((S.turns||0)*30-S.t), nat: S.nat, fp, codes };
    };
    for (const sc of MIS) for (const nat of ['US', 'FR']) for (const [sn, mk] of Object.entries(STRAT)) for (let sd = 1; sd <= seeds; sd++) {
      let r; try { r = play(sd + 100, sc, nat, mk()) } catch (e) { r = { err: String(e && e.message || e) } }
      rows.push({ sc, nat, strat: sn, seed: sd + 100, ...r });
    }
    return rows;
  }, { seeds, MIS });
  console.log(JSON.stringify({ when: new Date().toISOString(), seeds, missions: MIS, pageErrors: errs, rows: out }, null, 1));
  await b.close();
})();
