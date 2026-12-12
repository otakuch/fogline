// Alpha 0.1.0 (12 décembre 2026) : survol inconnu, avion de guet aérien et chasseurs d'interception.
// Contrôle, par le vrai moteur (t.html) : dotation des missions à survol, procédure suivi → appel radio →
// identification à vue → interception, refus motivés, séparation vérité / connaissance, échéance minimale,
// textes FR/EN, dossier, bilan, même graine même partie, partie complète jouée par le script de référence.
// Usage : node uiinc.js
const { chromium } = require('playwright');
let n = 0, bad = 0;
const need = (c, m) => { n++; if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m) };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/fonts\.g/, r => r.abort());
  await p.addInitScript(() => { window.__noCW = 1; try { localStorage.setItem('seuil.lang', 'fr') } catch (_) {} });
  await p.goto('file://' + __dirname + '/t.html'); await p.waitForTimeout(900);
  await p.addScriptTag({ path: __dirname + '/bots.js' });
  const r = await p.evaluate(() => {
    const A = __S, SC = A.SC, out = {};
    // ---------- dotation ----------
    const incN = x => x.script.filter(e => e[1] === 'incursion').length, hasInc = x => x.id !== 'tuto' && (incN(x) > 0 || !!(x.pool && x.pool.incursion));
    const L = Object.values(SC).filter(hasInc);
    out.nInc = L.length;
    out.rec = L.every(x => x.rec.includes('awacs') && x.rec.filter(k => k === 'fighter').length >= (incN(x) >= 2 ? 2 : 1));
    out.recBad = L.filter(x => !(x.rec.includes('awacs') && x.rec.includes('fighter'))).map(x => x.id);
    // ---------- procédure, mission i9 (deux survols, deux chasseurs) ----------
    A.newGame(5, { sc: 'i9', deck: SC.i9.rec, guided: false, novar: true }); let S = A.s; S.running = false;
    out.twoF = S.units.filter(u => u.type === 'fighter').length === 2 && S.units.some(u => u.type === 'awacs');
    const aw = S.units.find(u => u.type === 'awacs'), F = S.units.filter(u => u.type === 'fighter');
    const park = (u, x, y) => { u.x = x; u.y = y; u.path = []; u.task = null };
    // tous les capteurs loin et hors service : personne ne voit la piste
    const keep = new Map(S.units.map(u => [u, u.ready])); S.units.forEach(u => { u.ready = 1e9 });
    S.timer = 'hard'; A.startCrisis('incursion'); const c = S.crises[S.crises.length - 1]; const truth0 = c.truth;
    out.clock = c.deadline - S.t >= A.IC.clock - 1e-6;
    const acts = () => A.crisisActions(c), act = id => acts().find(a => a.id === id);
    for (let i = 0; i < 30; i++) A.step(.2);
    out.noTrk = !c.ic.est && c.ic.trk === 0;
    out.aRefTrk = !act('A').ok && /Piste non établie/.test(act('A').why) && !act('B').ok && !act('call').ok && !act('ident').ok;
    out.cOk = act('C').ok;
    // l'E-2D revient : la piste s'établit en 6 s
    S.units.forEach(u => { u.ready = keep.get(u) }); F.forEach(f => { f.ready = 1e9 });
    S.units.filter(u => u !== aw).forEach(u => { if (u.x !== undefined && A.icAirR(u)) u.ready = 1e9 });
    park(aw, c.tr.x + 60, c.tr.y); aw.ready = 0;
    A.step(.2); out.held = c.ic.held && c.ic.by === aw.id && !!c.ic.est;
    for (let i = 0; i < 32; i++) A.step(.2);
    out.trk = c.ic.trk >= A.IC.trk;
    out.aRefCall = !act('A').ok && /Appel radio/.test(act('A').why) && act('call').ok;
    // perte de la piste : la position connue reste figée, la vérité continue
    aw.ready = 1e9; for (let i = 0; i < 25; i++) A.step(.2);
    out.stale = !c.ic.held && Math.hypot(c.ic.est.x - c.tr.x, c.ic.est.y - c.tr.y) > 1 && !act('call').ok && /Aucun capteur/.test(act('call').why);
    aw.ready = 0; park(aw, c.tr.x + 60, c.tr.y); A.step(.2);
    // appel radio
    A.doAct(act('call')); out.callPend = c.ic.call === 1 && !act('call').ok && /en cours/.test(act('A').why);
    for (let i = 0; i < 55; i++) A.step(.2);
    out.call = c.ic.call === 2 && c.ev.some(e => e.kind === 'radio' && e.prov === 'RADIO') && ['rep', 'sil'].includes(c.ic.callRes);
    out.callCoh = (c.ic.callRes === 'rep') === (c.ev.find(e => e.kind === 'radio').lab === 'erreur');
    out.aRefId = !act('A').ok && /Identification visuelle/.test(act('A').why);
    // identification : un chasseur rendu disponible, envoyé par l'ordre
    const f = F[0]; f.ready = 0; out.idOk = act('ident').ok; A.doAct(act('ident'));
    out.idTask = f.task && f.task.kind === 'icid' && f.task.c === c.id && !act('ident').ok;
    let k = 0; while (!c.ic.idd && k++ < 900) A.step(.2);
    out.idd = c.ic.idd && c.ic.idBy === f.id && c.ev.some(e => e.kind === 'visual') && !f.task;
    out.truthSame = c.truth === truth0;
    out.aOk = act('A').ok && act('B').ok;
    // interception
    A.doAct(act('A')); out.chosen = c.choice === 'A' && f.task && f.task.kind === 'intercept' && f.task.c === c.id;
    k = 0; while (!c.closed && k++ < 400) A.step(.2);
    out.closed = c.closed && (S.icS || {}).int === 1 && (S.icS || {}).id === 1 && (S.icS || {}).call === 1 && (S.icS || {}).trk >= 1;
    // ---------- dossier et textes ----------
    S.timer = 'easy'; A.startCrisis('incursion'); const c2 = S.crises[S.crises.length - 1];
    const keys = ['a.call', 'a.ident', 'why.ic.trk', 'why.ic.notrk', 'why.ic.call', 'why.ic.callw', 'why.ic.called', 'why.ic.id', 'why.ic.idd', 'why.ic.idgo', 'l.ic.trk', 'l.ic.lost', 'l.ic.call', 'l.ic.call.rep', 'l.ic.call.sil', 'l.ic.idgo', 'l.ic.id', 'ic.h', 'ic.s1', 'ic.s2', 'ic.s3', 'ic.s4', 'ic.trk.v', 'ic.held', 'ic.old', 'ic.no', 'ic.todo', 'ic.call.1', 'ic.call.rep', 'ic.call.sil', 'ic.id.ok', 'ic.id.go', 'ic.ok4', 'ic.no4', 'ic.d', 'st.icid', 'src.radio', 'exp.ic', 'exp.ic.v', 'adv.ic.call', 'adv.ic.id'];
    out.txt = keys.filter(k => !A.I18N.fr[k] || !A.I18N.en[k]);
    // ---------- parties complètes, script de référence ----------
    const g1 = playGame(21, 'i9', { contested: true }, mkBot({})), s1 = JSON.stringify(A.s.icS || {});
    const g2 = playGame(21, 'i9', { contested: true }, mkBot({})), s2 = JSON.stringify(A.s.icS || {});
    out.same = g1.s === g2.s && s1 === s2; out.icS = s1;
    let ints = 0, ids = 0, calls = 0, before = 0;
    for (const sc of ['ia', 'i5', 'i9', 'i14', 'e4', 'f3']) for (const seed of [3, 9]) {
      const g = playGame(seed, sc, { contested: true }, mkBot({ oracle: true })), q = A.s.icS || {};
      ints += q.int || 0; ids += q.id || 0; calls += q.call || 0;
      // aucune interception sans identification préalable sur la même piste
      A.s.crises.filter(x => x.type === 'incursion' && (x.choice === 'A' || x.choice === 'B')).forEach(x => { if (!(x.ic && x.ic.idd && x.ic.call === 2 && x.ic.trk >= A.IC.trk)) before++ });
    }
    out.full = { ints, ids, calls, before };
    return out;
  });
  need(r.rec, `missions à survol inconnu (${r.nInc}) : E-2D et chasseurs, deux chasseurs s'il y a deux survols au script ${r.recBad.join(',')}`);
  need(r.twoF, 'i9 : deux chasseurs et un E-2D dans la partie');
  need(r.clock, 'échéance d\'un survol au moins 120 s, même en mode difficile');
  need(r.noTrk, 'sans capteur aérien : aucune position connue du joueur');
  need(r.aRefTrk, 'interception, démonstration, appel et identification refusés avec le motif « piste non établie »');
  need(r.cOk, 'suivre au radar reste possible à tout moment');
  need(r.held, 'l\'E-2D tient la piste et en donne la position');
  need(r.trk, 'piste établie après 6 s de suivi');
  need(r.aRefCall, 'piste établie : interception refusée, motif « appel radio d\'abord », appel possible');
  need(r.stale, 'piste perdue : dernière position figée, vérité qui continue, appel refusé faute de capteur');
  need(r.callPend, 'appel en cours : motif affiché, pas de second appel');
  need(r.call, 'appel radio : preuve RADIO ajoutée, réponse ou silence');
  need(r.callCoh, 'message de l\'appel conforme à la preuve tirée (et non à la vérité)');
  need(r.aRefId, 'appel fait : interception refusée, motif « identification visuelle d\'abord »');
  need(r.idOk && r.idTask, 'ordre d\'identification : un chasseur part, l\'ordre n\'est pas doublé');
  need(r.idd, 'identification à vue par le chasseur, preuve visuelle, tâche close');
  need(r.truthSame, 'la vérité du survol ne change pas pendant la procédure');
  need(r.aOk, 'trois étapes faites : interception et démonstration possibles');
  need(r.chosen && r.closed, 'interception par le chasseur identificateur, crise close, compteurs du bilan');
  need(r.txt.length === 0, 'textes FR et EN présents ' + r.txt.join(','));
  need(r.same, 'même graine, même partie (i9) ' + r.icS);
  need(r.full.before === 0, `parties complètes : aucune interception sans suivi, appel et identification (${JSON.stringify(r.full)})`);
  need(r.full.ints > 0 && r.full.ids >= r.full.ints, 'le script joue la procédure jusqu\'à l\'interception');
  // ---------- interface : dossier ouvert sur un survol ----------
  await p.evaluate(() => { const A = __S; A.newGame(5, { sc: 'i9', deck: A.SC.i9.rec, guided: false, novar: true }); const S = A.s; S.running = false; A.startCrisis('incursion'); S.sel = S.crises[S.crises.length - 1]; for (let i = 0; i < 40; i++) A.step(.2); D() });
  await p.waitForTimeout(500);
  const ui = await p.evaluate(() => { const t = document.getElementById('rightC'); return t ? t.innerText : '' });
  need(/Procédure d’interception/.test(ui) && /Suivi/.test(ui) && /Appel radio/.test(ui) && /Identification à vue/.test(ui), 'dossier : procédure en quatre étapes affichée');
  need(!/\{[a-d]\}/.test(ui), 'dossier : aucun gabarit non rempli');
  // ---------- anglais, 390 px ----------
  const q = await b.newPage({ viewport: { width: 390, height: 844 } });
  q.on('pageerror', e => errs.push(e.message)); await q.route(/fonts\.g/, r => r.abort());
  await q.addInitScript(() => { window.__noCW = 1; try { localStorage.setItem('seuil.lang', 'en') } catch (_) {} });
  await q.goto('file://' + __dirname + '/t.html'); await q.waitForTimeout(900);
  await q.evaluate(() => { const A = __S; A.newGame(5, { sc: 'i9', deck: A.SC.i9.rec, guided: false, novar: true }); const S = A.s; S.running = false; A.startCrisis('incursion'); S.sel = S.crises[S.crises.length - 1]; for (let i = 0; i < 40; i++) A.step(.2); D() });
  await q.waitForTimeout(500);
  const en = await q.evaluate(() => { const t = document.getElementById('rightC'); return { txt: t ? t.textContent : '', ov: document.documentElement.scrollWidth - innerWidth } });
  need(/Interception procedure/.test(en.txt) && /Radio call/.test(en.txt) && /Visual identification/.test(en.txt) && !/\{[a-d]\}/.test(en.txt), 'anglais 390 px : procédure affichée, gabarits remplis');
  need(en.ov <= 1, 'anglais 390 px : pas de défilement horizontal (' + en.ov + ')');
  need(errs.length === 0, 'aucune erreur de page ' + errs.slice(0, 3).join(' | '));
  console.log(`${n - bad}/${n} contrôles réussis`);
  await b.close(); process.exit(bad ? 1 : 0);
})();
