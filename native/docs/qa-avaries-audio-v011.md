# FOGLINE Native v0.11.0 — Contrôle des avaries et immersion sonore
18 décembre 2026. Lot expérimental local. Alpha 2 HTML original inchangé (cmp avec Native Live). Les extensions sont exécutées par le moteur hybride Native JS/Node et rendues dans Godot 4.8 standard, Debian 13. Pas de C#, pas de publication GitHub, pas de validation Steam.

## Implémenté
- Un impact réel sur un navire de surface ami survivant peut créer une voie d’eau ou un incendie abstrait. Les incidents évoluent au pas de simulation : accumulation, perte de coque, neutralisation par équipe. La perte finale appelle la résolution de destruction d’origine une fois. Aucun effet ne dépend du zoom.
- Une équipe par navire. Ordres de maîtrise du feu, de la voie d’eau, de rappel et de réparation par sous-système. Aucun travail simultané. Mise en pause = évolution figée. Les réparations sont refusées si un incident demeure. Deux kits initiaux par navire, dépensés au début d'une réparation ; pas de remboursement à l'annulation, ni stock illimité.
- Une réparation partielle restaure un sous-système sans remonter la coque, dans la limite de 60 % ; l'état réparé persiste jusqu'à un autre dégât (il ne s'agit pas d'une réparation avec expiration). Paramètres abstraits de gameplay, sans prétention au réalisme physique ou à la procédure navale réelle.
- Fumée persistante sur les unités connues en feu, 30 volumes au maximum (six navires, cinq volumes). F3/F4 ; masquée en F1/F2 et réduction d'animations. Position de l'unité, pas de compartiment 3D précis ni simulation de fluide. La fiche unité montre les deux incidents et l'état de l'équipe, les kits.
- Sonar actif : nouvel ordre de ping sur unité équipée disponible, réemploi de la véritable fonction Alpha 2 aswPing, disponibilité et recharge vérifiées. Le dommage capteurs réduit la portée utilisée. Pas d'ajout de contact fictif ; le signal audio transmet exclusivement l'émission propre, pas le champ echo du moteur (qui contient une information non publique). L'ambiance sous-marine est procédurale et dépend de la sélection d'un sous-marin propre et d'une caméra rapprochée, pas de la position de l'adversaire.
- Audio spatial : six voix AudioStreamPlayer3D au maximum, position publique de l'événement, gain dépendant de la distance et du niveau caméra. AudioStreamPlayer non spatial pour la radio, priorité aux urgences, une annonce par snapshot (les autres peuvent être omises), texte français. Sept messages parlés de synthèse anglais provisoires (Flite voix slt, ffmpeg avec filtrage radio). Niveau radio séparé du volume combat, mer et alertes ; pause/reconnexion/déduplication. Pas de divulgation sonore d'un contact caché.
- Générateur reproductible asset_source/generate_support_audio.py avec NumPy et ffmpeg/libflite pour la génération uniquement, pas de dépendance à l'exécution. Licence et notices du paquet Flite copiées dans godot/assets/audio/FLITE-LICENSE.txt. Les sons ping et ambiance sont synthétiques originaux, pas des enregistrements. Extrait d'écoute distinct : feu, inondation, équipe, maîtrise, réparation, ping, ambiance, 16,82 s. Ce n'est pas une capture du jeu réel.

## Résultats
Les tests de contrôle d'avaries utilisent une fixture qui appelle la vraie fonction hitUnit, puis les ordres et le pas de simulation normal. Ils vérifient le déclenchement, l’évolution, la pause, les ressources et la destruction d’origine, les pings et le secret des échos. Les tests UI/audio exécutent réellement Godot headless. Une fixture d'avarie est présentée non pausée pour tester le dispatch audio, ce n'est pas une mission vécue. Les deux parcours naturels convoi de défense FR 101 et US 102 : 816 et 745 /1000, six arrivés, zéro navire du convoi perdu pour chacun. Aucun chiffre hérité utilisé comme résultat courant.

Le test GDScript initial a échoué sur une déclaration invalide ; corrigé puis retesté. Des avertissements de ressources audio à la sortie du harnais ont été observés ; le test a été renforcé en réinitialisant les lecteurs et laissant du temps au mixeur avant extinction. Journaux intermédiaires préservés, pas comptés comme suites finales. Voir les logs finaux pour tout avertissement restant.

## Non testé / hors périmètre
- Mission naturelle avec dommages causés par l'adversaire suivis de sauvetage/réparations, incendie localisé géométriquement, navires adverses/civils et aéronefs, transfert d’équipe entre navires, gestion réelle de l'équipage.
- Propagation physique de l'eau, de la chaleur ou du son, réflexion/réverbération acoustique, échos sous-marins réalistes, voix FR, dialogue radio dynamique, transmissions tactiques, contrôle du matériel de communication ; pas de simulation de réseau radio ajoutée.
- Recette visuelle QHD, mesure FPS/GPU, écoute humaine, casque/stéréo physique, mixage en combats denses, sauvegarde/reprise, Windows/Steam, coopération et éditeur. Les assertions ne prouvent pas la qualité graphique ou sonore finale.

## Reproduction
Depuis le dossier extrait : node bridge/test-avaries-v011.cjs (génère DTO), godot --headless --path godot --editor --import --quit, godot --headless --path godot --script res://tests/test_avaries_audio.gd.

## Bilan chiffré final

| Suite | Assertions |
|---|---:|
| avaries | 43/43 |
| camera | 46/46 |
| defense-fr | 15/15 |
| defense-us | 15/15 |
| feedback | 18/18 |
| gates | 4/4 |
| godot-avaries | 20/20 |
| godot-legacy-damage | 15/15 |
| legacy-damage | 30/30 |
| mechanics-ui | 8/8 |
| mechanics | 49/49 |
| tactical | 28/28 |
| vfx | 11/11 |

Total assertions comptabilisées : 302/302.
