# FOGLINE Native — Revue des mécaniques v0.9.0 expérimentale
18 décembre 2026. Lot local non publié, dérivé de v0.8.0. Alpha 2 inchangé octet par octet (comparaison avec le lot Native Live). Moteur JavaScript derrière le pont Node ; Godot 4.8 standard, pas C#.

## Changements effectivement implémentés
- Refus partagé des ordres de mouvement historiques et génériques : disponibilité, carte, destination maritime et prévalidation de chaque segment du chemin calculé par Alpha 2. Le mouvement terrestre n'est pas exposé. Les ordres aériens restent soumis au moteur historique.
- Annulation explicite du trajet, de la patrouille ou de l'escorte ordinaires, y compris les mouvements différés en file. Les tâches protégées ne sont pas annulables par cette commande. La pause du joueur reste en vigueur. Annulation répétée refusée.
- Largage : disponibilité du stock active/passive vérifiée, point de largage en mer ; pas de contournement visuel d'un refus. Une commande armée devenue invalide est désarmée.
- Les estimations aériennes hostiles restent suspectes, les autres inconnues, en l'absence de confirmation exposée ; la classification qualitative du moteur est conservée. Aucun accès à la vérité cachée rendu au joueur. Les règles d'autorisation du moteur ne changent pas.
- Fiche d'unité : carburant si modélisé, stocks missiles/torpilles si équipés, activité, défense et bouées. Le carburant naval non modélisé n'est pas inventé.
- Convoi : mer dégradée en cours, durée restante, immobilisations, raison d'attente et seuil des pertes. Pas de divulgation d'événements futurs.
- Débriefing toujours calculé par Alpha 2 ; aucune modification du barème.

## QA exécutée pour ce lot
Debian 13, Linux x86_64, Intel Xeon Platinum 8573C (environnement virtualisé), Node 24.24.0, Godot 4.8.stable. Tests automatisés : **262/262 assertions comptabilisées** sur 15 scripts/parcours ; ce nombre ne représente pas autant de scénarios distincts. Aucune assertion échouée dans les journaux finaux. Voir `docs/qa-mechanics/*.log`. Journaux antérieurs hors de ce dossier ne prouvent pas la qualité de ce lot.

| Périmètre | Résultat |
|---|---:|
| Mécaniques ciblées FR/US (inclut fixtures) | 49/49 |
| Mécaniques UI (inclut fixtures) | 8/8 |
| Pont simulation / mouvement / pause | 28/28 |
| Ordres patrouille/profondeur | 7/7 |
| Garde ASW (fixtures 89,9 et 90 %) | 4/4 |
| Tactical ASW FR/US + seuils contrôlés | 28/28 |
| Défense FR 101 / US 102 | 15/15 + 15/15 |
| Sans autorisation FR 101 / inaction FR 101 | 9/9 + 9/9 |
| Immersion FR 101 | 8/8 ; météo naturelle non exécutée |
| Pont armes/VFX (inclut fixtures) | 7/7 |
| UI caméras headless (inclut fixtures) | 46/46 |
| Godot feedback headless | 18/18 |
| Godot VFX headless | 11/11 |

### Parcours naturels de convoi (moteur direct)
| Pays | Graine | Politique | Score /1000 | Arrivés /6 | Perdus | Verdict |
|---|---:|---|---:|---:|---:|---|
| FR | 101 | Défense autorisée | 816 | 6 | 0 | gagné |
| FR | 101 | Sans autorisation, décisions non offensives | 550 | 1 | 5 | perdu |
| FR | 101 | Inaction hors accusés de réception | 312 | 3 | 3 | perdu |
| US | 102 | Défense autorisée | 745 | 6 | 0 | gagné |

Le parcours d'immersion FR 101 est une nouvelle exécution à 816/1000, pas un scénario indépendant. Les politiques sont des scripts, pas des humains. La différence de scores atteste une conséquence observable sur cette graine, pas un équilibre global ni une causalité isolée d'un seul ordre (les politiques diffèrent). La défense autorisée ne garantit pas une victoire sur toute graine. Les deux défaites déclenchent le seuil exactement une fois. Le test contrôlé distingue dégâts, 2/6 pertes et 3/6 pertes et appelle de nouveau la règle pour vérifier l'unicité.

### Défaut QA météo hérité
Le test v0.8 exigeait une météo dégradée sur FR 101 alors que cette graine ne programme aucun incident météo. L'assertion s'applique désormais si la météo est programmée ; sinon le journal indique SKIP. Des fixtures séparées vérifient l'état courant, le compte à rebours et l'expiration. Aucun épisode météo naturel n'est validé par ce lot.

## Non testé / hors périmètre
- Tir ASW réel et engagement antinavire réel de bout en bout ; les profils de rendu et seuils contrôlés ne prouvent pas ces tirs.
- Collision sur tous les théâtres et pendant les déplacements dynamiques, déroutement de tous les navires, profondeur/fonds et séparations. La prévalidation de route n'est pas une garantie de déplacement continu.
- Mouvements terrestres, interpolation/LOD GPU, benchmark 60 ips QHD, DPI et UI à 200 %, FR/EN, long run, audio physique, playtests humains.
- Diplomatie complète, coopération, éditeur, sauvegardes/reprise, build Windows/Steam, intégration Godot/HTTP complète de ce lot.
- Pas de décision de remplacer Alpha 2 par C# sans benchmark comparatif valide.
- Les tests headless ne constituent pas une recette visuelle QHD. Aucun P0/P1 observé dans les assertions exécutées, aucune affirmation concernant le jeu complet.

## Reproduction
Depuis le dossier extrait, scripts Node listés dans `bridge` et scripts Godot listés dans `godot/tests`. Les fichiers mechanics-ui.json et mechanics-terrain.json sont générés par test-mechanics-v090.cjs. Les captures existantes restent des fixtures. Pour la matrice convoi :
```sh
node bridge/test-mechanics-v090.cjs
godot --headless --path godot --script res://tests/test_mechanics_ui.gd
node bridge/test-defense-policy.cjs FR 101 defense
node bridge/test-defense-policy.cjs FR 101 baseline
node bridge/test-defense-policy.cjs FR 101 inaction
node bridge/test-defense-policy.cjs US 102 defense
```
Ne pas publier ce lot sans l'autorisation explicite du propriétaire du dépôt.
