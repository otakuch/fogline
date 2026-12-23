# FOGLINE Native v0.22.0 · Silent Waters (candidat QA)

Build de développement de l’opération PHARE. Simulation native locale (moteur Alpha 2 et client Godot), base v0.17.0, interface originale « Veille satellitaire ». Sources natives sur GitHub ; le navigateur reste sur son édition web distincte.

## Installation et lancement

Installez Node.js 24 et Godot 4.8 standard, clonez le dépôt GitHub et ouvrez un terminal dans le dossier native/ (ou extrayez un ZIP source complet à côté de jouer.cjs) :

    node jouer.cjs FR 101

Utilisez US pour la force américaine, 102 pour une deuxième graine. Si Godot n’est pas dans le PATH, configurez GODOT_BIN avec le chemin de son exécutable. Exemple PowerShell : $env:GODOT_BIN = "C:\Jeux\Godot\godot.exe" (adaptez le chemin). Le lanceur importe les ressources, démarre le serveur local (port 8765) et ouvre le client QHD. Fermez la fenêtre avant de changer de pays. Une seule session à la fois.

Alternative : node bridge/server.cjs rescue FR 101 puis godot --path godot --resolution 2560x1440. La version web dans alpha2/index.html n’est pas le client Fleet Command. Aucun accès réseau externe requis après installation des outils.

## Commandement

- Clic gauche : sélectionner ; double-clic : centrer et suivre ; glisser gauche sur mer libre : sélectionner des navires propres (12 max).
- Ctrl + 1–9 : enregistrer la sélection ; 1–9 : rappeler ; groupes propres à la session.
- Glisser un navire : aperçu du trajet ; relâcher pour transmettre si le dernier aperçu est valide. Un geste rapide sans aperçu frais prépare un brouillon ; Entrée confirme.
- Maj + clic gauche : ajouter un passage (8 max) ; Retour arrière retire ; Entrée valide ; Échap annule.
- Clic droit bref : menu. Choisissez un trajet ou une formation, examinez les postes prévus, puis confirmez. Une destination invalide est expliquée, sans mutation partielle.
- F1–F4 : stratégique, tactique, opérationnel, cinématique (F4 centre l’unité sélectionnée). Molette : zoom progressif sous le pointeur. Glisser droit : orbite ; glisser central : translation. C : suivre l’unité ou le centre du groupe ; N : nord en haut.
- Console flotte : état, coque et carburant de chaque navire sélectionné ; centrer ou ouvrir l’inspection 3D du bâtiment principal (glisser pour tourner, molette pour zoomer, Échap pour fermer).
- Espace : pause joueur. Les menus et crises détiennent leurs propres pauses.

Six formations d’escorte : écran, colonne, périmètre, ligne de front, échelon et personnalisée. Deux escorteurs disponibles au minimum, convoi actif. Pour la formation personnalisée, modifier le poste avant/arrière (AV) et latéral (LAT) de chaque navire par rapport au convoi en unités de carte (−100 à +100). Les postes peuvent être corrigés pour les côtes. L'aperçu cadre les trajectoires, affiche les corrections et ne transmet rien avant confirmation. Les trajectoires restent calculées par le moteur ; pas de téléportation, pas de vitesse artificielle.

Le modèle de séparation demeure souple ; les formations ne sont pas un modèle doctrinal réel. Les maquettes 3D sont des représentations originales simplifiées, pas des répliques techniques. L'inspecteur présente les informations publiques déjà disponibles et ne révèle aucun adversaire caché.

## Naval Realism v0.17.0

- Cinq modèles rapprochés originaux enrichis de stations de coque, cadres de vitrages, évents, échelles et équipements. Matériaux PBR séparés (albédo, rugosité, micro-normal), métal, peinture et vitrages. LOD éloignés inchangés.
- Mousse de contact de coque et de proue liée à la mer et au mouvement visible. Les zones de patine/dégradation sont des motifs indicatifs liés à la coque, à la propulsion, aux capteurs, à l'incendie et à la voie d'eau propres : elles ne représentent pas des coordonnées d'impact. Fumée et flamme évoluent avec l'état public.
- Mer dégradée publique : pluie et brume en F4, sans modifier la détection. L active un éclairage nocturne **visuel** (pas un cycle jour/nuit simulé), rendu tactique F1/F2 normal.
- Qualité Éco / Équilibré / Ultra : MSAA, ombres, microrelief, lueurs de combat et niveau de détail d'eau adaptés. Réglage de présentation, pas de modification de la distance/portée.
- Photo : mettez la partie en pause, sélectionnez un bâtiment puis F9. Clic droit : orbite ; clic central : translation ; molette : distance ; L : lumière ; F12 : PNG sans interface dans `user://photos` (chemin affiché) ; Échap/F9 : retour. Le mode refuse les ordres et conserve la pause joueur. Le PNG utilise la taille réelle de la fenêtre.
- Rejeu : mettez en pause puis R ou bouton REJEU. Curseur et lecture des positions et événements publics enregistrés pendant cette session (600 échantillons, cadence ~0,7 s). Pas de trajectoire extrapolée, pas de nouvelle information ni d'ordre. Historique en mémoire, réinitialisé au changement de mission/temps ; non persisté dans les sauvegardes. Échap : fermer.
- Les modes photo et rejeu ne suspendent pas eux-mêmes la simulation : la pause préalable est exigée, sans toucher aux autres causes de pause. Une reprise ou une crise ferme le mode.

