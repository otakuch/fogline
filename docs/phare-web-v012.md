# Opération PHARE — adaptation web v0.12.0

Entrée depuis l'accueil de la version web : Opération PHARE → France ou États-Unis. La graine de référence est 101. La mission réutilise la simulation du convoi humanitaire et les règles d'avaries du module Native, injectées lors de l'assemblage. Les ordres d'avaries apparaissent dans le panneau gauche ; choisir un navire de surface ami pour afficher ses avaries. Le MAYDAY passe par le résolveur SAR historique. Les objectifs supplémentaires sont distincts du score Alpha 2. La sauvegarde et le classement de cette mission sont volontairement isolés/désactivés pour ne pas modifier la progression des missions existantes.

## Reproduction
Depuis le dépôt, exécuter `cd proto && python build.py` (Python 3 + Node.js nécessaires à l'assemblage, aucun Node à l'exécution web). Le fichier racine index.html est autonome, avec les ressources existantes du dépôt. Puis `node proto/test-phare-web.cjs` depuis la racine.

## QA
Test automatisé du script assemblé dans Node avec DOM simulé : parcours FR et US, graine 101, 5/5 objectifs PHARE, score Alpha 2 765/1000, 6 arrivés, 0 perdu ; fin naturelle T+930,017 s. Inaction : échec du secours, objectifs essentiels non validés. Entrée accueil, panneau FR/EN, indisponibilité de réparation avant maîtrise, sauvegarde désactivée, isolation du mode historique. Résultat 18/18 assertions.
Le rendu, les interactions humaines, l'accessibilité et le FPS QHD n'ont pas été mesurés dans un navigateur réel sur ce lot (Chromium local indisponible). Le moteur graphique reste celui de la version web Alpha 2 ; les VFX volumétriques et la spatialisation Godot ne sont pas exportés. Aucun build Steam ou Windows n'est livré par cette mise à jour web.
