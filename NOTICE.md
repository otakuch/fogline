# Third-party notices

| Component | Use | Licence | Text |
|---|---|---|---|
| [MapLibre GL JS](https://maplibre.org/) 4.7.1 | Vector map | BSD-3-Clause | `proto/vendor/maplibre.LICENSE` |
| [three.js](https://threejs.org/) r159 | Home globe, relief, 3D view. `proto/build.py` removes the library's startup deprecation warning when it assembles the page; `proto/vendor/three.min.js` is unmodified | MIT | `proto/vendor/three.LICENSE` |
| [milsymbol](https://github.com/spatialillusions/milsymbol) 3.0.5 | APP-6 symbols | MIT | `proto/milsymbol.LICENSE` |
| [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](https://github.com/topojson/world-atlas) | Coastlines and borders | Public domain, ISC for world-atlas | |
| OpenStreetMap contributors, through [geo-maps](https://github.com/simonepri/geo-maps) earth-lands-100m 0.6.0 | Detailed coastlines (`proto/th/hicoast.json`) | ODbL 1.0, © OpenStreetMap contributors | |
| [Inter](https://github.com/google/fonts/tree/main/ofl/inter) and [IBM Plex Mono](https://github.com/google/fonts/tree/main/ofl/ibmplexmono), files from the pack FOGLINE Desktop Hi-Res V3 | Interface and data fonts, served beside the page (`assets/fonts/`, unmodified) since version 59 | SIL OFL 1.1 (`assets/fonts/Inter-OFL.txt`, `assets/fonts/IBMPlexMono-OFL.txt`; Reserved Font Name “Plex”) | |
| Saira Semi Condensed, through Google Fonts | Fonts up to version 58 (no longer loaded since version 59) | SIL OFL 1.1 | |

Mission illustrations (`assets/missions/`): eight fictional atmosphere scenes supplied by Naully Nicolas for the project (pack FOGLINE_MISSIONS_VISUELS_V1). They are not intelligence or evidence. Their licence is not stated here.

No third-party name or logo implies any endorsement. APP-6 symbols have not been validated against the official text of the standard.

## Relief

Altitudes et profondeurs : ETOPO à 10 minutes d'arc, NOAA National Centers for Environmental Information, domaine public. Fichier `ETOPO_10min_Ice.vtp` du dépôt `pyvista/vtk-data`. Grilles par théâtre dans `proto/th/relief_*.png`, générées par `tools/relief/relief.py`.

## Version 50 : sources des données acoustiques

- Ultra Maritime, fiche AN/SSQ-62G DICASS (https://umaritime.com/wp-content/uploads/2026/03/AN-SSQ-62G.pdf), consultée le 24 novembre 2026 : profondeurs de réglage et budget d'émission. La fiche ne publie aucun rayon de détection : les portées du jeu sont des valeurs de simulation.
- NOAA, « What is a thermocline? » et « How far does sound travel in the ocean? » (oceanservice.noaa.gov) : la couche varie selon le lieu et la saison, et peut être absente. Les couches du jeu sont des valeurs de jeu par théâtre.
- Pictogramme « Convoi humanitaire » : `assets/symbols/humanitarian-convoy.svg`, fourni par Naully Nicolas avec le pack de l'extension.

## Illustrations des crises (version 51)

`assets/crises/` : 14 illustrations d'ambiance fournies par Naully Nicolas dans le pack « FOGLINE ASW, mobilité, crises V2.1 » (images générées, fictives, d'après le manifeste du pack). Droits confirmés par Naully Nicolas le 24 novembre 2026 : il déclare les détenir. Elles n'affirment rien sur l'état du jeu.

## Sons (version 56)

`assets/audio/` : pack « FOGLINE Audio complet V1 » fourni par Naully Nicolas le 26 novembre 2026. 170 fichiers WAV conservés à l'identique (empreintes dans `catalogue-audio-complet.json`) : 4 fonds en boucle, 16 effets et 50 signatures d'interface, donnés par le pack comme une synthèse procédurale originale (recettes dans `assets/audio/production/`), et 100 répliques en anglais produites par synthèse vocale, sans prise de voix humaine (trois modèles de voix génériques, d'après le pack). Aucun échantillon tiers n'est déclaré ; la vidéo citée comme référence par le pack n'a fourni aucun son. Les démonstrations MP3 du pack ne sont pas dans le dépôt.

`assets/audio/web/` : dérivés MP3 de ces fichiers, produits par `tools/audio/optimise.py` avec ffmpeg et servis par le jeu. `tools/audio/unit-response-resolver.mjs` et son test viennent du pack ; `proto/fogline-engine.js` (module Fogline-engine) en porte la logique dans la page.

Les droits de ce pack n'ont pas été vérifiés ici : ils sont à confirmer par Naully Nicolas avant toute diffusion commerciale. Les sons d'origine du jeu (`proto/son-pack.json`, `docs/third-party/SOUND-CREDITS.md`) restent en repli.

### Effets d'armes enregistrés (version 58)

`assets/audio/audio/armes/` : 20 effets (SM-2 depuis un lanceur vertical Mk 41, Patriot, canon Mk 45 de 127 mm, canon Mk 38 de 25 mm, Phalanx CIWS ; versions proche et éloignée, en WAV, OGG et MP3), pack « FOGLINE Audio complet V2 » fourni par Naully Nicolas le 30 novembre 2026. Les extraits viennent de cinq vidéos signalées domaine public sur DVIDS (gouvernement des États-Unis), recadrées et filtrées par le pack (détail dans `assets/audio/catalogue-armes-reelles.json` et `assets/audio/CREDITS_ET_DROITS.txt`). Le jeu sert les OGG et MP3 copiés dans `assets/audio/web/armes/`, sans réencodage.

- *USS Dewey Fires Missile*, U.S. Navy, Benjamin A. Lewis, Commander, Destroyer Squadron 15, 24 mars 2022, VIRIN 220324-N-TR141-1002, https://www.dvidshub.net/video/836213/uss-dewey-fires-missile
- *Patriot Live Fire B-roll*, U.S. Army, Christian Morton, 32nd Army Air and Missile Defense Command, 4 novembre 2023, VIRIN 231104-A-TA715-5282, https://www.dvidshub.net/video/902897/patriot-live-fire-b-roll
- *USS Dewey Fires 5-Inch Gun During Live-Fire Exercise in the Philippine Sea*, U.S. Navy, Gregory Johnson, Commander, Destroyer Squadron 15, 21 août 2024, VIRIN 240821-N-UA460-1001, https://www.dvidshub.net/video/937504/uss-dewey-fires-5-inch-gun-during-live-fire-exercise-philippine-sea
- *Fitz Fires 25mm*, U.S. Navy, Patrick Dionne, Defense Media Activity – Navy Production, 17 mars 2015, VIRIN 150317-N-XM324-001, https://www.dvidshub.net/video/395322/fitz-fires-25mm
- *Phalanx Close-In Weapons System (CIWS)*, U.S. Navy, Jesse Monford, Defense Media Activity – Navy Production, 4 mai 2016, VIRIN 160504-N-GZ228-002, https://www.dvidshub.net/video/462336/phalanx-close-weapons-system-ciws

The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement. (https://www.dvidshub.net/about/copyright)

Le statut de domaine public est celui affiché par DVIDS d'après le pack ; il n'a pas été revérifié page par page ici. La même liste et cette mention sont affichées dans le menu de partie (« Crédits des sons d'armes »).

## Silhouettes issues de sources Web (version 61)

`assets/silhouettes/` : 13 SVG du pack « FOGLINE Sélection silhouettes Web V1 » fourni par Naully Nicolas le 1er décembre 2026, avec `CREDITS_ET_LICENCES.txt` et `sources-silhouettes-web.json` (auteur, source, licence, modifications pour chaque fichier). Les fichiers sont servis à côté de la page, sans appel aux sites d'origine. Les licences indiquées sont celles du pack ; elles n'ont pas été revérifiées page par page ici.

Deux fichiers sont affichés dans le jeu, sur la fiche de l'unité, avec leur crédit :

- `us-p8a-profile.svg` : P-8A, auteur trygstad (Openclipart), CC0 1.0, https://openclipart.org/detail/325468/p-8a
- `us-nimitz-top.svg` : contour du pont d'un porte-avions de classe Nimitz, d'après *Aircraft carrier comparison.svg*, auteur Albion (Wikimedia Commons), CC0 1.0, https://commons.wikimedia.org/wiki/File:Aircraft_carrier_comparison.svg

Les onze autres sont rangés sans être affichés, faute de classe correspondante dans le jeu. Parmi eux, les adaptations sous CC BY-SA (Charles de Gaulle de profil, Mistral, Le Triomphant, SH-60B) restent sous leur licence d'origine : CC BY-SA 3.0, CC BY-SA 2.0 FR et CC BY-SA 4.0 ; elles ne sont pas couvertes par la licence MIT du code.

## Icônes de commande (version 62)

`assets/icons-ui/` : 19 icônes de [Lucide](https://lucide.dev) 1.17.0 (paquet npm `lucide-static`), licence ISC, avec des notices MIT pour les icônes dérivées de Feather (texte complet dans `assets/icons-ui/LICENSE-LUCIDE.txt`). Les tracés ne sont pas modifiés ; `build.py` les intègre à la page en SVG monochrome (`currentColor`). Empreintes SHA-256 dans `assets/icons-ui/manifest-icones-ui.json`. Les silhouettes du panneau de commandement sont celles de la version 61 (section précédente), affichées en SVG intégré recoloré, sans autre modification.

## Catalogue « scénarios dynamiques » (version 61)

`data/scenarios/` : catalogue de conception et contrats de profondeur fournis par Naully Nicolas le 1er décembre 2026. `docs/v61/FOGLINE_ANALYSE_FALLING_FRONTIER_ET_GAMEPLAY_V2.txt` analyse une vidéo du jeu *Falling Frontier* ; aucun contenu de ce jeu n'est repris et il n'a pas été joué.