## Silent Waters v0.22.0 (candidat QA)

- Profil thermique local variable, relevé acoustique temporel et périssable, profondeur propre et consigne.
- Contrôle bathymétrique sur le trajet et à chaque pas ; refus explicites.
- Recherche ASM coordonnée par dossier, rôle public de l’unité, lancement d’un appareil compatible et annulation de recherche/relevé.
- Masse estimée hors région, sans révéler la vérité cachée.
- [Rapport QA-0220](docs/QA-0220.md).

## Spectrum Command v0.21.1 (historique)

- Ordres EW des unités compatibles : posture passive/active, caractérisation, protection locale, défense automatique. Contre-mesures abstraites réciproques, réserves et récupération ; la défense physique existante reste distincte. Un échec laisse la résolution d'origine agir. Une déviation n'est jamais un impact.
- Cyber : états réels des services satellite, position/temps et commandement, investigation, secours, confinement et restauration. Ordres asynchrones, équipe disponible et préconditions. Les effets temporaires sur contacts de surface réutilisent les effets abstraits existants, avec hostilité publique, mandat et confirmation.
- ASM : estimation d'origine conservée ; liaison perturbée réduit le poids des mesures. Fraîcheur, sources distinctes et masses estimées des deux couches affichées, sans vérité cachée. Le seuil 90 %, l'identification et l'autorisation restent distincts.
- Résultats et limites : [QA-0211](docs/QA-0211.md). Candidat de validation : widget/contrats Godot en viewport QHD headless, pas de capture graphique QHD ni de certification Steam. Les autres versions restent historiques.

## Combat Immersion v0.20.0 (historique)

- **F6 / Combat** cadre le dernier tir ou impact/interception public récent. Pas d'ordre tactique dans cette vue. F6/Échap restitue la caméra ; F1–F4 changent de vue, Espace conserve la pause. La caméra ne révèle aucune position cachée et ne transforme pas un événement instantané en projectile.
- Flash, expansion incandescente, débris et fumée résiduelle en phases distinctes. Les gerbes d'eau et anneaux suivent la mer visuelle lors des impacts de surface explicitement publiés. Aucun impact déduit d'un projectile disparu.
- Pulse de l'affût défensif et recul décoratif lors d'un tir public de famille canon ; aucun système CIWS réel ou cadence technique n'est affirmé, le moteur ne publie pas de sous-type d'arme.
- Incendies persistants et fumée interpolée au temps connu, secteurs de peinture assombris par l'état public des systèmes et quatre niveaux visuels de condition de coque. Extinction du feu sans effacement de la condition de coque signalée.
- Éco et Équilibré : approximation intégrée de la densité de fumée froide, volumes échantillonnés réservés aux zones chaudes (et Ultra). Simplification des calculs de mer ; limites d'instances, pas de réduction de la résolution QHD.
- Voir [QA-0200](docs/QA-0200.md) pour les résultats, mesures et limites.

## Cinematic Combat v0.19.0 (historique)

- F5 suit un projectile propre effectivement publié ; F5 ou Échap rétablit la caméra précédente. Espace reste disponible ; les ordres sont bloqués pendant le suivi. Aucune trajectoire future extrapolée. Les traces d'interceptions instantanées ne sont pas suivables.
- Panneau de lancement décoratif et recul distinct de tourelle, uniquement sur événement public ; modèles artistiques et non plans techniques. La disparition d'un projectile ne crée jamais d'impact.
- Débris décoratifs bornés et lueurs sur la mer suivant le champ de vagues, en F4 Équilibré/Ultra. Éco omet ces nouvelles passes ; les animations réduites désactivent les effets transitoires.
- Audio spatial : panoramique lié au niveau de caméra, distance et priorité des alertes sur les tirs ordinaires. Six voix au maximum.
- Voir [QA-0190](docs/QA-0190.md) pour le périmètre et les limites.

## Combat Effects v0.18.0 (historique)

