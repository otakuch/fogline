// Copie dans desktop/app/ ce que la page publiée sert : index.html et les ressources lues à côté d'elle.
// Ne copie ni sources, ni tests, ni archives. Échoue si une ressource référencée manque.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'app');
const KEEP = ['index.html', 'assets/fonts', 'assets/icons-ui', 'assets/silhouettes', 'assets/symbols', 'assets/missions/web', 'assets/crises/web', 'assets/audio/web', 'assets/audio/CREDITS_ET_DROITS.txt', 'assets/audio/PROVENANCE_PACKS.json', 'assets/audio/catalogue-armes-reelles.json', 'docs/third-party', 'LICENSE', 'NOTICE.md', 'proto/vendor/maplibre.LICENSE', 'proto/vendor/three.LICENSE', 'proto/milsymbol.LICENSE'];
fs.rmSync(OUT, { recursive: true, force: true });
const cp = (rel) => { const s = path.join(ROOT, rel), d = path.join(OUT, rel); if (!fs.existsSync(s)) throw new Error('absent : ' + rel); fs.cpSync(s, d, { recursive: true }); };
KEEP.forEach(cp);
// contrôle : chaque chemin assets/... cité par index.html existe dans app/
const html = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
const refs = new Set((html.match(/assets\/[A-Za-z0-9_\-\/]+\/(?=[`'"$])/g) || []).map(x => x.replace(/\/$/, '')));
const miss = [...refs].filter(r => !fs.existsSync(path.join(OUT, r)));
let n = 0, bytes = 0; const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else { n++; bytes += fs.statSync(f).size } }); walk(OUT);
console.log(`app/ : ${n} fichiers, ${(bytes / 1048576).toFixed(1)} Mo ; dossiers référencés ${refs.size}, absents ${miss.length ? miss.join(', ') : 'aucun'}`);
if (miss.length) process.exit(1);
