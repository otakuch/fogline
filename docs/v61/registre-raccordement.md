# FOGLINE version 61 : registre de raccordement du catalogue « scénarios dynamiques »

Généré par `tools/scenarios/build_director.py` à partir de `data/scenarios/`. Le catalogue est une spécification ; ce registre dit ce qui est réellement branché.

Catalogue 2.0.0 révision 2 : 6 régions, 10 profils de mission, 26 crises, 28 capacités.

## Crises

| Crise du catalogue | Famille | Crise du jeu | Remarque |
|---|---|---|---|
| `surface_warning_incident` | surface | `raid`, `mirror` |  |
| `ground_access_blocked` | ground | **non raccordée** | aucun accès terrestre modélisé |
| `port_blackout` | cyber | `cyber` |  |
| `manifest_corruption` | cyber | `cyber` | même crise que port_blackout : le jeu n’a qu’une crise cyber (hypothèses crime, État, fausse alerte) |
| `cable_fault` | infrastructure | `sabotage` |  |
| `cable_survey` | cable | `seabed` |  |
| `subsurface_contact` | asw | `sub` |  |
| `layer_contact_loss` | asw | **non raccordée** | état de piste de l’estimation ASM (perdue, retrouvée), pas une crise : événements trkLost et aswDeg |
| `biological_echo` | asw | `sub` | hypothèse « biologique » de la crise sous-marine |
| `convoy_drone_alert` | air | `swarm` |  |
| `fast_craft_approach` | surface | `ghost` | embarcation sans transpondeur |
| `tanker_distress` | rescue | `sar` |  |
| `boarding_report` | surface | `seize` |  |
| `evacuation_surge` | humanitarian | `evac` |  |
| `berth_fire` | rescue | **non raccordée** | aucun quai ni service de quai modélisé |
| `navigation_conflict` | traffic | **non raccordée** | aucune règle de priorité entre navires civils |
| `mine_suspect` | mine | `mine` |  |
| `sensor_jamming` | ew | `jam` |  |
| `communications_outage` | cyber | **non raccordée** | hypothèse comm.c2 et coupure du réseau de commandement (version 39), pas une crise à dossier |
| `storm_front` | weather | **non raccordée** | aléa météo existant (friction, exercice rapide), pas une crise à dossier |
| `drifting_debris` | traffic | **non raccordée** | aucun objet dérivant modélisé |
| `ship_machinery_failure` | engineering | **non raccordée** | avarie de machine du convoi humanitaire seulement (imprévu de hcStep) |
| `logistics_delay` | logistics | `hcport` | seulement dans la mission du convoi humanitaire (accès au port refusé) |
| `rumor_wave` | information | `desinfo` |  |
| `medical_emergency` | humanitarian | **non raccordée** | aucune capacité de soin modélisée |
| `convoy_half_losses` | humanitarian | `hcloss` | conséquence obligatoire, déjà dans le moteur (version 50) |

17 crises raccordées sur 26, 9 non raccordées.

Crises du jeu sans équivalent dans le catalogue (affinité régionale neutre) : `incursion`, `site`, `salvo`, `alarm`, `expose`.

## Couples mission–région

| Profil | Région | Mission du jeu | Cause si indisponible |
|---|---|---|---|
| `port_recovery` | `europe_ports` | `c1` |  |
| `cable_watch` | `north_atlantic` | `f2` |  |
| `cable_watch` | `europe_ports` | **indisponible** | la mission f2 n’existe que sur le théâtre natl : aucune scène validée ailleurs |
| `cable_watch` | `malacca_singapore` | **indisponible** | la mission f2 n’existe que sur le théâtre natl : aucune scène validée ailleurs |
| `deep_hunt` | `north_atlantic` | `asw` |  |
| `warning_shot` | `north_atlantic` | `l12` |  |
| `tanker_held` | `gulf_guinea` | `g3` |  |
| `commercial_corridor` | `aden_red_sea` | `a4` |  |
| `evacuation_watch` | `eastern_mediterranean` | `e6` |  |
| `beneath_strait` | `malacca_singapore` | `m6` |  |
| `humanitarian_convoy` | `gulf_guinea` | `hc` |  |
| `humanitarian_convoy` | `aden_red_sea` | **indisponible** | la mission hc n’existe que sur le théâtre gn : aucune scène validée ailleurs |
| `humanitarian_convoy` | `eastern_mediterranean` | **indisponible** | la mission hc n’existe que sur le théâtre gn : aucune scène validée ailleurs |
| `amphibious_support` | `eastern_mediterranean` | **indisponible** | aucune mission du jeu ne correspond : pas d’unité amphibie jouable, pas d’accès terrestre ni de quai modélisés |

## Capacités

| Capacité du catalogue | Moyen du jeu |
|---|---|
| `air_interception` | réserve de défense (u.def) au radar actif |
| `air_surveillance` | radar actif, E-2D |
| `asw_tracking` | bouées, sonar de coque, sonar trempé, sous-marin (seekUnits) |
| `cable_repair` | câblier (repair) |
| `communications_recovery` | **non résolue** : aucun moyen du jeu |
| `cyber_recovery` | équipe cyber (S.cap.team), isolement toujours possible |
| `escort` | unité navale (ordre « Escorter ») |
| `ew_assessment` | liaisons de repli, localisation de l’émetteur (crise jam) |
| `fire_response` | **non résolue** : aucun moyen du jeu |
| `humanitarian_transport` | capacité lift de la flotte, moyens civils (crise evac) |
| `independent_observation` | avion, drone, hélicoptère (preuve à vue) |
| `information_verification` | seconde source, cellule d’analyse |
| `infrastructure_repair` | câblier (repair) |
| `interception` | unité navale à portée de visite |
| `local_coordination` | **non résolue** : aucun moyen du jeu |
| `logistics_coordination` | **non résolue** : aucun moyen du jeu |
| `logistics_transport` | **non résolue** : aucun moyen du jeu |
| `medical_care` | **non résolue** : aucun moyen du jeu |
| `medical_transport` | **non résolue** : aucun moyen du jeu |
| `mine_inspection` | capacité mcm de la flotte (version 47) |
| `route_planning` | **non résolue** : aucun moyen du jeu |
| `route_protection` | unité navale en escorte |
| `search_rescue` | unité navale ou sauvetage civil (crise sar) |
| `surface_surveillance` | unité navale ou avion de patrouille (optionState.sea ou watch) |
| `towing` | **non résolue** : aucun moyen du jeu |
| `traffic_coordination` | **non résolue** : aucun moyen du jeu |
| `weather_assessment` | **non résolue** : aucun moyen du jeu |
| `wide_search` | avion de patrouille |

17 capacités résolues sur 28.

## Mécaniques de profondeur (révision 2)

Non branchées dans cette version : 8 systèmes, graphes de services, ressources physiques et arcs régionaux de `mecaniques_profondeur_v2.json`. Le fichier est rangé dans `data/scenarios/` sans effet sur le jeu.
