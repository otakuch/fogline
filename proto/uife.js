// Fogline-engine : module de présentation unique (son, vue rapprochée, semi-3D) relié au gameplay par une interface d'événements.
// Contrôle : un seul module dans la page, abonnés internes, abonné extérieur, isolement des erreurs, lecture sans vérité,
// ordres refusés avec leur motif, ordres exécutés par la liste du jeu, mêmes résultats avec ou sans abonné extérieur.
const { chromium } = require('playwright'), fs = require('fs');
const html = fs.readFileSync(__dirname + '/t.html', 'utf8');
let n = 0, bad = 0;
const need = (c, m) => { n++; if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m) };
need(!/__AUDJS__|__V3DJS__|__S3DJS__|__FENGINE__/.test(html), 'page assemblée sans ancien marqueur');
need(html.split('/* ========== Fogline-engine 1.0').length === 2, 'un seul module Fogline-engine dans la page');
need(!fs.existsSync(__dirname + '/audio.js') && !fs.existsSync(__dirname + '/vue3d.js') && !fs.existsSync(__dirname + '/semi3d.js'), 'anciens fichiers retirés');
(async () => {
  const b = await chromium.launch(), errs = [];
  async function run(sub, mid) {
    const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { window.__noCW = 1 });
    await p.goto('file://' + __dirname + '/t.html'); await p.waitForTimeout(1200);
    const r = await p.evaluate(([sub, mid]) => {
      const A = __S, FE = A.FE, got = {}, all = [];
      if (sub) { FE.on('*', k => { got[k] = (got[k] || 0) + 1 }, 'test'); FE.on('crisis', () => { throw new Error('abonné en panne') }, 'panne'); FE.on('fire', (k, d) => all.push(d && d.u && d.u.id)) }
      A.newGame(21, { sc: 'a4', deck: A.SC.a4.rec, guided: false, novar: true });
      const S = A.s, out = {};
      for (let i = 0; i < 9000 && !S.over; i++) {
        A.step(.1);
        if (mid && i === 600) {
          const u = S.units.find(x => /frigate|patrol|ddg|lcs/i.test(x.k)) || S.units[0];
          const land = { x: 0, y: 0 }; out.cmds = FE.commands(u, land); out.badOrder = FE.order(u, 'inconnu', land);
          const no = out.cmds.find(c => !c.ok); out.no = no ? FE.order(u, no.id, land) : null; out.noItem = no || null;
          const view = FE.view(); out.view = view.length; out.viewKeys = Object.keys(view[0] || {});
          // lecture identique quand on change la vérité des contacts
          const sh = S.ships.filter(s => s.truth); const v1 = JSON.stringify(FE.view());
          const sv = sh.map(s => s.truth); sh.forEach(s => s.truth = s.truth === 'civil' ? 'raider' : 'civil');
          const v2 = JSON.stringify(FE.view()); sh.forEach((s, j) => s.truth = sv[j]); out.sameView = v1 === v2;
          const c = S.crises.find(c => !c.closed); out.crisis = c ? FE.crisis(c).length : -1;
          out.stopped = FE.act({ closed: true }, 'x');
        }
      }
      const snap = { t: Math.round(S.t * 10), over: S.over, units: S.units.map(u => [u.id, Math.round(u.x), Math.round(u.y), u.hp]), crises: S.crises.map(c => [c.type, c.closed, c.ok]), log: S.log.length, tens: Math.round(S.tension * 1000) };
      return { snap, got, all: all.length, st: FE.state(), subs: FE.subscribers(), errors: FE.errors.slice(0, 3), out };
    }, [sub, mid]);
    await p.close(); return r;
  }
  const a = await run(false, false), c = await run(true, true);
  need(a.st.name === 'Fogline-engine' && a.st.version === '1.0', 'nom et version : ' + a.st.name + ' ' + a.st.version);
  need(['son', 'carte', 'vue'].every(k => a.subs.includes(k)), 'abonnés internes : ' + a.subs.join(', '));
  const ev = a.st.events; need(Object.values(ev).reduce((x, y) => x + y, 0) > 0, 'le moteur publie ses événements : ' + JSON.stringify(ev));
  need(JSON.stringify(c.got) === JSON.stringify(ev), 'l’abonné extérieur reçoit chaque événement publié');
  need(c.all === (ev.fire || 0), 'filtre par type (tirs du joueur) : ' + c.all);
  need(c.errors.some(e => e.name === 'panne') && c.got.crisis === ev.crisis, 'un abonné en panne est consigné (' + c.errors.length + ') sans arrêter le jeu');
  need(JSON.stringify(a.snap) === JSON.stringify(c.snap), 'mêmes résultats avec ou sans abonné extérieur ni lecture (t ' + a.snap.t + ', ' + a.snap.crises.length + ' crises)');
  const o = c.out;
  need(o.cmds && o.cmds.length > 0 && o.cmds.every(x => x.id && x.label && !('run' in x)), 'liste des ordres exposée sans fonction d’exécution (' + (o.cmds || []).length + ')');
  need(o.badOrder && !o.badOrder.ok && o.badOrder.why === 'unknown', 'ordre inconnu refusé');
  need(!o.noItem || (o.no && !o.no.ok && o.no.why === o.noItem.why), 'ordre impossible refusé avec son motif : ' + (o.noItem ? o.noItem.why : 'aucun'));
  need(o.view > 0 && o.viewKeys.includes('aff') && !o.viewKeys.includes('truth'), 'lecture de la carte : ' + o.view + ' objets, sans vérité');
  need(o.sameView, 'la lecture ne change pas quand la vérité change');
  need(o.crisis >= -1 && o.stopped && !o.stopped.ok, 'actions de crise par la liste du jeu ; crise close refusée');
  need(!errs.length, 'aucune erreur de page ' + JSON.stringify(errs.slice(0, 2)));
  await b.close();
  console.log(bad ? `uife : ${bad} échec(s) sur ${n}` : `uife : ${n} contrôles, tous réussis`); process.exit(bad ? 1 : 0);
})();
