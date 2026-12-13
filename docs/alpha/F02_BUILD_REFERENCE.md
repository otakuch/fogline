# F02 — chaîne de build de référence
Date : 2026-12-13. Cible : 0.1.0-alpha.1 (pas un numéro de build livré).

- CI proposée sur les branches alpha/**, runner Ubuntu 24.04, Python 3.12.10, Node 22.16.0, Playwright 1.56.1. Versions directes choisies pour figer un environnement de référence ; pas de lockfile complet ni de pin SHA des actions à ce stade. Ne pas assimiler à une garantie intermachines.
- build_reference.py assemble deux fois avec le build.py existant, calcule SHA-256 et compare index.html à la version suivie. Un écart échoue ; ne pas régénérer et commiter automatiquement pour masquer un écart.
- alpha-smoke.js teste la page de production index.html (pas t.html) à 2560×1440, FR/EN, par clics réels, réseau externe bloqué au niveau Playwright ; journalise les requêtes bloquées et les erreurs locales. Ne teste que l'accueil et l'entrée au menu missions ; pas le parcours complet, la sauvegarde, l'audio ou le hors-ligne Windows.
- preflight.py --run exécute les tests historiques sélectionnés ; des prérequis statiques manquants sont signalés mais ne bloquent pas cette baseline. --strict reste le contrôle des écarts. La matrice des 120 parcours reste non testée.
- GitHub Actions conserve uniquement les preuves techniques (rapports, logs, captures), ne crée pas de release publique, n'exécute pas de déploiement, et ne modifie pas main.
- Pour exécuter manuellement : à la racine, python tools/alpha/build_reference.py --out alpha-report ; dans proto, npm install --no-save --package-lock=false --ignore-scripts playwright@1.56.1 puis npx --no-install playwright install chromium ; à la racine, node proto/alpha-smoke.js puis python tools/alpha/preflight.py --out alpha-report --run. Sur Windows, certains tests historiques écrivent dans /tmp : utiliser la CI Linux pour cette baseline.
- Sortie F02 : deux assemblages identiques, comparaison index suivi, tests sélectionnés avec preuve et anomalies triées, ou rapport d'échec précis. Sortie A1 distincte : Windows, offline complet, toutes missions/pays et QA intégrale.
- Blocage environnement local : github.com ne se résout pas ; l'exécution CI et son résultat doivent être vérifiés séparément. Aucun binaire Windows livré.
