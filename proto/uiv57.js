// Version 57 : mode semi-3D (module semi3d.js), posé sur la vue rapprochée v56.
// FR 1440 (souris) et EN 390 (téléphone, toucher). La page de test coupe la vue (window.__noV3D) : ce test la rallume.
// Rendu WebGL logiciel (SwiftShader) : il contrôle l'état de la vue et le moteur, pas la qualité de l'image ni la fluidité sur un vrai appareil.
// Usage : node uiv57.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let fails = 0, n = 0;
  const need = (c, m) => { n++; if (!c) { fails++; console.log('ÉCHEC ' + m) } else console.log('ok   ' + m) };
  for (const [lang, w, h] of [['fr', 1440, 900], ['en', 390, 844]]) {
    const ph = w < 500, tag = lang + w, ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: ph, isMobile: ph }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { try { localStorage.setItem('seuil.lang', l); localStorage.removeItem('seuil.v3d') } catch (_) { } }, lang);
    await p.route(/fonts\.g/, r => r.abort()); await p.goto('file://' + __dirname + '/t.html'); await p.waitForTimeout(700); await p.evaluate(() => { window.__noV3D = 0; window.__noV3DSlow = 1 });
    const st = (f, a) => p.evaluate(f, a), wait = ms => p.waitForTimeout(ms), vs = () => st(() => __S.v3dState()), s3 = () => st(() => s3dState());
    const tap = async (x, y) => { if (ph) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y) };
    await st(() => { __S.brief('asw', false) }); await wait(250); await p.click('[data-a=begin]'); await wait(300); const ack = await p.$('[data-a=ack]'); if (ack) await ack.click(); await wait(400);
    const ddg = await st(() => { const A = __S, S = A.s; S.running = false; if (A.setMV) A.setMV('map'); const u = S.units.find(u => u.type === 'frigate'); S.sel = u; A.cam.x = u.x; A.cam.y = u.y; A.cam.z = A.minZ() * 14; A.redraw(); return u.id });
    await wait(2000);
    // 1. caméra orthographique, inclinaison bornée, entrée et sortie avec hystérésis
    const v1 = await vs(), q1 = await s3();
    need(v1.on && v1.k === 1 && v1.anchor === ddg && q1.ortho, tag + ' vue 3D active' + (ph ? ' sur téléphone' : '') + ', caméra orthographique ' + JSON.stringify({ on: v1.on, k: v1.k, o: q1.ortho }));
    need(v1.tilt > .85 && v1.tilt <= .9 + 1e-6, tag + ' inclinaison bornée à 0,9 rad : ' + v1.tilt.toFixed(3));
    const hy = await st(async () => { const A = __S, z0 = A.minZ(), out = []; for (const f of [5.4, 4.6, 5.4, 6.4]) { A.cam.z = z0 * f; A.redraw(); await new Promise(r => setTimeout(r, 350)); out.push([f, A.V3D.on]) } return out });
    need(hy[0][1] && !hy[1][1] && !hy[2][1] && hy[3][1], tag + ' hystérésis : reste active à 5,4, sort sous 4,8, ne revient qu’au-dessus de 6 ' + JSON.stringify(hy));
    await st(() => { const A = __S; A.cam.z = A.minZ() * 14; A.redraw() }); await wait(1400);
    // 2. désignation : le point de mer sous un objet affiché est sa position (repère du jeu)
    const pk = await st(() => { const A = __S, u = A.s.units.find(u => u.type === 'frigate'), q = A.v3dProj(u.x, u.y, 0), wpt = s3dW(q[0], q[1]); return { d: Math.hypot(wpt[0] - u.x, wpt[1] - u.y), q } });
    need(pk.d < .5, tag + ' point de mer sous l’unité = sa position (écart ' + pk.d.toFixed(3) + ')');
    // 3. ordre de déplacement par clic (ou toucher) sur la mer, comme sur la carte
    const tgt = await st(() => { const A = __S, S = A.s, u = S.units.find(u => u.type === 'frigate'), r = document.getElementById('c').getBoundingClientRect(), v = A.vc(); for (let i = 0; i < 80; i++) { const a = i * .7, sx = v.cx + Math.cos(a) * (60 + i * 2), sy = v.h * .42 + Math.sin(a) * (40 + i); if (sx < 30 || sx > v.w - 30 || sy < 80 || sy > v.h - 90) continue; const e = document.elementFromPoint(r.left + sx, r.top + sy); if (!e || e.id !== 'c') continue; if (A.v3dHit(sx, sy)) continue; const q = s3dW(sx, sy); if (q && seaAt(q[0], q[1]) && Math.hypot(q[0] - u.x, q[1] - u.y) > 6) return { x: r.left + sx, y: r.top + sy, w: q } } return null });
    if (tgt) {
      await st(() => { const u = __S.s.units.find(u => u.type === 'frigate'); u.path = []; __S.s.sel = u }); await tap(tgt.x, tgt.y); await wait(400);
      const mv = await st(() => { const u = __S.s.units.find(u => u.type === 'frigate'), L = u.path[u.path.length - 1] || null, q = __S.s.queue; return { L: L && [L.x, L.y], n: u.path.length, q: q.length, hint: document.getElementById('hint').textContent } });
      const dq = mv.L ? Math.hypot(mv.L[0] - tgt.w[0], mv.L[1] - tgt.w[1]) : 1e9;
      need((mv.n > 0 && dq < 3) || mv.q > 0, tag + ' clic sur la mer dans la vue : ordre de déplacement vers le point visé (écart ' + dq.toFixed(2) + ') ' + JSON.stringify(mv));
      need(!/Revenez à la carte|Go back to the map/.test(mv.hint), tag + ' plus de refus « revenez à la carte » pour un point de mer');
    } else need(false, tag + ' aucun point de mer libre à viser');
    // 4. menu d'ordres : clic droit (ordinateur) ou appui long (téléphone) sur la mer
    await st(() => { const A = __S, S = A.s, u = S.units.find(u => u.type === 'frigate'); S.sel = u; S.queue.length = 0 }); await wait(300);
    if (tgt) {
      if (ph) { const cd = await ctx.newCDPSession(p); await cd.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: tgt.x, y: tgt.y }] }); await wait(750); await cd.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
      else await p.mouse.click(tgt.x, tgt.y, { button: 'right' });
      await wait(ph ? 900 : 300);
      const cm = await st(() => { const m = document.getElementById('ctxm'); return m && !m.hidden ? { items: [...m.querySelectorAll('button')].map(b => b.dataset.v), pt: __S.s && window.ctxPt === undefined ? null : null, tagx: (document.getElementById('v3dTag') || {}).textContent || '' } : null });
      need(cm && cm.items.length > 1, tag + ' menu d’ordres ouvert dans la vue ' + JSON.stringify(cm && cm.items));
      need(cm && /MENU/.test(cm.tagx), tag + ' bannière : « PAUSE — MENU » ou « MENU » pendant le menu ' + (cm && cm.tagx));
      const go = await st(() => { const m = document.getElementById('ctxm'), b = [...m.querySelectorAll('button')].find(b => b.dataset.v === 'go' || b.dataset.v === 'move') || m.querySelector('button[data-v]:not([aria-disabled])'); const v = b && b.dataset.v; if (b) b.click(); const u = __S.s.units.find(u => u.type === 'frigate'); return { v, n: u.path.length, hid: m.hidden } }); await wait(200);
      need(go.v && go.hid, tag + ' action du menu exécutée (' + go.v + '), menu refermé');
    }
    // 5. raid : surfaces, bande d'interception, faisceaux qui suivent les pistes détectées seulement
    const rd = await st(() => { const A = __S, S = A.s, u = S.units.find(u => u.type === 'frigate'); S.sel = u; u.path = []; u.def = 10; u.active = true; const c = A.startCrisis('salvo'); if (c && c.tracks) { c.tracks.length = 0; c.tracks.push({ x: u.x + 40, y: u.y - 30, det: false, n: 991, hp: 1 }) } window.__sv = c; S.mis.length = 0; for (let i = 0; i < 3; i++)S.mis.push({ x: u.x + 50 + i * 10, y: u.y - 25 + i * 9, tg: u, v: 30, side: 'r', n: 600 + i, pk: 0 }); S.mis.push({ x: u.x + 150, y: u.y + 120, tg: u, v: 30, side: 'r', n: 699, pk: 0 }); return !!c });
    await wait(900); const q5 = await s3();
    need(q5.surf.includes('Ssen') && q5.surf.includes('Sicp') && q5.surf.includes('Sgun'), tag + ' surfaces : capteur, bande d’interception, défense rapprochée ' + JSON.stringify(q5.surf));
    need(q5.beams === 3, tag + ' faisceaux : 3 pistes à portée d’interception, la 4e (hors portée) et la piste non détectée sans faisceau (' + q5.beams + ')');
    const bm = await st(async () => { const G = __S.V3D.G, m = __S.s.mis[0], pos = () => G.pool.Sb.filter(o => o.visible).map(o => [+o.position.x.toFixed(2), +o.position.z.toFixed(2)]); const a = pos(); m.x += 12; m.y += 6; await new Promise(r => setTimeout(r, 400)); return [a, pos()] });
    need(JSON.stringify(bm[0]) !== JSON.stringify(bm[1]), tag + ' le faisceau suit la piste quand elle se déplace');
    await st(() => { window.__sv.tracks[0].det = true }); await wait(400); need((await s3()).beams === 4, tag + ' piste de salve détectée : faisceau ajouté');
    // 6. croix jaune : interception réelle par stepCombat, croix posée à l'arrivée de l'intercepteur
    let xok = null; for (let i = 0; i < 14 && !xok; i++) {
      const r = await st(i => { const A = __S, S = A.s, u = S.units.find(u => u.type === 'frigate'); S.mis.length = 0; if (window.__sv) window.__sv.tracks.length = 0; u.def = 10; u.active = true; u.hp = 100; const m = { x: u.x + 70, y: u.y - 20, tg: u, v: 48, side: 'r', n: 820 + i, pk: 0, cr: null }; S.mis.push(m); const t0 = S.t; let k = 0; while (k++ < 80 && S.mis.includes(m)) A.step(1 / 30); return { n: m.n, int: (S.trkFx || []).some(f => f.n === m.n && f.st === 'int'), t: S.t - t0 } }, i);
      if (!r.int) continue; await st(() => { __S.s.running = true; __S.s.speed = 1 }); for (let k = 0; k < 20 && !xok; k++) { await wait(300); const x = await s3(); if (x.xs.some(c => c[0] === String(r.n))) xok = r.n } await st(() => { __S.s.running = false }) }
    need(xok !== null, tag + ' croix jaune posée à l’interception de la piste ' + xok);
    // 7. lutte sous-marine : chute des bouées par le moteur réel, éclaboussure, câble ; sonar trempé
    const by = await st(() => { const A = __S, S = A.s; S.mis.length = 0; const u = S.units.find(u => u.type === 'recon'), f = S.units.find(u => u.type === 'frigate'); let px = f.x + 20, py = f.y + 20; for (let i = 0; i < 40; i++) { const qx = f.x + Math.cos(i) * (14 + i), qy = f.y + Math.sin(i) * (14 + i); if (seaAt(qx, qy) && seaAt(qx + 4, qy + 2)) { px = qx; py = qy; break } } u.x = px; u.y = py; u.ready = Math.min(u.ready, S.t); u.path = []; u.rtb = false; u.task = null; S.sel = f; const n0 = S.buoys.length; const ok = A.buoyOrder(u, u.x + 4, u.y + 2); let k = 0; while (k++ < 600 && S.buoys.length === n0) A.step(1 / 30); return { ok, why: buoyWhy(u), us: usable(u), sp: seaPt(u.x + 4, u.y + 2), sa: seaAt(u.x + 4, u.y + 2), task: u.task && u.task.kind, rtb: u.rtb, fuel: u.fuel, bu: u.buoys, made: S.buoys.length - n0, t0: S.buoys.length ? S.buoys[S.buoys.length - 1].t0 : null, s: S.t } });
    need(by.made >= 1, tag + ' bouées larguées par le moteur (' + by.made + ') ' + JSON.stringify(by));
    await st(() => { __S.s.running = true; __S.s.speed = 1 }); await wait(600); const fall = await st(() => { const S = __S.s, b = S.buoys[S.buoys.length - 1]; return { age: S.t - b.t0 } }); await wait(4200); await st(() => { __S.s.running = false });
    const q7 = await s3(); need(q7.splash >= by.made, tag + ' bouées : chute (âge ' + fall.age.toFixed(1) + ' s) puis éclaboussure (' + q7.splash + ')');
    const dp = await st(() => { const A = __S, S = A.s, f = S.units.find(u => u.type === 'frigate'), h = A.heloLaunch(f, 'any'); if (!h) return null; h.x = f.x - 18; h.y = f.y + 6; h.born = S.t - 20; h.dep = S.t - 10; A.aswPing(h); return { id: h.id, r: A.pingR(h) } }); await wait(700);
    const q7b = await s3(); need(dp && q7b.surf.some(k => /^Sdip/.test(k)), tag + ' sonar trempé : surface d’écoute de ' + (dp && dp.r) + ' et câble sous l’hélicoptère');
    // 8. mini-carte et commandes de caméra
    if (!ph) {
      need(q7b.mini && q7b.ctl, tag + ' mini-carte et commandes de caméra affichées');
      const mm = await st(() => { const c = document.getElementById('s3dm').getBoundingClientRect(), l = document.getElementById('left').getBoundingClientRect(); return { l: c.left, lr: l.right } }); need(mm.l >= mm.lr, tag + ' mini-carte hors du panneau gauche ' + JSON.stringify(mm));
      const a0 = await st(() => __S.V3D.az); await p.click('[data-s3d=l]'); await wait(150); const a1 = await st(() => __S.V3D.az); await p.click('[data-s3d=c]'); await wait(150); const a2 = await st(() => __S.V3D.az);
      need(Math.abs(a1 - a0 - Math.PI / 8) < 1e-6 && a2 === 0, tag + ' boutons : tourner de 22,5°, recentrer ' + [a0, a1, a2].map(x => x.toFixed(3)).join(' → '));
    } else {
      need(!q7b.ctl, tag + ' téléphone : pas de boutons de rotation (on tourne deux doigts)');
      const cd = await ctx.newCDPSession(p), c0 = await st(() => { const r = document.getElementById('c').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .4, __S.V3D.az] }), [cx, cy] = c0, T = a => [{ x: cx - 60 * Math.cos(a), y: cy - 60 * Math.sin(a), id: 1 }, { x: cx + 60 * Math.cos(a), y: cy + 60 * Math.sin(a), id: 2 }];
      await cd.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: T(0) }); for (let i = 1; i <= 6; i++) { await cd.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: T(i * .12) }); await wait(40) } await cd.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(200);
      const tw = { a0: c0[2], ...(await st(() => ({ a1: __S.V3D.az, on: __S.V3D.on }))) };
      need(Math.abs(tw.a1 - tw.a0) > .3 && tw.on, tag + ' deux doigts qui tournent : la caméra tourne ' + JSON.stringify(tw));
    }
    // 9. la vue n'invente rien : un projectile adverse non détecté n'a ni faisceau ni croix ; la vérité d'un contact ne change rien
    const tr = []; for (const tv of ['raider', 'civil']) { await st(tv => { const A = __S, S = A.s, f = S.units.find(u => u.type === 'frigate'), s = S.ships.find(s => !s.ais) || S.ships[0]; s.ais = false; s.visible = true; s.x = f.x + 9; s.y = f.y + 7; s.path = []; s.truth = tv }, tv); await wait(500); const q = await s3(), v = await vs(); tr.push(JSON.stringify([q.beams, q.surf, v.objs.map(o => o.k)])) }
    need(tr[0] === tr[1], tag + ' même affichage quelle que soit la vérité du contact');
    // 10. contexte WebGL perdu : retour à la carte 2D, message
    const lost = await st(async () => { const c = document.getElementById('v3d'), gl = c.getContext('webgl2') || c.getContext('webgl'), x = gl && gl.getExtension('WEBGL_lose_context'); if (!x) return null; x.loseContext(); await new Promise(r => setTimeout(r, 600)); return { on: __S.V3D.on, hint: document.getElementById('hint').textContent, hid: c.hidden, can: __S.v3dCan() } });
    need(lost === null || (!lost.on && !lost.can && /interrompue|stopped/.test(lost.hint)), tag + ' contexte perdu : vue arrêtée, carte 2D, message ' + JSON.stringify(lost));
    const fin = await st(() => ({ miss: __S.missing(), sw: document.documentElement.scrollWidth, iw: innerWidth }));
    need(fin.miss.length === 0, tag + ' aucun texte manquant ' + JSON.stringify(fin.miss.slice(0, 4))); need(fin.sw <= fin.iw + 1, tag + ' pas de défilement horizontal'); need(errs.length === 0, tag + ' aucune erreur ' + JSON.stringify(errs.slice(0, 2)));
    await ctx.close();
  }
  // 11. captures : interception et bouées en vue semi-3D, ordinateur et téléphone
  for (const [lang, w, h] of [['fr', 1440, 900], ['en', 390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500, isMobile: w < 500 }), p = await ctx.newPage();
    await p.addInitScript(l => { try { localStorage.setItem('seuil.lang', l) } catch (_) { } }, lang); await p.route(/fonts\.g/, r => r.abort()); await p.goto('file://' + __dirname + '/t.html'); await p.waitForTimeout(700);
    await p.evaluate(() => { window.__noV3D = 0; window.__noV3DSlow = 1; __S.brief('asw', false) }); await p.waitForTimeout(250); await p.click('[data-a=begin]'); await p.waitForTimeout(300); const ack = await p.$('[data-a=ack]'); if (ack) await ack.click(); await p.waitForTimeout(300);
    await p.evaluate(() => { const A = __S, S = A.s; S.running = false; if (A.setMV) A.setMV('map'); const u = S.units.find(u => u.type === 'frigate'); S.sel = u; u.def = 10; A.cam.x = u.x; A.cam.y = u.y; A.cam.z = A.minZ() * 12; const c = A.startCrisis('salvo'); if (c && c.tracks) c.tracks.length = 0; for (let i = 0; i < 3; i++)S.mis.push({ x: u.x + 45 + i * 14, y: u.y - 30 + i * 12, tg: u, v: 40, side: 'r', n: 700 + i, pk: 0 }); A.redraw() });
    await p.waitForTimeout(1800); await p.evaluate(() => { const A = __S, S = A.s; S.running = true; S.speed = 1 }); await p.waitForTimeout(2500); await p.evaluate(() => { __S.s.running = false });
    await p.screenshot({ path: 'v57-semi3d-' + lang + w + '.png' }); await ctx.close();
  }
  await b.close(); console.log(fails ? `${fails} échec(s) sur ${n}` : `tout passe (${n} contrôles)`); process.exit(fails ? 1 : 0);
})();
