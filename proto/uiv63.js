// Version 63 : briefing de mission QHD et choix du pays (France–États-Unis, monde V3).
// Servi en HTTP. Contrôle l'état, le câblage et la mise en page ; pas la lisibilité réelle ni le confort.
// Usage : node uiv63.js
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const FORBID = /Fiche d’unité|Fiche d'unité|Fiche unité|Illustration|Maquette|Démo|Exercice fictif|Scénario fictif|EXERCICE FICTIF|Unit sheet|Mock-?up|\bDemo\b|Fictional exercise|Fictional scenario/i;
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/proto/t.html';
  const b = await chromium.launch(); let fails = 0, n = 0;
  const need = (c, m) => { n++; if (!c) { fails++; console.log('ÉCHEC ' + m) } else console.log('ok   ' + m) };
  const open = async o => { const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.touch }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', q => { if (/\.(svg|png|webp)$/.test(q.url())) errs.push('image ' + q.url()) });
    await p.addInitScript(([l, c]) => { try { localStorage.setItem('seuil.lang', l); localStorage.setItem('seuil.nat', c); localStorage.removeItem('seuil.save') } catch (_) { } }, [o.lang || 'fr', o.nat || 'US']);
    await p.goto(URL0); await p.waitForTimeout(800); await p.evaluate(() => { window.__noCW = 1 });
    if (o.m) { await p.evaluate(m => __S.brief(m, false), o.m); await p.waitForTimeout(300) }
    return { ctx, p, errs, st: (f, a) => p.evaluate(f, a), wait: ms => p.waitForTimeout(ms) } };
  const rows = st => st(() => [...document.querySelectorAll('.bf-row:not(.bf-grp)')].map(e => e.dataset.v));
  const noHScroll = st => st(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.bf *')].every(e => { const r = e.getBoundingClientRect(); return r.width === 0 || r.right <= innerWidth + 1 }));

  /* 1. QHD, États-Unis puis France, identifiants annoncés = identifiants créés */
  for (const nat of ['US', 'FR']) for (const m of ['c1', 'f2', 'asw', 'l12', 'g3', 'a4', 'e6', 'm6']) {
    const T = await open({ w: 2560, h: 1440, m, nat }), { st, p } = T;
    const R = await rows(st), seed = await st(() => BF.seed);
    const live = await st(([s]) => { let k = 0; const ng = window.newGame; window.newGame = function () { k++; return ng.apply(this, arguments) }; document.querySelector('.bf [data-a=begin]').click(); document.querySelector('.bf [data-a=begin]') && document.querySelector('.bf [data-a=begin]').click(); window.newGame = ng; const S = __S.s; return { k, seed: S.seed, nat: S.nat, ids: S.units.map(u => u.id).concat(S.units.flatMap(u => (u.air || []).map(a => a.id).concat((u.teams || []).map(q => q.id)))), off: Object.keys(S.cap || {}), air: S.units.filter(u => u.type === 'helo').length, tm: S.t } }, [seed]);
    const onMap = R.filter(id => live.ids.includes(id)), offR = R.filter(id => !live.ids.includes(id));
    need(live.k === 1, `${nat} ${m} : un seul monde créé malgré le double clic`);
    need(live.seed === seed && live.nat === nat, `${nat} ${m} : graine du briefing (${seed}) et pays (${live.nat}) repris au lancement`);
    need(onMap.length + offR.length === R.length && live.ids.every(id => R.includes(id)), `${nat} ${m} : chaque instance créée figure au briefing avec le même identifiant (${live.ids.length} sur carte ou à bord, ${offR.length} hors carte)`);
    need(live.air === 0 && live.tm === 0, `${nat} ${m} : aucun aéronef embarqué en vol au départ, temps à 0`);
    if (nat === 'FR') need(await st(() => __S.s.units.every(u => !/Arleigh|Freedom|Independence|Poseidon|Virginia|Seahawk|SEAL/.test(cnClass(u).cls)) && __S.s.units.every(u => !natOf(u) || !/class="cnsil(?! pic)/.test(cnSil(u)))), `FR ${m} : en partie, le panneau d’unité affiche la classe française sans silhouette empruntée`);
    if (nat === 'FR' && m === 'asw') { await p.screenshot({ path: '/tmp/uiv63-fr-asw.png' }) }
    need(!T.errs.length, `${nat} ${m} : aucune erreur (${T.errs.join(' | ')})`); await T.ctx.close() }

  /* 2. Changement de pays avant départ : remplacement propre, même graine, capacités */
  { const T = await open({ w: 2560, h: 1440, m: 'asw' }), { st, p, wait } = T;
    const us = await rows(st), seed = await st(() => BF.seed);
    await p.click('[data-a=bfnat][data-v=FR]'); await wait(150); const fr = await rows(st);
    await p.click('[data-a=bfnat][data-v=US]'); await wait(150); const us2 = await rows(st);
    await p.click('[data-a=bfnat][data-v=FR]'); await wait(150); const fr2 = await rows(st);
    need(us.includes('DDG-1') && !fr.includes('DDG-1') && fr.includes('FREMM-1') && fr.includes('SNA-1') && fr.includes('ATL2-1'), 'pays : classes françaises (FREMM, Suffren, Atlantique 2) à la place des classes américaines');
    need(JSON.stringify(us) === JSON.stringify(us2) && JSON.stringify(fr) === JSON.stringify(fr2) && us.length === fr.length, `pays : aller-retour sans cumul (${us.length} et ${fr.length} moyens)`);
    need(await st(() => BF.seed) === seed, 'pays : la graine ne change pas');
    const lcs = await st(() => { const r = BF.R.rows.find(x => x.id === 'FREMM-2'); return r && r.p.cls });
    need(lcs === 'fr.aquitaine', 'pays : le LCS porteur d’hélicoptère devient une FREMM (le Floréal n’en porte pas au catalogue)');
    const helo = await st(() => BF.R.rows.filter(x => x.air).map(x => x.p.cls));
    need(helo.length && helo.every(c => c === 'fr.nh90_nfh'), 'pays : hélicoptères NH90 NFH compatibles avec la FREMM');
    const imgs = await st(() => [...document.querySelectorAll('.bf img')].map(i => i.getAttribute('src')));
    await p.click('[data-a=bfsel][data-v="ATL2-1"]'); await wait(200);
    need(!(await st(() => !!document.querySelector('.bf-det img'))), 'silhouette : l’Atlantique 2 n’emprunte pas celle du P-8A');
    await p.click('[data-a=bfnat][data-v=US]'); await wait(150); await p.click('[data-a=bfsel][data-v="P8-1"]'); await wait(800);
    need(await st(() => { const i = document.querySelector('.bf-det img'); return !!i && i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().width <= 104.5 && i.getBoundingClientRect().height <= 36.5 }), 'silhouette : P-8A exacte, 104 × 36 au plus, chargée');
    need(!T.errs.length, 'pays : aucune erreur'); await T.ctx.close() }

  /* 3. Mission sans profil : France refusée avec motif ; SEAL sur navire de guerre */
  { const T = await open({ w: 1920, h: 1080, m: 'd3', nat: 'FR' }), { st } = T;
    need(await st(() => !document.querySelector('[data-a=bfnat][data-v=FR]') && /France indisponible/.test(document.querySelector('.bf-nat').textContent) && BF.R.c === 'US'), 'd3 : France indisponible, motif affiché, États-Unis retenus');
    await T.ctx.close() }
  /* alpha 0.1.0 : les trois missions de l'alpha (c4 Baltique, asw, hc) proposent la France */
  for (const m of ['c4', 'hc']) { const T = await open({ w: 1920, h: 1080, m, nat: 'FR' }), { st } = T;
    need(await st(() => !!document.querySelector('[data-a=bfnat][data-v=FR]') && BF.R.c === 'FR'), m + ' : France proposée et retenue (profil V3 relié)');
    need(!T.errs.length, m + ' : aucune erreur'); await T.ctx.close() }
  { const T = await open({ w: 2560, h: 1440, m: 'g3', nat: 'FR' }), { st } = T;
    const sof = await st(() => { const r = BF.R.rows.find(x => x.sof); return r && { par: r.par, host: BF.R.rows.find(x => x.id === r.par) } });
    need(sof && sof.par && sof.host && sof.host.ship, `g3 : commandos marine embarqués sur un navire de guerre (${sof && sof.par})`);
    await T.ctx.close() }

  /* 4. En partie : sélection sans effet, pause propre, reprise, clavier */
  { const T = await open({ w: 2560, h: 1440, m: 'l12' }), { st, p, wait } = T;
    await p.click('.bf [data-a=begin]'); await wait(400);
    await st(() => { const o = document.getElementById('over'); o.hidden = true; o.innerHTML = ''; __S.s.running = false; for (let i = 0; i < 200; i++) __S.step(.1) });
    const snap = () => st(() => JSON.stringify({ u: __S.s.units.map(u => [u.id, Math.round(u.x * 100), Math.round(u.y * 100), u.fuel, u.buoys, u.torp, u.hp, (u.air || []).map(a => a.st)]), t: __S.s.t, c: (__S.s.crises||[]).length, sc: __S.score ? 0 : 0, sel: __S.s.sel && __S.s.sel.id }));
    await st(() => pzHold('test')); const before = await snap();
    await st(() => { document.querySelector('[data-a=menuBtn],#menuBtn') }); await st(() => bfLive()); await wait(200);
    need(await st(() => PZ.has('brief') && PZ.has('test') && !__S.s.running), 'pause : raison « brief » ajoutée, autres raisons et pause manuelle conservées');
    need(await st(() => /Reprendre la mission/.test(document.querySelector('.bf-foot').textContent) && !document.querySelector('.bf [data-a=begin]')), 'en partie : « Reprendre la mission », pas de relancement');
    for (const id of await rows(st)) { await st(i => { const e = document.querySelector(`[data-a=bfsel][data-v="${CSS.escape(i)}"]`); e && e.click() }, id) }
    await st(() => { for (let i = 0; i < 50; i++) __S.loop && 0 }); const after = await snap();
    need(before === after, 'sélection : aucune ligne ne modifie le monde, les stocks ni l’horloge');
    await p.keyboard.press('Tab'); for (let i = 0; i < 60; i++) await p.keyboard.press('Tab');
    need(await st(() => !!document.activeElement.closest('.bf')), 'clavier : le focus reste dans la fenêtre');
    await p.keyboard.press('Escape'); await wait(150);
    need(await st(() => !PZ.has('brief') && PZ.has('test') && document.getElementById('over').hidden && !__S.s.running), 'fermeture : seule la raison « brief » est retirée, la pause manuelle reste');
    await st(() => pzFree('test'));
    /* perte d'unité puis sauvegarde et reprise : le briefing montre l'état courant */
    await st(() => { const u = __S.s.units.find(x => x.id === 'LCS-1'); __S.hitUnit ? 0 : 0; u.hp = 0; __S.s.units = __S.s.units.filter(x => x !== u); (__S.s.lostU = __S.s.lostU || []).push(u); __S.saveGame(true) });
    await st(() => { __S.loadGame() }); await wait(300); await st(() => { const o = document.getElementById('over'); o.hidden = true; o.innerHTML = ''; bfLive() }); await wait(200);
    need(await st(() => { const r = BF.R.rows.find(x => x.id === 'LCS-1'); return r && r.av === 'lost' && /Perdu/.test(document.querySelector('.bf-row[data-v="LCS-1"]').textContent) }), 'reprise : le briefing montre l’unité perdue, pas le roster initial');
    need(!T.errs.length, 'en partie : aucune erreur (' + T.errs.join(' | ') + ')'); await T.ctx.close() }

  /* 5. Erreur de lancement récupérable */
  { const T = await open({ w: 1920, h: 1080, m: 'c1' }), { st, wait } = T;
    const r = await st(() => { const ng = window.begin; let k = 0; window.begin = function (s) { if (!k++) throw new Error('chargement interrompu'); return ng.apply(this, arguments) }; document.querySelector('.bf [data-a=begin]').click(); const kept = !!document.querySelector('.bf') && /échoué/.test(document.querySelector('.bf-foot').textContent); document.querySelector('.bf [data-a=begin]').click(); window.begin = ng; return { kept, ok: !!__S.s && __S.s.sc.id === 'c1' && !document.querySelector('.bf') } });
    need(r.kept && r.ok, 'erreur : briefing conservé avec motif, nouvelle tentative propre');
    await T.ctx.close() }

  /* 6. Mise en page : QHD, 1440, 390, zoom 200 %, anglais */
  for (const o of [{ w: 2560, h: 1440, m: 'e6', nat: 'FR' }, { w: 1440, h: 900, m: 'asw' }, { w: 390, h: 844, m: 'asw', nat: 'FR', touch: true }, { w: 1280, h: 720, dpr: 2, m: 'a4' }, { w: 2560, h: 1440, m: 'e6', lang: 'en' }, { w: 390, h: 844, m: 'hc', lang: 'en', touch: true }, { w: 1920, h: 1080, m: 'hc' }]) {
    const T = await open(o), { st } = T, tag = `${o.w}×${o.h}${o.dpr ? ' DPR ' + o.dpr : ''} ${o.lang || 'fr'} ${o.m}`;
    need(await noHScroll(st), tag + ' : pas de débordement horizontal');
    const L = await st(() => { const d = document.querySelector('.bf'), r = d.getBoundingClientRect(), left = document.querySelector('.bf-left').getBoundingClientRect(), fs = [...d.querySelectorAll('.bf-rn,.bf-rid,.bf-av,.bf-ct,.bf-note,.bf-k,.bf-ul li')].map(e => parseFloat(getComputedStyle(e).fontSize)); return { w: r.width, lw: left.width, min: Math.min(...fs), title: parseFloat(getComputedStyle(d.querySelector('h1')).fontSize), txt: d.textContent, rows: d.querySelectorAll('.bf-row').length, go: (() => { const g = d.querySelector('[data-a=begin]'); const b = g.getBoundingClientRect(); return b.height }) () } });
    if (o.w === 2560) need(L.w <= 1640.5 && L.w > 1500 && Math.abs(L.lw - 480) < 2 && L.title >= 35, tag + ` : fenêtre ${Math.round(L.w)} px, colonne gauche ${Math.round(L.lw)} px, titre ${L.title} px`);
    need(L.min >= 11, tag + ` : plus petit texte ${L.min} px`);
    need(L.go >= 44, tag + ' : bouton principal de 44 px au moins');
    need(!FORBID.test(L.txt), tag + ' : aucune mention interdite');
    need(await st(() => !__S.missing().length), tag + ' : aucun texte manquant');
    need(await st(() => !/exercice fictif|sc[ée]nario fictif|[ée]v[ée]nements (sont )?fictifs|fictional (exercise|scenario|events)|events are fictional/i.test(JSON.stringify(__S.I18N) + JSON.stringify(__S.DBD))), tag + ' : aucune mention « exercice fictif » dans les textes et les scénarios');
    if (o.w === 2560 && o.lang === 'en') await T.p.screenshot({ path: '/tmp/uiv63-en-e6.png' });
    need(!T.errs.length, tag + ' : aucune erreur (' + T.errs.join(' | ') + ')'); await T.ctx.close() }

  console.log(`\n${n - fails}/${n} contrôles réussis`); await b.close(); srv.close(); process.exit(fails ? 1 : 0) })();
