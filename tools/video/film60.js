// Démonstration de la version 60 : réseau de capteurs, avion de guet E-2D, engagement à distance. Français, 1280 × 720, 30 i/s, sans son.
// Filmé dans le vrai jeu (index.html servi en HTTP), image par image : le temps de jeu avance par A.step.
// Les positions des unités et la salve sont posées par le script ; la mise en réseau, les tentatives d'interception et leurs issues viennent du moteur.
// node film60.js [still]   (OUT=dossier, par défaut tools/video/out60)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const FPS = 30, W = 1280, H = 720, ROOT = path.resolve(__dirname, '../..'), OUT = process.env.OUT || __dirname + '/out60', STILL = process.argv[2] === 'still';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { try { localStorage.setItem('seuil.lang', 'fr'); localStorage.setItem('seuil.snd', '0'); localStorage.setItem('seuil.v3d', '0') } catch (_) { } window.__noCW = 1; window.__noV3D = 1 });
  await p.route(/fonts\.g/, r => r.abort());
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: '#vcap{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:99999;max-width:860px;padding:12px 22px;background:rgba(7,18,28,.92);border:1px solid #2A4559;border-left:4px solid #F2B544;color:#E7EEF5;font:600 22px/1.3 "Saira Semi Condensed","Arial Narrow",Arial,sans-serif;text-align:center;pointer-events:none}#vcap:empty{display:none}#vctr{position:fixed;right:22px;top:70px;z-index:99999;padding:10px 16px;background:rgba(7,18,28,.92);border:1px solid #2A4559;border-left:4px solid #69C7E8;color:#E7EEF5;font:500 17px/1.45 "IBM Plex Mono",monospace;pointer-events:none;white-space:pre}#vctr:empty{display:none}#vcard{position:fixed;inset:0;z-index:99998;background:#07121C;color:#E7EEF5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:"Saira Semi Condensed","Arial Narrow",Arial,sans-serif;text-align:center}#vcard h1{font-size:76px;letter-spacing:.16em;margin:0;font-weight:700}#vcard h2{font-size:32px;margin:0;color:#69C7E8;letter-spacing:.05em;font-weight:600}#vcard p{font-size:22px;margin:0;color:#B7C8D6;max-width:1000px}#vcard small{font-size:17px;color:#F2B544;letter-spacing:.06em}#hint{display:none!important}#right{display:none!important}#over{display:none!important}' });
  await p.evaluate(() => { for (const id of ['vcap', 'vctr']) { const c = document.createElement('div'); c.id = id; document.body.appendChild(c) } window.cap = t => { document.getElementById('vcap').textContent = t || '' }; window.ctr = t => { document.getElementById('vctr').textContent = t || '' }; window.card = h => { let k = document.getElementById('vcard'); if (!h) { if (k) k.remove(); return } if (!k) { k = document.createElement('div'); k.id = 'vcard'; document.body.appendChild(k) } k.innerHTML = h } });
  const st = (f, a) => p.evaluate(f, a);
  let frameNo = 0; const dir = OUT + '/frames'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const hold = () => st(() => { const S = window.__S && __S.s; if (S && !S.over) { S.pauseLeft = 90; S.running = false } });
  // le jeu avance de dt secondes simulées ; les unités du tournage restent à leur place et intactes
  const tick = (dt = 1 / 30) => st(dt => { const A = __S, S = A.s; for (let k = 0; k < Math.max(1, Math.round(dt * 60)); k++) { for (const u of S.units) if (window.__pin && window.__pin[u.id]) { const q = window.__pin[u.id]; u.x = q.x; u.y = q.y; u.path = []; u.hp = 100; u.active = true; if (u.fuel !== undefined) u.fuel = 999 } A.step(1 / 60) } for (const u of S.units) if (window.__pin && window.__pin[u.id]) { const q = window.__pin[u.id]; u.x = q.x; u.y = q.y } A.redraw() }, dt);
  async function snap() { await p.screenshot({ path: dir + '/f' + String(frameNo).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 }); frameNo++ }
  async function shoot(secs, perFrame) { const n = STILL ? 1 : Math.round(secs * FPS); for (let i = 0; i < n; i++) { await hold(); if (perFrame) await perFrame(STILL ? Math.round(secs * FPS) - 1 : i, n); await hold(); await snap() } }
  const counter = () => st(() => { const S = __S.s; ctr('Tentatives à distance  ' + (S.icR || 0) + '\nRéussies à distance    ' + (S.icRok || 0) + '\nMissiles arrivés       ' + (window.__hits || 0)) });

  // 1. titre
  await st(() => card('<h1>FOGLINE</h1><h2>Version 60 · réseau de capteurs et guet aérien</h2><p>Des unités proches combinent leurs radars. Un avion de guet E-2D voit les engins volants de plus loin et guide le tir des unités sol-air.</p><small>EXERCICE FICTIF · VALEURS DE JEU FICTIVES</small>'));
  await shoot(4.5);

  // 2. partie « Tir de semonce » : destroyer seul, couche Capteurs
  const P = await st(() => {
    card(null); const A = __S; A.newGame(21, { sc: 'l12', deck: A.SC.l12.rec, contested: false, guided: false, timer: 'easy', novar: true }); const S = A.s;
    S.running = false; S.sched = {}; S.pendingK = []; S.sc = { ...S.sc, dyn: 0 }; S.evade = false; for (let i = 0; i < 30; i++) A.step(.1); S.crises.length = 0; S.mis.length = 0;
    WIN.lmin = true; WIN.rmin = true; applyWin(); A.LAY.sensor = true; A.LAY.traffic = false;
    const ddg = S.units.find(u => u.type === 'frigate');
    // direction de mer libre sur 300 unités depuis le destroyer
    let best = 0, ang = 0; for (let a = 0; a < 6.28; a += .2) { let ok = 0; for (let d = 20; d <= 300; d += 10) { if (A.seaOK(ddg.x + Math.cos(a) * d, ddg.y + Math.sin(a) * d)) ok++; else break } if (ok > best) { best = ok; ang = a } }
    let side = 0, sb = -1; for (const s of [1, -1]) { let ok = 0; for (let d = 20; d <= 160; d += 10) { const a2 = ang + s * 1.3; if (A.seaOK(ddg.x + Math.cos(a2) * d, ddg.y + Math.sin(a2) * d)) ok++; else break } if (ok > sb) { sb = ok; side = s } }
    const pin = {}; window.__pin = pin; pin[ddg.id] = { x: ddg.x, y: ddg.y };
    // autres unités à radar écartées du réseau
    for (const u of S.units) if (u !== ddg && u.x !== undefined && u.type !== 'patrol' && u.type !== 'awacs') pin[u.id] = { x: ddg.x - Math.cos(ang) * 900, y: ddg.y - Math.sin(ang) * 900 };
    const lcs = S.units.find(u => u.type === 'patrol'), aw = S.units.find(u => u.type === 'awacs'); window.__lcs = lcs.id; window.__aw = aw.id; window.__ddg = ddg.id;
    const pa = ang + side * 1.3; pin[lcs.id] = { x: ddg.x + Math.cos(pa) * 150, y: ddg.y + Math.sin(pa) * 150 }; pin[aw.id] = { x: ddg.x - Math.cos(ang) * 600, y: ddg.y - Math.sin(ang) * 600 };
    S.sel = ddg; A.cam.x = ddg.x + Math.cos(pa) * 50; A.cam.y = ddg.y + Math.sin(pa) * 50; A.cam.z = A.minZ() * 2.4; A.redraw();
    cap('« Tir de semonce ». Le destroyer DDG-1, seul : son radar couvre ce cercle.');
    return { x: ddg.x, y: ddg.y, ang, pa, best, sb, ddg: ddg.id, lcs: lcs.id, aw: aw.id };
  });
  console.log('setup', JSON.stringify(P));
  await shoot(3.5, () => tick());

  // 3. le LCS se rapproche : le réseau se forme
  await st(() => cap('Le LCS-1 approche. À moins de 70 unités (≈ 120 milles), les deux radars se combinent.'));
  await shoot(5, async (i, n) => { await st(([i, n, P]) => { const q = Math.min(1, i / (n * .7)), e = q * q * (3 - 2 * q), d = 150 - 100 * e; window.__pin[P.lcs] = { x: P.x + Math.cos(P.pa) * d, y: P.y + Math.sin(P.pa) * d } }, [i, n, P]); await tick() });
  const g1 = await st(() => { const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg); return { grp: (A.netGrp(u) || []).map(v => v.id), f: A.netF(u), cov: Math.round(A.covR(u)) } });
  console.log('réseau', JSON.stringify(g1));
  await st(() => cap('Une seule enveloppe, et chaque radar porte 10 % plus loin. Le radar coupé (silence) sortirait l’unité du réseau.'));
  await shoot(4, () => tick());

  // 4. l'E-2D arrive et se relie de loin
  await st(([P]) => { const A = __S; cap('L’avion de guet E2D-1 arrive. Il se relie de plus loin (220) : liaison ambre en tirets.'); }, [P]);
  await shoot(6, async (i, n) => { await st(([i, n, P]) => { const A = __S, q = Math.min(1, i / (n * .75)), e = q * q * (3 - 2 * q), d = 330 - 205 * e; window.__pin[P.aw] = { x: P.x + Math.cos(P.ang) * d, y: P.y + Math.sin(P.ang) * d }; const z0 = A.minZ() * 2.4, z1 = A.minZ() * 1.75; A.cam.z = z0 + (z1 - z0) * e; A.cam.x = P.x + Math.cos(P.ang) * 55 * e + Math.cos(P.pa) * 50 * (1 - e); A.cam.y = P.y + Math.sin(P.ang) * 55 * e + Math.sin(P.pa) * 50 * (1 - e) }, [i, n, P]); await tick() });
  const g2 = await st(() => { const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg); return { grp: (A.netGrp(u) || []).map(v => v.id), aw: A.awOf(u) && A.awOf(u).id } });
  console.log('avec E-2D', JSON.stringify(g2));
  await st(() => cap('Son radar voit les engins volants jusqu’à 190. Le destroyer peut désormais tirer sur une piste qu’il ne voit pas encore.'));
  await shoot(4, () => tick());

  // 5. salve : interception à distance, puis défense rapprochée
  const salvo = (tag) => st(([P, tag]) => {
    const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg); u.def = 10; S.icR = 0; S.icRok = 0; window.__hits = 0; S.mis.length = 0;
    const L = [[-.18, 250], [.0, 265], [.2, 255], [-.08, 300], [.12, 310], [.3, 300]]; window.__salvo = L.map(([da, d], k) => ({ da, d, k, t: k < 3 ? 0 : 50 }));
    window.__tag = tag;
  }, [P, tag]);
  const fire = (i) => st(([i, P]) => { const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg); for (const w of window.__salvo) if (w.t === i) { const a = P.ang + w.da; S.mis.push({ x: u.x + Math.cos(a) * w.d, y: u.y + Math.sin(a) * w.d, tg: u, v: 40, side: 'r', n: window.__tag + w.k, pk: .7 }) } const hp = u.hp; window.__hp0 = hp }, [i, P]);
  const hitTick = async () => { await st(() => { window.__nb = __S.s.mis.length }); await tick(1 / 50); await st(() => { const S = __S.s, gone = window.__nb - S.mis.length; void gone; const h = (S.trkFx || []).filter(f => f.st === 'arr' && !f._c); for (const f of h) { f._c = 1; window.__hits = (window.__hits || 0) + 1 } }) };
  await salvo('S');
  await st(([P]) => { const A = __S; A.cam.x = P.x + Math.cos(P.ang) * 105; A.cam.y = P.y + Math.sin(P.ang) * 105; A.cam.z = A.minZ() * 2.05; A.redraw(); cap('Une salve de six missiles vise le destroyer. Guidé par l’E-2D, il tire dès 140 unités de la cible.') }, [P]);
  await shoot(9, async i => { await fire(i); await hitTick(); await counter() });
  await st(() => cap('Ce qui passe est repris par la défense rapprochée, à 65 unités. Un missile peut donc être visé deux fois.'));
  await shoot(5, async i => { await hitTick(); await counter() });
  const r1 = await st(() => ({ icR: __S.s.icR, icRok: __S.s.icRok, hits: window.__hits }));
  console.log('avec E-2D', JSON.stringify(r1));

  // 6. même salve sans E-2D
  await st(([P]) => { const A = __S, S = A.s; window.__pin[P.aw] = { x: P.x - Math.cos(P.ang) * 900, y: P.y - Math.sin(P.ang) * 900 }; S.mis.length = 0; (S.trkFx || []).length = 0; cap('Même salve sans E-2D : seule la défense rapprochée peut tirer.') }, [P]);
  await tick(); await salvo('T');
  await shoot(14, async i => { await fire(i); await hitTick(); await counter() });
  const r2 = await st(() => ({ icR: __S.s.icR, icRok: __S.s.icRok, hits: window.__hits }));
  console.log('sans E-2D', JSON.stringify(r2));
  await st(() => cap('Une salve ne mesure rien. Par scripts, sur 30 parties : 93 % de missions réussies avec l’E-2D, 90 % sans.'));
  await shoot(5, async i => { await hitTick(); await counter() });

  // 7. fin
  await st(() => { cap(''); ctr(''); card('<h2>Ce qui reste à vérifier</h2><p>Positions et salve posées pour la démonstration ; liaisons, tirs et issues décidés par le moteur, avec ses tirages. Une seule salve de chaque côté : elle illustre la règle, elle ne mesure pas son effet.</p><p>Valeurs de jeu fictives (liaison 70 et 220, +10 % par voisin, portée 190, chance 0,65). Aucun essai avec de vrais joueurs.</p><small>EXERCICE FICTIF · E-2D ADVANCED HAWKEYE : NOM RÉEL, VALEURS FICTIVES</small>') });
  await shoot(6);
  await b.close(); srv.close();
  fs.writeFileSync(OUT + '/result.json', JSON.stringify({ P, g1, g2, r1, r2 }, null, 1));
  if (!STILL) {
    const mp4 = path.resolve(ROOT, 'docs/video/fogline-reseau-e2d-fr-v60.mp4');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/f%05d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
    console.log('vidéo', mp4, (fs.statSync(mp4).size / 1e6).toFixed(1) + ' Mo', frameNo + ' images');
  }
})();
