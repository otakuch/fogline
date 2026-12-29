# FOGLINE v0.26.2 — Mission Opening (candidate)

[Version Web candidate](https://otakuch.github.io/fogline/) · [Rapport QA](native/docs/QA-0262.md)

Candidat cumulatif de v0.26.0. Nouveau preset **Rivage — soutien prolongé** FR/US : deux rotations de secours, capacité de transport, carburant de navette limité, réserve médicale et transfert limité vers le stock de défense existant. Les anciennes missions restent disponibles. Les ressources et durées sont des valeurs fictives de jeu ; pas de combat terrestre libre ni de modèle de performance réelle.

## Ouverture en cours de mission
Les unités mobiles disponibles reçoivent des routes initiales liées aux objectifs publics ; le convoi est déjà en transit. La pause de briefing garde le temps à zéro, et tout ordre initial reste modifiable par les commandes habituelles.

## Jouer
- Web : servir la racine en HTTP (`python -m http.server 8080`), ouvrir http://localhost:8080/ et sélectionner **Commandement · missions → Rivage · soutien prolongé**.
- Natif : installer Node 24 et Godot 4.8 dans le PATH (ou GODOT_BIN vers le binaire). Lancer `node native/launch-candidate.cjs jointreliefplus FR 101` (US possible). Compiler le PCK avec la recette ci-dessous avant de lancer.
- Compiler depuis Git : `node web/build-parity.cjs`; `mkdir -p build`; `godot --headless --path native/godot --editor --quit`; `godot --headless --path native/godot --export-pack "FOGLINE Data Pack" "$(pwd)/build/FOGLINE-v0.26.2-candidate.pck"`.
- Windows : lancer `powershell -File native/build-windows.ps1` depuis les sources, avec Node 24 et Godot 4.8 et templates de la même version. La recette crée un dossier portable et exécute un smoke test avant de l'archiver. Recette non exécutée ici ; modèles Windows absents. L'exécutable Windows n'est pas livré.
- Le serveur local n'écoute que sur loopback, port 8765. Une seule session à la fois.

Aucune garantie GPU physique QHD ou Steam.
