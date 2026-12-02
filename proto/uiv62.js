// Version 62 : panneau de commandement V2 (bandeau menthe, postes de bord, raccourcis, modules, état des systèmes).
// Servi en HTTP (silhouettes, polices et icônes à côté de la page). Contrôle l'état et le câblage, pas le confort ni la lisibilité réelle.
// Usage : node uiv62.js            (SHOT=1 écrit des captures QHD dans /tmp)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/proto/t.html';
  const b = await chromium.launch(); let fails = 0, n = 0;
  const need = (c, m) => { n++; if (!c) { fails++; console.log('ÉCHEC ' + m) } else console.log('ok   ' + m) };
  const open = async (o) => {
    const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, hasTouch: !!o.touch }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { try { localStorage.setItem('seuil.lang', l); localStorage.removeItem('seuil.disp') } catch (_) { } }, o.lang || 'fr');
    await p.goto(URL0); await p.waitForTimeout(700); await p.evaluate(() => { window.__noUM = 0; window.__noCW = 1 });
    await p.evaluate(([m, s]) => __S.brief(m, s), [o.m || 'asw', !!o.simple]); await p.waitForTimeout(250); await p.click('[data-a=begin]'); await p.waitForTimeout(300); const ack = await p.$('[data-a=ack]'); if (ack) await ack.click(); await p.waitForTimeout(400);
    await p.evaluate(() => { window.__steps = 0; window.__onStep = () => { window.__steps++ }; window.__mv = 0; const o = window.orderMove; window.orderMove = function () { window.__mv++; return o.apply(this, arguments) } });
    return { ctx, p, errs, st: (f, a) => p.evaluate(f, a), wait: ms => p.waitForTimeout(ms) };
  };
  const pick = (st, ty) => st(ty => { const u = __S.s.units.find(u => u.type === ty); __S.s.sel = u; __S.s.running = true; D(); return u.id }, ty);
  const FORBID = /Fiche d’unité|Fiche d'unité|Illustration|Maquette|Démo|Exercice fictif|EXERCICE FICTIF|Unit sheet|Mock-?up|Demo|Fictional exercise/i;

  /* 1. QHD 2560 × 1440, français, destroyer */
  {
    const T = await open({ w: 2560, h: 1440 }), { st, p, wait } = T;
    const id = await pick(st, 'frigate'); await wait(500);
    const A = await st(() => { const e = document.getElementById('um'), r = e.getBoundingClientRect(), pl = e.querySelector('.cnplate'), tg = e.querySelector('.cntag'); return { vis: !e.hidden, mode: e.dataset.mode, w: r.width, held: pzHeld(), name: (e.querySelector('#umName') || {}).textContent, plateH: pl && pl.getBoundingClientRect().height, plateBg: pl && getComputedStyle(pl).backgroundColor, tagH: tg && tg.getBoundingClientRect().height, nameFs: parseFloat(getComputedStyle(e.querySelector('#umName')).fontSize), tx: e.innerText } });
    need(A.vis && A.mode === 'console', 'QHD : panneau de commandement affiché à la sélection');
    need(Math.abs(A.w - 440) < 1, 'QHD : largeur 440 px (' + A.w + ')');
    need(A.name === id && A.plateBg === 'rgb(164, 204, 188)' && A.plateH >= 52 && A.plateH <= 70 && A.nameFs >= 28, 'bandeau menthe #a4ccbc, ' + Math.round(A.plateH) + ' px, nom ' + A.nameFs + ' px');
    const TR = await st(() => [...document.querySelectorAll('#um .cnpl,#um .cnsl,#um .cnsyb,#um .cnml')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent + ' ' + (e.scrollWidth - e.clientWidth))); need(!TR.length, 'aucun libellé de poste, de raccourci, de système ou de module tronqué (' + TR.join(', ') + ')');
    need(A.tagH >= 24 && A.tagH <= 30, 'étiquette de catégorie ≈ 26 px (' + Math.round(A.tagH) + ')');
    need(!FORBID.test(A.tx), 'aucun « Fiche d’unité », « Illustration », « Maquette », « Démo » ni « Exercice fictif »');
    const t0 = await st(() => ({ t: __S.s.t, s: window.__steps })); await wait(900); const t1 = await st(() => ({ t: __S.s.t, s: window.__steps, held: pzHeld() }));
    need(A.held && t1.held && t1.t === t0.t && t1.s === t0.s, 'panneau ouvert : aucun pas de simulation (temps ' + t0.t + ' → ' + t1.t + ')');
    /* jauges : valeurs du moteur */
    const G = await st(() => { const u = __S.s.sel, e = document.getElementById('um'); return { hull: [...e.querySelectorAll('.cngi')].map(x => x.innerText.replace(/\s+/g, ' ')), hp: Math.round(u.hp) + ' %', def: u.def + '/' + UT[u.type].def, bars: [...e.querySelectorAll('.cnbar')].map(x => x.getBoundingClientRect().height) } });
    need(G.hull.some(x => x.includes(G.hp)) && G.hull.some(x => x.includes(G.def)), 'jauges lues dans le moteur (' + G.hp + ', défense ' + G.def + ')');
    need(G.bars.length && G.bars.every(h => Math.abs(h - 4) < .6), 'barres de 4 px');
    need(!/équipage|chaleur|nourriture|crew|heat|food/i.test(G.hull.join(' ')), 'aucune jauge inventée (équipage, chaleur, vivres)');
    /* tailles de texte */
    const fs0 = await st(() => { let m = 99, w = ''; for (const e of document.querySelectorAll('#um *')) { if (!e.childNodes.length || ![...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) continue; const s = getComputedStyle(e); if (s.display === 'none' || e.closest('.sr')) continue; const f = parseFloat(s.fontSize); if (f < m) { m = f; w = e.className || e.tagName } } return [m, w] });
    need(fs0[0] >= 11, 'aucun texte sous 11 px (min ' + fs0[0] + ' px, ' + fs0[1] + ')');
    need(await st(() => [...document.querySelectorAll('#um .cnsi .cnsl,#um .cnml,#um .cnmv,#um .cngl span,#um .cnpl')].every(e => parseFloat(getComputedStyle(e).fontSize) >= 11)), 'raccourcis, modules, jauges et postes ≥ 11 px');
    /* postes de bord */
    const P0 = await st(() => JSON.stringify(__S.s.sel,(k,v)=>k[0]==='_'?undefined:v)); await p.click('#um [data-um=post][data-v=NAV]'); await wait(150);
    const P = await st(() => ({ pr: document.querySelector('#um [data-um=post][data-v=NAV]').getAttribute('aria-pressed'), dl: (document.querySelector('#um .cnpd') || {}).innerText || '', u: JSON.stringify(__S.s.sel,(k,v)=>k[0]==='_'?undefined:v), cols: getComputedStyle(document.querySelector('#um .cnp')).gridTemplateColumns.split(' ').length }));
    need(P.cols === 4 && P.pr === 'true' && /Allure|Destination/.test(P.dl), 'postes CAP NAV ING OPS sur 4 colonnes ; NAV affiche son détail');
    need(P.u === P0, 'cliquer un poste ne change rien à l’unité');
    for (const k of ['CAP', 'ING', 'OPS']) { await p.click('#um [data-um=post][data-v=' + k + ']'); await wait(100) } need(await st(() => !!document.querySelector('#um .cnpd') && /Radar/.test(document.querySelector('#um .cnpd').innerText)), 'OPS : radar et réseau');
    /* raccourcis */
    const R = await st(() => { const L = [...document.querySelectorAll('#um .cnsi')]; return { n: L.length, k: L.map(x => x.dataset.v), insp: L.filter(x => x.classList.contains('insp')).map(x => x.dataset.v), cols: getComputedStyle(document.querySelector('#um .cns')).gridTemplateColumns.split(' ').length, labels: L.every(x => x.getAttribute('aria-label')) } });
    need(R.n === 9 && R.cols === 3 && R.k.join() === 'move,protect,hold,helo,team,rescue,watch,link,sys', 'grille 3 × 3 : ' + R.k.join(' '));
    need(R.insp.join() === 'watch,link,sys' && R.labels, 'Veille, Liaison, Systèmes : inspections ; noms accessibles');
    const na = await st(() => [...document.querySelectorAll('#um .cnsi.na')].map(x => [x.dataset.v, x.getAttribute('aria-disabled'), !!document.getElementById(x.getAttribute('aria-describedby'))]));
    need(na.every(x => x[1] === 'true' && x[2]), 'cases hachurées : capacité absente, raison reliée (' + na.map(x => x[0]).join(' ') + ')');
    /* refus motivé, aucun ordre */
    await st(() => { window.__mv = 0 }); await p.click('#um .cnsi[data-v=protect]', { force: true }); await wait(150);
    const rf = await st(() => ({ mv: window.__mv, msg: (document.querySelector('#um .ummsg') || {}).textContent || '' }));
    need(rf.mv === 0 && /convoi/i.test(rf.msg), 'raccourci indisponible : refus avec sa raison, aucun ordre (' + rf.msg + ')');
    /* déplacer : étape de désignation, Échap abandonne l'étape, le panneau reste */
    await p.click('#um .cnsi[data-v=move]'); await wait(150);
    const d1 = await st(() => ({ k: UM.st && UM.st.k, held: pzHeld(), open: umOpen() }));
    need(d1.k === 'pt' && d1.held && d1.open, 'Déplacer : désignation du point, temps toujours suspendu');
    await p.keyboard.press('Escape'); await wait(150);
    const d2 = await st(() => ({ st: !!UM.st, open: umOpen(), vis: !document.getElementById('um').hidden, held: pzHeld(), mv: window.__mv }));
    need(!d2.st && d2.vis && d2.held && d2.mv === 0, 'Échap pendant la désignation : étape abandonnée, panneau et pause conservés');
    await p.click('#um .cnsi[data-v=move]'); await wait(150);
    const tgt = await st(() => { const u = __S.s.sel, r = document.getElementById('c').getBoundingClientRect(); for (let a = 0; a < 24; a++) { const x = u.x + Math.cos(a / 4) * 40, y = u.y + Math.sin(a / 4) * 40; if (__S.seaOK(x, y)) { const q = __S.toScr(x, y); if (q[0] > 300 && q[0] < r.width - 500) return { x: q[0] + r.left, y: q[1] + r.top } } } return null });
    await st(() => { window.__mv = 0 }); await p.mouse.click(tgt.x, tgt.y); await wait(250);
    const d3 = await st(() => ({ mv: window.__mv, path: __S.s.sel.path.length, vis: !document.getElementById('um').hidden, held: pzHeld(), sel: __S.s.sel && __S.s.sel.id, st: !!UM.st }));
    need(d3.mv === 1 && d3.path > 0 && d3.vis && d3.held && !d3.st, 'clic valide sur la mer : un seul ordre, panneau et pause conservés');
    const ord = await st(() => document.querySelector('#um .cnord b').textContent); need(!/attente|Waiting/i.test(ord), 'ordre en cours affiché : ' + ord);
    /* tenir : arrêt sur place, une seule fois même sur deux clics */
    await st(() => { window.__mv = 0; const b = document.querySelector('#um .cnsi[data-v=hold]'); b.click(); b.click() }); await wait(150);
    const h = await st(() => ({ mv: window.__mv, path: __S.s.sel.path.length }));
    need(h.mv === 1 && h.path <= 1, 'Tenir : un seul ordre pour deux clics, unité arrêtée');
    /* systèmes */
    const SY = await st(() => ({ k: [...document.querySelectorAll('#um .cnsyb')].map(x => x.dataset.v), cols: getComputedStyle(document.querySelector('#um .cnsyg')).gridTemplateColumns.split(' ').length, an: [...document.querySelectorAll('#um .cnsyb')].every(x => /·/.test(x.getAttribute('aria-label'))) }));
    need(SY.cols === 4 && SY.k.includes('HULL') && SY.k.includes('RADAR') && !SY.k.includes('FUEL') && SY.an, 'ÉTAT SYSTÈMES : 4 colonnes, sous-systèmes du modèle seulement (' + SY.k.join(' ') + ')');
    const U0 = await st(() => JSON.stringify(__S.s.sel,(k,v)=>k[0]==='_'?undefined:v)); await p.click('#um .cnsyb[data-v=HULL]'); await wait(120);
    need(await st(u0 => document.querySelector('#um .cnsyb[data-v=HULL]').getAttribute('aria-pressed') === 'true' && /Intégrité/.test(document.querySelector('#um .cnsyd').textContent) && JSON.stringify(__S.s.sel,(k,v)=>k[0]==='_'?undefined:v) === u0, U0), 'diagnostic COQUE : état affiché, aucun dégât ni changement');
    /* modules → Capacités */
    await p.click('#um .cnmi'); await wait(200);
    need(await st(() => document.querySelector('#um [data-um=ctab][aria-selected=true]').dataset.v === 'cap' && document.activeElement && document.activeElement.tagName === 'SECTION'), 'module : ouvre Capacités sur sa section');
    /* onglets au clavier */
    await p.focus('#um [data-um=ctab][aria-selected=true]'); await p.keyboard.press('ArrowRight'); await wait(150);
    need(await st(() => document.querySelector('#um [data-um=ctab][aria-selected=true]').dataset.v === 'ord' && document.activeElement.dataset.v === 'ord'), 'onglets : flèche droite vers Ordres, focus suivi');
    need(await st(() => document.querySelectorAll('#um .umc[data-um=cmd]').length >= 3 && !!document.querySelector('#um .umc[data-v=hold]')), 'Ordres : toutes les commandes du moteur et Tenir');
    /* hélico : choix des moyens embarqués (étape d'options), Échap revient à la racine */
    await p.click('#um [data-um=ctab][data-v=sit]'); await wait(120); await p.click('#um .cnsi[data-v=helo]'); await wait(150);
    const hl = await st(() => ({ k: UM.st && UM.st.k, n: document.querySelectorAll('#um [data-um=opt]').length }));
    need(hl.k === 'opts' && hl.n >= 1, 'Hélico : choix parmi les moyens embarqués réels (' + hl.n + ')');
    await p.keyboard.press('Escape'); await wait(150); need(await st(() => !UM.st && !umOpen() && !document.getElementById('um').hidden && pzHeld()), 'Échap : retour à la racine du panneau, pause conservée');
    /* secours : ouvre la détresse signalée, sans ordre */
    await st(() => { window.__mv = 0; startCrisis('sar'); umRender(true) }); await wait(200); await p.click('#um .cnsi[data-v=rescue]'); await wait(200);
    need(await st(() => __S.s.sel && __S.s.sel.type === 'sar' && window.__mv === 0), 'Secours : ouvre le dossier de la détresse, aucun ordre donné');
    await p.click('#band [data-a=bsel][data-v="DDG-1"]'); await wait(200);
    /* changer d'unité sans laisser passer un pas */
    await st(() => { window.__steps = 0 }); await p.click('#band [data-a=bsel][data-v="P8-1"]'); await wait(400);
    const sw = await st(() => ({ s: window.__steps, sel: __S.s.sel.id, held: pzHeld(), vis: !document.getElementById('um').hidden }));
    need(sw.s === 0 && sw.sel === 'P8-1' && sw.held && sw.vis, 'changement d’unité par la bande basse : aucun pas entre les deux panneaux');
    /* silhouette exacte P-8A : SVG intégré recolorable, sombre sur menthe */
    await wait(600); const si = await st(() => { const s = document.querySelector('#um .cnsil svg.cnsvg'); return s ? { col: getComputedStyle(s).color, scr: !!s.querySelector('script'), w: s.getBoundingClientRect().width, h: s.getBoundingClientRect().height, img: !!document.querySelector('#um .cnsil img') } : null });
    need(si && si.col === 'rgb(19, 35, 38)' && !si.scr && !si.img && Math.round(si.w) === 104 && Math.round(si.h) === 36, 'P-8A : silhouette SVG intégrée 104 × 36 en encre #132326 (currentColor, pas une <img>)');
    need(await st(() => /P-8A/.test(document.querySelector('#um .cnsil').getAttribute('title'))), 'P-8A : crédit de la silhouette au survol');
    need(await st(() => { const k = [...document.querySelectorAll('#um .cnsi')].map(x => x.dataset.v).join(); return k === 'move,buoy,hold,eng,torp,rtb,watch,link,sys' }), 'aéronef : raccourcis propres au domaine');
    /* repli : unité sans silhouette exacte → pictogramme tactique, aucun alias (le MH-60R ne prend pas le SH-60B) */
    await pick(st, 'ssn'); await wait(300);
    need(await st(() => !!document.querySelector('#um .cnsil.pic') && !document.querySelector('#um .cnsil svg.cnsvg')), 'sous-marin : pictogramme tactique en repli, aucune silhouette empruntée');
    need(await st(() => /sous-marin|Sous-marin/.test(document.querySelector('#um .cndom').textContent) && [...document.querySelectorAll('#um .cnsi')].map(x => x.dataset.v).includes('depth')), 'sous-marin : domaine et raccourci Immersion');
    /* fermer : × puis Échap ; la sélection reste, le temps reprend */
    await p.click('#um [data-um=x]'); await wait(200);
    const c1 = await st(() => ({ vis: !document.getElementById('um').hidden, held: pzHeld(), sel: __S.s.sel && __S.s.sel.id }));
    await st(() => { __S.s.running = true }); const tt = await st(() => __S.s.t); await wait(700);
    need(!c1.vis && !c1.held && c1.sel === 'SSN-1' && await st(t => __S.s.t > t, tt), '× : panneau fermé, sélection gardée, le temps reprend');
    await p.click('#band [data-a=bsel][data-v="SSN-1"]'); await wait(200); need(await st(() => !document.getElementById('um').hidden && pzHeld()), 'resélectionner rouvre le panneau et la pause');
    await p.keyboard.press('Escape'); await wait(200); need(await st(() => document.getElementById('um').hidden && !pzHeld() && __S.s.sel && __S.s.sel.id === 'SSN-1'), 'Échap sans étape : ferme le panneau, libère la seule raison du panneau');
    /* la pause manuelle n'est pas libérée par la fermeture */
    await p.click('#band [data-a=bsel][data-v="SSN-1"]'); await wait(150); await st(() => { __S.s.running = false; pzHold('x:test') }); await p.keyboard.press('Escape'); await wait(150);
    need(await st(() => pzHeld() && PZ.has('x:test') && !__S.s.running), 'fermer le panneau garde les autres raisons de pause et la pause manuelle'); await st(() => pzFree('x:test'));
    /* crédits */
    await p.click('#band [data-a=bsel][data-v="SSN-1"]'); await wait(150); await p.click('#um [data-um=cred]'); await wait(300);
    need(await st(() => { const d = document.querySelector('#over details.cncr'); return !!d && d.open && /Lucide/.test(d.textContent) && /ISC/.test(d.textContent) }), 'Crédits : menu ouvert sur les icônes Lucide (ISC)');
    need(!(await st(() => __S.missing())).length, 'aucun texte manquant (FR)'); need(!T.errs.length, 'aucune erreur de page ' + T.errs.slice(0, 2));
    if (process.env.SHOT) { await st(() => { closeMenu && closeMenu() }); await pick(st, 'frigate'); await wait(500); await p.screenshot({ path: '/tmp/v62-qhd-fr.png' }) }
    await T.ctx.close();
  }
  /* 1 bis. 1440 × 900, français : panneau de 414 px, libellés entiers pour chaque domaine */
  {
    const T = await open({ w: 1440, h: 900, lang: 'fr', m: 'asw' }), { st, wait } = T; const bad = [];
    for (const ty of ['frigate', 'recon', 'ssn', 'patrol']) { const has = await st(ty => !!__S.s.units.find(u => u.type === ty), ty); if (!has) continue; await pick(st, ty); await wait(300);
      bad.push(...await st(() => [...document.querySelectorAll('#um .cnpl,#um .cnsl,#um .cnsyb,#um .cnml,#um .cntabs button')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim() + ' ' + (e.scrollWidth - e.clientWidth)))) }
    need(!bad.length, '414 px FR : aucun libellé tronqué (' + bad.join(', ') + ')');
    await T.ctx.close();
  }
  /* 2. 1440 × 900, anglais, chasseur et câblier : largeur réduite, domaine air, textes */
  {
    const T = await open({ w: 1440, h: 900, lang: 'en', m: 'l12' }), { st, wait, p } = T;
    const ty = await st(() => __S.s.units.find(u => u.type === 'fighter') ? 'fighter' : __S.s.units.find(u => UT[u.type].air).type); await pick(st, ty); await wait(400);
    const A = await st(() => { const e = document.getElementById('um'), r = e.getBoundingClientRect(); return { w: r.width, b: r.bottom, h: innerHeight, ovf: document.documentElement.scrollWidth > innerWidth + 1, tx: e.innerText } });
    need(Math.abs(A.w - 414) < 1 && A.b <= A.h, '1440 : largeur 414 px, panneau dans la fenêtre');
    { const TR = await st(() => [...document.querySelectorAll('#um .cnpl,#um .cnsl,#um .cnsyb,#um .cnml')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent + ' ' + (e.scrollWidth - e.clientWidth))); need(!TR.length, '414 px EN : aucun libellé tronqué (' + TR.join(', ') + ')'); }
    need(!A.ovf && !FORBID.test(A.tx), '1440 EN : pas de défilement horizontal, aucun mot interdit');
    need(await st(() => /Endurance|Fuel/.test(document.querySelector('#um .cng').innerText)), 'aéronef : autonomie lue dans le moteur');
    if (process.env.SHOT) await p.screenshot({ path: '/tmp/v62-1440-en.png' });
    need(!(await st(() => __S.missing())).length, 'aucun texte manquant (EN)'); need(!T.errs.length, 'aucune erreur de page (EN) ' + T.errs.slice(0, 2));
    await T.ctx.close();
  }
  /* 3. téléphone 390 px : pas de panneau, pas de pause dérivée */
  {
    const T = await open({ w: 390, h: 844, lang: 'en', touch: true }), { st, wait } = T;
    await pick(st, 'frigate'); await wait(400);
    need(await st(() => (!document.getElementById('um') || document.getElementById('um').hidden) && !pzHeld() && document.documentElement.scrollWidth <= innerWidth + 1), '390 px : panneau de bureau absent, aucune pause, pas de défilement horizontal');
    need(!T.errs.length, 'aucune erreur de page (390)'); await T.ctx.close();
  }
  /* 4. tutoriel et tour par tour : aucune pause dérivée */
  {
    const T = await open({ w: 1440, h: 900 }), { st, wait } = T;
    await st(() => { __S.s.tmode = 'turn' }); await pick(st, 'frigate'); await wait(200);
    need(await st(() => !cnHeld() && !document.getElementById('um').hidden), 'tour par tour : panneau affiché sans pause dérivée');
    await T.ctx.close();
  }
  console.log((fails ? 'ÉCHECS ' + fails : 'TOUT VA BIEN') + ' · ' + n + ' contrôles'); await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
