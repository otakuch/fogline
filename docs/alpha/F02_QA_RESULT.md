# F02 — campagne 1 et correction CSS (13 décembre 2026)
Source : run 49132780715, révision a087d759b96742e7a8a5d9c4c44f5008f3c11190, artefact 16683819739.
Ubuntu 24.04, Python 3.12.10, Node 22.16.0, Playwright 1.56.1, Chromium 141.0.7390.37.
Double assemblage identique ; index suivi identique, SHA-256 01696398182f1e9adde2fbbf81965a29de6fdad5cc4ee5b60247db6a26f82211.
Smoke de production FR/EN QHD : 2/2, aucune erreur page/ressource locale, aucune requête externe observée dans ces deux parcours. Pas de preuve hors ligne en jeu complet.

| Script | Réussis/total |
|---|---:|
| naval-alloc | 14/14 |
| uiv50 | 53/53 |
| uiv51 | 53/53 |
| uiv55 | 48/48 |
| uiv59 | 141/141 |
| uiv61 | 84/84 |
| uiv62 | 54/55 |
| uiv63 | 157/157 |
| Total des contrôles rapportés | 604/605 |

## F02-UI-001
P2 (gêne visuelle). À 1440×900, langue FR, panneau 414 px, raccourci de sous-marin « Immersion » : scrollWidth dépasse clientWidth de 2 px ; attendu aucun débordement (tolérance du test 1 px). Graine : celle du scénario de test uiv62, pas relevée par la ligne d'échec. Reproduction : node proto/uiv62.js depuis la racine après build, voir log uiv62.log.
Correction proposée : élargir la grille de raccourcis de 174 à 186 px au breakpoint 1500 px ; garder texte ≥11 px, autres tailles et règles. Test original inchangé. Retest complet déclenché par commit ; résultat à établir.
Le connecteur ne permet pas de transférer le gros blob index.html (erreur transport). La CI teste l'HTML régénéré en mode candidat avec écart index suivi explicitement signalé. Une tâche limitée à ce commit et à cette branche régénère puis commit uniquement index.html après réussite de tous les tests, vérifie la parité stricte avant push ; aucune fusion main ni publication. Le mode strict sans --candidate reste disponible. 
Écarts alpha encore ouverts : profils nationaux c4/hc, profil spécifique directeur c4, capacités nationales, sessions, éditeur, Windows, parcours complets. La matrice des 120 parcours n'a pas été exécutée.
