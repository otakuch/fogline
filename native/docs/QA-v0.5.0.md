# FOGLINE Native v0.5.0 — journal QA
17 décembre 2026. Linux Debian 13, Node 24.24.0, Godot 4.8 standard (headless). Pas de GPU /dev/dri, pas de SDK .NET. Les mesures de performance QHD ne sont pas disponibles ; ne pas assimiler les étapes accélérées aux FPS.

## Changements
- Copie indépendante v0.4 ; Alpha 2 HTML identique SHA-256 48fec6c2250ca73a5a178574b996cc069622cfaec23c03bfd8fcf58335a025f0. Moteur JavaScript autoritaire dans Node, rendu Godot GDScript ; pas une migration C#.
- Ordres allowlist via FE.commands/FE.order : patrouille, déplacement, bouée, retour hélico, profondeur. Vérification unité sélectionnée, modal crise, point, mer et disponibilité. Aucun ordre arbitraire de crise via menu unité.
- Données sonar et stocks existants ; région discrète issue de dtSnap, coloration relative au pic de la région affichée (pas une échelle absolue). Aucune vérité sous-marine cachée transmise. Pas de piste avant détection publique. Valeurs de localisation distinctes de l'affiliation et de la revue moteur ; seuil inclusif 90 %. Les commandes kill/torpu sont refusées par le pont sous 90 % ou sans hostilité confirmée, restent soumises aux conditions originales et à une confirmation explicite. Aucun tir positif testé.
- Libellés d'objectifs issus de objLabel (variables de texte et objectifs essentiels), sans changer le score.
- QHD de référence inchangé, F1–F4 ; rendu de cellules testé sans GPU, pas de comparaison visuelle effective avec les maquettes.

## Résultats courants
| Suite | Contrôles réussis/total | Preuve |
|---|---:|---|
| Pont moteur |28/28|qa-engine-v050.log|
| ASW FR/US graine 101 + seuil (fixture)|28/28|qa-tactical-v050.log|
| Patrouille/profondeur FR graine 102|7/7|qa-orders-v050.log|
| Garde engagement (fixture contrôlée)|4/4|qa-gates-v050.log|
| Godot HTTP ASW FR graine 101|16/16|qa-tactical-ui-v050.log|
| Caméra|46/46|qa-camera-v050.log|
| Ressources visuelles|86/86|qa-visual-v050.log|
| Débriefing|16/16|qa-debrief-v050.log|
| Convoi FR/US 101|54/54|qa-mission-v050.log|
| Convoi FR/US 102|16/16|qa-seeds-v050.log|
| Géométrie fixture benchmark|22/22|qa-benchmark-v050.log|
|Total|323/323||

Les deux parcours ASW ont atteint la fin naturelle à 570,0167 secondes simulées ; 34 201 pas chacun, stock actif consommé, huit observations de snapshots contenant une piste ASW chacun (ce ne sont pas huit pistes distinctes). Test automatisé, pas playtest humain, pas mesure de succès tactique. Premier essai de fixture a échoué car S.over était vrai (l'original lève le brouillard au débriefing) ; corrigé en initialisant une session active avant le test. Trace conservée qa-tactical-initial-v050.log. 
Les tests de convoi sont des contrôles de fonctionnement, pas de victoire : 101 FR/US = 2/6 arrivés, 4 perdus, 102 FR/US = 4/6 arrivés, 2 perdus ; tous score 550, défaite lucide. FR101 : objectif arrivée du convoi et vague d'essaim ratés, 4/6 objectifs réussis. L'équilibrage et la politique d'escorte restent ouverts.

## Limites / prochaine sortie
- Périmètre limité : pas de preuve de victoire ni de scénario ASW équilibré ; poursuivre avec des politiques de jeu et graines supplémentaires. 
- Les contrôles de règles ne valident pas la totalité de la physique, les attaques réelles en jeu, la répétition des indices, la décroissance de confiance, les collisions ou toutes les variantes de profondeur/retour hélico. Le pont n'est pas une refonte du moteur.
- Aucun test de rendu GPU, FPS, temps de trame, CPU/mémoire comparatifs, 200 % DPI, audio, Windows, sauvegarde persistante, coopération, ou Steam. Pas de .NET installé, pas de branche Git réelle dans cette extraction ; aucun push ni changement du dépôt distant.
- Prochaine priorité : suivi des ordres et des missions, vraie recette graphique QHD, benchmark contrôlé sur machine GPU, éventuelle migration C# après comparaison.
