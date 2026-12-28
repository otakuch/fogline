# FOGLINE v0.23.2 — Invisible Forces (candidat QA)

[Version publique stable v0.22.1](https://otakuch.github.io/fogline/) · [QA Invisible Forces](native/docs/QA-0232.md) · [QA Air Superiority](native/docs/QA-0231.md).

Le nouveau preset opt-in ajoute un bulletin météo abstrait et une actualisation variable des rapports de capteurs aériens au scénario Air Superiority. Les portées restent nominales ; une piste peut vieillir et devenir indisponible entre deux rapports. Conditions et prévision sont publiques ; identité et autorisation restent distinctes. Les autres missions restent inchangées.

Web : servir la racine en HTTP et sélectionner Air Command · missions → Invisible Forces (États-Unis). Natif : depuis native, `node bridge/server.cjs airweather US 101` puis `godot --path godot`. Candidat de développement, sans calibration physique ou opérationnelle. Pas de modification de main ou de GitHub Pages.
