// Film « 3D combat view » (version 57, module semi3d.js) : anglais, 1280 × 720, 30 images par seconde, au ralenti.
// Chaque image avance le moteur réel d'un pas fixe ; le ralenti vient du pas : ×¼ par défaut (1/120 s de jeu par image).
// Les situations sont mises en place à la main (missiles, contacts) ; les issues sont celles du moteur (stepCombat, stepSwarm, torpilles).
// node film3d.js still | full
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const { execFileSync } = require('child_process');
const MODE = process.argv[2] || 'still', FPS = 30, W = 1280, H = 720, OUT = process.env.OUT || __dirname + '/out3d'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { try { localStorage.setItem('seuil.lang', 'en'); localStorage.removeItem('seuil.v3d') } catch (_) { } window.__noCW = 1; window.__noV3DSlow = 1 });
  await p.route(/fonts\.g/, r => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '../../index.html')); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: `#vcap{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:99999;max-width:860px;padding:11px 20px;background:rgba(7,18,28,.93);border:1px solid #2A4559;border-left:4px solid #F2B544;color:#E7EEF5;font:500 19px/1.35 'Saira Semi Condensed',system-ui,sans-serif;text-align:left}#vcap:empty{display:none}
#vcap b{color:#F2B544;font-weight:600;letter-spacing:.04em}#vtl{position:fixed;left:18px;top:62px;z-index:99999;padding:6px 12px;background:rgba(7,18,28,.85);border:1px solid #2A4559;color:#69C7E8;font:600 14px/1.2 'IBM Plex Mono',monospace;letter-spacing:.08em}#vtl:empty{display:none}
#vcard{position:fixed;inset:0;z-index:100000;background:radial-gradient(circle at 50% 40%,#0D1D2A,#030C15 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#E7EEF5;font-family:'Saira Semi Condensed',system-ui,sans-serif;text-align:center}
#vcard h1{font-size:68px;letter-spacing:.22em;margin:0 0 10px;color:#69C7E8}#vcard p{font-size:26px;margin:6px 0;max-width:900px}#vcard small{margin-top:26px;font:500 15px 'IBM Plex Mono',monospace;color:#B7C8D6;letter-spacing:.12em}#vcard ul{text-align:left;font-size:22px;line-height:1.55;margin:18px 0 0}
#left,#right,#cw,#ctxtip{visibility:hidden!important}` });
  await p.evaluate(() => {
    const c = document.createElement('div'); c.id = 'vcap'; document.body.appendChild(c); const l = document.createElement('div'); l.id = 'vtl'; document.body.appendChild(l);
    window.cap = t => { document.getElementById('vcap').innerHTML = t || '' }; window.tl = t => { document.getElementById('vtl').textContent = t || '' };
    window.card = h => { let k = document.getElementById('vcard'); if (!h) { if (k) k.remove(); return } if (!k) { k = document.createElement('div'); k.id = 'vcard'; document.body.appendChild(k) } k.innerHTML = h };
  });
  let scene = 0; const files = [];
  async function shoot(name, secs, perFrame) {
    scene++; const dir = OUT + '/s' + scene; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const n = Math.round(secs * FPS);
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) return;
    if (MODE === 'still') { for (let i = 0; i < n; i++) { if (perFrame) await perFrame(i, n); if (i === Math.floor(n * .35) || i === Math.floor(n * .8)) await p.screenshot({ path: OUT + '/still-' + scene + '-' + name + '-' + i + '.jpg', type: 'jpeg', quality: 85 }) } return }
    for (let i = 0; i < n; i++) { if (perFrame) await perFrame(i, n); await p.screenshot({ path: dir + '/f' + String(i).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 92 }) }
    const tmp = OUT + '/s' + scene + '.tmp.mp4', fin = OUT + '/s' + scene + '.mp4';
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/f%05d.jpg', '-vf', `fade=t=in:st=0:d=0.35,fade=t=out:st=${(secs - .35).toFixed(2)}:d=0.35,format=yuv420p`, '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp]);
    fs.renameSync(tmp, fin); fs.rmSync(dir, { recursive: true, force: true }); files.push(fin); console.log('scène', scene, name, secs + ' s');
  }
  // une image : le moteur avance d'un pas (ralenti) puis l'affichage suit
  let SLOW = .25; const tick = (extra) => p.evaluate(([sl, ex]) => { const A = __S, S = A.s; S.pauseLeft = 1e9; if (sl > 0 && !S.over) { lerpSnap(); A.step(sl / 30) } if (ex) (new Function(ex))(); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))) }, [SLOW, extra || '']);
  const hold = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const setup = (f, a) => p.evaluate(f, a);

  // 1. titre
  await setup(() => card('<h1>FOGLINE</h1><p>The close 3D combat view</p><p style="font-size:20px;color:#B7C8D6">Engagements shown in slow motion · real engine, staged situations</p><small>FICTIONAL EXERCISE · GAME VALUES · PROTOTYPE V57</small>'));
  await shoot('title', 4.5, hold);

  // partie : chasse en eaux profondes, destroyer sélectionné
  await setup(() => {
    card(null); const A = __S; A.newGame(21, { sc: 'asw', deck: A.SC.asw.rec, contested: false, guided: false, timer: 'easy', novar: true }); const S = A.s; S.running = false; S.sched = {}; S.pendingK = []; S.pauseLeft = 1e9;
    S.crises.forEach(c => c.closed = true); const u = S.units.find(u => u.type === 'frigate'); u.def = 12; u.active = true; u.path = []; S.sel = u; A.cam.x = u.x; A.cam.y = u.y; A.cam.z = A.minZ() * 2.2; A.redraw();
    window.__ddg = u; cap('The tactical map: a destroyer escorts a convoy. Zoom in on a selected unit…'); tl('MAP · 2D');
  });
  await shoot('map', 3, hold);
  // 2. entrée dans la vue
  await shoot('enter', 6, async (i, n) => { await tick(`const A=__S,u=window.__ddg,q=Math.min(1,${i}/${n - 30}),e=q*q*(3-2*q);A.cam.z=A.minZ()*(2.2+e*11.5);A.cam.x=u.x;A.cam.y=u.y;A.redraw();if(A.V3D.on){tl('3D VIEW · ORTHOGRAPHIC · ×¼');cap('…past the detailed zoom, it opens in a tilted <b>orthographic</b> 3D view. Same scale everywhere on screen: distances and ranges stay exact. Models are not to scale.')}`) });
  // 3. surfaces
  await setup(() => cap('Translucent surfaces draw the engine’s own ranges: <b>radar coverage</b> with its sweep while the radar emits, and <b>sonar listening</b>.'));
  await shoot('surfaces', 7, async (i) => { await tick(`__S.V3D.az=${(i * .0035).toFixed(4)}`) });

  // 4. raid de missiles, deux vagues
  await setup(() => {
    const A = __S, S = A.s, u = window.__ddg; A.V3D.az = .1; A.cam.z = A.minZ() * 9; const c = A.startCrisis('salvo'); if (c && c.tracks) c.tracks.length = 0; window.__raid = c;
    const L = []; for (let i = 0; i < 4; i++) { const a = -.7 + i * .2, d = 205 + i * 12; L.push({ x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d }) }
    for (let i = 0; i < 3; i++) { const a = .35 + i * .22, d = 265 + i * 12; L.push({ x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d }) }
    L.forEach(q => { const m = { x: q.x, y: q.y, tg: u, v: 48, side: 'r', n: trkNo(), pk: .72 }; S.mis.push(m) });
    tl('EXAMPLE 1 · MISSILE SALVO · ×⅛'); cap('A hostile salvo is inbound. Seven tracks, in two waves. The <b>interception band</b> (20 to 110) appears around the destroyer.');
  });
  SLOW = .125; await shoot('salvo-in', 7, async () => { await tick() });
  await setup(() => cap('Each track inside 110 is <b>locked</b> by the radar that will engage it: the beam follows it, frame by frame.'));
  await shoot('salvo-lock', 8, async () => { await tick() });
  await setup(() => cap('The engine decides every interception first; the view then shows the interceptor flying. <b>Yellow cross</b> = intercepted.'));
  await shoot('salvo-int', 16, async () => { await tick() });
  await setup(() => cap('A track that gets close is engaged by the <b>close-in defence</b> (display only). Hits and misses come from the engine, never from the animation.'));
  await shoot('salvo-end', 10, async () => { await tick() }); SLOW = .25;

  // 5. essaim de drones
  await setup(() => {
    const A = __S, S = A.s, u = window.__ddg; S.mis.length = 0; S.crises.forEach(c => { if (c.type === 'salvo') c.closed = true }); u.hp = 100; u.def = 12;
    A.cam.z = A.minZ() * 11; const c = A.startCrisis('swarm'); window.__sw = c; c.prot = u; c.waves = 1; c.next = S.t; c.authAt = S.t; lerpSnap(); A.step(1 / 60); c.tracks.forEach((q, i) => { const a = 2.2 + i * .5, d = 78 + i * 6; q.x = u.x + Math.cos(a) * d; q.y = u.y + Math.sin(a) * d; q.civ = false; q._px = q.x; q._py = q.y });
    A.V3D.az = -.35; tl('EXAMPLE 2 · DRONE SWARM · ×¼'); cap('A drone swarm. Only <b>detected</b> tracks get a beam: what the sensors have not seen is not drawn.');
    return c && c.tracks ? c.tracks.length : 0;
  });
  await shoot('swarm', 20, async (i) => { await tick(i === 210 ? `cap('Classification rules and the defence reserve still decide, as on the map. The 3D view only shows them.')` : '') });

  // 6. lutte sous-marine : bouées, sonar trempé, torpille
  await setup(() => {
    const A = __S, S = A.s, u = window.__ddg; S.crises.forEach(c => { if (c.type === 'swarm') c.closed = true }); S.mis.length = 0;
    let c = null; for (let k = 0; k < 30 && !c; k++) { const x = A.startCrisis('sub'); if (x && x.truth === 'sousmarin') c = x; else if (x) x.closed = true } window.__sub = c;
    const sb = c.sb, r = S.units.find(x => x.type === 'recon'), px = sb.x - 6, py = sb.y - 4; r.x = px - 9; r.y = py; r.ready = Math.min(r.ready || 0, S.t); r.path = []; r.task = null; r.rtb = false; S.sel = r; window.__p8 = r; window.__bz = { x: px, y: py };
    A.cam.x = px; A.cam.y = py; A.v50.ASWP.pat = 'tri'; A.v50.ASWP.mode = 'a'; const n0 = S.buoys.length; A.buoyOrder(r, px, py); let k = 0; while (k++ < 900 && S.buoys.length === n0) { lerpSnap(); A.step(1 / 60) } window.__nb = S.buoys.length - n0; A.redraw();
    tl('EXAMPLE 3 · ANTI-SUBMARINE · ×¼'); cap('A patrol aircraft drops a pattern of active sonobuoys: each falls under its chute, splashes, then lowers its hydrophone to the set depth.');
  });
  await shoot('buoys', 14, async () => { await tick() });
  await setup(() => {
    const A = __S, S = A.s, u = window.__ddg, z = window.__bz, h = A.heloLaunch(u, 'any'); window.__helo = h; if (h) { h.x = z.x - 10; h.y = z.y + 8; h.born = S.t - 20; h.dep = S.t - 10; h.path = []; A.aswPing(h); S.sel = h }
    cap('The ship’s helicopter hovers and lowers its <b>dipping sonar</b>: the cable, the transducer and the listening range of the engine appear.');
  });
  await shoot('dip', 11, async () => { await tick() });
  await setup(() => {
    const A = __S, S = A.s, c = window.__sub, h = window.__helo; dtFocus(c, 6, 'sousmarin'); S.posture = 4; S.postureAt = 0; if (h) { h.x = c.zone.x - 9; h.y = c.zone.y + 5; h.path = []; S.sel = h } A.redraw();
    const acts = A.crisisActions(c).filter(a => /^torpu:/.test(a.id) && a.ok); const a = acts.find(a => a.id.endsWith(h.id)) || acts[0]; window.__ta = a && a.id; if (a) A.doAct(a); let k = 0, n0 = (S.torps || []).length; while (k++ < 600 && !(S.torps || []).length) { lerpSnap(); A.step(1 / 60) } window.__tl = (S.torps || []).length;
    cap('The contact is localised and classified. The engagement review is satisfied, so a torpedo can be ordered: it runs to the aim point fixed at launch.'); return window.__ta;
  });
  await shoot('torp', 22, async (i) => { await tick(i === 380 ? `const c=window.__sub;cap('The outcome comes from the engine: hit, miss, or nothing in the zone. The view never reads the truth.')` : '') });

  // 7. ordres dans la vue
  await setup(() => { const A = __S, S = A.s, u = window.__ddg; S.sel = u; A.cam.x = u.x; A.cam.y = u.y; A.redraw(); tl('ORDERS IN THE VIEW'); cap('Click or right-click on the sea: the same orders as on the map, aimed at the exact point under the cursor.') });
  for (let k = 0; k < 20; k++) await hold();
  const pt = await setup(() => { const A = __S, v = A.vc(); for (let i = 0; i < 80; i++) { const sx = v.cx + 150 + Math.cos(i) * 40, sy = v.h * .45 + Math.sin(i) * 40, q = s3dW(sx, sy); if (q && seaAt(q[0], q[1]) && !A.v3dHit(sx, sy)) return [sx, sy] } return [v.cx + 150, v.h * .45] });
  await shoot('orders', 7, async (i) => { if (i === 20) await p.mouse.click(pt[0], pt[1], { button: 'right' }); await tick() });
  await setup(() => { const m = document.getElementById('ctxm'); if (m) m.hidden = true });

  // 8. fin
  await setup(() => { cap(''); tl(''); card('<h1 style="font-size:60px">FOGLINE</h1><p>Display only: the engine, the dice and the score are unchanged.</p><ul><li>Surfaces and beams use the engine’s ranges</li><li>Yellow crosses follow the engine’s outcomes</li><li>Nothing hidden is ever drawn</li></ul><small>FICTIONAL EXERCISE · GAME VALUES, NOT REAL WEAPON DATA</small>') });
  await shoot('end', 6, hold);

  console.log(JSON.stringify(await p.evaluate(() => { const S = __S.s; return { t: +S.t.toFixed(1), hp: window.__ddg.hp, tk: S.tk, torps: (S.torps || []).length, xs: S3D.xs.size, ta: window.__ta, tl: window.__tl, nb: window.__nb } })));
  if (MODE === 'full') {
    fs.writeFileSync(OUT + '/list.txt', files.map(f => "file '" + f + "'").join('\n'));
    const tmp = OUT + '/fogline-3d-combat-en.tmp.mp4'; execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', OUT + '/list.txt', '-c', 'copy', '-movflags', '+faststart', tmp]); fs.renameSync(tmp, OUT + '/fogline-3d-combat-en.mp4');
  }
  await b.close();
})();
