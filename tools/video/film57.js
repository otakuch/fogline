// Film « combat en vue semi-3D » (version 57), anglais, 1280 × 720, 30 images par seconde, sans son.
// Filmé dans le vrai jeu (index.html assemblé), image par image : le temps de jeu avance par A.step, jamais par l'horloge réelle.
// node film57.js still | full   (OUT=dossier de sortie, par défaut tools/video/out57)
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
const MODE = process.argv[2] || 'still', FPS = 30, W = 1280, H = 720, OUT = (process.env.OUT || __dirname + '/out57'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { try { localStorage.setItem('seuil.lang', 'en'); localStorage.removeItem('seuil.v3d') } catch (_) { } window.__noCW = 1; window.__noV3DSlow = 1 });
  await p.route(/fonts\.g/, r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../../index.html')); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: '#vcap{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:99999;max-width:760px;padding:12px 22px;background:rgba(7,18,28,.92);border:1px solid #2A4559;border-left:4px solid #F2B544;color:#E7EEF5;font:600 22px/1.3 "Saira Semi Condensed","Arial Narrow",Arial,sans-serif;text-align:center;pointer-events:none}#vcap:empty{display:none}#vcard{position:fixed;inset:0;z-index:99998;background:#07121C;color:#E7EEF5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font-family:"Saira Semi Condensed","Arial Narrow",Arial,sans-serif;text-align:center}#vcard h1{font-size:80px;letter-spacing:.16em;margin:0;font-weight:700}#vcard h2{font-size:34px;margin:0;color:#69C7E8;letter-spacing:.06em;font-weight:600}#vcard p{font-size:26px;margin:0;color:#B7C8D6;max-width:940px}#vcard small{font-size:18px;color:#F2B544;letter-spacing:.08em}#hint{display:none!important}#right{display:none!important}' });
  await p.evaluate(() => { const c = document.createElement('div'); c.id = 'vcap'; document.body.appendChild(c); window.cap = t => { document.getElementById('vcap').textContent = t || '' }; window.card = h => { let k = document.getElementById('vcard'); if (!h) { if (k) k.remove(); return } if (!k) { k = document.createElement('div'); k.id = 'vcard'; document.body.appendChild(k) } k.innerHTML = h } });
  let scene = 0; const files = [];
  // le film arrête le temps du jeu : la réserve de pause du niveau Complet ne doit pas s'épuiser pendant les longues captures
  const hold = () => p.evaluate(() => { const S = window.__S && __S.s; if (S && !S.over) { S.pauseLeft = 90; S.running = false } });
  async function shoot(name, secs, perFrame) {
    scene++; const dir = OUT + '/s' + scene; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); const n = Math.round(secs * FPS);
    if (MODE === 'still') { const k = [Math.floor(n * .45), n - 1]; for (let i = 0; i < n; i++) { await hold(); if (perFrame) await perFrame(i, true); await hold(); if (k.includes(i)) { await p.waitForTimeout(120); await p.screenshot({ path: OUT + '/still-' + scene + '-' + name + '-' + i + '.jpg', type: 'jpeg', quality: 92 }) } } return }
    for (let i = 0; i < n; i++) { await hold(); if (perFrame) await perFrame(i, false); await hold(); await p.screenshot({ path: dir + '/f' + String(i).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 92 }) }
    const tmp = OUT + '/s' + scene + '.tmp.mp4', fin = OUT + '/s' + scene + '.mp4'; execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/f%05d.jpg', '-vf', `fade=t=in:st=0:d=0.3,fade=t=out:st=${(secs - .3).toFixed(2)}:d=0.3,format=yuv420p`, '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp]); fs.renameSync(tmp, fin); files.push(fin); fs.rmSync(dir, { recursive: true, force: true }); console.log('scène', scene, name, n, 'images');
  }
  // une image : le jeu avance de dt secondes simulées (pas de 1/60 s), puis la page dessine
  const tick = (dt = 1 / 30) => p.evaluate(dt => { const A = __S; for (let k = 0; k < Math.round(dt * 60); k++)A.step(1 / 60); A.redraw() }, dt);
  const frame = () => p.evaluate(() => __S.redraw());
  const st = (f, a) => p.evaluate(f, a);

  // 1. titre
  await st(() => card('<h1>FOGLINE</h1><h2>Combat in the close-up 3D view</h2><p>A display layer over the real game: the engine decides, the view shows.</p><small>FICTIONAL EXERCISE · GAME VALUES, NOT REAL PERFORMANCE</small>'));
  await shoot('title', 4);
  // 2. partie : « Chasse en eaux profondes », tirage fixe, temps arrêté
  await st(() => { card(null); const A = __S; A.newGame(21, { sc: 'asw', deck: A.SC.asw.rec, contested: false, guided: false, timer: 'easy', novar: true }); const S = A.s; S.running = false; S.sched = {}; S.pendingK = []; S.sc = { ...S.sc, dyn: 0 }; document.getElementById('over').hidden = true; document.getElementById('over').innerHTML = ''; for (let i = 0; i < 100; i++)A.step(.1); WIN.lmin = true; WIN.rmin = true; applyWin();
    const u = S.units.find(u => u.type === 'frigate'); S.sel = u; A.cam.x = u.x; A.cam.y = u.y; A.cam.z = A.minZ() * 2.2; A.redraw(); window.__ddg = u.id; cap('Select the destroyer and zoom in past the detailed map level.') });
  await p.waitForTimeout(800);
  await shoot('zoom', 6, async i => { await st(i => { const A = __S, u = A.s.units.find(u => u.id === window.__ddg), q = Math.min(1, i / 140), e = q * q * (3 - 2 * q); A.cam.x = u.x; A.cam.y = u.y; A.cam.z = A.minZ() * (2.2 + e * 11.8); if (i === 110) cap('The ship becomes a model under a tilted orthographic camera. Distances stay exact; models are not to scale.'); A.redraw() }, i) });
  await shoot('orbit', 5, async i => { await st(i => { const A = __S; A.V3D.az += 0.012; if (i === 0) cap('Rotate, recentre, or zoom out to return to the map. Inside the view, time runs at ×¼.'); A.redraw() }, i) });
  // 3. raid : pistes adverses, surfaces, faisceaux
  await st(() => { const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg); A.V3D.az = .5; u.def = 10; u.active = true; u.hp = 100; u.path = []; const c = A.startCrisis('salvo'); if (c && c.tracks) c.tracks.length = 0; window.__sv = c; S.mis.length = 0;
    const L = [[1.9, 150], [2.4, 165], [2.9, 158], [3.4, 172], [1.4, 185]]; window.__wave = L.map(([a, d], k) => ({ a, d, k, t: k * 22 })); window.__nm = 0;
    cap('A raid: hostile tracks inbound. Amber band: interception range. Inner disc: close-in defence.') });
  const wave = i => st(i => { const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg); for (const w of window.__wave) if (w.t === i) S.mis.push({ x: u.x + Math.cos(w.a) * w.d, y: u.y + Math.sin(w.a) * w.d, tg: u, v: 34, side: 'r', n: 931 + w.k, pk: 0, cr: window.__sv }) }, i);
  await shoot('raid', 5, async i => { await wave(i); if (i === 70) await st(() => cap('Each detected track is held by the radar of the defender that will engage it.')); await tick() });
  await shoot('intercept', 7, async i => { await wave(i + 150); if (i === 0) await st(() => cap('The engine rolls each interception first; the animation only shows it. Yellow cross: track intercepted.')); await tick() });
  console.log('raid', JSON.stringify(await st(() => { const S = __S.s, u = S.units.find(u => u.id === window.__ddg); return { hp: u.hp, fx: (S.trkFx || []).map(f => f.st), mis: S.mis.length, xs: s3dState().xs.length } })));
  // 4. ordres dans la vue : clic droit sur la mer, menu, déplacement
  await st(() => { const A = __S, S = A.s; S.mis.length = 0; if (window.__sv) window.__sv.closed = true; A.redraw(); cap('Orders work inside the view: right-click the sea for the order menu, or click to move.') });
  let tgt = null;
  await shoot('orders', 6, async i => {
    if (i === 10) { tgt = await st(() => { const A = __S, u = A.s.units.find(u => u.id === window.__ddg), v = A.vc(); for (let k = 0; k < 60; k++) { const sx = v.cx + 150 + k * 3, sy = v.h * .36 + (k % 7) * 9, q = s3dW(sx, sy); if (q && seaAt(q[0], q[1]) && !A.v3dHit(sx, sy)) return { x: sx, y: sy } } return null }); console.log('tgt', JSON.stringify(tgt)); if (tgt) await p.mouse.click(tgt.x, tgt.y, { button: 'right' }) }
    if (i === 110) await st(() => { const m = document.getElementById('ctxm'); const bb = m && [...m.querySelectorAll('button[data-v]')].find(b => /^(go|move)/.test(b.dataset.v)) || (m && m.querySelector('button[data-v]')); window.__ord = bb && bb.dataset.v; if (bb) bb.click() });
    if (i === 111) await st(() => { const A = __S; A.s.sel = A.s.units.find(u => u.id === window.__ddg) });
    if (i > 111) await tick(); else await frame();
  });
  console.log('ordre', JSON.stringify(await st(() => ({ v: window.__ord, n: __S.s.units.find(u => u.id === window.__ddg).path.length }))));
  // 5. lutte sous-marine : bouées, sonar trempé
  await st(() => { const A = __S, S = A.s, f = S.units.find(u => u.id === window.__ddg), r = S.units.find(u => u.type === 'recon'); let px = f.x + 30, py = f.y - 10; for (let i = 0; i < 60; i++) { const qx = f.x + Math.cos(i) * (24 + i), qy = f.y + Math.sin(i) * (24 + i); if (seaAt(qx, qy) && seaAt(qx + 6, qy + 4) && seaAt(qx - 6, qy + 4)) { px = qx; py = qy; break } } r.x = px - 9; r.y = py - 3; r.path = []; r.rtb = false; r.task = null; r.ready = Math.min(r.ready || 0, S.t); S.sel = r; window.__p8 = r.id; A.v50.ASWP.pat = 'one'; A.v50.ASWP.mode = 'a'; window.__bo = A.buoyOrder(r, px, py); A.V3D.az = -.3; A.cam.z = A.minZ() * 11; A.redraw(); cap('The patrol aircraft drops a sonobuoy: it falls under its parachute, splashes, then lowers its hydrophone to the set depth.') });
  await shoot('buoys', 10, async i => { if (i === 165) await st(() => cap('An active buoy then pings on its own. The amber ring is its range in the game, not a real performance.')); await tick(i < 165 ? 1 / 60 : 1 / 15) });
  console.log('bouées', JSON.stringify(await st(() => ({ ok: window.__bo, n: __S.s.buoys.length, sp: s3dState().splash }))));
  await st(() => { const A = __S, S = A.s, f = S.units.find(u => u.id === window.__ddg), h = A.heloLaunch(f, 'any'); if (h) { let hx = f.x - 16, hy = f.y + 8; for (let i = 0; i < 80; i++) { const qx = f.x + Math.cos(i * .7) * (14 + i * .5), qy = f.y + Math.sin(i * .7) * (14 + i * .5); if (seaAt(qx, qy) && seaAt(qx + 8, qy) && seaAt(qx, qy + 8) && seaAt(qx - 8, qy) && seaAt(qx, qy - 8)) { hx = qx; hy = qy; break } } h.x = hx; h.y = hy; h.born = S.t - 20; h.dep = S.t - 10; h.path = []; S.sel = h; window.__ph = A.aswPing(h) } window.__h = h && h.id; A.V3D.az = .9; A.cam.z = A.minZ() * 12; A.redraw(); cap('The ship\'s helicopter dips its sonar. Cable and listening area follow the range the engine uses.') });
  console.log('trempé0', JSON.stringify(await st(() => ({ b: __S.s.buoys.filter(b => b.dip).map(b => [b.until - __S.s.t, b.r, b.ping]), surf: s3dState().surf }))));
  await shoot('dip', 5, async () => tick());
  console.log('trempé', JSON.stringify(await st(() => ({ h: window.__h, surf: s3dState().surf, b: __S.s.buoys.filter(b => b.dip).map(b => [b.until - __S.s.t, b.r]), t: __S.s.t }))));
  // 6. fin
  await st(() => { cap(''); card('<h1 style="font-size:64px">FOGLINE</h1><p>The view never reads the hidden truth: it shows what your sensors know, and the outcomes the engine has already decided.</p><small>FICTIONAL EXERCISE · GAME VALUES · PROTOTYPE, TEST BRANCH v57</small><p style="font-size:20px">github.com/otakuch/fogline</p>') });
  await shoot('end', 5);
  if (MODE === 'full') { fs.writeFileSync(OUT + '/list.txt', files.map(f => "file '" + f + "'").join('\n')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', OUT + '/list.txt', '-c', 'copy', OUT + '/fogline-combat-3d.tmp.mp4']); fs.renameSync(OUT + '/fogline-combat-3d.tmp.mp4', OUT + '/fogline-combat-3d.mp4'); console.log('vidéo', OUT + '/fogline-combat-3d.mp4') }
  await b.close();
})();
