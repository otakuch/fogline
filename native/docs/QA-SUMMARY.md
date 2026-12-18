# QA du lot 0.2.0 — 17/12/2026

Environnement réellement utilisé : Linux x86_64, Godot 4.8.stable.official.6b1d9928d, Node.js 24.24.0, mode headless, sans GPU matériel accessible ni serveur d'affichage, sans SDK .NET.

| Suite | Résultat | Preuve |
|---|---:|---|
| Moteur JavaScript Alpha 2, convoi hc FR/US, graine 101 | 28/28 | qa-engine.log |
| Module caméra historique isolé | 46/46 | qa-camera.log |
| Godot ↔ HTTP ↔ moteur Alpha 2, convoi hc FR, graine 101 | 18/18 | qa-live.log |
| Import projet Godot headless | Réussi (pas de rendu) | qa-import.log |
| FPS / temps de trame / CPU / RAM comparatifs QHD | Non testé | aucun benchmark applicable |
| Qualité graphique QHD, DPI, accessibilité, input manuel | Non testé | aucun GPU/affichage |
| Compilation C#, export Windows, Steam | Non testé | SDK absent |
| Missions complètes, combat/ASW, crises, sauvegardes, coop, audio | Non testé | hors périmètre |

92 assertions au total, dont 46 portent sur le module isolé (pas 92 scénarios). Le périmètre test ne permet pas de déclarer la migration, un build Alpha complet ni un passage des QA Steam.

Source : archive Alpha 2 récupérée de la bibliothèque de travail, fichier index.html d'origine conservé, SHA-256 48fec6c2250ca73a5a178574b996cc069622cfaec23c03bfd8fcf58335a025f0 (identique à l'archive extraite). L'état actuel du dépôt distant n'est pas attesté par ce hash. La branche locale du travail antérieur n'est plus présente dans cet espace ; le lot est livré en archive sans création/push de branche distante.

Limites : transport HTTP local sans auth pour prototype solo ; aucune exposition réseau prévue. Adaptateur DOM simulé, pas équivalence navigateur complète. Actualisations toutes les 500 ms, mouvements visibles par sauts à ce stade. Pas de représentation 3D exacte des classes ni LOD validés. Les quatre dessins de référence sont conceptuels. La pause de crise n'est pas traitée par cette UI, donc le scénario peut rester bloqué sur une pause moteur.