- Animation visuelle entre les derniers échantillons publics, plafonnée au dernier temps reçu ; la pause fige les effets. Le jeu ne simule ni nouveaux projectiles ni nouveaux impacts dans le rendu.
- Missiles et torpilles propres observés : silhouette générique, orientation selon les deux derniers échantillons, traînée, panache de propulsion lumineux pour le missile ; aucune extrapolation. Les interceptions instantanées restent des traces rétrospectives illustratives, pas un vol simulé.
- Flammes et fumées à plusieurs couches, lueurs proches, étincelles groupées, gerbe et anneau uniquement pour un impact explicitement confirmé. Les refus et disparitions ne créent pas d'explosion.
- Budget par préréglage (56/84/112 volumes ; 3/5/7 échantillons du shader), regroupement MultiMesh des traînées, projectiles et étincelles, culling des effets hors champ en partie live ; mise à jour des effets en jeu plafonnée à 30 Hz, indépendamment du rendu à l'écran.
- Calcul du relief des normales de la mer sur les sommets du maillage local, interpolation GPU, suppression des calculs de marqueurs masqués en F4.
- Voir **[QA-0180](docs/QA-0180.md)** pour les résultats QHD comparatifs et les limites. Aucun changement de règles de simulation ni d'interface de commandement, aucune ressource copiée d'un autre jeu.

## QA et limites

Lisez docs/QA-0200.md pour Combat Immersion, docs/QA-0190.md pour Cinematic Combat, docs/QA-0180.md pour Combat Effects, docs/QA-0170.md pour Naval Realism, docs/QA-0160.md pour Cinematic Warfare, docs/QA-0151.md pour le lot visuel précédent et docs/QA-015.md pour Fleet Command. Les rapports des versions antérieures sont historiques. Le dépôt contient les sources et le lanceur, pas un exécutable Windows exporté ni un produit Steam validé. Les captures QHD sont issues du vrai client Godot avec rendu logiciel X11 ; les performances sur carte graphique physique, le mixage audible et les playtests humains restent à tester.

## Visual Pass v0.15.1 (historique)

Cinq profils de surface originaux : FREMM, Floréal, DDG, LCS et navire humanitaire. Les trois LOD conservent les positions et distances de simulation ; les détails de pont, mât, vitrages, lignes de coque et matériaux sont artistiques. La mer utilise des normales multi-échelles filtrées (aucune déformation du datum), des reflets, des sillages liés au mouvement observé. La caméra F4 rapproche le modèle ; la vue F1–F3 reste tactique. F3 et F4 affichent les effets de combat fondés sur les événements publics : fumées, éclats, lueurs, traînes et anneaux d'impact. L'option animations réduites désactive les effets animés. Aucun emprunt de ressources de Falling Frontier.

Les données de rejeu PHARE sont générées : depuis native/, exécutez `node bridge/test-rescue-v012.cjs` avant `godot --headless --path godot --script res://tests/test_rescue_ui.gd`. Le jeu lui-même ne charge pas ces données de test.

## Cinematic Warfare v0.16.0 (historique)

- Mer adaptative : plan simple en F1–F3, maillage local de 8 200 triangles en F4, vagues filtrées, texture de bruit originale, mousse et sillage alignés au champ visuel. Le datum de navigation reste indépendant et inchangé.
- Cinq modèles rapprochés enrichis : rails, équipements, accès, finition de coque, radars décoratifs rotatifs et recul de la tourelle à partir d'un tir public. Ces maquettes artistiques ne modélisent ni panoplie technique ni visée réelle.
- Roulis et tangage visuels bornés, pas de dérive ni modification de route ; le mouvement réduit supprime les animations de houle, de radar, la rotation et le recul cosmétiques.
- Dégradation visuelle indicative de la coque et incendie selon les états propres connus, sans déduire une zone d'impact. Éclairage et état de mer dégradés seulement à partir de la météo publique.
- Combat F4 : lueurs locales limitées, étincelles, fumées filtrées, effets de surface ; coordonnées et durée issues des événements publics, pas de trajectoires ou cibles inventées. En F1/F2 les marqueurs tactiques restent prioritaires.

Le rejeu météo dans `godot/tests/cinematic-weather-replay.json` provient du moteur, scénario convoi humanitaire FR, graine 103. Il peut être régénéré : `node bridge/test-cinematic-weather.cjs`. Aucun GPU matériel n'a été testé et la distribution Steam n'est pas validée.

### Benchmark QHD sur votre machine

Depuis `native/`, fermez toute session FOGLINE et exécutez `node benchmark-qhd.cjs ALL` (ou `FR` / `US`). Le lanceur entraîne les trois contextes inspection, F3 et F4, dans une vraie fenêtre QHD, sans accélérer la simulation. Les captures, journaux et mesures médiane/p95 sont écrits localement dans `qa-output/`. Le chemin `GODOT_BIN` peut pointer vers le binaire console Godot. Le rapport note CPU, OS, adaptateur Godot et présence d'un rendu logiciel reconnu ; la cible est de 16,67 ms par trame. Ce benchmark court ne certifie pas Steam ni un GPU physique.

Pour tester Éco : PowerShell `$env:FOGLINE_BENCH_QUALITY="0"; node benchmark-qhd.cjs FR`. Sous Linux : `FOGLINE_BENCH_QUALITY=0 node benchmark-qhd.cjs FR`. Valeurs 0 (Éco), 1 (Équilibré, défaut), 2 (Ultra).
