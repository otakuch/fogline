# FOGLINE v0.23.1 — Air Superiority (candidat QA)

[Version publique v0.22.1](https://otakuch.github.io/fogline/) · [Rapport Air Superiority](native/docs/QA-0231.md) · [Air Command v0.23.0](native/docs/QA-0230.md) · [Socle naval gelé](web/QA-naval-0221.md).

Branche de développement : servir la racine en HTTP, ouvrir index.html et choisir Air Command · missions → Air Superiority (États-Unis). En natif, depuis native : `node bridge/server.cjs aircombat US 101` puis `godot --path godot`. Le scénario de base et ses objectifs restent actifs. En sélectionnant le chasseur, donner un ordre de patrouille sur la zone aérienne, identifier les contacts observés, autoriser explicitement un contact hostile puis engager. Les avions neutres ne sont pas ciblables. Les tirs, stocks, autorisations, dommages et résultats sont gérés par le moteur et non par des animations seules.

La référence navale v0.22.1 reste inchangée. Paramètres de jeu fictifs. Candidat limité : pas de gestion drone nouvelle, pas de France dans ce preset, pas de validation GPU QHD/Steam. La sauvegarde web est isolée.
