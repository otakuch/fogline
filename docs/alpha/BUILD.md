# Build et préparation Steam
Statut : procédure de référence, non exécutée sur la révision auditée dans cette session.
Depuis un clone propre de la branche alpha/a1-foundation :
1. Installer Python 3, Node.js (version LTS à fixer dans F02), npm ; depuis proto, installer Playwright dans un environnement de développement dédié (par exemple npm install --no-save --package-lock=false playwright), puis npx playwright install chromium. Conserver les versions effectivement utilisées ; ne pas prétendre à un build reproductible tant qu'elles ne sont pas verrouillées.
2. Depuis proto : python build.py (génère ../index.html, seuil-prototype.html, t.html). Ne pas éditer les fichiers générés. Regénérer les données seulement si leurs sources changent, et examiner les diffs.
3. Depuis la racine : python tools/alpha/preflight.py --out alpha-report --run. Les scripts s'exécutent depuis proto. Ce sous-ensemble ne remplace pas CLAUDE.md §8 ; en particulier t.html désactive des modules.
4. Tester la page de production via HTTP local, par exemple python -m http.server 8000 à la racine, puis http://127.0.0.1:8000/. Pour hors ligne, couper réseau externe mais garder loopback. Vérifier polices, cartes, sons, images, sauvegarde et absence de requêtes externes indispensables.
5. Évaluer un wrapper Windows sans migration du moteur (piste Electron ou équivalent à comparer). Verrouiller versions et dépendances, embarquer les ressources, définir un répertoire de sauvegarde utilisateur et une procédure de mise à jour. Pas de binaire ni installateur livré dans ce lot.
6. Mesurer sur Windows réel : OS, CPU/GPU/RAM, résolution, FPS et temps de trame, mémoire, lancement, Alt-Tab, session longue. Cible QHD 60 FPS ; pas un résultat.
7. Avant Steam : inventorier code, polices, cartes, sons, images et droits commerciaux (LICENSE, NOTICE.md, docs/third-party). Résoudre les droits incertains, vérifier le nom FOGLINE et les obligations ODbL. Faire correspondre boutique et fonctions testées. Valve examine la page et le build ; préparer depots/SteamPipe et tester la branche destinée à la distribution. Ne pas annoncer Cloud, succès, lobby ou manette avant validation.
Sources officielles consultées le 13 décembre 2026 :
- https://partner.steamgames.com/doc/store/review_process
- https://partner.steamgames.com/doc/sdk/uploading
Aucune soumission, aucune mise en vente, aucun AppID inventé.
