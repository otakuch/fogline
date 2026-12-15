// Essai de fumée de la coque desktop (Linux, sous Xvfb) : lancement, version affichée, ressources servies par app://,
// aucune requête réseau, sauvegarde gardée après fermeture et relance. Ne remplace pas un essai sous Windows.
const { _electron: electron } = require('playwright'); const path = require('path'), fs = require('fs'), os = require('os');
const UD = fs.mkdtempSync(path.join(os.tmpdir(), 'fogline-ud-')); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'ÉCHEC ') + m); if (!c) fails++ };
const launch = () => electron.launch({ executablePath: process.env.FOG_ELECTRON || require('electron'), args: [...(process.env.FOG_HEADLESS ? ['--headless','--ozone-platform=headless','--enable-unsafe-swiftshader'] : []), __dirname, '--user-data-dir=' + UD, '--no-sandbox'], env: { ...process.env } });
(async () => {
  let app = await launch(), w = await app.firstWindow(), errs = [], net = [];
  w.on('pageerror', e => errs.push(e.message)); w.on('request', r => { if (!/^(app|data|blob):/.test(r.url()) && !/example\.com/.test(r.url())) net.push(r.url()) });
  await w.waitForFunction(() => !!document.querySelector('.fl-build'), null, { timeout: 30000 }).catch(() => {});
  ok(/FOGLINE/.test(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getTitle())), 'titre de fenêtre FOGLINE');
  const ver = await w.evaluate(() => (document.querySelector('.fl-build') || {}).textContent || '');
  ok(/0\.1\.0-alpha\.2/.test(ver), 'version affichée à l’accueil : ' + ver);
  const res = await w.evaluate(async () => { const g = async u => { try { const r = await fetch(u); return r.status } catch (e) { return 'err' } };
    return { aud: await g('assets/audio/web/' + (window.__smokeAud || '')), font: await g('assets/fonts/'), sil: await g('assets/silhouettes/us-p8a-profile.svg'), ext: await g('https://example.com/') } });
  ok(res.sil === 200, 'silhouette servie par app:// (' + res.sil + ')');
  ok(res.ext === 'err', 'requête externe refusée (' + res.ext + ')');
  const fonts = await w.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).join(',') });
  ok(/Inter|IBM Plex Mono/.test(fonts), 'polices locales chargées : ' + (fonts || 'aucune'));
  const st = await w.evaluate(() => { window.__noAutoSave = 1; NAT = 'FR'; pickSc = 'asw'; draft = SC.asw.rec.slice(); begin(41); for (let i = 0; i < 600; i++) __S.step(.1); return { saved: saveGame(true), nat: S.nat, t: Math.round(S.t) } });
  ok(st.saved && st.nat === 'FR', `partie asw France lancée et sauvegardée (t=${st.t} s)`);
  ok(!errs.length, 'aucune erreur de page' + (errs.length ? ' : ' + errs.slice(0, 3).join(' | ') : ''));
  await app.close();
  app = await launch(); w = await app.firstWindow(); await w.waitForFunction(() => typeof saveInfo === 'function', null, { timeout: 30000 });
  const si = await w.evaluate(() => { const d = saveInfo(); return d && { sc: d.sc, turn: d.turn, nat: d.cfg && d.cfg.nat } });
  ok(si && si.sc === 'asw' && si.nat === 'FR', 'sauvegarde retrouvée après relance : ' + JSON.stringify(si));
  const ld = await w.evaluate(() => { const e = loadGame(); return { e, sc: S && S.sc && S.sc.id, nat: S && S.nat, t: S && Math.round(S.t) } });
  ok(!ld.e && ld.sc === 'asw' && ld.nat === 'FR' && ld.t === st.t, 'reprise : même mission, même pays, même horloge (aucun temps écoulé pendant la fermeture) ' + JSON.stringify(ld));
  ok(!net.length, 'aucune requête réseau' + (net.length ? ' : ' + net.slice(0, 3).join(', ') : ''));
  await app.close(); fs.rmSync(UD, { recursive: true, force: true });
  console.log(`\n${fails ? 'ÉCHEC' : 'réussi'} (${fails} échec(s))`); process.exit(fails ? 1 : 0);
})();
