# Direction « Veille satellitaire » — critères de sortie

## Lot livré : 0.2.0
Données et ordres de simulation réels (convoi FR/US testé au niveau moteur) ; quatre caméras et affichage réel FR 101 testés via HTTP ; côtes issues du jeu ; polices de l’Alpha 2 ; matériau de mer analytique et F4 perspective intégrés sans validation visuelle. Les marqueurs d'incertitude arbitraires de la scène de présentation sont supprimés de la vue live. Pas de nouveau tir exposé.

## Lot visuel A : scène et matériaux
- Produire des modèles 3D originaux des classes effectivement contrôlées (FREMM-DA, frégates de surveillance, variantes US, convoi) à partir de références autorisées ; PBR, niveaux de détail, silhouettes exactes et crédits.
- Mer à plusieurs échelles : houle, normales, écume et sillages calculés depuis le mouvement réel ; pas de sillage de contact caché.
- Carte : trait de côte fidèle, niveaux de détail, bathymétrie seulement si données et licences disponibles. Pas de décor inventé qui change les contraintes de navigation.
- Éclairage atmosphérique cohérent, tonemapping, antialiasing et ombres à valider sur renderer Forward+ ; conserver un profil de compatibilité. Ne pas importer les maquettes comme fond de jeu.

## Lot visuel B : quatre niveaux
| Vue | Cible | Contrôle d'acceptation |
|---|---|---|
| F1 stratégique | Situation maritime vaste, objectifs, routes, statuts | Aucun marqueur caché ; orientation et lisibilité QHD |
| F2 tactique | Entités sélectionnables, capteurs, trajectoires | Disque plein réel à 360°, distances cohérentes au zoom |
| F3 opérationnel | Navires PBR, états et ordres | Silhouette exacte, sélection stable, ordres valides |
| F4 cinématique | Détails de coque, mer, lumière, sillages | Pas de révélations cachées ; cadrage stable, retour immédiat |

QA QHD 2560×1440, FR/EN, agrandissement 200 %, DPI, densité d'unités et réduction des animations. Captures réelles par niveau, inspection des zones interactives, contrastes et chevauchements. Les maquettes restent une référence visuelle originale, pas une copie de Falling Frontier.

## Lot C : simulation et performance
- Extraire la simulation du DOM, vérifier les états et les ordres à graine fixée, comparer les traces Alpha 2/Godot C# avant de remplacer le moteur.
- Ajouter capteurs, décisions de crises, ASW, combat, sauvegarde et débriefing à l'API selon l'instruction maître. Maintenir vérité/connaissance distinctes ; vérifier 90 % et 50 %.
- Construire une scène commune Three.js/Godot (mêmes objets, mêmes textures, résolution, caméra, distance, durée, graine et scénario de déplacement). Consigner machine, GPU, OS, pilotes, versions, VSync et réglages. 30 s de chauffe, au moins 3 sessions de 120 s par caméra et densité. Enregistrer FPS, trames médiane/P95/P99, taux de trames au-dessus de 16,67 ms, mémoire process/GPU et CPU.
- Cible 60 FPS QHD sur configuration de référence déclarée ; décision de migration documentée avec compromis de stabilité et qualité, pas de promesse selon les tests headless.
- Gate Steam : vérifier tous les éléments annoncés, aucune P0/P1 ouverte dans le périmètre, test hors ligne, sauvegardes et install Windows sur machine réelle. Pas de publication sans autorisation.
