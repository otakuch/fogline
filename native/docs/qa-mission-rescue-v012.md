# FOGLINE Native v0.12.0 — Opération PHARE
18 décembre 2026. Lot expérimental hybride, non publié. Godot 4.8 standard + moteur historique Alpha 2 JavaScript via Node. Pas de migration C#.
## Mission
Golfe de Guinée, FR/US, graine de référence 101. Composition nationale héritée de hc. Navire de défense avec dégâts initialisés au briefing (coque 75 %, propulsion 40 %, capteurs 70 %, incendie 24 %, voie d'eau 30 %). Aucun impact ennemi inventé. Un MAYDAY maritime est initialisé au départ, avec situation fixée avant l'apparition de la crise et position déclarée par l'appel ; le marqueur n'est pas une identification hostile. L'ordre « assist » emprunte les routes et le résolveur SAR historique ; le secours est validé après présence sur zone pendant 6 secondes. La quantité de naufragés n'est pas modélisée pour ce SAR. Les essaims, interceptions, convoi et crises ultérieures restent ceux de hc.
Objectifs supplémentaires calculés sur l'état moteur : maîtriser les deux avaries, réparer temporairement la propulsion (60 %), résoudre le SAR par intervention navale, escorte effective à proximité du convoi pendant au moins 30 s et six navires arrivés. Interception : objectif supplémentaire facultatif. Score historique Alpha 2 distinct de la réussite des objectifs PHARE, pas de bonus ajouté artificiellement.
## Tests
- FR 101 et US 101 : chacun 5 objectifs PHARE sur 5 (4 essentiels + interception), fin naturelle à T+930,017 s, score Alpha 2 765/1000, 6 arrivés, 0 perdu. Deux navires civils terminent à 60 % de coque. Parcours par agent de test qui n'utilise que le DTO public et les ordres validés ; pas un playtest humain.
- FR 101 inaction : SOS non traité échoue, avaries non traitées détériorent la coque ; aucun faux succès.
- Régression moteur : 28/28 ; avaries : 43/43 ; débriefing historique : 16/16 après ajustements UI ; interface PHARE sur rejeu : 10/10 après correction d’un test de chaîne (apostrophe typographique).
- Voir mission-rescue-results.json pour les événements d'ordre et résultats bruts.
## Reproduction
Depuis le dossier natif, avec Node et Godot 4.8 :
```
node bridge/server.cjs rescue FR 101
godot --path godot
```
Dans deux terminaux. Choisir US en remplaçant FR. Temps de simulation cible 1 seconde par seconde (6 pas fixes par 100 ms pour cette mission, hors pause et ralentissement machine).
- Consulter les crises initiales, traiter le MAYDAY par assistance navale, reconnaître les dossiers, puis agir sur la frégate sélectionnée. L'équipe ne peut traiter qu'une avarie à la fois. Après stabilisation, demander réparation temporaire. Employer les commandes convoi pour l'escorte ; confirmer ou refuser les autorisations de défense selon les indices publics.
- Espace/pause et F1–F4 ; F3 opérationnel ; consulter toutes les actions dans la console gauche défilante.
- Tests : node bridge/test-rescue-v012.cjs ; node bridge/test-rescue-inaction-v012.cjs.
## Rejeu
Source : snapshots réels du moteur FR 101, échantillonnés à 5 Hz. Capture QHD via Godot 4.8 en F3, caméras cadrées pour les séquences ; coupes entre chapitres, pas de changement de vitesse à l'intérieur. Audio post-mixé à partir des événements publics et des WAV originaux ; pas une capture du mixage 3D en direct. Trajets des effets défensifs illustratifs, pas une mesure balistique. Le MP4 final dure 26,0 s, H.264 QHD 2560×1440, 30 i/s par répétition des images source 5 Hz, AAC. Le rejeu n'est pas une preuve de performance en direct.
## Limites
Pas de sauvegarde mission, sélection par menu, C#, test GPU cible/Windows, benchmark, test humain, Steam, FR/EN complet ou validation accessibilité à 200 %. Seule la graine 101 fait l'objet de parcours complets pour PHARE. Les résultats d'Alpha 2 historiques ne remplacent pas le QA du build courant. Le SAR ne modélise pas les personnes individuellement ; les avaries initiales ne résultent pas d'une collision ou d'un tir. Visualisation encore schématique et qualité Falling Frontier non atteinte. Pas de publication GitHub.
