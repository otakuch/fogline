# FOGLINE Native v0.10.0 — Avaries et sound design
18 décembre 2026. Lot expérimental local. Alpha 2 HTML original inchangé ; les modifications simulation sont appliquées par le harnais Native au chargement du JS, avec des ancrages vérifiés (échec explicite si le code source change). Godot 4.8 standard, Node 24, Linux Debian 13. Aucune publication GitHub, aucun build Steam.

## Implémentation
- Un événement réel de hitUnit sur un navire de surface ami dégrade la coque et un compartiment abstrait. Les compartiments disponibles alternent de façon déterministe : propulsion, capteurs, défense (si équipée). Le dommage de compartiment vaut deux fois la perte de coque, dans la borne 0–100. Paramètres de jeu provisoires, pas des données navales réelles.
- La propulsion modifie le facteur de déplacement réel, avec mobilité dégradée minimale de 25 % ; radar et sonar passif utilisent le facteur condition / 100. Le sonar actif, les communications, les réparations et les armes offensives ne sont pas modifiés.
- La défense automatique est indisponible quand son compartiment atteint zéro ; les stocks ne sont ni détruits ni consommés artificiellement. Les deux résolveurs automatiques stepSwarm et stepCombat et les portées affichées sont raccordés. La dégradation intermédiaire de défense n'affecte pas la probabilité avant la panne. La coque et la destruction d'origine sont conservées.
- La fiche unité montre coque, propulsion, capteurs et défense ; un marqueur d'avarie F3 éphémère indique la position publique du navire, pas le point d'impact. Aucun attaquant caché ni vérité ennemie n'est ajouté. Aucune localisation physique de compartiment sur le modèle 3D.
- CombatFeedback consomme uniquement les événements publics existants du pont (lancement, résolution, avarie), avec voix bornées (six), niveau COMBAT distinct de MER/ALERTES, limite d'ancienneté 1,25 s simulée, déduplication, remise à zéro, arrêt en pause, reconnexion silencieuse. Les marqueurs respectent la réduction de mouvement. Pas de nouvelle simulation dans les SFX.
- Huit WAV mono PCM 16 bits 24 kHz originaux procéduraux (source reproductible asset_source/generate_combat_audio.py, NumPy nécessaire uniquement pour regénérer). Canon, missile antinavire, mer-air, torpille, interception, impact, avarie, tentative échouée. Pas d'enregistrements d'armes réelles, de références audio propriétaires, ni de musique. Échantillon d'écoute séparé 12,6 s : ces huit sons dans cet ordre, espacés de 0,5 s.
- Les sons existants d'ambiance et d'alertes restent indépendants. Pas de localisation sonore 3D, radio, sonar actif ou acoustique dynamique dans ce lot. La qualité subjective et le mix à l'oreille n'ont pas fait l'objet d'un playtest humain.

## QA (journaux actuels)
Les tests d'avarie appellent la véritable fonction hitUnit dans une fixture contrôlée. Ils ne constituent pas une mission naturelle où un navire a subi ces avaries. Le test du résolveur automatique crée également une piste contrôlée et compare stock intact/hors service. Aucun ordre public permettant de fabriquer un dégât n'a été ajouté.

Le premier test Godot a échoué pour un événement de 0,7 s ; le délai de fraîcheur de 0,65 s a été porté à 1,25 s. Retest réussi. Le journal initial est préservé à titre de traçabilité, sans le compter dans le total final. Le nettoyage des voix du test a également été corrigé.

Résultats détaillés dans docs/qa-damage-audio/*.log. Deux parcours naturels convoi de défense FR 101 et US 102 : 816 et 745 /1000, six arrivés, zéro navire du convoi perdu pour chacun. Ils n'établissent ni le réalisme des avaries ni l'équilibre global.

## Limites / prochaine recette
Aucun essai naturel de dégâts sous tir hostile n'est validé. Pas de géométrie des dégâts, incendie, inondation, communication dégradée, réparation, dégâts adverses localisés, ni sauvegarde/reprise du nouvel état certifiée. Les tests de mouvement vérifient le facteur moteur, pas toutes les trajectoires. Pas de recette visuelle QHD ou GPU, d'écoute humaine ni de mesure des performances. L'architecture reste hybride Godot/JS, sans C# ni validation Steam. Les résultats des autres lots sont historiques.

## Reproduction
Depuis le projet extrait :
    node bridge/test-damage-v010.cjs
    godot --headless --path godot --editor --import --quit
    godot --headless --path godot --script res://tests/test_damage_audio.gd
    node bridge/test-mechanics-v090.cjs
    node bridge/test-defense-policy.cjs FR 101 defense
    node bridge/test-defense-policy.cjs US 102 defense
Le script Node produit les deux DTO d'avarie utilisées dans les tests UI. Les autres fichiers de test sont inclus. Aucune publication sans accord.

## Bilan chiffré final

| Suite | Assertions |
|---|---:|
| damage | 30/30 |
| defense-fr | 15/15 |
| defense-us | 15/15 |
| feedback | 18/18 |
| gates | 4/4 |
| godot-damage-audio | 15/15 |
| mechanics-ui | 8/8 |
| mechanics | 49/49 |
| tactical | 28/28 |
| vfx | 11/11 |

Total assertions comptabilisées : 193/193.
