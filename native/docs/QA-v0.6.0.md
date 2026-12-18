# FOGLINE Native v0.6.0 — Défense
17 décembre 2026. Linux Debian 13, Node 24.24.0, Godot 4.8 standard headless ; GPU physique et SDK .NET indisponibles. Profil GL Compatibility, conception QHD 2560×1440. Aucune mesure FPS/CPU/mémoire ne découle de ces essais.

## Audit et choix
Le précédent agent de QA ne demandait pas l'autorisation défensive « auth » disponible dans les crises d'essaim. Le moteur historique ne procédait alors pas aux interceptions. Le scénario de convoi peut être gagné sans changer ses règles, comme l'établissent les résultats ci-dessous. Les politiques sont des agents de test utilisant uniquement les données publiques pour agir ; les invariants de visibilité sont vérifiés séparément dans le moteur, sans alimenter leurs choix. Le test de référence v0.6 comporte des décisions et une cadence différentes de celui de v0.5 : on ne compare pas directement leurs scores.
- SHA-256 inchangé pour alpha2/index.html : 48fec6c2250ca73a5a178574b996cc069622cfaec23c03bfd8fcf58335a025f0.
- Pont : autorisation explicite dans une crise publique, double confirmation obligatoire, délai réel et disponibilité du moteur préservés. Aucun tir direct ajouté, aucune permission contournée. Stock et rayon défensif selon les données de l'unité propre ; rayon indicatif, pas une garantie d'interception.
- Pistes aériennes : uniquement détectées dans une crise publique, classification estimée selon lab de la simulation (jamais le champ civ ni la vérité), confiance numérique non inventée. FE événements gun/icp filtrés sur unité propre, piste détectée et crise publique, liste bornée ; un événement « intercepted » est un résultat du simulateur, pas une preuve de bonne identification. Aucun point de contact caché.
- Godot : état d'autorisation, nombre de pistes et tri, stock/escorte par unité, anneau défensif, résultat récent d'interception, état individuel des navires du convoi. Retours via dossier de crise, lecture seule sur pistes. F4 conserve vue cinématique sans anneau de défense.
- Aucune branche distante modifiée. Copie versionnée locale du lot v0.5, pas un clone Git réel. Le dépôt GitHub reste intact.

## Matrice de résultats (agent de test, moteur historique)
Chaque ligne vaut pour les deux pays; résultats FR et US identiques pour ces scénarios. Cela ne démontre pas une différenciation nationale de l'équilibrage.

| Politique | Graine | Pays | Arrivés | Perdus | Score / 1000 | Résultat |
|---|---|---|---:|---:|---:|---|
| Défense active |101|FR, US|6|0|816|Victoire|
| Défense active |102|FR, US|6|0|745|Victoire|
| Défense active |103|FR, US|6|0|774|Victoire|
| Défense + tri strict |101|FR, US|6|0|798|Victoire|
| Décisions hors autorisation |101|FR, US|1|5|550|Défaite|
| Inaction (ack seulement) |101|FR, US|3|3|312|Défaite|

12 parcours indépendants : 8 victoires / 4 défaites. Rejeu FR 101 défense : sortie JSON identique octet pour octet au test précédent, sans démonstration de déterminisme général. Événements d'interception et consommation observés : 12/9/11 pour défense 101/102/103, 14 pour tri strict 101, par pays. Ce sont des événements du moteur et non des statistiques de performance graphique. Le seuil 50 % est déclenché exactement une fois dans les parcours qui le franchissent. L'intégrité du manifeste est testée. Les politiques offensive et secours dédiées et d'autres graines restent à tester.

## Godot HTTP de bout en bout
FR 101, accélération QA 120 pas fixes par tick serveur. Double clic de confirmation pour 2 crises aériennes, délai moteur observé, pistes détectées et retour d'interception reçus, fin naturelle à 930,0167 secondes simulées, 6/6 navires arrivés, 0 perdu, score 736/1000, objectifs 5/6. L'original déclare « Victoire cohérente ». Les ordres sont bloqués après la fin. Le score n'est pas identique au test direct (816) : les instants et séquences de traitement des ordres sont différents ; parité exacte non attestée et cause détaillée de l'écart non isolée. Test automatique, non playtest humain. Aucune capture graphique réelle dans ce lot.

## QA courant
| Suite | Contrôles | Preuve |
|---|---:|---|
| 6 parcours défense FR/US × 101–103 |90/90|qa-defense-{pays}-{graine}-v060.log|
| 2 parcours tri strict |30/30|qa-strict-{pays}-101-v060.log|
| 2 parcours sans auth |18/18|qa-baseline-{pays}-101-v060.log|
| 2 parcours inaction |18/18|qa-inaction-{pays}-101-v060.log|
| Rejeu FR101 |15/15|qa-replay-v060.log (comparaison JSON identique supplémentaire)|
| Godot HTTP défense |16/16|qa-defense-ui-v060.log|
| Pont moteur |28/28|qa-engine-v060.log|
| Ordres patrouille/profondeur |7/7|qa-orders-v060.log|
| Garde ASW |4/4|qa-gates-v060.log|
| ASW moteur FR/US |28/28|qa-tactical-v060.log|
| Caméra |46/46|qa-camera-v060.log|
| Visuels/ressources, headless |86/86|qa-visual-v060.log|
| Débriefing |16/16|qa-debrief-v060.log|
| Fixture géométrique benchmark |22/22|qa-benchmark-v060.log|
| Total explicite |424/424||

Les fichiers outcome-*.json contiennent chaque résultat de la matrice. qa-probe-v060.log est l'essai exploratoire antérieur à la garde de confirmation et ne compte pas dans le total. Les assertions invisibles de chaque boucle ne sont pas ajoutées au compteur.

## Limites / critères de sortie
- Interceptions aériennes vérifiées uniquement dans ce périmètre, pas tous les systèmes d'armes. Aucun tir ASW positif ni attaque de surface validé ; pas de trajectoires 3D de projectiles ni d'audio combat dans ce lot. 
- Les politiques n'épuisent pas les stratégies possibles, les résultats ne constituent pas une recette d'équilibrage. Comparaison exacte FR/US non discriminante sur ce scénario. 
- Pas de contrôle visuel GPU/QHD, DPI 200 %, ergonomie humaine, audio, Windows, sauvegardes, coop, éditeur complet ou Steam. Pas de mesure comparative Three.js/Godot sur GPU ni de port C# : le moteur reste hybride. 
- Prochain lot : visualisation 3D des événements publics et améliorations mer/éclairage/HUD, à vérifier sur rendu réel ; puis benchmark comparatif sur machine GPU déclarée. Ne pas publier de branche sans autorisation.
