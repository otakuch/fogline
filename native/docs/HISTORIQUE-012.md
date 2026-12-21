# FOGLINE Native — Opération PHARE v0.12.0 (expérimental)
Mission jouable : secours naval, incendie, voie d'eau, réparation temporaire, escorte et défense du convoi. Lancer `node bridge/server.cjs rescue FR 101` puis `godot --path godot`. Variante US : remplacer FR. Voir `docs/qa-mission-rescue-v012.md`. Score Alpha 2 séparé des objectifs PHARE. Code local non publié, architecture hybride (pas de C#).

# Lot Native Contrôle des avaries et immersion sonore 0.11.0 expérimental (18 décembre 2026)

Avaries évolutives, contrôle limité par équipe et matériel, réparations partielles en mer, fumée persistante, radio synthétique provisoire EN avec statut FR, sonar actif et ambiance sous-marine propres, spatialisation selon caméra. Voir docs/qa-avaries-audio-v011.md. Architecture hybride, Alpha 2 original préservé. Publication du code expérimental sur la branche dédiée feature/godot-native ; pas de déploiement, fusion dans main ni validation Steam.

# Lot Native Avaries et SFX 0.10.0 expérimental (18 décembre 2026)

Avaries abstraites sur navires de surface amis après événement moteur : coque, propulsion, capteurs radar / sonar passif, défense automatique. Huit sons de combat originaux, mix indépendant, retour visuel F3 et déduplication. Limites et contrôles dans docs/qa-damage-audio-v010.md. Alpha 2 original préservé ; extension du moteur au chargement Native, pas de C# ni de publication GitHub.

# Lot Native Mécaniques 0.9.0 expérimental (18 décembre 2026)

Revue des ordres, annulation navigation/patrouille/escorte, états des unités, stocks, classification aérienne prudente et convoi. 262 assertions réussies dans 15 suites/parcours automatisés, dont des fixtures ; quatre parcours de convoi selon différentes politiques. Voir `docs/qa-mechanics-v090.md` pour les résultats, limites et reproduction. Alpha 2 inchangé ; Godot et Node restent hybrides. Aucun déploiement, aucune migration C# et aucune validation Steam.

# Lot Native VFX 0.8.0 expérimental (18 décembre 2026)

Le moteur Alpha 2 et Godot restent hybrides. Le pont local publie les événements publics des armes et les positions échantillonnées des projectiles amis ; LiveWeaponFX applique les profils en F3 uniquement. Les scènes de test et le rejeu sont isolés du jeu. Rendu et résultats moteur sont séparés. Voir `docs/qa-native-vfx-v080.md` pour les résultats spécifiques au lot, les limites et le défaut météo antérieur encore ouvert. Aucune publication GitHub ni intégration C# effectuée.

# FOGLINE Native — Défense v0.6.0
**Lot expérimental hybride, non publié.** Alpha 2 JavaScript reste seul moteur de simulation ; Godot 4.8 standard assure la présentation locale. Le fichier historique `alpha2/index.html` reste intact. Pas de migration C# ni de build Windows Steam. Première victoire validée par agent automatisé via Godot/HTTP, pas par playtest humain.

**Nouveauté v0.6 :** autorisation de défense avec double confirmation, tri standard/strict, pistes aériennes détectées, stocks défensifs et retours d’interception issus d’Alpha 2. Bilan du convoi enrichi. Six parcours de défense active (FR/US × 101–103) gagnés sur le moteur ; une victoire complète Godot/HTTP FR 101. Les règles historiques ne sont pas modifiées.

**Héritage v0.5 :** ordres de patrouille, bouées actives par défaut (passives si stock actif épuisé), retour hélico et profondeur selon le catalogue réel. La piste ASW affiche la région de probabilité publique et la localisation, distinctes de l’hostilité et de l’autorisation. Aucun tir ASW n’a été validé en jeu réel.

## Démarrer
Godot 4.8 standard et Node.js 24 (testés sous Linux). Pas de dépendance npm ni accès Internet requis à l'exécution.
Dans deux terminaux, depuis le dossier extrait :
```
node bridge/server.cjs hc FR 101
godot --path godot
```
Ouvrir alternativement `godot/project.godot` dans l'éditeur et lancer F5 après import. Pour la chasse sous-marine, remplacer hc par asw. Remplacer FR par US, ou 101 par 102 ou 103 pour les graines de convoi testées (arrêter le serveur avant de relancer). Le théâtre du scénario hc historique est le golfe de Guinée. Le moteur avance 3 pas par 100 ms en mode normal ; pas d'accélération QA par défaut.

