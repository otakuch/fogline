# FOGLINE — v0.23.0 Air Command (candidat QA)

**Branche de développement** : le jeu public reste [v0.22.1 Silent Waters](https://otakuch.github.io/fogline/). Référence navale : `baseline/naval-v0.22.1`, commit `f01f3118d7775d35ab03e135c4f6be9a7c6290eb`. Aucun changement des modules de règles navales gelés ou du HTML Alpha 2 d'origine.

## Jouer localement

Servir la racine en HTTP et ouvrir `index.html`. Le bouton Air Command ouvre une sélection de scénarios existants : convoi FR/US (reconnaissance et veille), ASM FR/US (hélicoptères) et Fenêtre étroite US (CAP). La disponibilité des pays respecte le catalogue existant. Sélectionner un appareil, ouvrir la console Commandement, choisir la patrouille puis son centre sur la carte ; utiliser « Rentrer à la base » pour rappeler la sortie. Un navire équipé peut lancer un appareil de son inventaire. Les ordres et restrictions navales précédents restent disponibles.

Côté natif : `cd native`, puis `node bridge/server.cjs hc FR 101` (ou `asw FR 101`, `i5 US 101`) ; lancer Godot avec `godot --path godot`. Les ports et autres scénarios existants sont inchangés. Le client affiche l'autonomie, la réserve de retour, l'activité, la disponibilité, les appareils embarqués, et les ordres dans le sélecteur. Les paramètres sont fictifs et ne décrivent pas des capacités opérationnelles réelles.

## Validation

[QA Air Command](native/docs/QA-0230.md) · [QA navale gelée](web/QA-naval-0221.md) · [Parité web antérieure](web/QA-0221.md).

Candidat partiel : pas de nouveau combat air-air, pas de drones à autonomie gérée, pas de pont d'envol 3D, pas de certification QHD GPU ni Steam. Le moteur web reste distinct de Godot. Ne pas présenter cette branche comme déployée sur GitHub Pages.
