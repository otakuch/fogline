# FOGLINE v0.31.0 — Cognitive Warfare (candidate)

[Version Web candidate](https://otakuch.github.io/fogline/) · [Rapport QA](native/docs/QA-0300.md)

Candidat cumulatif de v0.26.0. Nouveau preset **Rivage — soutien prolongé** FR/US : deux rotations de secours, capacité de transport, carburant de navette limité, réserve médicale et transfert limité vers le stock de défense existant. Les anciennes missions restent disponibles. Les ressources et durées sont des valeurs fictives de jeu ; pas de combat terrestre libre ni de modèle de performance réelle.

## Ouverture en cours de mission
Les unités mobiles disponibles reçoivent des routes initiales liées aux objectifs publics ; le convoi est déjà en transit. La pause de briefing garde le temps à zéro, et tout ordre initial reste modifiable par les commandes habituelles.

## Jouer
- Web : servir la racine en HTTP (`python -m http.server 8080`), ouvrir http://localhost:8080/ et sélectionner **Commandement · missions → Rivage · soutien prolongé**.
- Natif : installer Node 24 et Godot 4.8 dans le PATH (ou GODOT_BIN vers le binaire). Lancer `node native/launch-candidate.cjs jointreliefplus FR 101` (US possible). Compiler le PCK avec la recette ci-dessous avant de lancer.
- Compiler depuis Git : `node web/build-parity.cjs`; `mkdir -p build`; `godot --headless --path native/godot --editor --quit`; `godot --headless --path native/godot --export-pack "FOGLINE Data Pack" "$(pwd)/build/FOGLINE-v0.31.0-candidate.pck"`.
- Windows : lancer `powershell -File native/build-windows.ps1` depuis les sources, avec Node 24 et Godot 4.8 et templates de la même version. La recette crée un dossier portable et exécute un smoke test avant de l'archiver. Recette non exécutée ici ; modèles Windows absents. L'exécutable Windows n'est pas livré.
- Le serveur local n'écoute que sur loopback, port 8765. Une seule session à la fois.

Aucune garantie GPU physique QHD ou Steam.

## Immersion v0.27.0
- Web : barre Unité / Champ / Orbite 360° / Ralentir ×½ / Fond local. En vue Champ, glisser pour translater la caméra indépendamment du navire ; clic droit glissé pour tourner. Les commandes de sélection et les ordres d'origine restent en place. F1–F4 changent la vue. La coupe locale est schématique et réservée à un sous-marin propre ; aucun contact caché.
- Natif : orbite facultative autour du pivot sélectionné, vitesse ×1 / ×½ via le serveur local (pas fixe conservé), ralenti du journal de rejeu, signaux EW publics et coupe acoustique locale.
- Web : H ouvre la cinématique ; R lance/arrête l'enregistrement du vrai canevas 2560 × 1440 à 30 i/s demandé et du bus audio du jeu (WebM, sans HUD). Le nombre de trames effectives dépend de la machine. Un enregistrement avec son nécessite un navigateur compatible et le son actif.
- Les effets sont bornés et n'ajoutent aucune connaissance. Les traînées propres sont des positions déjà observées. Les effets de défense sans trajectoire publique restent des indications locales ; les puffs et échelles sont artistiques.
- Statut : build candidat. Validation en rendu physique QHD / enregistrement audiovisuel et tests manuels à effectuer sur une machine graphique ; voir le rapport QA.

## Air Bases & Escort (0.28.0)
Depuis **Commandement · missions**, choisir une mission **Air Command** et le théâtre proposé. Dans **Bases aériennes · Air Command**, sélectionner l'appareil stationné puis choisir l'ordre de veille, reconnaissance ou escorte. L'alerte arrive après le démarrage du temps. Le retour manuel, la préparation annulable et la remise en condition sont disponibles. Les bases utilisent des repères régionaux issus de sources publiques et les détachements sont des affectations fictives du jeu.
Test natif : `node native/bridge/test-air-bases-v0280.cjs`. Version native : `node native/launch-candidate.cjs airpolice-i5 US 101` (autres variantes listées dans le lanceur). La version candidate ne valide pas les performances QHD.

## Air Wing Command (0.29.0)
Depuis **Commandement · missions**, choisir **Escadrilles** : bases terrestres FR/US, porte-avions FR/US (a4), porte-hélicoptères FR/US (e6). Le scénario alloue les bâtiments compatibles et conserve son inventaire d'appareils : un chasseur et deux hélicoptères sur le porte-avions, deux hélicoptères sur le porte-hélicoptères. Les effectifs et les ressources sont des paramètres de jeu, pas des données opérationnelles.
Dans **Escadrilles · équipages et logistique**, sélectionner un appareil ou le pont. Préparer une veille, rappeler, choisir la relève, suivre l'atelier et les stocks, transférer des ressources entre sites ou redéployer un appareil terrestre. Les limites de groupe aérien et de disponibilité de l'ancien moteur s'appliquent.
Moteur : `node native/bridge/test-air-wing-v0290.cjs`. Natif : `node native/launch-candidate.cjs airwing-a4 US 101` (ou airwing-e6 FR 101). QA : `native/docs/QA-0290.md`. QHD testé sans GPU, et non certification de performances.

## Hybrid Warfare (0.30.0)
Depuis **Commandement · missions**, choisir **Hybrid Warfare · France** ou **États-Unis** (Mer Rouge, scénario a4, porte-avions et escadrilles du socle 0.29). Ouvrir le panneau Commandement, préparer la continuité, puis fermer et reprendre le temps. Deux incidents déterministes et successifs dégradent le soutien d’escadrille et la liaison. Les interventions mobilisent l’équipe partagée ; recoupement distinct de l’attribution, secours, confinement et restauration. La maintenance, le ravitaillement et les transferts prennent réellement plus de temps en cas de perturbation logistique. Le lien du moteur Spectre est dégradé lors du second incident. Les effets et durées sont des abstractions fictives ; pas de techniques d’intrusion, de données opérationnelles, ni d’attribution automatique. Les autres missions restent inchangées.

Lancement natif après compilation : `node native/launch-candidate.cjs hybrid FR 101`. Le panneau natif est testé isolément à 2560 × 1440 ; le build complet et le rendu GPU restent à valider.

## Cognitive Warfare (0.31.0)
Depuis **Commandement · missions**, choisir **Cognitive Warfare · France** ou **États-Unis**. Deux rapports contradictoires, générés par la graine, s'ajoutent à la mission Mer Rouge a4 et au socle Hybrid Warfare. Une cellule commune vérifie, recoupe, trie les rapports, informe avec réserve, consulte un partenaire et communique les faits établis. La confiance, la cohésion diplomatique et la tension sont reliées au moteur existant ; deux rapports vérifiés constituent un objectif secondaire non cinétique. Aucun rapport ne permet d'identifier un auteur ou de débloquer automatiquement un tir. La charge informationnelle augmente la durée de travail, et les interventions ne s'additionnent pas.
Le placement initial et les arrivées alliées évitent les zones adverses de scénario (pas des frontières politiques ou maritimes légales), conservent les contraintes de navigation / profondeur, les bases autorisées et l'embarquement. Aucune modification rétroactive des sauvegardes.
Recette native : node native/launch-candidate.cjs cognitive FR 101. QA : native/docs/QA-0310.md.
