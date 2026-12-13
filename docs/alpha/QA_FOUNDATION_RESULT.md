# Résultat de QA — fondation A1
Date : 2026-12-13. Commit des scripts : 82a48b1cb7263fc39f7fce04a39a1e2bac172b21.
Statut : outillage partiellement vérifié ; alpha non validée.

## Exécuté
Les deux scripts ont été recopiés dans un environnement Linux isolé et leurs empreintes Git comparées aux blobs relus sur GitHub :
- preflight.py : 1982867d7747d9cba9f9351ef2d98e73ba599142
- test_preflight.py : 87c189ee7b1f2d044740731e261cf194ed3aa833
Les deux empreintes concordent. Commande depuis tools/alpha : python -m unittest -v test_preflight.
Résultat : 2 tests réussis, 0 échec, 0,004 s mesurées pour cet essai. Cas : unicité et nombre de configurations ; identification des trois profils manquants dans un jeu de données de test. Ce sont des tests d'outillage sur fixtures, pas des tests du moteur.

## Audit statique réel (lecture GitHub, baseline 668fa1b)
77 enregistrements de scénario ; c4/asw/hc présents ; profils nationaux c4 et hc absents ; profil spécifique du directeur c4 absent. Le directeur dispose d'un repli régional. world.js indique que les valeurs de jeu ne changent pas selon le pays. Sauvegarde unique seuil.save. Ces éléments ne constituent pas une exécution de preflight.py sur le dépôt complet.

## Non testé
Clone local impossible (DNS github.com non résolu) ; pas d'assemblage ni d'exécution de Playwright, pas de tests dynamiques, d'installation Windows, de mesure QHD, de playtest ou de réseau coopératif. Aucun build n'a été livré. La branche main est restée à 668fa1b lors du contrôle.
Prochaine priorité : F02 (build propre et exécution des tests existants), puis F03 (premier parcours solo complet). Pas de diffusion.
