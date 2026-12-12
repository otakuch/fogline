// Alpha 0.1.0 : positions de départ des sous-marins adverses.
// Contrôle, par le vrai moteur (seuil-prototype.html), que le vrai sous-marin d'une crise `sub` naît :
// au même endroit avec la même graine ; à des endroits variés d'une graine à l'autre ; sur une case d'eau
// navigable assez profonde (SUBST.dOk, repli SUBST.dMin) ; à distance des unités, navires, convoi et autres contacts.
// Usage : node uisubstart.js [graines=8]
const { chromium } = require('playwright');
const NS = +(process.argv[2] || 8);
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/seuil-prototype.html'); await p.waitForTimeout(500);
  const r = await p.evaluate((NS) => {
    const A = window.__S, V = A.v50;
    const run = (sc, seed) => {
      window.__noEsc = 1; const pf = (typeof nvProf === 'function' && !SC[sc].tuto) ? nvProf(sc) : null;
      const ships = pf ? nvFleet(sc).ships : [], deck = SC[sc].rec.slice(), nat = natOpts(sc)[0], natP = natPlan(sc, nat, deck, ships);
      A.newGame(seed, { sc, deck, contested: true, nat, natPlan: natP, fleet: pf ? natP.ships.map(q => ({ cls: q.cls, cfg: q.cfg, id: q.id || null })) : null });
      A.startJams(); const S = A.s; S.running = false; const seen = {}, out = [];
      // occupants relevés juste avant chaque pas, pour mesurer la séparation au moment exact de l'apparition
      for (let i = 0; i < 16000 && !S.over; i++) {
        const occ = S.units.filter(u => u.x !== undefined && u.active !== false).map(u => ({ x: u.x, y: u.y }))
          .concat(S.ships.filter(s => !s.gone).map(s => ({ x: s.x, y: s.y })), S.crises.filter(k => k.type === 'sub' && k.sb && !k.closed).map(k => ({ x: k.sb.x, y: k.sb.y })));
        A.step(.1);
        for (const c of S.crises) if (c.type === 'sub' && c.sb && !seen[c.id]) {
          seen[c.id] = 1; if (c.truth !== 'sousmarin') continue;
          const s = c.sb, prev = occ.filter(o => !(o.x === s.x && o.y === s.y));
          out.push({ x: s.x, y: s.y, sea: V.seaAt(s.x, s.y), dep: V.seaDepth(s.x, s.y), free: Math.min(1e9, ...prev.map(o => Math.hypot(o.x - s.x, o.y - s.y))), t: Math.round(S.t) });
        }
      }
      return out;
    };
    const mis = Object.keys(SC).filter(k => !SC[k].tuto && JSON.stringify(SC[k].script || []).includes('"sub"'));
    const res = { mis: mis.length, SUBST: V.SUBST, same: [], spread: [], spawns: [] };
    for (const sc of ['asw'].concat(mis.filter(k => k !== 'asw').slice(0, 5))) {
      const firsts = [];
      for (let k = 0; k < NS; k++) { const seed = 11 + k * 29, a = run(sc, seed); a.forEach(z => res.spawns.push({ sc, seed, ...z })); if (a[0]) firsts.push(a[0]); if (k < 2) { const b2 = run(sc, seed); res.same.push({ sc, seed, eq: JSON.stringify(a.map(z => [z.x, z.y])) === JSON.stringify(b2.map(z => [z.x, z.y])) }) } }
      const xs = firsts.map(z => z.x), ys = firsts.map(z => z.y);
      res.spread.push({ sc, n: firsts.length, uniq: new Set(firsts.map(z => z.x + ',' + z.y)).size, w: Math.round(Math.max(...xs) - Math.min(...xs)), h: Math.round(Math.max(...ys) - Math.min(...ys)) });
    }
    return res;
  }, NS);
  let n = 0, fails = 0; const need = (c, m) => { n++; if (!c) { fails++; console.log('ÉCHEC ' + m) } };
  r.same.forEach(z => need(z.eq, `${z.sc} graine ${z.seed} : mêmes positions à graine égale`));
  r.spread.filter(z => z.n >= 3).forEach(z => need(z.uniq >= Math.ceil(z.n * .75) && Math.max(z.w, z.h) >= 60, `${z.sc} : premier sous-marin varié (${z.uniq}/${z.n} positions, étendue ${z.w}×${z.h})`));
  need(r.spread.filter(z => z.n >= 3).length >= 2, 'au moins deux missions avec un vrai sous-marin mesurées');
  const S0 = r.SUBST, low = r.spawns.filter(z => z.dep < S0.dOk).length;
  r.spawns.forEach(z => { need(z.sea, `${z.sc}/${z.seed} t${z.t} : case d'eau`); need(z.dep >= S0.dMin, `${z.sc}/${z.seed} t${z.t} : profondeur ${z.dep} m ≥ ${S0.dMin}`); need(z.free >= S0.sep - 1, `${z.sc}/${z.seed} t${z.t} : séparation ${Math.round(z.free)} ≥ ${S0.sep}`) });
  need(low <= r.spawns.length * .1, `profondeur visée (${S0.dOk} m) atteinte pour au moins 90 % des apparitions (${r.spawns.length - low}/${r.spawns.length})`);
  need(errs.length === 0, 'aucune erreur de page : ' + errs.slice(0, 2).join(' | '));
  console.log(JSON.stringify({ spread: r.spread, apparitions: r.spawns.length, sousCible: low, profMin: Math.min(...r.spawns.map(z => z.dep)), sepMin: Math.round(Math.min(...r.spawns.map(z => z.free))) }));
  console.log(`${n - fails}/${n} contrôles réussis`); await b.close(); process.exit(fails ? 1 : 0);
})();
