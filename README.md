# FOGLINE v0.26.0 — Joint Operations (candidate)

Compilation cumulative à partir de v0.23.2 Invisible Forces. Version de développement jouable, **pas** une sortie stable Steam. [Socle public v0.22.1](https://otakuch.github.io/fogline/) · [Rapport QA](native/docs/QA-0260.md).

## Jouer
- Web : depuis la racine, servir par HTTP (par exemple `python -m http.server 8080`), ouvrir http://localhost:8080/ et sélectionner **Commandement · missions**.
- Natif compilé : installer Node.js 24 et Godot 4.8, disponibles dans le PATH, ou configurer GODOT_BIN vers le binaire Godot. Depuis la racine, lancer `node native/launch-candidate.cjs jointrelief FR 101` (US possible). Pour Joint Air Command : `node native/launch-candidate.cjs jointair US 101`. Le serveur local n'écoute que sur loopback, port 8765. Le PCK doit être dans build/FOGLINE-v0.26.0-candidate.pck (inclus dans l'archive de build, non dans Git). GPU et Windows non vérifiés.
- Recompiler depuis les sources Git : `node web/build-parity.cjs`; `mkdir -p build`; `godot --headless --path native/godot --editor --quit`; `godot --headless --path native/godot --export-pack "FOGLINE Data Pack" "$(pwd)/build/FOGLINE-v0.26.0-candidate.pck"`.
- En mission Rivage, le navire désigné reçoit les ordres dans le panneau d'unité. Les marqueurs TRANSFERT / RIVE / SECOURS sont publics. L'ordre de transfert exige le navire au point de transfert. L'équipe, les stocks, l'évaluation, les délais et la livraison sont gérés par le moteur. Les objectifs de l'exercice restent distincts de ceux du scénario hôte.
- En mission Joint Air Command, deux appareils compatibles peuvent produire un rapport croisé à partir de pistes déjà observées. Aucune classification automatique ni révélation de vérité cachée.

Aucun modèle physique de propagation ni performance réelle d'arme n'est introduit. Aucune des versions intermédiaires non publiées n'est prétendue intégrée à 100 % : le périmètre et les limites sont décrits dans le rapport.