## Jouer
- F1–F4 : stratégique, tactique, opérationnel, cinématique.
- Sélection de l'unité dans la liste ; Déplacer puis clic carte ; Échap annule. Espace/pause : pause joueur.
- Le premier événement de la graine 101 est un brouillage satellite. Les crises connues ouvrent un dossier et bloquent les ordres carte. Les actions affichées sont validées par Alpha 2. Une action requérant confirmation demande un second clic explicite. Accuser réception ne lève pas la pause joueur. Les dossiers ouverts peuvent être consultés à nouveau, et disposent d'une cause de pause indépendante.
- En crise aérienne, le dossier affiche l’autorisation (non demandée, en attente, accordée), le tri et les pistes déjà détectées. Une autorisation exige une confirmation explicite ; les interceptions sont ensuite résolues par Alpha 2, sous ses règles propres. Les stocks et les résultats affichés ne révèlent pas les contacts cachés.
- Le convoi a des commandes d'escorte, d'attente et de déroutement/destination issues de l'interface d'origine, selon la disponibilité renvoyée par Alpha 2. La route affichée est celle du convoi.
- Le débriefing s'ouvre automatiquement après la fin naturelle et affiche le score, verdict, objectifs et manifeste issus du moteur.
- 30 modèles GLB : 5 familles navales + 5 familles aériennes × 3 LOD. Visuels représentatifs, pas de silhouettes exactes ni altitude réelle. Les appareils n'ont pas de sillage de mer ; aucune représentation de contact caché.
- 3 textures originales 2K (albédo, rugosité, normale) sur les LOD intermédiaires/détaillés. Matériau de mer analytique et ciel procédural, non validés sur écran/GPU.

## Périmètre et limites
La boucle convoi → incidents → ordres → conséquences → débriefing est vérifiée par un agent de test sans accès à la vérité cachée pour ses décisions. La matrice v0.6 comporte 12 parcours naturels (8 victoires, 4 défaites), un rejeu identique et une victoire supplémentaire via Godot/HTTP (score 736/1000, 6 arrivés, aucune perte de navire du convoi). Le test direct FR 101 obtient 816/1000 : les séquences et instants des ordres par HTTP diffèrent du test direct ; l’égalité stricte entre les deux parcours n’est pas attestée. Ces résultats ne prouvent pas un équilibrage général. Le scénario peut être parcouru, mais ne constitue pas un jeu Steam complet. La mise en pause de certaines crises cachées reste filtrée pour ne pas révéler leur existence ; aucun tir ASW réel validé, aucun ordre de combat de surface direct ni UI ASW complète, sauvegarde persistante, choix de mission/pays via écran de briefing, coopération ou audio natif n'est livré. Profil graphique GL Compatibility, shader/qualité QHD non vérifiés sur GPU.
Le moteur reste derrière un harnais DOM Node simulé ; pas d'équivalence navigateur générale attestée.

## Reproduire les tests
```
node bridge/test-defense-policy.cjs FR 101 defense
node bridge/test-defense-policy.cjs US 103 defense
node bridge/test-defense-policy.cjs FR 101 strict
node bridge/test-defense-policy.cjs FR 101 baseline
node bridge/test-defense-policy.cjs FR 101 inaction
node bridge/test-engine.cjs
node bridge/test-tactical.cjs
node bridge/test-orders.cjs
node bridge/test-gates.cjs
node bridge/test-mission.cjs
node bridge/test-seeds.cjs
node performance/test_fixture.cjs
godot --headless --path godot --script res://tests/test_camera_ui.gd
godot --headless --path godot --script res://tests/test_visual.gd
godot --headless --path godot --script res://tests/test_debrief.gd
```
Les fichiers de débriefing des tests sont générés par test-mission.cjs. Pour la liaison HTTP, lancer un serveur FR 101 neuf et `godot --headless --path godot --script res://tests/test_live.gd` ; variante US avec `-- --us`.
**QA uniquement :** sur serveur FR 101 neuf, définir `FOGLINE_TEST_ACCEL=1` (PowerShell : `$env:FOGLINE_TEST_ACCEL="1"`) avant le lancement Node, puis exécuter `godot --headless --path godot --script res://tests/test_full_live.gd`. Cela exécute plus de pas fixes à chaque tick du serveur, sans changer leur taille ni les règles. Supprimer la variable après le test ; ne pas l'utiliser comme réglage de gameplay ni pour mesurer les FPS.

Victoire automatisée Godot : lancer un serveur neuf hc FR 101 avec `FOGLINE_TEST_ACCEL=1 FOGLINE_TEST_ACCEL_STEPS=120`, puis `godot --headless --path godot --script res://tests/test_defense_live.gd`. Les valeurs changent seulement le nombre de pas fixes à chaque tick (1 à 600). Ne jamais utiliser cette accélération comme une mesure de performance.

Test de liaison ASW : lancer un serveur neuf FR 101 avec FOGLINE_TEST_ACCEL=1, mission asw, puis `godot --headless --path godot --script res://tests/test_tactical.gd`. Cette accélération est exclusivement réservée à la QA.

## Fichiers
- `asset_source/` : scripts Blender et PBR reproductibles, stats.
- `previews/` : aperçus d'assets Blender, **pas** captures de gameplay Godot.
- `design/` : quatre maquettes QHD de référence.
- `performance/` : benchmark géométrique identique Three.js/Godot, non mesuré sur GPU ici.
- `docs/QA-v0.6.0.md` : résultats courants vérifiés et anomalies ; les anciens rapports restent historiques.
Aucun push ni branche distante créé.
