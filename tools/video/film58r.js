// Exemple sonore de la version 58 : effets d'armes enregistrés dans la vue semi-3D, puis sur la carte. Français, 1280 × 720, 30 i/s, avec son.
// Filmé dans le vrai jeu (index.html servi en HTTP), image par image : le temps de jeu avance par A.step.
// Les décisions sonores viennent du vrai service son (journal wplay : quel fichier, proche ou éloigné, à quel moment) ;
// la piste est ensuite mixée hors ligne avec ffmpeg à partir des fichiers du pack, car le navigateur de test n'a pas de sortie audio.
// node film58.js   (OUT=dossier, par défaut tools/video/out58)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const FPS = 30, W = 1280, H = 720, ROOT = path.resolve(__dirname, '../..'), OUT = process.env.OUT || __dirname + '/out58r'; fs.mkdirSync(OUT, { recursive: true });
const LIB = JSON.parse(fs.readFileSync(ROOT + '/proto/audio-lib.json'));
const MIME = { '.html': 'text/html; charset=utf-8', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.json': 'application/json', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { try { localStorage.setItem('seuil.lang', 'fr'); localStorage.removeItem('seuil.v3d'); localStorage.removeItem('seuil.aud'); localStorage.setItem('seuil.snd', '0') } catch (_) { } window.__noCW = 1; window.__noV3DSlow = 1; window.__audLog = 1 });
  await p.route(/fonts\.g/, r => r.abort());
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForTimeout(2500); await p.mouse.click(5, 5);
  await p.addStyleTag({ content: '#vcap{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:99999;max-width:800px;padding:12px 22px;background:rgba(7,18,28,.92);border:1px solid #2A4559;border-left:4px solid #F2B544;color:#E7EEF5;font:600 22px/1.3 "Saira Semi Condensed","Arial Narrow",Arial,sans-serif;text-align:center;pointer-events:none}#vcap:empty{display:none}#vcard{position:fixed;inset:0;z-index:99998;background:#07121C;color:#E7EEF5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:"Saira Semi Condensed","Arial Narrow",Arial,sans-serif;text-align:center}#vcard h1{font-size:76px;letter-spacing:.16em;margin:0;font-weight:700}#vcard h2{font-size:32px;margin:0;color:#69C7E8;letter-spacing:.05em;font-weight:600}#vcard p{font-size:22px;margin:0;color:#B7C8D6;max-width:980px}#vcard small{font-size:17px;color:#F2B544;letter-spacing:.06em}#hint{display:none!important}#right{display:none!important}' });
  await p.evaluate(() => { const c = document.createElement('div'); c.id = 'vcap'; document.body.appendChild(c); window.cap = t => { document.getElementById('vcap').textContent = t || '' }; window.card = h => { let k = document.getElementById('vcard'); if (!h) { if (k) k.remove(); return } if (!k) { k = document.createElement('div'); k.id = 'vcard'; document.body.appendChild(k) } k.innerHTML = h } });
  const st = (f, a) => p.evaluate(f, a);
  let frameNo = 0; const EV = [], dir = OUT + '/frames'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const hold = () => st(() => { const S = window.__S && __S.s; if (S && !S.over) { S.pauseLeft = 90; S.running = false } });
  // une image : le jeu avance de dt secondes simulées avec la simulation « en marche » (le son ne joue qu'en marche), puis on relève le journal
  let SP = .25; const tick = (dt = SP / 30) => st(([dt, sp]) => { const A = __S, S = A.s; S.running = true; S.speed = sp; for (let k = 0; k < Math.round(dt * 60); k++) { A.step(1 / 60); A.audTick && A.audTick() } A.redraw() }, [dt, SP]);
  async function snap() {
    const L = await st(() => { const L = __S.audLog(), o = L.filter(e => e.k === 'wplay' || e.k === 'wgen' || e.k === 'wsup' || (e.k === 'play' && e.id === 'missile_launch')).map(e => Object.assign({ v3: __S.V3D.on }, e)); L.length = 0; return o });
    for (const e of L) { EV.push(Object.assign({ f: frameNo, sp: SP }, e)); console.log('f' + frameNo, e.k, e.aid || e.id, e.ps || '', e.why || '') }
    await p.screenshot({ path: dir + '/f' + String(frameNo).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 }); frameNo++
  }
  async function shoot(secs, perFrame) { const n = Math.round(secs * FPS); for (let i = 0; i < n; i++) { await hold(); if (perFrame) await perFrame(i); await hold(); await snap() } }

  // 1. titre
  await st(() => card('<h1>FOGLINE</h1><h2>Version 58 · sons d’armes, au ralenti</h2><p>Au rythme réel du jeu : ×¼ dans la vue 3D, ×½ sur la carte. Les sons d’armes sont désormais discrets (−18 dB). Le moteur décide de chaque tir et de chaque interception. Le son ne fait que les rendre audibles : version proche pour l’unité suivie en vue 3D, version éloignée sur la carte.</p><small>EXERCICE FICTIF · VALEURS DE JEU · ENREGISTREMENTS DVIDS DU DOMAINE PUBLIC</small>'));
  await shoot(4);
  // 2. partie, destroyer sélectionné, préchargement des sons
  await st(() => { card(null); const A = __S; A.ensureAudio && A.ensureAudio(); A.newGame(21, { sc: 'l9', deck: A.SC.l9.rec, contested: false, guided: false, timer: 'easy', novar: true }); const S = A.s; S.running = false; S.sched = {}; S.pendingK = []; S.sc = { ...S.sc, dyn: 0 }; document.getElementById('over').hidden = true; document.getElementById('over').innerHTML = ''; for (let i = 0; i < 60; i++)A.step(.1); WIN.lmin = true; WIN.rmin = true; applyWin();
    const u = S.units.find(u => u.type === 'frigate'); S.sel = u; A.cam.x = u.x; A.cam.y = u.y; A.cam.z = A.minZ() * 2.2; A.redraw(); window.__ddg = u.id; const bt = S.units.find(u => u.type === 'battery'); window.__bt = bt && bt.id; cap('Le destroyer est sélectionné. On zoome jusqu’à la vue rapprochée 3D.') });
  for (let i = 0; i < 80; i++) { const s = await st(() => __S.audState()); if (s.on && s.w.bufs >= 8) break; await p.waitForTimeout(250) }
  console.log('audio', JSON.stringify(await st(() => __S.audState().w)));
  await shoot(3, async i => { await st(i => { const A = __S, u = A.s.units.find(u => u.id === window.__ddg), q = Math.min(1, i / 80), e = q * q * (3 - 2 * q); A.cam.x = u.x; A.cam.y = u.y; A.cam.z = A.minZ() * (2.2 + e * 11); A.redraw() }, i) });
  await st(() => { const A = __S; if (!A.V3D.on) A.v3dEnter(A.s.units.find(u => u.id === window.__ddg)); A.V3D.az = .5 }); await p.waitForTimeout(600);
  // 3. raid en vue 3D : intercepteurs SM-2 (version proche, unité suivie), puis une rafale Phalanx
  await st(() => { const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg); u.def = 10; u.active = true; u.hp = 100; u.path = []; S.mis.length = 0; const bt = S.units.find(x => x.id === window.__bt); if (bt) { bt.x = u.x + 500; bt.y = u.y + 300 }
    const L = [[1.9, 120], [2.6, 128], [3.3, 124]]; window.__wave = L.map(([a, d], k) => ({ a, d, k, t: k * 96 })); cap('Vue 3D à ×¼, unité suivie : chaque intercepteur part avec la prise proche du lanceur vertical.') });
  const wave = (i, list) => st(([i, list]) => { const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg); for (const w of window[list]) if (w.t === i) S.mis.push({ x: u.x + Math.cos(w.a) * w.d, y: u.y + Math.sin(w.a) * w.d, tg: u, v: 40, side: 'r', n: 'V' + list + w.k, pk: .7 }) }, [i, list]);
  SP = .25; await shoot(22, async i => { await wave(i, '__wave'); await st(() => { const u = __S.s.units.find(u => u.id === window.__ddg); u.hp = 100 }); await tick() });
  await st(() => { const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg); S.mis = S.mis.filter(m => !/^V/.test(String(m.n))); window.__w2 = [{ a: .8, d: 13, k: 9, t: 12 }]; A.V3D.az = .9; cap('Une piste passe à moins de 20 : la défense rapprochée tire une rafale, coupée en fondu à sa fin.') });
  await shoot(9, async i => { await wave(i, '__w2'); await st(() => { const u = __S.s.units.find(u => u.id === window.__ddg); u.hp = 100 }); await tick() });
  // 4. retour à la carte : prises éloignées ; la batterie côtière joue l'approximation Patriot
  await st(() => { const A = __S, S = A.s; S.mis.length = 0; A.v3dExit(); });
  for (let i = 0; i < 20; i++) { if (!(await st(() => __S.V3D.on))) break; await p.waitForTimeout(100) }
  await st(() => { const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg), bt = S.units.find(x => x.id === window.__bt); if (bt) { bt.x = u.x + 70; bt.y = u.y - 40 } S.sel = null; A.cam.x = u.x + 30; A.cam.y = u.y - 10; A.cam.z = A.minZ() * 3.2; A.redraw();
    window.__w3 = [{ a: 3.0, d: 125, k: 0, t: 0, tg: 'u' }, { a: -1.2, d: 120, k: 1, t: 60, tg: 'b' }, { a: 2.4, d: 128, k: 2, t: 120, tg: 'u' }]; cap('Sur la carte, à ×½, les mêmes tirs jouent la prise éloignée. La batterie côtière : son Patriot, approché.') });
  SP = .5; await shoot(12, async i => { await st(i => { const A = __S, S = A.s, u = S.units.find(u => u.id === window.__ddg), bt = S.units.find(x => x.id === window.__bt); for (const w of window.__w3) if (w.t === i) { const tg = w.tg === 'b' && bt ? bt : u; S.mis.push({ x: tg.x + Math.cos(w.a) * w.d, y: tg.y + Math.sin(w.a) * w.d, tg, v: 40, side: 'r', n: 'W' + w.k, pk: .7 }) } u.hp = 100; if (bt) bt.hp = 100 }, i); await tick() });
  // 5. fin
  await st(() => { cap(''); card('<h2>Sources des enregistrements</h2><p>USS Dewey Fires Missile · Patriot Live Fire B-roll · Phalanx Close-In Weapons System (CIWS) — vidéos DVIDS, domaine public d’après le pack. Liste complète dans le menu de partie et NOTICE.md.</p><p>The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.</p><small>PISTE MIXÉE HORS LIGNE AUX GAINS DU JEU D’APRÈS LES DÉCISIONS DU SERVICE SON · NIVEAUX NON VALIDÉS À L’ÉCOUTE</small>') });
  await shoot(4);
  await b.close(); srv.close();
  fs.writeFileSync(OUT + '/events.json', JSON.stringify(EV, null, 1));
  // piste sonore : ambiance de salle du pack, puis chaque effet décidé par le service son, au gain du service (0,7 pour un émetteur éloigné en vue 3D)
  const dur = frameNo / FPS, ins = ['-f', 'lavfi', '-t', dur.toFixed(2), '-i', 'anullsrc=r=48000:cl=stereo', '-stream_loop', '-1', '-i', ROOT + '/assets/audio/web/env/amb_ops_room.mp3'], fl = ['[1:a]atrim=0:' + dur.toFixed(2) + ',volume=0.224,afade=t=in:d=1.5,afade=t=out:st=' + (dur - 2).toFixed(2) + ':d=2[amb]'], mix = ['[0:a]', '[amb]'];
  let n = 2;
  for (const e of EV) {
    let file, g = 1, cut = 0;
    if (e.k === 'wplay') { const a = LIB.arm[e.aid]; if (!a) continue; file = ROOT + '/assets/audio/audio/armes/' + a[0] + '.wav'; if (a[3] === 'far' && e.v3) g = .7; if (LIB.wp[a[2]].stop && 1.4 / e.sp < a[1]) cut = 1.4 / e.sp + .04 }
    else if (e.k === 'play' || e.k === 'wgen') { if (e.k === 'wgen') continue; file = ROOT + '/assets/audio/web/sfx/missile_launch.mp3'; if (!fs.existsSync(file)) file = ROOT + '/assets/audio/web/env/missile_launch.mp3' }
    else continue;
    if (!fs.existsSync(file)) { console.log('absent', file); continue }
    const ms = Math.round(e.f / FPS * 1000); ins.push('-i', file);
    fl.push(`[${n}:a]aformat=sample_rates=48000:channel_layouts=stereo,${cut ? `atrim=0:${cut},afade=t=out:st=${(cut - .04).toFixed(2)}:d=0.04,` : ''}volume=${(g * Math.pow(10, -18 / 20)).toFixed(3)},adelay=${ms}|${ms}[e${n}]`); mix.push(`[e${n}]`); n++;
  }
  fl.push(mix.join('') + `amix=inputs=${mix.length}:normalize=0,alimiter=limit=0.9[aout]`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...ins, '-filter_complex', fl.join(';'), '-map', '[aout]', '-c:a', 'pcm_s16le', OUT + '/raw.wav']); const mx = +(/max_volume: (-?[\d.]+)/.exec(require('child_process').spawnSync('ffmpeg', ['-i', OUT + '/raw.wav', '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr) || [0, 0])[1]; console.log('pic brut', mx, 'dB'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', OUT + '/raw.wav', '-af', 'volume=' + (-3 - mx).toFixed(1) + 'dB', '-c:a', 'aac', '-b:a', '160k', OUT + '/audio.m4a']);
  const fin = path.join(ROOT, 'docs/video/fogline-sons-armes-ralenti-fr-v58.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/f%05d.jpg', '-i', OUT + '/audio.m4a', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', fin]);
  console.log('vidéo', fin, frameNo, 'images', EV.filter(e => e.k === 'wplay').length, 'effets');
})();
