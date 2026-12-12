// Version 60 : réseau de capteurs (couverture combinée) et avion de guet aérien E-2D (engagement à distance des unités sol-air).
// Contrôles du moteur (mêmes règles pour l'interface et les scripts), puis de l'interface en français 1440 px et en anglais 390 px.
const { chromium } = require('playwright');
let n = 0, bad = 0;
const need = (c, m) => { n++; if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m) };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [lang, w, h] of [['fr', 1440, 900], ['en', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.route(/fonts\.g/, r => r.abort());
    await p.addInitScript(l => { window.__noCW = 1; try { localStorage.setItem('seuil.lang', l) } catch (_) {} }, lang);
    await p.goto('file://' + __dirname + '/t.html'); await p.waitForTimeout(900);
    await p.addScriptTag({ path: __dirname + '/bots.js' });
    const tag = lang + w;
    if (lang === 'fr') {
      // ---------- moteur ----------
      const r = await p.evaluate(() => {
        const A = __S, SC = A.SC, out = {};
        const withAw = Object.values(SC).filter(x => x.rec.includes('awacs')).map(x => x.id);
        out.ut = A.UT.awacs && A.UT.awacs.aew === 1 && A.UT.awacs.air === 1;
        /* alpha 0.1.0 : l'E-2D sert aussi aux survols inconnus (incursion au script ou au tirage) */ const awWhy = x => x.script.some(e => e[1] === 'salvo' || e[1] === 'swarm' || e[1] === 'incursion') || !!(x.pool && x.pool.incursion);
        out.recOk = withAw.every(id => awWhy(SC[id])) && Object.values(SC).filter(x => x.id !== 'tuto' && x.script.some(e => e[1] === 'salvo' || e[1] === 'swarm')).every(x => x.rec.includes('awacs'));
        out.nAw = withAw.length;
        // réseau : partie l12 (destroyer, LCS, P-8, batterie, E-2D)
        A.newGame(7, { sc: 'l12', deck: SC.l12.rec, guided: false, novar: true }); let S = A.s;
        const U = k => S.units.find(u => u.type === k || A.UT[u.type].base === k);
        const d = U('frigate'), l = S.units.find(u => A.UT[u.type].naval && u !== d && !A.UT[u.type].sub), aw = S.units.find(u => u.type === 'awacs'), bt = S.units.find(u => u.type === 'battery'), rc = S.units.find(u => u.type === 'recon');
        const park = (u, x, y) => { u.x = x; u.y = y; u.path = []; u.ready = 0 };
        S.units.forEach(u => { if (u.x !== undefined) park(u, 100 + Math.random() * 5, 100) });
        // tout le monde loin : chacun seul
        S.units.forEach((u, i) => { if (u.x !== undefined) park(u, 200 + i * 150, 200) });
        A.step(.1);
        out.alone = A.netF(d) === 1 && A.netF(l) === 1;
        park(d, 600, 500); park(l, 650, 500); A.step(.1);
        out.pair = (A.netGrp(d) || []).includes(l) && Math.abs(A.netF(d) - 1.1) < 1e-9 && Math.abs(A.covR(d) - A.sensorR(d) * 1.1) < 1e-9;
        park(bt, 625, 540); A.step(.1);
        out.three = Math.abs(A.netF(d) - 1.2) < 1e-9 && Math.abs(A.netF(bt) - 1.2) < 1e-9;
        l.active = false; A.step(.1);
        out.silent = !A.netNode(l) && Math.abs(A.netF(d) - 1.1) < 1e-9;
        l.active = true; park(l, 750, 500); A.step(.1);
        out.far = !(A.netGrp(d) || []).includes(l) && A.netF(l) === 1;
        out.droneOut = !A.radK('drone') && !A.radK('sof') && A.radK('awacs');
        // E-2D : liaison longue, sans bonus pour lui-même, faible sur les navires
        park(aw, 600, 330); A.step(.1);
        out.awLink = (A.netGrp(d) || []).includes(aw) && A.netF(aw) === 1 && A.awOf(d) === aw && Math.abs(A.shipR(aw) - A.sensorR(aw) * A.NET.srf) < 1e-9 && A.netF(d) === A.netF(d);
        out.awNoBonus = Math.abs(A.netF(d) - 1.1) < 1e-9; // l'E-2D n'ajoute pas de bonus de recouvrement
        // couverture combinée : un contact sans transpondeur entre la portée seule et la portée combinée est vu grâce au réseau
        park(aw, 100, 800); park(l, 650, 500); A.step(.1);
        const R0 = A.sensorR(d), Rc = A.covR(d);
        const s = S.ships.find(x => !x.ais) || S.ships[0]; s.ais = false; s.path = []; s.v = 0; s.hold = 1;
        S.ships.forEach(x => { if (x !== s) { x.x = 20; x.y = 20; x.path = [] } }); s.x = 600; s.y = 500 - (R0 + Rc) / 2; if (A.seaAt && !A.seaAt(s.x, s.y)) { }
        rc && park(rc, 100, 800); park(bt, 100, 820);
        s.seen = false; s.visible = false; s.located = false; A.step(.1);
        out.seenNet = !!s.visible && dist2(s, d) > R0;
        park(l, 1000, 800); A.step(.1); A.step(.1);
        out.notAlone = !s.visible || s.located;
        function dist2(a, b2) { return Math.hypot(a.x - b2.x, a.y - b2.y) }
        // engagement à distance : un missile vers le destroyer, attempt à distance avec l'E-2D, pas sans
        const shoot = (withAw) => {
          A.newGame(11, { sc: 'l12', deck: SC.l12.rec, guided: false, novar: true }); S = A.s;
          const d = S.units.find(u => u.type === 'frigate' || A.UT[u.type].base === 'frigate'), aw = S.units.find(u => u.type === 'awacs');
          S.units.forEach((u, i) => { if (u.x !== undefined && u !== d) { u.x = 100 + i * 10; u.y = 850; u.path = [] } });
          d.path = []; d.def = 10; d.active = true; aw.ready = 0; aw.path = [];
          if (withAw) { aw.x = d.x + 40; aw.y = d.y + 40 } else { aw.x = 50; aw.y = 50 }
          S.mis = [{ x: d.x + 200, y: d.y, tg: d, v: 48, side: 'r', n: 9001, pk: .72 }]; const m = S.mis[0];
          let at = null, atL = null; const ic0 = S.icR || 0;
          for (let i = 0; i < 80 && S.mis.includes(m); i++) { A.step(.1); if (m.icR && at === null) at = Math.hypot(m.x - d.x, m.y - d.y); if (m.ic && atL === null) atL = Math.hypot(m.x - d.x, m.y - d.y) }
          return { rem: (S.icR || 0) - ic0, at, atL, gone: !S.mis.includes(m) };
        };
        out.shotAw = shoot(true); out.shotNo = shoot(false);
        // dossier : défense désignée à distance seulement avec l'E-2D
        A.newGame(11, { sc: 'l12', deck: SC.l12.rec, guided: false, novar: true }); S = A.s;
        { const d = S.units.find(u => u.type === 'frigate' || A.UT[u.type].base === 'frigate'), aw = S.units.find(u => u.type === 'awacs'); S.units.forEach((u, i) => { if (u.x !== undefined && u !== d) { u.x = 80 + i * 10; u.y = 860; u.path = [] } }); aw.ready = 0; aw.x = 50; aw.y = 50; A.step(.1);
          const o = { x: d.x + 140, y: d.y }; out.defNo = A.trkDef(o) === undefined; aw.x = d.x + 60; aw.y = d.y; A.step(.1); out.defAw = A.trkDef(o) === d }
        // salve : tirs à distance sur les pistes
        A.newGame(5, { sc: 'i15', deck: SC.i15.rec, guided: false, novar: true }); S = A.s;
        { let i = 0; const bot = mkBot({}); for (; i < 16000 && !S.over; i++) { A.step(.1); if (i % 50 === 0) bot(S) } out.salvo = { swR: S.swR || 0, icR: S.icR || 0, icRok: S.icRok || 0, over: S.over } }
        // même tirage, même résultat
        const g1 = playGame(21, 'a4', {}, mkBot({})), g2 = playGame(21, 'a4', {}, mkBot({}));
        out.same = JSON.stringify(g1) === JSON.stringify(g2);
        const c1 = playGame(21, 'c1', {}, mkBot({})); out.c1 = { icR: A.s.icR || 0, swR: A.s.swR || 0, aw: A.s.units.some(u => u.type === 'awacs') };
        out.end = A.expEnd ? A.expEnd().includes(t('exp.net')) : 'n/a';
        out.view = FEv();
        function FEv() { A.newGame(3, { sc: 'a4', deck: SC.a4.rec, guided: false, novar: true }); A.step(.1); const v = A.FE.view(); return v.some(x => x.type === 'avion') }
        return out;
      });
      need(r.ut, tag + ' unité E-2D déclarée (guet aérien)');
      need(r.recOk, tag + ` E-2D dans les ${r.nAw} scénarios qui prévoient une salve, un essaim ou un survol inconnu, et seulement eux`);
      need(r.alone, tag + ' unités isolées : pas de bonus');
      need(r.pair, tag + ' deux unités radar à moins de 70 : même réseau, couverture +10 %');
      need(r.three, tag + ' trois unités radar proches : +20 %');
      need(r.silent, tag + ' une unité en silence radar sort du réseau');
      need(r.far, tag + ' une unité éloignée reste seule');
      need(r.droneOut, tag + ' drones à caméra et forces à pied hors du réseau radar');
      need(r.awLink, tag + ' E-2D relié à 220, sans bonus pour lui-même, portée réduite sur les navires');
      need(r.awNoBonus, tag + ' l’E-2D n’ajoute pas de bonus de recouvrement');
      need(r.seenNet, tag + ' contact vu au-delà de la portée seule grâce au réseau');
      need(r.notAlone, tag + ' le même contact n’est plus vu quand le voisin s’éloigne');
      need(r.shotAw.rem === 1 && r.shotAw.at > 65 && r.shotAw.at <= 140, tag + ` tentative à distance avec l’E-2D (à ${Math.round(r.shotAw.at)} de la cible)`);
      need(r.shotNo.rem === 0 && (r.shotNo.atL === null || r.shotNo.atL < 65), tag + ' sans E-2D : seule la défense rapprochée, à moins de 65');
      need(r.defNo && r.defAw, tag + ' dossier : défense désignée à 140 seulement avec l’E-2D');
      need(r.salvo.over && r.salvo.swR + r.salvo.icR > 0, tag + ` partie complète i15 : ${r.salvo.swR} tirs à distance sur pistes, ${r.salvo.icR} sur missiles`);
      need(r.same, tag + ' même tirage, même résultat (a4)');
      need(r.c1.icR === 0 && r.c1.swR === 0 && !r.c1.aw, tag + ' mission sans menace aérienne : ni E-2D ni tir à distance');
      need(r.end === true, tag + ' bilan : ligne « Engagement à distance »');
      need(r.view, tag + ' Fogline-engine voit l’E-2D comme un avion');
    }
    // ---------- interface ----------
    await p.evaluate(() => { __S.brief('a4', false) }); await p.waitForTimeout(250);
    await p.click('[data-a=begin]'); await p.waitForTimeout(300); const ack = await p.$('[data-a=ack]'); if (ack) await ack.click(); await p.waitForTimeout(400);
    await p.evaluate(() => {
      const A = __S, S = A.s; S.running = false; const d = S.units.find(u => A.UT[u.type].base === 'frigate' || u.type === 'frigate'), aw = S.units.find(u => u.type === 'awacs');
      const nv = S.units.filter(u => A.UT[u.type].naval); nv.forEach((u, i) => { u.x = d.x + i * 45; u.y = d.y + i * 15; u.path = [] }); aw.ready = 0; aw.x = d.x + 60; aw.y = d.y - 60; aw.path = []; A.step(.1); S.sel = d; D() });
    await p.waitForTimeout(400);
    const txt1 = await p.evaluate(() => (document.getElementById('rightC') || document.body).innerText);
    await p.evaluate(() => { const S = __S.s; S.sel = S.units.find(u => u.type === 'awacs'); D() }); await p.waitForTimeout(400);
    const ui = await p.evaluate(t1 => { const A = __S, sheetAw = (document.getElementById('rightC') || document.body).innerText;
      return { net: t1.includes(t('net.h')) && t1.includes(t('net.rem')), aw: sheetAw.includes(t('sn.aew')) && sheetAw.includes(t('net.h')), miss: A.missing(), sw: document.documentElement.scrollWidth <= window.innerWidth + 1 } }, txt1);
    need(ui.net, tag + ' fiche du destroyer : réseau et engagement à distance');
    need(ui.aw, tag + ' fiche de l’E-2D : radar de guet et réseau');
    await p.evaluate(() => { __S.LAY.sensor = true; D() }); await p.waitForTimeout(300);
    if (lang === 'fr') await p.screenshot({ path: '/tmp/v60-reseau-fr.png' }).catch(() => {});
    need(!ui.miss.length, tag + ' aucun texte manquant ' + JSON.stringify(ui.miss.slice(0, 3)));
    need(ui.sw, tag + ' pas de défilement horizontal');
    need(!errs.length, tag + ' aucune erreur ' + JSON.stringify(errs.slice(0, 2)));
    await p.close();
  }
  await b.close();
  console.log(bad ? `uiv60 : ${bad} échec(s) sur ${n}` : `uiv60 : ${n} contrôles, tous réussis`); process.exit(bad ? 1 : 0);
})();
