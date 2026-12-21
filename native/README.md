# FOGLINE Native v0.15.0 · Fleet Command

Build de développement de l’opération PHARE. Simulation native locale (moteur Alpha 2 et client Godot), base v0.14.0, interface originale « Veille satellitaire ». Sources publiées sur GitHub ; le client Godot ne constitue pas un export GitHub Pages ou Steam.

## Installation et lancement

Installez Node.js 24 et Godot 4.8 standard, extrayez le ZIP complet, puis ouvrez un terminal à côté de jouer.cjs :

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

## QA et limites

Lisez docs/QA-015.md, les journaux et captures du ZIP de livraison. Les rapports des versions antérieures sont historiques. Le ZIP contient les sources et le lanceur, pas un exécutable Windows exporté ni un produit Steam validé. Les captures QHD sont issues du vrai client Godot avec rendu logiciel X11 ; les performances sur carte graphique physique, le mixage audible et les playtests humains restent à tester.
