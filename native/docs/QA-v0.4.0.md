# QA — v0.4.0 (17 décembre 2026)
Environnement : Linux x86_64, Godot 4.8 stable, Node 24.24.0, Blender 4.3.2, tests headless sans GPU matériel accessible. SDK .NET absent. L'original HTML Alpha 2 reste inchangé.

| Suite | Résultat actuel | Preuve |
|---|---:|---|
| Moteur Alpha 2 FR/US, graine 101 | 28/28 | qa-engine-v040.log |
| Caméras isolées | 46/46 | qa-camera-v040.log |
| Assets, LOD, sillages, matériaux 2K | 86/86 | qa-visual-v040.log |
| Liaison live FR 101 | 31/31 | qa-live-v040-FR.log |
| Liaison live US 101 | 31/31 | qa-live-v040-US.log |
| Parcours moteur FR/US 101 | 54/54 | qa-mission-v040.log |
| Parcours moteur FR/US 102 | 16/16 | qa-mission-seed102-v040.log |
| Débriefing UI à partir d'états moteur finaux | 16/16 | qa-debrief-v040.log |
| Parcours HTTP Godot entier FR 101 accéléré | 6/6 | qa-full-live-v040.log |
| Fixture de benchmark géométrique | 22/22 | qa-benchmark-fixture-v040.log |
| Import GLB et ressources | réussi headless | qa-import-v040.log |
| FPS/temps de trame/CPU/RAM comparatifs QHD | non testé | pas de GPU/écran |
| Inspection UI QHD 200%, FR/EN, graphismes, shaders, audio | non testé | pas de rendu Godot |
| Build Windows, Steam, C#/.NET, sauvegarde, coop | non testé | hors périmètre |

**336 assertions ciblées** (dont 46 sur la caméra isolée), pas 336 scénarios ou playtests. Anciennes suites v0.2/v0.3 conservées comme historique seulement. Pas de validation générale Steam et pas de déclaration de victoire.

## Parcours réels (politique automatique prudente simplifiée)
| Pays | Graine | Arrivés | Perdus | Score | Verdict |
|---|---:|---:|---:|---:|---|
| FR | 101 | 2/6 | 4/6 | 550/1000 | Défaite lucide |
| US | 101 | 2/6 | 4/6 | 550/1000 | Défaite lucide |
| FR | 102 | 4/6 | 2/6 | 550/1000 | Défaite lucide |
| US | 102 | 4/6 | 2/6 | 550/1000 | Défaite lucide |

Tous terminés naturellement à 930.016666666 s simulées. Le parcours Godot HTTP accéléré FR 101 a aussi donné 2 arrivés, 4 perdus, 9 alertes et 550/1000. Cette stratégie de test n'est pas optimale. L'objectif principal n'est pas démontré réalisable dans les conditions testées ; poursuivre équilibrage sans modifier les règles pour produire une victoire artificielle. Le seuil 50% à 101 est passé une seule fois ; à 102 il ne s'est pas déclenché. Aucun chemin demandant confirmation à haut risque n'a été rencontré par la politique 102 ; interface et garde existent mais ce cas doit encore être testé sur scénario adapté. Le premier test 102 a échoué car il supposait à tort un incident au temps zéro (présent seulement à 101). Remplacé par un test indépendant de cette hypothèse, réussi, preuve historique qa-seed102-initial-assumption.log.

La simulation d'origine n'a pas été modifiée (SHA-256 48fec6c2250ca73a5a178574b996cc069622cfaec23c03bfd8fcf58335a025f0). La branche locale historique ne se trouve pas dans cette session : paquet indépendant, pas de publication GitHub.

Rendu Blender CPU des cinq profils aériens réussi ; image inspectée, volumes simplifiés, non représentative du rendu en jeu. Voir qa-air-preview-v040.log.
