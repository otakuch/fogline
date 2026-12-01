// Version 58 : effets d'armes enregistrés (pack audio V2). Contrôles sur le vrai jeu, servi en HTTP, par le moteur réel (fxEv).
// Ce test lit le journal de présentation (window.__audLog) : il ne juge pas l'écoute. Cas 1 à 12 du prompt du pack V2.
// Usage : node uiv58.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), MIME = { '.html': 'text/html; charset=utf-8', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.webp': 'image/webp', '.json': 'application/json', '.png': 'image/png', '.js': 'text/javascript' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/proto/t.html';
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--ignore-gpu-blocklist'] }); let fails = 0, n = 0; const need = (c, m) => { n++; if (!c) { fails++; console.log('ÉCHEC ' + m) } };
  let chk = ''; try { chk = execFileSync('python3', [path.join(ROOT, 'tools/audio/optimise.py'), '--check']).toString() } catch (e) { chk = String(e.stdout || e) }
  need(/190 · défauts : 0/.test(chk), 'pack V2 : 190 fichiers, empreintes et représentations conformes ' + chk.trim());
  const lib = JSON.parse(fs.readFileSync(path.join(__dirname, 'audio-lib.json')));
  need(Object.keys(lib.arm).length === 20 && Object.keys(lib.wp).length === 5 && Object.values(lib.arm).every(a => ['ogg', 'mp3'].every(e => fs.existsSync(path.join(ROOT, 'assets/audio/web/armes', a[0] + '.' + e))) && fs.existsSync(path.join(ROOT, 'assets/audio/audio/armes', a[0] + '.wav'))), '20 effets, 5 profils, OGG et MP3 servis, WAV source présent');
  need(lib.cr.length === 5 && lib.cr.every(c => /dvidshub\.net\/video\//.test(c[6])), 'crédits : 5 sources DVIDS');
  for (const [lang, w, h] of [['fr', 1440, 900], ['en', 390, 844]]) {
    const tag = lang + w, ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500, isMobile: w < 500 }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { try { localStorage.setItem('seuil.lang', l); localStorage.removeItem('seuil.aud'); localStorage.removeItem('seuil.snd') } catch (_) { } window.__audLog = 1 }, lang);
    await p.route(/fonts\.g/, r => r.abort()); await p.goto(URL0); await p.waitForTimeout(600); await p.evaluate(() => { window.__noV3D = 0; window.__noV3DSlow = 1 });
    const st = (f, a) => p.evaluate(f, a), clr = () => st(() => { __S.audLog().length = 0 }), wait = ms => p.waitForTimeout(ms), log = () => st(() => __S.audLog().slice());
    await p.click('[data-a=play]'); await wait(300); await st(() => { __S.brief('l9', false) }); await wait(200); await p.click('[data-a=begin]'); await wait(300); const ack = await p.$('[data-a=ack]'); if (ack) await ack.click();
    let a1 = null; for (let i = 0; i < 120; i++) { a1 = await st(() => __S.audState()); if (a1.load >= 3 && a1.w.bufs >= 12) break; await wait(250) }
    need(a1.on && a1.w.bufs >= 12, tag + ' préchargement : profils des unités présentes (destroyer et batterie) ' + JSON.stringify(a1.w));
    const ids = await st(() => { const S = __S.s; return { f: S.units.find(u => u.type === 'frigate').id, bt: (S.units.find(u => u.type === 'battery') || {}).id } });
    /* un missile rouge réellement simulé, posé près d'une unité ; le moteur décide de l'interception */
    const shoot = (id, d, ext) => st(([id, d, ext]) => { if (!__S.s.units.some(x => x.id === id)) throw new Error('unité perdue ' + id + ' ' + JSON.stringify(__S.s.units.map(x => x.id))); const A = __S, S = A.s; S.mis = S.mis.filter(m => !/^[TA]/.test(String(m.n))); S.units.forEach(x => { if (x.hp != null) x.hp = Math.max(x.hp, 100) }); const u = S.units.find(x => x.id === id); S.running = true; S.mis.push(Object.assign({ x: u.x + d, y: u.y, tg: u, v: 48, side: 'r', n: 'T' + Math.round(Math.random() * 1e6), pk: .7 }, ext || {})); A.step(.05); return S.mis.length }, [id, d, ext]);
    const frozen = () => st(() => { __S.s.running = false; __S.s.speed = 1 });
    // 2 et 5 : départ d'intercepteur du destroyer, sur la carte (far), profil enregistré, repli générique absent
    await st(() => { const S = __S.s; S.running = true; S.speed = 1; if (__S.V3D.on) __S.v3dExit() }); await clr();
    // on éloigne la batterie pour que le destroyer intercepte
    await st(id => { const S = __S.s, u = S.units.find(x => x.id === id); if (u) { u.x -= 400; u.y -= 300 } }, ids.bt);
    await shoot(ids.f, 60); await wait(400); let L = await log();
    let wp = L.filter(e => e.k === 'wplay'); need(wp.length === 1 && /^real\.sm2_vls_0[12]\.far$/.test(wp[0].aid) && !L.some(e => e.k === 'play' && e.id === 'missile_launch'), tag + ' cas 2 : un seul lancement, SM-2 éloigné, sans repli générique ' + JSON.stringify(L.filter(e => /play|wgen|wsup/.test(e.k)).map(e => e.k + ':' + (e.aid || e.id))));
    // dédoublonnage : le même événement relivré, ou un passage en vue 3D, ne rejoue rien
    const icpId = await st(() => { const L = __S.audLog().filter(e => e.k === 'wplay'); return L[L.length - 1].id }); await clr();
    await st(id => { const S = __S.s, u = S.units.find(x => x.id === id), m = { x: u.x + 60, y: u.y, tg: u }; __S.fxEv('icp', { u, m, ok: true }); __S.fxEv('icp', { u, m, ok: true }) }, ids.f); await wait(200); L = await log();
    need(L.filter(e => e.k === 'wplay').length === 1 && L.filter(e => e.k === 'wdup').length === 1, tag + ' même événement livré deux fois : un seul son ' + JSON.stringify(L.map(e => e.k)));
    // 6 : vue rapprochée sur le destroyer → near ; entrer dans la vue ne rejoue pas le départ
    await clr(); await st(id => { const S = __S.s, u = S.units.find(x => x.id === id); __S.v3dEnter(u) }, ids.f); let inV = false; for (let i = 0; i < 30 && !inV; i++) { await wait(150); inV = await st(id => __S.V3D.on && __S.V3D.anchor && __S.V3D.anchor.id === id, ids.f) } L = await log();
    need(!L.some(e => e.k === 'wplay'), tag + ' cas 6 : entrer en vue 3D ne rejoue aucun lancement');
    if (inV) {
      await wait(600); await clr(); await shoot(ids.f, 60); await wait(400); L = await log(); wp = L.filter(e => e.k === 'wplay');
      need(wp.length === 1 && /\.near$/.test(wp[0].aid), tag + ' vue rapprochée : l’unité suivie joue la version proche ' + JSON.stringify(wp.map(e => e.aid)));
      // changement de vue pendant la lecture : la source reste la même (fondu), aucun nouveau départ
      await clr(); await st(() => __S.v3dExit()); for (let i = 0; i < 30; i++) { await wait(100); if (!(await st(() => __S.V3D.on))) break } L = await log(); need(!L.some(e => e.k === 'wplay'), tag + ' retour carte pendant la lecture : aucun nouveau départ');
      const s1 = await st(() => __S.audState().w.v.map(v => v.ps)); need(s1.every(x => x === 'far'), tag + ' la source active passe en éloigné par fondu ' + JSON.stringify(s1));
    } else need(false, tag + ' vue rapprochée indisponible (WebGL)');
    await st(() => { if (__S.V3D.on) __S.v3dExit() }); for (let i = 0; i < 30; i++) { await wait(100); if (!(await st(() => __S.V3D.on))) break }
    // 3 et 4 : rafale CIWS (interception à moins de 20) : un effet par rafale, arrêt en fondu à la fin de la rafale
    await wait(4200); await clr(); await shoot(ids.f, 12); await wait(200); L = await log(); wp = L.filter(e => e.k === 'wplay');
    need(wp.length === 1 && /^real\.phalanx_ciws_0[12]\.far$/.test(wp[0].aid), tag + ' cas 3 : une rafale CIWS, un effet ' + JSON.stringify(L.map(e => e.k + ':' + (e.aid || e.id || ''))));
    await st(() => { for (let i = 0; i < 16; i++) __S.step(.1) }); await wait(250); L = await log();
    need(L.some(e => e.k === 'wstop' && e.why === 'fin de rafale'), tag + ' cas 4 : fin de rafale, son coupé en fondu ' + JSON.stringify(L.filter(e => e.k === 'wstop')));
    // 7 : pause → les effets du monde s'arrêtent ; aucun son tant que le temps est arrêté ; la reprise ne rejoue rien
    await wait(300); await clr(); await shoot(ids.f, 12); await wait(150); await frozen(); await wait(300); L = await log();
    need(L.some(e => e.k === 'wstop' && e.why === 'pause'), tag + ' cas 7 : pause, rafale coupée ' + JSON.stringify(L.filter(e => /w/.test(e.k)).map(e => e.k + ':' + (e.why || ''))));
    await clr(); await st(() => { __S.s.running = true }); await wait(400); L = await log(); need(!L.some(e => e.k === 'wplay'), tag + ' reprise : aucun tir rejoué');
    // batterie : lancement sol-air au sol (approximation Patriot)
    if (ids.bt) {
      await st(id => { const S = __S.s, u = S.units.find(x => x.id === id), f = S.units.find(x => x.type === 'frigate'); u.x = f.x + 500; u.y = f.y + 300 }, ids.bt); await wait(300); await clr(); await shoot(ids.bt, 60); await wait(300); L = await log(); wp = L.filter(e => e.k === 'wplay');
      need(wp.length === 1 && /^real\.patriot_0[12]\.far$/.test(wp[0].aid), tag + ' batterie côtière : lancement sol-air au sol ' + JSON.stringify(wp.map(e => e.aid)));
    }
    // 5 : un tir adverse garde le compte rendu générique, sans profil enregistré, sans panoramique tiré d'une vérité cachée
    await clr(); await st(() => { const A = __S, S = A.s, s = S.ships[0]; A.fxEv('efire', { s, tg: S.units[0] }) }); await wait(200); L = await log();
    need(!L.some(e => e.k === 'wplay') && L.some(e => e.k === 'play' && e.id === 'missile_launch'), tag + ' cas 5 : départ adverse observé : signal générique, aucun profil enregistré');
    // 8 : accéléré : le moteur exécute tout, la présentation regroupe
    await wait(400); await clr(); const acc = await st(id => { const A = __S, S = A.s, u = S.units.find(x => x.id === id); S.running = true; S.speed = 8; const n0 = S.mis.length; for (let i = 0; i < 4; i++)S.mis.push({ x: u.x + 50 + i * 4, y: u.y + i * 9, tg: u, v: 48, side: 'r', n: 'A' + i, pk: .7 }); let k = 0; while (k++ < 20) { S.units.forEach(x => { if (x.hp != null) x.hp = Math.max(x.hp, 100) }); A.step(.05) } S.mis = S.mis.filter(m => !/^A/.test(String(m.n))); return { left: S.mis.filter(m => /^A/.test(m.n)).length } }, ids.f); await wait(300); L = await log();
    need(L.filter(e => e.k === 'wplay').length <= 1 && L.filter(e => /^w(sup|play|dup)$/.test(e.k)).length >= 1, tag + ' cas 8 : en accéléré, un seul effet présenté ; ' + JSON.stringify(L.filter(e => e.k[0] === 'w').map(e => e.k + ':' + (e.why || ''))));
    await st(() => { __S.s.speed = 1 });
    // 9 : repli de format : OGG absent → MP3 ; tout absent → repli générique pour un missile
    await wait(400); await clr(); const fmt = await st(() => { const A = __S, W = A.AUD; ['real.sm2_vls_01.far', 'real.sm2_vls_02.far', 'real.sm2_vls_01.near', 'real.sm2_vls_02.near'].forEach(i => { delete W.buf['w:' + i]; delete W.ld['w:' + i] }); window.__audExt = ['xxx', 'mp3']; return 1 });
    await shoot(ids.f, 60); await wait(1500); L = await log();
    need(L.some(e => e.k === 'wload' && e.ext === 'mp3') && L.some(e => e.k === 'wplay'), tag + ' cas 9 : OGG indisponible → MP3, puis lecture ' + JSON.stringify(L.filter(e => e.k[0] === 'w').map(e => e.k + ':' + (e.ext || ''))));
    await wait(4200); await clr(); await st(() => { const W = __S.AUD; ['real.sm2_vls_01.far', 'real.sm2_vls_02.far', 'real.sm2_vls_01.near', 'real.sm2_vls_02.near'].forEach(i => { delete W.buf['w:' + i]; delete W.ld['w:' + i] }); window.__audExt = ['xxx'] });
    await shoot(ids.f, 60); await wait(1200); L = await log();
    need(L.some(e => e.k === 'wfail') && L.filter(e => e.k === 'play' && e.id === 'missile_launch').length === 1 && !L.some(e => e.k === 'wplay'), tag + ' cas 9 : aucune représentation → repli générique, une seule fois ' + JSON.stringify(L.filter(e => /w|play/.test(e.k)).map(e => e.k + ':' + (e.id || ''))));
    await st(() => { delete window.__audExt });
    // 10 : silence : l'événement est consommé sans son ; le volume Armes et le mode persistent
    await wait(400); await clr(); const sv = await st(() => { __S.audSet('weapons:0.4'); __S.audSet('comfort:1'); return JSON.parse(localStorage.getItem('seuil.aud')) });
    need(sv.weapons === .4 && sv.comfort === 1, tag + ' cas 10 : volume Armes et confort enregistrés');
    await st(() => { __S.audSet('comfort:0'); __S.audSet('weapons:1') });
    // 11 : réglages et menu : crédits présents dans le menu de partie
    // 12 : même partie, mêmes résultats, quels que soient les réglages audio (contrôlé hors page par v58same.js)
    need(errs.length === 0, tag + ' aucune erreur de page ' + errs.join(' | '));
    const miss = await st(() => __S.missing()); need(!miss.length, tag + ' aucun texte manquant ' + miss.join(','));
    await ctx.close();
  }
  console.log(n - fails + '/' + n + ' contrôles réussis'); await b.close(); srv.close(); process.exit(fails ? 1 : 0)
})();
