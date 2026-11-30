// Version 59 : interface desktop haute résolution (pack « FOGLINE Desktop Hi-Res V3 »).
// En-tête et bande basse, bandeau retiré, polices locales, fiche compacte, menu d'ordres et sa pause, disque de vision 2D et semi-3D,
// netteté (buffer = taille CSS × ratio choisi), pointage à plusieurs densités, moteur inchangé.
// Servi en HTTP (polices et illustrations à côté de la page). Rendu WebGL logiciel : il contrôle l'état, pas la qualité d'image sur un vrai écran.
// Usage : node uiv59.js            (PERF=1 pour mesurer le temps par image)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/proto/t.html';
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let fails = 0, n = 0;
  const need = (c, m) => { n++; if (!c) { fails++; console.log('ÉCHEC ' + m) } else console.log('ok   ' + m) };
  const open = async (o) => {
    const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.d || 1, hasTouch: !!o.touch }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(([l, v3]) => { try { localStorage.setItem('seuil.lang', l); localStorage.removeItem('seuil.disp'); localStorage.removeItem('seuil.qual') } catch (_) { } if (v3) window.__v3on = 1 }, [o.lang || 'fr', !!o.v3]);
    await p.goto(URL0); await p.waitForTimeout(700); await p.evaluate(() => { window.__noUM = 0 }); if (o.v3) await p.evaluate(() => { window.__noV3D = 0; window.__noV3DSlow = 1 });
    await p.evaluate(([m, s]) => __S.brief(m, s), [o.m || 'asw', !!o.simple]); await p.waitForTimeout(250); await p.click('[data-a=begin]'); await p.waitForTimeout(300); const ack = await p.$('[data-a=ack]'); if (ack) await ack.click(); await p.waitForTimeout(400);
    return { ctx, p, errs, st: (f, a) => p.evaluate(f, a), wait: ms => p.waitForTimeout(ms) };
  };
  const unitXY = (st, type) => st(ty => { const A = __S, u = A.s.units.find(u => u.type === ty), r = document.getElementById('c').getBoundingClientRect(), q = A.toScr(u.x, u.y); return { id: u.id, x: q[0] + r.left + (u._dx || 0), y: q[1] + r.top + (u._dy || 0) } }, type);
  /* 1. composition aux résolutions de bureau et aux zooms de page (125, 150, 200 %) */
  for (const [w, h, d, tag] of [[1440, 900, 1, '1440'], [1920, 1080, 1, '1920'], [2560, 1440, 1, '2560'], [3840, 2160, 1, '3840'], [1920, 1080, 2, '1920@2x'], [1536, 864, 1.25, 'zoom125'], [1280, 720, 1.5, 'zoom150'], [960, 540, 2, 'zoom200']]) {
    const T = await open({ w, h, d, lang: w === 2560 ? 'en' : 'fr', m: 'hc' }), { st } = T; await T.wait(400);
    const L = await st(() => { const R = id => { const e = document.getElementById(id); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] }; return { ovf: document.documentElement.scrollWidth > innerWidth + 1, fict: !!document.getElementById('fict'), fk: ['fict', 'home.fict'].some(k => I18N.fr[k] !== undefined || I18N.en[k] !== undefined), brand: R('hBrand'), clk: R('hClock'), sta: R('hState'), jr: R('hJour'), ob: R('hObj'), mn: R('menuBtn'), band: R('band'), bu: R('bandU'), be: R('bandE'), cv: [document.getElementById('c').width, document.getElementById('c').height], css: [document.getElementById('c').getBoundingClientRect().width, document.getElementById('c').getBoundingClientRect().height], dpr: devicePixelRatio, brandTx: (document.getElementById('hBrand') || {}).textContent, thr: (document.getElementById('hThr') || {}).textContent, fonts: [document.fonts.check('16px Inter'), document.fonts.check('16px "IBM Plex Mono"')], ff: getComputedStyle(document.querySelector('#hud .logo')).fontFamily, miss: __S.missing() } });
    const inV = r => r && r[0] >= -1 && r[2] <= w + 1 && r[1] >= -1 && r[3] <= h + 1;
    need(!L.ovf, tag + ' pas de défilement horizontal');
    need(!L.fict && !L.fk, tag + ' bandeau d’avertissement retiré (composant et traductions)');
    if (w > 980) {
      need(inV(L.brand) && L.brandTx === 'FOGLINE' && L.brand[0] < w * .15, tag + ' FOGLINE en haut à gauche');
      need([L.clk, L.sta, L.jr, L.ob, L.mn].every(inV) && L.clk[0] > w * .5, tag + ' heure, état du temps, journal, objectifs et menu visibles à droite');
      need(!!L.thr && L.thr.length > 3, tag + ' théâtre au centre de l’en-tête : ' + L.thr);
      need(inV(L.band) && L.band[3] > h - 80 && inV(L.bu) && inV(L.be), tag + ' bande basse : unités contrôlées et dernier événement');
    } else need(inV(L.sta) && inV(L.mn), tag + ' (mise en page étroite) état du temps et menu accessibles');
    const exp = [Math.round(L.css[0] * Math.min(2, L.dpr)), Math.round(L.css[1] * Math.min(2, L.dpr))];
    need(Math.abs(L.cv[0] - exp[0]) <= 2 * L.dpr + 1 && Math.abs(L.cv[1] - exp[1]) <= 2 * L.dpr + 1, tag + ' buffer du canevas = taille CSS × ratio (' + L.cv.join('×') + ' pour ' + L.css.map(Math.round).join('×') + ' × ' + L.dpr + ')');
    need(L.fonts[0] && L.fonts[1] && /Inter/.test(L.ff), tag + ' polices locales Inter et IBM Plex Mono chargées');
    need(!L.miss.length, tag + ' aucun texte manquant ' + L.miss.slice(0, 3));
    /* pointage : un clic sur l'unité (coordonnées CSS) la sélectionne, à toute densité */
    const ux = await unitXY(st, 'frigate'); await T.p.mouse.click(ux.x, ux.y); await T.wait(300);
    const sel = await st(() => __S.s.sel && __S.s.sel.id); need(sel === ux.id, tag + ' clic sur l’unité à DPR ' + L.dpr + ' : sélection ' + sel);
    need(!T.errs.length, tag + ' aucune erreur de page ' + T.errs.slice(0, 2)); await T.ctx.close();
  }
  /* 2. sélection, fiche compacte, menu d'ordres, pause, paramètres, refus, double validation, fermeture (FR 1440, commandement complet) */
  {
    const T = await open({ w: 1440, h: 900, m: 'asw' }), { st, p, wait } = T;
    await st(() => { __S.s.running = true; __S.s.speed = 1 }); await wait(300);
    const ux = await unitXY(st, 'frigate'); const t0 = await st(() => __S.s.t); await p.mouse.click(ux.x, ux.y); await wait(500);
    const c1 = await st(() => { const e = document.getElementById('um'), r = e.getBoundingClientRect(), m = document.getElementById('mapw').getBoundingClientRect(); return { vis: !e.hidden, mode: e.dataset.mode, tx: e.innerText, r: [r.left, r.top, r.right, r.bottom, r.width], mr: m.right, held: pzHeld(), run: __S.s.running, t: __S.s.t, dos: !document.getElementById('right').hidden } });
    need(c1.vis && c1.mode === 'card' && /DDG-1/.test(c1.tx) && /AMI/.test(c1.tx) && /État/.test(c1.tx) && /Ordre/.test(c1.tx) && /Ordres/.test(c1.tx) && /Dossier/.test(c1.tx), 'sélection : fiche compacte (pictogramme, identifiant, rôle, AMI, état, ordre courant, Ordres, Dossier)');
    need(!c1.held && c1.run && c1.t > t0, 'la sélection seule ne change pas l’avance du jeu');
    need(!c1.dos, 'le grand dossier reste fermé tant que la fiche compacte est affichée');
    need(c1.r[4] >= 359 && c1.r[4] <= 421, 'largeur du panneau entre 360 et 420 px : ' + Math.round(c1.r[4]));
    need(Math.abs(c1.r[2] - (c1.mr - 24)) < 2 || c1.r[0] < 700, 'panneau à 24 px du bord droit de la scène (ou déplacé pour dégager l’unité)');
    const ux2 = await unitXY(st, 'frigate'); need(!(ux2.x > c1.r[0] - 4 && ux2.x < c1.r[2] + 4 && ux2.y > c1.r[1] - 4 && ux2.y < c1.r[3] + 4), 'le panneau ne couvre pas l’unité sélectionnée');
    /* disque de vision : pixel du canevas dans le disque, avec et sans le réglage Vision */
    const px = async () => st(() => { const A = __S, u = A.s.sel, r = A.rngOf(u, 'sen'), q = A.toScr(u.x - r * .55, u.y + r * .35), c = document.getElementById('c'), k = c.width / c.getBoundingClientRect().width, d = c.getContext('2d').getImageData(Math.round(q[0] * k), Math.round(q[1] * k), 1, 1).data; return [d[0], d[1], d[2], d[3]] });
    await wait(200); const pOn = await px(); await p.click('#um [data-um=vis]'); await wait(300); const pOff = await px(); const sv = await st(() => localStorage.getItem('seuil.disp'));
    need(pOn[3] > 20 && pOn[2] > pOn[0] && (pOff[3] < pOn[3] - 10 || pOff[2] < pOn[2] - 10), 'disque de vision plein sous la sélection, retiré par le réglage Vision ' + JSON.stringify([pOn, pOff]));
    need(/"vision":false/.test(sv || ''), 'réglage Vision gardé (seuil.disp)'); await p.click('#um [data-um=vis]'); await wait(200);
    /* ouverture par le bouton Ordres : pause propre au menu, sans réserve consommée */
    const pl0 = await st(() => __S.s.pauseLeft); await p.click('#um [data-um=open]'); await wait(50); const tA = await st(() => __S.s.t); await wait(900);
    const m1 = await st(() => { const e = document.getElementById('um'); return { open: umOpen(), held: pzHeld(), t: __S.s.t, run: __S.s.running, pl: __S.s.pauseLeft, mode: e.dataset.mode, tabs: [...e.querySelectorAll('[role=tab]')].map(x => x.textContent), first: e.querySelectorAll('.umlist .umc').length, more: !!e.querySelector('[data-um=all]'), ts: document.getElementById('hState').textContent, foot: !!e.querySelector('[data-um=vis]') } });
    need(m1.open && m1.held && m1.mode === 'menu', 'bouton Ordres : menu ouvert et raison de pause acquise');
    need(Math.abs(m1.t - tA) < 1e-9 && m1.run, 'simulation gelée pendant le menu, sans toucher à la pause manuelle (S.running conservé)');
    need(m1.pl === pl0, 'la réserve de pause n’est pas consommée par le menu');
    need(m1.tabs.join() === 'Ordres,Capteurs,Armement' && m1.first <= 3 && m1.more, 'onglets selon les capacités du destroyer, trois commandes et « Tous les ordres » : ' + m1.tabs.join('/'));
    need(/PAUSE — ORDRES/.test(m1.ts) && m1.foot, 'état du temps « PAUSE — ORDRES », réglages Vision et Détection dans le panneau');
    /* caméra et interface actives pendant la pause */
    const cz0 = await st(() => __S.cam.z); await p.mouse.move(700, 450); await p.mouse.wheel(0, -200); await wait(200); const cz1 = await st(() => __S.cam.z); need(cz1 !== cz0, 'la caméra reste utilisable pendant la pause du menu');
    /* Tous les ordres, Retour, Échap */
    await p.click('#um [data-um=all]'); await wait(200); const all = await st(() => ({ h: document.querySelector('#um .umst') && document.querySelector('#um .umst').textContent, n: document.querySelectorAll('#um .umc').length, back: !!document.querySelector('#um [data-um=back]'), cancel: !!document.querySelector('#um [data-um=cancel]') }));
    need(/Tous les ordres/.test(all.h || '') && all.n > 3 && all.back && all.cancel, 'Tous les ordres : liste complète avec Retour et Annuler (' + all.n + ')');
    await p.keyboard.press('Escape'); await wait(200); need(await st(() => umOpen() && !UM.st), 'Échap : retour au premier niveau');
    /* paramètre : Déplacer vers… puis un point de mer ; un seul envoi */
    await st(() => { window.__mv = 0; const o = window.orderMove; window.orderMove = function () { window.__mv++; return o.apply(this, arguments) } });
    await p.click('#um .umc[data-k=move]'); await wait(200); const pst = await st(() => ({ k: UM.st && UM.st.k, held: pzHeld(), panel: !document.getElementById('um').hidden }));
    need(pst.k === 'pt' && pst.held && pst.panel, 'Déplacer vers… : étape de désignation, pause conservée');
    const tgt = await st(() => { const A = __S, u = A.s.sel, r = document.getElementById('c').getBoundingClientRect(); for (let i = 0; i < 60; i++) { const a = i * .9, x = u.x + Math.cos(a) * (30 + i), y = u.y + Math.sin(a) * (30 + i); if (!seaAt(x, y)) continue; const q = A.toScr(x, y), sx = q[0] + r.left, sy = q[1] + r.top, e = document.elementFromPoint(sx, sy); if (e && e.id === 'c') return { x: sx, y: sy } } return null });
    if (tgt) { await p.mouse.click(tgt.x, tgt.y); await wait(250) }
    const mv = await st(() => ({ n: window.__mv, open: umOpen(), held: pzHeld(), sel: __S.s.sel && __S.s.sel.id, path: __S.s.sel ? __S.s.sel.path.length : 0, run: __S.s.running }));
    need(!!tgt && mv.n === 1 && !mv.open && !mv.held && mv.sel === 'DDG-1' && mv.run, 'point désigné : un seul ordre, menu fermé, pause libérée, unité toujours sélectionnée ' + JSON.stringify(mv));
    await wait(400); const t1 = await st(() => __S.s.t); await wait(500); need((await st(() => __S.s.t)) > t1, 'le temps reprend après l’ordre accepté, sans rattrapage');
    /* clic droit : même menu, point désigné proposé ; double validation : un seul envoi */
    await p.mouse.click(tgt.x + 20, tgt.y + 10, { button: 'right' }); await wait(250);
    const rc = await st(() => ({ open: umOpen(), held: pzHeld(), pt: !!UM.pt, legacy: !!(document.getElementById('ctxm') && !document.getElementById('ctxm').hidden) }));
    need(rc.open && rc.held && rc.pt && !rc.legacy, 'clic droit : même panneau d’ordres (point désigné gardé), pas d’ancien mini-menu');
    await p.click('#um .umc[data-k=move]'); await wait(150); await st(() => { window.__mv = 0 }); await p.dblclick('#um [data-um=usept]'); await wait(300);
    need((await st(() => window.__mv)) === 1, 'double validation : un seul ordre envoyé');
    /* fermeture consommée : un clic sur la carte ferme le menu sans ordre ni changement de sélection */
    await p.keyboard.press('KeyO'); await wait(250); const ko = await st(() => ({ open: umOpen(), f: document.activeElement && document.activeElement.closest && !!document.activeElement.closest('#um') }));
    need(ko.open && ko.f, 'touche O : menu ouvert, focus dans le panneau');
    await st(() => { window.__mv = 0 }); await p.mouse.click(tgt.x - 40, tgt.y + 30); await wait(250);
    const cl = await st(() => ({ open: umOpen(), held: pzHeld(), mv: window.__mv, sel: __S.s.sel && __S.s.sel.id }));
    need(!cl.open && !cl.held && cl.mv === 0 && cl.sel === 'DDG-1', 'clic hors du panneau : menu fermé, clic consommé, sélection et portées conservées');
    /* glisser la carte avec le menu ouvert n'émet aucun ordre */
    await p.click('#um [data-um=open]'); await wait(150); await st(() => { window.__mv = 0 }); await p.mouse.move(700, 500); await p.mouse.down(); await p.mouse.move(760, 540, { steps: 6 }); await p.mouse.up(); await wait(200);
    need((await st(() => window.__mv)) === 0, 'glisser la caméra ne devient jamais un ordre au relâchement');
    /* focus rendu au déclencheur ; Échap ferme */
    if (!(await st(() => umOpen()))) { await p.click('#um [data-um=open]'); await wait(150) }
    await p.keyboard.press('Escape'); await wait(250); const fo = await st(() => ({ open: umOpen(), held: pzHeld(), f: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.um : '' }));
    need(!fo.open && !fo.held && fo.f === 'open', 'Échap ferme le menu et rend le focus au bouton Ordres ' + JSON.stringify(fo));
    /* refus : commande temporairement indisponible, raison lisible au clavier, contexte et pause gardés */
    await st(() => { const u = __S.s.sel; u.patrol = null }); await p.click('#um [data-um=open]'); await wait(150);
    await p.click('#um [data-um=all]'); await wait(200);
    const dis = await st(() => { const b = document.querySelector('#um .umc[aria-disabled="true"]'); if (!b) return null; const id = b.getAttribute('aria-describedby'), w = id && document.getElementById(id); b.click(); return { why: w && w.textContent, k: b.dataset.k } }); await wait(150);
    const rf = await st(() => ({ open: umOpen(), held: pzHeld(), msg: (document.querySelector('#um .ummsg') || {}).textContent || '' }));
    need(!dis || (dis.why && rf.open && rf.held && /refusé/.test(rf.msg)), 'commande indisponible : raison reliée (aria-describedby), refus lisible, contexte et pause conservés ' + JSON.stringify(dis));
    /* état périmé : la commande disparaît entre l'affichage et l'envoi → refus motivé */
    await p.keyboard.press('Escape'); await wait(100);
    const stale = await st(() => { const b = document.querySelector('#um .umc[data-k=pat]'); if (!b) return 'absent'; const u = __S.s.sel, T = __S.UT ? __S.UT[u.type] : null; const save = window.unitDosHtml; window.unitDosHtml = () => ''; b.click(); window.unitDosHtml = save; return { open: umOpen(), msg: (document.querySelector('#um .ummsg') || {}).textContent || '' } });
    need(stale === 'absent' || (stale.open && /refusé|plus possible/.test(stale.msg)), 'état périmé revalidé à l’envoi : refus motivé ' + JSON.stringify(stale));
    /* perte de contrôle : l'unité perdue ferme le panneau et libère la pause */
    await st(() => { UM.msg = ''; const u = __S.s.sel; u.hp = 0 }); await wait(500);
    const lost = await st(() => ({ open: umOpen(), held: pzHeld() }));
    need(!lost.open && !lost.held, 'unité perdue pendant le menu : panneau fermé, pause libérée');
    need(!T.errs.length, 'parcours du menu sans erreur de page ' + T.errs.slice(0, 2)); await T.ctx.close();
  }
  /* 3. capacités : sous-marin, hélicoptère, câblier ; pause manuelle conservée ; crise pendant le menu (guidé) ; tour par tour */
  {
    const T = await open({ w: 1440, h: 900, m: 'asw' }), { st, wait } = T;
    const caps = await st(async () => { const S = __S.s, out = {}; for (const ty of ['ssn', 'recon', 'repair', 'patrol']) { const u = S.units.find(u => u.type === ty); if (!u) continue; const C = umCmds(u); out[ty] = { tabs: ['ord', 'sen', 'arm'].filter(k => C.some(c => c.tab === k)), k: C.map(c => c.k) } } return out });
    need(caps.ssn && caps.ssn.k.includes('depth') && !caps.ssn.k.includes('buoy'), 'sous-marin : changer de profondeur, pas de bouées ' + JSON.stringify(caps.ssn && caps.ssn.k));
    need(caps.recon && caps.recon.k.includes('buoy') && caps.recon.tabs.includes('sen') && !caps.recon.k.includes('depth'), 'avion de patrouille : bouées dans Capteurs, pas de profondeur');
    need(caps.repair && !caps.repair.k.some(k => ['eng', 'buoy', 'depth', 'emcon'].includes(k)) && caps.repair.tabs.join() === 'ord', 'câblier : capacités absentes retirées, onglet Ordres seul');
    /* conventions de contact : statut connu = forme et couleur, type = pictogramme ; vos unités gardent leur cadre */
    const cv = await st(() => { const f = a => { const d = document.createElement('div'); d.innerHTML = tacticalSymbol('navire_surface', a); const g = d.querySelector('g[stroke="currentColor"] g'); return { c: d.firstChild.style.color, circ: !!g.querySelector('circle'), rect: !!g.querySelector('rect'), paths: g.querySelectorAll('path').length, dash: !!d.querySelector('[stroke-dasharray]') } }; return { u: f('unknown'), n: f('neutral'), s: f('unfriendly'), h: f('hostile'), a: f('friendly') } });
    need(cv.u.circ && cv.u.c === 'rgb(175, 186, 193)' && cv.n.rect && cv.n.c === 'rgb(136, 212, 224)' && cv.s.dash && cv.s.paths === 1 && cv.s.c === 'rgb(235, 194, 132)' && cv.h.paths === 2 && !cv.h.dash && cv.h.c === 'rgb(237, 170, 166)', 'contacts : inconnu cercle gris, neutre carré cyan, suspect losange ambre pointillé, hostile double losange rouge ' + JSON.stringify(cv));
    /* aucune fuite : le panneau d'une unité ne liste que les pistes connues et ne lit pas la vérité */
    const leak = await st(() => { const S = __S.s, u = S.units.find(u => u.type === 'frigate'), a = JSON.stringify(umCmds(u).map(c => [c.k, c.ok, c.label, c.det, c.why])); S.ships.forEach(s => { s._t = s.truth; s.truth = s.truth === 'rouge' ? 'civil' : 'rouge' }); const b2 = JSON.stringify(umCmds(u).map(c => [c.k, c.ok, c.label, c.det, c.why])); S.ships.forEach(s => { s.truth = s._t; delete s._t }); return a === b2 });
    need(leak, 'panneau d’ordres identique quelle que soit la vérité des contacts');
    /* pause manuelle : arrêtée avant le menu, toujours arrêtée après */
    await st(() => { const S = __S.s; S.running = false; S.sel = S.units.find(u => u.type === 'patrol'); __S.redraw() }); await wait(300);
    await T.p.click('#um [data-um=open]'); await wait(150); await T.p.click('#um [data-um=x]'); await wait(200);
    need(await st(() => !__S.s.running && !pzHeld() && !umOpen()), 'pause manuelle conservée après la fermeture du menu');
    /* raisons idempotentes ; changement de scène nettoie */
    await st(() => { pzHold('x:test'); pzHold('x:test'); pzFree('x:test'); pzFree('x:test') }); need(await st(() => !pzHeld()), 'raisons de pause idempotentes');
    await st(() => { const S = __S.s; S.sel = S.units.find(u => u.type === 'patrol') }); await wait(200); await T.p.click('#um [data-um=open]'); await wait(150);
    await st(() => __S.brief('c1', false)); await wait(200); await T.p.click('[data-a=begin]'); await wait(300); const ack = await T.p.$('[data-a=ack]'); if (ack) await ack.click(); await wait(300);
    need(await st(() => !pzHeld() && !umOpen()), 'nouvelle partie : raisons de pause transitoires nettoyées');
    need(!T.errs.length, 'capacités et pauses sans erreur ' + T.errs.slice(0, 2)); await T.ctx.close();
  }
  {
    const T = await open({ w: 1440, h: 900, m: 'c1', simple: true }), { st, wait, p } = T;
    await st(() => { const S = __S.s; S.running = true; S.sel = S.units.find(u => u.type === 'patrol'); __S.redraw() }); await wait(300); await p.click('#um [data-um=open]'); await wait(150);
    await st(() => { startCrisis('desinfo') }); await wait(400);
    const cr = await st(() => ({ open: umOpen(), held: pzHeld(), sel: __S.s.sel && __S.s.sel.id, k: __S.s.crises.filter(c => !c.closed).length }));
    need(cr.open && cr.held && cr.sel && /LCS/.test(cr.sel) && cr.k >= 1, 'crise imposée pendant le menu (guidé) : menu, unité et pause conservés ' + JSON.stringify(cr));
    await p.keyboard.press('Escape'); await wait(200); need(await st(() => !pzHeld()), 'fermeture : seule la raison du menu est libérée');
    need(!T.errs.length, 'niveau Simple sans erreur ' + T.errs.slice(0, 2)); await T.ctx.close();
  }
  {
    const T = await open({ w: 1440, h: 900, m: 'asw', touch: true }), { st, wait, p } = T;
    await st(() => { const S = __S.s; S.running = true; S.sel = S.units.find(u => u.type === 'frigate'); __S.redraw() }); await wait(300);
    const pt = await st(() => { const A = __S, u = A.s.sel, r = document.getElementById('c').getBoundingClientRect(); for (let i = 0; i < 40; i++) { const x = u.x + 25 + i * 2, y = u.y + 30 + i; if (!seaAt(x, y)) continue; const q = A.toScr(x, y), sx = q[0] + r.left, sy = q[1] + r.top, e = document.elementFromPoint(sx, sy); if (e && e.id === 'c') return { x: sx, y: sy } } return null });
    if (pt) { const cd = await T.ctx.newCDPSession(p); await cd.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pt.x, y: pt.y }] }); await wait(750); await cd.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(250) }
    const lp = await st(() => ({ open: umOpen(), held: pzHeld(), pt: !!UM.pt }));
    need(!!pt && lp.open && lp.held && lp.pt, 'appui long (tactile sur ordinateur) : même panneau d’ordres, point désigné, pause');
    need(!T.errs.length, 'appui long sans erreur ' + T.errs.slice(0, 2)); await T.ctx.close();
  }
  /* 4. fenêtre basse : en-tête du panneau, fermeture et pied accessibles, corps défilant ; anglais long */
  {
    const T = await open({ w: 1440, h: 640, m: 'asw', lang: 'en' }), { st, wait, p } = T;
    await st(() => { const S = __S.s; S.running = false; S.sel = S.units.find(u => u.type === 'frigate'); __S.redraw() }); await wait(300); await p.click('#um [data-um=open]'); await wait(200); await p.click('#um [data-um=all]'); await wait(250);
    const lo = await st(() => { const e = document.getElementById('um'), R = s => { const x = e.querySelector(s); return x ? x.getBoundingClientRect() : null }, x = R('[data-um=x]'), f = R('.umfoot'), bdy = e.querySelector('.umb'); return { x: x && [x.top, x.bottom, x.width, x.height], f: f && [f.top, f.bottom], scroll: bdy.scrollHeight > bdy.clientHeight + 4, h: innerHeight, txt: e.innerText.slice(0, 200), miss: __S.missing() } });
    need(lo.x && lo.x[0] >= 0 && lo.x[1] <= lo.h && lo.x[2] >= 44 && lo.x[3] >= 44 && lo.f && lo.f[1] <= lo.h + 1 && lo.scroll, 'fenêtre de 640 px : fermeture 44 × 44 et pied visibles, corps défilant');
    need(/All orders/.test(lo.txt) && !lo.miss.length, 'textes anglais présents, aucun texte manquant');
    need(!T.errs.length, 'fenêtre basse sans erreur ' + T.errs.slice(0, 2)); await T.ctx.close();
  }
  /* 5. semi-3D : disque de vision projeté sur la mer, même rayon, réglages Vision et Détection ; ratio du rendu 3D */
  for (const d of [1, 2]) {
    const T = await open({ w: 1920, h: 1080, d, m: 'a4', v3: true }), { st, wait } = T;
    await st(() => { const A = __S, S = A.s; S.running = false; const u = S.units.find(u => u.type === 'frigate'); S.sel = u; A.cam.x = u.x; A.cam.y = u.y; A.cam.z = A.minZ() * 7; A.redraw() }); await wait(2500);
    const v = await st(() => { const G = __S.V3D.G, s = G && G.pool.Ssen && G.pool.Ssen.find(o => o.visible), u = __S.s.sel, c = document.getElementById('v3d'); return { on: __S.V3D.on, surf: !!s, col: s ? s.material.uniforms.col.value.getHexString() : '', r: s ? s.scale.x : 0, rr: __S.rngOf(u, 'sen'), fl: s ? s.material.uniforms.fl.value : 0, buf: [c.width, c.height], css: [c.getBoundingClientRect().width, c.getBoundingClientRect().height], dpr: devicePixelRatio } });
    need(v.on && v.surf && v.col === '88d4e0' && Math.abs(v.r - v.rr) < 1e-6 && v.fl === 1, 'DPR ' + d + ' semi-3D : disque de vision plein, cyan, même rayon physique qu’en 2D (' + v.r.toFixed(1) + ') ' + JSON.stringify(v));
    need(Math.abs(v.buf[0] - Math.round(v.css[0] * Math.min(1.5, v.dpr))) <= 2, 'DPR ' + d + ' rendu 3D : buffer = taille CSS × ratio choisi (' + v.buf.join('×') + ')');
    await st(() => dispSet('vision', false)); await wait(500); const off = await st(() => { const G = __S.V3D.G; return !(G.pool.Ssen || []).some(o => o.visible) });
    need(off, 'DPR ' + d + ' semi-3D : Vision décoché, disque retiré');
    await st(() => { dispSet('vision', true); qualSet('high') }); await wait(600); const hi = await st(() => document.getElementById('v3d').width / document.getElementById('v3d').getBoundingClientRect().width);
    need(Math.abs(hi - Math.min(2, d)) < .02, 'DPR ' + d + ' qualité Haute : ratio 3D ' + hi.toFixed(2));
    await st(() => qualSet('eco')); await wait(600); const eco = await st(() => [document.getElementById('v3d').width / document.getElementById('v3d').getBoundingClientRect().width, document.getElementById('c').width / document.getElementById('c').getBoundingClientRect().width]);
    need(eco.every(x => Math.abs(x - 1) < .02), 'DPR ' + d + ' qualité Économie : ratio 1 en 2D et en 3D');
    need(!T.errs.length, 'DPR ' + d + ' semi-3D sans erreur ' + T.errs.slice(0, 2)); await T.ctx.close();
  }
  /* 6. coût de rendu (rendu logiciel : ordre de grandeur, ne vaut pas pour une vraie carte graphique) */
  if (process.env.PERF) for (const [w, h, d, v3] of [[1440, 900, 1, 0], [3840, 2160, 1, 0], [1920, 1080, 2, 0], [1440, 900, 1, 1], [3840, 2160, 1, 1], [1920, 1080, 2, 1]]) {
    const T = await open({ w, h, d, m: 'a4', v3: !!v3 }), { st, wait } = T;
    await st(([v3]) => { const A = __S, S = A.s; S.running = true; S.speed = 1; const u = S.units.find(u => u.type === 'frigate'); S.sel = u; A.cam.x = u.x; A.cam.y = u.y; A.cam.z = A.minZ() * (v3 ? 7 : 2); A.redraw() }, [v3]); await wait(2500);
    const f = await st(() => new Promise(r => { const L = []; let l = 0; const k = ts => { if (l) L.push(ts - l); l = ts; if (L.length < 90) requestAnimationFrame(k); else { L.sort((a, b) => a - b); r([L.reduce((a, b) => a + b) / L.length, L[Math.floor(L.length * .95)]]) } }; requestAnimationFrame(k) }));
    console.log('mesure ' + w + '×' + h + ' DPR ' + d + (v3 ? ' semi-3D' : ' carte') + ' : ' + f[0].toFixed(1) + ' ms par image en moyenne, 95e centile ' + f[1].toFixed(1) + ' ms'); await T.ctx.close();
  }
  /* 7. gestes au hasard sur la nouvelle interface (MONKEY=n) : invariant « raison de pause ⇔ panneau ouvert », aucune erreur, aucun texte manquant */
  if (process.env.MONKEY) for (const [lang, m] of [['fr', 'asw'], ['en', 'a4'], ['fr', 'hc']]) {
    const T = await open({ w: 1440, h: 900, lang, m }), { st, p, wait } = T; let bad = 0, opens = 0; const N = +process.env.MONKEY || 300; let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    await st(() => { __S.s.running = true });
    for (let i = 0; i < N; i++) {
      const r = rnd();
      try {
        if (r < .35) { const L = await st(() => [...document.querySelectorAll('#um button,#um input,#band button,#hud .hr button')].filter(e => e.offsetParent && !/menuBtn|mute/.test(e.id)).map(e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2] })); if (L.length) { const q = L[Math.floor(rnd() * L.length)]; await p.mouse.click(q[0], q[1]) } }
        else if (r < .55) { const u = await st(() => { const U = __S.s.units.filter(u => u.x !== undefined && !u.aboard); return U.length ? U[Math.floor(Math.random() * U.length)].id : null }); if (u) await st(id => { __S.s.sel = __S.s.units.find(x => x.id === id) }, u) }
        else if (r < .7) await p.mouse.click(420 + rnd() * 560, 140 + rnd() * 640, { button: rnd() < .4 ? 'right' : 'left' });
        else if (r < .8) await p.keyboard.press(rnd() < .5 ? 'Escape' : 'KeyO');
        else if (r < .9) await p.mouse.wheel(0, rnd() < .5 ? -150 : 150);
        else await wait(120);
      } catch (_) { }
      const v = await st(() => ({ ok: pzHeld() === umOpen() || [...PZ.keys()].some(k => !k.startsWith('menu:')), o: umOpen(), over: __S.s.over }));
      if (!v.ok) bad++; if (v.o) opens++; if (v.over) break;
    }
    const miss = await st(() => __S.missing());
    need(!bad && !T.errs.length && !miss.length, 'gestes au hasard ' + lang + ' ' + m + ' : ' + N + ' gestes, panneau ouvert ' + opens + ' fois, invariant rompu ' + bad + ' fois, erreurs ' + T.errs.length + ', textes manquants ' + miss.length + ' ' + T.errs.slice(0, 2) + miss.slice(0, 3));
    await T.ctx.close();
  }
  console.log((fails ? 'ÉCHECS ' + fails : 'TOUT VA BIEN') + ' · ' + n + ' contrôles'); await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
