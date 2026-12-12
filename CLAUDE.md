# FOGLINE : instructions du projet

Ce fichier décrit le projet, ses règles et sa méthode de travail. Lis-le entièrement avant toute modification. Il prévaut sur les maquettes et sur les vidéos déjà produites, car elles montrent d'anciennes versions.

## 1. Le projet en bref

**Nom :** FOGLINE dans toutes les langues depuis le 13 novembre 2026 (décision de Naully, kit d'interface V4, voir 5.33). SEUIL est l'ancien titre français : il ne doit plus apparaître à l'écran ni dans les nouveaux documents. Les clés de stockage `seuil.*` et le fichier `seuil-prototype.html` gardent leur nom, pour ne pas effacer les réglages des joueurs ni casser la publication. La disponibilité juridique du nom n'a pas été vérifiée.

FOGLINE est un serious game de stratégie en temps réel, inspiré de DEFCON et de Jane's Fleet Command. Le joueur commande des forces dans un scénario fictif sur une carte réelle de la mer de Norvège, de la mer du Nord et de l'Atlantique Nord.

Le jeu entraîne à décider sous incertitude. Il oblige à estimer avant d'agir, à conserver sa liberté d'action et à maîtriser l'escalade. Il s'appuie sur le centre de gravité cognitif (CGC) de l'article de Naully Nicolas, « guerre cognitive », paru dans la Revue diplomatique n° 28 de l'IEGA.

**Public visé :** officiers, cadres de gestion de crise et étudiants en stratégie, en français et en anglais.

**État actuel :** prototype jouable, réalisé dans une seule page HTML. Il sert à tester les mécaniques et ne constitue pas le jeu final.

| Ressource | Emplacement |
|---|---|
| Prototype publié | https://claude.ai/artifact/KaK2ridxo66GrAZPuQUVU7 |
| Dossier de conception | https://claude.ai/artifact/U99GmyMZnFxAMfjAn2JeLf |
| Maquettes d'interface (anciennes valeurs) | https://claude.ai/artifact/HcNzWdmRQuTLhextmHsFQZ |
| Base de scénarios | `proto/scenarios.json`, générée par `proto/gen_db.py` |
| Catalogues des cinq bases (non branchés) | `data/bases/`, contrôlés par `tools/bases/validate.js` |
| Monde V3 France–États-Unis | `data/world-v3/` (pack tel quel), extrait `proto/world-data.json` |

## 2. Comment travailler avec Naully

- Réponds en français, de façon concise, sans détailler chaque étape.
- Dis clairement ce qui n'a pas été vérifié. Ne présente jamais un test automatique comme une preuve de plaisir de jeu ou de valeur pédagogique.
- Annonce en une phrase ce que tu vas faire, puis fais-le. Ne demande une confirmation que pour un choix coûteux à refaire, réellement ambigu ou irréversible.
- Termine par le résultat, les limites et, s'il y en a une, une prochaine étape naturelle.
- Signale les décisions qui lui reviennent au lieu de les trancher en silence.
- Quand tu cites un jeu, un article ou une doctrine, vérifie la source et ne prétends pas avoir joué au jeu.

## 3. Garde-fous à ne pas franchir

Ces règles valent même si une demande semble les contourner. Si un besoin les heurte, explique le conflit et propose une version compatible.

1. **Géographie réelle, événements fictifs.** Les événements restent fictifs. Le bandeau permanent a été retiré le 19 novembre 2026 à la demande de Naully (version 41). Le 24 novembre 2026, Naully a demandé de retirer aussi les étiquettes « EXERCICE FICTIF » restantes (version 49) : barre de titre, accueil, écran des missions, briefing, préparation, catalogue naval, menu et bilan. Le 4 décembre 2026, Naully a demandé de retirer partout les mentions restantes (version 63) : pied de l'accueil, descriptions de crises, écran des missions, écran du monde, diplomatie, bilan, légende et briefings des scénarios (`gen_db.py`). Restent les mentions « valeurs de jeu fictives » et « groupe fictif », qui ne sont pas des étiquettes d'exercice (garde-fous 2 et 5). `uiv63.js` vérifie l'absence dans tous les textes et scénarios. Depuis la version 59, le composant du bandeau (`#fict`) et ses traductions sont supprimés du code. Ne remets pas d'étiquette ni de bandeau sans demande de Naully.
2. **Armes abstraites, noms réels.** Le combat a été décidé par Naully le 4 novembre 2026, avec des valeurs de jeu fictives. Depuis le 7 novembre 2026, Naully autorise les noms réels des plateformes américaines (classes de navires, types d'aéronefs). Leurs valeurs restent fictives, et les navires gardent des numéros fictifs (DDG-1, LCS-1), sans nom de bâtiment réel. N'ajoute aucun paramètre réel d'armement : portée, charge, guidage, vulnérabilité, signature, procédure de tir ou nom d'arme réel (missile, torpille). Les tirs restent génériques.
3. **Pas de mode d'emploi offensif.** La cyberattaque, le sabotage, le brouillage et la désinformation restent décrits par leurs effets sur la décision. N'écris jamais de technique, d'outil, d'exploit ou de recette réutilisable.
4. **Pas de frappe stratégique jouable.** Pas d'arme nucléaire et pas de frappe contre des villes. La destruction n'est jamais un spectacle ni une source directe de points.
5. **Rouge reste non attribué par défaut.** Une vignette peut nommer un État réel seulement si elle est signalée comme fictive. Aujourd'hui, seule l'incursion aérienne parle d'appareils « présumés russes » : cette décision reste ouverte (section 13).
6. **Faux contenus signalés.** Toute vidéo, rumeur ou preuve truquée reste textuelle ou synthétique, fictive et révélée au bilan.
7. **Pas d'évaluation RH.** La note individuelle reste visible par le seul joueur. Un futur mode animateur ne recevra que des données agrégées.
8. **Pas d'aide à la décision réelle.** Le jeu entraîne un raisonnement. Il ne mesure ni la préparation ni l'aptitude d'une unité.
9. **Jauge heuristique.** Le CGC et le score sont des modèles de jeu, pas des mesures scientifiques. Dis-le dans les documents destinés à un public.

## 4. Organisation des fichiers

```
seuil-projet/
├── CLAUDE.md               ce fichier
├── maps/theatre.jpg        carte de fond, 1440 × 900 en coordonnées du jeu
└── proto/
    ├── src.html            source du jeu : textes, moteur, rendu, interface
    ├── th/                 données des théâtres, `vec.json` (côtes vectorielles) et `vec.mjs` qui le génère
    ├── vendor/             MapLibre GL JS 4.7.1 (BSD-3) et three.js r159 (MIT), intégrés à la page
    ├── son-pack.json       sons de la salle en mp3 base64, avec `docs/third-party/SOUND-CREDITS.md`
    ├── gen_db.py           définition éditable des scénarios et des hypothèses
    ├── gen_naval.py        catalogue naval (26 fiches), 9 groupes, profils d'allocation ; écrit naval-catalogue.json et UNITS.md
    ├── naval-catalogue.json  catalogue généré par gen_naval.py, ne pas modifier à la main
    ├── naval-alloc.js      règles d'allocation partagées (page, Node, tests), avec naval-alloc.test.js
    ├── navlab.js           banc des mécaniques navales : 83 contrôles ciblés, puis parties au hasard avec contrôles à chaque seconde
    ├── uiv48.js            version 48 : présomption automatique, relèvements et recoupement, scénarios variables (41 contrôles, FR 1440 et EN 390)
    ├── v48m.js             mesure par mission : référence, omniscient, aucun ordre, avec les compteurs de présomption, de relèvement et de variante
    ├── v48p.js             justesse des présomptions par règle et par vérité
    ├── uiv55.js            version 55 : contact sans zone de départ, portée du sonar, suivi à distance, catalogue et jetons absents (48 contrôles, FR 1440 et EN 390)
    ├── fogline-engine.js   version 59 : Fogline-engine, module de présentation unique (son, vue rapprochée, semi-3D) relié au jeu par fxEv et l'objet FE ; inséré par build.py au marqueur FENGINE ; remplace audio.js, vue3d.js et semi3d.js. audio-lib.json : bibliothèque compacte générée par tools/audio/optimise.py
    ├── uiinc.js            alpha 0.1.0 : survol inconnu, suivi, appel radio, identification à vue, interception, E-2D et chasseurs (28 contrôles)
    ├── uiv60.js            version 60 : réseau de capteurs, avion de guet E-2D, engagement à distance (30 contrôles, FR 1440 et EN 390)
    ├── uife.js             version 59 : Fogline-engine (17 contrôles : module unique, abonnés, isolement des erreurs, lecture sans vérité, ordres refusés avec motif, mêmes résultats)
    ├── director.js         version 61 : directeur de scénario (régions, familles, sac sans remise, rythme), module inséré par build.py au marqueur DIRJS ; director-data.json : données écrites par tools/scenarios/build_director.py
    ├── asm.js              version 61 : carte thermique ASM, contact ciblable à 90 %, instantané public de piste, module inséré au marqueur ASMJS
    ├── desk.js, desk.css   version 59 bis : interface desktop haute résolution, modules insérés aux marqueurs DESKJS et DESKCSS
    ├── uiv61.js            version 61 : 84 contrôles, servi en HTTP (FR 1440, EN 390)
    ├── console.js, console.css  version 62 : panneau de commandement V2 (bandeau menthe, postes, raccourcis, modules, état des systèmes), ajoutés par build.py à la suite de desk.js et desk.css ; icônes Lucide de `assets/icons-ui/` intégrées au marqueur `__LUCIDE__`
    ├── briefing.js, briefing.css  version 63 : briefing de mission QHD, ajoutés par build.py après console.js et console.css
    ├── world.js, world-data.json  version 63 : pays France–États-Unis ; world-data.json généré par tools/world/build_world.py depuis data/world-v3/ (pack V3 tel quel) et tools/world/engine-map.json
    ├── uiv63.js, shot63.js  version 63 : 150 contrôles du briefing et du pays ; captures QHD, 1440, 390
    ├── uiv62.js            version 62 : 52 contrôles, servi en HTTP (QHD 2560 FR, 1440 EN, 390, tour par tour) ; SHOT=1 écrit des captures dans /tmp
    ├── v61m.js             version 61 : ancien tirage des crises contre directeur, mêmes graines, par mission
    ├── uiv57.js            version 57 : mode semi-3D (49 contrôles, FR 1440 souris et EN 390 toucher)
    ├── v58same.js          version 58 : même partie par la vraie boucle sous cinq réglages audio ; résultats identiques
    ├── uiv58.js            version 58 : effets d'armes enregistrés sur le vrai jeu, servi en HTTP (41 contrôles, FR 1440 et EN 390)
    ├── desk.js             version 59 : interface desktop haute résolution (raisons de pause, fiche compacte, panneau d'ordres, en-tête, bande basse, journal, qualité de scène), module inséré par build.py au marqueur DESKJS
    ├── desk.css            version 59 : styles de la charte Desktop Hi-Res V3, insérés en fin de feuille au marqueur DESKCSS
    ├── uiv59.js            version 59 : 143 contrôles, servi en HTTP (1440, 1920, 2560, 3840, DPR 2, zooms 125, 150, 200 %, fenêtre basse, anglais, tactile, semi-3D) ; PERF=1 mesure le temps par image
    ├── uiv56.js            version 56 : vue rapprochée, portées, animations, rythme ×¼ (60 contrôles, FR 1440 et EN 390)
    ├── v56speed.js         version 56 : même partie par la vraie boucle à ×¼, ×1, ×4 et en images irrégulières ; résultats identiques
    ├── v56monkey.js        version 56 : gestes au hasard avec la vue allumée
    ├── uiaud.js            version 56 : système sonore sur le vrai jeu, servi en HTTP (79 contrôles, journal de présentation)
    ├── uiv54.js            version 54 : chasse sous-marine (ordre de chasse, écho dès le premier contact, sous-marin en attente, faux échos ; 48 contrôles, FR 1440 et EN 390)
    ├── uiv53.js            version 53 : options hors du score et des contrôles, actions sans plafond ni attente ni emplois comptés (20 contrôles, FR 1440 et EN 390)
    ├── uiv52.js            version 52 : datum en distribution, observations, classement automatique, revue d'engagement, pings périodiques, suivi, projectiles, menu d'ordres (66 contrôles, FR 1440 et EN 390)
    ├── uiv51.js            version 51 : sans jetons, allure lente unique, force spéciale embarquée, fenêtre de crise, clic droit (49 contrôles, FR 1440 et EN 390)
    ├── uiv50.js            version 50 : convoi humanitaire, seuil de 50 %, bouées à l'unité, profondeur et couche (53 contrôles, FR 1440 et EN 390)
    ├── uiv49.js            version 49 : illustrations des missions, étiquettes retirées, globe et satellites (148 contrôles, 1440, 1024, 768 et 390 px)
    ├── UNITS.md            fiches lisibles du catalogue, générées par gen_naval.py
    ├── scenarios.json      base générée par gen_db.py
    ├── milsymbol.js        bibliothèque de symboles APP-6
    ├── geo.json            ports et leurs coordonnées sur la carte
    ├── mask.rle            masque terre et mer, grille de 360 × 225
    ├── build.py            assemble la page publiable
    ├── seuil-prototype.html  page assemblée, à publier
    ├── t.html              même page pour les tests, générée par build.py
    ├── bots.js             stratégies automatiques et fonction playGame
    ├── stress.js           banc d'essai
    ├── ui5.js              parcours complet avec de vrais clics
    ├── uih.js              écran d'accueil : aide, catalogue, entrée en jeu, retour, 390 et 1920 px
    ├── uit.js              tutoriel complet avec de vrais clics
    ├── uig.js              règles de prise en main
    ├── advbot.js           joueur qui ne suit que le conseil, comparé à la référence
    ├── uiv.js              captures de l'interface sur ordinateur et mobile
    ├── uid.js              règles de diplomatie
    ├── uip.js              parcours de patrouille avec de vrais clics, 1440 et 390 px
    ├── patcmp.js           référence contre référence avec patrouilles automatiques
    ├── uigrp.js            groupe tactique, clic droit, raccourcis, contacts, pause automatique, bilan, 1440 et 390 px
    ├── grpcmp.js           référence contre référence qui forme un groupe autour de la frégate
    ├── uiob.js             ordre de bataille, ordre d'opération, fiche d'unité, allure, zoom, 1440 et 390 px
    ├── uimenu.js           menu de partie, 1440 et 390 px
    ├── uiqx.js             exercice rapide, allocation des tirs, esquive, avance rapide
    ├── pace2.js            rythme : crises par partie, première crise, part du temps sans crise ouverte
    └── th/hicoast.json     côtes détaillées OpenStreetMap par théâtre (varints base64), générées par tools/hires.js
    └── dipm.js             mesures de diplomatie par stratégie
    └── uidq.js             bilan « Décision ou chance ? », 1440 px en français et 390 px en anglais
    └── uiv34.js            version 34 : domaines, unités terrestres, force spéciale, hélicoptère, étapes, formations, temps
    └── uiv35.js            version 35 : vues, ordres par domaine, brouillage, cyberattaque, crise publique
    └── uiv39.js            version 39 : commandement sous tension (réserve d'état-major, dette, coupure du réseau, bilan visible et latent)
    └── cmdcmp.js           référence, script qui ne coordonne jamais et omniscient : réserve, dette, stabilité fantôme
    └── uiv4.js             interface V4 : nom, bandeau, polices, cibles de 44 px, focus, tabulation, contraste, cartes de décision, confirmation
    └── shot4.js            captures des écrans principaux, pour comparer avant et après
    └── uiv38.js            version 38 : collisions, inertie, règles réalistes, chasse sous-marine
    └── colm.js             mesure des collisions : navires sur la terre, unités superposées, contacts traversés
    └── realcmp.js          règles standard contre règles réalistes, référence et omniscient
    └── uiv37.js            version 37 : tour par tour, semi-réel, relief three.js, vue 3D
    └── tourcmp.js          parties complètes au tour par tour et en semi-réel, par la boucle réelle de la page
    └── th/relief_*.png     altitudes par théâtre (ETOPO 10 minutes), générées par tools/relief/relief.py
    └── uiv36.js            version 36 : pistes de missile (icônes, états, dossier, légende)
    └── ewcmp.js            référence contre référence avec brouillage ou cyberattaque
    └── pt34.js             parcours joué pas à pas avec de vrais clics, à tirage fixe, pour lire chaque écran avant de décider
```

**Dépôt GitHub :** `index.html`, à la racine, est généré par `build.py` pour GitHub Pages. `README.md` présente le projet, `docs/` contient les captures, les vidéos et les licences tierces, `tools/` les générateurs de cartes et `tools/shots.js` les captures. Dépôt : https://github.com/otakuch/fogline ; GitHub Pages sert la branche `main` à https://otakuch.github.io/fogline/ (toute fusion dans `main` met donc à jour le jeu public). `index.html` n'est jamais modifié à la main.

**Captures du README :** `python3 proto/build.py`, puis `node tools/shots.js $PWD fr` et `node tools/shots.js $PWD en`. Elles sont écrites dans `docs/screenshots/fr/` et `docs/screenshots/en/` (13 images chacune, mêmes noms).

**Assembler :**

```bash
cd proto
python3 gen_db.py   # seulement si gen_db.py a changé
python3 build.py
```

`build.py` remplace dans `src.html` les marqueurs `__RELIEF__`, `__SND__`, `__VEC__`, `__MAPLIBRE__`, `__THREE__`, `__MILSYMBOL__`, `__IMG__`, `__MASK__`, `__DB__`, `__GEO__`, `__TH__`, `__WORLD__`, `__NAVALJS__` (module `naval-alloc.js`) et `__NAVAL__` (`naval-catalogue.json`). Après un changement de `gen_naval.py` : `python3 gen_naval.py`, puis `python3 build.py`. Dans `th/theatres.json`, `__THIMG_<théâtre>__` est remplacé par la carte `th/<théâtre>.jpg`. Ne modifie jamais `seuil-prototype.html` à la main.

Depuis la version 59, `build.py` insère un seul module dans le script principal, au marqueur `/*__FENGINE__*/` : `fogline-engine.js` (Fogline-engine), avec `audio-lib.json` à la place de `__AUDLIB__`. Il regroupe ce qui était inséré séparément aux marqueurs `AUDJS` (`audio.js`), `V3DJS` (`vue3d.js`) et `S3DJS` (`semi3d.js`) depuis les versions 56 et 57 ; ces trois fichiers n'existent plus. Le module partage la portée du script : il lit `S`, `UT`, `cam` et les fonctions du jeu, et ne se charge pas seul. Les fichiers audio ne sont pas intégrés à la page : `assets/audio/web/` est servi à côté d'elle, comme les illustrations. Après un changement du pack : `python3 tools/audio/optimise.py`, puis `python3 build.py`.
Depuis la version 56, `build.py` insère aussi deux modules dans le script principal, aux marqueurs `/*__AUDJS__*/` (`audio.js`, avec `audio-lib.json`) et `/*__V3DJS__*/` (`vue3d.js`). Depuis la version 57, un troisième, `semi3d.js`, au marqueur `/*__S3DJS__*/`, juste après `vue3d.js`. Depuis la version 59, un quatrième, `desk.js`, au marqueur `/*__DESKJS__*/`, et ses styles `desk.css` au marqueur `/*__DESKCSS__*/` (fin de la feuille de style). Ils partagent la portée du script : ils lisent `S`, `UT`, `cam` et les fonctions du jeu, et ne se chargent pas seuls. Les polices Inter et IBM Plex Mono (`assets/fonts/`, licences OFL à côté) sont servies à côté de la page, comme les illustrations ; sans elles, les polices système prennent le relais. `t.html` porte aussi `window.__noUM=1` : les anciens tests gardent l'ancien dossier d'unité et l'ancien mini-menu ; `uiv59.js` remet la valeur à 0. Les fichiers audio ne sont pas intégrés à la page : `assets/audio/web/` est servi à côté d'elle, comme les illustrations. Après un changement du pack : `python3 tools/audio/optimise.py`, puis `python3 build.py`.

**Prérequis :** Python 3, Node.js et Playwright avec Chromium.

**Sources :** si ce dossier n'est pas disponible dans la conversation, demande `seuil-fogline.zip` à Naully. Ne reconstruis pas les sources à partir de la page publiée sans l'accord de Naully.

**Reconstruction du 7 novembre 2026 (accord de Naully) :** l'espace de travail a été réinitialisé. `src.html` et toutes les données ont été extraits de la version publiée (1794001786-8347), et `build.py` redonne exactement cette page. `gen_db.py` à jour est perdu : `scenarios.json` devient la source des scénarios jusqu'à ce qu'il soit restauré (`gen_db.ancien.py` date du 5 novembre, avant les théâtres). Scripts restaurés : `bots.js`, `stress.js`, `ui5.js`, `uih.js`, `uit.js`, `uip.js`, `patcmp.js`, `mkt.js` ; repris tels quels de l'archive du 5 novembre, à vérifier avant usage : `advbot.js`, `dipm.js`, `uib.js`, `uid.js`, `uig.js`, `uiv.js`. Perdus : `uis.js`, `uiw.js`, `uiq.js`, `uim.js`, `uim2.js`, `uia.js`, `uic.js`, `scr.js`, `pace.js`.

**Restauration du 8 novembre 2026 :** le dépôt GitHub contenait le `gen_db.py` du 6 novembre. Il redonnait exactement le `scenarios.json` de cette date ; les seuls écarts avec la base actuelle étaient le câblier et le budget de `d3` et `e3` (5.17 ter), ajoutés en fin de fichier. `gen_db.py` redonne maintenant la base actuelle à l'identique (contenu comparé) et redevient la source des scénarios. Scripts récupérés du dépôt, non relancés sur la version 30 : `uis.js`, `uiw.js`, `uiq.js`, `uim.js`, `uim2.js`, `uia.js`, `uic.js`, `scr.js`, `pace.js` ; `uib.js` et `uid.js` reprennent la version du dépôt, plus récente que l'archive.

## 5. Règles de jeu actuelles

Le code fait foi. Ces valeurs doivent rester à jour dans ce fichier et dans le dossier de conception.

### 5.1 Déroulement

1. Écran d'accueil : carte vivante en fond, langue et son en haut à droite. Sans partie enregistrée, le bouton principal lance le tutoriel. Ensuite : nouvelle opération, reprise, tirage au hasard, tutoriel, aide et légende.
2. Choix du théâtre sur une carte du monde, puis du secteur. Catalogue filtrable par situation, domaine et niveau, ou tirage au hasard.
3. Briefing : situation, premiers objectifs, hypothèses, niveau de commandement et forces recommandées. Les options d'exercice sont repliées.
4. Lecture de l'ordre de bataille attribué (forces fixes, voir 5.17 quater).
5. Changement de situation : certaines hypothèses cèdent et les achats sont figés.
6. Partie, en 3 phases. Un ordre d'opération révèle les nouveaux objectifs.
7. Bilan : score, étoiles, hypothèses, chaîne de décision, crises, alertes, contacts et rejeu sur la carte.

### 5.2 Temps et ressources

- Un tour dure 30 secondes simulées. Local : 16 tours (8 min à x1) et 2 crises simultanées. International : 22 tours (11 min à x1) et 3 crises simultanées. `gen_db.py` multiplie par `LONG` (1,6) les phases, le script et les présences requises, sauf pour le tutoriel.
- **Rythme (`calm`, `CALM`) :** une nouvelle crise attend 60 s après le début de la précédente et 30 s après une fin de crise. Une seule démarre par tour. Les crises en attente passent après celles qu'un objectif exige. Dans les 2 derniers tours, seules ces dernières sortent encore.
- Vitesses x1, x2 et x4, et avance rapide × 8 jusqu'au prochain événement (bouton ⏭, ou « Avancer jusqu'au prochain événement » dans le panneau quand aucune crise n'est ouverte). L'avance rapide s'arrête pour une crise, une alerte du renseignement, un aléa ou une demande, pas pour un simple contact ni un signal. En commandement complet, la pause dispose d'une réserve de 90 secondes réelles, sauf en horloge idéale. En commandement guidé, elle est illimitée.
- **Depuis la version 56 (5.56) :** la boucle joue des pas fixes de 1/60 s ; vitesse ×¼ ajoutée ; dans la vue rapprochée 3D, le jeu passe à ×¼ et le ralenti au zoom ne s'applique pas.
- **Depuis la version 53 (5.53) :** plus de plafond de vérifications, plus d'attente entre deux coordinations ou prises de parole, plus d'emplois comptés ; le contrôle de phase ne demande plus que 60 % d'infrastructures et le score n'a plus d'axe « options ».
- **Durées depuis la version 52 (5.52) :** local 22 tours, international 31 (`LONG` 2,2) ; les valeurs de 16 et 22 tours ci-dessus sont périmées.
- **Plus de jetons depuis la version 51 (5.51).** Aucune action ne se paie. Ce qui limite le joueur : le temps, les délais d'autorisation (allongés par un CGC bas, la dette et la réserve d'état-major), le nombre de vérifications simultanées, les attentes de « Coordonner » et de la parole publique, les stocks et les emplois comptés. Les mentions « 1 jeton » des sections plus anciennes sont périmées.
- Déplacer une unité est gratuit. **Une seule allure, lente** : toutes les unités et tous les navires se déplacent à 0,55 × leur vitesse de table (5.51).
- Échelle d'affichage : 1 unité de carte vaut 1,7 mille. Ce sont des valeurs de jeu.

### 5.3 Trois états à surveiller

- **Infrastructures :** 0,5 × minimum + 0,5 × moyenne des câbles et des sites.
- **Options :** Veille, Air, Mer, Réparer, Cyber et Parole. Chacune n'existe que si le moyen réel est disponible et non suspendu.
- **Seuil :** `max(1, 4 − floor(tension / 1,4))`. La partie s'arrête si la tension atteint 5,6.

Point de contrôle à chaque fin de phase : infrastructures à 60 % ou plus et au moins 3 options.

### 5.4 Centre de gravité cognitif

Trois piliers de 0 à 100 : Sécurité épistémique (`se`), Cohésion sociale (`cs`), Résilience institutionnelle (`ri`).

`CGC = 0,5 × min(piliers) + 0,5 × moyenne(piliers)`

Paliers : à partir de 75 Cohérent, de 55 Contesté, de 40 Fracturé, en dessous Paralysie délibérative. Si aucune crise n'a été perdue pendant le tour et que le CGC est sous 60, le pilier le plus bas gagne 3 points.

### 5.5 Une seule boucle pour toutes les crises

Alerte éventuelle, dossier d'hypothèses et de preuves, décision, effets, vérité au bilan. Deux preuves de même source ne comptent qu'une fois.

| Type (`CR`) | Hypothèses | Délai | Réponses |
|---|---|---|---|
| `incursion` | sondage, erreur, feinte | 60 s | A escorter, B force, C radar |
| `cyber` | crime, etat, faux | 55 s | isoler, chasser, contre-attaquer |
| `desinfo` | manip, vraie, malcomp | 45 s | réfuter, point factuel |
| `sar` | detresse, diversion | 70 s | unité navale, sauvetage civil |
| `site` | reco, amateur, fausse | 60 s | sécuriser avec une unité |
| `jam` | hostile, panne | 3 tours | repli, localiser l'émetteur |
| `sabotage` | fiche du navire | aucun | chasser, arraisonner, tirer |
| `ghost` | fiche du navire | sortie de zone | traquer, pavillon, arraisonner |
| `sub` | sousmarin, bio, epave | selon la vérité | bouées, sonar, presser, classer, neutraliser |
| `swarm` | pistes | vagues | autoriser, classement rapide ou strict |
| `salvo` | pistes | vagues | autoriser, placer une défense |
| `raid` | fiche des navires | retrait après 170 s | tirer, aveugler, repositionner |
| `seize` | resolu, revend, embusc | 110 s | action directe, négociation, isolement |
| `mine` | reel, partiel, bluff | 90 s | déminer, fermer, maintenir |
| `evac` | calme, tendu, hostile | 120 s | civil, mer, force spéciale |
| `seabed` | sonde, reco, sabot | 100 s | inspecter, pré-positionner, dénoncer |
| `mirror` | defensif, test, offensif | 60 s | expliquer, revenir à Avertir, maintenir |

La table `EFF` donne les effets `[SE, CS, RI, tension, infrastructure, issue]`. Une issue de 0,5 ou plus compte comme réussie. Crise perdue ou mal traitée, faux positif et cascade doivent rester lisibles dans le bilan.

### 5.6 Unités et achats

Plus d'achat depuis le 7 novembre 2026 : chaque mission fixe son ordre de bataille (`rec`, voir 5.17 quater). Les coûts de `UT` ne servent plus qu'aux tests. Toujours disponibles : liaisons de repli, message préparé, seconde source.

| Clé | Unité | Coût | Max | Vitesse | Capteur | Armes et limites |
|---|---|---|---:|---:|---:|---|
| `recon` | Reconnaissance | 12 | 2 | 42 | 105 | Autonomie 110 s, 6 bouées |
| `drone` | Drone | 7 | 2 | 20 | 62 | Dépend du satellite |
| `armed` | Drone armé | 10 | 2 | 24 | 50 | 2 tirs, dépend du satellite |
| `patrol` | Patrouilleur | 10 | 2 | 18 | 55 | Naval, 2 tirs, défense 5 |
| `frigate` | Frégate | 18 | 1 | 26 | 85 | Naval, 4 tirs, défense 10, sonar |
| `fighter` | Chasseurs | 12 | 1 | 95 | 48 | Autonomie 70 s, 3 tirs, défense 3 |
| `repair` | Réparation | 10 | 1 | 14 | 30 | 1 point par seconde à proximité |
| `sof` | Force spéciale | 14 | 1 | 55 | | Emplois limités, voir 5.15 |
| `team` | Équipe cyber | 10 | 1 | | | Hors carte |
| `analysis` | Cellule d'analyse | 5 | 1 | | | Analyse plus rapide, première gratuite |
| `comm` | Cellule de communication | 6 | 1 | | | Première prise de parole gratuite |
| `ally` | Patrouilleur allié | | | 18 | 55 | International, arrive après 1 tour, reste 4 tours |

### 5.7 Détection, radar et posture

- **Radar actif :** portée complète, mais Rouge voit l'unité.
- **Silence radar :** portée × 0,45. Un saboteur ne remarque l'unité qu'à 14 de distance, contre 45. L'unité ne peut pas intercepter.
- **Postures :** Avertir (départ), Contraindre, Engager. Changer coûte 1 jeton et demande une autorisation de 8 s, 16 s sans réseau de commandement. Une action qui exige une posture plus dure reste cliquable : son libellé annonce le passage de posture, elle coûte 1 jeton de plus et s'exécute à l'autorisation. Si elle devient impossible entre-temps, seul son propre jeton est rendu. Contraindre ajoute 0,06 de tension par tour, Engager 0,12.
- **Arraisonner :** portée 34, durée 8 s. Avec base légale, posture Avertir. Sans base légale, posture Contraindre et coût politique plus élevé. La vérification du pavillon établit la base légale.

### 5.8 Combat

- **Tir offensif :** posture Engager, 1 jeton, portée 170. Le tir atteint avec une chance de 0,65 avant pénalités.
- **Tir hostile :** portée 175. Un tir non intercepté touche avec une chance de 0,72 (0,62 pour un adversaire novice et 0,80 pour un expert, en exercice rapide), moins 0,12 si l'unité visée esquive. Tirer révèle la position du raider.
- **Interception :** automatique, sans posture, par une unité au radar actif ayant une réserve de défense à proximité. Chance de 0,72, moins les pénalités d'arme. Une tentative par missile.
- **Raid (`raidOut`) :** issue = 1 − coups reçus / (2/3 des missiles adverses, `c.nm`). Le raid est repoussé si un tiers des missiles au plus touche : 2 sur 6 pour un navire, 4 sur 12 pour deux. Un raid encore en cours à la fin de la partie, depuis 60 s au moins, est jugé sur les coups déjà reçus.
- **Dégâts :** 50 sur une unité, 25 pour un drone d'essaim. Une unité à 0 est perdue et non remplacée. 11 sur un site, un câble ou un convoi touché par un missile.
- **Pénalités d'arme :** système de combat compromis 0,3, temps et position douteux 0,2.
- **Escalade :** tirer le premier ajoute 0,6 de tension. Toucher un civil ajoute 1,5 et coûte 15, 15 et 8 points de piliers.
- **Cyber offensif :** la contre-attaque exige Contraindre et l'équipe cyber. Contre un acteur étatique, elle retire une opération à Rouge. Contre un faux positif, elle coûte très cher. L'aveuglement prive un adversaire de tirs pendant 25 s.
- **Directeur :** après un premier tir ou à un seuil de 2 ou moins, de nouveaux raids et salves peuvent survenir.

### 5.8 bis Symbologie

**Par défaut depuis le 10 novembre 2026 (décision de Naully, version 32) : symboles V2 de la charte pour les navires et contacts (`SYM.ships = 'v2'`, voir 5.23) ; le reste suit l'APP-6.** Ancien défaut du 7 novembre 2026, toujours disponible : symboles OTAN classiques APP-6 pour tout, navires compris (`SYM.ships = 'nato'`, `natoShips`, clé `seuil.shipsym`). Navires amis : FF frégate (`120204`), PG patrouilleur (`120502`), AR réparation (`130111`), convoi ami marchand (`140101`). Contacts : identité selon ce que le joueur sait (`shipSidc`), en attente, inconnu, suspect, neutre ou hostile. Échelons sur les unités hors carte (`ech`) : force spéciale Ø équipe (`11`), équipe cyber, cellule d'analyse et de communication •• section (`13`). La légende garde un bouton pour revenir aux losanges du jeu sur les navires. **Ancienne règle, toujours disponible en option :** décision de Naully du 5 novembre 2026. Tous les navires sont des losanges propres au jeu (`drawDia`, `shipTone`) et non des symboles APP-6. Bleu : votre camp (frégate, patrouilleur, réparation, convoi). Gris : navire déclaré. Gris creux : contact sans transpondeur non identifié. Rouge : cible, jugée suspecte ou hostile. La couleur reflète ce que le joueur sait et ne révèle la vérité qu'au bilan. Attention : dans l'APP-6, le losange désigne l'identité hostile. Le reste ci-dessous concerne les avions, les sous-marins, les sites et les unités non navales.

Les symboles suivent l'APP-6(E), NATO Joint Military Symbology. Ils sont dessinés par la bibliothèque milsymbol 3.0.5 (licence MIT), intégrée à la page, avec des SIDC de 30 chiffres en version 13. Les fonctions sont `sidc`, `unitSidc`, `shipSidc`, `symOf`, `symURL`, `drawSym` et `showLegend`.

- **Identité :** elle montre ce que le joueur sait, jamais la vérité avant le bilan. AIS déclaré : neutre. Sans AIS, aucune preuve : en attente. Sans AIS, avec preuve : inconnu. Estimation automatique hostile au-dessus de 60 % : suspect. Classement du joueur : neutre, suspect ou hostile selon l'hypothèse.
- **Contexte :** réalité, chiffre 0. Le contexte exercice ferait porter à l'hostile le cadre ami de Faker et fausserait l'apprentissage. L'étiquette « EXERCICE FICTIF » reste affichée.
- **Non concernés :** les câbles, bouées, cercles de signal et zones restent des repères du jeu.
- **Ajout d'un symbole :** vérifie le code d'entité dans `milsymbol`, puis ajoute-le à la légende.
- **Limite :** le texte officiel de l'APP-6(E) n'a pas été consulté. Avant toute diffusion institutionnelle, fais valider les symboles et les choix d'identité par une personne qui dispose du document.

### 5.9 Score

```
C = justesse des estimations, par score de Brier
D = moyenne des issues − 0,1 × visites à tort − 0,1 × tirs à tort − 0,05 × dégâts − 0,08 × pertes
T = 1 − charge de coordination / 3
O = moyenne des options / 6
eng = part des crises réellement traitées (× 1,25, plafonnée à 1)
P = (0,35 C + 0,30 D + 0,15 T + 0,20 O) × (0,3 + 0,7 eng)
MP = 0,7 × objectifs atteints + 0,3 × qualité des points de contrôle
MS = missions secondaires réussies / 3
S = 1000 × (0,36 P + 0,22 MP + 0,14 MS + 0,10 MO + (0,14 × CGC moyen + 0,04 × cohésion finale) / 100 × (0,5 + 0,5 eng))
MO = min(1, (0,5 × moral moyen par tour + 0,5 × moral le plus bas) / 80) × (0,5 + 0,5 eng)
Sans coalition : 0,18 × CGC moyen au lieu de 0,14 CGC + 0,04 cohésion.
# Tutoriel, sans diplomatie : 0,20 × CGC moyen à la place de la parenthèse
```

- **Mission réussie :** tous les points de contrôle tenus, aucune consigne rompue (`isGuard` : objectifs tirés sauf `identify`) et au moins 80 % des tâches (`WIN_SHARE`). Une tâche « clore » dont la crise n'a jamais eu lieu est sans objet (`st === 3`, `objNA`) et sort du total ; si la crise est survenue moins de fois que demandé et toujours maîtrisée, la tâche est atteinte.
- **Fin de partie :** une crise ouverte depuis moins de 60 s ne fait pas échouer la tâche « clore » qui l'attend (`objNA(true)`).
- **Plafonds :** 250 si le seuil 1 est franchi, 550 si la mission échoue, 650 si elle réussit avec un CGC final sous 40 ou un moral final sous 35.
- **Verdicts :** Victoire cohérente (mission réussie, CGC final à 55 ou plus), Victoire fragile (mission réussie, CGC de 40 à 54, ajouté en version 31), Syndrome de Syracuse (mission réussie, CGC sous 40), Défaite lucide, Effondrement, Seuil 1 franchi. Chaque verdict a une phrase d'explication au bilan (`v.*.d`). Le score et les étoiles ne dépendent pas du libellé.
- **Étoiles :** 4 pour tous les objectifs, au moins 2 missions secondaires CGC à 55 ou plus et moral final à 60 ou plus. 3 pour une mission réussie. 2 pour au moins la moitié des objectifs. 1 pour au moins un objectif. En commandement guidé, le maximum est 3.

### 5.10 Hypothèses et changement de situation

`drawAssumptions` utilise un générateur séparé, pour que le même tirage donne les mêmes changements. Le nombre d'hypothèses qui cèdent vaut la difficulté du scénario, de 1 à 3. Si au moins deux cèdent, la dernière reste cachée. Une partie sur quatre ajoute une bonne nouvelle.

Hypothèses disponibles : `info.sources`, `info.late`, `info.share`, `comm.delay`, `comm.sat`, `comm.pnt`, `comm.c2`, `ally.slow`, `ally.none`, `sup.naval`, `sup.air`, `sup.fuel`, `sup.ana`, `sup.weap`, `adv.early`, `adv.double`, `adv.cycle`, `adv.dep`, `adv.weap`, `mis.zone`, `mis.extra`, et les bonus `pos.ally`, `pos.token`, `pos.calm`.

**Horloge idéale :** `D_(x)` réduit les délais à 0,5 s au maximum. Elle sert à comparer et ne représente jamais la réalité.

### 5.11 Prise en main

- **Estimation automatique :** toute décision qui repose sur un dossier classe l'hypothèse en tête si le joueur n'a rien choisi. En commandement complet, il peut encore classer à la main avant.
- **Commandement guidé, réglage par défaut :** conseil sur demande depuis la version 31 (bouton « Demander un conseil », voir 5.22), pause automatique à chaque crise et à chaque nouvelle phase, reprise du temps dès qu'un ordre est donné, pause illimitée, coordination automatique (`S.debt` reste à 0), confiance publique sur une seule jauge. Silence radar et classement manuel sont masqués. 3 étoiles au plus.
- **Commandement complet :** pause de 90 s, silence radar, coordination et classement manuel. Seul ce niveau donne la 4e étoile.
- **Conseil (`advise`, `applyAdvice`, `advOn`, `ADVM`, `ADVK`) :** il ne doit jamais lire `truth`. Il part des preuves, des hypothèses et de ce qui est visible, et propose une action à la fois. Le bilan indique combien de décisions conseillées reposaient sur une hypothèse fausse.
- **Tutoriel (`tuto`, tableau `COACH`) :** scénario de 5 tours, exclu du catalogue et du tirage. Une étape demande une action, et le temps n'avance que dans les étapes `run`. L'hypothèse choisie ne doit pas retarder les ordres, sinon le temps arrêté bloque le déplacement.
- **Catalogue :** il s'ouvre sur « Accessible » tant qu'aucun scénario n'a été terminé.

### 5.12 Diplomatie

- **Partenaires :** Norvège et Royaume-Uni en local, avec Danemark et Islande à l'international. Le tutoriel n'a pas de diplomatie. Chaque relation va de 0 à 100. Départ : 62, 60, 58 et 55.
- **Cohésion :** 0,5 × minimum + 0,5 × moyenne des relations. À 70 ou plus : +1 en cohésion sociale et en résilience chaque tour. Sous 35 : −1 et −2. Un partenaire retiré retire aussi 1 point de résilience par tour.
- **États :** Soutien à partir de 60, Prudence à partir de 35, Réserve en dessous, Retrait sous 15. Le retour exige une relation de 25.
- **Réactions :** tirer le premier, toucher une mauvaise cible, arraisonner à tort ou sans base légale, réussir un arraisonnement légal, ouvrir le canal et résoudre ou perdre une crise près d'un partenaire modifient les relations. Tous les partenaires ne réagissent pas de la même façon.
- **Effets entre pays :** une variation d'au moins 6 touche aussi les voisins. Chaque tour, les relations se rapprochent de 5 % de la moyenne. Un retrait retire 4 points aux autres.
- **Actions (`dipActions`) :** Consulter coûte 1 jeton, une fois par tour et par partenaire, et donne +7. Un soutien coûte 1 jeton et 5 points de relation, avec 2 tours d'attente. Norvège : patrouilleur allié, à partir de 50. Royaume-Uni : preuves sur 2 crises, à partir de 40. Danemark : droit de visite de 60 s, à partir de 50. Islande : ravitaillement aérien, à partir de 45.
- **Canal avec l'adversaire :** possible à partir de 0,4 de tension, tous les 2 tours. Il retire 0,35 de tension et change les relations. Dans 40 % des cas, l'adversaire prépare une action. Ce risque n'est révélé qu'au bilan.
- **Demandes :** 18 % de chance par tour en local et 26 % à l'international, avec 30 s pour répondre. Certaines opposent deux partenaires. Une proposition adverse d'accord séparé peut viser le partenaire le plus fragile. Sans réponse : −3 pour tous et −2 en résilience.
- **Conseil :** il protège le partenaire le plus fragile, sans lire la vérité. Le choix conseillé peut donc être mauvais pour le plan.
- **Limite :** les réactions des pays sont des valeurs de jeu fictives. Elles ne décrivent pas la position réelle de ces États.

### 5.13 Interface de jeu

- **Inspiration :** principes généraux des postes de situation (carte centrale, situation, options comparables). Ne reprends ni le logo, ni le nom, ni la charte, ni les écrans d'un produit existant.
- **Carte :** plein écran, fond désaturé, centre utile calculé par `vc` pour rester dans la zone libre. Le bandeau « EXERCICE FICTIF » reste en haut de l'écran.
- **Barre haute :** titre de la mission, tour, puis indicateurs avec état coloré et infobulle. Une variation de jauge s'affiche 3,4 s à la place du libellé (`hudDelta`). Services SAT, PNT et C2 seulement s'ils sont dégradés.
- **Panneau gauche :** onglets Crises (clé `sit`), Forces, Contacts, Coalition et Suivi (`leftTab`). L'onglet Crises montre d'abord les crises et alertes, puis « à traiter », puis l'ordre d'opération. Les nouvelles crises rouvrent cet onglet en commandement guidé. Hauteur ajustée au contenu ; 340 px de large au moins au niveau Complet.
- **Dossier à droite :** il n'apparaît qu'avec une sélection. Il suit l'ordre estimer, vérifier, décider. Sur ordinateur, le compte à rebours du haut de la carte ne montre que les crises autres que celle du dossier ouvert.
- **Réponses (`actsHtml`, `coaMeta`) :** chaque carte indique le coût, la faisabilité et le risque d'escalade. En guidé, elle ajoute les hypothèses pour lesquelles la réponse convient (« Adapté si », « Adapté à toutes les hypothèses », « Réponse partielle »), le coût en infrastructure, les emplois restants de l'équipe cyber et, si le joueur l'a demandé, la pastille « Conseillé ». Ces indications lisent les preuves et la table `EFF`, jamais la vérité.
- **Fenêtres :** les panneaux gauche et droit se réduisent, se redimensionnent à la souris ou au clavier et se rétablissent par double clic. La taille est gardée dans `seuil.win` (`WIN`, `applyWin`, `saveWin`). Sur téléphone, le dock réduit les fenêtres.
- **Couches (`LAY`) :** Capteurs, Trafic, Vols et Noms.

### 5.13 bis Identité de l'accueil

L'anglais est la langue par défaut et FOGLINE le titre affiché ; un choix enregistré dans `seuil.lang` reste respecté. L'accueil adopte une lecture d'observation monochrome : carte grise, grain, balayage lent, repères d'angle (`.brk`), texte à chasse fixe, ambre pour ce qui reste à estimer, vert pour un théâtre déjà joué. Les étiquettes affichent de vraies données du jeu, jamais du décor. La référence est le principe du générique de Person of Interest (Imaginary Forces) : ni sa police, ni son code couleur, ni ses libellés, ni ses images ne sont repris. Les écrans de partie gardent l'interface de situation.

### 5.13 ter Moteurs de rendu et placement

Trois moteurs se partagent l'écran. Le moteur de jeu reste indépendant et ne connaît aucun d'eux.

- **MapLibre (`baseInit`, `baseSync`) :** dessine sous le canevas la terre, les frontières et le quadrillage, à partir de Natural Earth 1:10 m (`world-atlas`). Les géométries sont projetées dans le repère 1440 × 900 du jeu. `fakeLL` les convertit en fausses longitudes et latitudes, de sorte que la projection de Mercator redevient linéaire et que la caméra du jeu s'applique sans déformation. Zoom maximal : 8.
- **Canevas (`draw`) :** unités, navires, zones, symboles et étiquettes. Si MapLibre échoue ou ne charge pas en 6 s, `drawVecFallback` trace les mêmes côtes sur le canevas.
- **three.js (`globeStart`) :** globe de l'accueil, arrêté dès qu'on quitte l'écran. Sans WebGL, l'accueil revient à la carte plate.
- **Chevauchements (`spreadSyms`, `flushLabels`) :** seul l'affichage change, jamais les positions du jeu. Les symboles qui se recouvrent s'écartent de 30 px au plus, avec un trait de rappel vers leur position réelle. Les sites et l'objet sélectionné ne bougent pas. Les étiquettes essaient plusieurs emplacements par priorité. Noms de lieux, câbles et traces anciennes disparaissent s'il n'y a plus de place ; les priorités 3 et plus restent toujours affichées.
- **Côtes fines (`landGrid`, `offLand`) :** depuis la version 44, la navigation et l'affichage lisent la même grille fine, tirée des côtes affichées (5.44) ; `offLand` ne sert plus qu'aux unités posées sur un site.
- **Clics (`pickAt`) :** ils visent la position affichée.

### 5.13 quater Compte à rebours de décision

Le briefing propose deux modes, gardés dans `seuil.timer`. **Facile :** 90 s par décision, pause à chaque crise en commandement guidé. **Difficile :** 30 s par décision, sans pause automatique, avec une réserve de pause de 90 s même en guidé. Ce mode ne dépend pas du niveau du scénario (`diff`).

- **Crises concernées (`DECIDE`) :** `incursion`, `cyber`, `desinfo`, `sar`, `site`, `seize`, `mine`, `evac`, `seabed`, `mirror`. Les autres gardent leur rythme propre : `jam`, `sub`, `swarm`, `salvo`, `raid`, `ghost`, `sabotage`.
- **Hypothèse `adv.cycle` :** elle réduit le délai en facile. En difficile, le délai ne descend jamais sous 30 s.
- **Affichage (`renderClock`) :** le délai le plus court reste visible en haut de l'écran, ambre puis rouge, avec un son par seconde dans les 10 dernières. Un clic ouvre la crise. Il suit le temps simulé : il s'arrête en pause et va plus vite en x2 et x4.
- **Tutoriel :** il garde ses délais.

### 5.13 quinquies Faux positifs et zones de recherche

- **Crise `alarm` :** hypothèses `fauxp` (70 %) et `vrai` (30 %). Réponses : classer sans suite, ou répondre. Répondre à tort compte comme une erreur (`falseEng`). Classer une vraie alerte coûte très cher. 2 alertes prévues en local et 3 à l'international, si le rythme le permet, plus le tirage du directeur.
- **Faux échos (`falseEcho`) :** des cercles de signal sans navire. Les suivre coûte un jeton et se termine par « écho sans objet ».
- **Bilan :** une ligne compte les faux positifs écartés et traités à tort.
- **Zones :** signal 110 à 150, sous-marin 150, fantôme 140, mines 75, câble 70, alerte de sabotage 110. Les capteurs ne changent pas : chercher prend donc plus de temps. Limites d'emploi relevées : `recon` et `fighter` 8, 6, 5 ; `team` 9, 8, 6.

### 5.13 sexies Lisibilité et niveau Simple

Inspiration, d'après des sources écrites seulement : DEFCON (carte vectorielle, pas de production, un niveau d'alerte central) et ICBM (ordre court : sélectionner, choisir, cliquer ; moins de micro-gestion). Aucun de ces jeux n'a été joué.

- **Symboles :** la forme donne le milieu et la couleur le camp (`mark`, `markURL`). Losange : navire. Triangle : aéronef. Triangle pointe en bas : sous-marin. Carré : site. Rond : force spéciale. Décision de Naully du 5 novembre 2026 : les symboles APP-6 sont actifs par défaut (`SYM.app6`, `seuil.app6`). Depuis le 10 novembre 2026, les navires suivent les symboles V2 de la charte (5.23) ; OTAN et losanges restent des options. Les marques simples restent une option de la légende.
- **Carte, afficher par exception :** cercle de capteur de l'unité sélectionnée seulement, trafic neutre en petits points, routes et avions civils dans la couche Trafic détaillé, étiquette d'un site ou d'un câble seulement s'il est endommagé ou si l'on zoome. Un seul bouton Couches.
- **Niveau Simple (`guided`, par défaut) :** pas de diplomatie ni de réglage de posture, une seule action Vérifier, l'hypothèse la plus probable sans barres, une crise de moins en parallèle, panneau gauche réduit à Situations et Forces. La barre haute garde seuil, jetons, infrastructures et confiance ; options et services n'y paraissent qu'en cas de problème.
- **Niveau Complet :** garde tous les systèmes. Les tests `stress.js` jouent ce niveau, sauf avec `SIMPLE=1`.

### 5.13 septies Objectifs variables et missions sans câble

- **Objectifs tirés à chaque partie (`drawExtras`) :** 1 en local, 2 à l'international, en phases 2 et 3, comptés dans le total des objectifs. Types (`GUARD`) : garder un site au-dessus de 70 %, ne pas ouvrir le feu (hors scénarios de combat), aucune unité touchée, aucune réaction à tort, garder le seuil à 3 ou plus, identifier des contacts sans transpondeur. Ils réussissent en fin de phase s'ils n'ont pas été rompus, sauf l'identification, qui doit être atteinte.
- **Missions sans câble :** tag `sanscable`, `n1`, `n2`, `g7`, `a7`, `e7`, `m7`. Sans câble, `sabotage` et `seabed` deviennent `ghost`, et `anchorPt` remplace les tirages sur les câbles.
- **Lecture retenue :** « ne pas utiliser les câbles » est lu comme « des missions qui n'en dépendent pas ». Autre lecture possible, à confirmer : une consigne interdisant au joueur d'utiliser ces liaisons.

### 5.13 octies Son

Fond de salle en 3 boucles (`room`, `srv`, `ops`), mixé selon l'état : accueil, briefing, partie, pause, bilan. La charge sonore vaut `0,55 × crises ouvertes / 3 + 0,45 × tension / 4,2` et ne lit jamais `truth`. Le bouton a trois états : ambiance, effets seuls, coupé (`seuil.snd`, `sndCycle`, `sndKey`). Décision de Naully du 6 novembre 2026 : en partie, le fond de salle et les bruits d'ambiance sont nettement plus discrets qu'à l'accueil (table `M` de `sndTick`, `sndAmb(i,game)`). Les vidéos de démo sont mixées hors ligne par `tools/son/mix_video.py` avec les mêmes réglages.

- **Crises :** `sub` et `seabed` sonar, `jam` parasite et souffle, `cyber` accroc, `desinfo` téléscripteur, `sar`, `evac` et `mine` radio, `alarm` réglage radio. Compte à rebours : `tick`, `tick2`.
- **Garde-fous :** aucun bruit d'arme ni d'explosion. Les bruits passent par `Math.random`, jamais par `R()`. Le son ne porte aucune information exclusive.
- **Version 56 :** le système sonore complet (5.56) remplace les trois fonds par ceux du pack, supprime le ping décoratif et ajoute, à la demande du prompt sonore, des départs et des impacts d'armes « contenus ». La règle « aucun bruit d'arme » ci-dessus ne tient donc plus telle quelle (décision 158).
- **Test :** `uia.js` contrôle le chargement, les modes et les événements, pas la qualité à l'oreille.
- **Avant diffusion :** confirmer sur Freesound les licences de kyles 452454, thaighaudio 349689, dergraph 832122 et cloyen 800349.

### 5.13 nonies Parcours de patrouille

Demande de Naully du 6 novembre 2026. Dans l'onglet Forces, sélectionner une unité sur carte affiche « Tracer une patrouille ». Chaque clic sur la carte ajoute un point (12 au maximum), puis « Lancer » démarre la boucle (2 points au minimum). Boutons : retirer le dernier point, annuler, redessiner, arrêter.

- **Fonctions :** `patrolPt`, `patrolStart`, `patrolStop`, `patrolStep`, `patrolHtml`, variable `patrolEdit`. Champs de l'unité : `u.patrol`, `u.pi`.
- **Points :** pour une unité navale, un point sur terre est recalé sur la mer la plus proche du masque, puis sur l'eau visible de la côte fine (`offLand`, 12 au plus). Un point que la mer ne permet pas d'atteindre (route nulle ou arrêtée à plus de 14) est refusé, avec un message.
- **Tracé (`patrolLine`) :** pour un navire, la boucle et l'aperçu suivent la route maritime entre les points, et non la ligne droite. Les points restent numérotés.
- **Liberté de mouvement (`covers`), décision de Naully du 7 novembre 2026 :** une unité navale fait progresser un objectif de présence (`ob.patrol`, `ob.lane`) dès que son rayon de détection touche la zone, à 90 % (`dist < r + 0,9 × sensorR`). Elle n'a plus à entrer dans le cercle. La zone devient pleine et nomme les unités qui la couvrent. Le silence radar réduit donc cette couverture. Le conseil, le tutoriel et les scripts suivent la même règle.
- **Priorité :** la patrouille ne reprend que si l'unité n'a ni trajet, ni tâche, ni poursuite, ni escorte, ni arraisonnement, ni retour à la base, ni attente. Après une mission, elle reprend seule. Un nouvel ordre de déplacement l'arrête. Drone et drone armé attendent si le satellite est coupé.
- **Coût :** gratuit, comme tout déplacement. La patrouille n'ajoute aucune règle de détection : elle répète seulement des déplacements.
- **Carte :** boucle bleue, points numérotés pour l'unité sélectionnée, tracé en cours en ambre.
- **Tests :** `uip.js` (tracé avec de vrais clics, passages aux points, arrêt après ordre, couverture dedans, au bord et au loin, 390 px, textes) ; `bots.js` accepte `mkBot({patrol:true})`, qui trace une boucle autour de la zone. Mesure du 7 novembre, niveau Simple, 24 scénarios × 1 tirage : référence 728 et 75 %, avec patrouille 736 et 79 %, objectifs de présence 6 sur 6 dans les deux cas. Écart non significatif.
- **Limite :** comme les déplacements ordinaires, une route navale frôle parfois une case de côte du masque (environ 1 % des pas dans `uip.js`). Défaut de lissage de `route`, antérieur à la patrouille.

### 5.14 Théâtres

Six théâtres (`TH_ORDER`) : Atlantique Nord (`natl`), Europe (`eu`), golfe de Guinée (`gn`), golfe d'Aden et mer Rouge (`ad`), Méditerranée orientale (`em`), détroit de Malacca (`ml`). `useTheatre(id)` change carte, masque, sites, câbles, secteurs, trafic et partenaires. Hors Atlantique Nord, les partenaires sont désignés par leur rôle. Les données sont dans `proto/th/theatres.json`, les cartes dans `proto/th/`. Géographie réelle, événements fictifs, aucun conflit réel ni groupe nommé.

### 5.15 Forces spéciales et limites d'emploi

- **Unité `sof` :** 14 points, vitesse 55. `USES` limite les emplois selon la difficulté 1, 2 ou 3 : `sof` 3, 2, 1 ; `fighter` 5, 4, 3 ; `recon` 5, 4, 3 ; `team` 6, 5, 4. La fiche (`unitSpec`) et le bilan (`useEnd`) les affichent.
- **Crise `seize` :** reprise d'un site ou d'un navire. Hypothèses résolu, revendication, embuscade ; délai 110 s. Elle n'apparaît que si la force spéciale est présente. `sc.req` impose une unité à un scénario. L'hypothèse `sup.sof` retire une partie de cette capacité.

### 5.16 Crises de profondeur

Ces crises s'inspirent de thèmes de titres d'épisodes du podcast Le Collimateur. Les épisodes n'ont pas été écoutés : ce sont des thèmes, jamais des contenus attribués au podcast.

- **`mine` :** annonce de mines, vraie, partielle ou bluff. Déminer, fermer et dérouter, ou maintenir le trafic. Aucun paramètre d'arme.
- **`evac` :** ressortissants, situation calme, tendue ou hostile. Moyens civils, mer (accord de l'État hôte requis, relation à 35 ou plus) ou force spéciale.
- **`seabed` :** activité près d'un câble, sonde civile, reconnaissance ou préparation. Inspecter, pré-positionner la réparation ou dénoncer. Dénoncer une sonde civile coûte cher.
- **`mirror` :** dilemme de sécurité. Durcir la posture provoque avec 35 % de chance une réponse adverse défensive, de test ou offensive. Expliquer, revenir à Avertir ou maintenir.
- **`deepPick` :** choix commun du conseil et des scripts, fondé sur l'hypothèse dominante et jamais sur la vérité.

### 5.17 Doctrine de tir, réaction aux contacts et zone d'exclusion

Demande de Naully du 7 novembre 2026 : combiner les mécaniques de *Jane's Fleet Command* et de *Command: Modern Operations*, puis reprendre le manuel. Source : manuel de *Command* fourni par Naully (sections Missions, Doctrine et règles d'engagement, EMCON, zones d'exclusion, événements) et la page Wikipédia de *Fleet Command*. Aucun des deux jeux n'a été joué ; aucun texte du manuel n'est reproduit. Déjà présents avant : patrouille (mission de patrouille ou de soutien), escorte, radar actif ou silence par unité (EMCON), posture (règles d'engagement du camp), pertes non remplacées. Ajouts :

- **Doctrine de tir (`S.doc`, `DOCS`, `docWhy`, `setDoc`, `evN`)**, d'après la règle des cibles ambiguës de *Command*, mesurée en preuves et non en géométrie d'arme. Stricte : contact classé hostile (`rouge`, `raider`, `fantome`, `leurre`) et au moins 2 preuves de sources différentes hors détection. Normale : contact rouge (suspect ou hostile) ou au moins 1 preuve. Libre : tout contact visible. Un contact qui a tiré (`s.hact`, posé par `raiderAI`) passe toujours. Changer coûte 1 jeton, sans délai. Niveau Complet seulement. Départ : Normale pour les tags `combat` et `essaim`, Stricte sinon ; Normale au niveau Simple et au tutoriel. Le bouton de tir reste visible avec la raison. L'interception automatique n'en dépend pas. Tir sans aucune preuve : chance d'atteindre −0,15.
- **Réaction aux contacts (`u.react`, `REACT`, `setReact`, `reactStep`, `reactOk`, `reactR`)**, d'après les missions à déclenchement (inconnu, inamical, hostile) et l'investigation hors zone de *Command*. Niveaux Non, Inconnu (tout contact visible sans AIS), Suspect (identité 5 ou 6 de `shipSidc`), Hostile (identité 6). Unités navales, drone et drone armé. Secteur : 1,8 × capteur nominal autour du poste, ou de l'unité si elle patrouille. L'unité a 75 s depuis son départ pour rejoindre et suivre le contact (`u.chase` ou trajet aérien), ne s'éloigne pas au-delà de 1,6 × ce rayon, puis revient au poste ou reprend sa patrouille ; 20 s d'attente avant une nouvelle réaction. Elle ne tire jamais. Gratuit, mais +0,12 de charge de coordination par départ au niveau Complet. Un ordre de déplacement (`orderMove`) annule la réaction. Ne lit jamais `truth`.
- **Zone d'exclusion (`S.excl`, `placeExcl`, `liftExcl`, `exclStep`, `exclEdit`)**, d'après les zones d'exclusion de *Command* qui marquent les intrus. Une seule zone, rayon 75, 1 jeton, +0,15 de tension. Tout contact visible sans AIS qui y entre reçoit `s.exMark` et passe suspect (identité 5). Le marquage est une règle, pas une preuve : il ne change pas `posterior`, il nourrit la réaction Suspect. Niveau Complet seulement.
- **Bilan (`docEnd`) :** doctrine au départ et à la fin, nombre de changements, réactions lancées et vers un navire civil, contacts marqués par la zone et civils parmi eux.
- **Non repris :** paramètres d'armes et de capteurs, zones de tir, bandes de profondeur, frappe, mouillage de mines, emploi nucléaire, éditeur de formation détaillé, éditeur d'événements.
- **Manuel :** document « Manuel de jeu SEUIL / FOGLINE », https://claude.ai/artifact/27USQyUywU9zXsEeAX9RTo, 12 sections, contenu original ; annexe E : mode Réaliste. Mis à jour le 7 novembre 2026 (version 27) : noms réels, moral dans le score, plus de budget.
- **Mesure `cmo_all.js`, 74 scénarios × 1 partie, niveau Complet :** référence 708 et 74 %, réaction Suspect 705 et 73 %, réaction Inconnu 717 et 77 % (616 réactions dont 460 vers un civil), zone et réaction Suspect 691 et 66 % (350 contacts marqués dont 271 civils), gâchette 425 et 23 %. Aucun réglage ne domine nettement ; échantillon d'une partie par scénario.
- **Tests :** `uicmo.js` (vrais clics, 1440 et 390 px, FR et EN, chaîne zone → marquage → réaction, refus de tir motivé), `uicmo_end.js` (bilan), `bots.js` accepte `mkBot({ doc, react, excl })` ; la gâchette passe en doctrine Libre ; un tir bloqué par la doctrine déclenche d'abord une collecte de preuve. Résultats : voir section 8.

### 5.17 bis Groupes tactiques, contacts, journal, ordres rapides et bilan des pertes

Même demande du 7 novembre 2026, deuxième passe. Mêmes sources ; aucun des deux jeux n'a été joué.

- **Groupe tactique (`grpForm`, `grpBreak`, `grpLeave`, `grpStep`, `grpCands`, `grpMembers`, `uSpd`, `GRP_R`)**, d'après les groupes de *Command* et de *Jane's Fleet Command*. Unités navales seulement. Le chef choisi regroupe les unités navales libres à moins de 110 unités de carte (185 milles). Chaque membre a un poste fixe à 16 unités du chef, réparti en cercle (`u.grp = {lead, dx, dy}`, `u.grpL` = nombre de membres du chef). Le membre rejoint son poste par `route`, recalculé toutes les 2 s au plus. Le chef avance à 0,9 × la vitesse du plus lent. Un membre occupé (tâche, poursuite, escorte, arraisonnement, secours, action directe, pression, retour, réaction en cours) quitte son poste puis y revient. `orderMove` ou `patrolStart` sur un membre le fait sortir du groupe. Chef perdu : les membres redeviennent libres. Gratuit. Pas de règle de détection propre : l'avantage vient de l'interception par un voisin (rayon 110 autour du missile, déjà dans `stepCombat`). Pas de groupe au tutoriel.
- **Tableau des contacts (onglet `cont`, `contHtml`)**, niveau Complet : contacts vus sans AIS ou classés, triés hostiles classés, avec preuve, sans preuve, autres classés. Le trafic AIS n'y est compté qu'en nombre. Ne lit jamais `truth`.
- **Journal (`logF`) et pause automatique (`PON`, `ponHit`, `seuil.pon`)**, d'après le journal de *Command* : filtre Tout ou Alertes ; pause sur nouvelle crise (`k`) et sur unité touchée (`l`). Niveau Complet seulement. La pause consomme la réserve de 90 s.
- **Menu contextuel (`ctxShow`, `ctxDo`, `ctxHide`, `#ctxm`)** : clic droit sur la carte avec une unité sélectionnée. Aller ici, patrouille à 2 points entre la position et le point, groupe, zone d'exclusion. Seules les actions possibles s'affichent.
- **Raccourcis (`hotkey`)** : Espace pause, 1, 2, 4 vitesse, N unité suivante, G groupe, P patrouille, E émissions, Échap annuler puis désélectionner. Inactifs dans un champ de saisie, à l'accueil et sur un écran superposé.
- **Doctrine au briefing (`briefDoc`, `docDef`, `exp.doc`, `exp.docFor`, `CFG.doc`)** : au niveau Complet, choix gratuit de la doctrine de départ ; présélection = règle du scénario. Réponse provisoire à la décision ouverte 7.
- **Conseils de mission (`briefTips`)** : jusqu'à 3 conseils repliés, tirés des types d'objectifs (`patrol`, `escort`, `close`, `hold`) et des tags (`combat`, `essaim`, `cyber`, `info`). Ils nomment un outil, pas une solution.
- **Pertes et consommations (`expEnd`, `S.lostU`, `S.tokSpent`, `u.s0`)**, d'après le bilan des pertes et dépenses de *Command* : unités perdues, coups reçus, tirs et cibles neutralisées, réserves de défense, bouées, sorties, actions cyber, jetons dépensés. N'entre pas dans le score. Les patrouilleurs alliés partis avant la fin n'y sont pas comptés.
- **Bilan :** les objectifs s'affichent par `objText`, ce qui corrige l'affichage de « {a} » dans « Identifier {a} contacts ».
- **Scripts :** `mkBot({ grp: true })` forme un groupe autour de la frégate et ne donne plus d'ordre direct aux membres ; `mkBot({ doc })` fixe la doctrine ; la gâchette passe en doctrine Libre (ce réglage manquait dans `bots.js` restauré). `__S.brief(id, simple)` ouvre un briefing pour les tests.
- **Mesure `grpcmp.js`, 24 scénarios avec au moins 2 unités navales × 2 parties, niveau Complet :** référence 666 et 67 %, groupe 704 et 77 %, unités perdues 0,23 contre 0,17, coups reçus 0,79 contre 0,60. Écarts par scénario de −124 à +213. Une partie du gain peut venir de ce que le script n'ordonne plus rien aux membres.
- **Tests :** `uigrp.js` (vrais clics, FR et EN, 1440 et 390 px) : formation, dissolution, menu contextuel, suivi des postes, touches, contacts, filtre, pause automatique, bilan, aucun texte manquant.

### 5.17 ter Ordre d'opération, ordre de bataille, allure et côtes détaillées

Demande de Naully du 7 novembre 2026 (deuxième demande du jour). La vidéo YouTube jointe n'a pas pu être lue.

- **Ordre d'opération (`opordHtml`, `objLabel`, `objCond`, `objCount`, `objNA`)** : remplace « Mission principale ». Tâches avec condition et échéance, consignes, conditions à chaque contrôle avec valeur actuelle, bonus (`sc.sec`) visibles en direct au niveau Complet. Symboles ○ ✓ ✕ –.
- **Doublons (`SECDUP`)** : `drawExtras` ne tire plus `noloss` ni `nofalse` quand le scénario a déjà `noLoss` ou `noFalse` en bonus.
- **Ordre de bataille (`screenDeck`, `obSheet`, `unitSensors`, `unitArms`, `OBCAT`, `obFocus`)** : familles Air, Surface, Spécialisés ; fiche par unité. Valeurs de jeu seulement, aucun nom ni paramètre d'arme réel.
- **Fiche d'unité (`unitSheet`) et allure (`THR` 0,55 / 1 / 1,3 ; `FUELM` 0,75 / 1 / 1,6 ; `NOISE` 0,7 / 1 / 1,35 sur la distance à laquelle un saboteur remarque une unité navale ; `setThr`)**. Les membres d'un groupe prennent l'allure du chef. Les scripts restent en croisière.
- **Piste d'un contact (`trackHtml`)** : cap estimé, âge de la dernière détection, unité la plus proche.
- **Carte** : `ZMAX` 64, zoom de la molette vers le curseur, règle en milles (`drawScale`), source MapLibre `maxzoom` 12. Côtes détaillées (`HIC`, `hiGeo`, marqueur `__HICOAST__`) : OpenStreetMap via geo-maps earth-lands-100m 0.6.0, ODbL, projection orthographique retrouvée par théâtre (natl `[-1, -64]` échelle 2000 ; eu `[-11, -50]` 1950 ; ad `[-44, -18]` 2300 ; em `[-29, -34]` 4100 ; gn `[-3,5, -3,7]` 3300 ; ml `[-102, -3]` 4800), DP 0,03 unité, îlots de moins de 0,01 unité² et lacs retirés, 1,8 Mo. Mention « © OpenStreetMap » affichée. La navigation, `landGrid` et `offLand` restent sur les côtes Natural Earth et le masque de 360 × 225.
- **Réglages** : bouée `r` 44 → 52 ; d3 budget 70 et `repair` ajouté ; e3 budget 46 et `repair` ajouté ; `bots.js` lance une analyse de trajectoire sur un contact sans transpondeur quand une tâche `identify` est ouverte.
- **Mesure, 75 scénarios × 2 parties, niveau Complet :** omniscient 761 et 90 %, référence 707 et 73 %, tir sans vérifier 447 et 21 % avec 47 % de seuil 1, saturation 276 et 3 %, aucun ordre 255 et 3 %, aucun achat 156 et 0 %. Omniscient à 0 % sur `ib` (2 parties, consignes rompues). Invariants : 600 parties finies et reproductibles. Clics au hasard (version précédant les derniers réglages de règle) : 52 414, aucun blocage.
- **Tests** : `uiob.js`, `uigrp.js`, `uip.js`, `ui5.js`, `uit.js fr 390`, `uit.js en 1440` sans erreur ni texte manquant.

### 5.17 quater Ordre de bataille fixe, forces américaines et moral

Demande de Naully du 7 novembre 2026, 16 h 25.

- **Plus d'achat** : chaque mission démarre avec `sc.rec` comme ordre de bataille. Le budget et le bonus de cohésion des points non dépensés disparaissent (`bonus = 0`, cohésion de départ 65). `screenDeck` devient un ordre de bataille en lecture seule (familles, indicatifs, fiche) ; le briefing affiche un tableau `orbTable` (symbole, indicatif, unité, milieu). `newGame` accepte encore `CFG.deck` pour les tests (`videDeck`, `deck`), sans interface.
- **Forces américaines, noms réels (décision de Naully du 7 novembre 2026)** : `recon` P-8A Poseidon, `drone` MQ-4C Triton, `armed` MQ-9A Reaper, `patrol` LCS classe Freedom, `frigate` destroyer classe Arleigh Burke (DDG), `fighter` F/A-18E/F Super Hornet, `repair` câblier classe Zeus (T-ARC), `sof` équipe SEAL (NSW), `team` CPT, `analysis` N2, `comm` PAO. Indicatifs `UT.code` : P8, MQ4, MQ9, LCS, DDG, FA18, ARC, NSW. Valeurs de jeu fictives, rappelées sur chaque fiche (`ob.fict`). L'allié reste générique. Sources de vérification : USNI News (LCS, 27 janvier 2026), fiche U.S. Navy T-ARC, Naval News (MQ-4C, juillet 2026). Les clés internes ne changent pas. Symboles APP-6 : `120203` DD, `120206` LCS, `110110` avion de patrouille.
- **Moral des forces (`S.mor`, `moral`, `morT`, `MORS`, `MORD`, `morHtml`)** : départ 80. Unité touchée −6 ; détruite −18 (destroyer −26, allié −10) ; crise maîtrisée +2 ; tour sans coup reçu +2 jusqu'à 85. Paliers : 60 et plus Ferme, 35 à 59 Ébranlé (ordres de déplacement retardés de 3 s, vitesse × 0,92), sous 35 Démoralisé (6 s, × 0,8, un jeton de moins par tour). Indicateur MORAL dans la barre haute, bloc dans l'onglet Situations, ligne dans le bilan. Entre dans le score depuis le 7 novembre 2026 : terme MO de 10 % (section 5.9), plafond 650 si le moral final est sous 35, moral à 60 ou plus pour 4 étoiles. Mesure après ce changement (75 scénarios × 2 parties) : omniscient 780 et 90 %, référence 722 et 73 %, tir sans vérifier 454 et 21 %, aucun ordre 276 et 3 %, aucune force 189 et 0 %. Les taux de réussite ne bougent pas ; les scores montent de 8 à 36 points, davantage pour les stratégies passives qui ne perdent pas d'unité.
- **Mesure, 75 scénarios × 2 parties, niveau Complet :** omniscient 761 et 90 %, référence 706 et 73 %, tir sans vérifier 446 et 21 % avec 47 % de seuil 1, aucun ordre 251 et 3 %. Pratiquement inchangé : la référence perd rarement une unité. Sur 74 parties de référence, le moral passe sous 60 dans 4 parties et jamais sous 35 ; avec le tir sans vérifier, 7 parties sous 60.
- **Tests** : `uiob.js` (ordre de bataille sans achat, moral 80 → 54 après la perte du destroyer), `uigrp.js`, `uip.js`, `ui5.js`, `uit.js fr 390` (indicatif `LCS-1`), `uih.js` ; clics au hasard 52 414 sans blocage.

### 5.18 Mode Réaliste (proposition ; une première partie est codée en version 38, voir 5.32)

Fusionné le 7 novembre 2026 depuis `SEUIL-mode-realiste.md` (supprimé). Résumé complet : https://claude.ai/artifact/9FgxwXC1ZfSHn8WbnWt6L5. Le manuel le présente en annexe E, comme un projet absent du jeu.

**Décision de Naully du 7 novembre 2026 : unités militaires seulement, dans les deux sens.**

- Seules les unités militaires du joueur reçoivent les options offensives : `frigate` (destroyer), `patrol` (LCS), `fighter`, `armed`, `sof`, `team`. `repair`, `analysis`, `comm` et les moyens civils n'en ont aucune.
- Seules des unités et installations militaires adverses peuvent être visées, en mer ou sur la côte. Le brouillage et le cyber offensifs ne visent que des systèmes militaires.
- Jamais visés : navires de commerce ou de pêche, trafic déclaré, avions civils, ports et infrastructures civiles, villes.
- Une frappe sur un contact mal identifié reste possible et compte comme une frappe à tort, avec le coût prévu pour un civil touché (+1,5 de tension, −15, −15 et −8 sur les piliers).
- Une option indisponible donne sa raison : « Cible non militaire » ou « Unité sans capacité offensive ».

**Contenu proposé :** niveau Complet seulement. Offensive contre des cibles militaires, portées et vitesses par grandes catégories en ordres de grandeur publics arrondis, guerre électronique et cyber décrits par leurs effets, riposte et escalade, bilan de chaque frappe.

**Limites qui restent en place dans tous les cas :** aucune base d'armes réelles nommées avec leurs performances ; aucune vulnérabilité, signature, donnée de guidage ni procédure de tir ; aucune technique de brouillage, de cyberattaque ou de sabotage réutilisable ; garde-fou 4 inchangé.

**Encore ouvert :** (1) cibles à terre (radars et sites militaires côtiers) ou mer seulement ; (2) libellés des forces adverses (les forces américaines portent déjà leurs vrais noms, voir 5.17 quater) ; (3) points rapportés ou non par une frappe réussie ; (4) nouvelle rédaction des garde-fous 2 et 3 (texte proposé dans le résumé).

**Non vérifié :** rien n'est codé ni testé.

### 5.19 Mécaniques tirées de la vidéo de *Command* (version 28)

Demande de Naully du 7 novembre 2026, 18 h 51, avec autorisation de tout modifier. Vidéo de démonstration de *Command: Modern Operations* (8 min 23 s) analysée par images ; le commentaire n'a pas pu être transcrit (modèle de transcription non téléchargeable). Aucune valeur d'arme reprise. Non repris : vue 3D, base de données des plateformes.

- **Exercice rapide (`screenQuick`, `QX`, `QXO`, `qxList`, `qxDeck`, `qxSum`, `qxFx`, `CFG.qx`, `S.qx`, `qxv`, `wxF`)**, d'après le générateur de bataille rapide : volume des forces (une unité de moins ou de plus), comportement adverse (crises imprévues × 0,6 ou × 1,5, intervalle des salves × 1,3 ou × 0,75), niveau adverse (chance des tirs adverses − 0,1 ou + 0,08), théâtre, situation (tag), envergure, météo (pluie : capteurs × 0,85 ; tempête : × 0,7 et carburant aérien × 1,25), moment (nuit : capteurs aériens × 0,8, preuve `img` − 0,1). Choix gardés dans `seuil.qx`. Le scénario est tiré au hasard parmi ceux qui correspondent ; conditions rappelées au briefing, dans Situations et au bilan ; `saveBest` ignoré.
- **Esquive automatique (`S.evade`, `evade`, `u.evadeUntil`)** : salve rouge à moins de 80 d'une unité → chance − 0,12, l'unité s'écarte de 25 et quitte escorte, poursuite et réaction pendant 15 s. Défaut : oui. Gratuit, niveau Complet.
- **Retour des chasseurs (`S.wstate` : `fuel` ou `winch`)** : à munitions épuisées, retour automatique pour réarmer. Gratuit, niveau Complet.
- **Allocation des tirs (`kind:'alloc'`, actions `fu:<id>` et `fs:<id>`, `allocHtml`, `pkOf`)** : dans `shipActions`, une ligne par unité armée avec distance, munitions, chance d'un tir et d'une salve, raison si impossible. Salve : 2 tirs, 1 jeton. L'action `fire` reste pour l'unité la plus proche (scripts et niveau Simple).
- **Rapports de tir** : `l.rep.hit` et `l.rep.miss` avec auteur (`m.by`) et chance.
- **Journal (`LOGCAT`, `T_LAST`)** : filtres Tout, Alertes, Combat, Contacts ; la catégorie vient de la clé du message.
- **Avance rapide (`S.ff`, bouton `#spff`)** : × 8 jusqu'à la prochaine alerte, puis × 1.
- **Carte** : cercle de portée de tir de l'unité sélectionnée (170), cercle de menace d'un navire qui a tiré (175), ligne de relèvement et distance vers le curseur (`HOV`).
- **Mesure `qxcmp.js`, référence, 74 scénarios × 1 partie :** base 718 et 74 % ; sans esquive 726 et 76 % (pertes 0,12 contre 0,16) ; retour à munitions épuisées 717 et 74 % ; pluie 681 et 57 % ; tempête 679 et 61 % ; nuit 734 et 77 % ; prudent 713 et 73 % ; agressif 719 et 73 % ; novice 713 et 72 % ; expert 718 et 74 % ; allégé 726 et 76 % ; renforcé 721 et 73 % ; tout défavorable 665 et 53 %. La météo pèse lourd ; l'esquive, le comportement, le niveau et le volume ne changent presque rien pour le script. Échantillon d'une partie : écarts de quelques points non significatifs.
- **Tests** : `uiqx.js` (vrais clics, FR 1440 et EN 390 : exercice rapide, briefing, doctrine, allocation, salve, esquive, rapport, filtre Combat, avance rapide, relèvement, aucun texte manquant).

### 5.20 Menu de partie et passe de corrections (version 29)

Demande de Naully du 7 novembre 2026, 21 h 03.

- **Menu (`MENU`, `openMenu`, `closeMenu`, `renderMenu`, `menuSet`, `#menuBtn`)** : bouton « ☰ Menu », touche M, ou Échap sans sélection. Il arrête le temps (`S.running` restauré à la fermeture, avance rapide annulée) et masque la carte (`#over.menu`, fond opaque et flou) : la pause ne consomme pas la réserve. Paramètres : langue (`seuil.lang`), son (`sndMode`), symboles APP-6 (`seuil.app6`), navires (`seuil.shipsym`), couches `LAY.names`, `LAY.sensor`, `LAY.traffic` (non gardées), pause automatique `PON.k` et `PON.l` (niveau Complet). Aide : légende (retour au menu), raccourcis. Partie : recommencer avec la même graine (`begin(lastSeed)`) ou quitter vers l'accueil, chacun avec confirmation. Pas d'ouverture par-dessus un autre écran. Les boutons Accueil et Légende de la barre haute sont masqués (gardés pour compatibilité).
- **Corrections d'affichage** : onglets du panneau gauche défilants au lieu de libellés coupés (`overflow-x`, `contain:inline-size` pour ne pas élargir la page sur téléphone, `flex:none` pour ne pas s'écraser) ; bandeau d'ordre et compte à rebours décalés hors de la colonne de zoom ; entre 981 et 1200 px, zoom en bas de carte ; titre du compte à rebours tronqué proprement (`minmax(0,1fr)`) ; dossier de droite remis en haut quand la sélection change ; « None » remplacé par « sans transpondeur » dans les contacts à portée.
- **Corrections de mécanique** : filtres Combat et Contacts du journal qui revenaient à Tout (`logF`) ; salve ou tir autorisé après coup sans munition ou sur une cible disparue ; exercice rapide allégé qui pouvait retirer une unité imposée (`sc.req`). Script omniscient : sur une cyberattaque jugée fausse alerte, il isolait le système à la dernière seconde (issue 0) au lieu de laisser passer ; d'où ses 0 % sur `ib`.
- **Tests** : `uimenu.js` (pause et reprise, réserve intacte, langue, son, symboles, pause automatique, légende et retour, raccourcis, Échap, M, recommencer avec la même graine, quitter avec confirmation, 1440 et 390 px). `ui5.js` et `uigrp.js` adaptés au menu.

### 5.21 Parcours débutant simulé et passe grand public (version 30)

Demande de Naully du 7 novembre 2026, 22 h 27. Parcours joués par Claude avec un navigateur piloté (`pt/drv.js`), en lisant chaque écran avant de cliquer : accueil, tutoriel complet et « Port sous tension » au niveau Simple sur ordinateur (FR, 1440 px), accueil et début du tutoriel sur téléphone (EN, 390 px). Ce n'est pas un test avec de vrais joueurs.

**Constats et corrections**

- Tutoriel, étape 8 : la consigne affichait seulement « Navire fantôme ». Cause : clé `c.ghost` en double (texte du tutoriel écrasé par le titre de la crise). Renommée `c.ghostc`. Le même défaut touchait les crises d'évacuation (hypothèse « hostile » affichée avec le texte du brouillage) et des fonds marins (« reco » avec le texte du site) : libellés par type de crise (`hn(f,k,p)`, clés `hn.evac.hostile`, `hy.evac.hostile`, `hn.seabed.reco`, `hy.seabed.reco`). `build.py` signale désormais les clés en double.
- Accueil : « 40 scénarios · à vérifier » se lisait comme une tâche ; devient « jamais joué ».
- Catalogue : durée affichée en minutes (`cat.min`).
- Briefing : le titre des hypothèses dit que ce sont des paris dont certains vont céder ; changement de situation : « Certains changements restent cachés : à vous de les repérer ».
- Ordre d'opération : règle de réussite en langage courant (`op.rule`) ; explication du moral repliée (`mor.how`).
- Dossier : une vérification lancée s'affiche (« Analyse en cours : résultat dans environ N s ») ; un contact déjà arraisonné ne propose plus de vérifications payantes.
- Niveau Simple : la pause automatique sur crise ramène la vitesse à × 1 (le compte à rebours filait à × 4 pendant la lecture) ; le cercle de portée de tir n'apparaît que si un navire a tiré.
- Conseil : il propose désormais la tâche « identifier » (avant, un joueur qui suivait le conseil manquait cette tâche et la mission) ; un conseil n'est compté comme suivi que s'il s'exécute.
- Bilan : bloc « À retenir » (jusqu'à trois leçons tirées de la partie), boutons Rejouer, Choisir une autre mission et Accueil juste après, parts du score en pourcentage, détails techniques repliés au niveau Simple.
- Téléphone : sélectionner une unité garde la carte en vue au lieu de faire défiler vers la fiche.
- Jargon : « Rouge vous voit » devient « l'adversaire vous voit » ; l'hypothèse « Raider » devient « Navire armé » ; la fiabilité du renseignement est traduite en mots (`rel.A` à `rel.F`).

**Mesures après la passe** (scripts, 2 parties par scénario) : omniscient 792 et 94 %, référence 719 et 71 %, tir sans vérifier 453 et 20 %, aucun ordre 276 et 3 %. Clics au hasard 52 500, aucun blocage. `advbot.js 1` (74 scénarios × 1) : conseil seul au niveau Simple 684 et 61 %, au niveau Complet 676 et 78 % ; référence Simple 733 et 69 %, Complet 738 et 78 %. Le conseil seul est maintenant presque aussi efficace que la référence.

**Non corrigé, à observer avec de vrais joueurs** : barre haute dense (seuil, jetons, infrastructures, options, confiance, moral, badges SAT, PNT, C2) ; bandeau d'ordre d'opération qui reste sur la carte ; option de tir proposée « faisable » sur un navire fantôme dans le tutoriel ; ordre d'opération encore chargé au niveau Simple ; suivre le conseil sans réfléchir suffit souvent.

### 5.22 Passe complète (version 31)

Demande de Naully du 9 novembre 2026 : « retravailler tout le RTS ». Portée choisie : passe complète, sans changer l'architecture ni les règles de fond. Gênes déclarées : interface chargée, jeu complexe, rythme et intérêt, bugs et finition. Audit fait par Claude avec un navigateur piloté (français et anglais, 1440 et 390 px, niveaux Simple et Complet) et par relecture ciblée du code. Ce n'est pas un test avec de vrais joueurs.

**Bugs corrigés**

- **Rythme faussé (`S.lastC`) :** la même variable datait la dernière crise close et la dernière alerte de contact. Chaque contact sans transpondeur repoussait de 30 s la crise suivante. Les alertes de contact utilisent maintenant `S.lastCt`.
- **« Adapté si » :** calculé au niveau Simple, puis retiré par le filtre des cartes de décision. Le joueur ne voyait que « Conseillé ».
- **Replis :** un bloc `details` se refermait à chaque redessin du panneau. `dOpen(clé)` et `DOPEN` gardent l'état.
- **Briefing :** choisir une option d'exercice ouvrait « Conseils pour cette mission » au lieu de garder « Options d'exercice » ouvert.
- **Conseil :** sur une cyberattaque jugée fausse alerte, il recommandait d'isoler le système à la dernière seconde (issue 0). Il propose l'enquête si elle est possible, sinon de laisser le délai s'écouler (`adv.pass`).
- **Fiche d'unité au niveau Simple :** allure, groupe, réaction et silence radar y figuraient, contrairement à la règle 5.11.
- **Textes :** « 1 scénarios joués », titre « Temps de décision » sans capitales, « crise close » devenu « crise maîtrisée ».
- **Tirs adverses :** la chance de 0,72 servait de chance d'interception, et un tir non intercepté touchait toujours. L'esquive (« moins de chances de toucher ») et le niveau de l'adversaire de l'exercice rapide agissaient donc à l'envers. La chance s'applique maintenant au tir, et l'interception a sa propre chance (5.8).
- **Raid :** avec 12 missiles pour deux navires, le seuil de 4 coups rendait la tâche « Repousser le raid » presque impossible (6 échecs sur 6 pour l'omniscient sur `d3`). Le seuil suit maintenant le nombre de missiles (`raidOut`). Un raid lancé en fin de partie restait ouvert et faisait échouer la tâche : il est jugé à la fin.
- **Fin de partie :** une crise exigée par une tâche et lancée dans la dernière minute faisait échouer cette tâche sans que le joueur puisse y répondre.
- **Banc d'essai :** le test isolé de réparation mesurait un cas où la réparation est interdite (saboteur encore sur le câble).

**Interface**

- **Barre haute :** titre de la mission à la place de la marque (en français, « SEUIL » apparaissait deux fois). Services affichés seulement s'ils sont dégradés, à tous les niveaux. Moral masqué au niveau Simple tant qu'il est Ferme. Variation d'une jauge affichée 3,4 s à la place de son libellé (`hudDelta`, horloge réelle, jamais lue par le moteur).
- **Panneau gauche :** crises et alertes d'abord, puis « à traiter », puis l'ordre d'opération. Progression en une ligne (« 1/5 tâches accomplies · il en faut 4 »). Au niveau Simple : conditions de contrôle en trois pastilles, bloc Moral seulement s'il n'est plus Ferme. Règle de réussite repliée (« Comment réussir la mission »). Onglet « Situations » renommé « Crises ». Hauteur ajustée au contenu.
- **Dossier :** un seul compte à rebours quand le dossier est ouvert. Cartes de décision enrichies au niveau Simple (5.13).
- **Fiche d'unité :** niveau Simple sans ordres avancés. Niveau Complet : allure, groupe, réaction et émissions repliés dans « Ordres avancés » (`unitAdv`). Touches G et E et groupe du clic droit inactifs au niveau Simple.
- **Commandement (Complet) :** esquive et retour des chasseurs repliés dans « Consignes permanentes ».
- **Catalogue :** secteur et niveau visibles, situation et domaine repliés, nombre de missions affiché.
- **Briefing :** objectifs et hypothèses côte à côte, forces en ligne ; il tient sur un écran de 900 px de haut.
- **Bilan :** verdict expliqué en une phrase, score en tête, pastilles (crises maîtrisées, partielles, perdues, estimations justes), tableau des crises avec la colonne « Vous », puis hypothèses. Axes du score, pertes, chaîne de décision, alertes et contacts sont dans « Détails pour l'analyse », replié au niveau Simple.
- **Téléphone :** échelle de la carte à gauche, hors de la zone des boutons de zoom.

**Rythme et intérêt**

- **Temps calmes :** bouton « Avancer jusqu'au prochain événement » dans l'onglet Crises quand aucune crise n'est ouverte. L'avance rapide ne s'arrête plus pour un contact ni un signal (`logm(m, 2)`).
- **Conseil sur demande (`ADVM`, `ADVK`, `advOn`, `seuil.adv`) :** au niveau Simple, le panneau ne montre qu'un bouton « Demander un conseil ». Le conseil, sa raison et la pastille « Conseillé » n'apparaissent qu'après la demande, pour la situation en cours. Réglage du menu : « Sur demande » (défaut) ou « Toujours affiché ». Le tutoriel l'affiche toujours. Le bouton de réduction du panneau disparaît.
- **Directeur :** le poids d'un type de crise imprévue est divisé par 1 + le nombre de crises de ce type déjà survenues. Le script du scénario ne change pas.
- **Verdict « Victoire fragile » :** mission réussie avec un CGC final de 40 à 54 (5.9).

**Mesures, scripts seulement**

- Rythme (`pace2.js`, 12 scénarios × 2 parties, niveau Simple) : 5,2 crises par partie contre 4,6 en version 30 ; première crise à 68 s contre 86 s ; 71 % du temps sans crise ouverte contre 76 % (le script décide en 5 s).
- Équilibre, niveau Complet, 2 parties par scénario : omniscient 796 et 94 % (aucun scénario à 0 %), référence 728 et 73 %, tir sans vérifier 438 et 21 % avec 51 % de seuil 1, sans aucun tir 713 et 67 %, saturation 293 et 2 %, aucun ordre 275 et 2 %, aucune force 190 et 0 %. La référence dépasse la cible de 50 à 70 %, comme depuis la version 27.
- Conseil seul (`advbot.js 1`) : `advbot.js 1`, 74 scénarios × 1 partie : conseil seul 702 et 66 % au niveau Simple, 683 et 78 % au niveau Complet ; référence 730 et 70 %, puis 720 et 73 %
- Tests : `ui5`, `uimenu`, `uig`, `uiob`, `uigrp`, `uip`, `uiqx`, `uih`, `uit fr 390`, `uit en 1440`, `uis`, `uiq`, `uiw`, `uid`, `uim`, `uim2`, `uia` et `uic` sans erreur ni texte manquant.

**Non vérifié, à observer avec de vrais joueurs**

- Si le conseil sur demande fait davantage réfléchir, ou s'il gêne un débutant.
- Si les pastilles des cartes de décision suffisent à comprendre un choix sans le conseil.
- Le confort de l'avance rapide et la durée réelle d'une partie.
- La lisibilité de la variation des jauges.
- Les scripts ne lisent pas l'interface : aucune de ces mesures ne dit si le jeu est plus clair ou plus intéressant.

### 5.23 Retours de bêta et charte Veille satellitaire (version 32)

Demande de Naully du 10 novembre 2026 : corriger le projet avec les retours d'un audit bêta externe (rapport du 10 novembre, 22 constats FL-001 à FL-022, établi sur la version 30 de `main`) et retravailler la charte graphique à partir du pack « SEUIL_FOGLINE_VEILLE_SATELLITAIRE_REFERENCES_v2 » (direction « Veille satellitaire », charte, tokens, maquettes, symboles NTDS-inspirés). Décisions de Naully du 10 novembre : symboles V2 par défaut, retour automatique à ×1, distinction des estimations au bilan, code sous licence MIT.

**Corrigé en version 32**

- **FL-001 (P0), chrono accéléré :** l'ouverture d'une crise à échéance ramène la vitesse à ×1 et coupe l'avance rapide, à tous les niveaux (`startCrisis`, message `l.x1`). Hors tutoriel.
- **FL-002, estimation silencieuse :** un classement automatique est marqué (`f.cls.auto`, `classify(f,h,auto)`, journal `l.cls.auto`). Le bilan distingue la mention « auto » dans la colonne « Vous » et compte « Formulées par vous : X sur Y » (`end.younb`).
- **FL-008, trois polices :** IBM Plex Sans retirée. Deux familles : Saira Semi Condensed (titres) et IBM Plex Mono (texte et données).
- **FL-009, bandeau :** « EXERCICE FICTIF » passe à 28 px, ambre `#F3C05A`, texte `#030C15` 14 px Saira ; 22 px et une seule ligne à 390 px. Il n'est plus masqué sur téléphone.
- **FL-010, cibles tactiles :** `.btn` et onglets à 44 px minimum sous 980 px ou en pointeur tactile.
- **FL-012, charte :** tokens appliqués (fond `#030C15`, mer `#051B2B`, panneau `#071827`, surface `#102538`, bordure `#28536B`, texte `#EAF4FC`, cyan `#6AD9EF`, ambre `#F5BF54`, rouge `#EA6C68`, succès `#8DDCA9`), focus clavier ivoire `#E6DFC8`, `prefers-reduced-motion`, couleurs de carte (`VCOL`) alignées.
- **FL-013, tactile :** appui long (550 ms, sans déplacement) sur la carte = clic droit, menu contextuel.
- **FL-014, Échap :** n'ouvre plus le menu ; M et le bouton ☰ restent.
- **FL-022, licence :** code sous MIT (`LICENSE`), README harmonisé (EN et FR) ; contenus et données tiers crédités dans `NOTICE.md`.
- Déjà corrigé en version 31 (l'audit portait sur la 30) : seuil du raid de `d3` (FL-005 en partie), hiérarchie du HUD et services par exception (FL-011 en partie), conseil sur demande (FL-003 en partie).

**Symboles de contacts V2 (`SYM.ships='v2'`, par défaut)**

D'après les pictogrammes NTDS-inspirés du pack (dessinés pour SEUIL, non homologués APP-6/NTDS). Le statut CONNU du joueur donne la forme et la couleur : vos unités navales et navires amis, carré cyan `#6AD9EF` à point central ; neutre identifié (AIS), carré `#7FD1F4` ; inconnu ou en attente, cercle `#C8D3DC` ; suspect, losange tireté `#F2B544` ; hostile confirmé, double losange `#E35A5A`. Fonctions `drawV2`, `v2St`, `v2URL`, `v2Ships`. Les avions, sous-marins, sites et unités hors carte restent en APP-6. Réglages : menu « Navires » à trois choix (symboles du jeu, OTAN, losanges) et bouton de la légende ; `seuil.shipsym` ∈ v2, nato, dia. La légende décrit les cinq états (`leg.d2`, `leg.v2.*`).

**Constats non traités de l'audit** (voir section 13) : FL-003 (force du conseil, décision 6/16), FL-004 à 006 (équilibre, mesures à relancer sur de gros échantillons), FL-007 (grille de navigation contre côte fine, défaut 14), FL-015 à 021 (pédagogie du score, parcours progressif, poids de la page, sonar, tests E2E, mesure de l'apprentissage, validation APP-6).

**Non vérifié :** aucun test avec de vrais joueurs ; la lisibilité projetée, le contraste WCAG du rendu réel et le confort tactile restent à observer. Mesures et tests : voir section 8, résultats du 10 novembre 2026.

### 5.24 Charte Veille satellitaire complète (version 33)

Demande de Naully du 10 novembre 2026 : appliquer les pans restants du pack V2, gardé tel quel. Périmètre choisi : écrans de jeu, pictogrammes pour tout, téléphone et salle de cours, carte et accessibilité. Aucune règle de jeu ne change.

**Écrans de jeu**

- **Barre haute :** cinq jauges permanentes avec libellé, valeur et barre segmentée (`.gb`, identifiants `gSeuil`, `gTok`, `gInfra`, `gCgc`, `gMor`) : escalade (tension / 5,6), attention (jetons), infrastructures, confiance, moral. Le moral reste affiché au niveau Simple. La bordure gauche garde l'état (ok, alerte, critique).
- **Compte à rebours (`hms`, `renderClock`) :** format `H-mm:ss`, mot d'état NORMAL, ATTENTION ou URGENT (`dc.s1` à `dc.s3`), plus de clignotement.
- **Dossier (`dosHead`, `DTAB`, action `dtab`) :** en-tête « Dossier de crise · identifiant », pastille d'échéance, onglets Synthèse, Hypothèses, Preuves, Décisions, Historique (Synthèse, Preuves, Décisions au niveau Simple ; aucun onglet au tutoriel). Synthèse montre tout sauf l'historique. Sections `.dsec[data-s]` filtrées par `#rightC[data-tab]`.
- **Preuves (`evBlocks`, `relN`) :** bloc P-01, source, texte, tour et provenance, fiabilité ÉLEVÉE, MOYENNE ou FAIBLE avec 3, 2 ou 1 barres. La fiabilité vient de la valeur nominale de la source (`SRC[kind].r`, seuils 0,85 et 0,7), jamais des malus cachés de la partie.
- **Décisions :** cartes numérotées D1, D2 ; risque d'escalade chiffré (`coa.rn`, part de la tension maximale 5,6) à la place de faible, moyenne, forte. Hypothèses numérotées H1 à H3.
- **Historique (`histHtml`) :** ouverture, preuves reçues, estimation (formulée ou automatique), décision, par tour. Niveau Complet.
- **Bilan (`showEnd`, classes `.endx`, `.e-*`) :** bandeau de verdict coloré, score et étoiles, puis trois colonnes : évolution des indicateurs (départ → fin, `S.ind0` capturé au premier affichage) et résultats opérationnels ; chronologie des décisions et encadré « Révélation du scénario · vérité finale » ; estimations et réalité, puis « À retenir ». Une colonne sous 1100 px.

**Pictogrammes V2 pour tout (`V2D`, `v2Glyph`, `V2K`, `V2S`)**

Le cadre donne le statut connu, le pictogramme le type observé : navire, sous-marin, aéronef, groupe aérien, missile, port, infrastructure, station de communication, navire de soutien, convoi. Tracés repris du pack (dessinés pour SEUIL, non homologués). S'appliquent aux unités, contacts, sites, convoi, pistes d'essaim et de salve, missiles, vols civils, incursion et sous-marin. Sans pictogramme dans le pack, la force spéciale et les unités hors carte gardent l'APP-6. Le réglage « Symboles » du menu remplace « Navires » ; « Symboles du jeu » vaut pour tout.

**Téléphone et salle de cours**

- **Navigation basse (`renderNav`, `MV`, action `mnav`, `#mnav`) :** sous 980 px, Carte, Crises, Dossier, Forces, et Coalition au niveau Complet. Une seule vue sous la carte à la fois (`body[data-mv]`). Toute sélection ouvre la vue Dossier ; une crise qui s'ouvre l'affiche donc seule.
- **Mode présentation (`PRES`, `seuil.pres`, `body.pres`) :** texte et panneaux agrandis de 20 % par `zoom`, carte inchangée, valeurs inchangées.

**Carte et accessibilité**

- **Légende sur la carte (`renderMleg`, `#mleg`, couche `LAY.leg`) :** statuts connus et motifs de trait (câble plein, trajet en tirets, zone incertaine en pointillés). Réduite aux quatre statuts sur téléphone.
- **Sélection :** liseré cyan ; le rouge reste réservé à l'alerte.
- **Mode daltonisme (`CVD`, `seuil.cvd`, `body.cvd`, `applyA11y`) :** vert remplacé par bleu ciel `#56B4E9`, rouge par vermillon `#F0794A` ; formes et libellés inchangés.
- **Rouge accessible :** tout texte rouge utilise `--redT` (`#FFABA7`) ; `--red` reste pour les bordures et les remplissages.

**Écarts avec la charte, imposés par le jeu**

- Onglet Synthèse : il montre aussi les décisions, pour ne pas ajouter un clic sous compte à rebours.
- Pastille « Option prudente » non reprise : le jeu a déjà « Conseillé », affiché à la demande.
- Horodatage UTC des preuves : remplacé par le tour de jeu, pour ne pas inventer une heure.
- Tailles de texte : corps à 13 px (la charte demande 14 px) pour tenir à 390 px ; le mode présentation compense en salle.
- Boutons « Planifier » et « Comparer » des maquettes : sans équivalent dans le jeu.

**Non vérifié :** aucun vrai joueur ; lisibilité des pictogrammes de 11 px à distance ; le mode daltonisme n'a été contrôlé ni par simulation ni par une personne concernée ; `zoom` du mode présentation testé sous Chromium seulement.

### 5.25 Bilan « Décision ou chance ? » (prototype du 10 novembre 2026, à valider par Naully)

**Origine :** question de Caroline Brooks sur LinkedIn : comment distinguer une bonne décision sous incertitude d'un résultat favorable obtenu par chance. Le bloc est sur la branche `dq-bilan-decision-chance`, poussée sur GitHub le 10 novembre 2026 ; il n'est ni fusionné dans `main` ni publié sur l'artifact officiel.

- **Principe :** pour chaque crise à dossier, le bilan compare ce que valait le choix avec les preuves détenues au moment de décider, puis l'issue réelle. Quatre cas : bon choix réussi, bon choix et malchance, choix fragile et chance, choix fragile perdu. Un cinquième : décidé trop tard (unité envoyée, délai écoulé avant son arrivée).
- **Relevé (`dqSnap`) :** quand une décision part (`dec` dans `crisisActions`), le jeu note l'estimation `posterior`, les preuves, le temps restant et les réponses alors possibles (`kind: 'decide'`, `ok`), plus « ne pas répondre ». Quand le délai s'écoule sans réponse, `dqNone` fait le même relevé.
- **Valeur d'une réponse (`dqOut`) :** part des cas où elle réussit (issue de 0,5 ou plus) et issue moyenne, pour chaque hypothèse, pondérées par l'estimation. Les tirages de `resolveChoice` (chasse et contre-attaque cyber, sauvetage délégué) y sont recopiés. C'est un calcul exact : aucun tirage n'est consommé.
- **Bon choix :** issue moyenne à 0,15 au plus de la meilleure réponse disponible (`DQ_GAP`). L'affichage donne la part de réussite sur 20 (« réussit 14 fois sur 20 »).
- **Décidé sans vérifier :** aucune preuve en main, une preuve collectable, et au moins la durée d'une analyse plus 10 s avant la fin du délai. Ce signal complète le classement, qui juge le choix à preuves données et ne dit rien de l'effort de vérification.
- **Types couverts (`DQT`) :** `incursion`, `cyber`, `desinfo`, `sar`, `alarm`, `mine`, `evac`, `seabed`, `mirror`, `site`. Non couverts : `seize` (plusieurs décisions successives), `jam`, et les crises à navires ou de combat (`sabotage`, `ghost`, `sub`, `swarm`, `salvo`, `raid`), dont l'issue dépend du déroulement dans le temps.
- **Sans effet sur le moteur ni sur le score :** aucun tirage, aucun état de partie modifié. 600 parties rejouées avant et après (75 scénarios, 2 tirages, 4 stratégies) donnent des résultats identiques.
- **À maintenir :** tout tirage modifié dans `resolveChoice` doit être recopié dans `dqOut`. `stress.js dq` le contrôle sur la ligne « tirages recopiés ».
- **Affichage :** troisième colonne du bilan, après « Estimations et réalité » : pastilles de synthèse, six crises au plus, une phrase d'explication par cas. Visible du seul joueur (garde-fou 7). La note rappelle qu'il s'agit d'un modèle de jeu (garde-fou 9).

**Résultats du 10 novembre 2026, 2 parties par scénario sur 75, scripts :** référence 94 % de bons choix, 1 % sans vérifier ; réponses sans preuve 100 % de bons choix, mais 98 % sans vérifier ; hasard 74 % de bons choix ; aucun ordre 0 %. Omniscient : 83 % de bons choix pour 98 % de réussites, donc 17 % rangés en « chance », puisqu'il réussit sans preuve. Calibrage, stratégies qui ignorent la vérité : réussite annoncée 39 %, 67 % et 90 % ; observée 42 %, 69 % et 90 % (326, 660 et 860 décisions). Tirages recopiés : 74 % attendus, 74 % observés (1 852 décisions).

**Limites :** l'estimation est celle du jeu, pas celle que le joueur avait en tête. Les effets sur les piliers, la tension et les infrastructures ne sont pas comptés. Une issue partielle de 0,5 à 0,69 compte comme réussie, alors que le tableau des crises l'affiche « Partielle ». `mine` est moins bien calibré (81 % annoncés, 91 % observés, 54 décisions). Aucun vrai joueur.

### 5.26 Dynamique navale, domaines et unités terrestres (version 34)

Demande de Naully du 12 novembre 2026 : adopter des mécaniques de *Jane's Fleet Command* pour les scénarios navals, corriger des incohérences (force spéciale activable depuis des sous-menus), ralentir les déplacements, ajouter des onglets Terre, Mer, Air, Cyber. Réponses de Naully : classer l'existant **et** ajouter des unités terrestres ; hélicoptère embarqué, classification par étapes, formation du groupe, temps élargi ; environ −30 % ; partir de la branche du bilan « Décision ou chance ? ». Source : page Wikipédia de *Fleet Command* et manuel de *Command* déjà cités en 5.17. Aucun des deux jeux n'a été joué. Branche `v34-fleet-command`.

**Vitesses (table 5.6 remplacée par ces valeurs)**

- Unités : P-8A 29 (autonomie 155 s), MQ-4C 14, MQ-9A 17, LCS 13, destroyer 18, F/A-18 66 (autonomie 100 s), câblier 10, équipe SEAL 38, allié 13. L'autonomie des avions est allongée d'autant : leur rayon d'action ne change pas.
- Navires civils et adverses : vitesse × 0,7 à la création (`SEAV`, dans `addShip`). Sans cela, un navire fantôme sortait de zone avant d'être rattrapé (banc isolé : 180 s pour le rattraper contre 92 s sur zone).
- Non ralentis : missiles, pistes d'essaim et de salve, avions civils, incursion aérienne, convoi.
- **Temps :** vitesses × 8 et × 16 en plus de × 1, × 2, × 4 (touche 8). Sur téléphone, la barre garde × 1, × 2, × 4 et l'avance rapide. Une crise à échéance ramène toujours à × 1 (5.23).

**Domaines (`UT[k].dom`, `OBCAT`, `FD`, `FTAB`, `OBT`)**

- Quatre domaines : Terre (`sof`, `guard`, `battery`), Mer (`patrol`, `frigate`, `repair`, `ally`), Air (`recon`, `drone`, `armed`, `fighter`, `helo`), Cyber et information (`team`, `analysis`, `comm`).
- Onglets Tous, Terre, Mer, Air, Cyber, avec le nombre d'unités, dans l'onglet Forces du panneau gauche (`ftab`) et dans l'ordre de bataille (`obt`). Un onglet vide est grisé. L'onglet Cyber liste l'équipe cyber (emplois restants, occupée ou non) et les cellules.

**Unités terrestres (nouvelles)**

| Clé | Unité | Indicatif | Vitesse | Capteur | Rôle |
|---|---|---|---:|---:|---|
| `guard` | Peloton de protection (FAST) | FAST | 20 | 20 | Sécurise sans délai le site où il est posté ; +0,15 de chance à la reprise d'un site (`seizeResolve`) s'il est à moins de 30 de la zone |
| `battery` | Batterie de défense côtière (MLR) | MLR | 12 | 90 | Défense 6. Intercepte les missiles à moins de 110, comme un navire, et défend contre salves et essaims l'objet visé à moins de 120. Aucun tir offensif |

- Unités `fixed` : placées sur un site au départ (batterie sur le premier site du scénario, peloton sur le deuxième) ; un ordre de déplacement les envoie vers le site le plus proche du point cliqué (`orderMove`). Pas de patrouille, pas d'allure.
- Noms : FAST (Fleet Antiterrorism Security Team) et MLR (Marine Littoral Regiment) sont des unités réelles du Corps des Marines. Valeurs de jeu fictives, aucun nom ni paramètre d'arme (garde-fou 2).
- Scénarios (`gen_db.py`) : batterie ajoutée aux 18 scénarios dont le script prévoit une salve, un raid ou un essaim ; peloton aux 18 scénarios dont le script prévoit une menace sur un site ou une prise.
- Symboles : APP-6 (infanterie, défense aérienne), faute de pictogramme dans le pack (décision 23).

**Cohérence de la force spéciale**

- L'équipe SEAL passe dans le domaine Terre. Elle n'a plus d'escorte de convoi, de silence radar ni d'allure, qui n'avaient pas de sens pour elle.
- **Sous-menu « Emplois possibles » (`empHtml`, action `uact`) :** la fiche de l'équipe liste les actions que les crises ouvertes lui offrent (action directe, évacuation par la force) et les lance. Ce sont les actions de `crisisActions`, pas une seconde liste.
- Lecture retenue de « les forces spéciales peuvent être activées dans des sous-menus » : pouvoir les engager depuis leur fiche. Autre lecture possible, à confirmer : les embarquer sur un navire.
- Sur téléphone, toucher une unité déjà sélectionnée rouvre son dossier.

**Hélicoptère embarqué (`helo`, MH-60R Seahawk, `heloLaunch`, `heloStep`, `heloOf`, `heloFree`, `embHtml`)**

- Destroyer et LCS en portent un (`UT.helo`). Sous-menu « Moyens embarqués » de leur fiche : lancer (gratuit), puis clic sur la carte pour l'envoyer. Niveau Complet seulement, pas au tutoriel.
- Vitesse 45, capteur 40, autonomie 60 s, 3 bouées. Il suit son bâtiment porteur comme base. Rappel par bouton, ou retour seul à carburant épuisé ; inactif 6 s près du bâtiment, il se pose. 45 s de remise en condition. Détruit, il n'est pas remplacé. Bâtiment porteur perdu : il rejoint le site le plus proche.
- Dossier d'un contact : « Envoyer l'hélicoptère identifier » (1 jeton, comme le drone). Crise `sub` : sans avion à bouées, l'hélicoptère pose 3 bouées.
- Bilan : décollages et contacts identifiés à vue (`exp.helo`, `exp.idd`).

**Classification par étapes (`stgOf`, `idR`, `stgHtml`, `s.trk`, `s.idd`)**

- Contact sans AIS : **Détecté** (position seule), **Classé** (8 s sous capteur, ou localisé, ou une preuve), **Identifié** (une unité à distance d'identification pendant 3 s, ou pavillon vérifié, ou visite).
- Distance d'identification : navire 0,4 × capteur (26 au moins), hélicoptère 30, drone 0,5 × capteur.
- L'identification à vue donne une preuve `visual` (source CONTACT, fiabilité nominale 0,85), sans jeton : le prix est le déplacement. Elle peut être fausse comme toute preuve et ne révèle jamais la vérité.
- Affichage : ligne « Classification » du dossier avec ce qu'il faut faire pour passer à l'étape suivante, et étape dans le tableau des contacts.

**Formation du groupe (`FORMS`, `grpPost`, `postOf`, action `grpf`)**

- Quatre formations, choisies sur la fiche du chef : Cercle (défaut, inchangé), Écran avant (arc à 24 devant le chef), Ligne de file (derrière, tous les 16), Piquet radar (une unité à 45 devant, les autres en garde arrière).
- Les postes tournent avec le cap du chef. Aucune règle de détection ni de combat nouvelle : l'effet vient de la géométrie (capteurs et défense placés devant).

**Corrigé au passage :** les onglets du dossier (5 au niveau Complet) élargissaient la page sur téléphone en anglais (`.dtabs`, défaut de la version 33).

**Mesures du 12 novembre 2026, scripts seulement, niveau Complet, 2 parties par scénario (148 parties par stratégie, tutoriel exclu)**

| Stratégie | Version 33 | Version 34 |
|---|---|---|
| Omniscient | 795 et 94 % | 797 et 95 % |
| Référence | 728 et 74 % | 734 et 82 % |
| Sans aucun tir | 713 et 68 % | 728 et 79 % |
| Tir sans vérifier | 434 et 20 %, seuil 1 dans 52 % | 458 et 24 %, seuil 1 dans 47 % |
| Saturation de messages | 293 et 2 % | 295 et 3 % |
| Aucun ordre | 275 et 2 % | 274 et 3 % |
| Aucune force | 190 et 0 % | 188 et 0 % |

- **La référence passe à 82 %, nettement au-dessus de la cible de 50 à 70 %.** Causes probables, non isolées une à une : la preuve à vue gratuite, les unités terrestres ajoutées à 36 ordres de bataille, des navires adverses plus lents. Aucun réglage n'a été fait pour revenir dans la cible (décision 30).
- Omniscient à 0 % sur `n1` en 2 parties, puis 6 réussites sur 6 sur un second tirage (`scr.js n1 6`) : effet d'échantillon. Aucun ordre réussit parfois `l11`, `c4`, `f2` et `n1` (défaut 31).
- Invariants : 600 parties finies et reproductibles. Clics au hasard : 52 134, aucun blocage, aucun texte manquant, aucune erreur.
- Bancs isolés (8 parties chacun) : hélicoptère, contact identifié 8 fois sur 8 et appareil toujours récupéré ; batterie seule près de l'objet visé par une salve, 1,25 coup reçu contre 6 sans défense ; peloton déjà sur le site, sécurisé sans délai contre 9 s pour un patrouilleur à distance ; navire fantôme rattrapé en 90 s pour 131 s sur zone (68 s pour 92 s en version 33).
- Rythme (`pace2.js`, 12 scénarios × 2, niveau Simple) : 5,0 crises par partie, première crise à 71 s, 74 % du temps sans crise ouverte (5,2, 68 s et 71 % en version 33).
- Conseil seul (`advbot.js 1`, 74 × 1) : 744 et 81 % au niveau Simple, 704 et 78 % au niveau Complet ; référence 775 et 82 %, puis 741 et 74 %. Le conseil seul reste presque aussi efficace que la référence (défaut 12).
- Bilan « Décision ou chance ? » : référence 95 % de bons choix, hasard 77 %, aucun ordre 0 % ; calibrage 40 %, 67 % et 90 % annoncés pour 42 %, 67 % et 89 % observés.
- Tests d'interface : `uiv34`, `uidq`, `ui5`, `uim`, `uim 844`, `uim2`, `uimenu`, `uig`, `uid`, `uih`, `uigrp`, `uiob`, `uip`, `uiqx`, `uit fr 390`, `uit en 1440`, `uis`, `uiq`, `uiw`, `uia` et `uic` sans erreur ni texte manquant.

**Non vérifié :** aucun vrai joueur. Les scripts n'utilisent ni l'hélicoptère (sauf pour les bouées, sans avion), ni les formations, ni les sous-menus : leur intérêt en jeu n'est pas mesuré. La batterie et le peloton sont mesurés sur un banc isolé de 8 parties. Le ressenti du ralentissement et du temps × 8 et × 16 n'est pas observé.

### 5.27 Décisions validées et parcours joués à terre, en mer et dans les airs (version 34, 12 novembre 2026)

**Décisions validées par Naully le 12 novembre 2026** (« Tu peux valider toutes les décisions »), lues comme les cinq décisions posées après la version 34 :

- La force spéciale s'engage depuis sa fiche (décision 27).
- Les noms FAST et MLR sont gardés, la batterie reste défensive (décision 28).
- L'identification à vue reste sans jeton (décision 29).
- La difficulté n'est pas durcie avant des essais avec de vrais joueurs (décision 30).
- L'hélicoptère reste au niveau Complet (décision 31).
- Le bilan « Décision ou chance ? » est gardé tel quel (décision 24).

Les décisions plus anciennes de la section 13 restent ouvertes.

**Méthode.** Trois parties jouées par Claude avec `pt34.js` : vrais clics, tirage fixe, lecture du texte de chaque écran avant de décider, captures aux moments clés. Terre : « Double prise » (`d3`), niveau Simple, jusqu'au bilan. Mer : « Voie Nord » (`ic`), niveau Complet, jusqu'à la crise sous-marine. Air : « Bastion du Nord » (`i9`), niveau Simple, jusqu'à la première incursion. Ce n'est pas un test avec de vrais joueurs.

**Défauts trouvés et corrigés**

| Domaine | Constat | Correction |
|---|---|---|
| Terre | Le site du peloton de protection était capturé sous son nez | Une prise se reporte sur un site non gardé (`l.guard.det`) : poster le peloton devient un choix |
| Terre | Batterie posée sur le site visé, réserve intacte : le destroyer, premier de la liste, prenait toutes les interceptions | Le défenseur le plus proche du missile intercepte |
| Terre | Redéployer en cliquant près d'un site sélectionnait l'unité déjà là | Sous-menu « Redéployer vers », un bouton par site avec la durée du trajet (`fixHtml`, action `redep`) |
| Terre | « Tracer une patrouille » proposé au peloton, à la batterie et à l'équipe SEAL | Retiré pour les unités terrestres |
| Terre | Les navires du raid venaient se poser sur le site attaqué | Ils s'arrêtent à 70 du site |
| Terre | Fiche SEAL : « Emplois restants » et « Sorties restantes » en double ; « Plus aucune action » pendant l'action | Une seule ligne ; « Action en cours » |
| Terre | Niveau Simple : le raid conseillait de régler la posture, absente de ce niveau | Conseil propre au niveau Simple (`tip.raid.s`) |
| Mer | **Hypothèse du carburant cédée : un avion à sa base se ravitaillait en boucle et perdait toutes ses sorties en une seconde.** Défaut antérieur à la version 34 | Le seuil de ravitaillement suit la dotation réduite |
| Mer | Écran avant : l'escorteur ne rattrapait jamais son poste, le chef avançant presque aussi vite | Hors du cercle, le chef ralentit (× 0,55) tant qu'un membre est à plus de 10 de son poste |
| Mer | L'hélicoptère envoyé identifier donnait deux preuves pour un jeton, dont une « Image du drone » | Une seule preuve, l'observation directe |
| Mer | « Sonar héliporté » du destroyer sans lien avec l'hélicoptère | Au niveau Complet, l'hélicoptère va tremper son sonar sur zone (destroyer à moins de 220 de la zone) ; indisponible si l'hélicoptère est perdu |
| Mer | Une alerte ou une zone ne pouvait être observée que par l'avion | Sans avion, l'hélicoptère d'un navire à moins de 220 observe (`eyeAct`, `a.visualh`) |
| Mer | Un navire qui a tiré restait « Classé » | Il est « Identifié » |
| Air | Incursion : « Vous avez une minute », alors que le délai est de 90 s ou de 30 s | Le texte renvoie au compte à rebours |

**Constats non corrigés**

- Sélection : donner un ordre de déplacement ferme la fiche de l'unité. Pour enchaîner (route, puis hélicoptère), il faut la resélectionner.
- Carte chargée autour d'un site défendu : peloton, batterie, équipe SEAL, destroyer et navires adverses se recouvrent (défaut 8).
- Deux minutes sans rien à décider avant la première crise de `d3` ; l'avance rapide est nécessaire.
- `d3` gagnée (641 points, 3 étoiles) en laissant trois crises sans réponse (défaut 33).
- Incursion : la preuve radar reprend mot pour mot l'indice déjà affiché dans la situation.
- Alerte radar en pleine mer : la réponse proposée est un navire, pas les chasseurs.
- Les unités traversent la carte en une minute environ, même ralenties : l'échelle de temps reste abstraite.
- Partie aérienne courte : une seule incursion jouée. Essaim et salve n'ont pas été rejoués à la main.

**Mesures après ces corrections :** voir section 8.

### 5.28 Vues, ordres par domaine, guerre électronique et cyberattaque révélée (version 35)

Demande de Naully du 12 novembre 2026, avec deux vidéos. « Mode macro » : réponse de Naully « Les deux » (vue d'ensemble et vue tactique, plus des ordres par domaine). Les deux vidéos sont des tutoriels du jeu *Sea Power* (version 0.1.0.x), analysés par images toutes les 25 s ; le commentaire n'a pas été transcrit et le jeu n'a pas été joué. Retenu de la vidéo sur la guerre électronique : un brouilleur agit dans un secteur dessiné sur la carte, et l'unité qui émet se dévoile. Aucune valeur ni aucun nom de système n'est repris. Existaient déjà : la détection des émissions (cercles de signal, `emitSignal`) et le brouillage adverse (crise `jam`). Branche `v34-fleet-command`, non fusionnée dans `main`.

**Vues (`VIEW`, `setView`, `viewFree`, `tacPt`, `TAC_R`, `renderMacro`)**

- **Vue d'ensemble**, bouton de la colonne de zoom ou touche V : tout le théâtre, trafic déclaré masqué, crises nommées avec leur délai, bandeau par domaine (nombre d'unités, dernier ordre) qui ouvre l'onglet Forces sur ce domaine. Le même bouton rend la caméra précédente.
- **Vue tactique**, bouton ou touche T : la carte se centre sur la sélection (unité, contact ou crise), zoome sur un rayon d'environ 190 et la suit. Cercles de distance à 50, 100 et 150, cercle d'identification à vue, cercle de brouillage, capteurs de toutes les unités. Sans sélection, elle s'explique et ne s'active pas.
- Déplacer la carte quitte la vue ; zoomer quitte la vue d'ensemble. Affichage seulement : aucune règle n'en dépend. Disponibles aux deux niveaux.

**Ordres par domaine (`DOMO`, `domUnits`, `domTargets`, `domOrder`, `domHtml`, action `domo`)**

- Dans l'onglet Forces, sous l'onglet Terre, Mer ou Air. Terre : rallier les crises, tenir la position. Mer : rallier les crises, protéger les sites, tenir la position. Air : rallier les crises, rappeler, tenir la position.
- Ils ne touchent que les unités libres : ni en visite, secours, action directe, pression, escorte ou retour, ni membres d'un groupe, ni câblier, ni allié, ni hélicoptère embarqué.
- « Rallier les crises » envoie chaque unité vers la crise ouverte ou le contact sans transpondeur non identifié le plus proche, une cible différente par unité tant qu'il en reste. À terre, seules les crises proches d'un site comptent.
- Ce sont des déplacements ordinaires (`orderMove`) : gratuits, soumis aux mêmes retards. Pas au tutoriel. Le bilan compte les ordres donnés.

**Brouillage (`jamShip`, `JAM_R` 150, `UT[k].jam`, action `jam`)**

- Destroyer et chasseurs portent un brouilleur. Niveau Complet, contact sans transpondeur visible, unité à moins de 150 : 1 jeton, posture Contraindre.
- Pendant 30 s, un navire armé brouillé ne vise plus qu'à 110 au lieu de 175 et ses tirs perdent 0,2 de chance. L'unité qui brouille repasse en radar actif : l'adversaire la voit. Secteur violet sur la carte.
- Tension +0,05 contre un navire armé, saboteur ou fantôme. Contre un autre navire : −1, −2 et −1 sur les piliers, sans message, révélé au bilan (le journal ne dit pas la vérité).

**Cyberattaque sur un contact (`cyberStrike`, `CYB`, actions `blind` et `cslow`)**

- Aveugler (25 s sans tir, existant) ou ralentir (vitesse × 0,5 pendant 40 s, niveau Complet). Équipe cyber, 1 jeton, posture Contraindre.
- **Changement de règle :** l'aveuglement réussissait toujours. La cyberattaque réussit maintenant avec une chance de 0,75, 0,85 si le contact est identifié.
- **Repérage :** chance de 0,3, +0,2 si l'attaque a échoué, +0,25 si la cible n'était ni navire armé, ni saboteur, ni fantôme. Repérée, elle ouvre une crise publique dans 55 % des cas (toujours si la cible n'était pas hostile), 20 à 40 s plus tard ; sinon tension +0,2 et −2 en cohésion sociale. La carte de décision affiche « Repérage : 30 % au moins ».
- Garde-fou 3 : effets seulement, aucune technique.

**Crise `expose`, « Cyberattaque révélée »**

- Hypothèses : accusation étayée (40 %), accusation sans preuve (35 %), révélation par un tiers (25 %). Délai 60 s, compte à rebours de décision. À l'ouverture : −2, −4 et −1 sur les piliers (−6 en cohésion sociale si la cible n'était pas hostile).
- Vérifier : recoupement de sources, partenaire. Répondre : assumer et expliquer, démentir, ne pas commenter (gratuit).
- Issues (`EFF.expose`) : assumer 0,9 / 0,3 / 0,8 ; démentir 0 / 0,8 / 0,2 ; ne pas commenter 0,3 / 0,7 / 0,5 ; sans réponse 0 / 0,4 / 0,1. Assumer une accusation sans preuve donne à l'adversaire l'aveu qui lui manquait.
- Prise en charge par le conseil et les scripts (`deepPick`), par le bilan « Décision ou chance ? » (`DQT`).

**Bilan et fiches :** cyberattaques, repérées et crises publiques ; brouillages, dont sur un navire non hostile ; ordres par domaine. Dossier d'un contact : ligne « Guerre électronique » (brouillé, aveuglé, ralenti). Fiche d'unité : brouilleur.

**Corrigé au passage :** sur téléphone, les boutons +, − et Couches étaient sous la carte et ne recevaient pas les clics.

**Mesures du 12 novembre 2026, scripts seulement**

- Équilibre, niveau Complet, 2 parties par scénario : identique à la version 34 corrigée (section 8). Les scripts de référence n'emploient pas ces mécaniques.
- Bancs isolés : 200 cyberattaques par cas. Contre un navire armé : effet 74 %, repérée 34 %, crise publique 17 %. Contre un navire civil : effet 70 %, repérée 62 %, crise publique 62 %. Brouillage : un navire armé à 140 du destroyer tire dans les 25 s 8 fois sur 8 sans brouillage, 0 fois sur 8 avec.
- `ewcmp.js 4`, 11 scénarios à raid × 4 parties, script qui brouille ou attaque tout contact ayant tiré : référence 693 et 82 %, 0,55 unité perdue, 1,66 coup reçu ; brouillage 698 et 77 %, 0,43 et 1,36 ; cyberattaque 682 et 66 %, 0,45 et 1,43, avec 2,3 attaques, 0,75 repérée et 0,27 crise publique par partie ; les deux 691 et 73 %, 0,32 et 1,09. Les pertes baissent, la réussite aussi : jetons et emplois de l'équipe cyber manquent ailleurs. 44 parties : écarts à lire avec prudence.
- Tests : `uiv35.js` (vrais clics, FR 1440 et EN 390, niveaux Complet et Simple) et les 21 autres tests d'interface sans erreur ni texte manquant ; clics au hasard sans blocage.
- Un raid de « Double prise » joué pas à pas (`pt34.js`) : le navire armé tire à 175 alors que le brouilleur porte à 150 ; il faut s'approcher ou envoyer les chasseurs.

**Non vérifié :** aucun vrai joueur. L'utilité des deux vues et des ordres par domaine n'est mesurée par aucun script. Le dilemme de la crise publique n'a été lu que sur ses tables. Le commentaire des vidéos n'a pas été entendu.

### 5.29 Pistes de missile (version 36)

Demande de Naully du 12 novembre 2026 : intégrer les icônes de la planche « Pistes de missile » (https://claude.ai/artifact/6QaAkmmTAiNJQbviNGrhQf) et les brancher sur les mécaniques d'attaque et d'interception. Planche : dôme à double arc, trait de cap, numéro de piste, grille 48 × 48, trait 2,5 ; cinq états et cinq identités. Branche `v34-fleet-command`.

- **Où :** avec les symboles du jeu (`v2Ships()`, défaut), chaque tir en vol (`S.mis`) et chaque piste de salve (`c.tracks` d'une crise `salvo`) est un dôme avec son trait de cap et son numéro. Les drones d'essaim gardent le pictogramme d'aéronef. Les réglages OTAN et losanges gardent leurs anciens symboles de missile.
- **Numéro (`trkNo`, `S.trkN`) :** quatre chiffres, à partir de 0401, attribué au tir. Fictif. Aucun tirage : la reproductibilité ne change pas.
- **Identité (`TRKC`) :** teintes de la planche. Hostile `#FF8080` (tir adverse, piste de salve classée), non classée `#FFFF80` (piste de salve détectée, pas encore classée), ami `#80E0FF` (tir du joueur). Suspect (tireté) et neutre `#AAFFAA` sont dessinés mais sans emploi aujourd'hui.
- **États, tirés de la mécanique existante :**
  - En vol : trait plein.
  - Piste incertaine (arc tireté) : `pkPen() > 0`, c'est-à-dire système de combat compromis ou temps et position douteux. C'est la pénalité d'interception de 5.8, rendue visible ; aucune règle nouvelle.
  - Interceptée (croix) : interception réussie dans `stepCombat`, ou piste de salve abattue dans `stepSwarm`.
  - Arrivée (cercle) : le tir touche (unité, site, câble, convoi ; pour un tir du joueur, la cible).
  - Perdue (trait pointillé) : le tir manque.
- **Marque d'issue (`trkFx`, `S.trkFx`, `TRKFX` 5 s) :** l'icône de l'issue reste 5 s simulées à l'endroit de l'événement, puis s'efface.
- **Dossier d'une crise `raid` ou `salvo` (`trkHtml`, `trkRows`, `trkDef`) :** « Pistes en vol » : numéro, cible, distance, et la défense qui peut l'engager (unité au radar actif avec réserve, à moins de 110 de la piste, même critère que `stepCombat`), ou « pas encore à portée ». Compte des pistes interceptées, arrivées et perdues de la crise (`c.tk`).
- **Dossier d'un contact (`ownTrkHtml`) :** « Vos tirs en vol » : numéro, tireur, chance, distance.
- **Journal :** « DDG-1 intercepte la piste 0412 », « DDG-1 manque la piste 0412 » (nouveau message), « La piste 0412 manque sa cible ».
- **Légende et bilan :** cinq états et deux identités dans la légende ; ligne « Pistes adverses : interceptées · arrivées · perdues » (`S.tk`) au bilan des pertes.
- **Sans effet sur le moteur :** aucun tirage ajouté, aucune chance modifiée. Les 2 100 parties du volet `exploit` donnent le même score et la même issue qu'en version 35 (omniscient 788 et 92 %, référence 741 et 82 %). Invariants : 600 parties finies et reproductibles. Clics au hasard : 52 315, aucun blocage, aucun texte manquant.
- **Tests :** `uiv36.js` (FR 1440 et EN 390) : pistes numérotées en vol, liste au dossier, état incertain, compte des issues égal aux coups reçus, numéro au journal, tir ami, légende, pas de défilement horizontal, aucun texte manquant.

**Non vérifié :** aucun vrai joueur. Lisibilité d'un dôme de 26 px sur projecteur ; deux tirs d'une même salve partent presque du même point et se recouvrent au début. Les teintes de la planche diffèrent un peu de celles de la charte (5.23) et le mode daltonisme ne les change pas.

### 5.30 Décisions validées le 12 novembre 2026 (versions 35 et 36)

Naully : « valide toutes les décision ». Lu comme la validation des choix déjà en place pour les décisions 32 à 40 : cyberattaque qui peut échouer et être repérée, chances de repérage gardées et affichées, navire fantôme cible légitime, ordres par domaine gratuits, brouillage et ralentissement au niveau Complet, attaque à tort sur un contact mal identifié, teintes de la planche pour les pistes, piste incertaine sans règle nouvelle, drones d'essaim avec le pictogramme d'aéronef. Aucun code ne change. La fusion dans `main`, qui met à jour le jeu public, n'est pas une de ces décisions de règle : elle n'a pas été faite.

### 5.31 Tour par tour, semi-réel, relief et vue 3D (version 37)

Demandes de Naully du 13 novembre 2026 : ajouter un jeu au tour par tour et un mode semi-réel ; ajouter un mode graphique avec le relief des montagnes et des océans ; inclure le moteur three.js pour les effets 3D. Branche `v34-fleet-command`.

**Déroulement du temps (`S.tmode`, `exp.tm`, `seuil.tmode`, `turnGo`, `turnStop`, bouton `#spgo`)**

Choix au briefing, gardé d'une partie à l'autre. Le tutoriel reste en temps réel. Le moteur (`step`) ne change pas : c'est la boucle d'affichage qui arrête le temps, donc les scripts et le banc d'essai jouent comme avant.

- **Temps réel (`rt`, défaut) :** inchangé.
- **Semi-réel (`semi`) :** le temps coule aux vitesses habituelles, puis s'arrête à chaque début de tour et à chaque crise ou nouvelle phase (`autoPause`). Le bouton « Reprendre » ou Espace relance. La réserve de pause n'est pas consommée. À l'arrêt, une vitesse supérieure à × 4 revient à × 1.
- **Tour par tour (`turn`) :** le temps est arrêté. Le joueur donne ses ordres, puis « Fin du tour » (ou Espace) joue les 30 s du tour en 2 s environ, sans arrêt intermédiaire, et s'arrête au tour suivant. Les boutons de vitesse, la pause et l'avance rapide disparaissent. Donner un ordre ne relance pas le temps. La pause automatique du niveau Complet (`ponHit`) est sans objet.
- **Échéances au tour par tour :** toute échéance de crise est repoussée à la fin de tour suivante (`Math.ceil(deadline / 30) × 30`). Une décision à 30 s laisse donc toujours au moins un arrêt pour répondre ; à 90 s, trois.
- **Inchangé :** jetons par tour, délais d'autorisation, déplacements, combats, score et étoiles. Le bilan des pertes rappelle le déroulement choisi (`exp.tm`).

**Relief (`RELIEF`, `RLF`, `seuil.relief`, `RL`, `reliefData`, `reliefMesh`, `reliefBuild`, `reliefSync`, `setRelief`)**

- **Données :** `proto/th/relief_<théâtre>.png`, une grille de 400 × 250 altitudes par théâtre dans le repère du jeu (altitude + 11 000 m sur 16 bits, rouge et vert). Source : ETOPO à 10 minutes d'arc (NOAA NCEI, domaine public), fichier `ETOPO_10min_Ice.vtp` du dépôt `pyvista/vtk-data`. Générateur : `tools/relief/relief.py`, avec `vtp2npy.py` et un `README.md`. Marqueur `__RELIEF__` de `build.py`. 737 Ko pour six théâtres.
- **Rendu :** three.js construit un maillage de 400 × 250 sommets, déplacés selon l'altitude (`RZ` 0,011 unité par mètre, relief exagéré) et éclairés du nord-ouest par un shader : teintes de profondeur en mer, teintes d'altitude à terre. Terre et mer sont séparées par les côtes vectorielles du jeu, pas par la grille. L'image vue de dessus (2880 × 1800) est calculée une fois par théâtre, puis donnée à MapLibre comme source `canvas`, sous le quadrillage, les frontières et le trait de côte. Le contexte WebGL de calcul est libéré aussitôt.
- **Réglage :** bouton « Relief » du panneau Couches et ligne « Carte » du menu (Vectorielle par défaut, Relief). Sans WebGL, le relief n'est pas proposé. Sans MapLibre, le canevas de repli dessine la même image.
- **Crédit :** « relief ETOPO (NOAA) » à côté de la mention OpenStreetMap, et dans `NOTICE.md`.

**Vue 3D du théâtre (`R3D`, `r3Open`, `r3Close`, `altAt`)**

- Bouton « Vue 3D » du panneau Couches. Une fenêtre montre le même maillage en perspective : rotation lente, glisser pour tourner, molette pour approcher, Échap ou « Fermer ». Le temps est arrêté pendant la vue, sans consommer la réserve.
- Repères posés sur le relief : vos unités sur carte (cyan), contacts sans transpondeur visibles à la couleur de leur statut connu (`shipSidc`, jamais la vérité), zones des crises ouvertes (anneau).
- Lecture seule : aucun ordre ne s'y donne. `prefers-reduced-motion` arrête la rotation.

**Limites assumées :** le relief est un décor. Aucune règle ne lit l'altitude ni la profondeur (détection, navigation, sous-marins). La maille vaut environ 18 km : fjords, petites îles et sommets isolés ne sont pas résolus. La page passe de 8,2 à 9,2 Mo.

**Tests :** `uiv37.js` (vrais clics, FR 1440 et EN 390) : trois déroulements au briefing et choix gardé ; au tour par tour, temps arrêté, un tour exactement par « Fin du tour », Espace, échéance en fin de tour, réserve de pause intacte ; en semi-réel, arrêt au tour et à la crise, reprise ; temps réel inchangé ; relief calculé et posé sous les côtes, retour à la carte vectorielle ; vue 3D ouverte, animée, refermée ; pas de défilement horizontal ; aucun texte manquant. `tourcmp.js` : parties complètes jouées par la boucle réelle de la page, le script de référence décidant à chaque arrêt puis cliquant le bouton.

**Mesures du 13 novembre 2026, scripts seulement**

- Équilibre : les 2 100 parties du volet `exploit` donnent le même score et la même issue qu'en version 36, partie par partie. Invariants : 600 parties finies et reproductibles. Clics au hasard : 52 315, aucun blocage, aucun texte manquant. Les 24 tests d'interface passent.
- Parties complètes (`tourcmp.js`, 1 partie chacune, même tirage que la référence en temps réel) : tour par tour sur `la`, 16 arrêts, mission réussie, 858 contre 870 ; tour par tour sur `d3`, 22 arrêts, mission réussie, 578 contre 739 ; semi-réel sur `la`, 15 arrêts, mission réussie, 831 contre 870. Une partie au tour par tour dure 33 à 45 s réelles pour le script. Le script décide une fois par tour au lieu de toutes les 5 s : l'écart sur `d3` vient au moins en partie de là. Trois parties : ordre de grandeur seulement.

**Non vérifié :** aucun vrai joueur. Les parties complètes au tour par tour et en semi-réel sont jouées par un script, pas par une personne : le confort, la durée réelle et l'intérêt de ces rythmes ne sont pas observés. Le relief et la vue 3D sont testés sous Chromium avec un rendu logiciel ; ni carte graphique réelle, ni téléphone réel, ni Safari. La version exacte d'ETOPO du fichier source n'a pas été vérifiée.

### 5.32 Collisions, inertie, règles réalistes et chasse sous-marine (version 38)

Demande de Naully du 13 novembre 2026, avec le manuel de *Command: Modern Operations* (353 pages) : corriger les collisions des unités navales et aériennes, ajouter un scénario de chasse sous-marine, revoir l'inertie (« un LCS est plus rapide qu'un porte-avions »), inclure des logiques opérationnelles, concevoir un mode « réaliste » à partir du manuel. Sections lues : combat naval et sous-marin, capteurs, lutte anti-sous-marine, doctrine et règles d'engagement, repli et redéploiement, avaries, état du carburant et des armes, tactiques navales, rupture des liaisons. Le manuel ne dit rien des collisions ni de l'inertie des navires. Aucun texte ni aucune valeur du manuel n'est repris ; le jeu n'a pas été joué. Branche `v34-fleet-command`.

**Collisions (tous les modes)**

- **Séparation (`sepStep`, `SEP`) :** deux unités du même milieu gardent 7 unités de carte en mer et 6 en l'air. Un navire s'écarte à 4 d'un contact visible ou du convoi. Aucun navire n'est poussé du large vers une case côtière. Aucun tirage.
- **Routes (`route`, `route0`, `los`, `coast`, `offCoast`) :** plus de diagonale entre deux cases de terre, léger surcoût (0,4) sur les cases de mer qui touchent la terre, lissage qui évite ces cases, arrivée décalée de 2 cases au plus quand elle est collée à la côte. Le centre de la case de départ n'est plus un point de passage. Si aucun chemin n'existe avec la règle des diagonales, un second calcul l'ignore.
- **Garde terre :** un navire qui monterait sur une case de terre du masque reste en place et recalcule sa route.
- **Mesure `colm.js`, 25 scénarios × 2 parties, référence :** unités superposées (moins de 3 unités de carte) 258 relevés avant, 1 après ; navires à moins de 3 d'un contact 785, puis 295 ; navire sur une case de terre du masque 1 relevé sur 49 020, puis 0.
- **Non résolu :** la côte fine affichée reste plus précise que le masque de navigation (défaut 14). En route et au large des ports, 1,0 % des relevés tombaient sur la côte fine avant, 1,5 % après (17 et 37 relevés : écart non significatif). Le correctif complet demande une grille de navigation plus fine.

**Inertie et vitesses (tous les modes ; `INR`, `steer`)**

Chaque unité mobile, hors unités terrestres, a une accélération, un freinage et une vitesse de giration. Elle réduit sa vitesse dans un virage serré et freine avant son dernier point. Les navires adverses, le convoi et les missiles gardent l'ancien déplacement.

| Unité | Vitesse | Avant | Accélération | Giration (rad/s) | Manœuvre affichée |
|---|---:|---:|---:|---:|---|
| LCS (`patrol`) | 20 | 13 | 6 | 1,6 | vive |
| Destroyer (`frigate`) | 16 | 18 | 3 | 1,0 | moyenne |
| Câblier (`repair`) | 9 | 10 | 1,4 | 0,6 | lourde |
| Allié (`ally`) | 13 | 13 | 4 | 1,2 | vive |
| P-8A (`recon`) | 36, autonomie 125 s | 29, 155 s | 10 | 0,8 | moyenne |
| MQ-4C (`drone`) | 22 | 14 | 5 | 0,6 | lourde |
| MQ-9A (`armed`) | 17 | 17 | 5 | 0,7 | moyenne |
| F/A-18 (`fighter`) | 66 | 66 | 28 | 1,6 | vive |
| MH-60R (`helo`) | 30, autonomie 90 s | 45, 60 s | 14 | 2,0 | vive |

- L'ordre des vitesses suit des ordres de grandeur publics (un LCS est plus rapide qu'un destroyer, un avion de patrouille qu'un hélicoptère). Ce sont des valeurs de jeu. Le rayon d'action du P-8A et de l'hélicoptère ne change pas.
- Les girations sont stylisées : à l'échelle de la carte (1 unité pour 1,7 mille), une giration réelle serait invisible.
- **Pas de porte-avions dans le jeu :** l'exemple de Naully n'a donc pas d'unité correspondante (décision 47).
- Ces tables remplacent celles de 5.6 et de 5.26.

**Règles réalistes (`S.real`, `CFG.real`, `exp.real`, `seuil.real`)**

Choix « Règles : Standard ou Réaliste » au briefing, niveau Complet seulement, jamais au tutoriel. C'est la première partie codée du mode décrit en 5.18. Rappel dans la barre haute, au briefing (huit règles expliquées) et au bilan.

1. **Cibles militaires seulement (`civT`) :** ni tir ni cyberattaque contre un navire qui déclare son identité, n'a pas tiré, n'est pas marqué par la zone d'exclusion et n'est pas classé hostile. Motif affiché : « Cible non militaire ». Une attaque sur un contact mal identifié reste possible et compte à tort (5.18).
2. **Avarie (`dmgF`) :** à 50 % d'état ou moins, vitesse × 0,6 et capteurs × 0,75.
3. **Repli (`withdraw`, consigne `S.wd`, oui par défaut) :** une unité avariée rompt le contact et rejoint le site le plus proche, ou sa base pour un avion.
4. **Carburant :** un avion rentre dès qu'il lui reste le temps du trajet de retour × 1,15 plus 3 s ; remise en condition de 25 s au lieu de 15.
5. **Silence radar rompu (consigne `S.emb`, oui par défaut) :** une unité en silence visée par un tir à moins de 110 rallume son radar.
6. **Bruit propre (`ownNz`) :** portée du sonar de coque × 0,5 à l'allure maximale en route, × 1,25 à l'arrêt ou à allure lente.
7. **Couche thermique (`subDeep`) :** un vrai sous-marin alterne 40 s au-dessus et 40 s sous la couche ; sous la couche, la portée des bouées est divisée par deux, celle du sonar trempé ne change pas. Quand il attaque sans avoir été localisé, la zone de recherche se recentre sur lui (rayon 60).
8. **Délai de réaction :** tout ordre de déplacement part 2 s plus tard.

- Adapté du manuel par l'effet, jamais par les valeurs : repli sur avarie, état du carburant, émissions sous attaque, bruit et vitesse, couche thermique, position relevée à l'attaque, boucle de réaction.
- **Non repris de 5.18 :** frappe contre des cibles militaires à terre, portées par catégories, bilan par frappe. **Non repris du manuel :** bandes de profondeur, zones de convergence, capteurs détaillés, cadence des opérations aériennes, isolement des unités sans liaison.
- Garde-fous 2 et 3 : aucun paramètre ni nom d'arme, aucune technique.

**Scénario « Chasse en eaux profondes » (`asw`, `gen_db.py`)**

International, niveau 3, Atlantique Nord. Un convoi va de Reykjavik à Aberdeen ; quatre contacts sous-marins se succèdent, vrais ou non (sous-marin, banc de poissons, épave). Forces : destroyer, deux LCS, deux P-8A, câblier. Le champ `real: 1` affiche seulement « mission conçue pour les règles réalistes » : il n'impose rien. 76 scénarios au total.

**Mesures du 13 novembre 2026, scripts seulement, niveau Complet**

| Stratégie, 2 parties par scénario | Version 37 | Version 38 |
|---|---|---|
| Omniscient | 787 et 91 % | 785 et 90 % |
| Référence | 740 et 82 % | 751 et 76 % |
| Sans aucun tir | 739 et 81 % | 744 et 74 % |
| Tir sans vérifier | 464 et 23 %, seuil 1 dans 44 % | 489 et 35 %, seuil 1 dans 44 % |
| Saturation de messages | 295 et 3 % | 298 et 4 % |
| Aucune force | 187 et 0 % | 196 et 0 % |

- La référence se rapproche de la cible de 50 à 70 %. **Le tir sans vérifier monte de 23 à 35 % :** à surveiller (défaut 52). Les deux effets viennent des vitesses et de l'inertie, sans qu'ils aient été isolés.
- Omniscient à 0 % sur `i6` en 2 parties, puis 6 réussites sur 6 (`scr.js i6 6`) : effet d'échantillon.
- Invariants : 608 parties finies et reproductibles. Un signalement, 2 relevés sur `i14` : une unité reste liée pendant un pas à une crise qui vient de se clore, puis le lien est retiré au pas suivant. Sans effet sur le jeu ; le nettoyage ajouté en début de pas ne supprime pas ce relevé, qui tient à l'ordre des opérations dans `step`.
- Règles réalistes (`realcmp.js`, 75 scénarios × 1 partie) : référence 750 et 76 % en standard, 754 et 77 % en réaliste ; omniscient 793 et 96 %, puis 797 et 96 %. Par partie en réaliste : 0,2 repli, 2,2 retours pour carburant, aucun radar rallumé (les scripts ne jouent pas en silence). **Les scripts ne ressentent presque pas ces règles.** Omniscient à 0 % en réaliste sur `i8`, `i17` et `d3`, sur une seule partie chacun.
- `asw`, 6 parties : référence 733 et 67 % en standard, 766 et 83 % en réaliste ; omniscient 846 et 100 % dans les deux cas ; aucun ordre 0 %, puis 17 %.
- 53 200 clics au hasard sans blocage ni texte manquant. `uiv38.js` et les 24 autres tests d'interface sans erreur. Rythme : 5,0 crises par partie, première crise à 64 s, 73 % du temps sans crise ouverte. Conseil seul : 742 et 80 % au niveau Simple, 708 et 76 % au niveau Complet.

**Non vérifié :** aucun vrai joueur. Le ressenti de l'inertie, l'intérêt des règles réalistes et la difficulté de la chasse sous-marine ne sont pas observés. Les scripts ne changent ni les consignes ni l'allure : le bruit propre et le silence rompu ne sont contrôlés que par un test isolé.

### 5.33 Interface FOGLINE V4 (13 novembre 2026)

Demande de Naully du 13 novembre 2026 : intégrer le kit « FOGLINE_UI_KIT_CLAUDE_V4 », référentiel graphique officiel, sans changer les mécaniques. Les cinq points de conflit avec l'existant ont été validés par Naully (« valide tout »). Jetons, logos et annexe du kit : `docs/ui-kit-v4/`. Branche `ui/fogline-v4`.

- **Nom :** FOGLINE partout. La jauge « SEUIL » de la barre haute devient « ESCALADE » ; « seuil » reste un mot courant dans les phrases (« Seuil ≥ 2 », « Seuil 1 franchi »).
- **Jetons :** les couleurs de la version 32 sont remplacées par celles du kit (fond `#07121C`, carte `#081923`, panneau `#0D1D2A`, surface `#132636`, bordure `#2A4559`, texte `#E7EEF5`, secondaire `#B7C8D6`, cyan `#69C7E8`, ambre `#F2B544`, rouge `#E35A5A`, succès `#75C46B`, focus `#FFF2C2`). Le texte rouge garde `#FFABA7`, les pistes de missile et le mode daltonisme leurs teintes.
- **Polices :** Saira Semi Condensed pour l'interface et le texte, IBM Plex Mono pour les données. Corps à 14 px.
- **Bandeau :** « EXERCICE FICTIF / FICTIONAL EXERCISE » dans les deux langues, fixe, 32 px, au-dessus de tout (`z-index` 1000), visible aussi à l'accueil ; les fenêtres commencent sous lui.
- **Logo (`FLOGO`) :** logotype du kit à l'accueil. L'effet de décodage du titre est retiré.
- **Symboles :** APP-6 (milsymbol) par défaut, comme le demande le kit ; les pictogrammes du jeu restent une option du menu et de la légende. Cela renverse le défaut du 10 novembre (5.23). Un choix enregistré est respecté. Les pistes de missile (5.29) ne dépendent plus de ce réglage.
- **Composants :** boutons (principal cyan, secondaire, danger, désactivé lisible), onglets, pastilles, blocs de preuve à liseré ambre, jauges avec `role="progressbar"`. Couche de styles ajoutée en fin de feuille, sous le commentaire « FOGLINE UI V4 » : la retirer rend l'ancien habillage.
- **Cartes de décision (`actsHtml`) :** titre, coût, escalade estimée, pastilles « Conseillé » et « Risque élevé », autres indications, motif d'indisponibilité relié au bouton (`aria-describedby`), bouton de 44 px. La pastille « Conseillé » porte la mention « Conseil tiré de ce que vous voyez : il peut se tromper ». Données : `crisisActions`, `shipActions` et `coaMeta`, comme avant.
- **Confirmation (`CONF`, `actRisk`, `actHigh`, `RISK_HI`, `cfHtml`, actions `actc` et `actno`) :** une option à risque élevé (escalade estimée de 0,45 ou plus, soit le seuil déjà utilisé pour l'afficher en rouge, ou passage en posture Engager) demande un second clic. Le temps continue. Échap ou « Annuler » referme. Pas de confirmation au tutoriel. L'exécution passe toujours par `doAct` ; les scripts ne sont pas concernés.
- **Sans effet sur le moteur**, sauf `actRisk`, qui isole un calcul existant de `coaMeta` sans le changer.

**Écarts avec le kit :** boutons de la barre haute et de la colonne de zoom à 34 px sur ordinateur (44 px au tactile) ; icônes de commande du kit non intégrées ; confirmation affichée dans le dossier et non dans une fenêtre, pour ne pas masquer la carte sous compte à rebours ; navigation basse du téléphone gardée telle qu'en version 33.

**Tests :** `uiv4.js` (français 1440 px, anglais 390 px, 720 px pour un zoom à 200 %) sur accueil, briefing, jeu, confirmation, menu et bilan : bandeau au premier plan, pas de défilement horizontal, ancien nom absent, deux polices, contraste AA du texte hors carte et hors boutons désactivés, boutons de 44 px, tabulation jusqu'à une décision avec focus visible, cartes conformes aux listes du moteur et identiques quelle que soit la vérité, confirmation puis exécution.

**Non vérifié :** les polices Google ne se chargent pas dans l'environnement de test : Saira n'a pas été vue à l'écran, seulement sa police de repli. Aucun lecteur d'écran, aucun téléphone réel, aucun vrai joueur. Le contraste est calculé sur le texte du document, pas sur le canevas de la carte.

### 5.34 Commandement sous tension (version 39)

Demande de Naully du 14 novembre 2026 : intégrer les concepts de CSIM, « Command System Simulator » de Caroline Suzanne Brooks (https://csb1105.github.io/command-simulation/, dépôt `csb1105/command-simulation`, version du 21 septembre 2026). CSIM est un instrument de recherche, pas un jeu : il traite le commandement comme un système qui se dégrade sous une perte de liaisons. Le dépôt n'a pas de licence et ne contient pas le notebook du modèle : la page affiche des trajectoires précalculées. Seuls les concepts sont repris, avec des valeurs de jeu propres ; aucun code ni texte n'est copié. Choix de Naully : le socle, au niveau Complet seulement. Branche `v39-commandement`.

**Concepts repris :** stabilité fantôme (la performance visible tient pendant que la résilience s'use), dette de coordination, réserve humaine finie, rétablissement technique qui n'est pas un rétablissement du commandement, dépendance au chemin (une coupure identique frappe plus fort un état-major déjà marqué), cause affichée de chaque dégradation. **Non repris :** image partagée divergente entre nœuds, priorités d'état-major et profil de manœuvre future, marge de commandement, architecture observer → résoudre → valider, opérateurs TM-DA (cadre d'un tiers, sémantique provisoire selon l'auteur).

**Règles (niveau Complet, hors tutoriel ; `cmdOn`). Aucun tirage.**

- **Réserve d'état-major (`S.hr`, 0 à 100, départ 100) :** −0,06 par seconde et par crise ouverte sans décision au-delà de la première ; −0,05 par seconde réseau de commandement coupé, doublé à partir de la deuxième coupure si la réserve est sous 60 ; −3 par jeton dépensé au-delà du troisième dans un tour (`cmdSpend`). Remonte de 0,08 par seconde quand aucune crise n'est ouverte et que le réseau fonctionne, et de 3 au début d'un tour qui suit un tour à 2 jetons ou moins. Paliers : disponible (60 et plus), entamée, épuisée (sous 25).
- **Effets :** autorisation de posture × (1 + 0,15 × dette, dette plafonnée à 6), puis × 1,3 si la réserve est sous 50 (`cmdAuth`) ; ordre de déplacement retardé de 0,5 s par point de dette à partir de 1, plus 1 s si la réserve est sous 50 (`cmdOrd`) ; réserve sous 25 : un jeton de moins par tour.
- **Dette de coordination (`S.debt`, existante) :** elle s'accumulait déjà (+0,25 et +0,25 par crise ouverte par tour) et n'agissait que sur le score (axe T) et la résilience au-delà de 2. Elle allonge maintenant les délais. Réseau coupé : +0,2 par jeton et +0,1 par ordre de déplacement. « Coordonner » la réduit toujours de 1,5.
- **Coupure du réseau de commandement (`S.c2cuts`, `S.c2was`, `S.c2back`) :** chaque coupure ajoute 0,5 + 0,5 × la dette en cours (3 au plus). Le retour des liaisons n'efface rien : la dette reste à résorber.
- **Visible et latent (`cmdSnap`, `S.cmdSeries`) :** relevé à chaque tour. Visible : moyenne des infrastructures, de la confiance et du moral. Résilience latente (`cmdLat`) : 0,5 × min + 0,5 × moyenne de la réserve et de 1 − dette / 4. Tour de stabilité fantôme (`phOf`) : visible à 0,6 ou plus et résilience sous 0,5. Cause du tour : crises en parallèle, réseau coupé, effort supplémentaire ou ordres sans réseau.

**Interface :** bloc « État-major » dans l'onglet Crises (réserve, dette, cause en une phrase, explication repliée) ; badge EM dans la barre haute quand la réserve est sous 50 ; messages au journal (coupure, seconde coupure, retour des liaisons, paliers de la réserve). Au bilan, dans « Détails pour l'analyse » : courbes visible et latente par tour, tours de stabilité fantôme surlignés, réserve la plus basse, dette la plus haute, coupures, cause principale, et la mention « modèle de jeu inspiré de CSIM ; ce n'est pas une mesure ». La résilience latente n'est jamais résumée en jeu : elle n'est révélée qu'au bilan, comme la vérité des crises.

**Garde-fous :** la réserve est celle d'un état-major fictif, pas une note du joueur (garde-fou 7) ; le bilan reste visible du seul joueur ; jauge heuristique (garde-fou 9). Score inchangé : seul l'axe T lisait déjà la dette.

**Tests :** `uiv39.js` (français 1440 px, anglais 390 px) : bloc au niveau Complet et absent au niveau Simple, baisse de la réserve conforme au calcul puis remontée, délais d'autorisation (8, 12,8 et 16,6 s) et d'ordre, coupure, retour, seconde coupure, jetons au-delà de 3, réserve épuisée, badge, bilan avec courbes, même tirage et même trajectoire, pas de défilement horizontal, aucun texte manquant. `cmdcmp.js` : référence, script qui ne coordonne jamais, omniscient.

**Mesures du 14 novembre 2026, scripts seulement, niveau Complet**

- `cmdcmp.js`, 75 scénarios × 1 partie : référence 751 et 76 %, réserve la plus basse 96 % en moyenne, dette la plus haute 1,5, aucun tour de stabilité fantôme ; **script qui ne coordonne jamais 729 et 79 %, dette la plus haute 4,6, 38 % des tours en stabilité fantôme, 96 % des parties en ont au moins un** ; omniscient 792 et 95 %, aucun tour fantôme. 0,17 coupure du réseau par partie.
- Ne pas coordonner fait baisser le score (−22) mais pas la réussite (+3 points, échantillon d'une partie) : les jetons épargnés compensent les délais. La stabilité fantôme apparaît bien, mais ne coûte pas encore de mission aux scripts (défaut 60).
- Équilibre, 2 parties par scénario : omniscient 784 et 91 %, référence 751 et 78 %, sans aucun tir 747 et 77 %, tir sans vérifier 489 et 35 % avec 44 % de seuil 1, saturation 298 et 4 %, aucune force 196 et 0 %. 819 parties sur 2 128 changent de trajectoire (délais), mais les moyennes bougent peu. Omniscient à 0 % sur `g5` en 2 parties, puis 5 sur 6 (`scr.js g5 6`) : effet d'échantillon.
- Invariants : 608 parties finies et reproductibles (même signalement sur `i14` qu'en version 38). 53 200 clics au hasard sans blocage ni texte manquant. `uiv39.js` et les 26 autres tests d'interface sans erreur. Rythme : 5,0 crises par partie, première crise à 64 s, 73 % du temps sans crise. Conseil seul : 742 et 80 % au niveau Simple, 707 et 80 % au niveau Complet.

**Non vérifié :** aucun vrai joueur. Les scripts décident en 5 s et coordonnent dès que la dette dépasse 1,5 : ils ne laissent presque jamais la réserve baisser. Les valeurs de baisse et de remontée n'ont pas été réglées sur des parties humaines. Le modèle de CSIM lui-même n'a pas été consulté.

### 5.40 Lutte anti-sous-marine (version 40)

Demande de Naully du 18 novembre 2026 : des hélicoptères de lutte anti-sous-marine sur les bâtiments, le largage de bouées acoustiques en quantité réelle, la destruction par torpille et une mécanique de lutte anti-sous-marine. Branche `v40-asm`, partie de `v39-commandement` : **elle ne contient pas les travaux locaux du 17 novembre** (vitesse indépendante du zoom, piratage, déploiement par points), qui n'étaient ni commités ni joignables.

**Déjà présent avant :** le MH-60R embarqué sur le destroyer et le LCS (5.26), la crise `sub` (hypothèses sous-marin, biologique, épave), les bouées en triangle, le sonar trempé, la tenue du contact (`c.hold`, localisé à 7) et l'action « Presser ».

**Dotations de bouées (réelles, publiques)**

- P-8A : 129 bouées (Boeing, fiche P-8). MH-60R : 25 bouées (Naval History and Heritage Command, lanceur de 25 tubes). Recomplètement à la base pour l'avion, à bord pour l'hélicoptère (nouvel appareil à chaque décollage).
- Un cercle de détection du jeu représente 4 bouées réelles (`ASW.bpc`). Triangle : 3 cercles, 12 bouées. Barrière : 5 cercles en ligne espacés de 58, 20 bouées, posée en travers de la route de l'appareil. Un cercle sur la terre n'est pas posé ; un point de largage sur la terre est refusé.
- Hypothèse `sup.fuel` : la moitié de la dotation (65 bouées).

**Bouées passives ou actives (niveau Complet ; triangle passif seulement au niveau Simple)**

- Passives : rayon 52, 65 s, tenue du contact au rythme normal.
- Actives : rayon 70, 35 s, tenue × 1,8. Un vrai sous-marin insonifié est **alerté** 30 s (`c.alertU`) : les capteurs passifs le tiennent × 0,6, le contact se perd 1,5 fois plus vite, la torpille perd 0,15 de chance, et en règles réalistes il passe sous la couche thermique (`subDeep`). Le message du journal (`l.ping`) est le même quelle que soit la vérité : il ne révèle rien.

**Largage libre (`buoyHtml`, `buoyOrder`, `buoyDrop`, `buoyPts`, `buoyEdit`, `ASWP`)**

Fiche du P-8A et de l'hélicoptère : section « Bouées acoustiques » avec la dotation, le motif, le mode et « Choisir le point de largage » (1 jeton), puis clic sur la carte, en mer, hors crise ou avant. Sur téléphone, le bouton bascule sur la carte. Échap annule. L'action de crise « Larguer des bouées » reste un triangle passif au-dessus de la zone.

**Torpille (`torpL`, `torpEst`, `torpPk`, `torpLaunch`, `stepTorp`, action `kill`)**

- Remplace « Neutraliser le sous-marin », qui réussissait toujours et sans lanceur. Contact localisé, posture Engager (escalade proposée par la carte), 1 jeton, une torpille à la fois par contact.
- Lanceurs, dans cet ordre : destroyer à moins de 40 de la zone (tir immédiat) ; avion ou hélicoptère en vol, qui rejoint la zone puis lance à moins de 20 ; au niveau Complet, décollage de l'hélicoptère du bâtiment le plus proche. Dotations, valeurs de jeu : destroyer 4, P-8A 4, MH-60R 2. Le LCS n'en porte pas : son hélicoptère, si.
- Course de 12 s, tracée en pointillés vers le centre de la zone (pas vers la position vraie). Chance : 0,30 + 0,50 × tenue / 12 − pénalités d'arme, bornée à 0,10 et 0,85 ; puis − 0,15 si le sous-marin est alerté et − 0,15 s'il est sous la couche. Le joueur voit l'estimation sans ces deux malus cachés.
- Au but sur un vrai sous-marin : effets de l'ancienne neutralisation (tension + 1, piliers + 1, − 2, + 2, issue 0,9). Sur une baleine ou une épave : tir à tort (`falseEng`, − 6, − 6, − 4, tension + 0,8, issue 0). Manquée : tension + 0,3, sous-marin alerté 40 s, tenue ramenée à 2, contact perdu et zone de 150 : il faut le relocaliser.
- Un seul tirage `R()`, à l'issue d'une torpille sur un vrai sous-marin.

**Dossier et bilan :** barre « Tenue du contact » (x/12, localisé ou non), réussite estimée, torpille en route avec le temps restant, explication repliée « Comment chasser un sous-marin ». Bilan des pertes : bouées larguées (dont actives), torpilles lancées, au but, manquées, à tort. Fiche et ordre de bataille : ligne Torpilles. Aucun son d'arme.

**Garde-fous :** dotations de bouées réelles et publiques (capteurs, pas armes). Torpilles génériques : aucun nom, aucune portée, vitesse, charge ou guidage réels ; nombres et chances fictifs. La destruction ne rapporte aucun point direct.

**Tests :** `uiv40.js` (FR 1440 et EN 390) : dotations, barrière active et consommation, alerte, localisation, torpille du destroyer, une seule à la fois, issue au but, torpille à tort, avion envoyé lancer, torpille manquée et contact perdu, fiche avec vrais clics jusqu'au largage sur la carte, dossier, pas de défilement horizontal, aucun texte manquant. `stress.js labo` : `bouees_passives`, `bouees_actives`, `torpille_tenue7`, `torpille_tenue12`, `torpille_tenue12_alerte`. `bots.js` : `mkBot({ torp: true })` lance une torpille sur un contact localisé jugé sous-marin au lieu de le presser ; stratégie `torpille` dans `exploit`.

### 5.41 Bibliothèque « FOGLINE symboles et zoom » (version 41)

Demande de Naully du 19 novembre 2026 avec `FOGLINE_SYMBOLES_ZOOM_V1.zip` (29 catégories, 145 SVG, 4 silhouettes vues du dessus, `symbology.js`, `zoom-integration.js`, `symboles.css`, `manifest.json`, `APERÇU.html`). Choix de Naully le même jour : retirer **seulement** le bandeau permanent (dossiers de preuves et décisions inchangés) ; partir de la v39 GitHub et de la v40, publier un artifact d'essai séparé. Branche `v41-symboles`.

**Réutilisation :** le registre (`FZT`), les cadres (`fzFrame`), les pictogrammes (`fzMark`) et `tacticalSymbol` sont repris de `symbology.js`, sans module ES (page unique). Contrôle : les 145 symboles générés sont identiques aux fichiers `svg/<appartenance>/<type>.svg` du pack, à l'attribut `xmlns` et au libellé près. Les quatre silhouettes sont embarquées telles quelles en données (`FZSIL`). Libellés des types et des appartenances en français et en anglais (`fz.t.*`, `fz.a.*`).

**Calque de marqueurs (`#fzl`, `fzSync`, `FZM`) :** un bouton HTML par objet affiché, au-dessus du canevas, positionné en pixels écran à chaque image. Le calque n'est pas mis à l'échelle avec la carte : aucune compensation de zoom n'est appliquée. Les boutons ont `pointer-events:none` : le canevas garde le glisser, la molette, l'appui long et le clic ; `pickAt` consulte d'abord les cibles des marqueurs (`fzPick`, carré de 44, 48, 56 ou 74/64 px), puis l'ancienne recherche. Les boutons restent focalisables : Entrée appelle `mapClick(e, objet)` (`fzClick`), donc le même comportement qu'un clic (sélection, ordre de suivi, déplacement). Libellé accessible : « indicatif · type connu · appartenance ».

**Objets concernés :** vos unités sur carte, les navires visibles (le trafic déclaré reste en points en vue d'ensemble), l'écho sous-marin tenu, le convoi. Bouées et torpilles : pictogrammes de la bibliothèque dessinés sur le canevas. Restent en anciens symboles : sites, avions civils, incursion, pistes de missile (5.29), contacts perdus.

**Niveaux (`fzLevel`, `fzFactor`, `FZLV`) :** facteur = `cam.z / minZ()`, soit ×1 quand le théâtre entier tient à l'écran. Vue d'ensemble sous 1,6 (30 px, cible 44), vue tactique de 1,6 à 2,4 (38 px, cible 48), vue détaillée à partir de 2,4 (44 px, cible 56, ou silhouette 74 px, 64 px sous 850 px, badge 23 px). Le prototype du pack va de ×1 à ×3,2 ; ici le zoom monte jusqu'à `ZMAX` et reste en vue détaillée. Indicateur `#fzLvl` en tête de la colonne de zoom (niveau et facteur), 44 px, qui ouvre la légende.

**Ce que le joueur sait (`fzUnit`, `fzShip`, `fzShipAff`, `fzSub`, `fzConvoy`) :** aucune de ces fonctions ne lit `truth` avant le bilan (`S.over`).

- Unités : alliées, identifiées. Correspondance : destroyer → frégate, LCS, câblier et allié → navire de surface, P-8A, MQ-4C et MQ-9A → avion, F/A-18 → groupe aérien, MH-60R → hélicoptère, SEAL et FAST → infanterie, batterie → missile sol-air.
- Navire : étape 1 (`stgOf`, seulement détecté) → `classification: 'detected'`, symbole non classifié. Étapes 2 et 3 → navire de surface, ou frégate s'il est classé navire armé ou a tiré. Appartenance : même logique que `shipSidc` **sans** sa lecture de `truth` (raider localisé après un tir) ; classé civil → neutre, saboteur, leurre ou navire armé → hostile, fantôme ou estimation hostile au-dessus de 60 % ou marquage de zone → suspect, AIS → neutre, sinon inconnu.
- Écho sous-marin : aucun marqueur tant que le contact n'est pas tenu ; tenu mais non classé → contact non classifié, inconnu, sans silhouette, libellé neutre « Écho K… » ; classé sous-marin par le joueur → sous-marin hostile ; classé biologique ou épave → non classifié neutre.
- Statut `inconnu` ou `detected` : jamais de silhouette (`fzProfile`).

**Silhouettes et caps :** en vue détaillée seulement, pour porte-avions, frégate, sous-marin et navire de surface. L'angle vient du vecteur de déplacement projeté à l'écran (au départ : `s.hd` ou le premier point du trajet), proue à l'est. `fzCapAngle(cap, orientation) = cap − orientation − 90` est fourni pour un cap géographique ; la carte n'est jamais tournée (orientation 0). Seule l'image tourne : badge et texte restent droits.

**Étiquettes :** priorité au contact sélectionné (toujours affiché), puis aux hostiles, à l'écho sous-marin, aux unités, aux contacts, au trafic. Une étiquette qui chevauche une étiquette déjà placée ou un autre symbole est masquée (`data-label-hidden`) ; le focus clavier la rend visible.

**Listes et fiches :** symbole dans la liste des contacts, dans le titre de la fiche d'unité avec la ligne « Symbole : type · Allié ». **Légende :** en tête, les cinq appartenances, les cadres par domaine, les 29 catégories, les 4 silhouettes avec badge et les trois niveaux (niveau actif signalé), puis les anciens symboles. Ouverte depuis l'indicateur, elle suspend le temps et rend l'état précédent à la fermeture.

**Réglage :** menu « Symboles de la carte » : FOGLINE · zoom (défaut, `seuil.fz`) ou Anciens (canevas APP-6, V2 ou losanges, inchangés).

**Bandeau :** `#fict` masqué, `--bh` à 0 ; mention « EXERCICE FICTIF » dans la barre de titre (`.fxtag`, sur une ligne à part sur téléphone), au briefing et au bilan ; l'accueil la garde déjà.

**Tests :** `uiv41.js` (FR 1440, EN 390, 25 contrôles chacun) : bandeau absent et mention présente, tailles mesurées aux trois niveaux avec les vrais boutons + et −, retour, glisser de carte, sélection par clic à 14 px du centre, symbole de la fiche, contact détecté non classifié et indépendant de la vérité, identification après preuve à vue, classement navire armé et silhouette, sous-marin caché sans marqueur, écho tenu non classifié et sans silhouette même si la vérité change, sous-marin après classement, cinq couleurs et cadre suspect pointillé, caps 0/90/180/270/360, silhouette tournée seule selon le déplacement, légende au clavier (29 catégories, 5 appartenances, 4 silhouettes chargées, temps suspendu puis rendu), focus, Entrée, Tab, symboles des contacts, pas de défilement horizontal, aucun texte manquant, aucune erreur console. Captures `v41-detail-*.png`, `v41-legende-*.png`.

### 5.42 Huit missions uniques et accueil à trois modes (version 42)

Demande de Naully du 19 novembre 2026 : réduire le nombre de scénarios à des missions uniques, chacune avec un thème différent, dans différentes parties du monde ; accueil avec Campagne (grisée), Missions (active), Multijoueur (grisé). Branche `v42-missions`, à partir de `v41-symboles`.

**Missions (`MISSIONS`, `PLAYABLE`) :** huit scénarios existants, un par thème, sur les six théâtres, aux trois niveaux. Aucun scénario n'est modifié.

| Mission | Thème | Théâtre | Niveau |
|---|---|---|---|
| `c1` Réveil au port | Cyberattaque portuaire | Europe | Accessible |
| `f2` Le fond des mers | Câbles et fonds marins | Atlantique Nord, Shetland | Exigeant |
| `asw` Chasse en eaux profondes | Lutte anti-sous-marine | Atlantique Nord | Sévère |
| `l12` Tir de semonce | Combat naval et escalade | Atlantique Nord, mer de Norvège | Sévère |
| `g3` Pétrolier retenu | Prise de navire | Golfe de Guinée | Exigeant |
| `a4` Corridor commercial | Essaim de drones | Golfe d'Aden et mer Rouge | Exigeant |
| `e6` Évacuation sous regard | Évacuation de ressortissants | Méditerranée orientale | Exigeant |
| `m6` Sous le détroit | Guerre des mines | Détroit de Malacca | Sévère |

- `PLAYABLE()` ne renvoie plus que ces huit missions, dans cet ordre : accueil, catalogue d'un théâtre, tirage au hasard, exercice rapide et compteurs les suivent. Les 67 autres scénarios restent dans `scenarios.json` et `gen_db.py`, hors catalogue ; les bancs d'essai (`stress.js`) les jouent toujours. La reprise ne propose plus un scénario hors missions.
- Le catalogue d'un théâtre ne s'ouvre plus filtré sur « Accessible » pour un nouveau joueur : l'Atlantique Nord n'a pas de mission accessible et la liste était vide.

**Accueil :** trois modes en tête du menu : Campagne et Multijoueur grisés (`disabled`, « Bientôt »), Missions actif (`data-a="play"`, nombre de missions et de régions). Sur téléphone, Missions passe en premier. Ensuite : tutoriel (signalé « Recommandé pour commencer » à la première visite), reprise, comment jouer, légende. Le tirage au hasard et l'exercice rapide passent dans l'écran Missions. La carte du monde garde ses repères par théâtre.

**Écran Missions (`screenMissions`) :** une carte par mission avec son thème, sa région et son secteur, son titre, sa description, son niveau, sa situation, sa durée et le meilleur résultat. Boutons : tirage au hasard, par région (ancien choix du théâtre, `data-a="world"`), exercice rapide, accueil. Textes : « scénarios » devient « missions » dans le parcours.

**Mesures du 19 novembre 2026, scripts, niveau Complet, 4 parties par mission (`scr.js`) :**

| Mission | Référence | Omniscient | Aucun ordre |
|---|---|---|---|
| `c1` | 678 et 50 % | 762 et 75 % | 331 et 0 % |
| `f2` | 754 et 75 % | 819 et 100 % | 291 et 0 % |
| `asw` | 629 et 50 % | 835 et 100 % | 314 et 0 % |
| `l12` | 697 et 75 % | 793 et 100 % | 333 et 0 % |
| `g3` | 773 et 75 % | 742 et 100 % | 230 et 0 % |
| `a4` | 748 et 75 % | 776 et 100 % | 255 et 0 % |
| `e6` | 694 et 50 % | 811 et 100 % | 282 et 0 % |
| `m6` | 831 et 100 % | 786 et 100 % | 330 et 25 % |

Référence de 50 à 100 %, environ 69 % en moyenne ; omniscient à 75 % au moins. 4 parties : seuls les grands écarts comptent. `m6` paraît trop facile (référence 4 sur 4, aucun ordre 1 sur 4) ; `c1`, mission « Accessible », ne donne que 2 réussites sur 4 à la référence. Clics au hasard : 52 990, aucun blocage, aucun texte manquant, aucune erreur. Tests d'interface : `uiv42` et les 31 autres sans erreur, après adaptation au nouveau parcours de `ui5`, `uih`, `uit`, `uiw`, `uis`, `uim`, `uim2` et `uidq` (scénarios masqués remplacés par des missions, passage par « Par région »).

**Tests :** `uiv42.js` (FR 1440 et EN 390, 22 contrôles chacun) : trois modes dans l'ordre, deux grisés et sans effet, cibles de 44 px, reprise masquée hors missions, Missions au clavier, huit cartes, huit thèmes, six régions, trois niveaux, chaque carte ouvre son briefing, tirage parmi les missions, Atlantique Nord à trois missions, pas de défilement horizontal, aucun texte manquant, aucune erreur.

### 5.43 Ralenti au zoom, vitesse ×½ et temps indépendant de l'affichage (version 43)

Demande de Naully du 19 novembre 2026 : ralentir le déplacement des unités, surtout au zoom. Branche `v43-ralenti`, à partir de `v42-missions`.

**Cause de l'accélération au zoom :** la boucle jetait le temps au-delà de 0,1 s par image. En vue large, la carte est lourde à dessiner, les images sont lentes et le jeu tournait au ralenti ; au zoom, l'affichage s'allège et le jeu reprenait sa vraie vitesse. Mesure, processeur ralenti 4 fois, version 42 : 0,39 seconde de jeu par seconde réelle en vue large, 1,04 au zoom ×4. Le même défaut avait été corrigé le 17 novembre dans la copie locale de Naully (5.34 locale, non commitée) ; il est refait ici : plafond à 1 s par image (`loop.dt`), lissage des symboles écartés (`spreadSyms`) réglé sur le temps réel.

**Ralenti au zoom (`ZSLOW`, `zTime`, `zsPays`, `loop.zs`) :** au-delà du facteur 1,6 (vue tactique), le temps de jeu est multiplié par 1,6 / facteur, jamais moins de 0,25 : ×0,67 au facteur 2,4, ×0,4 à 4, ×0,25 à partir de 6,4. Tout ralentit ensemble (déplacements, délais, combats, rythme des crises) : l'équilibre ne change pas et les scripts, qui appellent `step` directement, ne sont pas concernés.

- Sans effet au tour par tour, au tutoriel et pendant l'avance rapide.
- Là où la pause est limitée (temps réel, niveau Complet ou mode difficile, hors horloge idéale), le ralenti consomme la réserve de pause : 1 − facteur par seconde réelle. Réserve épuisée : le ralenti s'arrête pour la partie (`S.zsOut`, message `l.zs.end`). Au niveau Simple facile, il ne coûte rien.
- L'indicateur de niveau (`#fzLvl`) affiche « temps ×0,4 » en ambre quand le ralenti agit.
- Menu : « Ralenti au zoom » Oui (défaut, `seuil.zslow`) ou Non.

**Vitesse ×½ (`#sp05`) :** nouveau bouton avant ×1 ; une crise à échéance ne la remonte pas (le retour automatique ne baisse que les vitesses au-dessus de ×1).

**Tests :** `uiv43.js` (FR 1440 avec processeur ralenti 4 fois, EN 390, 11 contrôles chacun) : vue large au temps réel, zoom ×4 à ×0,4 et indicateur, réserve consommée au niveau Complet, plancher ×0,25, réglage coupé, niveau Simple sans coût, réserve épuisée, bouton ×½, pas de défilement horizontal, aucun texte manquant, aucune erreur. Mesure après correction, processeur ralenti 4 fois : vue large 1,02 (2,5 s), zoom ×4 0,43. `uiv37`, `uimenu`, `ui5`, `uiv41`, `uiv42`, `uit fr 390`, `uig`, `uim`, `uiqx`, `uiv4` sans erreur. Clics au hasard : 52 923, aucun blocage, aucun texte manquant, aucune erreur.

**Non vérifié :** aucun vrai joueur ; le confort du ralenti et le coût en réserve de pause restent à observer. Le ralenti offre du temps de réflexion supplémentaire au niveau Simple facile.

### 5.44 Affichage au zoom, pointeurs et navigation fine (version 44)

Demande de Naully du 19 novembre 2026 : faire disparaître l'icône tactique quand on zoome sur un navire ou une autre unité, réduire la taille des bâtiments à l'échelle de la carte tactique, changer le pointeur de la souris, corriger les collisions (aucun navire ne doit flotter sur un continent), repérer les autres défauts d'affichage et de recherche de chemin. Branche `v44-affichage`, à partir de `v43-ralenti`.

**Navigation fine (`navRings`, `navRaster`, `navBuild`, `navGet`, `NB`, `navSnap`, `navLos`, `navCoarse`, `navAst`, `navA`, `navSmooth`, `route`, `navChk`, `navStep`, `navTo`)**

- **Cause :** les navires se déplaçaient sur le masque de 360 × 225 (une case = 4 unités de carte, environ 7 milles), plus grossier que les côtes OpenStreetMap affichées. Mesure `colm.js`, 25 scénarios × 2 parties, version 43 : 2 111 relevés de nos navires sur 49 679 et 9 604 relevés des autres navires sur 677 027 tombaient sur la terre affichée (îles et côtes norvégiennes, Shetland, Écosse, mer Égée).
- **Grille :** une case par unité de carte (1 440 × 900), tirée des côtes affichées (OpenStreetMap, sinon Natural Earth, sinon l'ancien masque), construite à la première route d'un théâtre (moins de 0,2 s pour l'Atlantique Nord). Une case est terre dès qu'un point de terre y tombe (quatre lignes d'échantillonnage par unité, recouvrement horizontal). Une mer fermée de moins de 2 000 cases compte comme terre ; les autres mers restent séparées (Baltique reliée à l'Atlantique Nord ; mer Noire, golfe de Suez et golfe de Corinthe isolés, car le Bosphore, le canal de Suez et celui de Corinthe font moins d'une case).
- **Routes :** recherche hiérarchique. Chemin sur une grille de 360 × 225 dont les passages viennent de la grille fine, puis A* fin (pondéré 1,3) dans un couloir de 2 cases autour (6 si besoin), enfin sur toute la grille. Pas de diagonale qui frôle une case de terre ; coût en plus à 1, 2 et 3 cases de la terre (0,6, 0,25, 0,08). Lissage : un raccourci n'est gardé que si toutes les cases traversées sont en mer (parcours de grille exact, plus deux bords à 0,3) et s'il ne s'approche pas de la terre plus que ses extrémités. Arrivée au point exact quand il est en mer ; destination sur la terre recalée sur la mer la plus proche, dans la même mer que le départ. 600 routes gardées en mémoire par théâtre.
- **Garde :** avant chaque segment, un navire (le vôtre, un contact, le convoi, un sous-marin) vérifie qu'il ne coupe pas la terre ; sinon la route est recalculée (au plus une fois par seconde). Un pas qui monterait sur la terre est annulé. Un navire créé sur la terre (`addShip`) est recalé en mer. Une unité à moins de 1,7 d'un point de passage dont la suite n'est pas en vue finit son approche au point exact : elle tournait auparavant sur place contre la côte (câblier bloqué 300 s dans `l5`).
- **Tout ce qui lisait le masque lit la grille fine :** `seaAt`, `nearSea` (même format qu'avant : `gx × 4 + 2` tombe au centre de la case fine), `offCoast` (2 cases de la terre au moins), écartement des unités (`sepStep`), bouées, patrouille, `landGrid` et `offLand` (affichage), aides de test `isLand`, `isDeep`, `coastAt`. L'ancien masque ne sert plus qu'au dessin de secours. Aucun tirage : la reproductibilité est intacte.
- **Coût :** routes de 1 à 4 ms en moyenne, 40 ms au plus sur des trajets d'un bout à l'autre d'un théâtre ; une partie de banc dure autant qu'en version 43.

**Zoom détaillé : silhouette seule, à l'échelle (`fzMapSymbol`, `fzSilPx`, `fzSilBase`, `FZUS`, `FZUL`, `FZSL`)**

- Au facteur 2,4 et au-delà, la silhouette remplace le symbole tactique : plus de badge. L'appartenance passe par le liseré de la silhouette et la couleur de l'étiquette (mêmes cinq couleurs). Un contact seulement détecté ou inconnu garde son symbole (règle de la version 41 : aucune silhouette ne doit révéler un type que le joueur ignore).
- Longueur (remplacée le 30 novembre 2026, voir 5.58) : 20 + 2,6 px par unité de carte affichée, de 28 à 64 px, multipliée par la longueur relative du type (destroyer 1, câblier 0,9, navire de surface 0,88, LCS 0,78, P-8A 0,8, MQ-4C 0,72, MQ-9A 0,66, chasseur 0,55, hélicoptère 0,5, porte-avions 1,4, sous-marin 0,82), jamais sous 22 px. Avant : 74 px fixes (64 sur téléphone). Une vraie échelle est impossible : un destroyer mesure 0,05 unité de carte. La cible de clic reste de 44 px au moins.
- Nouvelles silhouettes vues du dessus, dessinées pour FOGLINE dans le style du pack : avion de patrouille, chasseur, hélicoptère, drone, lanceur terrestre (batterie). L'équipe SEAL et le peloton FAST gardent leur symbole. Légende : neuf silhouettes, sans badge.

**Pointeurs de la carte (`curOf`, `setCur`, `#c[data-cur]`)** : SVG dessinés pour FOGLINE, point chaud au centre. Visée (carte), cible (objet sous le pointeur), déplacement (unité choisie), refus rouge (navire choisi au-dessus de la terre : il s'arrêtera sur la mer la plus proche), placement ambre (patrouille, bouées, zone d'exclusion), main fermée pendant le glisser. Souris seulement.

**Autres défauts trouvés et corrigés**

| Constat | Correction |
|---|---|
| Les marqueurs du calque HTML ne suivaient pas l'écartement des symboles : deux unités au même point se recouvraient | Le calque applique l'écartement (`_dx`, `_dy`) avec trait de rappel ; rayon réglé sur la taille des marqueurs |
| Les noms de lieux du canevas passaient sous les étiquettes des marqueurs (« ÎLES FÉROÉ » sur « LCS-2 ») | `flushLabels` évite les marqueurs et leurs étiquettes |
| Indicateur de niveau : « Ensemble » débordait de son cadre | Deux règles CSS portaient la classe `fzlv` (indicateur et liste de la légende) ; séparées |
| Pincement sur téléphone limité à un zoom de 8, contre 64 pour les boutons | Même plafond (`ZMAX`) |
| Téléphone : le message de la carte passait sous la rangée de zoom, la règle en milles aussi | Message placé au-dessus de la rangée, règle en haut à gauche |
| Navire bloqué contre une côte, la ligne vers le point suivant coupant un coin de terre entre deux échantillons | Parcours de grille exact dans `navLos` ; passage par le centre de la case de départ si besoin |

**Mesures du 19 novembre 2026, scripts seulement**

- `colm.js 3 2` (25 scénarios × 2 parties, référence) : nos navires sur la terre affichée 0 sur 48 895 (2 111 sur 49 679 en version 43), autres navires 0 sur 677 941 (9 604), sous-marins 0 sur 500 (3), convoi 0 sur 302 (2) ; aucun contact bloqué ; 5 de nos navires immobiles 3 s avec une route (6 en version 43 : deux unités qui visent le même point et que l'écartement repousse).
- Équilibre (`stress.js 2 inv exploit labo`, niveau Complet, 2 parties par scénario) : omniscient 788 et 93 %, référence 750 et 79 %, sans aucun tir 751 et 78 %, torpille 750 et 79 %, tir sans vérifier 470 et 30 % avec 46 % de seuil 1, saturation 304 et 5 %, aucun ordre 284 et 5 %, aucune force 190 et 0 % (versions 40 et 41 : 783 et 91 %, 749 et 78 %). Omniscient à 0 % sur `i18` en 2 parties, 80 % sur 10 (90 % en version 43) ; référence à 0 % sur `asw` en 2 parties, 50 % sur 6 : effets d'échantillon. 608 parties finies et reproductibles. Clics au hasard : 53 200, aucun blocage, aucun texte manquant, aucune erreur.
- `l5` et `i18`, 10 parties sur d'autres tirages (`OFF=1000 node scr.js l5,i18 10`) : `l5` référence 683 et 50 % (673 et 50 % en version 43), omniscient 784 et 90 % (805 et 100 %) ; `i18` référence 658 et 60 % (677 et 70 %), omniscient 717 et 80 % (749 et 90 %). Avant le correctif d'approche, l'omniscient tombait à 40 % sur `l5`.
- Tests : `uiv44.js` (35 contrôles), `uiv41.js` adapté (silhouette sans badge, 9 silhouettes), `uiv38`, `uip`, `uiv40`, `ui5`, `uigrp` relancés sur l'assemblage final ; `uih`, `uiv4`, `uiv42`, `uiv39`, `uiv37`, `uiv36`, `uiv35`, `uiv34`, `uiob`, `uimenu`, `uiqx`, `uidq`, `uig`, `uid`, `uis`, `uiw`, `uiq`, `uim`, `uim2`, `uia`, `uic`, `uit fr 390`, `uit en 1440` et `uiv43` passés avant le dernier correctif (approche finale des unités), sans erreur ni texte manquant.

**Non vérifié :** aucun vrai joueur, aucun vrai téléphone ; les pointeurs n'ont été contrôlés que par leur état (les captures ne montrent pas le pointeur). La lisibilité des silhouettes de 22 à 30 px en vue détaillée n'est pas observée. Les ports au fond d'un fjord ne sont plus atteignables : un navire s'arrête à l'entrée (18 unités pour Trondheim, 12 pour le site PORT de l'Atlantique Nord, 10 pour Tromsø). Lors d'un essai avec huit navigateurs en parallèle, MapLibre s'est déclaré prêt sans rien dessiner : le dessin de secours ne prend pas le relais dans ce cas (défaut 66).

### 5.46 Câbles sous-marins tracés en mer et liés à la mission (version 46)

Demande de Naully du 20 novembre 2026 : corriger l'emplacement des câbles à fibre optique ; ils ne sont visibles que dans le cadre de la mission. Branche `v46-cables`, à partir de `v44-affichage` (sans le déploiement de la version 45).

- **Constat :** chaque câble était une courbe de Bézier à trois points, sans lien avec les côtes : des portions passaient sur la terre (Islande · Féroé 19 relevés sur 81, Antalya · Chypre 17 sur 81, Singapour · Pontianak 7 sur 81) et les extrémités tombaient jusqu'à 42 unités de carte du port nommé. Les cinq câbles de l'Europe continentale sont terrestres de bout en bout (Paris, Francfort, Prague).
- **Tracé (`tools/cables.js`, `proto/th/cables.json`) :** chaque câble relie deux ports du théâtre (`ENDS`, d'après son nom) par la mer : route de la grille fine (5.44), fil tendu (on garde le point le plus lointain visible par la mer, avec une marge de 1,5 unité de la côte quand c'est possible), puis lissage contrôlé. Il part et arrive exactement aux ports ; seuls les 9 premiers et derniers milles de carte peuvent traverser la côte (atterrissage). Les points sont recopiés dans `CABLE_DEF` (Atlantique Nord, `src.html`) et dans `th/theatres.json` (autres théâtres). L'Europe continentale garde ses liaisons terrestres, converties en lignes brisées de même forme ; aucune mission ne les montre (règle suivante).
- **Géométrie (`qb`, `cabL`) :** un câble est une ligne brisée ; `qb(c, u)` donne le point à la fraction `u` de sa longueur. `nearestOn` échantillonne 80 points. Le dessin suit la ligne.
- **Visibilité (`cabUse`) :** une mission n'a de câbles que si son script, son tirage de crises ou ses objectifs contiennent `sabotage` ou `seabed` ; elle garde alors seulement les câbles de `sc.assets`. Sinon `CABLES` est vide : rien n'est dessiné, aucun câble n'entre dans les infrastructures ni dans les cibles des raids et salves. 28 scénarios sur 76 gardent des câbles ; parmi les huit missions, `f2` (L1, L2), `l12` (L4) et `m6` (L1, L2). L'entrée « Câble » de la légende de carte n'apparaît qu'avec des câbles.
- **Garde-fous :** géographie réelle, liaisons fictives : les noms relient des ports réels, mais aucun câble réel n'est reproduit.

**Tests :** `uiv46.js` (FR 1440 et EN 390, 16 contrôles chacun) : 25 câbles en mer hors atterrissage et aboutissant aux ports, câbles des huit missions, légende de carte, zones de fonds marins en mer à moins de 12 du câble, cible du saboteur en mer sur le câble et atteignable par sa route, pas de défilement horizontal, aucun texte manquant, aucune erreur. `uiv38.js` : la partie de chasse demande désormais 2 crises sous-marines au moins (le tirage 60 en donne 2 depuis que `asw` n'a plus de câbles ; 2 à 5 sur 10 tirages).

**Mesures du 20 novembre 2026, scripts seulement, niveau Complet :**

- Banc (`stress.js 2 inv exploit labo`) : omniscient 785 et 90 %, référence 736 et 74 %, tir sans vérifier 472 et 32 %, aucun ordre 273 et 5 %, aucune force 188 et 0 % (version 44 : 788 et 93 %, 750 et 79 %). Par groupe, référence : missions sans câbles 751 et 80 % (inchangé), missions avec câbles 712 et 64 % (752 et 79 %) ; omniscient 799 et 95 % sur les missions avec câbles (810 et 98 %).
- Autres tirages (`OFF=1000 scr.js`, 28 missions avec câbles × 6 parties) : référence 728 et 70 % contre 736 et 74 % en version 44, omniscient 804 et 97 % dans les deux cas. Les plus touchées : `l4` (Bodø · Tromsø, côtier) 50 % contre 83 %, `i6` 33 % contre 100 % (consigne « aucune réaction à tort », sans lien direct avec les câbles), `l8` 33 % contre 50 %.
- Lecture : les câbles suivent maintenant les côtes et sont plus longs ; le saboteur vise le point le plus éloigné des navires, donc plus loin qu'avant. Les missions avec câbles deviennent plus dures pour le script de référence (environ 5 à 10 points de réussite, selon le tirage), sans gêner l'omniscient. Rien n'a été réglé pour compenser.
- Correctif des scripts : `bots.js` et le conseil (`advise`) envoyaient le câblier vers `pts[1]`, l'ancien point de contrôle de la courbe ; ils visent maintenant le point du câble le plus proche (`nearestOn`).
- 608 parties finies et reproductibles ; signalement nouveau : une crise sous-marine ouverte plus de 8 tours (`asw`, tirage 90), `asw` n'ayant plus de câbles. Clics au hasard : 53 200, aucun blocage, aucun texte manquant, aucune erreur. Tests d'interface : `uiv46`, `uiv44`, `ui5`, `uiob`, `uiv42`, `uih`, `uiv40`, `uit` (FR 390 et EN 1440), `uiv41`, `uiv38`, `uiv34`, `uigrp`, `uip`, `uig` sans erreur.

**Non vérifié :** aucun vrai joueur ; les tracés suivent la grille du jeu et des ports choisis par nom, pas les routes réelles des câbles.

### 5.47 Catalogue naval, groupes et allocation par mission (version 47)

Demande de Naully du 20 novembre 2026 : intégrer un catalogue de la marine américaine (26 fiches par famille), 9 modèles de groupes et un profil d'allocation explicite par mission, avec les spécifications naval V2, aérien V1, terrestre et amphibie V1 et groupes tactiques. Branche locale `work`, à partir de `v46-cables`. Choix de Naully : reconstruire les fiches et groupes absents de l'archive, partir de `v46-cables`, proposer une composition recommandée modifiable dans le profil, garder la mention fictive actuelle (barre de titre, briefing, menu, bilan) sans bandeau permanent.

- **Données (`gen_naval.py` → `naval-catalogue.json`, `UNITS.md`) :** 20 capacités, 7 familles, 26 classes (type, configurations, instance séparés), 3 aéronefs embarqués (MH-60R avec bouées et 2 torpilles, MH-60S sans action acoustique, MQ-8 historique), 4 équipes de 4 personnes (VBSS, technique, médicale, amphibie), 9 groupes, 3 niveaux de portée et 8 profils. Chaque fiche sépare les faits publics (avec sources) et les valeurs de jeu fictives. « Disponible » signifie « allouable dans ce scénario », jamais une disponibilité réelle. 8 fiches reconstruites (Ticonderoga, Harpers Ferry, Los Angeles, Seawolf, Ohio SSGN, Zeus, Pathfinder, Constellation) sont marquées d'un astérisque dans `UNITS.md` ; Avenger est une référence datée, Constellation une fiche documentaire sans allocation.
- **Portées :** local 6 points, 2 navires, 1 aéronef en l'air, 1 équipe déployée, 2 bouées par MH-60R ; régional 10, 3, 2, 2, 4 ; étendu 20, 5, 3, 3, 6. Le plafond appliqué est le minimum de la portée et du profil. Un champ absent hérite ; une liste vide n'autorise rien.
- **Profils retenus :** `c1` local, LCS SUW ; `f2` régional, groupe infrastructures ; `asw` étendu, Burke, Virginia, LCS SUW, Zeus et Lewis and Clark (16 points), ravitaillement par le Lewis and Clark (réserve de 12) ; avant le 20 novembre au soir, la recommandation comptait un second LCS à la place du ravitailleur, ce qui rendait le ravitaillement impossible ; `l12` régional, groupe de surface ; `g3` local, LCS SUW, forces spéciales permises, aucun groupe ; `a4` étendu, groupe de surface, groupe aéronaval permis (+0,3 de tension au lancement, annoncé avant l'engagement) ; `e6` régional, groupe de sauvetage, forces spéciales permises, groupe amphibie « surdimensionné » ; `m6` local, groupe chenal et mines, Avenger permis comme référence historique.
- **Règles (`naval-alloc.js`, module partagé page et Node) :** `resolveMissionAllocation`, `evaluateUnitAvailability`, `evaluateTaskGroupCompatibility`, `validateFleetSelection`, `allocateMissionResources`. États affichés en texte : adapté, surdimensionné, incompatible, non alloué, hors budget, capacité manquante, référence documentaire. La composition recommandée est calculée (profil, sinon recherche) ; une alternative est proposée quand une sélection échoue. Un groupe n'a pas de coût propre : chaque navire compte. Plusieurs navires d'une même classe reçoivent chacun un identifiant (`LCS-1`, `LCS-2`), leurs aéronefs (`-H1`, `-D1`), équipes (`-T1`) et stocks.
- **Contrôles en partie :** revalidation au lancement et à chaque ordre qui consomme une ressource (`checkEngage`). Capacités selon la configuration choisie : un LCS SUW ne drague pas de mines (`why.nomcm`), un MH-60S n'a aucune action acoustique, l'évacuation demande `lift`, l'inspection des fonds marins `sonar` ou `seabed_survey`. Cycles conservés : départ et récupération d'aéronef 6 s, équipe 8 s. Pas de double déploiement ni de stock négatif ; les bouées ne sont jamais rechargées implicitement (ravitaillement explicite par un pétrolier). Le retour d'un hélicoptère est bloqué tant que son équipe n'est pas récupérée. Le rappel général liste chaque rappel refusé et sa raison. Un sous-marin n'écoute qu'avec l'ordre « Écouter » (`u.listen`).
- **Connaissance :** les observations d'équipe entrent au dossier (`addEv`, source `team`) ; aucun contact inconnu n'est révélé.
- **Écrans :** catalogue (recherche, filtres famille et disponibilité, fiche, export JSON, raison de non-allocation ; le JSON s'affiche aussi dans un cadre avec « Copier », car un artifact bloque les téléchargements) ; préparation de mission (profil, budget, plafonds, groupes, composition, états) ; groupes personnalisés enregistrés dans le navigateur seulement (`seuil.groups`, composition initiale uniquement, ce que l'écran dit). Marqueurs TG, clic droit, Maj+F10, bouton « Actions » sur téléphone et cibles de 44 px conservés.
- **Sauvegarde (`seuil.save`, version 1) :** profil, composition, stocks, moyens engagés, transports, file d'ordres en données et état du générateur `R`. Automatique à chaque tour, manuelle depuis le menu. À la reprise : sélection revalidée contre le profil (sauvegarde refusée sinon), stocks bornés, partie ouverte en pause. Effacée au bilan.
- **Garde-fous :** valeurs de combat fictives et inchangées ; aucune portée, charge ou procédure réelle n'est ajoutée. Les fiches citent cependant des noms de systèmes d'armes réels comme faits publics sourcés (point ouvert 80).

**Tests :** `naval-alloc.test.js` (14 tests Node) ; `uiv47.js` (130 contrôles, FR 1440 et EN 390) : catalogue, cadre d'export à copier, préparation, budget, alternative, MCM et SUW, identifiants, plafonds, dernière bouée, équipes, rappel partiel, sauvegarde et reprise déterministe, sauvegarde falsifiée refusée, connaissance, parcours jusqu'au bilan, cibles de 44 px, pas de défilement horizontal, aucun texte manquant, aucune erreur.

**Mesures du 20 novembre 2026, scripts seulement :**

- Mêmes tirages, version 46 contre 47, 8 parties par mission (référence) : `c1` 75 → 88 %, `f2` 38 → 38 %, `asw` 88 → 63 %, `l12` 100 → 75 %, `g3` 63 → 50 %, `a4` 88 → 100 %, `e6` 25 → 38 %, `m6` 100 → 100 %.
- 16 autres parties (`OFF=1000`) : `asw` référence 56 → 69 %, omniscient 94 → 75 % ; `l12` 81 → 75 % et 94 → 88 % ; `g3` 69 → 63 % et 88 → 81 % ; `e6` 44 → 31 % et 94 → 100 %. Sur 24 parties, `asw` omniscient passe de 22 à 19 réussites (bouées finies et plafond d'aéronefs, à confirmer), référence 16 dans les deux versions.
- Lecture : écarts de quelques parties sur 8 à 24, donc peu concluants hors `asw` omniscient. Les échecs de sabotage de `f2` existaient avant. Dans `m6`, ne donner aucun ordre réussit encore souvent (défaut antérieur). Rien n'a été réglé pour compenser.
- Banc `stress.js 2 inv exploit` (76 scénarios, dont 8 avec profil naval) : 608 parties finies et reproductibles, aucune erreur de page ; omniscient 785 et 91 %, référence 737 et 74 %, tir sans vérifier 483 et 34 % (seuil 1 franchi 44 %), aucun ordre 275 et 6 %, aucune force 195 et 0 % (version 46 : 785 et 90 %, 736 et 74 %, 472 et 32 %, 273 et 5 %, 188 et 0 %). Sur ces 2 tirages, l'omniscient réussit les huit missions à profil naval (2 sur 2 chacune) ; la référence échoue 2 fois sur 2 en `c1` et 1 fois sur 2 en `g3` et `e6`. Échantillon minuscule : seuls les grands écarts comptent.
- Banc `stress.js 2 pair` : moyennes tenues 712, contestées 707, horloge idéale 720 ; aucune erreur de page. Effets positifs d'hypothèses cédées sur de petits échantillons (`adv.weap` +59 sur 7, `ally.none` +27 sur 6), déjà relevés dans les versions précédentes.
- Clics au hasard (`stress.js 2 monkey`) : 53 114, aucun blocage, aucun texte manquant. Banc `stress.js 2 labo` : mécaniques isolées inchangées (hélicoptère identifie et rentre 8 fois sur 8, bouées, torpille, essaim). Tests d'interface : `uiv46`, `uiv44`, `uiv42`, `uiv41`, `uiv43`, `uiv40`, `uiv39`, `uiv38`, `uiv37`, `uiv36`, `uiv35`, `uiv34`, `uiv4`, `uigrp`, `uip`, `uig`, `uimenu`, `uiqx`, `uidq`, `uiw`, `uis`, `uim`, `uim2`, `uia`, `uic`, `uiq`, `uid`, `uib`, `uit` (FR 390 et EN 1440), `ui5`, `uih`, `uiob` sans erreur. `uiv41` (sélection par clic en EN 390, un contact passait sous le doigt) et `uiv43` ont échoué une fois pendant une exécution en parallèle du banc, puis réussi seuls.

**Banc naval `navlab.js` (20 novembre 2026, soir) :** partie A, 83 contrôles ciblés : cycle d'hélicoptère (6 s, retour, 6 s, 45 s de remise en condition), plafond d'appareils, bouées finies et jamais rechargées implicitement, ravitaillement, torpilles, MH-60S sans action acoustique, MQ-8 refusé par tous les profils, équipes (8 s, plafond, observation au dossier, reprise à 25, transfert de bord), équipe héliportée (dépose, retour bloqué, rappel général, appontage), carburant épuisé avec une équipe dehors, capacités selon la configuration (dragage, évacuation, relevé des fonds), écoute du sous-marin, perte d'un bâtiment avec appareil et équipes, groupe aéronaval, relais de commandement, flotte invalide remplacée, sauvegarde et reprise en vol. Partie B : parties complètes jouées par le script de référence avec des clics au hasard sur les fiches de bâtiments et d'appareils, des poses de bouées, des actions de crise et une sauvegarde suivie d'une reprise par partie ; contrôle à chaque seconde des états d'appareils et d'équipes, des stocks, des plafonds, des positions, du journal et des raisons d'actions grisées. Résultat après corrections, 6 parties par mission et 2 à 3 flottes par mission : aucun défaut, aucune erreur de page, aucun texte manquant, toutes les parties finies, état identique après sauvegarde et reprise.

**Défauts trouvés et corrigés par ce banc :**
- `playGame` (`bots.js`) ignorait la flotte demandée : tous les essais de flottes précédents jouaient en fait la composition recommandée.
- Ravitaillement impossible avec la composition recommandée de `asw` : le profil prévoit un Lewis and Clark, absent de la recommandation (corrigé, voir les profils).
- Bilan des bouées faux après un ravitaillement : les bouées rechargées n'étaient pas comptées (`rc.res`).
- Pose de bouées près d'une côte : l'ordre était accepté puis la pose échouait si les points du motif tombaient à terre ; ces points sont maintenant rapprochés du centre (`buoyFit`, toutes missions).
- Rappel d'un appareil : l'état « Retour » ne s'affichait qu'au pas suivant ; il s'affiche dès le clic, aussi pour le rappel général.
- Actions grisées sans raison : collecte déjà en cours (`why.job`), et les lignes d'information « aucun avion » et « aucun bâtiment » de la crise de navire sans transpondeur.

Après ces corrections : `uiv47` (130 contrôles, avec une flotte à deux LCS explicite pour le contrôle des stocks distincts), `ui5`, `uiv46`, `uiv44`, `uiv40`, `uih` sans erreur ; `stress.js 2 inv exploit labo monkey` : 608 parties finies et reproductibles, aucun signalement, référence 738 et 74 %, omniscient 785 et 91 %, tir sans vérifier 487 et 35 %, aucun ordre 276 et 6 %, 53 200 clics sans blocage ni texte manquant.

**Lutte sous-marine par unité (21 novembre 2026) :** demande de Naully : rendre jouables le sonar actif d'un sous-marin, la détection d'un sous-marin adverse et le tir de torpille, ainsi que les hélicoptères et les bouées. Constat avant correction, avec de vrais clics : la fiche du sous-marin n'offrait aucune action de lutte sous-marine ; celle de l'hélicoptère n'offrait que les bouées ; le sonar trempé et la torpille ne passaient que par le dossier de crise, qui choisit lui-même l'unité ; l'écoute passive d'un sous-marin ne portait qu'à 14 ; la zone probable était centrée sur la terre dans 29 % des cas (116 sur 400), ce qui faisait échouer la pose de bouées au centre.
- **Sonar actif** (`aswPing`, `pingR`) : sous-marin portée 75, bâtiment doté de la capacité `sonar` 60, MH-60R en sonar trempé 52 avec 8 s de stationnaire ; 1 jeton ; recharge 20 s (14 s pour le sonar trempé) ; refusé hors de portée de la zone, pendant un décollage ou un retour. Il pose un capteur actif bref à la position de l'unité : la boucle de détection existante localise le contact (un sonar à portée suffit) et alerte le sous-marin adverse (30 s, contact plus difficile à tenir, torpille moins sûre). Le journal dit tout de suite s'il y a un écho à portée, sans dire de quoi il s'agit. Le sonar du sous-marin et le sonar trempé passent sous la couche en mode réaliste, pas celui d'un bâtiment. Un sous-marin qui émet a sa position révélée 30 s (affichage).
- **Écoute passive du sous-marin :** portée 60 à vitesse lente, 36 au-delà, sans alerter l'adversaire.
- **Torpille depuis une unité précise** (`torpu:<unité>`) : contact localisé, posture Engager (passage annoncé et autorisé comme pour la décision « kill »), 1 jeton ; portée 55 pour un sous-marin, 40 pour un bâtiment ; un hélicoptère ou un avion à plus de 20 est envoyé larguer. Même résolution que la torpille existante (touché, manqué, tir à tort sur un contact biologique ou une épave).
- **Source unique :** ces actions sont dans `crisisActions` de la crise sous-marine, marquées `unit`. La fiche de l'unité les affiche (section « Lutte sous-marine », `aswUHtml`, bouton `uact`) ; le dossier de crise ne les répète pas et renvoie vers les fiches. Le script de référence emploie le sonar actif quand il n'a ni bouées ni sonar trempé.
- **Zone probable** toujours centrée en mer (`subZone`).
- **Tests :** `navlab.js` partie A, 27 contrôles de lutte sous-marine (portée, recharge, localisation, alerte, écoute passive selon la vitesse, sonar de coque, sonar trempé en stationnaire, torpilles du sous-marin, du destroyer, de l'hélicoptère et de l'avion, tir à tort sur un contact biologique, MH-60S exclu, dossier sans doublon, frégate d'une mission classique) ; `uiv47.js` section 11 avec de vrais clics en FR 1440 et EN 390 : sonar actif du sous-marin, torpille après passage en Engager, bouées de l'hélicoptère posées par un clic sur la carte.
- **Mesures après ce changement (scripts) :** `navlab.js 4` : 110 contrôles ciblés réussis, 32 parties au hasard sans défaut ni erreur, état identique après sauvegarde et reprise ; `stress.js 2 inv exploit labo monkey` : 608 parties finies et reproductibles, référence 735 et 73 %, omniscient 787 et 91 % (`asw` omniscient 831 contre 769), tir sans vérifier 489 et 36 %, 53 200 clics sans blocage ; mécaniques isolées : bouées actives localisent 7 fois sur 8 contre 4 (zone en mer), torpille sur contact tenu 67 à 79 %. `uiv47` 148 contrôles, `uiv40`, `ui5`, `uiv46`, `uiv44`, `uih` et `uiv41` sans erreur (`uiv41` attend désormais que l'écartement des symboles se stabilise avant de viser une unité : la nouvelle flotte de `asw` groupe plusieurs symboles autour du destroyer).
- **Non vérifié :** aucun vrai joueur ; l'équilibre entre bouées, sonar actif et écoute passive n'est mesuré que par scripts ; l'adversaire ne riposte pas contre un sous-marin qui émet.

**Non vérifié :** aucun vrai joueur ; les scripts n'utilisent ni les équipes, ni le rappel général, ni le ravitaillement, ni les groupes personnalisés ; les 8 fiches reconstruites et les sources n'ont pas été relues par un spécialiste ; les spécifications aérienne V1 et terrestre et amphibie V1 ne sont reprises que pour les aéronefs embarqués et les équipes.

### 5.48 Présomption automatique, relèvements et scénarios variables (version 48)

Demande de Naully du 22 novembre 2026 : faire la rétro-ingénierie de la démo de *Jane's Fleet Command* (archive `Fleetcom.zip`), puis l'adapter à FOGLINE. Choix de Naully parmi les lots proposés : 1, 2 et 4. Analyse : document de projet `claude/FOGLINE-retro-fleet-command.md`. Analyse statique seulement (fichiers de doctrine et de mission en clair, structure des bases, chaînes de l'exécutable) ; la démo n'a été ni lancée ni jouée et l'exécutable n'a pas été désassemblé. Seules des idées de mécanique sont reprises, réécrites pour FOGLINE : aucun code, texte, image ni valeur de la base de la démo. Branche `v48-fleetcom`, à partir de `main` (version 47) ; poussée sur GitHub et fusionnée dans `main` le 24 novembre 2026, à la demande de Naully (« déploie la version 48 »).

**Lot 1 : présomption automatique (`PRSM`, `presRule`, `presStep`, `presNear`, `presWhy`, `presAct`, `presHtml`, `srcHtml`)**

D'après le classement automatique de la démo, qui pose « supposé hostile » ou « supposé ami » sur un simple comportement.

- **Règles**, lues sur ce que le joueur voit, jamais sur la vérité ni sur les preuves. Contact sans transpondeur, pas encore identifié (étape 1 ou 2), ni classé par le joueur, suivi depuis 4 s au moins :
  - **immobile près d'un site ou d'un câble** (20 s sans bouger, à moins de 95) : supposé hostile ;
  - **émet sans transpondeur** (source d'un signal localisé) : supposé hostile ;
  - **allure lente loin des sites** (vitesse sous 6,6, aucun site ni câble à moins de 150) : supposé neutre.
- Évaluée toutes les 2 s ; une présomption posée tient 15 s au moins. Elle s'efface dès que le contact est identifié à vue, visité, classé par le joueur ou qu'il a tiré.
- **Ce n'est pas une preuve.** Elle ne change ni `posterior`, ni l'identité affichée (`shipSidc`, `fzShipAff`), ni la doctrine de tir (`docWhy`). Seul effet de jeu : la réaction aux contacts de niveau « Suspect » (5.17) part aussi vers un contact supposé hostile.
- **Affichage :** anneau tireté et étiquette « SUPP. HOSTILE » (ambre) ou « SUPP. NEUTRE » (gris) sur la carte ; ligne « Présomption automatique » du dossier, avec la règle appliquée et le rappel qu'elle n'ouvre pas le tir ; mention dans le tableau des contacts ; message au journal pour une présomption hostile (un par 12 s au plus). Le dossier donne aussi l'**origine du contact** (capteur de telle unité, émission localisée, transpondeur, dernière position connue) et l'**âge de la piste**.
- **Bilan (`expEnd`) :** présomptions posées, justes et fausses (`S.presLog`) ; actions lancées sur simple présomption, sans aucune preuve (tir, visite, brouillage, cyberattaque), et celles qui visaient un navire non hostile (`S.presAct`, `S.presBad`).
- **Règle écartée :** « fait route vers un site ». Mesurée sur 48 parties, elle était juste 2 fois sur 43 : le trafic civil passe partout près des sites, et les navires adverses sont identifiés à vue avant qu'elle ne joue. Elle n'est pas dans le jeu.
- Pas de présomption au tutoriel.

**Lot 2 : relèvements et recoupement (`BRG`, `brgH`, `brgUnits`, `brgLines`, `brgFix`, `brgStep`, `brgDeg`, `brgHtml`)**

D'après les lignes de relèvement des émissions interceptées de la démo.

- Chaque unité sur carte dotée d'un capteur, à moins de 260 d'un émetteur, donne un **relèvement** vers lui : une direction, pas une distance. Le silence radar ne l'empêche pas (écoute passive).
- **Recoupement :** deux unités vues de l'émetteur sous un angle de 30° au moins. Les relèvements sont remesurés toutes les 4 s.
  - Émetteur réel : petite erreur (0,05 rad au plus) ; le point de recoupement reste stable (moins de 75 d'écart entre deux mesures). La zone d'incertitude se recentre sur ce point et se réduit à `14 / sin(angle)`, bornée de 18 à 60. **Elle ne localise pas** : il faut encore envoyer un moyen (le verrou reste à 17, par l'avion ou le drone, comme avant).
  - Écho sans objet : les relèvements divaguent (0,8 rad au plus). Après 4 mesures instables, l'écho est écarté sans jeton et compté comme faux positif écarté.
- Gratuit : le prix est le placement des unités. Le bruit vient d'un hachage (identifiant du signal, unité, période) : aucun tirage de `R()`, reproductibilité conservée.
- **Affichage :** lignes de relèvement sur la carte, croix au point recoupé ; dossier du signal avec les relèvements chiffrés et l'état (aucune unité à portée, un seul relèvement, unités trop alignées, premier recoupement, stable, instable). Bilan : signaux recoupés, échos écartés par relèvement.
- Pas de relèvement au tutoriel.

**Lot 4 : scénarios variables (`varScript`, `scVaries`, `sc.grp`, `S.varOut`, `CFG.novar`)**

D'après le format de mission de la démo (probabilité d'inclusion, groupes dynamiques, boîtes de départ).

- Une entrée de `script` peut porter : une **fenêtre de tours** `[a, b]` à la place du tour ; une **liste de cibles** possibles à la place de la cible ; en 4e position `{'p': probabilité d'inclusion}` ou `{'g': groupe}`. `grp` donne pour chaque groupe `[minimum, maximum]` d'entrées retenues.
- Le tirage emploie un générateur séparé (`seed ^ 0x7A51C0DE`), comme `drawAssumptions` : même tirage, même variante. Les entrées d'une mission variable ne reçoivent pas le décalage aléatoire d'un tour. Les 68 scénarios sans option sont joués exactement comme avant.
- `CFG.novar` joue le script complet (première valeur de chaque fenêtre et de chaque liste, toutes les entrées), avec le même emploi de `R()` qu'en version 47 ; `navlab.js` l'emploie.
- **Huit missions variables (`VAR` dans `gen_db.py`) :** `c1` (un seul des deux événements de fin), `f2`, `l12`, `a4`, `m6` (un ou deux événements de fin), `asw` (deux ou trois contacts sous-marins sur trois, détresse à 60 %), `g3`, `e6` (événements supplémentaires à 30 à 50 %). Seuls des types de crise déjà présents dans la mission ou dans son tirage sont employés.
- Une tâche « clore » dont la crise est écartée devient sans objet (`objNA`, règle existante).
- **Affichage :** le briefing annonce que la mission varie ; le bilan donne la variante jouée et les événements écartés (révélés à la fin seulement).
- **Non repris du lot 4 :** objectifs à parent et fenêtres de temps par objectif (les phases donnent déjà l'ordre et l'échéance) ; couloirs de trafic civil (le trafic aérien et maritime existe déjà).

**Vitesse de jeu par défaut ×½ (`SPD0`, `spd0`), demande de Naully du 24 novembre 2026**

- Une partie démarre à ×½ au lieu de ×1. Tous les retours automatiques visent aussi ×½ : crise à échéance (au-dessus de ×½), pause automatique du niveau Simple, fin d'avance rapide, arrêt du semi-réel au-dessus de ×4. Le message du journal dit « vitesse ramenée à ×½ ».
- **Le tutoriel reste à ×1** (`spd0()` renvoie 1) : ses étapes sont réglées sur ce rythme.
- Le joueur garde ×1, ×2, ×4, ×8 et ×16 ; son choix n'est pas enregistré d'une partie à l'autre.
- Les durées affichées au catalogue et à la préparation sont calculées à ×½ : elles doublent (16 tours : environ 16 min ; 22 tours : environ 22 min).
- Le moteur, les délais simulés et le score ne changent pas : les scripts jouent sans horloge réelle. Le ralenti au zoom (5.43) s'applique en plus.
- Tests : `uiv34.js` et `uiv37.js` attendaient un retour à ×1 ; ils attendent maintenant ×½. `uiv48`, `uiv43`, `uimenu`, `uiqx`, `uigrp`, `ui5`, `uih`, `uig`, `uiv44`, `uiv47`, `uit` (FR 390, EN 1440), `tourcmp` et 53 200 clics au hasard sans erreur. `uiv47.js` a échoué une fois sur un contrôle au format téléphone (bouton de torpille), puis réussi seul : contrôle sensible au rythme d'exécution.
- Non relancé après ce changement : `stress.js inv exploit labo` (le moteur n'est pas touché).

**Avertissement de three.js retiré (`three_quiet` dans `build.py`), signalé par Naully le 24 novembre 2026 :** la console affichait « Scripts build/three.js and build/three.min.js are deprecated with r150+ ». C'est un avertissement de three.js r159, sans effet sur le jeu. `build.py` remplace cette seule instruction par `void 0,` à l'assemblage et s'arrête si elle est introuvable ; `vendor/three.min.js` reste le fichier d'origine. Le format classique n'existe plus à partir de r160 : monter de version demandera de passer aux modules ES, donc de charger le globe autrement (un module inséré dans la page s'exécute après les scripts classiques). Contrôle : console sans avertissement, `THREE.REVISION` 159, globe de l'accueil affiché ; `uiv37` (relief, vue 3D), `uih`, `ui5` et `uiv48` sans erreur.

**Corrigé au passage :** `uiv44.js` visait un point de terre fixe ; un navire civil proche faisait passer le pointeur de cible avant le pointeur de refus. Le test écarte maintenant les contacts sous ses deux points de visée.

**Tests :** `uiv48.js` (41 contrôles, vrais écrans, FR 1440 et EN 390) : présomption sur un contact immobile près d'un site, sans effet sur l'estimation, l'identité ni la doctrine ; dossier, journal, bilan ; effacement à l'identification ; présomption de neutralité ; recoupement par deux unités écartées (zone réduite, position proche de l'émetteur, pas de localisation gratuite) ; un seul relèvement ; unités alignées ; écho sans objet écarté ; même tirage, même résultat ; variantes des huit missions (plusieurs déroulements, tours dans les bornes, minimum des groupes), script complet sur demande, missions classiques inchangées ; annonce au briefing ; pas de défilement horizontal ; aucun texte manquant.

**Mesures du 22 et du 23 novembre 2026, scripts seulement, niveau Complet**

- Banc `stress.js 2 inv exploit labo monkey` (76 scénarios, 2 parties) : 608 parties finies et reproductibles (même signalement qu'en version 46 : une crise sous-marine ouverte plus de 8 tours sur `asw`) ; référence 731 et 72 %, omniscient 784 et 90 %, tir sans vérifier 476 et 32 % avec 45 % de seuil 1, aucun ordre 272 et 5 %, aucune force 194 et 0 % (version 47 : 735 et 73 %, 787 et 91 %, 489 et 36 %, 275 et 6 %). 53 114 clics au hasard sans blocage ni texte manquant, aucune erreur de page. Omniscient à 0 % sur `i18` et `f3` en 2 parties, puis 5 sur 6 chacun (`scr.js i18,f3 6`) : effet d'échantillon. Ce banc a tourné avant le dernier réglage des données de `c1` (cible du premier événement) ; les clics au hasard ont été relancés après.
- Banc `stress.js 2 pair` (lancé avant le resserrement des fenêtres de tours des huit missions) : tenues 723, contestées 719, horloge idéale 698 ; aucune erreur.
- Huit missions, 16 parties chacune (`v48m.js`, deux séries de 8 tirages), version 47 puis 48 : référence 65 % puis 72 % ; omniscient 95 % puis 93 % ; aucun ordre 7 % puis 6 %. Par mission, les écarts vont dans les deux sens (`c1` 88 % et 38 % en version 47, 38 % et 75 % en version 48 selon la série) : 8 parties ne séparent pas le bruit de l'effet.
- Justesse des présomptions (`v48p.js all 2`, 150 parties, script de référence) : supposé hostile 221 justes sur 292 (76 %) ; immobile près d'un site 77 sur 146 (les erreurs sont toutes des bateaux de pêche à l'arrêt) ; émet sans transpondeur 144 sur 146 ; supposé neutre 81 sur 81. Le script n'agit jamais sur simple présomption (0 action).
- Relèvements, huit missions × 8 parties : 315 signaux recoupés, 152 échos écartés par relèvement, soit environ 5 recoupements par partie. Le recoupement se produit donc souvent sans que le script le cherche.
- Tests d'interface sans erreur : `uiv48`, `uiv47` (148 contrôles), `uiv46`, `uiv44`, `uiv41`, `uiv40`, `uiv36`, `ui5`, `uih`, `uig`, `uigrp`, `uiob`, `uip`, `uit` (FR 390 et EN 1440). `navlab.js` : 110 contrôles ciblés réussis, parties au hasard sans défaut.
- **`uiv38.js` échoue, déjà en version 47 :** il cherche `LCS-2`, absent de la flotte recommandée de `asw` depuis le 20 novembre au soir. Non corrigé.
- Non relancés : `stress.js 4` (4 parties par scénario), `advbot.js`, `pace2.js`, `dipm.js`, `stress.js dq`, et les tests d'interface non cités.

**Non vérifié :** aucun vrai joueur. Rien ne montre que le joueur distingue mieux présomption et preuve, ni qu'il place ses unités pour recouper : les scripts n'emploient aucune des deux mécaniques de façon délibérée. La lisibilité des lignes de relèvement sur une carte chargée et sur projecteur n'est pas observée. Le sens de certains mots-clés de la démo est déduit du contexte.

### 5.49 Illustrations des missions, étiquettes retirées, globe tournant et satellites (version 49)

Demande de Naully du 24 novembre 2026, avec l'archive `FOGLINE_MISSIONS_8_ILLUSTRATIONS_V1.zip` et son mode d'emploi. Trois demandes : ajouter les illustrations, supprimer les bandeaux « exercice fictif », ajouter un globe tournant avec des satellites. Branche `v49-illustrations`, à partir de `main` (version 48). Aucune règle de jeu ne change.

**Écarts avec le mode d'emploi du pack, tranchés par la demande de Naully ou par l'état du dépôt**

- Le mode d'emploi demande de garder le bandeau « EXERCICE FICTIF » ; la demande de Naully, plus récente, est de le supprimer. La demande l'emporte.
- Il mentionne une grille hexagonale et la suppression des jetons : le dépôt n'a pas de grille hexagonale et garde ses 4 jetons par tour. Rien n'a été ajouté ni retiré de ce côté.

**Illustrations (`MART`, `MART_W`, `MART_H`, `artBase`, `artURL`, `artHtml`)**

- **Fichiers :** `assets/missions/*.png`, les huit originaux (1672 × 941, non modifiés, empreintes du manifeste contrôlées) ; `assets/missions/mission-illustrations.json`, le manifeste du pack complété par l'identifiant réel de chaque mission ; `assets/missions/web/<nom>-640.webp` et `<nom>-1280.webp`, dérivés servis par le jeu, produits par `tools/missions/optimise.py` (Pillow, qualité 80 ; 20 à 41 Ko et 67 à 132 Ko).
- **Les images ne sont pas intégrées à la page** : elles sont servies à côté d'elle, contrairement au reste des ressources. Intégrées en base64, elles auraient ajouté environ 1,3 Mo par jeu de dérivés et le mode d'emploi l'exclut. `artBase()` résout le dossier une fois : `assets/missions/web/` pour `index.html` et l'artifact, `../assets/missions/web/` pour les pages de `proto/` ; `window.__artBase` le force (tests).
- **Correspondance, par identifiant de scénario**, vérifiée sur le titre, le thème, le théâtre et le secteur :

| Identifiant | Mission | Image |
|---|---|---|
| `c1` | Réveil au port (Port wake-up call) | `01_port_wake_up_call` |
| `f2` | Le fond des mers (The seabed) | `02_the_seabed` |
| `asw` | Chasse en eaux profondes (Deep-water hunt) | `03_deep_water_hunt` |
| `l12` | Tir de semonce (Warning shot) | `04_warning_shot` |
| `g3` | Pétrolier retenu (Tanker held) | `05_tanker_held` |
| `a4` | Corridor commercial (Commercial corridor) | `06_commercial_corridor` |
| `e6` | Évacuation sous regard (Evacuation under watch) | `07_evacuation_under_watch` |
| `m6` | Sous le détroit (Beneath the strait) | `08_beneath_the_strait` |

- **Cartes de l'écran des missions :** image en haut de la carte, cadre 16:9 réservé dès le premier rendu, `object-fit: cover`, recadrage du manifeste (`object-position`), dégradé discret en bas. Image décorative (`alt=""`, `aria-hidden`), chargée à la demande (`loading="lazy"`, `decoding="async"`), en 640 ou 1280 px selon l'écran (`srcset`). La carte reste un seul bouton ; thème, région, titre, description, niveau, envergure et durée sont inchangés. Survol : image agrandie de 3 %, seulement si le mouvement n'est pas réduit.
- **Briefing :** même image en bandeau au-dessus du titre, hauteur de 120 à 200 px (150 px sur téléphone), chargée en priorité, avec le texte alternatif du manifeste précédé de « Illustration d'ambiance. » (`art.<id>`, français et anglais). Le tutoriel et les scénarios hors catalogue n'ont pas de cadre.
- **Repli :** si une image manque, elle est retirée et le cadre garde son ratio et un fond bleu nuit ; pas d'icône cassée, pas de nouvel essai. La mission reste jouable.
- **Ce ne sont pas des preuves.** Les images n'apparaissent dans aucun dossier, aucune légende n'affirme une menace, et les textes alternatifs ne nomment ni sabotage, ni mine, ni sous-marin adverse, ni appartenance des drones.
- **Mise en page :** quatre colonnes à 1440 px, trois à 1024 px, deux à 768 px, une sous 760 px.

**Étiquettes « exercice fictif » retirées**

L'étiquette `home.fict` n'est plus affichée nulle part : barre de titre de la partie, accueil, écran des missions, briefing, préparation de la flotte, catalogue naval, menu, bilan. Les clés de texte restent dans `I18N`. Phrases gardées, parce qu'elles ne sont pas des bandeaux : pied de l'accueil (« Exercice fictif · cartes réelles · prototype… »), description de cinq crises (« Exercice fictif. Un groupe armé… »), « Géographie réelle, événements fictifs » à l'écran des missions, « Scénario fictif » dans la diplomatie, note de la légende. Garde-fou 1 mis à jour.

**Globe tournant et satellites (`globeStart`, `GLOBE_SPIN`, `Globe.sats`, `Globe.ang`)**

- Le globe de l'accueil tourne en continu, un tour en 150 s (avant : balancement de ±7° autour des théâtres).
- Six satellites décrivent des orbites d'inclinaisons différentes, avec un point lumineux, un halo, une traînée qui s'efface et le tracé discret de l'orbite. Les orbites sont fixes dans l'espace ; la Terre tourne dessous. Le globe masque les satellites qui passent derrière lui.
- **Décor seulement :** aucun satellite n'est une information de jeu, et le satellite du jeu (service SAT) n'en dépend pas.
- **Repères des théâtres :** ils suivent la rotation, disparaissent sur la face cachée (`visibility: hidden`, donc ni cliquables ni atteints au clavier) et reviennent. Le globe s'arrête tant que le pointeur ou le focus est sur un repère. Les étiquettes sont replacées toutes les 2 s.
- `prefers-reduced-motion` : globe et satellites immobiles. Sans WebGL : carte plate, comme avant.

**Tests :** `uiv49.js` (148 contrôles, vrais écrans, français et anglais, 1440, 1024, 768 et 390 px) : six satellites en mouvement, rotation continue, arrêt au survol d'un repère, immobilité en mouvement réduit ; huit cartes avec l'image de leur mission, recadrage, cadre 16:9 rempli, image décorative, une seule zone interactive ; même image après changement de langue ; briefing ouvert au clavier ; quatre tirages au hasard ; tutoriel sans cadre ; image manquante (cadre conservé, mission lancée) ; étiquette absente de l'accueil, des missions, du briefing, de la partie et du bilan ; règles de la partie inchangées ; pas de défilement horizontal ; aucun texte manquant ; fichiers servis présents et au format WebP ; registre du jeu conforme au manifeste. `uiv4.js` et `uiv41.js` attendaient la mention fictive : ils attendent maintenant son absence.

**Résultats du 24 novembre 2026 :** `uiv49` 148 contrôles réussis ; `uiv4`, `uiv41`, `uiv42`, `uih`, `uiw`, `uim`, `uim2`, `ui5`, `uiv48`, `uimenu`, `uiv37`, `uiv47`, `uig`, `uiv44`, `uit fr 390` sans erreur ; 53 200 clics au hasard sans blocage ni texte manquant. Le banc d'équilibre n'a pas été relancé : le moteur n'est pas touché.

**Non vérifié :** aucun vrai joueur, aucun téléphone réel. Globe et satellites contrôlés avec un rendu logiciel sous Chromium, pas sur une carte graphique ni sous Safari. Les droits des illustrations n'ont pas été vérifiés : elles sont fournies par Naully. La fluidité de la rotation sur une machine lente n'est pas mesurée.

### 5.50 Convoi humanitaire, bouées à l'unité, profondeur et couche acoustique (version 50)

Demande de Naully du 24 novembre 2026, avec le prompt « Extension humanitaire et lutte anti-sous-marine », le rapport d'audit de la V48 (960 simulations d'un tiers, 20 tirages par case) et le pack `FOGLINE_EXTENSION_HUMANITAIRE_ASW_5_BASES_V1.zip`. Branche `v50-humanitaire-asm`, à partir de `v49-illustrations`. Sources vérifiées le 24 novembre 2026 : fiche Ultra Maritime AN/SSQ-62G (profondeurs de réglage, 100 secondes d'émission, aucun rayon de détection publié) ; page NOAA sur la thermocline (profondeur et présence variables).

**Écarts avec le prompt, à trancher par Naully (rien n'est fait en silence)**

- **Jetons :** le prompt demande de les retirer. Ils sont gardés : les retirer change toute l'économie du jeu (lien CGC → jetons, réserve d'état-major, score, une vingtaine de tests). Les ordres au convoi sont gratuits. Décision 103.
- **Bandeau « EXERCICE FICTIF » :** le prompt demande de le garder ; Naully l'a retiré le 24 novembre (5.49). Il reste retiré.
- **Grille hexagonale :** absente du dépôt, rien n'est créé. Les distances restent celles de la carte (1 unité = 1,7 mille).
- **Cinq bases (seconde étape du pack) :** les catalogues sont rangés dans `data/bases/` et contrôlés (`tools/bases/validate.js`), mais **pas branchés au moteur**. Décision 104.
- **Fond marin :** modèle de jeu tiré de la distance à la côte, pas le relief ETOPO déjà embarqué (son décodage est asynchrone, il casserait la reproductibilité). La mer du Nord y est donc bien trop profonde. Décision 105.

**Mission « Convoi humanitaire » (`hc`, golfe de Guinée, international, niveau 2)**

Neuvième mission du catalogue (`MISSIONS`). Six navires d'aide vont d'Abidjan à Libreville. Groupe terroriste entièrement fictif, le « Cercle d'Haren », cité comme hypothèse au briefing et dans la crise ; l'attribution n'est révélée qu'au bilan. Forces : destroyer, deux LCS, P-8A, cellules de communication et d'analyse (ordre de bataille classique, sans profil d'allocation navale). Script : fausse alerte, essaim sur le convoi, embarcation sans transpondeur, accès au port refusé, puis rumeur, second essaim, détresse et brouillage selon le tirage. Pas d'illustration : la carte garde un cadre avec le pictogramme.

**Convoi (`S.hc`, `hcInit`, `hcStep`, `hcRoute`, `hcDivert`, `hcCmd`)**

- **Entité :** manifeste figé (`initialProtectedShipIds`), navires individuels (identité, position, route, intégrité, cargaison, personnes, mobilité), A, B, ports de repli, événements, journal. `S.convoy` reste l'agrégat que visent les menaces existantes : il suit le navire médian des survivants.
- **Départ sans ordre** dès l'ouverture, sur une route du moteur de navigation (`route`), chaque navire sur sa propre trajectoire (`navStep`). Allure de la formation : celle du navire le plus lent.
- **États :** appareillage, en route, en attente (avec sa raison affichée), dérouté, en approche, arrivé, perdu. Un navire immobilisé (avarie, 45 s) fait attendre le convoi, sauf consigne contraire.
- **Ordres, gratuits :** faire attendre, reprendre, dérouter vers le port de repli le plus proche (Tema, Lagos, São Tomé), reprendre vers B, attendre ou non un navire immobilisé, envoyer une escorte.
- **Arrivée navire par navire.** Un navire arrivé ou à l'abri reste dans le manifeste.
- **Imprévus propres au convoi** (générateur séparé `eR`, état `S.envS` sauvegardé) : avarie de machine, météo dégradée (allure × 0,7 pendant 60 s) ; autant d'événements que la difficulté.

**Dégâts physiques (`dmgA`, `hcHit`, `hcDamage`, `hcLose`)**

Missiles, drones, sous-marin et saboteur visaient un seul réservoir de points. Pour le convoi humanitaire, chaque impact touche le navire le plus proche : 11 points sur l'agrégat valent 50 sur un navire (un drone 40), un dégât continu est doublé. À 0, le navire est perdu, une fois. Ses passagers sont à secourir : une unité navale à moins de 28 pendant 12 s les recueille, sinon ils sont perdus après 90 s. Un navire touché sous 60 % est immobilisé 40 s dans 40 % des cas.

**Seuil de 50 % (`hcCheck`)**

`n > 0 ET 2 × perdus ≥ n ET seuil pas encore émis`, sur le manifeste initial : 2 pertes sur 4, 3 sur 5, 3 sur 6. Escortes, trafic, renforts et navires arrivés ne changent pas le dénominateur. Un seul événement `humanitarian-loss-threshold`, sauvegardé, jamais réarmé. Il ouvre la crise « Convoi humanitaire en péril » par `startCrisis`, sans passer par le plafond du directeur ni par les temporisations, sans fermer d'autre crise. La partie continue.

**Deux crises (`CR`, `EFF`, `deepPick`, `DQT`)**

| Type | Hypothèses | Délai | Réponses |
|---|---|---|---|
| `hcloss` | nouvelle attaque (40 %), assaillants en retrait (35 %), naufragés à l'eau (25 %) | 75 s | resserrer l'escorte, organiser les secours, dérouter, point factuel |
| `hcport` | blocage administratif (45 %), menace sur le port (30 %), pression politique (25 %) | 80 s | attendre au large, négocier, dérouter |

Tant que `hcport` est ouverte, le convoi attend à 40 du port. Une « nouvelle attaque » ou une « menace sur le port » mal traitée ajoute un essaim.

**Objectif essentiel (`o.ess`), constat F01 de l'audit**

Un objectif marqué essentiel doit être atteint ou sans objet, sinon la mission n'est pas gagnée, quel que soit le reste ; le score des décisions et l'issue partielle restent. Marqués : `ob.hc` (plus de la moitié des navires à bon port, port de repli compris), `ob.mine` de `m6`, `ob.sab` de `f2`. Les deux victoires sans ordre relevées par l'audit (`m6` tirage 325, `f2` tirage 272) sont maintenant des défaites. Les six autres missions n'ont pas d'objectif essentiel (décision 106).

**Bouées à l'unité (`buoyOrder`, `buoyDrop`, `buoyStep`, `buoyWhy`, `bStock`, `depotFill`, `bDos`)**

- **Une pose, une bouée, un objet** (`B-001`…) : matériel, porteur, position, profondeur du capteur, état, tour de largage, autonomie. `ASW.bpc` vaut 1.
- **Défaut « une bouée active »** aux niveaux Simple et Complet, dans la fiche du porteur ; l'action « Larguer des bouées » du dossier pose un triangle de 3 actives. Motifs : une, triangle (3), barrière (5) ; le nombre est affiché avant l'ordre.
- **Deux matériels, deux stocks** : active (type DICASS) et passive (type DIFAR), moitié-moitié sur les dotations existantes (P-8A 129, MH-60R 25 ; répartition de jeu). Sans stock actif, la pose active est refusée avec le motif et la pose passive est proposée.
- **États :** mise à l'eau 8 s (aucune détection), puis écoute (passive, 65 s) ou émission (active : 8 impulsions, une toutes les 5 s). Le brouillage dégrade la liaison de moitié.
- **Profondeur du capteur :** 27, 122 ou 457 m (famille D2 publiée pour la bouée active ; reprises telles quelles pour la passive, valeur de jeu), bornée par le fond.
- **Pas de stock gratuit :** l'appontage ne recharge rien ; le P-8A recomplète à sa base sur un dépôt fini d'une dotation (`S.depotB`). Deux recomplètements implicites de l'ancien code sont retirés.
- **Portées :** 46 (passive) et 60 (active) unités de carte, étiquetées « portée de simulation — estimation ». Aucune portée réelle n'existe dans la source ; `data/DONNEES_ACOUSTIQUES_PUBLIQUES.json` garde `null`.
- Jeton : la pose coûte toujours 1 jeton (décision 103).

**Profondeur et couche acoustique (`ENV`, `envInit`, `seaDepth`, `layF`, `laySide`, `subInit`, `subAI`, `subReact`, `subHear`, `depStep`, `zCmd`, `zWhy`, `depHtml`)**

- **Milieu :** couche par théâtre (`ENVL`, valeurs de jeu : Atlantique Nord 60 à 150 m, Europe 50 à 120, golfe de Guinée 35 à 90, Aden 45 à 110, Méditerranée 40 à 100, Malacca aucune), variée de ± 20 % par tirage, absente dans 12 % des parties, absente là où le fond est trop proche. Prévision affichée tant qu'aucun capteur n'a mesuré.
- **État persistant :** tout écho a une profondeur (`sb.z`) et une cible (`sb.zT`) ; un sous-marin change de 3 m par seconde. Le cycle `subDeep` de 80 s est supprimé ; la couche joue dans tous les modes, plus seulement en règles réalistes.
- **Propagation :** portée × 1 du même côté, × (1 − 0,25 k) si l'un est dans la couche, × (1 − 0,6 k) de part et d'autre (k = 0,5 à 0,6). Elle s'applique aux bouées, au sonar de coque (8 m), au sonar trempé et aux sous-marins alliés, avec leur profondeur réelle.
- **Sous-marin adverse :** alterne allure vive et lente (moins audible en écoute passive, × 0,85) ; il ne réagit qu'à une émission qu'il perçoit (1,2 × la portée de la bouée) : il change de couche et ralentit. Écho biologique : il se déplace lentement. Épave : au fond.
- **Sous-marin allié :** profondeur actuelle et cible, coupe verticale, ordres « Descendre sous la couche », « Remonter au-dessus », « Plus profond », « Moins profond », « Maintenir ». Refus motivé : pas de couche, fond trop proche (marge 30 m), limite du profil de jeu (18 à 300 m).
- **Piste (`trkStep`, `trkInfo`) :** un contact localisé dont la tenue retombe sous 3 est perdu ; il reste une zone datée qui s'élargit de 2,2 par seconde jusqu'à 150, sans suivre la position vraie. Le dossier donne la dernière observation, la qualité de piste, la couche estimée d'après le capteur qui entend, et la couche du milieu.
- **Collisions (constats F03, F05, F06) :** un sous-marin immergé n'est plus repoussé par les navires de surface ; deux sous-marins ne se séparent qu'à moins de 40 m d'écart ; une coïncidence exacte avec un contact se sépare ; toutes les classes navales ont un profil d'inertie (`inrOf`).

**Sauvegarde :** l'état est sérialisé en entier (`nvSer`) : manifeste, pertes, seuil, bouées, profondeurs et générateur du milieu suivent sans format nouveau. Une ancienne sauvegarde garde son convoi à un seul réservoir et ses anciennes zones de bouées jusqu'à expiration ; le milieu et les profondeurs manquants sont créés une fois, de façon déterministe.

**Symbole :** pictogramme original du pack (`assets/symbols/humanitarian-convoy.svg`), types `convoi_humanitaire` et `navire_humanitaire`, cadre neutre (civil). Agrégat en vue d'ensemble, navires individuels au-delà ; route en tirets, port de destination, épaves à secourir, cercle rouge tireté quand le seuil est franchi.

**Tests :** `uiv50.js`, 53 contrôles : cas H01 à H12, B01 à B09, S01 à S06 et G02 du pack, constats F01, F03, F05, F06, dossier du convoi et fiche du porteur par de vrais clics (FR 1440, EN 390). `tools/bases/validate.js` : cas D01. **Non exécutés :** D02 à D06 (les catalogues ne sont pas branchés) et G01 (les jetons existent toujours).

**Mesures du 24 novembre 2026, scripts seulement, niveau Complet, 20 tirages par case (53 × i + 7), avant (V48) → après (V50)**

| Mission | Référence | Prudent | Omniscient | Aucun ordre |
|---|---|---|---|---|
| `hc` (nouvelle) | 14 | 14 | 19 | 0 |
| `asw` | 13 → 17 | 14 → 14 | 18 → 19 | 1 → 0 |
| `f2` | 14 → 9 | 18 → 11 | 20 → 16 | 5 → 0 |
| `m6` | 18 → 15 | 20 → 20 | 20 → 20 | 5 → 0 |
| `c1` | 12 → 12 | 7 → 7 | 16 → 16 | 0 → 0 |
| `l12` | 17 → 17 | 17 → 17 | 18 → 18 | 0 → 0 |
| `g3` | 15 → 14 | 16 → 17 | 19 → 19 | 0 → 0 |
| `a4` | 19 → 19 | 17 → 17 | 20 → 20 | 0 → 0 |
| `e6` | 11 → 8 | 5 → 8 | 20 → 20 | 0 → 0 |

- `hc` : la référence perd 0,1 navire par partie et ne franchit jamais le seuil ; sans ordre, 3,05 navires perdus et seuil franchi 11 fois sur 20.
- **`asw` n'est pas plus dure pour le script : 17 réussites contre 13.** Les bouées actives par défaut localisent plus vite (11,7 bouées par partie contre 43 unités de l'ancien compte). Pistes perdues : 0,1 par partie. La difficulté ajoutée (couche, piste qui se perd, stock fini) pèse sur ce que les scripts ne font pas. Décision 107.
- `f2` et `m6` baissent à cause de l'objectif essentiel : c'est l'effet voulu. `e6` baisse de 11 à 8 pour la référence (cause non isolée, sans doute l'inertie des classes qui n'en avaient pas).
- Banc isolé, 31 tirages avec un vrai sous-marin, triangle sur le centre de la zone, 60 s : passives 9 localisations, actives 16. Avant (version 47, 8 tirages) : 4 et 7.
- Banc `stress.js 2 inv exploit labo monkey` : 616 parties finies et reproductibles (signalement : la crise de l'embarcation reste ouverte plus de 8 tours sur `hc`) ; référence 732 et 72 %, omniscient 778 et 88 %, tir sans vérifier 474 et 31 % avec 45 % de seuil 1, aucun ordre 272 et 5 %, aucune force 195 et 0 % ; 53 808 clics au hasard sans blocage ni texte manquant.

**Non vérifié :** aucun vrai joueur, aucun téléphone réel. Les scripts ne donnent aucun ordre au convoi, ne choisissent ni le type ni la profondeur des bouées, ne commandent pas la profondeur d'un sous-marin. Le constat F04 de l'audit (approche frontale rapide), F02 (contrôle d'options de `e6`), F07 et F08 ne sont pas traités. Le dossier de conception et le manuel ne sont pas mis à jour.

### 5.51 Sans jetons, allure lente unique, force spéciale embarquée, fenêtre de crise (version 51)

Demande de Naully du 24 novembre 2026, avec le prompt « ASW, mobilité, crises, sonar et commandes » V2.1 et le pack `FOGLINE_ASW_MOBILITE_CRISES_V2_1.zip`. Le prompt donne priorité à quatre décisions de produit ; elles sont faites, avec le correctif du clic droit (lot A). Le reste du prompt (lot B) n'est pas fait : voir plus bas. Branche `v51-sans-jetons`, à partir de `v50-humanitaire-asm`.

**Écarts avec le prompt :** il demande de garder le bandeau « EXERCICE FICTIF » ; Naully l'a retiré le 24 novembre (5.49), il reste retiré. La grille de cellules q, r du datum n'existe pas dans le dépôt.

**Jetons supprimés (décision 103 tranchée)**

- `S.tokens`, la jauge « Attention » de la barre haute, les coûts affichés, la ligne « jetons dépensés » du bilan et tous les suffixes « · 1 jeton » ont disparu. Aucun solde caché : `tok` vaut 0 sur toutes les actions de `crisisActions`, `shipActions` et `dipActions`.
- Ce qui remplace la rareté, sans nouveau compteur :
  - **Vérifications simultanées (`anaCap`, `anaFull`) :** 2 analyses en cours au plus, 3 avec la cellule d'analyse. Motif affiché (`why.anafull`).
  - **Coordonner (`coordWait`) :** une fois toutes les 20 s. **Parole publique (`commWait`) :** toutes les 25 s, 12 s avec la cellule de communication.
  - **CGC bas (`cgcSlow`) :** l'autorisation de posture prend 25 % de plus sous 55, 50 % sous 40 (avant : jetons en moins).
  - **Moral et réserve d'état-major :** leurs effets « un jeton de moins » sont retirés ; restent les retards d'ordre et les délais.
  - **Réserve d'état-major :** la règle « −3 par jeton au-delà du troisième » est retirée ; la réserve remonte de 3 au début d'un tour sans crise ouverte.
  - Hypothèse `pos.token` : analyses 30 % plus rapides. Aléas : panne (analyses +5 s, coordination bloquée 20 s), renseignement opportun (analyses −4 s).
- Le passage de posture reste un délai, plus un coût. Le compteur `S.ordN` (ordres donnés) ne sert qu'à la dette quand le réseau est coupé.

**Allure lente unique (`SLOW` 0,55, `NOISE1` 0,7)**

- Le sélecteur d'allure, `THR`, `FUELM`, `NOISE`, `setThr` et `thrOf` sont retirés. Toutes les unités avancent à 0,55 × leur vitesse de table ; le carburant des avions est consommé à 0,55, donc leur rayon d'action ne change pas. Navires civils et adverses : × 0,385 (`SEAV`). Convoi classique : trajet en 270 s. Sous-marin adverse : 4. Les délais de trajet des réponses (déminage, évacuation par mer, inspection, force spéciale) suivent.
- Non ralentis : missiles, drones d'essaim, incursion aérienne, avions civils, convoi humanitaire (déjà réglé sur la durée de la partie).
- Présomption « allure lente » : seuil ramené à 3,6.
- **Les durées de partie et les délais de décision ne sont pas recalculés.** Conséquence mesurée : des crises de navire fantôme et de sous-marin restent ouvertes plus de 8 tours (12 scénarios signalés par le banc).

**Force spéciale embarquée (`sofWar`, `sofInit`, `sofHost`, `sofWhy`, `sofOut`, `sofStep`, `sofHtml`, `SOF_R` 150)**

- L'équipe est embarquée au départ sur le navire de guerre compatible le plus proche : unité navale armée ou dotée d'une défense, hors sous-marin, câblier et allié. Embarquée, elle suit le bâtiment, n'apparaît pas sur la carte et ne reçoit aucun ordre de déplacement.
- « Reprendre par la force spéciale » et « Évacuer par la force » exigent l'équipe à bord et le bâtiment à 150 unités (255 milles) de la zone au plus. Sinon : motif affiché (bâtiment trop loin, aucun navire compatible, équipe à terre).
- Après l'action, l'équipe rejoint son bâtiment et rembarque. Bâtiment perdu : elle reste à terre, inutilisable, jusqu'à ce qu'un autre navire compatible passe à moins de 14.
- Fiche : ligne « Embarquement ». Pas au tutoriel. Le script de référence rapproche le bâtiment porteur.

**Fenêtre de crise (`CW`, `CWART`, `CWSEV`, `cwTick`, `cwRender`, `cwClose`, `cwList`, `#cw`)**

- Chaque nouvelle crise ouvre un `dialog` modal : illustration, gravité, titre, secteur, tour, délai restant, faits observés, hypothèses (sans probabilité), réponses possibles (liste tirée de `crisisActions`), boutons « Ouvrir le dossier », « Voir sur la carte », « Reprendre ». Échap ferme.
- Le temps s'arrête pendant la lecture, sans consommer la réserve de pause ; l'état précédent est rendu à la fermeture. Plusieurs crises attendent, la plus grave d'abord (`CWSEV` : 3, 2 ou 1). `c.cwSeen` suit la sauvegarde : une crise présentée ne se rouvre pas.
- **Illustrations :** 14 images du pack dans `assets/crises/` (originaux, manifeste `illustrations-crises.json`), dérivés `assets/crises/web/<nom>-480.webp` et `-960.webp` produits par `tools/crises/optimise.py`, servis à côté de la page comme celles des missions (`cwBase`). Mention « Illustration d'ambiance ». Image manquante : panneau neutre, la crise reste jouable. L'image dépend du type de crise, jamais de la vérité ; ce n'est pas une preuve.
- Pas de fenêtre au tutoriel ni pour les crises silencieuses.
- **Tests :** `build.py` écrit `window.__noCW=1` dans `t.html` seulement, pour que les tests existants ne soient pas bloqués par la fenêtre ; `uiv51.js` la rallume. `navlab.js` la coupe aussi. La page publiée l'a toujours.

**Clic droit :** un appui du bouton droit sur la carte ne lance plus de glisser ni d'ordre de déplacement ; il ouvre seulement le menu contextuel.

**Non fait (lot B du prompt V2.1) :** datum en distribution de probabilité et service d'observations avec provenance ; classification automatique nature et affiliation ; préparation de tir par couverture ; pings périodiques, analyser, suivre ; registre et filtres de projectiles ; hélicoptère « approcher et engager » ; mini-menu contextuel comme méthode principale ; ajouts aux cinq bases ; cas `cas-verification-asw.json`.

**Tests :** `uiv51.js`, 49 contrôles (FR 1440, EN 390). Adaptés : `uiob`, `uiv34`, `uiv35`, `uiv39`, `uiv4`, `uiv40`, `uiv48`, `uiv49`, `uiv50`, `stress.js`, `bots.js`, `navlab.js`.

**Mesures du 24 novembre 2026, scripts seulement, niveau Complet**

| Mission, 20 tirages, V50 → V51 | Référence | Omniscient | Aucun ordre |
|---|---|---|---|
| `hc` | 14 → 17 | 19 → 19 | 0 → 0 |
| `asw` | 17 → 16 | 19 → 20 | 0 → 0 |
| `f2` | 9 → 5 | 16 → 20 | 0 → 2 |
| `m6` | 15 → 18 | 20 → 19 | 0 → 0 |
| `c1` | 12 → 10 | 16 → 17 | 0 → 0 |
| `l12` | 17 → 11 | 18 → 20 | 0 → 0 |
| `g3` | 14 → 12 | 19 → 19 | 0 → 2 |
| `a4` | 19 → 19 | 20 → 20 | 0 → 0 |
| `e6` | 8 → 15 | 20 → 20 | 0 → 1 |

- Banc `stress.js 2 inv exploit labo monkey` : 616 parties finies et reproductibles ; référence 751 et 77 %, omniscient 798 et 95 %, tir sans vérifier 467 et 27 % avec 46 % de seuil 1, saturation de messages 309 et 3 %, aucun ordre 276 et 3 %, aucune force 197 et 0 % ; 53 685 clics au hasard sans blocage ni texte manquant. Signalements : crises `ghost`, `sub` et `sabotage` ouvertes plus de 8 tours.
- La référence monte de 72 à 77 %, au-dessus de la cible de 50 à 70 % : sans jetons, le script fait tout ce qu'il veut. Répondre sans preuve reste au niveau de la référence (75 %). `f2` et `l12` baissent, `e6` monte ; causes non isolées.

**Non vérifié :** aucun vrai joueur, aucun téléphone réel. Rien ne dit si l'absence de jetons rend le jeu plus clair ou trop facile, si la fenêtre de crise aide ou lasse (une par crise, 5 à 7 par partie), ni si l'allure lente convient avec des durées de partie inchangées. Les droits des illustrations de crise sont à confirmer par Naully. Le dossier de conception et le manuel ne sont pas mis à jour.

### 5.52 Valeurs réglées, missions allongées, datum et suite du lot B (version 52)

Demande de Naully du 24 novembre 2026 : « Règle les valeurs. Rallonge les missions, garde la définition. Et confirme les droits des 14 images et continue le reste du prompt ». Lu comme : régler ce qui remplace les jetons (décisions 113 et 114), rallonger les missions pour l'allure lente (115), garder la définition du navire de guerre compatible (116), noter que Naully confirme détenir les droits des 14 illustrations de crise (119), poursuivre le lot B du prompt V2.1 (118). Branche `v52-datum`, à partir de `v51-sans-jetons`.

**Valeurs réglées (`TUNE`)**

| Réglage | Version 51 | Version 52 |
|---|---|---|
| Vérifications simultanées | 2, 3 avec la cellule d'analyse | 1, 2 avec la cellule |
| Attente entre deux « Coordonner » | 20 s | 30 s |
| Attente entre deux prises de parole | 25 s, 12 s avec la cellule | 35 s, 18 s avec la cellule |
| Autorisation de posture, CGC sous 55 | + 25 % | + 40 % |
| Autorisation de posture, CGC sous 40 | + 50 % | + 80 % |

Valeurs choisies sur une mesure par scripts (10 tirages par mission, missions allongées, avant le datum) : avec les valeurs de la version 51, la référence réussit 68 parties sur 90 (76 %) ; avec celles-ci, 63 sur 90 (70 %), omniscient 97 %. `TUNE` est lisible par les tests (`__S.TUNE`).

**Missions allongées (`LONG` 2,2 dans `gen_db.py`, 1,6 avant)**

- Local : 22 tours (16 avant). International : 31 tours (22 avant). `asw` : 19 tours (14). Tutoriel inchangé.
- Phases, scripts, fenêtres de tours des variantes (`VAR`, rapport `_vk`) et présences requises suivent le même rapport.
- À la vitesse par défaut ×½ : environ 22 et 31 minutes de temps réel.
- Les délais de décision des crises ne changent pas.
- Plafonds de pas des scripts et des tests relevés (16 000 pas).

**Navire de guerre compatible :** définition de la version 51 gardée telle quelle (5.51).

**Droits des illustrations de crise :** confirmés par Naully le 24 novembre 2026 ; noté dans `NOTICE.md`. Les illustrations de mission (décision 101) ne sont pas couvertes par cette confirmation.

**Fenêtre de crise :** « Fermer », « Ouvrir le dossier », « Voir sur la carte » et Échap laissent le temps arrêté ; seul « Reprendre le temps » le relance. Le joueur lit donc le dossier sans que le compte à rebours tourne.

**Datum : une distribution, plus un cercle (`DT`, `c.dt`, `dtInit`, `dtPredict`, `dtFuse`, `dtLook`, `dtSum`, `dtDeliver`)**

- **Avant :** la zone d'un contact sous-marin était un cercle, et plusieurs règles la recentraient sur la position vraie. **Maintenant :** une grille de probabilité de 36 × 36 cases de 12 unités, sur deux bandes de profondeur (au-dessus et au-dessous de la couche), plus une masse « hors fenêtre ». La terre vaut 0. La somme vaut toujours 1.
- **Sans indice,** la distribution s'étale avec le temps (vitesse supposée du contact). La zone affichée (`c.zone`) en est tirée : région qui contient 90 % de la probabilité, point représentatif sur le lobe le plus lourd, jamais au milieu de deux lobes.
- **Chaque capteur qui écoute modifie la distribution**, qu'il entende ou non : un écho resserre, un silence vide la zone couverte (recherche négative). Bouée passive, sonar de coque, sonar trempé, sous-marin allié : relèvement (une direction). Bouée active et sonar actif : distance et relèvement. Un capteur en cours de mise à l'eau ne retire rien.
- **Observations (`c.dt.obs`) :** chaque mesure garde son identifiant, sa mesure d'origine (`rootMeasurementId`), son capteur, son heure de production et de réception, son type. Un même rapport relayé deux fois n'est appliqué qu'une fois. Un rapport tardif est fusionné avec son âge.
- **Mesures contradictoires :** le conflit est compté et affiché ; l'estimation est reconstruite depuis la dernière mesure, sans jamais lire la position vraie.
- **Localisé** quand 80 % de la probabilité tient dans l'empreinte de tir (rayon 26) ; **perdu** sous 45 %. États de piste : recherche, tenue, faible, perdue, retrouvée. La « tenue » de 0 à 12 n'entre plus dans la torpille.
- **Carte :** nuage de probabilité, contour de la région, lobes. **Dossier :** trois panneaux, « Où ? » (couverture, rayon, âge, lobes, conflits, capteurs qui entendent), « Quoi ? » (hypothèses et appartenance), « Action possible » (ce qui manque pour tirer).
- Aucun tirage ajouté : même tirage, mêmes ordres, même estimation.

**Revue d'engagement (`dtReview`, `dtWhy`)**

Une torpille n'est proposée que si : couverture de l'empreinte de 80 % au moins, hypothèse « sous-marin » à 75 % au moins, dernière mesure de 30 s au plus, lanceur disponible. Sinon le bouton reste visible avec le motif. Une zone étroite avec une hypothèse biologique forte ne suffit pas.

**Torpille**

- Réussite estimée = couverture × (0,85 − pénalités d'arme). Valeurs de jeu.
- La visée est figée au lancement sur le point représentatif ; elle ne suit pas la cible. Durée de course selon la distance (2 à 12 s).
- À l'arrivée : s'il y a un sous-marin dans l'empreinte, tirage de la réussite ; sinon « rien dans la zone », sans autre information. Tir manqué : contact perdu.
- Chaque torpille a un identifiant (`T-001`).

**Classement automatique (`clsAuto`)**

Toutes les 2 s, pour les contacts sous-marins et les navires sans transpondeur qui ont au moins une preuve autre que le transpondeur : si l'hypothèse en tête atteint 75 % avec 15 points d'avance, elle est classée sans clic et marquée « auto ». Des preuves contraires révisent le classement ; l'ancien est gardé et la révision passe au journal. Appartenance d'un sous-marin classé : **suspect** tant qu'il n'a pas attaqué, hostile ensuite (décision 62 tranchée par le prompt).

**Commandes acoustiques par unité**

- **Pings périodiques (`pingp:<unité>`, `u.pingAuto`) :** un ping toutes les 30 s de simulation, aucun en pause, arrêt par le même bouton, état sauvegardé.
- **Suivre (`follow:<unité>`, sous-marin allié) :** l'unité rejoint le point représentatif et le suit ; un ordre de route l'annule.
- **Analyser (`acana`) :** preuve d'analyse acoustique (fiabilité 0,76) ; lancée seule quand un capteur tient le contact (`S.autoAna`).
- « Presser » suit l'estimation et n'est plus filtré par la vérité ; il est levé après 45 s sans effet.

**Hélicoptère et avion : engager, ou approcher et engager**

À portée : « Lancer une torpille ». Hors de portée : « Approcher et engager », refusé avec son motif si la réserve de carburant ne couvre pas l'aller et le retour. Si la revue d'engagement n'est plus satisfaite pendant l'approche, l'attaque est suspendue et le journal dit pourquoi.

**Menu d'ordres (`unitCmds`, `ctxShow`, `ctxKey`, `ctxDo`)**

Clic droit, appui long, Maj+F10 ou touche O : toutes les actions de l'unité sélectionnée au point visé (route, patrouille, commandes acoustiques, profondeur, bouées, groupe). Les actions viennent de `crisisActions` et des fiches, jamais d'une seconde liste. Une action indisponible reste affichée avec sa raison. Flèches, Entrée, Échap. Une unité perdue pendant que le menu est ouvert ne reçoit aucun ordre.

**Projectiles connus (`projList`, `projHtml`, `LAY.proj`)**

Liste en tête de l'onglet Contacts : vos torpilles et missiles, les pistes adverses détectées, avec identifiant, famille, origine et destination connues. Couche « Projectiles » du panneau Couches. Une torpille adverse inconnue du joueur n'y figure pas.

**Bases et documents**

- `data/bases/asw-five-bases-additions.json`, fusionné dans les cinq catalogues par `tools/bases/merge_asw.py` (58 entrées, toutes marquées « planned ») ; `tools/bases/validate.js` : 191 identifiants, aucune erreur. Les catalogues ne sont toujours pas branchés au moteur.
- `docs/v52/` : schéma d'observation, cas de vérification, extension du pack.

**Non fait du lot B**

- Registre physique commun des projectiles (collisions continues, sous-filtres par famille).
- Missile d'hélicoptère, détecteur d'anomalie magnétique, P-3C.
- Association de plusieurs pistes sous-marines entre elles.
- Mode de ciblage unifié du pointeur et chaîne de coordonnées.
- Canalisation du datum par la géographie (détroits) au-delà du masque terre et mer.
- Branchement des cinq bases.
- Datum pour les navires de surface : seul le contact sous-marin en a un.

**Écarts avec le prompt :** bandeau « EXERCICE FICTIF » toujours retiré ; pas de grille q, r : la grille du datum est carrée, dans le repère de la carte.

**Tests :** `uiv52.js`, 66 contrôles (FR 1440, EN 390). Il couvre 31 des 79 cas du pack (`docs/v52/cas-verification-asw.json`) : ASW2-001 à 004, 006 à 011, 013 à 015, 025, 026, 048, 050 à 052, 054 à 059, 068 à 070, 077 à 079. Les 48 autres ne sont pas exécutés : une partie porte sur ce qui n'est pas fait, une partie n'a pas de test écrit. Adaptés au datum : `uiv40`, `uiv41`, `uiv47`, `uiv49`, `uiv50`, `uiv51`, `navlab.js`, `stress.js`, `bots.js`.

**Mesures du 24 novembre 2026, scripts seulement, niveau Complet**

| Mission, 20 tirages, V51 → V52 | Référence | Prudent | Omniscient | Aucun ordre |
|---|---|---|---|---|
| `hc` | 17 → 15 | 14 | 19 → 20 | 0 → 0 |
| `asw` | 16 → 13 | 8 | 20 → 19 | 0 → 0 |
| `f2` | 5 → 9 | 6 | 20 → 20 | 2 → 0 |
| `m6` | 18 → 16 | 20 | 19 → 20 | 0 → 0 |
| `c1` | 10 → 12 | 6 | 17 → 18 | 0 → 0 |
| `l12` | 11 → 13 | 16 | 20 → 19 | 0 → 0 |
| `g3` | 12 → 11 | 14 | 19 → 18 | 2 → 1 |
| `a4` | 19 → 16 | 18 | 20 → 19 | 0 → 0 |
| `e6` | 15 → 14 | 14 | 20 → 20 | 1 → 1 |

- Total : référence 119 sur 180 (66 %, 68 % en version 51), omniscient 173 (96 %), aucun ordre 2. La colonne « Prudent » ne donne que la version 52.
- `asw` : la référence passe de 16 à 13, 14,6 bouées par partie, 0,2 piste perdue. Sans recentrage sur la vérité, le script localise moins vite. `hc` sans ordre : seuil de 50 % franchi 18 fois sur 20 (11 en version 50), la mission étant plus longue.
- Banc `stress.js 2 inv exploit labo monkey` (77 scénarios, 2 parties) : 616 parties finies et reproductibles ; référence 724 et 70 %, omniscient 815 et 94 %, sans aucun tir 720 et 69 %, tir sans vérifier 420 et 25 % avec 59 % de seuil 1, saturation de messages 301 et 1 %, aucun ordre 263 et 1 %, aucune force 184 et 0 %. 53 900 clics au hasard sans blocage ni texte manquant, aucune erreur de page. **La référence revient dans la cible de 50 à 70 %** (77 % en version 51). Signalements : crises `ghost` et `sabotage` encore ouvertes plus de 8 tours (défaut 120, non corrigé).
- Banc isolé du datum (`/home/claude/ext7/lab.js`, hors dépôt, 16 tirages, vrai sous-marin, triangle sur le centre de la zone) : localisé 9 fois avec des bouées actives, 8 avec des passives, 5 sans bouée. Mécaniques isolées de `stress.js` (8 tirages) : bouées passives et actives 38 % ; torpille sur une estimation concentrée 83 %, 67 % si le sous-marin est alerté.
- Tests d'interface : `uiv52` (66), `uiv51` (53), `uiv50` (53), `uiv49` (152), `uiv48`, `uiv47` (148), `uiv46`, `uiv44`, `uiv43`, `uiv42`, `uiv41`, `uiv40`, `uiv39`, `uiv37`, `uiv36`, `uiv35`, `uiv34`, `uiv4`, `ui5`, `uih`, `uig`, `uigrp`, `uiob`, `uip`, `uimenu`, `uiqx`, `uidq`, `uim`, `uim2`, `uiw`, `uis`, `uid`, `uiq`, `uia`, `uic`, `uit` (FR 390, EN 1440) et `naval-alloc.test.js` sans erreur. `navlab.js` : 110 contrôles ciblés réussis, parties au hasard sans défaut.
- Non relancés : `stress.js pair`, `stress.js 4`, `advbot.js`, `pace2.js`, `dipm.js`, `stress.js dq`, `uiv38.js` (en échec depuis la version 47).

**Non vérifié :** aucun vrai joueur, aucun téléphone réel. Rien ne dit si le nuage de probabilité se lit, si la revue d'engagement se comprend, ni si une partie de 22 à 31 minutes convient. Les scripts ne posent pas leurs capteurs pour recouper, n'emploient ni les pings périodiques, ni « Suivre », ni le menu d'ordres. Les valeurs du datum (étalement, vraisemblances, seuils de 80 %, 75 % et 30 s) viennent du prompt ou de Claude, pas de parties humaines. Le dossier de conception et le manuel ne sont pas mis à jour.

### 5.53 Options hors du score, actions sans limite d'emploi (version 53)

Demande de Naully du 25 novembre 2026 : « supprime les scoring avec les options et laisse la main libre sur l'utilisation illimitée des actions ». Lu comme : les « options » (Veille, Air, Mer, Réparer, Cyber, Parole) ne comptent plus dans le score ni dans les contrôles de phase ; rien ne limite plus le nombre de fois où une action peut être employée. Branche `v53-actions-libres`, à partir de `v52-datum`.

**Options retirées du score et des contrôles**

- **Contrôle de phase :** infrastructures à 60 % ou plus, seulement. La condition « au moins 3 options » est retirée.
- **Score :** l'axe O (20 % de P) disparaît. `P = (0,44 C + 0,37 D + 0,19 T) × (0,3 + 0,7 eng)` : les trois axes restants gardent leurs proportions. La qualité des contrôles (`MP`) ne lit plus que les infrastructures.
- **Écran :** plus de jauge « Options » dans la barre haute, plus de ligne « Options ≥ 3 » dans l'ordre d'opération, plus de ligne « Options conservées » au bilan. La rangée des moyens disponibles (Veille, Air, Mer…) reste dans l'ordre d'opération, au niveau Complet, comme information.
- `optionState` reste dans le code : le directeur s'en sert pour ne pas lancer une crise qu'aucun moyen ne peut traiter.
- Ces lignes remplacent 5.3 (point de contrôle) et 5.9 (axe O).

**Actions sans limite d'emploi**

| Limite | Version 52 | Version 53 |
|---|---|---|
| Vérifications simultanées | 1, 2 avec la cellule d'analyse | sans plafond |
| Attente entre deux « Coordonner » | 30 s | aucune |
| Attente entre deux prises de parole | 35 s, 18 s avec la cellule | aucune |
| Emplois de la force spéciale | 3, 2 ou 1 selon le niveau | non comptés |
| Sorties des chasseurs et de l'avion de patrouille | 8, 6 ou 5 | non comptées |
| Opérations de l'équipe cyber | 9, 8 ou 6 | non comptées |

- Les compteurs restent dans le code à une valeur hors d'atteinte (`FREE_N`, un nombre fini pour que la sauvegarde le garde) ; ils ne sont plus affichés. Fiches : « Emploi libre ».
- **Ce qui reste, parce que ce ne sont pas des limites d'emploi mais de la matière ou du temps :** stocks (bouées, torpilles, tirs, réserves de défense), carburant des avions, remise en condition, durée d'une analyse, équipe cyber occupée pendant son opération, délai d'autorisation de posture (allongé par un CGC bas, la dette et la réserve d'état-major), revue d'engagement, portées. Les valeurs `TUNE.cg55` et `TUNE.cg40` de la version 52 restent ; `TUNE.ana`, `anaC`, `coord`, `comm` et `commC` ne servent plus.
- **Conséquences à connaître :** « Coordonner » efface 1,5 de dette à chaque clic, sans attente : la dette de coordination et l'axe T du score se remettent à zéro à volonté. La parole publique répétée garde son effet décroissant puis négatif (troisième prise de parole et suivantes).

**Tests :** `uiv53.js`, 20 contrôles (FR 1440, EN 390) : contrôle de phase tenu avec moins de 3 options, score identique quel que soit le nombre d'options, écran sans jauge ni condition, vérifications sans plafond, coordination et parole sans attente, emplois non comptés et jamais épuisés, valeur gardée par la sauvegarde, aucun compteur géant à l'écran. Adaptés : `uiv34`, `uiv35`, `uiv39`, `uiv51`.

**Mesures du 25 novembre 2026, scripts seulement, niveau Complet**

| Mission, 20 tirages, V52 → V53 | Référence | Prudent | Omniscient | Aucun ordre |
|---|---|---|---|---|
| `hc` | 15 → 19 | 14 → 19 | 20 → 20 | 0 → 0 |
| `asw` | 13 → 14 | 8 → 9 | 19 → 20 | 0 → 0 |
| `f2` | 9 → 11 | 6 → 8 | 20 → 20 | 0 → 0 |
| `m6` | 16 → 19 | 20 → 20 | 20 → 20 | 0 → 0 |
| `c1` | 12 → 12 | 6 → 6 | 18 → 18 | 0 → 0 |
| `l12` | 13 → 18 | 16 → 17 | 19 → 19 | 0 → 0 |
| `g3` | 11 → 15 | 14 → 17 | 18 → 19 | 1 → 1 |
| `a4` | 16 → 18 | 18 → 19 | 19 → 19 | 0 → 0 |
| `e6` | 14 → 17 | 14 → 18 | 20 → 20 | 1 → 1 |

- Total : référence 143 sur 180 (79 %, 66 % en version 52), prudent 133 (74 %), omniscient 175 (97 %), aucun ordre 2.
- Banc `stress.js 2 inv exploit labo monkey` (77 scénarios, 2 parties) : 616 parties finies et reproductibles ; référence 754 et 78 % (724 et 70 %), omniscient 826 et 95 %, sans aucun tir 741 et 73 %, tir sans vérifier 422 et 25 % avec 59 % de seuil 1, saturation de messages 242 et 1 %, aucun ordre 256 et 1 %, aucune force 229 et 0 %. 53 814 clics au hasard sans blocage ni texte manquant, aucune erreur de page.
- **La référence repasse au-dessus de la cible de 50 à 70 %.** C'est l'effet direct de la demande : le script vérifie tout en parallèle et coordonne sans attendre. Rien n'a été réglé pour compenser.
- Tests d'interface : les 36 de la suite, `uiv51`, `uiv52` et `uiv53` sans erreur. `navlab.js 4` : 110 contrôles ciblés réussis, 32 parties au hasard sans défaut.
- Non relancés : `stress.js pair`, `stress.js 4`, `advbot.js`, `pace2.js`, `dipm.js`, `stress.js dq`, `uiv38.js`.

**Non vérifié :** aucun vrai joueur. Rien ne dit si le jeu reste un exercice de choix quand tout peut être vérifié à la fois ; seul le temps limite encore la collecte de preuves. Le dossier de conception et le manuel ne sont pas mis à jour.

**Vidéo de présentation (25 novembre 2026, demande de Naully) :** `docs/video/fogline-presentation-en-v53.mp4`, 54,5 s, 1280 × 720, 30 images par seconde, en anglais, sans son. Titre, accueil, missions, briefing de « Deep-water hunt », puis un exemple de chasse sous-marine filmé dans le jeu (tirage 21) : ouverture de la crise, nuage de probabilité, trois bouées actives larguées par le P-8A, contact localisé et classé automatiquement, conditions d'engagement réunies. Aucun tir n'est montré. Les légendes sont ajoutées par le script ; l'état du jeu vient du moteur, sans l'aide de test `dtFocus`. Script : `tools/video/film.js` (`node film.js still` pour les images clés, `full` pour la vidéo).

### 5.54 Chasse sous-marine retravaillée (version 54)

Demande de Naully du 26 novembre 2026 : « retravaille le scénario lutte anti-sous-marine car le gameplay ne fonctionne pas, j'active les unités, le sous-marin ennemi n'apparaît pas ». Branche `v54-chasse`, à partir de `main` (version 53).

**Constat, par un banc « joueur naïf » (`/home/claude/asw2/lab.js`, hors dépôt), version 53**

- L'écho n'était affiché que si un capteur entendait le contact **et** que l'estimation était déjà concentrée à 80 % : même un script qui relançait tous les capteurs toutes les 5 s ne le voyait que 23 à 30 % du temps.
- Tant que le convoi n'avait pas appareillé, le sous-marin prenait pour cible un **site à terre** et s'éloignait de l'estimation à 4 à 7 unités par seconde : la zone affichée ne le contenait plus après une trentaine de secondes.
- Une recherche sans résultat faisait fuir la probabilité hors de la fenêtre du datum (`out` jusqu'à 1) : l'estimation ne voulait alors plus rien dire.
- Les bouées du dossier étaient toutes posées à 27 m, alors que le sous-marin se tient souvent sous la couche.
- Au niveau Simple (défaut), la fiche d'une unité n'offrait aucune action de lutte sous-marine.
- Un faux écho laissé sans réponse était une crise perdue, avec pénalités.

**Ordre de chasse (`seekUnits`, `seekSet`, `seekStep`, `u.seek`, actions `seekall` et `seek:<unité>`)**

- **« Lancer la chasse »**, première action du dossier d'un contact sous-marin, à tous les niveaux (au niveau Simple, c'est le bouton de vérification, avec son libellé propre) : toutes les unités libres dotées de bouées ou d'un sonar rejoignent l'estimation et emploient seules leur capteur ; si aucun hélicoptère n'est en vol, le bâtiment le plus proche en lance un. Si toutes chassent déjà un autre contact, la moitié la plus proche est réaffectée.
- **Par unité**, dans sa fiche (section « Lutte sous-marine », aussi au niveau Simple) et dans le menu d'ordres : chasser tel contact, ou arrêter.
- Comportement, réévalué toutes les 2 s, seulement tant que **personne n'entend** le contact (8 s de silence) : avion ou hélicoptère avec bouées, un triangle toutes les 26 s, une fois sur deux décalé du centre (jusqu'à 90), immersions alternées de part et d'autre de la couche ; hélicoptère, sonar trempé ; destroyer et sous-marin, approche à 30 de l'estimation puis sonar actif ; sous-marin, écoute.
- Un ordre de route arrête la chasse de l'unité. Gratuit. Les sonars actifs alertent toujours le sous-marin : la chasse est l'outil simple, pas le plus discret. Pas au tutoriel.
- Les ordres passent par `crisisActions` ; rien ne lit la position vraie.

**Écho sur la carte**

- Il apparaît **dès qu'un capteur entend** le contact, à la position estimée (`c.zone`), jamais à la position vraie.
- Il reste ensuite : après 10 s de silence, il est estompé et daté (« Écho K2 · il y a 40 s »).
- Les anciens symboles suivent la même règle (ils dessinaient la position vraie).

**Sous-marin**

- **Cible d'attente (`subWait`, `subSpawn`) :** tant que le convoi n'a pas appareillé, il guette sur sa route (zone de patrouille de la mission, sinon le début du trajet) au lieu de viser un site ; il naît à 35 à 80 de ce poste. Convoi en route : il naît 150 à 220 devant lui, sur son trajet. Remplacé le 12 décembre 2026 par `subStart` (5.64).
- **Allures (`ASW.vQ` 2, `vF` 4, `vT` 5,5 ; avant 4 et 7) :** discret 2, rapide 4 (× 1,2 s'il est alerté), transit 5,5 quand il est à plus de 170 d'un convoi et que personne ne l'entend. En attente : toujours 2.
- **Nature imposable par le scénario :** `[tour, 'sub', 'sousmarin']` ou `'faux'` (banc de poissons 65 %, épave 35 %). Dans une mission qui prévoit un vrai sous-marin, le premier contact est celui-là (`S.subReal`), même s'il vient du directeur.

**Estimation (datum)**

- Départ plus net : centre à 45 au plus de la position vraie sur chaque axe (90 avant), écart type 50 (70 avant) ; rayon affiché d'environ 120 (158 avant).
- Étalement accordé aux nouvelles allures (`dtSpd`, facteur 0,34 au lieu de 0,5).
- Une recherche sans résultat redistribue la probabilité **dans** la fenêtre : la part « hors fenêtre » ne grossit plus que par les bords (`dtFuse`).

**Issues**

- Faux écho arrivé à échéance (180 s, 110 avant) : 0,6 s'il a été entendu ou classé, 0,4 « non éclairci » sinon ; plus de pénalité ni de passage par `failCrisis`.
- Vrai sous-marin, convoi arrivé : 0,7 s'il a été entendu au moins une fois, 0,4 sinon.

**Mission `asw` :** premier contact (tour 3) vrai sous-marin, deuxième faux, les suivants tirés comme avant ; description mise à jour. Le dossier explique la chasse en tête de « Comment chasser un sous-marin ». Le conseil propose la chasse tant que rien n'est entendu.

**Tests :** `uiv54.js`, 48 contrôles (FR 1440, EN 390) : parcours réel au niveau Simple jusqu'au bouton, un clic engage plusieurs unités, contact entendu, écho affiché aussitôt et placé sur l'estimation, écho estompé et daté, ordre de route, fiche d'unité, faux écho, scénario, convoi attaqué sans ordre. `uiv50.js` adapté (perte de piste plus tardive).

**Mesures du 26 novembre 2026, scripts seulement**

| Joueur qui clique une fois « Lancer la chasse » par contact, 20 parties, niveau Simple | Version 54 |
|---|---|
| Vrais sous-marins entendus | 40 sur 42, médiane 24 s |
| Écho d'un vrai sous-marin visible | 81 % du temps |
| Faux échos entendus | 39 sur 39, médiane 10 s |
| Convoi sans autre décision | 5 perdus sur 20 ; les autres arrivent avec 27 à 75 % |

Repère en version 53, script qui relance tous les capteurs du dossier toutes les 5 s (10 parties) : 20 vrais sous-marins entendus sur 24, écho visible 23 % du temps.

| `asw`, 20 tirages, V53 → V54 | Référence | Prudent | Omniscient | Aucun ordre |
|---|---|---|---|---|
| Missions réussies | 14 → 19 | 9 → 2 | 20 → 20 | 0 → 0 |

- **La référence gagne 19 fois sur 20 :** la chasse est devenue trop facile pour le script, qui presse le sous-marin dès qu'il est localisé. Rien n'a été durci (décision 136).
- Sans ordre : convoi à 47 % en moyenne, mission jamais réussie. `hc` et `f2` ne bougent pas.
- Banc et autres tests : voir section 8.

**Non vérifié :** aucun vrai joueur. Le « joueur naïf » est un script : il dit que l'écho apparaît quand on clique, pas que la chasse se comprend ni qu'elle est intéressante. Les crises sous-marines des scénarios hors catalogue suivent les mêmes règles et n'ont été vues que par le banc. Le dossier de conception, le manuel et la vidéo de présentation ne sont pas mis à jour.

### 5.55 Sans zone de départ, portée du sonar, suivi à distance, catalogue retiré (version 55)

Demande de Naully du 26 novembre 2026 : « Supprime le compteur token. Retravaille aussi la mécanique pour les sous-marins en indiquant la portée du sonar ; quand un sous-marin poursuit un contact il reste à distance, avec un mode suivi de cible (possibilité d'annuler). Supprime le catalogue d'unités. Supprime le cercle de départ, le joueur doit trouver la zone de recherche par lui-même. » Branche `v55-recherche`, à partir de `v54-chasse`.

**Compteur de jetons :** il n'existe plus depuis la version 51. Le site public servait encore la version 48 (publication GitHub Pages du 25 novembre en échec) : c'est là qu'il était visible. La publication a été relancée le 26 novembre par un commit vide sur `main` ; le site sert la version 53. Dernière mention écrite retirée (`how.2`).

**Catalogue naval retiré :** plus de bouton à l'accueil, au briefing ni à la préparation ; le bouton « Fiche » de la préparation disparaît aussi. `screenCat` reste dans le code, sans accès (actions `navcat` et `nvfiche` neutralisées). La préparation de la flotte et l'ordre de bataille restent.

**Contact sous-marin sans zone de départ (`hid`, `c.found`, `c.hint`, `hintName`, `subPub`, `subFound`)**

- À l'ouverture, rien n'est tracé : ni nuage, ni cercle, ni écho. Le contact ne se clique pas sur la carte, les vues d'ensemble, tactique et 3D ne le situent pas, « Rallier les crises » l'ignore.
- L'alerte nomme seulement ce que le contact menace (`c.hint`) : la route du convoi (zone de patrouille), la route devant le convoi, un câble ou un site. « Voir sur la carte » centre sur cet objet.
- Le joueur cherche lui-même : déplacement d'un sous-marin ou d'un bâtiment (écoute passive), sonar actif par unité, bouées larguées depuis la fiche d'un avion ou d'un hélicoptère. Ces ordres par unité sont ouverts au niveau Simple.
- Refusés avec leur motif tant que rien n'est entendu : « Lancer la chasse », la chasse par unité, les bouées et le sonar héliporté du dossier (ils enverraient l'unité sur la position cachée), le suivi.
- **Premier écho** (un capteur entend, ou le sous-marin attaque) : message au journal, l'estimation apparaît (nuage, écho), la chasse et le suivi deviennent possibles.
- L'estimation interne existe dès l'ouverture mais n'est jamais montrée ni employée par une action avant le premier écho. Le conseil ne propose rien pour un contact caché.
- En attente, le sous-marin s'arrête à 35 à 70 du point de guet (`sb.wr`), au lieu de s'y poser.
- Pas au tutoriel. Option de test : `CFG.subzone` ou `window.__subZone` gardent la zone de départ ; `build.py` la pose dans `t.html` pour les anciens contrôles, `playGame` (`bots.js`) et `uiv55.js` la retirent.

**Portée du sonar (`sonR`, `pingR`)**

- Une seule fonction donne la portée d'écoute au moteur, à la carte et à la fiche : sous-marin 60, destroyer 48, autres bâtiments 14 (34 en silence radar), multipliée par le bruit propre en règles réalistes.
- Carte : cercle vert continu pour l'écoute, pointillé ambre pour le sonar actif, avec la portée en milles. Toujours tracé pour un sous-marin ; pour les autres bâtiments et l'hélicoptère, quand l'unité est sélectionnée ou que la couche Capteurs est allumée.
- Fiche, section « Lutte sous-marine » : « Écoute passive ≈ 100 milles (cercle vert) », sonar actif et sa portée.
- La portée affichée est la portée nominale : la couche et l'allure du contact la réduisent, sans que le cercle le montre.

**Suivi de cible à distance (`followSet`, `standOff`, `ASW.fol` 32, `folIn` 22, `folOut` 40, action `follow:<unité>`)**

- Sous-marins alliés, à tous les niveaux, dès qu'un contact a été entendu : « Suivre le contact K à distance (≈ 55 milles) ». Le même bouton devient « Annuler le suivi » ; un ordre de route l'annule aussi ; la clôture du contact y met fin.
- Le sous-marin se tient entre 22 et 40 de l'estimation : il approche au-delà, s'écarte en deçà, écoute sans émettre. Contact muet depuis 10 s : il change d'immersion toutes les 25 s pour le chercher de l'autre côté de la couche.
- La chasse (5.54) d'un sous-marin garde la même distance, au lieu d'approcher à 30.
- Carte : trait tireté du sous-marin à l'estimation, cercle de distance quand il est sélectionné. État « Suit le contact K à ≈ 55 milles ».
- Il suit l'estimation, pas la position vraie : quand l'estimation saute d'un lobe à l'autre, il met quelques secondes à reprendre sa distance.

**Scripts :** `bots.js` joue le jeu réel. Contact caché : il fouille autour de l'objet désigné avec les ordres du joueur (bouées par `buoyOrder`, déplacement des bâtiments à sonar, écoute, sonar actif) ; l'omniscient va droit au contact.

**Tests :** `uiv55.js`, 48 contrôles (FR 1440, EN 390). `uiv47.js` adapté (catalogue absent, 124 contrôles), `navlab.js` (zone de départ gardée pour les contrôles ciblés, retirée pour les parties).

**Mesures du 26 novembre 2026, scripts seulement, niveau Complet, jeu réel (sans zone de départ)**

| `asw`, 20 tirages | V53 | V54 | V55 |
|---|---|---|---|
| Référence | 14 | 19 | 17 |
| Prudent | 9 | 2 | 1 |
| Omniscient | 20 | 20 | 20 |
| Aucun ordre | 0 | 0 | 0 |

- La référence largue 26 bouées par partie (11 en version 54) : elle fouille davantage. Les huit autres missions ne bougent pas (référence 146 sur 180 au total).
- Banc et autres tests : voir section 8.

**Non vérifié :** aucun vrai joueur. Rien ne dit si l'indice de l'alerte suffit à un débutant pour chercher, ni si la recherche à la main est intéressante ou seulement longue. Le script fouille avec méthode autour de l'objet désigné ; un joueur n'a pas cette aide. Le cercle de sonar ne montre pas l'effet de la couche. Les avertissements du renseignement sur un sous-marin gardent leur texte. Le dossier de conception, le manuel, les captures et la vidéo ne sont pas mis à jour.

### 5.56 Vue rapprochée 3D, rythme lent accélérable, pas fixe et système sonore complet (version 56)

Demande de Naully du 26 novembre 2026, avec deux prompts (« Vue rapprochée 3D des unités navales et aériennes », deuxième rédaction ; « Système sonore complet V1 ») et le pack `FOGLINE_AUDIO_COMPLET_V1.zip` : « Voici les modifications à faire pour la nouvelle version et à déployer sur github ». Branche `v56-vue-rapprochee`, à partir de `main` (version 55). Aucune règle, aucun tirage, aucun score ni aucune vitesse d'unité ne change : la version ajoute un affichage, un rythme et du son.

**Écarts avec les prompts, signalés à Naully avant de coder (lot 0)**

- **Pas du moteur :** le prompt supposait un pas fixe. La boucle de la page appelait `step` avec un pas égal au temps d'une image × la vitesse (0,1 s au plus) : une même partie ne donnait pas le même résultat selon la vitesse ou la fluidité. La boucle passe à un **pas fixe de 1/60 s** (`STEP`) ; `step` lui-même ne change pas, et les scripts (`playGame`, pas de 0,1 s) non plus. Décision 150.
- **Bruits d'armes :** 5.13 octies interdisait tout bruit d'arme. Le prompt sonore, plus récent, demande des départs et des impacts « contenus » : il l'emporte. Aucune explosion spectaculaire, aucun point lié au son. Décision 158.
- **Carte hexagonale :** le prompt sonore la cite ; elle n'existe pas, rien n'est créé.
- **Fusion dans `main` :** le prompt de la vue demandait de ne pas fusionner ; la demande de Naully est de déployer. La fusion a été faite après les tests (voir « Livraison »).
- **Vitesses de table (prompt, section 6) :** celles du code font foi (5.32, × 0,55 depuis 5.51).

**Boucle à pas fixe et interpolation (`STEP`, `loop.acc`, `lerpList`, `lerpSnap`, `lerpOn`, `lerpOff`)**

- La boucle accumule le temps de jeu (temps réel × vitesse × ralenti au zoom) et joue des pas de 1/60 s. Elle rend la main après 14 ms de calcul dans une image (au moins 6 pas joués) : sur une machine lente, le jeu ralentit au lieu de se figer.
- L'affichage montre chaque objet mobile entre sa position du pas précédent et celle du pas courant (unités, navires, avions, missiles, torpilles, pistes, convoi). Les positions du jeu sont rendues aussitôt après le dessin : l'état n'est jamais modifié.
- Points d'accroche de test : `window.__onStep(S)` après chaque pas, `window.__noBudget`.
- **Conséquence :** une partie jouée dans la page ne suit plus exactement la même trajectoire qu'en version 55 (le pas a changé), mais elle est désormais la même à toutes les vitesses.

**Rythme lent, accélérable (`V3D.spd` 0,25, `V3D.was`, `spd0`, `zTime`, bouton `#sp025`, `#spEff`)**

- Nouveau bouton **×¼** dans la série ×¼, ×½, ×1, ×2, ×4, ×8, ×16 et l'avance rapide.
- À l'entrée dans la vue rapprochée, la vitesse passe à ×¼, sauf si elle est déjà plus lente ; à la sortie, elle revient à la vitesse d'avant l'entrée. Un choix manuel tient jusqu'à la sortie. Ni au tutoriel, ni au tour par tour.
- **Un seul facteur :** dans la vue, le ralenti au zoom de la version 43 ne s'applique pas (`zTime()` vaut 1). Sur la carte, il reste inchangé. La barre haute affiche la vitesse réellement appliquée quand elle diffère du bouton (« temps ×0,2 »).
- Retours automatiques (crise à échéance, pause automatique du niveau Simple, fin d'avance rapide) : ×½ sur la carte, ×¼ dans la vue ; la vitesse rendue à la sortie est alors plafonnée à ×½.
- La vitesse par défaut de la carte reste ×½. Les vitesses de table des unités ne changent pas.

**Vue rapprochée 3D (`proto/vue3d.js` ; `V3D`, `v3dTick`, `v3dCam`, `v3dFrame`, `v3dOn`, `v3dOff`, `v3dEnter`, `v3dExit`, `v3dToggle`)**

- **Entrée :** facteur de zoom au-delà de 6 (`V3D.in` ; le niveau détaillé des silhouettes commence à 2,4) avec une unité navale ou aérienne sélectionnée, sinon l'unité amie la plus proche du centre, à 60 px au plus. Fondu entre 6 et 7,5 ; inclinaison progressive jusqu'au facteur 12 (`V3D.full`), 57° au plus. Nord en haut tant que la vue est verticale.
- **Sortie :** dézoomer, Échap (avant de désélectionner) ou le bouton « 3D » de la colonne de zoom ; le zoom revient juste sous le seuil.
- **Réglage** « Vue rapprochée 3D » dans le panneau Couches, actif par défaut, gardé dans `seuil.v3d`.
- **Caméra :** glisser pour déplacer, Maj + glisser pour tourner (le clic droit garde le menu, refusé dans la vue), molette, flèches, C ou Origine pour recentrer. Elle suit l'unité, avec le décalage du joueur, borné ; pour un aéronef, elle suit aussi son altitude d'affichage. Un clic sur un objet visible le sélectionne et la caméra glisse vers lui.
- **Décor :** maillage du relief de la version 37 (`reliefMesh`, relief aplati par `V3D.vs` 0,35) sous un plan de mer quadrillé qui défile ; sans relief, la mer seule. Grain, balayage lent, crochets d'angle autour de la sélection avec cap et état.
- **Modèles (`v3Parts`, `v3Obj`, `v3dModel`) :** construits en code, un par classe : destroyer, LCS, câblier, patrouilleur allié, cargo, bâtiment de soutien, porte-avions, sous-marin allié (estompé sous la surface), P-8A, MQ-4C, MQ-9A, F/A-18 (par paire), MH-60R ; coque générique et bâtiment de guerre générique pour les contacts. Rendu holographique (faces translucides, arêtes, bande de balayage), antenne qui tourne si le radar est actif, rotor, hélice, tourelle orientée vers la cible, sillage. **Hors échelle :** taille apparente de 46 à 160 px selon le zoom et la classe ; les distances restent exactes. Le rappel est affiché dans la vue et dans la légende.
- **Altitude d'affichage (`V3D.alt`, en px) :** hélicoptère 70, MQ-9A 125, P-8A 150, F/A-18 165, MQ-4C 185 ; trait vertical jusqu'à la mer. Sans effet sur les règles.
- **Ce que le joueur a le droit de voir :** la vue lit `fzItems`, la liste qu'affiche déjà la carte. Contact Détecté : simple repère ; Classé : coque générique à la couleur de l'appartenance connue ; Identifié : modèle. Un contact sous-marin n'a jamais de modèle : contour, point représentatif, empreinte de tir et nuage de probabilité, seulement après le premier écho. Pistes de salve et d'essaim : seulement si elles sont détectées (règle de `projList`).
- **Hors périmètre :** unités terrestres et hors carte (repère simple).
- **Ordres :** depuis les panneaux, comme avant. Un clic sur le décor, un placement (patrouille, bouées, zone) ou le clic droit sont refusés avec le motif « Revenez à la carte pour désigner un point. ».
- **Absente :** sur téléphone (critère existant, 980 px), sans WebGL, au bilan, en vue d'ensemble. `prefers-reduced-motion` : pas de mouvement de caméra automatique, pas de balayage, marques d'issue seules. Sous 25 images par seconde pendant 3 s : proposition non bloquante de revenir à la carte.

**Portées, une seule source (`RNG`, `uRanges`, `rngOf`, `thrR`)**

`RNG = {fire: 170, thr: 175, thrJam: 110, icp: 110, icpAt: 65}` remplace les nombres écrits en dur. `uRanges(u)` donne à la carte et à la vue les mêmes cercles : capteur (réduit en silence radar), écoute, sonar actif, tir, interception (pendant un raid, une salve ou un essaim). Un cercle dont l'arc sort de l'écran est rappelé en bas de la vue (« Hors cadre »).

**Animations (`fxEv`, `v3dFx`, `v3FxUpd`)**

`fxEv(type, données)` est le seul point d'entrée : le moteur l'appelle après ses propres tirages. Il ne modifie rien dans `S`, ne tire aucun nombre par `R()`, et sert aussi le son. Les animations avancent en temps simulé.

| Événement du moteur | Animation |
|---|---|
| Tentative d'interception (`stepCombat`) | Missile sol-air : départ, traînée, éclat et « interceptée », ou dépassement et « manquée » ; durée distance ÷ `V3D.fx` (110), de 1 à 4 s |
| La même, à moins de 20 du défenseur (`V3D.gun`), et piste abattue par `stepSwarm` | Canon : traceurs, éclat. Habillage, sans règle ni cercle |
| Tir du joueur (`fireAt`) | Départ ; le projectile est celui de `S.mis` ; marques « arrivée » ou « perdue » de `S.trkFx` |
| Coup reçu (`hitUnit`) | Onde et éclat ; avarie visible à 50 % d'état ou moins ; l'unité perdue disparaît |
| Torpille (`torpLaunch`, `stepTorp`) | Entrée dans l'eau, course vers le point de visée figé, identifiant et empreinte ; quatre fins : neutralisé, manquée, rien dans la zone, tir à tort |
| Sonar actif, impulsion de bouée | Onde à la portée du moteur ; câble pour le sonar trempé |

- La piste d'affichage d'une interception avance d'une partie seulement du chemin restant : convention d'affichage, la marque du moteur reste celle de la carte.
- **Cadrage (`v3dEngage`, `V3D.fz`) :** la caméra recule pour montrer le tireur et sa cible, jamais au-delà du seuil d'entrée, puis revient. Un geste du joueur l'annule pour cet engagement. Cible encore hors cadre : repère en bord d'écran avec la distance.
- **Carte 2D :** aucun zoom ni déplacement forcé. Seul ajout : une ligne d'engagement fine entre le tireur et sa cible (`engLines`, liste d'affichage hors de `S`).
- Au tour par tour et en mouvement réduit : marques d'issue seules.

**Système sonore (`proto/audio.js`, `proto/audio-lib.json`, `assets/audio/`)**

- **Pack :** 170 WAV d'origine dans `assets/audio/audio/` (inchangés, empreintes contrôlées), catalogue et contrats à côté ; dérivés MP3 servis par le jeu dans `assets/audio/web/` (3 Mo), produits par `tools/audio/optimise.py`, qui écrit aussi la bibliothèque compacte intégrée à la page (18 Ko). Les fichiers sont chargés après la première interaction, à côté de la page, comme les illustrations ; les voix, à la demande. Page ouverte depuis le disque ou fichier manquant : les sons synthétisés d'origine servent de repli.
- **Un seul moteur :** le contexte audio existant. Bus ajoutés : ambiances, musique, interface, sonar, voix, alertes, armes, aux gains du contrat (−13, −17, −5, −4, −3, −3 dB ; armes −18 dB depuis la version 58, à la demande de Naully, au lieu de −9 ; volume général 0,65), limiteur de sortie existant. Atténuation des fonds, de la musique et des armes pendant une voix.
- **Fonds :** salle, mer, écoute sous-marine, tension ; ils remplacent les trois anciens fonds dès qu'ils sont chargés. Écoute sous-marine quand une unité de lutte sous-marine est sélectionnée ou qu'un dossier acoustique est ouvert : c'est un contexte d'interface, il ne dit rien d'un sous-marin caché. Tension selon les crises ouvertes et la tension visibles (`sndLoad01`). En pause, salle × 0,45.
- **Sonar :** `sonar_emit` suit une émission réelle (sonar actif, impulsion de bouée) ; `sonar_contact` un écho reçu, au même motif quelle que soit la nature du contact. **Le ping décoratif des crises sous-marines et des fonds marins est supprimé.**
- **Réponses des unités (`audSel`, `audResolve`, `audProfile`) :** après une sélection explicite (clic, toucher, touche N), 120 ms de stabilisation, puis la signature du profil et, selon le réglage, sa réplique. Jamais au survol. Douze profils. 5 s par unité, 0,7 s entre deux réponses. Un contact ne répond pas. Réseau de commandement coupé : réponse d'interface seule.
- **Ordres (`audOrder`, `audCmd`, `audActPre`, `audActPost`, `audReject`) :** validation locale (signal d'interface), ordre en attente de transmission, réception par l'unité (un seul accusé du profil), refus (signal distinct et motif). Un ordre de domaine donne une seule réponse. L'accusé d'interface et le clic générique sont supprimés quand la réponse d'une unité les remplace.
- **Armes, avaries, crises :** départs du joueur et départs adverses observés, impact contenu, avarie ; deux alertes (attention, critique) ; un signal par crise ; l'alerte critique pour le seuil humanitaire et une unité perdue.
- **File commune (`audEnq`, `audNext`) :** une voix à la fois, deux messages en attente, priorités, péremption de 6 s, revalidation avant lecture, sous-titres (`#subt`). Une alerte retire les réponses de sélection.
- **Langues :** fichier exact, sinon voix de l'appareil si le joueur l'active, sinon signature et sous-titre. Jamais de voix anglaise à la place du français sans choix explicite. Les 100 répliques n'existent qu'en anglais (voix de synthèse) ; les 18 comptes rendus de mission ne sont pas enregistrés : ils passent en sous-titres.
- **Réglages (menu, `seuil.aud`) :** complet, effets, silence (inchangé) ; huit niveaux ; voix (langue du jeu, anglaises, aucune) ; voix de l'appareil ; sous-titres ; accusés détaillés ; mono ; confort d'écoute ; onglet masqué ; « Écouter un exemple ».
- **Garde-fous :** le son ne lit jamais `truth`, n'utilise que `Math.random`, et ne porte aucune information exclusive : tout reste au journal ou à l'écran.

**Tests**

- `uiv56.js` (60 contrôles, FR 1440 et EN 390), `v56speed.js`, `v56monkey.js`, `uiaud.js` (79 contrôles, jeu servi en HTTP), `tools/audio/test-resolver.mjs` (22 tests du résolveur du pack), `tools/audio/optimise.py --check`.
- `build.py` écrit `window.__noV3D=1` dans `t.html` seulement : les anciens tests gardent la carte 2D à tout zoom ; `uiv56.js` et `v56monkey.js` rallument la vue.

**Mesures du 26 novembre 2026, scripts seulement**

- **Moteur inchangé :** banc `stress.js 2 inv exploit labo monkey` : les 2 310 parties du volet `exploit` donnent le même score, la même issue, les mêmes crises et les mêmes tirs qu'en version 55, partie par partie. Comparaison directe des deux pages (version 55 et version 56) sur 304 parties (76 scénarios × 1 tirage × référence, omniscient, aucun ordre, tir sans vérifier) : identiques. Référence 753 et 78 %, omniscient 827 et 95 %, tir sans vérifier 424 et 26 % avec 59 % de seuil 1, aucun ordre 257 et 1 %, aucune force 231 et 0 %. 616 parties finies et reproductibles. 53 537 clics au hasard sans blocage ni texte manquant, sur la page publiée, vue rapprochée active.
- Les compteurs « crise ouverte plus de 8 tours » du volet `inv` changent d'une exécution à l'autre du même code (`ghost` : 2 054 dans le relevé de la version 55, 2 313 en relançant la page de la version 55, 2 036 ici) : ils ne se comparent pas d'une version à l'autre.
- **Vitesse neutre (`v56speed.js`, tirage 21, vraie boucle de la page) :** `c1` (score 873, 39 601 pas), `asw` (735, 34 201 pas) et `hc` (712, 55 801 pas) : score, issues des crises, état final et journal identiques à ×¼, ×1, ×4 et à ×2 avec des images irrégulières. Le journal est comparé sans les deux avis « vitesse ramenée à ×½ ou ×¼ », qui dépendent par nature de la vitesse choisie. Une mission par tirage : la preuve porte sur la boucle, pas sur l'équilibre.
- **Vue :** `uiv56.js` 60 contrôles ; `v56monkey.js` 900 gestes au hasard sur trois missions, 26 entrées dans la vue et 23 sorties, aucun blocage, aucune erreur, aucun texte manquant.
- **Son :** `uiaud.js` 79 contrôles (cas AUDIO-01 à 17 et COMBINED-01 à 04 du pack ; AUDIO-18, l'écoute humaine, n'est pas exécutable par un script) ; résolveur du pack 22 tests ; 170 fichiers d'origine, empreintes conformes au catalogue.
- **Poids :** page +100 Ko (9,72 Mo ; cible du prompt : moins de 150 Ko) ; fichiers audio servis à côté 3,0 Mo ; WAV d'origine dans le dépôt 37 Mo.
- **Temps par image :** sous rendu logiciel, `v3dFrame` prend 7 à 29 ms sur `asw` (12 à 27 modèles à l'écran, relief chargé). Cette mesure ne vaut pas pour une vraie carte graphique.
- **Suite d'interface, sur l'assemblage final :** les 36 tests de la suite, `uiv51` à `uiv55`, `uiv56` (62 contrôles sur l'assemblage final), `uiaud`, `v56monkey` et `navlab.js 3` sans erreur ni texte manquant. `uiaud.js` a échoué une fois sur un contrôle au format téléphone (le second toucher ne tombait plus sur l'unité) : le test recalcule maintenant le point visé ; relancé deux fois, 79 contrôles réussis. Les anciens tests tournent sur la page de test, vue rapprochée coupée ; le banc, les clics au hasard et `navlab.js` tournent sur la page publiée, vue active.
- `tourcmp.js` : tour par tour sur `d3`, 31 arrêts, mission réussie, 807 contre 866 pour la référence en temps réel ; semi-réel sur `la` non fini dans les 420 s du script (tour 20 sur 22), comme en version 55, avec le même état à l'arrêt.

**Livraison :** branche `v56-vue-rapprochee` poussée, puis fusionnée dans `main` le 26 novembre 2026 après les tests, à la demande de Naully (« à déployer sur github ») : le site public sert la version 56. Artifact d'essai privé https://claude.ai/artifact/RRZZ4TMQGBwvrbAFv9GJKK mis à jour (page, fonds, effets et signatures ; les 100 voix anglaises n'y sont pas déposées : elles sont sur le site). L'artifact officiel du prototype reste en version 55.

**Non vérifié**

- Aucun vrai joueur, aucun téléphone réel. Rien ne dit si le rythme lent plaît, s'il aide à décider, ni si la vue rapprochée sert à autre chose qu'à regarder.
- **Aucune écoute humaine :** ni au casque, ni sur haut-parleurs, ni sur téléphone, ni en session longue. Les niveaux sont ceux du contrat, pas un mixage réglé à l'oreille. Les boucles MP3 n'ont pas été écoutées.
- La vue n'a tourné que sous Chromium avec un rendu logiciel : ni carte graphique réelle, ni Safari, ni Firefox. Le temps par image mesuré ne vaut rien pour une vraie machine.
- La voix de l'appareil (synthèse du navigateur) n'a pas été testée.
- Les scripts ne zooment pas et n'écoutent pas.
- Le dossier de conception, le manuel, les captures du README et la vidéo ne sont pas mis à jour.


### 5.57 Mode semi-3D : module `semi3d.js` (version 57)

Demande de Naully du 29 novembre 2026 : « créer un module particulier pour inclure ce mode semi 3D au jeu ». Le mode vient de la démonstration « FOGLINE · engagements en vue rapprochée » (https://claude.ai/artifact/VUepaHpj3Ft3PMnhfdn9kY, 27 et 28 novembre). Choix de Naully le même jour : **affichage seul**, livré sur une **branche** (`v57-semi3d`) et un artifact d'essai, sans fusion dans `main`. Aucune règle, aucun tirage, aucun score ni aucune vitesse d'unité ne change. Les mécaniques propres à la démo (défense en couches, frappe navire-sol, torpilles du P-8, bouées actives de la démo) ne sont **pas** reprises.

**Architecture.** `proto/semi3d.js` est inséré par `build.py` au marqueur `/*__S3DJS__*/`, juste après `vue3d.js`, dans la même portée que le jeu. Il ne remplace pas le cœur v56 : il s'y branche par quelques appels (`s3dMkCam`, `s3dCamSet`, `s3dLayers`, `s3dTag`, `s3dMini`, `s3dCtl`, `s3dHide`, `s3dX`, `s3dFx`, `s3dLost`, `s3dCur`). Il lit `fzItems`, `uRanges`, `RNG`, `S.mis`, `c.tracks` (pistes détectées), `S.trkFx`, `S.buoys` et les effets v56 ; il ne lit jamais `truth` et n'emploie jamais `R()`.

**Caméra.**
- Orthographique (`THREE.OrthographicCamera`) à la place de la perspective : l'échelle est la même partout à l'écran ; les distances restent exactes.
- Inclinaison bornée à 0,9 rad (`V3D.tiltMax`, 1 en version 56).
- Hystérésis : entrée au-delà du facteur 6 (`V3D.in`, inchangé), sortie sous 4,8 (`V3D.out` ; 5,8 en version 56). Échap et le bouton 3D ramènent le zoom sous ce seuil.

**Ordres dans la vue (décision 153 de la version 56, tranchée par la demande).**
- `s3dW(sx, sy)` donne le point de mer sous le pointeur, dans le repère du jeu (rayon de la caméra coupé par la mer).
- Dans `mapClick` et `ctxShow`, la vue 3D remplace `toWorld` par `s3dW` et `pickAt` par `v3dHit`. Le reste est le code de la carte : déplacement, poursuite, patrouille, bouées, zone d'exclusion, menu d'ordres (clic droit, appui long, Maj+F10, O).
- Le pointeur suit la même règle que la carte (`s3dCur`) : cible, déplacement, refus sur la terre pour un navire, placement.
- Le refus « Revenez à la carte pour désigner un point » ne reste que si la mer n'est pas sous le pointeur.
- Le menu d'ordres **ne met pas** le jeu en pause (la démo le faisait) ; la bannière de la vue affiche « MENU », ou « PAUSE — MENU » si le temps est déjà arrêté.

**Couches d'affichage (`s3dLayers`).**
- **Surfaces** translucides de l'unité suivie : capteur, avec balayage (un tour en 4 s simulées) si le radar émet ; écoute ; pendant un raid, une salve ou un essaim, la bande d'interception de 20 à 110 (`RNG.icp`) et un disque « Défense rapprochée (affichage) » jusqu'à 20 (`V3D.gun`). Ce disque montre l'habillage canon de la version 56 : ce n'est pas une règle. Les autres défenseurs proches montrent leur bande, plus discrète.
- **Faisceaux** : chaque piste adverse connue du joueur (missile rouge en vol, piste de salve ou d'essaim détectée) à moins de 110 d'un défenseur au radar actif doté d'une réserve de défense est reliée, à chaque image, au défenseur le plus proche (critère de `stepCombat`). Un anneau jaune tireté marque la piste suivie. 12 faisceaux au plus.
- **Croix jaunes** (`#FFD400`) aux interceptions : posées à l'arrivée de l'animation de l'intercepteur ; sans animation (mouvement réduit, tour par tour, objet hors de vue), à l'issue du moteur (`S.trkFx`, état `int`). Elles durent `TRKFX` (5 s simulées). Croix en altitude, trait vertical et croix sur l'eau.
- **Bouées** : chute de 2,4 s simulées depuis l'altitude d'affichage du porteur, avec parachute, puis éclaboussure ; câble de l'hydrophone jusqu'à la profondeur réglée (`b.dep`), déroulé pendant la mise à l'eau, vu par transparence sous la mer ; hydrophone qui pulse.
- **Sonar trempé** : câble de l'hélicoptère jusqu'au transducteur et surface d'écoute du rayon du moteur, chiffrée en milles.
- **Ordre en cours** : couloir pointillé jusqu'au point visé d'une tâche (`u.task.z`).
- **Hélicoptère** : marque au décollage et à l'appontage (événements `helo` et `heloBack`).

**Interface.**
- **Mini-carte** (176 px, 104 px sur téléphone, masquée si la carte fait moins de 380 px de haut) : terre et mer de la grille du jeu, objets affichés, crises, emprise de la vue. Affichage seulement.
- **Commandes de caméra** dans la colonne de zoom, sur ordinateur : tourner de 22,5° à gauche ou à droite, recentrer.
- **Téléphone et tablette** : la vue existe dès 360 px de large (`S3D.mob`, clé `seuil.s3dm`, sans réglage à l'écran). Densité d'affichage plafonnée à 1,25. Deux doigts qui tournent font tourner la caméra (seuil 0,12 rad) ; le pincement zoome ; l'appui long ouvre le menu d'ordres.
- **Contexte WebGL perdu** : la vue s'arrête, la carte 2D reprend, message « Vue 3D interrompue : retour à la carte. »
- Légende de la vue réécrite (`v3d.leg`).

**Tests.** `uiv57.js` (49 contrôles, FR 1440 souris et EN 390 toucher par CDP) : caméra orthographique, inclinaison, hystérésis, point de mer sous une unité, ordre au clic et au toucher, menu d'ordres au clic droit et à l'appui long, bannière, surfaces, faisceaux (pistes hors portée et non détectées exclues, faisceau qui suit), croix jaune après une vraie interception par `stepCombat`, bouées larguées par le moteur, sonar trempé, mini-carte, boutons, rotation à deux doigts, même affichage quelle que soit la vérité, contexte perdu, textes, largeur, erreurs. `uiv56.js` adapté : inclinaison ≥ 0,85, clic sur la mer qui donne un ordre, option téléphone coupée pour garder son contrôle de la vue absente.

**Mesures du 29 novembre 2026, scripts seulement.**
- **Moteur inchangé :** `stress.js 2 exploit` sur la page de `main` (version 56) et sur la page de la version 57 : les 2 310 parties donnent le même score, la même issue, le même nombre de crises et de tirs, partie par partie. Référence 753 et 78 %, omniscient 827 et 95 %, tir sans vérifier 424 et 26 % avec 59 % de seuil 1, aucun ordre 257 et 1 % (moyennes de `stress.js`). Invariants : 616 parties finies et reproductibles. Clics au hasard : 53 538, aucun blocage, aucun texte manquant, aucune erreur de page.
- **Vitesse neutre (`v56speed.js`, tirage 21) :** `c1` 873, `asw` 735, `hc` 712, comme en version 56 ; identiques à ×¼, ×1, ×4 et en images irrégulières.
- **Interface :** `uiv57.js` 49 contrôles réussis trois fois de suite ; `uiv56.js` (61), `v56monkey.js` (900 gestes, vue active, aucun blocage ni erreur), `uiv52`, `uiv44`, `uiv41`, `ui5`, `uigrp`, `uip` sans erreur ni texte manquant.
- **Poids :** page +25 Ko (9,73 Mo).
- **Livraison :** branche `v57-semi3d` poussée, non fusionnée. Artifact d'essai privé https://claude.ai/artifact/LHS9TdP77kyLU4gx2pL8pw : la page seule, sans les illustrations ni les fichiers audio servis à côté (cadres neutres et sons de repli).

**Vidéo de présentation du combat en vue semi-3D (29 novembre 2026, demande de Naully) :** `docs/video/fogline-combat-3d-en-v57.mp4`, 53 s, 9,8 Mo, 1280 × 720, 30 images par seconde, en anglais, sans son. Filmée dans le vrai jeu (`index.html` de la branche), image par image : le temps de jeu n'avance que par `step`, la réserve de pause est remise à 90 s à chaque image pour que le temps ne reparte pas pendant les captures. Scènes : entrée dans la vue, rotation, raid (bande d'interception, faisceaux), interceptions décidées par `stepCombat` et croix jaunes, menu d'ordres au clic droit et déplacement, bouée larguée par le P-8A, sonar trempé de l'hélicoptère. Les missiles du raid sont posés par le script (cinq pistes, mission `asw`, tirage 21) ; leurs issues viennent du moteur. Panneaux latéraux réduits ou masqués pour la vidéo. Script : `tools/video/film57.js` (`still` pour les images clés, `full` pour la vidéo). Pour la lisibilité, la bouée en chute, l'hydrophone, le câble et le sonar trempé sont dessinés plus grands qu'à la première livraison (affichage seulement ; `uiv57.js` et `uiv56.js` relancés sans erreur).

**Vidéo de présentation (29 novembre 2026, demande de Naully) :** `docs/video/fogline-3d-combat-en-v57.mp4`, 2 min 21 s, 1280 × 720, 30 images par seconde, en anglais, sans son. Titre, entrée dans la vue, surfaces, puis trois exemples longs au ralenti : salve de sept missiles en deux vagues (×⅛), essaim de drones (×¼), lutte sous-marine (bouées actives, sonar trempé, torpille de l'hélicoptère, ×¼), ordres dans la vue, carte de fin. Chaque image avance le vrai moteur d'un pas ; les situations sont posées à la main (missiles, contact rapproché, estimation concentrée par `dtFocus`), les issues sont celles du moteur (6 pistes interceptées sur 7 ; torpille manquée, contact perdu). Panneaux gauche et droit masqués pendant le tournage. Script : `tools/video/film3d.js` (`still` pour les images clés, `full` pour la vidéo, `ONLY=<scènes>` pour en limiter le calcul). Limite : à ce cadrage, la chute des bouées et les croix jaunes restent petites à l'écran.

**Non vérifié.** Aucun vrai joueur, aucun vrai téléphone ni vraie tablette, aucune carte graphique réelle : tout a tourné sous Chromium avec un rendu logiciel. La fluidité sur téléphone, la lisibilité des surfaces et des faisceaux sur une carte chargée et le confort de la rotation à deux doigts ne sont pas observés. Les scripts ne zooment pas : ils ne voient pas la vue.

### 5.58 Effets d'armes enregistrés (version 58)

Demande de Naully du 30 novembre 2026, avec le prompt « Audio complet V2 » et le pack `FOGLINE_AUDIO_COMPLET_V2.zip` : « Les pack de son à intégrer quand on est en mode semi-3D ». Branche `v58-audio-armes`, à partir de `v57-semi3d`. Aucune règle, aucun tirage, aucun score ne change : seule la présentation sonore change.

**Pack :** 190 fichiers. Les 170 de la version 56 sont identiques (empreintes contrôlées). Il ajoute 20 effets d'armes enregistrés (SM-2 depuis un Mk 41, Patriot, Mk 45 de 127 mm, Mk 38 de 25 mm, Phalanx CIWS ; deux prises, proche et éloignée, en WAV, OGG et MP3), avec leurs profils (`profils-armes-audio.json`), le contrat de raccordement (`mixage-et-evenements.json`, schéma 2) et les crédits DVIDS. Les WAV restent dans `assets/audio/audio/armes/` ; `tools/audio/optimise.py` vérifie les empreintes et copie OGG et MP3 dans `assets/audio/web/armes/`, sans réencodage. La bibliothèque intégrée (`audio-lib.json`) gagne `arm`, `wp` (profils), `wmap` (unités) et `cr` (crédits). Prompt copié dans `docs/v58/`.

**Quelle unité joue quel profil (`tools/audio/armes-unites.json`) :**

| Unité | Événement du moteur | Profil | Fidélité |
|---|---|---|---|
| Destroyer (`frigate`), croiseur (`cg`) | interception par missile (`icp`) | SM-2 / Mk 41 | exact |
| Destroyer, croiseur | tir offensif du joueur (`fire`) | SM-2 / Mk 41 | approché |
| Destroyer, croiseur | interception à moins de 20 (`icp`, habillage canon de la v56), piste d'essaim ou de salve abattue (`gun`) | Phalanx CIWS | exact |
| Batterie côtière MLR (`battery`) | interception, piste abattue | Patriot | approché |
| Autres (LCS, avions, allié) | départ de missile | signal générique `missile_launch` | sans profil |

- Mk 45 et Mk 38 ne sont pas utilisés : aucun événement du moteur ne leur correspond. Le LCS n'a ni Mk 41 ni Phalanx.
- Les tirs adverses (`efire`) gardent le signal générique : aucun profil enregistré ne révèle le type d'une arme adverse.

**Règles (`audWeapon`, `audWStart`, `audWTick`, `audWStop`, `audWLoad`, dans `audio.js`) :**

- **Connaissance :** seuls les événements déjà émis par `fxEv` (lancements de vos unités, interceptions, pistes détectées) déclenchent un effet. Rien ne lit `truth`. Le hasard audio (choix de la prise, point de départ) passe par `Math.random`.
- **Une fois par événement :** identifiant stable par missile ou par piste ; un événement relivré, un passage carte ↔ vue 3D ou une reprise ne rejouent rien.
- **Exclusion :** un profil enregistré remplace le signal générique, jamais les deux.
- **Rafale CIWS :** un seul effet par rafale. Elle s'arrête par un fondu de 40 ms à la fin de l'animation (1,4 s simulée), ou plus tôt si l'unité est touchée ou perdue, en pause, en silence, à la fin de partie ou quand l'onglet est caché.
- **Perspective :** version proche pour l'unité suivie dans la vue rapprochée 3D, éloignée partout ailleurs. La version éloignée est le fichier lui-même, sans atténuation ajoutée (gain 0,7 pour un émetteur éloigné quand la vue 3D est ouverte). Changer de vue pendant la lecture fond la source en 80 ms, sans nouveau départ.
- **Voix :** 4 voix d'armes au plus, une par émetteur (la nouvelle remplace l'ancienne), 100 ms entre deux départs d'un même émetteur (300 ms en mode confort) ; une voix proche prend la place de la plus ancienne voix éloignée.
- **Pause :** dès que la simulation s'arrête, les voix d'armes s'éteignent en 40 ms et leurs plans sont retirés ; un événement émis pendant la pause est consommé sans son ; la reprise ne rattrape rien. Conséquence : un tir ordonné pendant la pause est silencieux (règle du pack).
- **Accéléré :** à ×4 et au-delà, un seul effet éloigné par 0,35 s ; le moteur ne change pas.
- **Chargement :** OGG, puis MP3, puis WAV, avec cache ; un son qui arrive après 0,5 s est abandonné ; si aucun format ne charge, repli sur le signal générique pour un missile.
- **Réglages :** modes complet, effets et silence, volume Armes, mono et confort existants ; « Écouter un exemple » joue SM-2 puis Phalanx en version proche, sans événement de jeu.
- **Crédits :** menu de partie, section « Crédits des sons d'armes » (sources DVIDS et mention demandée par DVIDS) ; `NOTICE.md`.

**Tests :** `uiv58.js` (41 contrôles, FR 1440 et EN 390, jeu servi en HTTP) : pack et empreintes, profils des unités présentes préchargés, lancement SM-2 éloigné sans générique, dédoublonnage, entrée en vue 3D sans relance, version proche pour l'unité suivie, fondu au retour carte, rafale Phalanx et fin de rafale, pause et reprise, batterie (Patriot), tir adverse générique, accéléré, repli OGG → MP3 puis générique, réglages enregistrés, aucune erreur ni texte manquant. `uiaud.js` adapté (190 fichiers ; un tir de destroyer peut jouer l'effet enregistré au lieu du générique ; le tir se fait temps en marche). Les cas 11 et 12 du prompt (réglages en partie, mêmes résultats quels que soient les réglages) sont couverts par le banc ci-dessous, pas par une écoute.

**Mesures du 30 novembre 2026 :** voir section 8.

**Taille des unités (30 novembre 2026, demande de Naully) :** silhouettes de la carte 2D et modèles de la vue 3D ont maintenant une longueur fixe en unités de carte (`FZLEN` 1,8, soit environ 3 milles, encore exagérée une vingtaine de fois), multipliée par la longueur relative du type, au lieu d'une taille en pixels qui grossissait moins vite que la carte. Lisibles au moins à 22 px (24 dans la vue 3D, 20 après la longueur relative), 120 px au plus. Avant : 28 à 64 px sur la carte, 46 à 160 px dans la vue, soit un destroyer d'environ 15 milles de long à l'entrée de la vue 3D ; maintenant environ 8 milles à l'entrée (taille minimale), 3 milles dès le facteur 15. Affichage seulement. `uiv44.js` adapté (bornes 18 et 120 px) ; `uiv44`, `uiv41`, `uiv56`, `uiv57` sans erreur. Non vérifié : lisibilité à 22 px sur un vrai écran ou un projecteur.

**Non vérifié :** aucune écoute humaine (niveaux, fondus, raccord des prises), aucun vrai appareil ni Safari ; Chromium sans sortie audio réelle. Le menu d'ordres ne met toujours pas le jeu en pause (décision 169) alors que le prompt le demande. Le statut de domaine public vient du pack, non revérifié sur chaque page DVIDS.

### 5.59 Fogline-engine : module de présentation unique (version 59)

Demande de Naully du 30 novembre 2026 : « consolider le modèle semi-3D en le renommant Fogline-engine » et « créer un module qui va être relié au gameplay du jeu ». Choix de Naully le même jour : périmètre « vue 3D et son » ; lien au jeu par une interface sans règle (le moteur publie des événements, le module s'y abonne et renvoie les ordres par les actions existantes). Branche `v58-audio-armes`, fusionnée dans `main` le 1er décembre 2026. Aucune règle, aucun tirage, aucun score ne change.

**Un seul fichier.** `proto/fogline-engine.js` remplace `audio.js`, `vue3d.js` et `semi3d.js`, recopiés dans cet ordre sans changement de comportement, sous un noyau commun. `build.py` l'insère au marqueur unique `/*__FENGINE__*/` (avec `audio-lib.json` à la place de `__AUDLIB__`). Les anciens marqueurs `AUDJS`, `V3DJS` et `S3DJS` et les trois fichiers sont retirés.

**Noyau (objet `FE`).**
- **Événements :** `fxEv(type, données)` reste l'appel du moteur, après ses propres tirages ; il passe par `FE.emit`. Trois abonnés internes : `son` (`audFx`), `carte` (lignes d'engagement, `engAdd`) et `vue` (`v3dFx`, si la vue est ouverte). Un abonné extérieur s'inscrit par `FE.on(type, fonction, nom)` (type `'*'` pour tout) et se retire par la fonction rendue ou `FE.off`. Un abonné qui échoue est consigné dans `FE.errors` (50 au plus) sans arrêter le jeu ni les autres abonnés. `FE.stats` compte les événements publiés ; `FE.mute` coupe la distribution.
- **Lecture, avec la connaissance du joueur :** `FE.view(niveau)` (ce que montre la carte, d'après `fzItems`, sans champ de vérité), `FE.ranges(u)` (`uRanges`), `FE.tracks()` (`projList`).
- **Ordres, par les listes du jeu :** `FE.commands(u, point)` donne le menu d'ordres (`unitCmds`) sans sa fonction d'exécution ; `FE.order(u, id, point)` l'exécute ou rend `{ok:false, why}` avec le motif du jeu. `FE.crisis(c)` et `FE.act(c, id)` font de même avec `crisisActions` et `doAct`.
- **Cycle :** la boucle de la page appelle `FE.tick(real)` (à la place de `v3dTick` et `audTick`) et `FE.draw()` (à la place de `v3dFrame`).
- **État :** `FE.state()` rassemble nom, version, vue, son, semi-3D, événements comptés et erreurs. `FE` est exposé aux tests par `__S.FE`.

**Ce que le nom recouvre.** « Fogline-engine » désigne le module de présentation, pas le moteur de jeu (`step`, `R()`, règles), qui reste dans `src.html`. Le nom n'apparaît pas à l'écran.

**Tests.** `uife.js` (17 contrôles) : page sans ancien marqueur, un seul module, anciens fichiers absents, nom et version, trois abonnés internes, événements publiés et reçus à l'identique par un abonné extérieur, filtre par type, abonné en panne consigné, mêmes résultats avec ou sans abonné extérieur et lectures, liste des ordres sans fonction d'exécution, ordre inconnu refusé, ordre impossible refusé avec le motif du jeu (point sur la terre), lecture de la carte sans vérité et identique quand la vérité change, crise close refusée, aucune erreur de page.

**Mesures du 30 novembre 2026, scripts seulement.**
- **Moteur inchangé :** `stress.js 2 exploit` (1 155 parties, 12 stratégies) donne un fichier de résultats identique à celui de la version 58, valeur par valeur ; aucune erreur de page.
- **Vitesse neutre (`v56speed.js`) :** `c1` 873, `asw` 735, `hc` 712, identiques à ×¼, ×1, ×4 et en images irrégulières, comme en versions 56 à 58.
- **Réglages audio neutres (`v58same.js`) :** `l9` et `a4` identiques sous les cinq réglages.
- **Interface :** `uife.js` 17 contrôles, `uiv56.js` 60, `uiv57.js` 49, `uiv58.js` 41, `uiaud.js` 79, tous réussis.
- **Poids :** page de 9,75 Mo, inchangée à quelques octets près.

**Non vérifié.** Aucun abonné extérieur réel n'existe encore (mode animateur, journal d'analyse, multijoueur) : l'interface n'est éprouvée que par le test. Aucune écoute, aucun vrai appareil : mêmes limites qu'en versions 56 à 58.

### 5.60 Réseau de capteurs et avion de guet aérien E-2D (version 60)

Demande de Naully du 1er décembre 2026 : « quand plusieurs unités sont proches, elles combinent leur couverture radar » et « une gestion d'appareils de veille aérienne type AWACS qui permettent de cibler les engins volants à plus longue distance avec des unités sol-air ». Changement de règle. Même branche que les versions 58 et 59 (`v58-audio-armes`). Fusionnée dans `main` le 1er décembre 2026 avec les versions 57 à 60, à la demande de Naully (« inclus les derniers changements dans github pour déploiement ») : le site public sert la version 60. Toutes les valeurs sont des valeurs de jeu fictives.

**Réseau de capteurs (`NET`, `radK`, `netNode`, `netBuild`, `netUpdate`, `netGrp`, `netF`, `covR`, `shipR`)**
- **Nœud :** unité à radar (destroyer, LCS, navires du catalogue hors sous-marins et câblier, P-8A, F/A-18, MH-60R, allié, batterie, E-2D), sur la carte, utilisable, radar actif. Drones à caméra, forces à pied et unités en silence radar n'en font pas partie.
- **Liaison :** deux nœuds à moins de 70 unités de carte (≈ 120 milles) ; l'E-2D se lie à 220 (liaison de données). Les réseaux sont recalculés au début de chaque pas (`netUpdate`, dans `step`) ; l'affichage lit le dernier calcul et ne le provoque jamais. Aucun tirage.
- **Couverture combinée :** chaque unité gagne +10 % de portée de détection par voisin radar à moins de 70, jusqu'à +25 % (`netF`). L'E-2D n'en donne ni n'en reçoit. Cette portée (`covR`) sert à la détection des navires, des pistes d'essaim et de salve, au cercle affiché et à la fiche. Elle ne sert pas à l'identification à vue ni aux objectifs de présence (`covers`).

**Avion de guet aérien (`awacs`, E-2D Advanced Hawkeye, indicatif E2D)**
- Unité aérienne : vitesse 30, capteur 190 (≈ 325 milles) sur les engins volants, × 0,55 sur les navires (`NET.srf`), autonomie 200, aucune arme. Part de la base du P-8A (`spots.awacs = spots.recon`). Symbole APP-6 `110116` (guet aérien), silhouette d'avion, modèle 3D à radôme tournant.
- Ajouté à l'ordre de bataille des 15 scénarios dont le script prévoit une salve ou un essaim (`gen_db.py`), dont `l12`, `a4` et `hc` parmi les missions du catalogue.

**Engagement à distance (`samU`, `awOf`, `awSees`)**
- Une unité sol-air (navire de surface ou batterie) reliée à un E-2D qui voit la cible peut tirer plus loin.
- **Missiles adverses (`stepCombat`) :** une tentative à distance quand le missile est à moins de 140 de sa cible et à moins de 170 du tireur, chance 0,65 moins les pénalités d'arme. Elle s'ajoute à la défense rapprochée habituelle (à moins de 65 de la cible et 110 du tireur, chance 0,72) : avec l'E-2D, un missile peut donc être visé deux fois. Chaque tentative prend une réserve de défense.
- **Essaims et salves (`stepSwarm`) :** une piste à moins de 150 de ce qu'elle vise peut être tirée par une unité à moins de 170 si l'E-2D la voit (avant : 100 et défenseurs à moins de 120 seulement).
- Les chasseurs n'en profitent pas. L'autorisation de tir de la crise reste nécessaire.
- **Dossier :** « Pistes en vol » désigne le défenseur selon la même règle (`trkDef`), avec la mention « à distance via E2D-1 ». La vue semi-3D emploie la même fonction pour ses faisceaux.

**Affichage**
- **Carte (`netDraw`) :** les unités d'un même réseau dessinent une seule enveloppe (arcs extérieurs), leurs liaisons en tirets (cyan entre unités, ambre vers l'E-2D) et « Réseau · +x % ». On voit le réseau de l'unité sélectionnée, ou tous les réseaux avec la couche Capteurs ou en vue tactique.
- **Fiche d'unité (`netHtml`) :** « Réseau de capteurs » (unités liées, gain de couverture, ou motif : silence radar, hors réseau) et « Engagement à distance » (possible via E2D-1, ou impossible). Fiche de l'E-2D : radar de guet et unités sol-air reliées. Ordre de bataille : famille Air.
- **Journal :** « DDG-1 intercepte la piste 0412 à distance, guidé par E2D-1 ». **Bilan :** ligne « Engagement à distance » (tentatives, interceptions, tirs sur pistes).
- Textes en français et en anglais. Niveaux Simple et Complet.

**Script de référence (`bots.js`) :** l'E-2D se place au-dessus de ce que vise une salve, un essaim ou un raid, sinon au-dessus du premier navire.

**Corrigé au passage :** `FE.view()` (version 59) rendait un type vide pour les unités ; il lit maintenant `knownType`.

**Tests.** `uiv60.js` (30 contrôles, FR 1440 et EN 390) : unité déclarée, E-2D dans les 15 scénarios et seulement eux, unités seules sans bonus, +10 % à deux et +20 % à trois, silence radar hors réseau, unité éloignée seule, drones et forces à pied hors réseau, liaison longue de l'E-2D sans bonus pour lui-même, contact vu au-delà de la portée seule grâce au réseau et perdu quand le voisin s'éloigne, tentative à distance avec l'E-2D (à 138 de la cible) et défense rapprochée seule sans lui, défenseur désigné au dossier, partie complète `i15` avec tirs à distance, même tirage et même résultat, mission sans menace aérienne inchangée, ligne du bilan, lecture par Fogline-engine, fiches du destroyer et de l'E-2D, aucun texte manquant, pas de défilement horizontal, aucune erreur.

**Mesures du 1er décembre 2026, scripts seulement, niveau Complet.**
- **Banc `stress.js 2 inv exploit labo` (77 scénarios, 2 parties) :** 616 parties finies et reproductibles ; aucune erreur de page. Référence 756 et 82 % (753 et 78 % en version 59), omniscient 836 et 95 % (827 et 95 %), tir sans vérifier 428 et 27 % avec 58 % de seuil 1 (424, 26 % et 59 %), aucun ordre 256 et 1 %, aucune force 230 et 0 %.
- **Par groupe, référence :** les 15 scénarios avec E-2D passent de 741 et 87 % à 741 et 90 % ; les 62 autres de 759 et 77 % à 763 et 81 % (effet du réseau seul). Omniscient sur les 15 : 756 et 87 %, puis 796 et 93 %. 30 parties par groupe : écarts de quelques parties.
- **Part de l'E-2D (`/tmp/noaw.js`, mêmes 15 scénarios, 2 tirages, page de la version 60) :** avec l'E-2D 758 et 93 %, sans lui 739 et 90 % (30 parties chacun).
- **Interface :** `uiv60.js` 30 contrôles ; `uife` (17), `uiv56` (62, après adaptation du contrôle des portées à la couverture combinée), `uiv57` (49), `uiv58` (41), `uiaud` (79), `uiv44` (35), `uiv41` (52), `ui5`, `uiob`, `uiv47` (124), `uiv51` (53), `uiv52` (66), `uiv55` (48), `uih`, `uimenu`, `uigrp`, `uiv36`, `uiv35`, `uiv34` sans erreur ni texte manquant. 53 352 clics au hasard sans blocage ni texte manquant.

**Vidéo de démonstration (1er décembre 2026, demande de Naully) :** `docs/video/fogline-reseau-e2d-fr-v60.mp4`, 1 min 06, 1280 × 720, 30 images par seconde, en français, sans son. Mission `l12`, tirage 21 : destroyer seul, LCS qui rejoint le réseau, E-2D qui se relie, puis une salve de six missiles avec et sans E-2D. Positions et salve posées par le script ; liaisons, tirs et issues décidés par le moteur (avec E-2D : 6 tentatives à distance, 5 réussies, 1 missile arrivé ; sans : 1 missile arrivé). Script : `tools/video/film60.js` (`still` pour les images clés).

**Non vérifié.** Aucun vrai joueur. Les valeurs (liaison 70 et 220, +10 % par voisin, portée 190, tir à 170, chance 0,65) sont de Claude, sans réglage sur des parties humaines. Le script ne choisit pas où placer ses navires pour former un réseau : l'effet de la couverture combinée sur un joueur qui groupe ses unités n'est pas mesuré. L'E-2D ne peut pas être visé par l'adversaire. La lisibilité de l'enveloppe et des liaisons sur une carte chargée et le modèle 3D ne sont vus que sous Chromium en rendu logiciel.
### 5.59 bis Interface desktop haute résolution (version 59 bis, fusionnée en version 61)

Demande de Naully du 30 novembre 2026 : prompt « FOGLINE — Refonte desktop hi-res V3 » et pack `FOGLINE_DESKTOP_HIRES_V3_1.zip` (charte, styles, planche des menus en 3840 × 2160 et sa source SVG, concept de scène, polices Inter et IBM Plex Mono avec leurs licences). Pack archivé dans `docs/desktop-hires-v3/` (polices dans `assets/fonts/`). Branche `v59-desktop-hires`, partie de `v57-semi3d` (la plus récente sur GitHub) : **elle ne contient ni la version 58 (effets d'armes enregistrés, non poussée) ni la branche `v56b-rendu-demo`** (vue rapprochée façon démo, orbite de la caméra). Aucune règle, aucun tirage, aucun score ne change.

**Écarts avec le prompt, signalés plutôt que tranchés**

- **Grille hexagonale :** le prompt et la charte la citent ; elle n'existe pas dans le jeu. Rien n'est créé.
- **Police :** Inter remplace Saira Semi Condensed (kit V4) ; elle est plus large, quelques libellés serrés ont été retouchés (onglets du panneau gauche, indicateur de niveau).
- **Bandeau :** il avait déjà disparu de l'écran (versions 41 et 49) ; le composant `#fict`, ses règles CSS et ses traductions (`fict`, `home.fict`) sont maintenant supprimés. Les phrases « exercice fictif » des textes restent (garde-fou 1).
- **Exemples F-01, S-01, H-01, T-01 :** données de maquette ; le panneau affiche les vraies unités (DDG-1, SSN-1, P8-1…) et leurs vraies commandes.
- **Unités terrestres :** la batterie et le peloton n'ont que « Redéployer vers… » ; « Tenir la position » et « Observer une zone » de la planche n'existent pas dans les règles.

**En-tête et bande basse (`deskHud`)**

- En-tête : FOGLINE à gauche ; au centre le titre de la mission, le théâtre et son secteur, le tour ; les jauges ; à droite le temps de mission écoulé (`T+hh:mm:ss`, temps simulé), l'état du temps (EN COURS · ×½, PAUSE, PAUSE — ORDRES, TOUR PAR TOUR), Journal, Objectifs, Menu, son. Un clic sur l'état du temps met en pause ou reprend, comme Espace. Sous 1700 px les barres des jauges disparaissent, sous 1360 px la coalition et la posture (elles restent dans leurs onglets).
- Bande basse : une pastille par unité contrôlée (pictogramme et indicatif, action `bsel`), le dernier événement utile du journal, puis les vitesses (mêmes boutons qu'avant, déplacés). Sur téléphone, seules les vitesses restent, sous l'en-tête.
- **Journal (`jrRender`, `#jpan`) :** décisions (crise, maîtrisée ou perdue, réponse en attente) et tous les événements. Les scores détaillés « Décision ou chance ? » restent au bilan, avec la vérité : les afficher en cours de partie dévoilerait l'issue d'une hypothèse.
- **Objectifs :** ouvre l'onglet Crises sur l'ordre d'opération.

**Fiche compacte et panneau d'ordres (`UM`, `umCmds`, `umRender`, `umOpenMenu`, `umExec`, `umPlace`)**

- Sélectionner une unité contrôlée ouvre une fiche compacte à droite (24 px du bord, 360 à 420 px de large) : pictogramme, indicatif, rôle, AMI, état, ordre courant, intégrité ou autonomie, boutons Ordres et Dossier, réglages Vision et Détection. La sélection seule ne change pas l'avance du jeu. Dossier ouvre l'ancien dossier complet (retour par « Fiche compacte »). Un contact, une crise ou un signal gardent l'ancien dossier et son ordre de lecture.
- **Une seule entrée logique :** clic droit, bouton Ordres, touche O ou Maj+F10, appui long. L'ancien mini-menu (`#ctxm`) ne sert plus que sur téléphone et dans la page de test des anciens tests.
- **Contenu :** en-tête menthe (pictogramme, indicatif, AMI, rôle, fermeture de 44 × 44), deux ou trois faits, onglets Ordres, Capteurs et Armement seulement s'ils contiennent une commande, trois commandes au premier niveau puis « Tous les ordres ». Chaque commande : icône, verbe, précision, chevron s'il y a une étape suivante. Une indisponibilité temporaire garde sa raison (ambre, reliée par `aria-describedby`) ; une capacité absente ne produit aucune commande.
- **Source unique :** `umCmds` lit les boutons du dossier d'unité (`unitDosHtml`, extrait de `renderRight`) et `unitCmds` ; l'engagement d'un contact lit les lignes d'allocation de `shipActions`. L'exécution repasse par l'aiguillage `data-a` du jeu, par `unitCmds(...).run` ou par `doAct`. Aucune commande n'est écrite deux fois.
- **Étapes :** choix d'options (profondeur, réaction, moyens embarqués, formation), désignation d'un point (« Déplacer vers… », avec « Utiliser le point désigné » après un clic droit), choix d'une cible (liste ou carte), tracé de patrouille et pose de bouées par les outils existants, confirmation de la version 4 pour une option à risque élevé. Toujours Retour et Annuler.
- **Revalidation :** à l'envoi, la commande est recalculée pour l'unité ; un état périmé est refusé avec sa raison, le contexte et la pause restent. Un jeton par étape (`UM.tok`) empêche qu'une double validation envoie deux ordres.
- **Fermeture :** le clic qui ferme le panneau sur la carte est consommé ; les clics dans le panneau restent dans le panneau ; glisser la carte ne devient jamais un ordre. Échap revient d'une étape, puis ferme ; le focus revient au déclencheur. Fermer garde la sélection et les portées. Une autre sélection, la perte de l'unité ou un changement de scène ferme le panneau.
- **Placement :** le panneau évite l'unité sélectionnée (il passe à gauche, sinon la caméra glisse), le compte à rebours et le bandeau d'ordre d'opération ; sa hauteur suit la fenêtre, le corps défile, en-tête et pied restent visibles.
- Absent sur téléphone (980 px et moins).

**Raisons de pause (`PZ`, `pzHold`, `pzFree`, `pzHeld`, `pzClear`)**

- Ouvrir le panneau d'ordres prend la raison `menu:<n>` avant le pas suivant ; elle couvre options, désignation, cible, tracé et confirmation. La boucle ne joue aucun pas tant qu'une raison existe ; caméra, interface et son continuent. La reprise ne rattrape pas le temps réel écoulé.
- Acceptation, annulation ou fermeture libèrent cette seule raison ; un refus la garde. La pause manuelle (`S.running`), la fenêtre de crise, le tutoriel et le tour par tour gardent leurs propres règles. Acquérir et libérer sont idempotents ; `newGame`, `loadGame` et `setHome` nettoient les raisons transitoires.
- **La réserve de pause n'est pas consommée** par le panneau (aucune ressource abstraite). En commandement guidé, une crise imposée pendant que le panneau est ouvert ne lui vole plus la sélection (`autoPause`).

**Disque de vision (`DISP`, `VIS`, `dispSet`)**

- Unité contrôlée sélectionnée : disque plein sur 360°, cyan `#88D4E0` à 18 %, contour continu, étiquette « Vision · N milles » ; même rayon (`uRanges`, capteur) en 2D et en semi-3D, où il est posé sur la mer (ellipse à l'écran, rayon physique indépendant du zoom et du ratio).
- Il reste pendant les ordres, les paramètres, le ciblage, et après la fermeture tant que la sélection existe. Les contours de détection (écoute, sonar actif, identification) se règlent par Détection ; les portées d'armes gardent leur couche.
- Vision et Détection règlent l'affichage seul ; gardés dans `seuil.disp`.
- **Aucune exclusion hachurée :** les règles n'ont ni angle mort ni masque de capteur (décision 167 de la version 56).

**Conventions de contact (`FZA`, `fzFrame`)** : avec les symboles FOGLINE, le statut connu donne forme et couleur — inconnu cercle gris `#AFBAC1`, neutre identifié carré cyan `#88D4E0`, suspect losange ambre pointillé `#EBC284`, hostile confirmé double losange `#EDAAA6` — et le pictogramme intérieur donne le type ; vos unités gardent leur cadre de milieu. L'APP-6 reste une option du menu.

**Netteté (`qualPR`, `qualPR3`, `QUAL`, `dprWatch`)**

- Textes et contrôles en pixels CSS ; le canevas 2D a un buffer égal à sa taille CSS × ratio (au plus 2), la vue 3D règle `setPixelRatio` et `setSize` dans la même chaîne (1,5 au plus en Automatique, 2 en Haute, 1 en Économie). Le changement d'écran ou de zoom de page est suivi par `matchMedia` ; les clics et les rayons restent calculés depuis la boîte CSS.
- Réglage « Qualité de scène » dans le menu (`seuil.qual`).

**Charte :** palette graphite (`desk.css`), Inter pour l'interface, IBM Plex Mono pour les identifiants, le temps et les états ; commandes 18 px, détails 14 px, identifiant 28 px ; cibles de 44 px ; focus cyan.

**Tests :** `uiv59.js`, 143 contrôles (voir section 8). Adaptés : `uiv4.js` (bandeau supprimé, polices Inter et IBM Plex Mono, focus cyan), `uiv41.js` (couleurs des statuts).

**Mesures du 30 novembre 2026, scripts seulement.**
- **Moteur inchangé :** `stress.js 2 exploit` sur la page de la version 57 et sur celle de la version 59 : sorties identiques (2 310 parties, mêmes scores, issues, crises et tirs). Référence 753 et 78 %, omniscient 827 et 95 %, tir sans vérifier 424 et 26 % avec 59 % de seuil 1, aucun ordre 257 et 1 %.
- **Interface :** `uiv59.js` 146 contrôles réussis (avec `MONKEY=300` : 900 gestes au hasard sur trois missions, panneau ouvert 162 fois, l'invariant « raison de pause ⇔ panneau ouvert » jamais rompu, aucune erreur, aucun texte manquant).
- **Temps par image, rendu logiciel SwiftShader (ordre de grandeur, sans valeur pour une vraie carte graphique), mission `a4`, même mesure sur la page de la version 57 puis de la version 59 :** carte 1440 × 900 31,9 puis 16,7 ms ; carte 3840 × 2160 84,1 puis 53,3 ms ; semi-3D 1440 × 900 160 puis 113 ms ; semi-3D 1920 × 1080 à DPR 2 467 puis 334 ms. Pas de surcoût mesuré ; la baisse vient surtout d'une scène un peu plus petite (en-tête et bande basse) et d'un panneau d'unité plus léger que le dossier complet.
- **Poids :** page 9,79 Mo (+56 Ko) ; polices servies à côté 1,0 Mo.

**Non vérifié :** aucun vrai joueur, aucun vrai écran haute densité, aucune carte graphique réelle, ni Safari ni Firefox : tout a tourné sous Chromium avec un rendu logiciel. Le zoom de texte seul (sans zoom de page) n'a pas été testé. Aucun lecteur d'écran. Rien ne dit que la pause du panneau aide ou qu'elle permet un abus (un panneau laissé ouvert arrête le temps sans limite, voir décision 179).


### 5.61 Théâtre vivant : directeur de scénario, carte thermique ASM, silhouettes Web (version 61)

Demande de Naully du 1er décembre 2026 : « ajoute ces nouveaux éléments et déploie la nouvelle version sur github », avec trois prompts (« Scénarios vivants, crises régionales et mise en place du théâtre », révision 2 ; « Chasse anti-sous-marine et carte thermique ASM », V3 et mise à jour du 1er décembre ; « Bibliothèque sonore complète », révision 3) et trois packs (`FOGLINE_SCENARIOS_DYNAMIQUES_V1.zip`, `FOGLINE_SELECTION_SILHOUETTES_WEB_V1.zip`, `FOGLINE_AUDIO_COMPLET_V2.zip`). Prompts et documents des packs : `docs/v61/`. Branche `v61-theatre-vivant`, partie de `main` (versions 57 à 60), dans laquelle l'interface desktop haute résolution (5.59 bis, branche `v59-desktop-hires`) est fusionnée : cela tranche la décision 195. Les modifications de `vue3d.js` et `semi3d.js` de l'interface desktop sont reportées dans `fogline-engine.js`.

**Écarts avec les prompts, signalés plutôt que tranchés**

- **Grille hexagonale :** les trois prompts la citent ; elle n'existe pas. La carte thermique affiche les cellules carrées de l'estimation (12 unités de carte, environ 20 milles) ; son sous-titre dit « par cellule ».
- **Son, révision 3 :** l'archive reçue est le pack V2 (190 fichiers), déjà intégré en version 58. Les 24 créations de la révision 3 (six textures régionales, quatre couches musicales, deux boucles d'unité, douze signaux de statut), `soundscape-director-v3.json` et `FOGLINE_DIRECTION_SONORE_V3.txt` n'y sont pas. Rien de la révision 3 n'est donc intégré, sauf deux raccordements sur des sons existants : contact ciblable (`classification_update`) et solution dégradée (`comms_degraded`).
- **Profondeur de jeu (sections 19 à 26 du prompt scénarios) :** ressources et transferts physiques, disponibilité et affectations, sous-systèmes et réparation, graphe de services, arcs régionaux, mémoire des acteurs : **non faits**. `mecaniques_profondeur_v2.json` est rangé dans `data/scenarios/` sans effet sur le jeu.
- **Mise en place du théâtre (sections 2, 8 à 11) :** aucune recette de scène, aucun ancrage, aucun acteur nouveau n'est créé. Le trafic, les sites et les câbles existants servent de décor, comme avant.
- **Appui amphibie :** aucune mission ; le profil est déclaré indisponible avec sa cause.
- **Fenêtre de faisabilité (section 12) :** le directeur vérifie qu'un moyen de réponse existe, pas que le trajet à allure lente tient dans le délai.

**Directeur de scénario (`proto/director.js`, `proto/director-data.json`, `tools/scenarios/build_director.py`)**

- **Registre :** `build_director.py` lit `data/scenarios/` et écrit les données du directeur et `docs/v61/registre-raccordement.md`. 17 crises du catalogue sur 26 sont reliées à une crise du jeu, 9 ne le sont pas (raison écrite) ; 17 capacités sur 28 ont un moyen réel ; 9 couples mission–région sur 14 sont disponibles. Les identifiants des missions ne changent pas : `c1` port_recovery, `f2` cable_watch, `asw` deep_hunt, `l12` warning_shot, `g3` tanker_held, `a4` commercial_corridor, `e6` evacuation_watch, `m6` beneath_strait, `hc` humanitarian_convoy.
- **Ce qu'il remplace :** le tirage des crises imprévues de `director()` (une chance par tour, poids du sac de la mission). Le script des missions, les variantes (5.48), les avertissements, les faux échos et `launch` ne changent pas. Le tutoriel garde l'ancien tirage.
- **Candidats (`dirTurn`, `dirWhy`) :** sac de la mission (`sc.pool`, plus l'alerte) ; exclus : objet absent (crise de câble sans câble), aucun moyen de réponse (sabotage sans navire, prise sans force spéciale, sous-marin sans capteur acoustique, essaim, salve ou raid sans défense ni tir), conséquence obligatoire (`hcloss`, `hcport`, jamais tirées). L'ancien tirage augmentait au contraire le poids d'une crise que le joueur ne pouvait plus traiter : c'est retiré.
- **Poids :** poids du sac × affinité régionale (2, 1,2 ou 0,5 d'après le sac de la région du catalogue ; 1 sans équivalent) × affinité de mission (1,5 si la crise porte un tag préféré du profil) × 0,4 si le type de choix demandé (information, navigation, secours, technique, menace) est le même que la dernière fois. Les raids et salves pèsent plus après un premier tir ou sous le seuil 2, comme avant (fait public).
- **Sac sans remise :** une crise imprévue ne revient pas tant qu'une autre, jamais vue, est possible ; ensuite, pas avant deux délais de famille et avec un poids × 0,35.
- **Rythme (profils du catalogue, selon la difficulté 1, 2 ou 3 de la mission) :** préparation 60, 45 ou 30 s ; intervalle entre deux crises imprévues 120, 90 ou 75 s ; même famille espacée de 240, 180 ou 150 s ; au plus 1, 2 ou 2 crises majeures et 1, 1 ou 2 mineures ouvertes, avertissements réservés compris. Le plafond `maxOpen` et la règle `calm` restent. Crise `hcloss` ouverte : aucune nouvelle crise majeure imprévue. Évaluation une fois par tour (30 s), pas toutes les 10 s : le moteur tourne par tours.
- **Sac vide :** aucune crise n'est forcée ; un diagnostic d'auteur est gardé (`S.dir.diag`, hors écran).
- **Hasard :** générateur propre (`S.dir.rs`), sauvegardé avec la partie ; le directeur ne consomme plus `R()` pour choisir. Il ne lit ni `truth` ni la position d'un adversaire.
- **États d'épisode (`epState`) :** active, réponse engagée (une décision est partie, le moteur n'a pas encore constaté l'issue), résolue, échouée, expirée (délai écoulé sans réponse). Affichés dans le journal. « Annoncée » et « réservée » existent dans les avertissements, sans libellé à l'écran.
- **Bilan (`dirEnd`) :** crises imprévues, familles rencontrées, évaluations sans crise compatible, et la phrase « une crise qui n'a pas eu lieu n'est jamais comptée contre vous ».
- **Page de test :** `window.__noDir=1` garde l'ancien tirage pour les anciens tests ; `uiv61.js`, `playGame` (`bots.js`) et le banc jouent le directeur réel.

**Fenêtre de crise : raison de pause propre.** La fenêtre (5.51) prend la raison `cw` au lieu d'arrêter le temps elle-même : la simulation est figée sans entamer la réserve de pause, et la fermeture libère cette seule raison. La pause manuelle, celle du panneau d'ordres et la pause automatique du niveau Simple restent ce qu'elles étaient. « Reprendre le temps » relance aussi une partie en pause. Cela remplace la règle de la version 52 (le temps restait arrêté après « Fermer ») et répond à la décision 128.

**Carte thermique ASM et contact ciblable à 90 % (`proto/asm.js`)**

- **Même estimation :** la grille de probabilité de la version 52 (36 × 36 cellules, deux bandes de profondeur, masse hors fenêtre) n'est pas modifiée. Aucune mesure, aucun tirage ajouté.
- **Confiance de localisation :** masse de l'estimation dans le gabarit local, un disque de rayon 26 (45 milles), toutes profondeurs, placé là où il en contient le plus (`dtSum`, inchangé). C'était la « couverture » de la version 52.
- **Ciblable :** confiance ≥ 0,90, seuil inclusif sur la valeur non arrondie (`DT.tg`, `asmTgt`). La revue d'engagement (5.52) demandait 80 % : elle demande 90 %. Les deux autres conditions (hypothèse « sous-marin » à 75 %, dernière mesure de 30 s au plus) et la posture restent. Le seuil ne classe rien et ne tire rien. `c.located` (piste tenue, 80 % puis perdue sous 45 %) ne change pas.
- **Affichage :** valeur tronquée à une décimale (89,96 % s'affiche 89,9) ; « CIBLABLE · Localisation ≥ 90 % », « Localisation en cours — non ciblable », « Solution dégradée — réacquérir le contact » ; étiquette « CIBLABLE » et cercle plein blanc sur la carte ; messages au journal à chaque franchissement, dans les deux sens.
- **Instantané (`dtSnap`) :** piste, heure de l'estimation, cellules, masse hors cadre, région à 90 %, observations fusionnées, confiance, gabarit, état de ciblabilité, nature et appartenance connues. Ni position vraie ni vérité.
- **Panneau « Carte thermique ASM »** (bouton « Carte ASM » du dossier d'un contact sous-marin entendu, tous niveaux) : carte des cellules sur l'échelle fixe du prompt (#173541 à #ECE9A8, 0 à 10 % par cellule, saturée au-delà), terre hachurée, contour de la région à 90 %, gabarit, capteurs proches ; bloc latéral : confiance, état, zone à 90 % (avec « dépasse le domaine estimé » si plus de 10 % de la masse est hors cadre), dernier indice, sources, nature, appartenance, masse hors cadre ; filtre de profondeur (toutes, au-dessus, sous la couche) avec la masse de chaque bande ; liste des capteurs et de leur état ; « Centrer la carte », « Ouvrir le dossier » ; choix de la piste s'il y en a plusieurs. Flèches pour parcourir les cellules, Échap pour fermer. Le panneau ne met pas le jeu en pause et se redessine deux fois par seconde. Plein écran sous 980 px.
- **Carte principale :** le nuage de probabilité prend la même palette et la même échelle fixe (il était ambre, relatif au maximum).
- **Non fait du prompt ASM :** rapports retardés rejoués dans leur historique, couverture hachurée des zones non observées, attribution d'une cellule à une source, association de plusieurs pistes, « Sélectionner comme cible » comme entrée distincte du menu (les tirs par unité de la version 47 restent l'entrée, grisés avec leur motif), marqueur « ciblable » propre à la vue semi-3D (elle reprend l'étiquette de la carte).

**Silhouettes Web (`assets/silhouettes/`, `SILW`, `umSil`).** Les 13 SVG sont copiés avec leurs crédits. Deux sont reliés, sur la fiche compacte de l'unité (desktop), avec leur crédit : `us-p8a-profile` pour le P-8A (`recon`), `us-nimitz-top` pour la classe Nimitz (`cvn68`). Aucun alias : le SH-60B n'est pas donné au MH-60R ; Charles de Gaulle, Mistral, Le Triomphant, Rafale, Queen Elizabeth, Leopard, Ariete et M1A2 n'ont pas de classe dans le jeu et restent rangés. La carte garde ses silhouettes et ses symboles. Unités du joueur seulement. Crédits : sur la fiche, dans le menu de partie (« Crédits des silhouettes », sous les crédits des sons) et dans `NOTICE.md`.

**Tests :** `uiv61.js`, 84 contrôles (FR 1440, EN 390, servi en HTTP) : registre, même graine et autre graine, intervalle, plafond, délai par famille et alternance sur 20 parties, exclusions, sac vide, sauvegarde et reprise du directeur, états d'épisode ; seuils à 89,9 %, 90 %, 89,96 % et 95 %, instantané sans vérité, masse normalisée, dégradation, même état quand la vérité change, filtre de profondeur, canevas net, clavier, téléphone, marqueur, absence de rapport, sauvegarde ; fenêtre de crise ; silhouette. `v61m.js` : ancien tirage contre nouveau, mêmes graines.

**Mesures du 1er décembre 2026, scripts seulement, niveau Complet**

- **Ancien tirage contre directeur, mêmes graines (`v61m.js`) :** neuf missions × 6 parties : référence 81 % puis 76 %, omniscient 96 % et 96 %, aucun ordre 0 % et 0 % ; 7,5 puis 7,7 crises par partie, dont 1,35 imprévue. Trois missions × 20 parties : `asw` 15 puis 17 sur 20, `g3` 19 puis 14, `l12` 17 puis 14 ; référence 85 % puis 75 %, omniscient 98 % puis 97 %. Le nombre de crises ne change presque pas ; leur choix change. La référence baisse de quelques points : écart à lire avec prudence sur 20 parties.
- **Banc `stress.js 2 inv exploit labo monkey` (77 scénarios, 2 parties, directeur réel) :** 616 parties finies et reproductibles ; référence 762 et 79 % (756 et 82 % en version 60), omniscient 827 et 94 %, sans aucun tir 762 et 79 %, tir sans vérifier 430 et 24 % avec 56 % de seuil 1, saturation de messages 249 et 3 %, aucun ordre 265 et 3 %, aucune force 230 et 0 %. 53 900 clics au hasard sans blocage ni texte manquant (sur la page de test, ancien tirage), aucune erreur de page. Signalements « crise ouverte plus de 8 tours » (`ghost`, `sabotage`, `sub`) : antérieurs.
- **Carte ASM :** torpille sur une estimation concentrée 83 %, 74 % si le sous-marin est alerté (banc isolé, 23 tirs) ; bouées actives localisent 6 fois sur 8, passives 3 sur 8. L'effet du passage de 80 à 90 % n'a pas été isolé de celui du directeur.
- **Interface :** `uiv61` (84), `uiv59` (143), `uiv60`, `uiv58`, `uife`, `uiv57`, `uiv56`, `uiv55` à `uiv34`, `uiv4`, `ui5`, `uih`, `uig`, `uigrp`, `uiob`, `uip`, `uimenu`, `uiqx`, `uidq`, `uim`, `uim2`, `uiw`, `uis`, `uid`, `uiq`, `uia`, `uic`, `uiaud`, `v56monkey`, `uit` (FR 390, EN 1440) sans erreur ni texte manquant. `uiv51.js` adapté à la nouvelle règle de la fenêtre de crise. `uiv43.js` (mesure de temps réel) a échoué une fois pendant que le banc tournait, puis réussi seul ; `uiv58.js` a échoué une fois sur un contrôle de fondu, puis réussi deux fois.
- **Non relancés :** `stress.js pair`, `stress.js 4`, `navlab.js`, `advbot.js`, `pace2.js`, `dipm.js`, `stress.js dq`, `tourcmp.js`, `v56speed.js`, `uiv38.js` (en échec depuis la version 47).
- **Poids :** page 9,84 Mo ; silhouettes servies à côté 0,14 Mo.

**Non vérifié :** aucun vrai joueur, aucun vrai téléphone, ni Safari ni Firefox. Rien ne dit que l'alternance des familles se sent, que le rythme convient, ni que la carte thermique se lit. Les scripts ne regardent pas la carte ASM. Les affinités régionales viennent du catalogue et de la table de correspondance écrite par Claude, pas de parties humaines. Le dossier de conception, le manuel et les captures du README ne sont pas mis à jour.

### 5.62 Panneau de commandement V2 (version 62)

Demande de Naully du 2 décembre 2026 : prompt « FOGLINE — Panneau de commandement : bandeau menthe, postes de bord et modules », version 2, et sa note « Sources graphiques ». Branche `v62-console`, partie de `main` (version 61), fusionnée dans `main` le 2 décembre 2026 à la demande de Naully : le site public sert la version 62. Aucune règle de jeu, aucun tirage, aucun score ne change, sauf la pause à la sélection (ci-dessous).

**Kit reçu.** Le 2 décembre 2026, Naully a envoyé le kit `FOGLINE_UI_QHD_CLAUDE_V2` (charte JSON, feuille de style de référence, image de composition, 13 silhouettes, 19 icônes). Contrôle : les 19 icônes ont les mêmes tracés que celles de `assets/icons-ui/` (Lucide 1.17.0, en-têtes seuls différents) ; les 13 silhouettes sont identiques octet par octet à `assets/silhouettes/`. L'image de composition n'est pas intégrée au jeu (« NE_PAS_INTEGRER ») ; aucun portrait, modèle ni icône n'en est extrait. Le panneau suit maintenant les valeurs de la feuille de référence : rangée de classe (étiquette, domaine à droite, fermeture), bandeau à liseré droit `#6b9b8b`, filet tireté, jauges (icônes de 13 px, barres menthe), postes à bande de code verticale, ligne d'ordre, grille de raccourcis sur fond `#77988d`, modules centrés (rangées de 100 et 59 px), bande « ÉTAT SYSTÈMES » pleine largeur à hachures, rappel de pause.

**Écarts avec la feuille de référence, pour tenir les libellés français à 11 px sans troncature :** colonne des raccourcis de 174 px au lieu de 148 (144 à 414 px), bande de code des postes de 15 px au lieu de 17, « Commandement » avec césure possible à 414 px, cases d'état des systèmes et fermeture à 44 px (24 px dans la feuille, 44 px demandés par le prompt pour les cibles). Les raccourcis d'inspection (Veille, Liaison, Systèmes) ont une bordure tiretée ; un raccourci indisponible pour l'instant a un liseré ambre (la feuille de référence l'estompe à 50 %).

**Ce qui remplace la fiche compacte de la version 59 (`console.js`, `console.css`).** Même élément `#um`, mêmes commandes (`umCmds`, `unitCmds`), mêmes étapes (`umPush`, `umExec`, jeton `UM.tok`). Les styles sont scopés sur `.umpan[data-mode=console]` ; `desk.css` reste dessous.

- **Ordre :** étiquette catégorie · classe (26 px, `#2c4b46` sur `#c1d6ce`), domaine et AMI ; bandeau menthe `#a4ccbc` de 55 px, nom de l'unité à 29 px, boîte de silhouette 104 × 36 à droite ; jauges sur deux colonnes, barres de 4 px ; postes CAP, NAV, ING, OPS ; ordre en cours et « Allure lente » ; onglets Situation, Capacités, Ordres ; raccourcis 3 × 3 et modules ; « ÉTAT SYSTÈMES » ; rappel de pause, Vision et Détection, « Dossier complet », « Crédits ». Largeur 440 px, 414 px sous 1500 px de large ; absent à 980 px et moins.
- **Jauges (`cnGauges`) :** coque, autonomie (aéronefs), immersion (sous-marin), défense, tirs, torpilles, bouées, liaison. Valeurs de l'unité ; une donnée absente retire la jauge. Aucun équipage, chaleur ni vivres.
- **Postes (`cnPost`) :** CAP ordre, posture, doctrine, groupe, réaction ; NAV allure, destination et relèvement, manœuvre, patrouille ; ING coque, avarie (effet en règles réalistes), autonomie ; OPS radar et portée, sonar, réseau de capteurs. Afficher un poste ne change rien. Ce sont des fonctions, pas des personnages.
- **Raccourcis (`CNS`, `cnSlot`) :** surface Déplacer, Protéger, Tenir, Hélico, Équipe, Secours, Veille, Liaison, Systèmes ; aéronef Déplacer, Bouées, Tenir, Engager, Torpille, Retour ; sous-marin Déplacer, Immersion, Tenir, Sonar, Torpille, Suivre ; terre Redéployer, Tenir, Protéger, Emplois, Équipe, Secours. Les trois derniers sont toujours des inspections (Capacités ou état des systèmes). Chaque case renvoie à une commande de `umCmds` ; sans commande, case hachurée avec sa raison (capacité absente) ou case ambre avec sa raison (indisponible pour l'instant) ; ordre actif en ambre, étape en cours encadrée.
  - **Tenir** n'existait pas : c'est la commande « Déplacer » de `unitCmds` vers la position de l'unité (`cnHold`), journal « tient la position ». Refusée si l'unité est déjà à poste ou fixe.
  - **Secours** sélectionne la crise `sar`, `evac` ou `hcloss` ouverte (son dossier), sans donner d'ordre.
  - **Équipe** sur un bâtiment sans équipe catalogue sélectionne l'équipe SEAL embarquée sur lui, si elle existe.
- **Modules (`cnMods`) :** moyens réels de l'unité (aéronefs prêts, liaison, équipes à bord, bouées actives et passives, défense, torpilles, sonar, autonomie), quatre au plus. Un clic ouvre Capacités sur la section. Pas de case « non affecté » : le jeu n'a pas d'emplacements configurables.
- **État des systèmes (`cnSys`) :** COQUE, PROP., RADAR, SONAR, RADIO, AIR, ÉQUIP., MÉD., ARMES, CARB., seulement si le modèle les connaît pour l'unité. État par forme et texte (● opérationnel, ◆ dégradé, ✕ en panne) et nom complet accessible. Sélectionner un système affiche son état ; ce n'est pas un dégât.
- **Silhouette (`cnSil`) :** seulement les correspondances exactes de `SILW` (P-8A profil, Nimitz vue de dessus, en vignette tournée). Le SVG est chargé, nettoyé (scripts, `foreignObject`, attributs `on*`, liens externes) et intégré en `currentColor`, encre `#132326` sur le menthe. Sinon, pictogramme tactique de l'unité (`fzIcon`) : aucune silhouette empruntée (le MH-60R ne prend pas le SH-60B). Hors HTTP (page ouverte depuis le disque), repli sur le pictogramme.
- **Clavier et accessibilité :** onglets au clavier (flèches, Origine, Fin), cases indisponibles en `aria-disabled` avec raison reliée, cibles de 44 px pour onglets, fermeture, systèmes et liens ; raccourcis de 52 px.
- **Crédits :** lien du pied, qui ouvre le menu sur « Crédits des icônes » (Lucide, ISC), sous les crédits des sons et des silhouettes ; `NOTICE.md`.

**Pause (changement de comportement).** Tant que le panneau d'une unité contrôlée est affiché, la boucle ne joue aucun pas : raison dérivée `cnHeld()`, ajoutée à `pzHeld()`. Elle ne demande ni prise ni libération, donc changer d'unité ne laisse passer aucun pas. Fermer (×, Échap sans étape) libère cette seule raison : la sélection reste, la pause manuelle et les autres raisons aussi. Resélectionner l'unité rouvre le panneau. La réserve de pause n'est pas consommée. Pas de pause dérivée au tutoriel, au tour par tour, pendant la fenêtre de crise ni sur téléphone. **Avant :** la fiche compacte ne suspendait rien ; seul le menu d'ordres le faisait (5.59 bis).

**Ordres.** Un raccourci, une commande de l'onglet Ordres, le clic droit, Maj+F10, O ou l'appui long ouvrent la même mécanique d'étapes (`umOpenMenu`, `umExec`). Une étape (point, cible, options, tracé, confirmation) s'affiche dans le panneau ; Échap ou Retour l'abandonne et rend la racine du panneau, pause conservée. Un ordre accepté laisse le panneau ouvert. Le clic qui ferme un menu ouvert par clic droit ou par O reste consommé ; à la racine, un clic sur la carte suit les règles habituelles.

**Tests.** `uiv62.js` (52 contrôles) ; `uiv59.js` adapté à la nouvelle pause (144 contrôles, dont 600 gestes au hasard sans rupture de l'invariant « pause ⇔ panneau »).

**Non vérifié :** aucun vrai joueur ; comparaison avec l'image de composition faite à l'œil sur capture, sans mesure ; rendu sous Chromium seulement ; lisibilité réelle des libellés de 11 px sur un écran QHD ; lecteur d'écran.

### 5.63 Briefing de mission QHD et choix du pays France–États-Unis (version 63)

Demande de Naully du 4 décembre 2026, avec trois prompts (« Briefing de mission », « Monde dynamique France–États-Unis », « Sessions et éditeur V4 ») et deux packs (`FOGLINE_BRIEFING_MISSION_QHD_V1.zip`, rangé dans `docs/v63/` ; `FOGLINE_MONDE_DYNAMIQUE_FR_US_V3.zip`, rangé tel quel dans `data/world-v3/`). Branche `v63-briefing-pays`, partie de `main` (version 62), fusionnée dans `main` le 4 décembre 2026 à la demande de Naully : le site public sert la version 63. Aucune règle de combat, aucun tirage du moteur ne change.

**Ce qui est fait**

- **Briefing (`briefing.js`, `briefing.css`, insérés par build.py après `console.js` et `console.css`) :** remplace `screenBrief` (l'ancien reste sous le nom `screenBriefV1`, sans appel). Une fenêtre modale : en-tête (FOGLINE, mission, « En préparation » ou « En cours · tour »), bandeau menthe (titre, théâtre, secteur, pays, durée en tours de 30 s simulées), colonne gauche de 480 px au plus (situation, objectifs de la phase 1, objectifs secondaires repliés, conditions de réussite et d'échec visibles, cadre d'engagement replié avec la doctrine, hypothèses, réglages de la partie), colonne droite (pays, profil naval, liste des moyens, groupes, appuis demandables, détail). Largeur 1640 px au plus, empilement sous 860 px, défilement sans débordement horizontal.
- **Moyens :** une ligne par instance réelle, calculée avant départ par la même allocation que le lancement (`draft`, `nvFleet`, `allocateMissionResources`) et avec les mêmes identifiants (`natPlan`) ; en partie, lue dans `S`. Appartenance, disponibilité (sur zone, à la base, embarqué, à terre, appui distant, en vol, en route, retour, indisponible, perdu) et contrôle (direct, coordination alliée, demande à l'opérateur) sont séparés. Aéronefs et équipes embarqués sous leur plateforme ; force spéciale sous son navire de guerre compatible (règle `sofWar`). Le patrouilleur allié n'est pas listé comme unité : il figure dans « Appuis demandables » (sur demande, un tour après l'accord, 4 tours).
- **Détail :** nom, identifiant, rôle (rôle V3), disponibilité et contrôle, 2 à 4 capacités (catalogue V3, sinon catalogue naval), position ou base, plateforme, valeurs de jeu du modèle (`unitSensors`, `unitArms`, stocks de l'allocation), contraintes réelles (6 s de départ et de récupération, 8 s pour une équipe, plafonds du profil, 255 milles pour la force spéciale, unité fixe, écoute sur ordre). Silhouette seulement si exacte (`SILW`, États-Unis), 104 × 36 au plus ; sinon pictogramme.
- **Groupes :** références aux lignes (aucune copie, membres uniques) ; groupe du catalogue naval si la composition recommandée est gardée, sinon « Groupe naval de la mission » ; en partie, groupes tactiques formés.
- **Préparation :** bloquant (validation de flotte, unité obligatoire `sc.req`, force spéciale sans navire de guerre compatible), réserve (avertissements du profil, coût d'escalade du groupe aéronaval, profils génériques et capacités absentes en France), information. Bouton « Commencer la mission » désactivé avec la cause ; « Composer la flotte » reste l'action de correction.
- **Lancement :** graine tirée à l'ouverture du briefing (`BF.seed`), gardée tant que la mission ne change pas ; changer de pays ne la change pas. Double clic : un seul monde (`BF.busy`, jeton de signature). Composition changée depuis l'affichage : départ refusé, avertissement, nouvel affichage. Erreur pendant `begin` : briefing conservé avec le motif, nouvelle tentative propre.
- **En partie :** menu « Briefing de la mission » ; raison de pause `brief` (`pzHold`, `pzFree`) ; les autres raisons et la pause manuelle restent ; Échap ferme, focus rendu ; « Reprendre la mission » ne recrée rien. La fenêtre de crise ne s'empile pas (`cwTick` attend `#over` libre).
- **Pays (`world.js`, `world-data.json` extrait par `tools/world/build_world.py` de `data/world-v3/fogline-world.json`, raccordement `tools/world/engine-map.json`) :** France ou États-Unis pour les huit missions reliées à un profil V3 (`c1` port_cyberattack, `f2` seabed_watch, `asw` asw_deep_hunt, `l12` naval_escalation, `g3` tanker_seizure, `a4` commercial_corridor, `e6` national_evacuation, `m6` mine_strait) ; `hc` et le tutoriel restent américains, avec le motif. Choix gardé dans `seuil.nat`. Pour chaque instance, `natPick` choisit parmi les candidats V3 du rôle la classe qui couvre les capacités exigées (embarquement d'hélicoptère, visite, lutte sous-marine ou défense aérienne selon les crises du scénario) ; un aéronef embarqué doit être compatible avec son porteur (`host_compatibility`). Exemples : LCS SUW porteur d'hélicoptère → FREMM (le Floréal n'en porte pas au catalogue) ; MH-60R → NH90 NFH ; P-8A → Atlantique 2 ; SEAL → commandos marine ; câblier → câblier opérateur (archétype civil). Sans classe nationale (MQ-4C, MQ-9A, E-2D, batterie, Avenger, Mercy, cellules), profil générique nommé comme tel. Les indicatifs suivent le pays (`ucode`, identifiants de flotte), `S.nat` et `S.natInfo` sont sauvegardés ; le panneau d'unité affiche la classe française sans silhouette empruntée.
- **Mentions :** toutes les mentions « exercice fictif », « scénario fictif » et « événements fictifs » sont retirées des textes et des scénarios, en français et en anglais (demande de Naully du 4 décembre 2026, garde-fou 1) ; plus de grande illustration dans le briefing (elle reste sur la carte de mission).

**Pas fait (à dire tel quel)**

- **Valeurs de jeu identiques quel que soit le pays :** la FREMM garde la défense, les torpilles et les capteurs de l'instance du scénario. Le briefing le dit et liste les capacités absentes au catalogue ; le moteur ne les retire pas.
- **Monde dynamique :** diplomatie à quatre états, chaîne de renforts (`under_review` → `arrived`), zones contestées, aéronefs non identifiés, directeur V3 : non branchés. Le jeu garde sa diplomatie et son directeur (version 61). Les appuis V3 ne sont pas affichés, pour ne pas promettre ce qui n'est pas jouable.
- **Sessions et éditeur V4 :** non faits. Le pack V4 (migration `migration_v3_v4.sql`, autorité de session, atelier de scénario, 42 contrôles) n'était pas dans les fichiers reçus : seul le prompt l'était (`docs/v63/PROMPT_SESSIONS_EDITEUR_V4.txt`). Aucune coopération entre ordinateurs, aucun éditeur.
- **Textes de scénario :** le briefing d'`asw` parle encore de « destroyer » en France.

**Tests :** `uiv63.js` (150 contrôles, servi en HTTP) : huit missions × deux pays, identifiants du briefing égaux aux instances créées, un seul monde au double clic, graine et pays repris, aucun aéronef en vol au départ ; aller-retour de pays sans cumul ; classes françaises et capacités ; silhouettes ; `hc` ; commandos sur navire de guerre ; sélection sans effet sur le monde ; pause propre ; focus contenu ; Échap ; perte puis sauvegarde et reprise ; erreur récupérable ; mise en page QHD, 1440, 390, DPR 2, anglais ; mentions interdites ; textes manquants. `shot63.js` : captures. Pack V3 : `node --test fogline-world.test.mjs` réussi (copie hors dépôt). Adaptés : `uiv47.js` (départ bloqué au briefing avec sa cause ; `startF` rouvre le briefing après avoir changé la flotte), `uiv49.js` (briefing sans image).

**Non vérifié :** aucun vrai joueur ; lisibilité réelle sur un écran QHD ; lecteur d'écran ; noms et capacités du catalogue V3 relus par une personne compétente.

### 5.64 Préparation de l'alpha 0.1.0 (11 décembre 2026)

Demande de Naully du 11 décembre 2026 : « préparer et mettre en place la version alpha », instruction maître V5, et « fais des playtests ». Branche `alpha-0.1.0`, partie de `main` (version 63). Dossier complet : `docs/alpha/` (dossier, backlog, matrice QA, protocole de playtest, notes de version). **A1 n'est pas validée** : voir `docs/alpha/DOSSIER-ALPHA.md`, section 5.

- **Pays sur les trois missions de l'alpha :** `tools/world/engine-map.json` relie `c4` à `baltic_cables_cut_v1` et `hc` à `convoy_humanitarian` ; la France y est proposée. Les valeurs de jeu restent celles du scénario (décision 212 toujours ouverte, rouverte par la demande alpha).
- **Version affichée :** `proto/BUILD.json` (`v`, `date`, `stage`), inséré par `build.py` au marqueur `__FBUILD__` (constante `FBUILD`), affiché à l'accueil et dans le menu (`.fl-build`). Changer la version : modifier `BUILD.json`, puis `python3 build.py`.
- **Libellé « Illustration d'ambiance » retiré** de la fenêtre de crise (instruction V5) ; l'image y est décorative (texte alternatif vide), comme avant.
- **Coque desktop (`desktop/`) :** Electron 45.7.0. `npm install`, puis `npm run dist:win` (copie `index.html` et les ressources servies dans `desktop/app/` par `stage.js`, puis construit `dist/FOGLINE-<version>-win-x64.zip`). Protocole `app://fogline/` servi depuis le paquet ; toute requête externe refusée ; permissions refusées ; une instance ; F11 plein écran ; sauvegarde dans `%APPDATA%\FOGLINE`. Installateur NSIS non construit (Wine absent). `xvfb-run -a node smoke.js` : essai de fumée sous Linux. **Jamais lancée sous Windows.**
- **Outils de QA :** `tools/alpha/matrix.js [graines] [missions]` joue mission × pays × graine × stratégie (référence, prudence, offensive, conseil, inaction) par le même lancement que le briefing (`natPlan`, flotte, pays) ; `tools/alpha/summarize.py` résume (FR contre US, convoi à 50 %, ASM à 90 %, rythme des crises) ; `tools/alpha/saveload.js` fait 10 cycles sauvegarde/chargement et compare à la partie jouée d'un trait.
- **Constats :** le pays ne change pas les valeurs de jeu (empreinte identique) ; à graine égale, le résultat change pourtant entre FR et US, alors que seuls les identifiants diffèrent (effet de bord à localiser) ; 107 parties sur 150 hors de 4 à 6 crises, ouvertures à moins de 120 s dans toutes ; convoi : aucune incohérence du seuil de 50 % ; ASM : contact ciblable dans 47 parties sur 50.
- **Départ varié des sous-marins adverses (12 décembre 2026, demande de Naully) :** le vrai sous-marin d'une crise `sub` naît à une position tirée de la graine (`subStart`, générateur propre `subRng` alimenté par `S.seed` et le compteur `S.subSN` ; même graine, mêmes positions, sans consommer `R()`). Anneau de 90 à 240 autour d'un site ou d'un câble (au lieu de toujours au nord), 40 à 140 autour du poste d'attente sur la route du convoi, ou 110 à 300 devant le convoi en route avec un écart latéral de ± 110. Case acceptée : point tiré en mer, case navigable à moins de 6, fond d'au moins 60 m (`SUBST.dOk`, repli 45 m) et 14 unités au moins de toute unité, tout navire, du convoi et des autres contacts sous-marins ; sinon la meilleure des 60 tentatives. En attente du convoi, il guette à son poste de départ au lieu de rejoindre le centre de la zone ; l'indice du joueur (`c.hint`) ne change pas. Paramètres, nom, faux contacts (biologique, épave) inchangés. Test : `proto/uisubstart.js` (même graine identique, dispersion par mission, eau, profondeur, séparation). `uiv55.js` reste instable comme avant (graine tirée à l'heure ; échecs aussi sur la version précédente).
- **Survol inconnu : guet aérien et interception (12 décembre 2026, demande de Naully, étape 2) :** toute mission dont le script ou le tirage contient une crise `incursion` reçoit l'E-2D (`awacs`) et au moins un chasseur contrôlable (`fighter`), deux s'il y a au moins deux survols au script (`gen_db.py` : `ia`, `ib`, `ic`, `i4`, `i7`, `i9`, `i14`, `e4`, `f3` gagnent l'E-2D ; `i14`, `e4`, `f3` un chasseur ; `i5`, `i9` un second ; 13 missions concernées, aucune des trois missions de l'alpha). Procédure (`IC`, `icOf`, `icStep`, `icPre`, `icCallAct`, `icIdAct`, `icHtml`, état `c.ic`) : **suivi** (un capteur aérien, `icAirR` : E-2D, chasseur, batterie, navire de surface au radar actif, tient la piste 6 s cumulées ; la carte et le dossier ne montrent que `c.ic.est`, dernière position tenue, grisée avec son âge quand plus personne ne la voit ; statut inconnu, gris, et non plus suspect) ; **appel radio** (« Appel radio à l'équipage », piste tenue requise, réponse en 10 s : preuve `radio`, source RADIO, fiabilité 0,6, tirée comme les autres preuves ; message « réponse : erreur de navigation » ou « aucune réponse, un silence ne prouve pas une intention hostile ») ; **identification à vue** (« Envoyer FA18-x identifier à vue » : le chasseur suit la position connue ; tout chasseur qui reste 4 s à moins de 14 unités de la piste l'identifie, preuve `visual`, intention non établie) ; **interception** : « Intercepter et escorter » (ancien « Identifier et escorter ») et « Démonstration de force » refusées tant qu'une étape manque, avec le motif de la première étape manquante ; « Suivre au radar et vérifier » reste possible à tout moment. Aucune étape ne change la vérité ni ne classe la piste. Échéance d'un survol portée à 120 s au moins, même en mode difficile (30 s ne permettent pas la procédure). Plusieurs chasseurs : le chasseur engagé sur une piste (`task.c`) est celui qui est rappelé à la résolution. Conseil et script de référence jouent la procédure ; l'E-2D du script se place sur la zone du survol en l'absence de salve, d'essaim ou de raid. Bilan : ligne « Survols inconnus » (pistes établies, appels, identifications, interceptions). Valeurs de jeu (6 s, 10 s, 14 unités, 4 s, 120 s, 0,6), aucune donnée réelle. Test : `proto/uiinc.js` (28 contrôles). Mesure `scr.js`, 13 missions × 4 parties, avant → après : référence 740 et 77 % → 733 et 75 %, omniscient 816 et 90 % → 833 et 92 %, tâche « survol » manquée par la référence 13 fois → 7 fois sur 52 parties (échantillon faible). `stress.js 2 monkey labo` identique, 53 900 clics sans blocage. Non fait : FIR et espace souverain distincts, survol dans la mission Baltique `c4`, E-2D ciblable.

## 6. Structure du code

`src.html` est volontairement compact : certaines lignes sont très longues. Cherche par nom de fonction ou par chaîne exacte. Ne reformate pas tout le fichier, sauf si Naully demande une migration.

| Zone | Éléments |
|---|---|
| Textes | `I18N.fr`, `I18N.en`, `t(clé, {a,b})`, `L10(objet)` |
| Carte | `seaAt`, `nearSea`, `route`, `navLos`, `lane`, `qb` (grille fine, 5.44 ; `isLand` ne lit plus que l'ancien masque) |
| Données | `DBD`, `SC`, `ASM`, `SECT`, `SPOTS`, `UT`, `CR`, `EFF`, `SRC`, `DECK` |
| Partie | `newGame`, `revealPhase`, `drawAssumptions`, `applyAsm`, `newTurn`, `step`, `stepOps` |
| Preuves | `addEv`, `posterior`, `shared`, `classify`, `evText` |
| Prise en main | `escAct`, `runAfterP`, `autoCls`, `leading`, `autoPause`, `resumeAfterOrder`, `advise`, `applyAdvice`, `COACH`, `coachEnter` |
| Diplomatie | `mkDip`, `dipAdj`, `dipReact`, `dipTick`, `dipTurn`, `dipActions`, `dipBest`, `dipPanel`, `dipEnd`, tables `DIP`, `DIP_AFF`, `DIP_EV`, `DIP_REQ` |
| Crises | `startCrisis`, `crisisActions`, `shipActions`, `doAct`, `respond`, `resolveChoice`, `failCrisis`, `closeCrisis`, `applyEff` |
| Directeur | `launch`, `warn`, `director`, `friction` |
| Combat | `stepCombat`, `stepSwarm`, `raiderAI`, `fireAt`, `hitUnit`, `hitShip`, `pkPen` |
| Doctrine et missions | `docWhy`, `setDoc`, `evN`, `setReact`, `reactStep`, `reactOk`, `placeExcl`, `liftExcl`, `exclStep`, `docHtml`, `reactHtml`, `docEnd` |
| Objectifs et fiches | `opordHtml`, `objCond`, `objCount`, `objNA`, `isGuard`, `WIN_SHARE`, `screenDeck`, `obSheet`, `unitSheet`, `setThr`, `trackHtml`, `hiGeo`, `drawScale` |
| Groupes et commandes | `grpForm`, `grpBreak`, `grpLeave`, `grpStep`, `uSpd`, `grpHtml`, `contHtml`, `ponHit`, `ctxShow`, `ctxDo`, `hotkey`, `briefDoc`, `briefTips`, `expEnd` |
| Fin | `score`, `chain`, `recordRun`, `compareHtml`, `showEnd` |
| Décision ou chance | `DQT`, `DQ_GAP`, `dqOut`, `dqSnap`, `dqMark`, `dqNone`, `dqEval`, `dqAll`, `dqHtml` |
| Interface | `screenHome`, `screenHow`, `renderDock`, `coachTick`, `renderLay`, `actsHtml`, `coaMeta`, `screenMode`, `screenBrief`, `screenDeck`, `showFrago`, `renderLeft`, `renderRight`, `renderHud`, `draw` |
| Affichage par exception | `dOpen`, `DOPEN`, `hudDelta`, `HUDP`, `advOn`, `unitAdv`, `thrHtml` |
| Charte et symboles V2 | tokens `:root`, `V2C`, `v2St`, `v2Path`, `drawV2`, `v2URL`, `v2Ships`, `SYM.ships`, `V2D`, `v2Glyph`, `V2K`, `V2S` |
| Version 60 | `NET`, `NETC`, `radK`, `netNode`, `netBuild`, `netUpdate`, `netC`, `netGrp`, `netF`, `covR`, `shipR`, `awOf`, `samU`, `awSees`, `netHtml`, `netDraw`, `UT.awacs`, `S.icR`, `S.icRok`, `S.swR`, `m.icR` ; modèle `e2d` dans `fogline-engine.js` |
| Version 59 | `FE` (`FE.on`, `FE.off`, `FE.emit`, `FE.core`, `FE.view`, `FE.ranges`, `FE.tracks`, `FE.commands`, `FE.order`, `FE.crisis`, `FE.act`, `FE.tick`, `FE.draw`, `FE.state`, `FE.errors`, `FE.stats`, `FE.mute`), `fxEv` ; module `fogline-engine.js` |
| Version 58 | `AUD.w`, `audOid`, `audWExt`, `audWLoad`, `audWProf`, `audWPersp`, `audWPick`, `audWPre`, `audWeapon`, `audWStart`, `audWStop`, `audWStopAll`, `audWTick`, `audWExample`, `audCredits`, `AUDLIB.arm`, `AUDLIB.wp`, `AUDLIB.wmap`, `AUDLIB.cr` ; `tools/audio/armes-unites.json` ; `assets/audio/web/armes/` |
| Version 63 | `BF`, `bfPre`, `bfLiveRows`, `bfGroups`, `bfReady`, `bfSig`, `bfRender`, `bfCountry`, `bfRow`, `bfDetail`, `bfLeft`, `bfSettings`, `bfLive`, `bfClose`, `bfLaunch`, `bfAct`, `screenBrief` (nouveau), `screenBriefV1` ; `FW`, `NAT`, `natSet`, `natOpts`, `natFor`, `natNeeds`, `natPick`, `natCode`, `natName`, `natPlan`, `natAttach`, `natOf`, `ucode`, `S.nat`, `S.natInfo`, `CFG.nat`, `CFG.natPlan` ; modules `briefing.js`, `briefing.css`, `world.js`, `world-data.json` |
| Version 62 | `CN`, `cnShown`, `cnHeld`, `cnReset`, `LUC`, `lic`, `SILC`, `silClean`, `cnSil`, `cnDom`, `cnClass`, `cnHead`, `cnLink`, `cnGauges`, `CNP`, `cnPost`, `CNS`, `CNI`, `cnSlot`, `cnSlots`, `cnHold`, `cnMods`, `cnSys`, `cnCap`, `cnOrd`, `cnBody`, `cnFoot`, `cnClick`, `cnSlotGo`, `cnKeyTabs`, `cnCredits` ; modules `console.js`, `console.css` ; `assets/icons-ui/` |
| Version 61 | `DIRD`, `DIR`, `dirOn`, `dirInit`, `dirR`, `dirProf`, `dirFam`, `dirSeen`, `dirWhy`, `dirTurn`, `epState`, `dirEnd`, `S.dir` ; `DT.tg`, `HMAP`, `ASMPAL`, `asmPct`, `asmTgt`, `asmKey`, `asmStep`, `dtSnap`, `asmList`, `asmCol`, `asmToggle`, `asmSensors`, `asmDraw`, `asmRender`, `c.tgt`, `c.tgtN`, `S.asmTg` ; `SILW`, `silBase`, `umSil` ; raison de pause `cw` ; modules `director.js`, `asm.js` ; `#asmp` |
| Version 57 | `S3D`, `s3dMkCam`, `s3dCamSet`, `s3dW`, `s3dCur`, `s3dLayers`, `s3dSurf`, `s3dBeam`, `s3dDef`, `s3dHost`, `s3dX`, `s3dCross`, `s3dFx`, `s3dTag`, `s3dLand`, `s3dMini`, `s3dCtl`, `s3dHide`, `s3dLost`, `s3dState`, `V3D.out` ; module `semi3d.js` |
| Version 59 | `PZ`, `pzHold`, `pzFree`, `pzHeld`, `pzClear`, `DISP`, `dispSet`, `VIS`, `QUAL`, `qualPR`, `qualPR3`, `qualSet`, `FONTS`, `UM`, `deskOn`, `umCtl`, `umOwns`, `umOpen`, `umUnit`, `umHarv`, `umCmds`, `umEng`, `umFromCtx`, `umOpenMenu`, `umClose`, `umPush`, `umBack`, `umDispatch`, `umExec`, `umPoint`, `umTarget`, `umMapClick`, `umKey`, `umRender`, `umPlace`, `umCard`, `umBody`, `deskHud`, `jrRender`, `jrToggle`, `deskReset`, `unitDosHtml` (extrait de `renderRight`) ; modules `desk.js`, `desk.css` ; `#um`, `#jpan`, `#band`, `#hClock`, `#hState`, `#hJour`, `#hObj` |
| Version 56 | `STEP`, `loop.acc`, `loop.nl`, `lerpList`, `lerpSnap`, `lerpOn`, `lerpOff`, `RNG`, `uRanges`, `rngOf`, `thrR`, `fxEv`, `engLines`, `engAdd`, `ENGL` ; vue : `V3D`, `v3dCan`, `v3dPref`, `v3dElig`, `v3dAlive`, `v3dNear`, `v3dTick`, `v3dCam`, `v3dFrame`, `v3dOn`, `v3dOff`, `v3dEnter`, `v3dExit`, `v3dToggle`, `v3dDrag`, `v3dKey`, `v3dCenter`, `v3dClick`, `v3dHit`, `v3dNo`, `v3dEngage`, `v3dFx`, `v3FxUpd`, `v3Parts`, `v3Geo`, `v3Obj`, `v3dModel`, `v3Relief`, `v3Cloud`, `v3Air`, `v3dProj`, `v3dState` ; son : `AUD`, `AUDLIB`, `audInit`, `audLoad`, `audPlay`, `audSfx`, `audFx`, `audSel`, `audResolve`, `audProfile`, `audOrder`, `audCmd`, `audActPre`, `audActPost`, `audReject`, `audGB`, `audGE`, `audEnq`, `audNext`, `audReport`, `audSub`, `audTick`, `audHidden`, `audSet`, `audMenu`, `audExample`, `audState`, `audLog`, `sndOut` ; `domOrder0` ; `tools/audio/optimise.py` ; `assets/audio/` |
| Version 55 | `hid`, `c.found`, `c.hint`, `hintName`, `subPub`, `subFound`, `sonR`, `followSet`, `standOff`, `ASW.fol`, `ASW.folIn`, `ASW.folOut`, `sb.wr`, `CFG.subzone`, `window.__subZone` ; catalogue (`screenCat`) sans accès |
| Version 54 | `seekUnits`, `seekSet`, `seekStep`, `u.seek`, `c.seekK`, `subWait`, `subSpawn`, `S.subReal`, `ASW.vQ`, `ASW.vF`, `ASW.vT`, `ASW.seekB`, `dtFuse` (recherche négative), `dtInit`, `dtSpd`, `fzItems` (écho daté), actions `seekall` et `seek:<unité>` |
| Version 53 | `FREE_N`, `anaCap` et `anaFull` neutralisés, `coord`, `comm`, `score` (axe O retiré), `newTurn` (contrôle de phase), `opordHtml`, `useEnd` ; `spendSortie`, `useTeam`, `newTurn`, `coordWait`, `commWait` exposés aux tests |
| Version 52 | `TUNE`, `DT`, `dtG`, `dtInit`, `dtSpd`, `dtPredict`, `dtFuse`, `dtBands`, `dtLook`, `dtFlash`, `dtSee`, `dtShift`, `dtCover`, `dtSum`, `dtMiss`, `dtFocus` (aide de test), `dtDeliver`, `dtAff`, `dtAge`, `dtQ`, `dtReview`, `dtWhy`, `dtApp`, `dtFuel`, `dtDraw`, `dtHtml`, `clsAuto`, `aswUStep`, `unitCmds`, `ctxShow`, `ctxKey`, `ctxDo`, `projList`, `projHtml`, `LAY.proj`, `c.dt`, `c.cov`, `c.trkSt`, `u.pingAuto`, `u.follow`, `S.autoAna` ; `LONG`, `_vk` dans `gen_db.py` ; `tools/bases/merge_asw.py` ; `docs/v52/` |
| Version 51 | `ordN`, `anaCap`, `anaFull`, `coordWait`, `commWait`, `cgcSlow`, `SLOW`, `NOISE1`, `SOF_R`, `sofWar`, `sofInit`, `sofHost`, `sofWhy`, `sofOut`, `sofStep`, `sofHtml`, `CW`, `CWART`, `CWSEV`, `cwSev`, `cwBase`, `cwOn`, `cwList`, `cwTick`, `cwRender`, `cwClose`, `#cw` ; `tools/crises/optimise.py` ; `assets/crises/` |
| Version 50 | `S.hc`, `hcInit`, `hcStep`, `hcRoute`, `hcDivert`, `hcCmd`, `hcHit`, `hcDamage`, `hcLose`, `hcCheck`, `hcAfter`, `hcItems`, `hcDraw`, `hcHtml`, `hcEnd`, `dmgA`, `ENVL`, `ENV`, `envInit`, `envMeas`, `eR`, `bathGet`, `seaDepth`, `layAt`, `laySide`, `layF`, `uz`, `subm`, `zWhy`, `zCmd`, `depStep`, `depHtml`, `subInit`, `subAI`, `subReact`, `subHear`, `trkStep`, `trkInfo`, `bA`, `bStock`, `buoyWhy`, `buoyStep`, `depotFill`, `bDos`, `aswEnd`, `inrOf`, `o.ess`, crises `hcloss` et `hcport` ; `data/bases/`, `tools/bases/validate.js` |
| Version 49 | `MART`, `MART_W`, `MART_H`, `artBase`, `artURL`, `artHtml`, `GLOBE_SPIN`, `Globe.sats`, `Globe.ang`, classes `.art`, `.art-c`, `.art-b`, `.art-i`, `.art-x` ; `tools/missions/optimise.py` ; `assets/missions/` |
| Version 48 | `PRSM`, `presNear`, `presRule`, `presStep`, `presWhy`, `presAct`, `presHtml`, `srcHtml`, `BRG`, `brgH`, `brgUnits`, `brgLines`, `brgFix`, `brgStep`, `brgDeg`, `brgHtml`, `scVaries`, `varScript`, `S.presLog`, `S.presAct`, `S.presBad`, `S.brgFix`, `S.brgFake`, `S.varOut`, `s.pres`, `s.emitLoc`, `s.stillT`, `s.t0`, `CFG.novar`, `sc.grp` |
| Version 46 | `cabUse`, `cabL`, `qb` (ligne brisée), `tools/cables.js`, `th/cables.json` |
| Version 44 | `NAVC`, `navRings`, `navRaster`, `navBuild`, `navGet`, `NB`, `navSnap`, `navLos`, `navCoarse`, `navAst`, `navA`, `navSmooth`, `navChk`, `navStep`, `navTo`, `FZUS`, `FZUL`, `FZSL`, `fzSilBase`, `fzSilPx`, `curOf`, `setCur` |
| Version 43 | `ZSLOW`, `zTime`, `zsPays`, `loop.dt`, `loop.zs`, `S.zsOut`, `fmtF`, `#sp05` |
| Version 42 | `MISSIONS`, `PLAYABLE`, `screenMissions`, `.hs-modes`, `.hs-off`, `.ms-card` |
| Version 41 | `FZA`, `FZT`, `FZSIL`, `FZSILU`, `FZLV`, `FZU`, `FZM`, `fzType`, `fzKnownType`, `fzAffOf`, `fzProfile`, `fzFrame`, `fzMark`, `tacticalSymbol`, `fzMapSymbol`, `fzLevel`, `fzFactor`, `fzCapAngle`, `fzOn`, `fzUnit`, `fzShip`, `fzShipAff`, `fzSub`, `fzConvoy`, `fzShipShown`, `fzItems`, `fzSync`, `fzPick`, `fzClick`, `fzIcon`, `fzLegend`, `fzImg`, `SYM.fz`, `legWas`, `#fzl`, `#fzLvl`, `.fxtag` |
| Version 40 | `ASW`, `ASWP`, `buoyEdit`, `seaPt`, `buoyPts`, `buoyDrop`, `buoyOrder`, `buoyHtml`, `aswHtml`, `torpEst`, `torpPk`, `torpL`, `torpLaunch`, `stepTorp`, `S.torps`, `c.alertU`, `c.torpOn`, `c.torpU`, `S.buoyN`, `S.buoyA`, `S.torpN`, `S.torpHit`, `S.torpMiss`, `S.torpBad` |
| Version 47 | `NAVAL_ALLOC` (`resolveMissionAllocation`, `evaluateUnitAvailability`, `evaluateTaskGroupCompatibility`, `validateFleetSelection`, `allocateMissionResources`, `recommendFleet`, `checkEngage`), `NVA`, `isK`, `capU`, `nearestCap`, `airRec`, `teamById`, `nvLaunch`, `heloLand`, `nvStep`, `teamDeploy`, `teamRecover`, `teamObserve`, `recallAll`, `nvResupply`, `screenPrep`, `screenCat`, `nvFiche`, `nvExport`, `nvGroups`, `saveGame`, `loadGame`, `nvSer`, `nvDes`, `S.alloc`, `S.fleetSel` |
| Version 39 | `cmdOn`, `cmdLat`, `cmdVis`, `cmdAuth`, `cmdOrd`, `cmdStep`, `cmdSpend`, `cmdSnap`, `cmdHtml`, `cmdEnd`, `phOf`, `S.hr`, `S.hrMin`, `S.c2cuts`, `S.c2was`, `S.c2back`, `S.tTurn`, `S.cmdW`, `S.cmdSeries` |
| Interface V4 | `FLOGO`, `actRisk`, `actHigh`, `RISK_HI`, `CONF`, `confOn`, `cfHtml`, `trkLeg`, couche de styles « FOGLINE UI V4 » |
| Version 38 | `INR`, `SEP`, `steer`, `sepStep`, `coast`, `offCoast`, `route0`, `dmgF`, `civT`, `ownNz`, `subDeep`, `withdraw`, `S.real`, `S.wd`, `S.emb`, `exp.real` |
| Version 37 | `turnGo`, `turnStop`, `S.tmode`, `exp.tm`, `RELIEF`, `RLF`, `RL`, `RZ`, `hasGL`, `reliefData`, `altAt`, `reliefMesh`, `reliefBuild`, `reliefSync`, `setRelief`, `R3D`, `r3Open`, `r3Close` |
| Version 36 | `TRKC`, `TRKFX`, `trkNo`, `trkFx`, `drawTrk`, `trkSVG`, `trkDef`, `trkName`, `trkRows`, `trkHtml`, `ownTrkHtml` |
| Version 35 | `VIEW`, `setView`, `viewFree`, `tacPt`, `renderMacro`, `DOMO`, `domUnits`, `domTargets`, `domOrder`, `domHtml`, `JAM_R`, `CYB`, `ewHost`, `cyberStrike`, `jamShip`, `ewHtml` |
| Version 34 | `fixHtml`, `siteOf`, `eyeAct`, `SEAV`, `FD`, `FTAB`, `OBT`, `empHtml`, `embHtml`, `heloLaunch`, `heloStep`, `heloOf`, `heloFree`, `heloShip`, `heloFly`, `idR`, `stgOf`, `stgHtml`, `FORMS`, `grpPost`, `postOf` |
| Écrans v33 | `hms`, `dosHead`, `DTAB`, `evBlocks`, `relN`, `histHtml`, `renderNav`, `MV`, `renderMleg`, `applyA11y`, `PRES`, `CVD` |
| Tests | `window.__S`, à garder à la fin du script |

**Principe clé :** `crisisActions`, `shipActions` et `dipActions` sont la seule source des actions possibles. L'interface et les scripts lisent la même liste. Ne crée jamais un bouton ou une règle de test qui contourne cette liste.

## 7. Modifier le contenu

### Ajouter un scénario

Dans `gen_db.py`, ajoute un appel `S.append(sc(...))` avant la boucle `for x in S:`.

1. Donne un identifiant unique, le secteur (`shet`, `north`, `gap`, `nsea` ou `all`), le mode et la difficulté de 1 à 3.
2. Écris le titre, la description et le briefing en français et en anglais. Le briefing doit paraître crédible et rester partiellement faux en hypothèses contestées.
3. Propose une liste de forces recommandées dans le budget. `gen_db.py` affiche le coût pour le vérifier.
4. Donne 4 ou 5 hypothèses, liées au thème.
5. Définis 3 phases et leurs objectifs : `patrol`, `close`, `escort`, `hold`.
6. Ajoute un `script` de crises `[tour, type, argument]`, et un `pool` pour le directeur.
7. Prévois pour chaque objectif `close` une crise de ce type dans le script.
8. Vérifie que le joueur omniscient peut réussir (section 8).

### Ajouter une hypothèse

Ajoute `H(id, famille, plan fr, plan en, changement fr, changement en)` dans `gen_db.py`, puis un `case` dans `applyAsm`. Le `case` renvoie `false` si l'effet est impossible avec le deck, par exemple sans unité navale. Mesure ensuite son effet avec `stress.js pair`.

### Ajouter un type de crise

1. Déclare-le dans `CR`, avec hypothèses, probabilités, délai et alerte.
2. Crée-le dans `startCrisis` : `title`, `desc`, `zone`, données propres.
3. Ajoute ses actions dans `crisisActions`.
4. Ajoute ses effets dans `EFF` et sa résolution dans `resolveChoice`.
5. Si elle évolue dans le temps, ajoute sa logique dans `stepOps` ou `stepCombat`.
6. Ajoute ses textes : `c.x`, `c.x.d`, `w.x`, `hn.*`, `hy.*`, `ob.*`.
7. Ajoute son dessin dans `draw`, sa prise en charge dans `bots.js` et un test isolé dans `stress.js`.

### Ajouter une unité

Déclare-la dans `UT`, puis dans `DECK` et dans chaque entrée de `SPOTS`. Ajoute `u.x`, `s.x` et `d.x` dans les deux langues. Mets à jour son prix dans le dictionnaire de contrôle de `gen_db.py`, et vérifie toutes les listes recommandées.

### Textes

- Tout texte visible passe par `I18N`, en français et en anglais, dans le même commit de travail.
- Français : guillemets « », espace avant `:`, `;`, `?`, `!`, `%`. Apostrophe typographique dans les textes affichés.
- Évite le jargon, les slogans et les tirets longs. Une action se nomme par un verbe. Une erreur explique pourquoi l'action est impossible.
- `__S.missing()` doit rester vide.

## 8. Tests obligatoires

Après chaque modification du moteur :

```bash
cd proto
python3 build.py
TAG=essai node stress.js 2 monkey labo   # rapide
```

Avant toute publication :

```bash
TAG=essai node stress.js 4 inv exploit pair labo   # plus de 5 minutes
node ui5.js                                        # parcours avec vrais clics et mobile
node uih.js; node uis.js; node uiw.js; node uid.js; node uiq.js   # accueil, forces spéciales, théâtres, diplomatie, nouvelles crises
node uip.js                                            # parcours de patrouille, 1440 et 390 px
node uicmo.js; node uicmo_end.js                      # doctrine, réaction, zone d'exclusion, bilan, 1440 et 390 px
node uigrp.js; node grpcmp.js 2                        # groupe tactique, clic droit, raccourcis, contacts, pertes ; référence contre groupe
node uiob.js                                           # ordre de bataille, ordre d'opération, fiche, allure, zoom, côtes
node uimenu.js; node uiqx.js                           # menu de partie ; exercice rapide, allocation, esquive, avance rapide
node pace2.js t.html 2 simple                          # rythme : crises par partie, première crise, temps sans crise
node ../cmo_all.js                                     # référence, réactions, zone et gâchette sur 74 scénarios
node uit.js fr 390; node uit.js en 1440                # tutoriel
node mkt.js 1                                          # clics au hasard par scénario, avec durées, environ 6 min
node uim.js; node uim.js 844 390; node uim2.js          # écrans au format téléphone, compte à rebours et losanges
TIMER=hard node stress.js 2 exploit                    # équilibre en mode difficile
node scr.js f1,f2 4                                    # référence, omniscient, aucun ordre par scénario ; OFF=1000 pour d'autres tirages
node uih.js                                        # écran d'accueil, entrée en jeu, retour, 390 et 1920 px
node uit.js fr 1440 && node uit.js en 390          # tutoriel complet avec de vrais clics
node uig.js                                        # escalade, pause automatique, conseil, mobile
node advbot.js 2                                   # rien, conseil seul et référence, guidé ou complet
node uid.js                                        # règles diplomatiques, demandes, mobile
node dipm.js 1                                     # cohésion, retraits, demandes et canal par stratégie
node stress.js 2 dq; node uidq.js                  # bilan « Décision ou chance ? » : calibrage, stratégies, affichage
node uiv34.js                                      # version 34 : domaines, terrestres, hélicoptère, étapes, formations, temps
node uiv35.js; node ewcmp.js 4                     # version 35 : vues, ordres par domaine, brouillage, cyber ; référence avec brouillage ou cyber
node uiv36.js                                      # version 36 : pistes de missile, états, dossier, légende
node navlab.js 4                                   # mécaniques navales : tests ciblés et parties au hasard (environ 10 minutes)
node uiv48.js; node v48m.js t.html c1,f2,asw,l12,g3,a4,e6,m6 8; node v48p.js t.html all 2   # version 48 : présomption, relèvements, variantes ; mesure par mission ; justesse des présomptions
node uiinc.js                                      # alpha 0.1.0 : survol inconnu, procédure d'interception, E-2D et chasseurs (28 contrôles)
node uiv60.js                                      # version 60 : réseau de capteurs, E-2D, engagement à distance (28 contrôles)
node uife.js                                       # version 59 : Fogline-engine (module unique, événements, abonnés, ordres refusés avec motif, mêmes résultats)
node uiv58.js; node v58same.js                     # version 58 : effets d'armes enregistrés (profils, dédoublonnage, proche ou éloigné, rafale, pause, accéléré, repli de format)
node uiv61.js; node v61m.js 8; python3 ../tools/scenarios/build_director.py   # version 61 : directeur de scénario, carte thermique ASM, fenêtre de crise, silhouettes ; ancien tirage contre nouveau ; registre de raccordement
node uiv63.js; node shot63.js /tmp/s63          # version 63 : briefing QHD et pays France–États-Unis (150 contrôles, HTTP) ; captures
node ../tools/alpha/saveload.js; node ../tools/alpha/matrix.js 5 > /tmp/m.json && python3 ../tools/alpha/summarize.py /tmp/m.json   # alpha 0.1.0 : 10 cycles de sauvegarde ; matrice mission × pays × graine × stratégie
node uiv62.js                                      # version 62 : panneau de commandement V2, aucun libellé tronqué à 440 et 414 px (bandeau, jauges, postes, raccourcis, modules, systèmes, pause, silhouettes, crédits), servi en HTTP ; SHOT=1 pour les captures
node uiv57.js                                      # version 57 : mode semi-3D (caméra, ordres dans la vue, surfaces, faisceaux, croix, bouées, mini-carte, téléphone)
node uiv59.js                                      # version 59 : en-tête, bande basse, fiche compacte, panneau d'ordres et sa pause, disque de vision 2D et 3D, netteté, pointage à plusieurs densités (servi en HTTP ; PERF=1 temps par image, MONKEY=300 gestes au hasard)
node uiv56.js; node v56speed.js; node v56monkey.js   # version 56 : vue rapprochée 3D ; vitesse neutre (×¼, ×1, ×4, images irrégulières) ; gestes au hasard avec la vue
node uiaud.js; node ../tools/audio/test-resolver.mjs; python3 ../tools/audio/optimise.py --check   # version 56 : son sur le vrai jeu (HTTP local), résolveur du pack, 170 fichiers et empreintes
node uiv55.js                                      # version 55 : sans zone de départ, portée du sonar, suivi à distance, catalogue retiré
node uiv54.js                                      # version 54 : chasse sous-marine retravaillée
node uiv53.js                                      # version 53 : options hors du score, actions sans limite d'emploi
node uiv52.js                                      # version 52 : datum, observations, classement automatique, revue d'engagement, pings, suivi, projectiles, menu d'ordres
node uiv51.js                                      # version 51 : sans jetons, allure unique, force spéciale embarquée, fenêtre de crise, clic droit
node uiv50.js; node ../tools/bases/validate.js      # version 50 : convoi humanitaire, seuil de 50 %, bouées à l'unité, profondeur et couche ; contrôle des cinq catalogues
node uiv49.js                                      # version 49 : illustrations des missions, étiquettes retirées, globe et satellites
node naval-alloc.test.js; node uiv47.js            # version 47 : règles d'allocation (14 tests Node), catalogue, préparation, groupes, équipes, rappel, sauvegarde
node uiv46.js                                      # version 46 : câbles en mer, aux ports, seulement dans les missions qui les mettent en jeu
node uiv44.js                                      # version 44 : routes sur six théâtres, silhouettes au zoom, pointeurs, marqueurs écartés, téléphone
node uiv43.js                                      # version 43 : ralenti au zoom, vitesse ×½, temps indépendant de la fluidité
node uiv42.js                                      # version 42 : accueil à trois modes, huit missions
node uiv41.js                                      # version 41 : symboles et zoom, connaissance du joueur, sous-marin caché, légende, clavier
node uiv40.js                                      # version 40 : bouées réelles, passives ou actives, torpille, largage par clics
node uiv39.js; node cmdcmp.js 1                  # version 39 : commandement sous tension ; référence, sans coordination, omniscient
node uiv4.js                                       # interface V4 : bandeau, nom, polices, contraste, tabulation, cartes de décision, confirmation
node uiv38.js; node colm.js 3 2; node realcmp.js 1 # version 38 : collisions (terre affichée, version 44), inertie, règles réalistes, chasse sous-marine
node uiv37.js; node tourcmp.js                     # version 37 : tour par tour, semi-réel, relief three.js, vue 3D ; parties complètes par la boucle réelle
```

Ces commandes sont longues : lance-les en arrière-plan quand l'environnement le permet.

| Partie | Ce qu'elle contrôle | Critère |
|---|---|---|
| `inv` | Valeurs invalides, bornes, terres, crises bloquées, reproductibilité | Aucun défaut sérieux, aucune partie non finie, même résultat à tirage identique |
| `exploit` | Stratégies abusives et joueur omniscient | Omniscient > référence > aucun ordre. Spam, aucun ordre et deck vide très bas |
| `pair` | Tenues, contestées, horloge idéale sur un même tirage | Écart interprété avec prudence, et hypothèses dont l'effet a le bon signe |
| `labo` | Chaque mécanique isolée | Chaque système sert à quelque chose et reste jouable |
| `deck` | Valeur des cartes sur des decks au hasard | Aucune carte indispensable ni inutile partout |
| `monkey` | Clics au hasard dans les deux langues | Aucune erreur page, aucun texte manquant, bilan toujours atteint |
| `dq` | Bilan « Décision ou chance ? » sur cinq stratégies | Réussite annoncée proche de l'observée, tirages recopiés exacts, le hasard fait plus de choix fragiles que la référence |

**Résultats du 1er décembre 2026, version 60 (réseau de capteurs, E-2D) :** référence 756 et 82 %, omniscient 836 et 95 % ; voir « Mesures » en 5.60. Fusionnée dans `main` le 1er décembre 2026 ; `uiv60` et `uife` relancés sur l'assemblage fusionné.

**Résultats du 30 novembre 2026, version 59 (Fogline-engine) :** moteur identique à la version 58 sur 1 155 parties ; voir « Mesures » en 5.59. Branche `v58-audio-armes`, fusionnée dans `main` le 1er décembre 2026.

**Résultats du 30 novembre 2026, version 58 (effets d'armes enregistrés) :** moteur inchangé : `stress.js 2 exploit` sur les pages des versions 57 et 58 donne un fichier de résultats identique (1 155 parties, 12 stratégies ; référence 753 et 78 %, omniscient 827 et 95 %, tir sans vérifier 424 et 26 %, aucune erreur de page). `v58same.js` : `l9` et `a4`, tirage 21, jouées par la vraie boucle de la page en HTTP, son actif, sous cinq réglages audio (complet, effets, silence, volume Armes à 0 avec confort, mono sans voix) : score, issues, état final et journal identiques ; le service son reçoit 16 et 7 événements d'armes, mais n'en joue aucun, car la partie est jouée d'un trait et l'horloge audio n'avance pas (la lecture est contrôlée par `uiv58.js`). `uiv58.js` 41 contrôles ; `uiaud.js` 79 ; `uiv57.js` 49 ; `uiv56.js` 61 ; résolveur du pack 22 ; `optimise.py --check` : 190 fichiers, aucun défaut. `uiv57.js` a échoué une fois sur la chute des bouées pendant que le banc tournait en parallèle, aussi sur la page de la version 57, puis a réussi seul. Branche `v58-audio-armes`, fusionnée dans `main` le 1er décembre 2026.

**Résultats du 29 novembre 2026, version 57 (mode semi-3D, module `semi3d.js`) :** moteur identique à la version 56 partie par partie ; voir « Mesures » en 5.57. Branche `v57-semi3d`, fusionnée dans `main` le 1er décembre 2026 avec les versions 58 à 60.
**Résultats du 1er décembre 2026, version 61 (directeur de scénario, carte thermique ASM, silhouettes) :** référence 762 et 79 %, omniscient 827 et 94 %, tir sans vérifier 430 et 24 %, aucun ordre 265 et 3 % ; 616 parties finies et reproductibles ; voir « Mesures » en 5.61. Fusionnée dans `main` le 1er décembre 2026 à la demande de Naully.

**Résultats du 30 novembre 2026, version 59 (interface desktop haute résolution) :** moteur identique à la version 57 partie par partie ; `uiv59.js` 146 contrôles ; voir « Mesures » en 5.59. Branche `v59-desktop-hires`, non fusionnée dans `main`.

**Résultats du 29 novembre 2026, version 57 (mode semi-3D, module `semi3d.js`) :** moteur identique à la version 56 partie par partie ; voir « Mesures » en 5.57. Branche `v57-semi3d`, non fusionnée dans `main`.

**Résultats du 26 novembre 2026, version 56 (vue rapprochée 3D, rythme ×¼, pas fixe, système sonore) :** voir « Mesures » en 5.56. Branche `v56-vue-rapprochee`, fusionnée dans `main` le 26 novembre 2026 à la demande de Naully.

**Résultats du 26 novembre 2026, version 55 (sans zone de départ, portée du sonar, suivi à distance, catalogue retiré), niveau Complet, 2 parties par scénario, jeu réel :** référence 753 et 78 %, omniscient 827 et 95 %, tir sans vérifier 424 et 26 % avec 59 % de seuil 1, aucun ordre 257 et 1 %, aucune force 230 et 0 %. 616 parties finies et reproductibles. `asw`, 20 tirages : référence 17, omniscient 20, aucun ordre 0. Tests d'interface : `uiv55` (48), `uiv54`, `uiv53`, `uiv52`, `uiv51` et les 36 autres de la suite sans erreur ; `navlab.js 3` : 110 contrôles ciblés, 24 parties au hasard sans défaut ; 53 814 clics au hasard sans blocage ni texte manquant, sur la page de test, qui garde la zone de départ. Détail : section 5.55. Branche `v55-recherche`, fusionnée dans `main` le 26 novembre 2026 à la demande de Naully.

**Résultats du 26 novembre 2026, version 54 (chasse sous-marine retravaillée), niveau Complet, 2 parties par scénario :** référence 750 et 77 %, omniscient 828 et 95 %, tir sans vérifier 425 et 26 % avec 59 % de seuil 1, aucun ordre 257 et 1 %, aucune force 230 et 0 %. 616 parties finies et reproductibles (signalement attendu : la crise du vrai sous-marin reste ouverte plus de 8 tours sur `asw` et `ic`, jusqu'à l'arrivée du convoi). `asw` : référence 19 sur 20. Tests d'interface : `uiv54` (48), `uiv53`, `uiv52`, `uiv51`, `uiv50` et les 35 autres de la suite sans erreur ; `navlab.js 3` : 110 contrôles ciblés, 24 parties au hasard sans défaut ; 53 814 clics au hasard sans blocage ni texte manquant. Détail : section 5.54. Branche `v54-chasse`, non fusionnée dans `main`.

**Résultats du 25 novembre 2026, version 53 (options hors du score, actions sans limite), niveau Complet, 2 parties par scénario :** référence 754 et 78 %, omniscient 826 et 95 %, tir sans vérifier 422 et 25 % avec 59 % de seuil 1, aucun ordre 256 et 1 %, aucune force 229 et 0 %. 616 parties finies et reproductibles ; 53 814 clics au hasard sans blocage. La référence repasse au-dessus de la cible. Détail : section 5.53. Branche `v53-actions-libres`, non fusionnée dans `main`.

**Résultats du 24 novembre 2026, version 52 (valeurs réglées, missions allongées, datum), niveau Complet, 2 parties par scénario :** référence 724 et 70 %, omniscient 815 et 94 %, tir sans vérifier 420 et 25 % avec 59 % de seuil 1, aucun ordre 263 et 1 %, aucune force 184 et 0 %. 616 parties finies et reproductibles ; 53 900 clics au hasard sans blocage. Détail : section 5.52. Branche `v52-datum`, non fusionnée dans `main`.

**Résultats du 23 novembre 2026, version 48 (présomption, relèvements, scénarios variables), niveau Complet, 2 parties par scénario :** référence 731 et 72 %, omniscient 784 et 90 %, tir sans vérifier 476 et 32 %, aucun ordre 272 et 5 %, aucune force 194 et 0 %. 608 parties finies et reproductibles ; 53 114 clics au hasard sans blocage. Détail : section 5.48. Fusionnée dans `main` le 24 novembre 2026, à la demande de Naully ; le banc à 4 parties par scénario n'a pas été relancé avant, et `uiv38.js` échoue depuis la version 47.

**Résultats du 20 novembre 2026, version 46 (câbles) :** voir 5.46 ; référence 736 et 74 %, omniscient 785 et 90 % ; missions avec câbles plus dures pour la référence. Branche `v46-cables`, non fusionnée dans `main`.

**Résultats du 19 novembre 2026, version 44 (navigation fine, silhouettes, pointeurs) :** voir 5.44 ; omniscient 788 et 93 %, référence 750 et 79 %, aucune force 190 et 0 % ; plus aucun navire sur la terre affichée (2 111 et 9 604 relevés en version 43). Branche `v44-affichage`, non fusionnée dans `main`.

**Résultats du 19 novembre 2026, versions 40 (lutte anti-sous-marine) et 41 (symboles et zoom), niveau Complet, 2 parties par scénario :** omniscient 783 et 91 %, référence 749 et 78 %, sans aucun tir 743 et 75 %, torpille (`mkBot({ torp: true })`) 749 et 78 %, tir sans vérifier 490 et 36 % avec 45 % de seuil 1, saturation 298 et 5 %, aucun ordre 279 et 5 %, aucune force 196 et 0 %. Pratiquement identique à la version 39 : les scripts pressent les sous-marins et n'emploient ni bouées actives ni largage libre. `asw` : omniscient 708 et 50 % sur 2 parties, puis 842 et 100 % sur 6 (`scr.js asw 6`, référence 673 et 67 %) : effet d'échantillon. 608 parties finies et reproductibles (même signalement sur `i14`). Clics au hasard : 52 990, aucun blocage, aucun texte manquant, aucune erreur. Mécaniques isolées : voir 5.40. Tests d'interface : `uiv41`, `uiv40` et les 29 autres sans erreur (`uiv4.js` adapté au bandeau retiré). Le banc à 4 parties (`stress.js 4 inv exploit pair labo`) a été interrompu par un redémarrage de l'environnement et n'a pas été relancé : `pair` n'est pas mesuré. Non publiés sur le prototype officiel ; artifact d'essai privé https://claude.ai/artifact/SrXfmmHAiztXYnnhxsVqbN.

**Résultats du 14 novembre 2026, version 39 (commandement sous tension), niveau Complet, 2 parties par scénario :** omniscient 784 et 91 %, référence 751 et 78 %, tir sans vérifier 489 et 35 %, aucune force 196 et 0 %. 608 parties finies et reproductibles ; 53 200 clics au hasard sans blocage ; 27 tests d'interface sans erreur. Détail : section 5.34. Publiée sur le prototype le 14 novembre 2026 ; non fusionnée dans `main`.

**Résultats du 13 novembre 2026, version 38 (collisions, inertie, règles réalistes, chasse sous-marine), niveau Complet, 2 parties par scénario :** omniscient 785 et 90 %, référence 751 et 76 %, sans aucun tir 744 et 74 %, tir sans vérifier 489 et 35 % avec 44 % de seuil 1, saturation 298 et 4 %, aucune force 196 et 0 %. 608 parties finies et reproductibles ; 53 200 clics au hasard sans blocage ; 25 tests d'interface sans erreur. Détail : section 5.32. **Interface V4, même jour :** les 2 128 parties du volet `exploit` donnent le même score et la même issue qu'en version 38, partie par partie ; 608 parties finies et reproductibles ; 53 200 clics au hasard sans blocage ni texte manquant ; `uiv4.js` et les 25 autres tests d'interface sans erreur. Fusionnée dans `main` et publiée sur le prototype le 13 novembre 2026, à la demande de Naully.

**Résultats du 13 novembre 2026, version 37 (tour par tour, semi-réel, relief, vue 3D) :** identiques à la version 36, partie par partie, sur les 2 100 parties du volet `exploit` ; 600 parties finies et reproductibles ; 52 315 clics au hasard sans blocage ni texte manquant ; `uiv37` et les 23 autres tests d'interface sans erreur. Parties complètes au tour par tour et en semi-réel : section 5.31.

**Résultats du 12 novembre 2026, version 36 (pistes de missile) :** identiques à la version 35, partie par partie, sur les 2 100 parties du volet `exploit` ; 600 parties finies et reproductibles ; 52 315 clics au hasard sans blocage ni texte manquant ; `uiv36`, `uiv35`, `uiv34` et les 20 autres tests d'interface sans erreur. Publiée sur le prototype et fusionnée dans `main` le 12 novembre 2026, à la demande de Naully.

**Résultats du 12 novembre 2026, version 35 et version 34 après les corrections des parties jouées, niveau Complet, 2 parties par scénario :** omniscient 788 et 92 %, référence 741 et 82 %, sans aucun tir 740 et 81 %, tir sans vérifier 464 et 24 % avec 45 % de seuil 1, saturation 296 et 3 %, aucun ordre 275 et 3 %, aucune force 188 et 0 %. Les deux versions donnent les mêmes chiffres : les scripts n'emploient ni brouillage ni cyberattaque. Omniscient à 0 % sur `e3` et `n1` en 2 parties, puis 6 réussites sur 6 sur un autre tirage (`scr.js e3,n1,d3 6`) : effet d'échantillon. Invariants : 600 parties finies et reproductibles. Clics au hasard : 52 315, aucun blocage, aucun texte manquant, aucune erreur. Rythme (`pace2.js`) : 4,9 crises par partie, première crise à 71 s, 76 % du temps sans crise ouverte. Conseil seul (`advbot.js 1`) : 747 et 82 % au niveau Simple, 708 et 78 % au niveau Complet ; référence 767 et 80 %, puis 745 et 74 %. Détail de la version 35 : section 5.28.

**Résultats du 12 novembre 2026, version 34 avant ces corrections (dynamique navale, domaines, unités terrestres), niveau Complet, 2 parties par scénario :** omniscient 797 et 95 %, référence 734 et 82 %, sans aucun tir 728 et 79 %, tir sans vérifier 458 et 24 % avec 47 % de seuil 1, saturation 295 et 3 %, aucun ordre 274 et 3 %, aucune force 188 et 0 %. **La référence dépasse nettement la cible de 50 à 70 %** (74 % en version 33). Invariants : 600 parties finies et reproductibles. Clics au hasard : 52 134, aucun blocage, aucun texte manquant, aucune erreur. Détail, bancs isolés et tests d'interface : section 5.26.

**Résultats du 10 novembre 2026, version 33 (charte complète) puis branche `dq-bilan-decision-chance`, niveau Complet, 2 parties par scénario :** omniscient 795 et 94 %, référence 728 et 74 %, tir sans vérifier 434 et 20 %, aucun ordre 275 et 2 % (moyennes par partie, tutoriel exclu). Les 2 100 parties du volet `exploit` donnent le même score et la même issue en version 32, en version 33 et avec le bilan « Décision ou chance ? » : ni la charte ni ce bilan ne touchent au moteur. Invariants : 600 parties finies et reproductibles. Clics au hasard : 52 414, aucun blocage, aucun texte manquant, aucune erreur. `stress.js dq` : voir 5.25. Tests d'interface sur la branche du bilan : `uidq`, `ui5`, `uim`, `uim 844`, `uim2`, `uimenu`, `uig`, `uid`, `uih`, `uigrp`, `uiob`, `uip`, `uiqx`, `uit fr 390`, `uit en 1440`, `uis`, `uiq`, `uiw`, `uia` et `uic` sans erreur ni texte manquant.

**Résultats du 10 novembre 2026, version 32 (retours de bêta, charte), niveau Complet, 2 parties par scénario :** omniscient 796 et 94 % (aucun scénario à 0 %), référence 728 et 73 %, tir sans vérifier 438 et 21 % avec 51 % de seuil 1, sans aucun tir 713 et 67 %, saturation 293 et 2 %, aucun ordre 275 et 2 %, aucune force 190 et 0 %. Identique à la version 31 : les changements sont d'interface, de charte et de règles de temps que les scripts ne ressentent pas. Invariants : 600 parties finies et reproductibles. Clics au hasard : 52 500, aucun blocage, aucun texte manquant, aucune erreur. Rythme (`pace2.js`, 12 scénarios × 2, niveau Simple) : 5,2 crises par partie, première crise à 68 s, 71 % du temps sans crise ouverte. Conseil seul (`advbot.js 1`, 74 × 1) : 702 et 66 % au niveau Simple, 683 et 78 % au niveau Complet ; référence 730 et 70 %, puis 720 et 73 %. Tests d'interface : `ui5`, `uimenu`, `uig`, `uiob`, `uigrp`, `uip`, `uiqx`, `uih`, `uit fr 390`, `uit en 1440`, `uis`, `uiq`, `uiw`, `uid`, `uim`, `uim 844`, `uim2`, `uia` et `uic` sans erreur ni texte manquant ; `ui5`, `uimenu`, `uim`, `uim 844` et `uim2` relancés sur l'assemblage final après le correctif du bandeau mobile.

**Résultats du 9 novembre 2026, version 31 (passe complète), niveau Complet, 2 parties par scénario :** omniscient 796 et 94 % (aucun scénario à 0 %), référence 728 et 73 %, tir sans vérifier 438 et 21 % avec 51 % de seuil 1, sans aucun tir 713 et 67 %, saturation 293 et 2 %, aucun ordre 275 et 2 %, aucune force 190 et 0 %. La référence dépasse la cible de 50 à 70 %, comme depuis la version 27. Invariants : 600 parties finies et reproductibles. Clics au hasard : 52 500, aucun blocage, aucun texte manquant, aucune erreur. Rythme (`pace2.js`, 12 scénarios × 2, niveau Simple, script) : 5,2 crises par partie contre 4,6 en version 30 ; première crise à 68 s contre 86 s ; 71 % du temps sans crise ouverte contre 76 % (le script décide en 5 s). Tests d'interface : `ui5`, `uimenu`, `uig`, `uiob`, `uigrp`, `uip`, `uiqx`, `uih`, `uit fr 390`, `uit en 1440`, `uis`, `uiq`, `uiw`, `uid`, `uim`, `uim2`, `uia` et `uic` sans erreur ni texte manquant.

**Résultats du 7 novembre 2026, version 29 (menu, corrections), niveau Complet, 2 parties par scénario :** omniscient 792 et 94 % (plus aucun scénario à 0 %), référence 719 et 71 %, tir sans vérifier 453 et 20 % avec 47 % de seuil 1, saturation 294 et 3 %, aucun ordre 276 et 3 %, aucune force 189 et 0 %. Invariants : 600 parties finies et reproductibles. Clics au hasard : 52 414, aucun blocage. `uimenu`, `uiqx`, `uiob`, `uigrp`, `uip`, `ui5`, `uit fr 390`, `uit en 1440`, `uih` sans erreur.

**Résultats du 7 novembre 2026, version 28 (exercice rapide, esquive, allocation), niveau Complet, 2 parties par scénario :** omniscient 779 et 90 %, référence 716 et 71 %, tir sans vérifier 452 et 19 % avec 47 % de seuil 1, saturation 294 et 3 %, aucun ordre 276 et 3 %, aucune force 189 et 0 %. Invariants : 600 parties finies et reproductibles. Clics au hasard : 52 500, aucun blocage. `uiqx`, `uiob`, `uigrp`, `uip`, `ui5`, `uit fr 390`, `uih` sans erreur. Omniscient à 0 % sur `ib`.

**Objectifs actuels d'équilibre :**

- Joueur omniscient : au moins 80 % de réussite, et jamais 0 % sur un scénario.
- Référence : entre 50 et 70 %.
- Aucun ordre et saturation de messages : moins de 10 %.
- Tirer sans vérifier : nettement sous la référence et souvent au seuil 1.

**Résultats du 7 novembre 2026, après refonte des objectifs (règle à 80 %, consignes obligatoires, tâches sans objet), 2 parties par scénario :** omniscient 761 et 90 %, référence 707 et 73 %, tir sans vérifier 447 et 21 % avec 47 % de seuil 1, aucun ordre 255 et 3 %. La référence dépasse un peu la cible ; le script identifie maintenant les contacts, il est donc plus fort qu'avant.

**Résultats du 7 novembre 2026, après groupes tactiques, contacts, pause automatique et bilan des pertes, niveau Complet, 2 parties par scénario :** omniscient 755 et 89 %, référence 693 et 67 %, tir sans vérifier (doctrine Libre) 465 et 29 % avec 45 % de seuil 1, saturation 278 et 2 %, aucun ordre 258 et 2 %, aucun achat 160 et 0 %. Invariants : 600 parties, toutes finies et reproductibles. Clics au hasard : 52 414, aucun blocage, aucune erreur. Omniscient à 0 % sur `e3` et `c3` (2 parties). `ui5.js`, `uip.js`, `uigrp.js` sans erreur. `uicmo.js`, `uicmo_end.js` et `cmo_all.js` n'étaient pas dans l'archive de cette session et n'ont pas été relancés.

**Résultats du 7 novembre 2026, après doctrine de tir, réaction et zone d'exclusion, niveau Complet, 4 parties par scénario sur 75 :** omniscient 750 et 87 %, référence 696 et 69 %, tir sans vérifier (doctrine Libre) 471 et 34 % avec 45 % de seuil 1, saturation 278 et 4 %, aucun ordre 257 et 4 %, aucun achat 160 et 0 %. Invariants : 1 200 parties, toutes finies et reproductibles. Clics au hasard : 52 414, aucun blocage. Omniscient jamais à 0 % ; plus bas : `l11`, `d3`, `e3`, `m5`, `c3` à 25 %. La référence touche le haut de la cible.

**Résultats après allongement, 5 novembre 2026, 2 parties par scénario, mode facile :** omniscient 761 et 92 %, référence 692 et 68 %, tir sans vérifier 441 et 33 %, aucun ordre 236 et 5 %. **Rythme sur 12 parties :** 4,8 crises par partie contre 6,3, écarts de moins de 45 s 11 % contre 63 %, temps avec 2 crises ou plus 2 % contre 13 %. 

**Résultats précédents :** mode facile, omniscient 728 et 89 %, référence 662 et 59 %, tir sans vérifier 492 et 39 %, aucun ordre 222 et 3 %. Mode difficile, omniscient 730 et 91 %, référence 640 et 54 %, tir sans vérifier 480 et 39 %, aucun ordre 213 et 4 %. Les scripts réagissent toutes les 5 s et ne ressentent pas la pression : cet écart ne mesure pas le stress.

**Résultats antérieurs**, 5 novembre 2026, 2 parties par scénario sur 69, à lire comme un ordre de grandeur : omniscient 730 et 90 %, référence 657 et 59 %, réponses sans preuve 639 et 61 %, arraisonner tout suspect 638 et 55 %, tir sans vérifier 490 et 38 %, saturation 223 et 4 %, aucun ordre 217 et 4 %, aucun achat 120 et 0 %.

**Toujours :**

- Annonce la taille d'échantillon. Avec 4 parties, seuls les grands écarts comptent.
- Compare scénario par scénario, pas uniquement la moyenne.
- Regarde au moins une capture après un changement d'interface. Teste aussi à 390 px de large : pas de défilement horizontal.
- Ne cale pas les réglages jusqu'à obtenir exactement la cible sur un seul tirage.
- Ne fais pas confiance à une moyenne qui contredit un résultat isolé : cherche la cause.

## 9. Erreurs déjà rencontrées

Vérifie ces points avant de chercher ailleurs :

- `display:flex` annule l'attribut `hidden` : la règle `[hidden]{display:none!important}` doit rester.
- `authAt` à 0 vaut faux en JavaScript : dans un test, utilise `0.01` si `S.t` vaut 0.
- Une unité détournée doit libérer sa crise : voir le nettoyage au début de `crisisActions`.
- Réparer un câble est interdit si un adversaire attaque n'importe quel point de ce câble, pas seulement à proximité de la réparation.
- Les pertes survenues avant la révélation d'un objectif ne doivent pas le faire échouer : champ `since`.
- Une crise exigée par un objectif ne doit pas rester bloquée dans la file : fonction `needed`.
- Le script de test réagit toutes les 5 s. `BOTCAD` règle cette cadence. Un script à 1 s masque les problèmes de temps.
- Le script ne ressent pas la pression. Ne conclus jamais que l'horloge est bonne à partir de lui seul.
- Une hypothèse qui améliore le score doit être examinée : soit elle retire un coût caché, comme la traque de signaux, soit l'échantillon est trop petit.
- Les navires doivent suivre `route` ou `retreat`, jamais une ligne droite à travers les terres.
- Toute valeur aléatoire du moteur passe par `R()`, sinon la reproductibilité est perdue. `Math.random` reste réservé au son et au choix d'un nouveau tirage.
- Le stockage local passe par `try/catch` : il peut être indisponible.
- Une variable d'état ne sert qu'à une chose. `S.lastC` datait à la fois la dernière crise close et la dernière alerte de contact : chaque contact retardait la crise suivante (corrigé en version 31, `S.lastCt`).
- Un bloc `details` écrit par `innerHTML` se referme à chaque redessin. Utilise `dOpen('clé')`, qui garde l'état dans `DOPEN`. Ne cherche jamais un repli par `document.querySelector('details.more')` : il y en a plusieurs.
- Un test d'interface qui clique sur la carte peut tomber sur un panneau si la mise en page change. Vérifie la cible avec `elementFromPoint` avant de conclure à un défaut du jeu.
- Ne reconstruis pas `t.html` pendant qu'un banc d'essai tourne : chaque nouvelle page chargerait la version suivante.
- Un hachage de chaîne sans brassage final varie à peine quand seul le dernier caractère change : le bruit des relèvements restait presque constant d'une période à l'autre. Termine toujours par un brassage (`brgH`).
- Un contrôle qui dépend d'une position fixe sur la carte ou d'un tirage précis casse dès qu'un changement déplace la suite des tirages (`uiv44.js`, `navlab.js`). Écarte ce qui peut gêner le contrôle, ou fige le déroulement (`CFG.novar`), avant de conclure à un défaut du jeu.
- Avant de déclarer une constante, cherche son nom dans `src.html` : `PRES` existait déjà (mode présentation) et la page ne se chargeait plus.
- `navlab.js` charge `seuil-prototype.html`, pas `t.html` : pour comparer deux versions, il faut réassembler.
- Le script three.js commence par `console.warn(…),` suivi d'une expression de fonction : supprimer l'avertissement sans rien mettre à la place casse la syntaxe (« Function statements require a function name ») et le globe disparaît sans autre message. Remplace-le par `void 0,`.
- Une ligne vérifiée par échantillons peut couper le coin d'une case de terre entre deux points : `navLos` parcourt toutes les cases traversées. Une unité qui atteint un point de passage « à peu près » (rayon de 1,6) peut ne plus voir le suivant : finir l'approche au point exact (5.44).
- Deux règles CSS ne doivent pas partager une classe générique entre deux composants (`fzlv` servait à l'indicateur et à la légende).
- Le temps de jeu ne doit jamais dépendre de la fluidité de l'affichage : ne plafonne pas le temps par image sous 1 s, et règle tout lissage visuel sur `loop.dt`, pas sur le nombre d'images (5.43). Le seul ralenti voulu est `zTime`.
- Depuis la version 56, la boucle joue des pas fixes de 1/60 s. Ne remets pas un pas qui dépend de la vitesse ou du temps d'une image : `v56speed.js` le détecte.
- Ne pousse jamais dans un tableau pendant que tu le filtres : les éclats et les marques créés par une animation en fin de course disparaissaient (`v3FxUpd`).
- Dans three.js, un objet translucide (`transparent: true`) est trié par distance et peut être recouvert par un autre objet translucide plus proche qui écrit la profondeur : le plan de mer masquait tout ce qui se trouvait derrière le centre de la vue. Le décor reste opaque.
- `fetch` ne lit pas `file://` : les tests du son servent le dépôt par un serveur HTTP local (`uiaud.js`) ; depuis le disque, le jeu se rabat sur les sons synthétisés.
- Un test qui compare deux sorties sonores dans la même image se heurte aux délais minimaux et au nombre de sources : laisse passer le temps entre les deux.

## 10. Publication

- Publie toujours `proto/seuil-prototype.html` sur le même artifact : https://claude.ai/artifact/KaK2ridxo66GrAZPuQUVU7. Depuis une autre conversation, lis-le d'abord avec l'action de lecture, puis publie avec son URL.
- Ne publie pas si un test obligatoire échoue ou si un texte manque.
- Le son démarre après un clic. Tout est embarqué dans la page, sauf les polices Google, les illustrations (`assets/missions/web/`, `assets/crises/web/`) et, depuis la version 56, les fichiers audio (`assets/audio/web/`, 3 Mo, chargés après le premier clic). La page pèse environ 9,7 Mo. Un artifact doit recevoir ces dossiers avec la page.
- Après publication, résume le changement en une phrase. Le lien apparaît déjà dans la carte.
- L'artifact est privé tant que Naully ne le partage pas.

## 11. Mise à jour du dossier de conception

Le dossier suit le jeu. La section « Mécanique refondue et prototype » prévaut sur les sections plus anciennes. Après un changement de règle :

1. Lis les modifications depuis ta dernière lecture.
2. Corrige les règles concernées, sans créer de doublon.
3. Remplace les résultats périmés en précisant l'échantillon.
4. Ajoute les sources consultées dans la section Sources.
5. Mets à jour ce fichier, notamment les sections 5, 8 et 13.

## 12. Définition de « terminé »

Une évolution est terminée si :

- elle fonctionne dans les deux langues et à 390 px ;
- les tests adaptés passent et les résultats sont lus ;
- `bots.js` et `stress.js` savent la jouer ;
- le joueur peut comprendre pourquoi une action est impossible ;
- le bilan permet de comprendre ses effets ;
- les garde-fous restent respectés ;
- le dossier et ce fichier sont à jour ;
- la réponse à Naully indique clairement ce qui n'a pas été vérifié.

## 13. Points ouverts

### Décisions qui reviennent à Naully

1. **Attribution :** garder « présumés russes » dans l'incursion, ou anonymiser.
2. **Durée :** un tour de 30 s convient-il à un joueur réel pour analyser ?
3. **Maquettes et vidéos :** les aligner sur cette version ou les archiver.
4. **Suite technique :** quand passer du prototype à TypeScript et three.js.
5. **Noms de pays :** garder Norvège, Royaume-Uni, Danemark et Islande dans le scénario fictif, ou les remplacer avant toute diffusion publique ou institutionnelle.
6. **Force du conseil :** le garder assez fort pour qu'un débutant gagne, ou l'affaiblir pour renforcer l'esprit critique.
7. **Doctrine de départ :** le joueur peut maintenant la fixer au briefing (niveau Complet), avec Stricte hors combat et essaim, Normale sinon, présélectionnée. Garder ce choix libre, ou l'imposer par scénario.
9. **Groupe tactique :** le garder gratuit et réservé aux navires, ou lui donner un coût (coordination) et l'ouvrir aux avions.
10. **Règle de réussite :** garder 80 % des tâches et des consignes obligatoires, ou revenir à 70 %.
11. **Licence des côtes détaillées :** les données OpenStreetMap sont sous ODbL. Pour une diffusion publique ou commerciale, vérifier les obligations de partage de la base dérivée, ou remplacer par une source du domaine public.
12. **Forces américaines :** tranché le 7 novembre 2026, noms réels des plateformes, valeurs fictives. Reste ouvert : noms de bâtiments réels (USS …) et noms d'armes, aujourd'hui exclus ; forces alliées et adverses nommées.
14. **Esquive automatique :** activée par défaut. Le script fait un peu mieux sans (non significatif) : garder ce défaut, ou laisser le joueur la découvrir.
15. **Exercice rapide :** les réglages de l'adversaire pèsent peu. Les renforcer, ou les garder discrets.
13. **Moral :** tranché le 7 novembre 2026, il entre dans le score (10 %). Reste ouvert : autres déclencheurs (tir sur un civil, crise perdue).
8. **Prix de la réaction et de la zone d'exclusion :** les garder légers (coordination, tension) ou y ajouter un coût diplomatique quand ils visent des civils.
16. **Conseil sur demande (version 31) :** au niveau Simple, le conseil n'apparaît plus qu'à la demande, avec un réglage « Toujours affiché » dans le menu. Garder ce défaut, ou revenir au conseil permanent. Lié à la décision 6.
17. **Verdict « Victoire fragile » (version 31) :** mission réussie avec un CGC de 40 à 54. Garder ce libellé intermédiaire, ou revenir à cinq verdicts.
18. **Rythme (version 31) :** la correction de `S.lastC` donne environ une demi-crise de plus par partie. Garder l'écart de 60 s entre deux crises, ou le régler après observation de vrais joueurs.
20. **Symbologie V2 (version 32) :** les symboles de contacts de la charte (carré, cercle, losange tireté, double losange) sont le défaut. Ils sont originaux et non homologués : avant diffusion institutionnelle, les faire valider avec les choix APP-6 (décision liée au défaut 15).
21. **Rouge accessible :** résolu en version 33, tout texte rouge utilise `#FFABA7`.
22. **Écarts avec la charte (version 33) :** onglet Synthèse qui montre aussi les décisions, pas de pastille « Option prudente », tour de jeu au lieu de l'heure UTC, corps à 13 px (5.24). Les garder, ou s'aligner strictement sur le pack.
23. **Force spéciale et unités hors carte :** elles gardent l'APP-6 faute de pictogramme dans le pack. Faire dessiner les pictogrammes manquants, ou garder ce mélange.
19. **Corrections de combat (version 31) :** la chance de 0,72 s'applique maintenant au tir adverse, l'interception a sa propre chance et le seuil du raid suit le nombre de missiles (5.8). Ces corrections touchent aux règles : les valider, ou revenir à l'ancien calcul.
24. **Bilan « Décision ou chance ? » (5.25) :** le garder, le replier dans « Détails pour l'analyse » au niveau Simple, ou l'écarter. Le fusionner dans `main` met à jour le jeu public. **Tranché le 12 novembre 2026 :** gardé tel quel.
25. **Qualité de décision dans le score :** aujourd'hui l'axe D note l'issue réelle. Le remplacer en partie par la valeur du choix à preuves données (5.25) récompenserait le jugement et non la chance, mais change la formule 5.9 et tous les résultats de référence.
26. **Ne pas répondre :** le calcul de 5.25 le traite comme un choix. Quand l'estimation penche pour une fausse alerte, il peut être la meilleure réponse, alors que l'axe d'engagement du score le pénalise. Garder cet écart, ou l'expliquer au bilan.

27. **Lecture de « sous-menus » (version 34) :** la force spéciale s'engage depuis sa fiche. Confirmer, ou demander qu'elle soit embarquée sur un navire comme l'hélicoptère. **Tranché le 12 novembre 2026 :** la force spéciale s'engage depuis sa fiche.
28. **Unités terrestres (version 34) :** FAST et MLR sont des noms d'unités réelles, avec des valeurs fictives. Les garder, ou revenir à des libellés génériques. La batterie est seulement défensive : confirmer. **Tranché le 12 novembre 2026 :** noms FAST et MLR gardés, batterie défensive.
29. **Identification à vue gratuite (version 34) :** elle donne une preuve sans jeton. Garder ce prix en déplacement, ou lui donner un coût. **Tranché le 12 novembre 2026 :** l'identification à vue reste sans jeton.
30. **Référence au-dessus de la cible (version 34) :** voir section 8. Durcir (preuve à vue payante, moins d'unités terrestres), ou accepter jusqu'aux essais avec de vrais joueurs. **Tranché le 12 novembre 2026 :** pas de durcissement avant des essais avec de vrais joueurs.
31. **Hélicoptère au niveau Simple :** absent aujourd'hui. L'y ajouter, ou le garder au niveau Complet. **Tranché le 12 novembre 2026 :** l'hélicoptère reste au niveau Complet.

32. **Cyberattaque qui peut échouer (version 35) :** l'aveuglement réussissait toujours ; il échoue maintenant une fois sur quatre et peut être repéré. Valider ce changement de règle, ou garder l'ancien effet certain. **Tranché le 12 novembre 2026 :** l'aveuglement peut échouer et être repéré.
33. **Chances de repérage (version 35) :** 30 % au moins, puis crise publique dans 55 % des cas. Garder ces valeurs et leur affichage au joueur, ou les cacher. **Tranché le 12 novembre 2026 :** valeurs gardées et affichées au joueur.
34. **Navire fantôme (version 35) :** compté comme cible légitime d'un brouillage ou d'une cyberattaque, avec le navire armé et le saboteur. Confirmer. **Tranché le 12 novembre 2026 :** le navire fantôme est une cible légitime.
35. **Ordres par domaine (version 35) :** gratuits, sans charge de coordination. Les garder ainsi, ou leur donner un coût au niveau Complet. **Tranché le 12 novembre 2026 :** ordres par domaine gratuits.
36. **Brouillage (version 35) :** réservé au niveau Complet, comme le ralentissement. L'ouvrir au niveau Simple, ou non. **Tranché le 12 novembre 2026 :** brouillage et ralentissement réservés au niveau Complet.
37. **Mode Réaliste (5.18) :** la cyberattaque peut viser un contact mal identifié et compte alors comme une attaque à tort. Cohérent avec la règle « cibles militaires seulement », à confirmer. **Tranché le 12 novembre 2026 :** une cyberattaque sur un contact mal identifié compte comme une attaque à tort.

38. **Teintes des pistes (version 36) :** celles de la planche (`#FF8080`, `#FFFF80`, `#80E0FF`), un peu différentes de la charte Veille satellitaire. Les garder, ou les aligner sur la charte et sur le mode daltonisme. **Tranché le 12 novembre 2026 :** teintes de la planche gardées.
39. **Piste incertaine (version 36) :** aujourd'hui elle montre seulement une pénalité déjà existante (systèmes dégradés). En faire une règle propre (piste hors de portée de vos radars, interception moins sûre) changerait l'équilibre : à décider. **Tranché le 12 novembre 2026 :** la piste incertaine reste un affichage de la pénalité existante, sans règle nouvelle.
40. **Drones d'essaim (version 36) :** ils gardent le pictogramme d'aéronef. Leur donner aussi le dôme, ou non. **Tranché le 12 novembre 2026 :** les drones d'essaim gardent le pictogramme d'aéronef.

41. **Déroulement par défaut (version 37) :** temps réel aujourd'hui. Le garder, ou proposer le semi-réel par défaut aux débutants.
42. **Étoiles et meilleur score (version 37) :** le tour par tour et le semi-réel donnent les mêmes étoiles que le temps réel, alors qu'ils retirent la pression du temps. Les garder ainsi, plafonner à 3 étoiles, ou tenir des records séparés.
43. **Échéances au tour par tour (version 37) :** repoussées à la fin de tour suivante, donc un peu plus longues qu'en temps réel. Valider, ou compter les délais en tours entiers (1 et 3).
44. **Relief par défaut (version 37) :** carte vectorielle par défaut, relief en option. Inverser, ou non.
45. **Relief dans les règles (version 37) :** aujourd'hui un décor. En faire une mécanique (profondeur et détection des sous-marins, masque du relief pour les capteurs côtiers) changerait l'équilibre : à décider.
46. **Vue 3D (version 37) :** maquette en lecture seule. Y donner des ordres demanderait de refaire le pointage de la carte : à décider après essais.

47. **Porte-avions (version 38) :** absent du jeu. L'ajouter comme unité à protéger (groupe aéronaval) demande une nouvelle unité, ses symboles et un scénario : à décider.
48. **Vitesses revues (version 38) :** LCS 20, destroyer 16, P-8A 36, MQ-4C 22, hélicoptère 30 (5.32). Valider cet ordre, ou le corriger.
49. **Inertie dans tous les modes (version 38) :** aujourd'hui partout, tutoriel compris. La garder ainsi, ou la réserver aux règles réalistes.
50. **Règles réalistes (version 38) :** mêmes étoiles et même score qu'en standard. Les garder ainsi, ou tenir des records séparés. Suite possible de 5.18 : cibles militaires à terre.
51. **Repli automatique (version 38) :** oui par défaut en règles réalistes ; une unité touchée une fois se replie toujours. Garder ce seuil de 50 %, ou le régler.
52. **Symboles par défaut (interface V4) :** APP-6, contre les pictogrammes du jeu depuis le 10 novembre. Validé le 13 novembre 2026 avec le kit ; la validation des choix APP-6 par une personne qui dispose du texte reste due (défaut 15).
53. **Seuil de confirmation (interface V4) :** escalade estimée de 0,45 ou plus, ou passage en Engager. Garder ce seuil, ou confirmer aussi les visites.

54. **Commandement sous tension (version 39) :** réserve d'état-major et dette appliquées au niveau Complet seulement. Les étendre au niveau Simple, ou non.
55. **Score (version 39) :** la réserve et la stabilité fantôme n'entrent pas dans le score. Les y faire entrer récompenserait un commandement qui préserve sa résilience, mais change la formule 5.9.
56. **Image partagée et priorités d'état-major (CSIM) :** non reprises en version 39. Les ajouter dans une seconde passe, après essais.
57. **Source CSIM :** dépôt sans licence. Les concepts sont repris avec crédit, sans code ni texte. Demander l'accord de l'autrice avant une diffusion publique qui la cite, ou non.

### Défauts connus du jeu

1. Contester les hypothèses change peu le score : 626 contre 640. À revoir après de vrais tests de joueurs.
2. L'horloge idéale n'apporte presque rien selon les scripts : 635.
3. Tirer changeait à peine le score moyen : 620 contre 621. Version 31, après correction des tirs adverses : référence 728 et 73 %, sans aucun tir 713 et 67 %, tir sans vérifier 438 et 21 %. L'écart reste faible et n'est mesuré que par scripts.
4. Dans Le second choc, jouer sans avion peut rapporter davantage.
5. Port sous tension punit trop peu les réponses sans preuve.
6. Engagement en mer de Norvège reste très dur : 5 réussites sur 10 pour l'omniscient, 2 sur 10 pour le script.
7. Après la dernière baisse de prix, la valeur de l'équipe cyber, du drone armé et de la cellule d'analyse n'a pas été remesurée.
8. La carte reste chargée autour des Féroé et de Bergen, même si les couches permettent de l'alléger.
9. Arraisonner tout suspect a fait mieux que la référence sur un tirage précédent (63 % contre 48 %), puis autant sur le tirage suivant (52 %). L'échantillon est petit : à confirmer.
10. Répondre ou non à la diplomatie change peu le score moyen : 657 contre 645, sur un petit échantillon. Les retraits sont rares, sauf pour le tir sans vérifier (10 %).
11. Répondre sans preuve (61 %) reste au niveau de la référence (59 %) sur le dernier tirage : à vérifier scénario par scénario.
12. Suivre seulement le conseil réussit encore beaucoup de missions (`advbot.js 1`, 74 scénarios × 1 partie : conseil seul 702 et 66 % au niveau Simple, 683 et 78 % au niveau Complet ; référence 730 et 70 %, puis 720 et 73 %). Depuis la version 31, il n'apparaît plus qu'à la demande au niveau Simple, mais rien ne mesure si les joueurs réfléchissent davantage.

13. Déminage, évacuation, fonds marins et réponse à la posture sont équilibrés par scripts sur très peu de parties. Leur intérêt reste à vérifier avec des joueurs.

14. Résolu le 19 novembre 2026 (version 44) : la navigation suit une grille d'une unité tirée des côtes affichées ; plus aucun relevé de navire sur la terre affichée sur 50 parties (5.44).

15. Le losange bleu, désormais en option, contredit la forme du cadre ami de l'APP-6. Les symboles OTAN sont actifs par défaut ; les choix d'identité et d'échelon restent à faire valider par une personne qui dispose du texte de l'APP-6(E).
16. Le stress du compte à rebours n'est pas mesurable par les scripts. Il reste à observer avec de vrais joueurs.

17. Double prise (`d3`) restait très dure : la tâche « Repousser le raid » échouait 6 fois sur 6 avec le seuil fixe de 4 coups. Version 31 : `d3` donne 75 % à l'omniscient comme à la référence sur 4 parties. `m5`, `a5`, `l10` et `i18` restent irréguliers, et la référence y dépasse parfois l'omniscient sur 2 parties. Échantillon trop petit pour conclure.

18. Avec la zone de 150, les bouées détectent moins souvent le sous-marin : 38 % contre 71 % sur le banc isolé. À surveiller avec de vrais joueurs.
19. La référence monte à 68 %, en haut de la cible. L'omniscient reste à 0 % sur `e3` en 4 parties, à cause de la recherche du sous-marin.

20. Le niveau Simple retire la diplomatie sans pénalité. Son intérêt pédagogique et l'écart avec le niveau Complet restent à vérifier avec de vrais joueurs.

21. Une route navale frôle parfois une case de côte du masque, en déplacement ordinaire comme en patrouille. L'utilité de la patrouille pour un joueur réel n'a pas été observée.
22. La couverture par le rayon de détection rend les objectifs de présence plus faciles. L'effet sur l'équilibre reste à mesurer sur plus de parties.
23. Résolu le 8 novembre 2026 : `gen_db.py` est restauré depuis le dépôt GitHub.
24. Réagir à tout contact inconnu a fait mieux que la référence sur 16 parties (666 contre 611), mais presque pareil sur 74 scénarios × 1 (717 et 77 % contre 708 et 74 %). Trois réactions sur quatre visent alors un civil. Écart non significatif : à observer avec des joueurs.
25. La zone d'exclusion n'a qu'un prix de tension (+0,15). Elle marque surtout des civils (environ 7 sur 10 dans les essais), ce qui est voulu, mais ne coûte rien en relations.
26. Le groupe tactique améliore le script (+38 points, +10 points de réussite sur 48 parties). Il pourrait devenir le réglage évident : à observer avec des joueurs avant de lui donner un coût.
27. Résolu le 10 novembre 2026 (version 32) : appui long de 550 ms sur la carte = clic droit. Les mêmes ordres restent aussi dans la fiche d'unité.
28. Résolu en version 44 : la grille de navigation passe à une unité de carte (environ 3 km en Atlantique Nord), tirée des côtes détaillées.
29. Corrigé le 7 novembre (version 29) : l'omniscient échouait sur `ib` à cause d'une erreur du script, pas du jeu. La référence reste à 71 %, au-dessus de la cible.
30. Résolu le 10 novembre 2026 (version 32) : Échap n'ouvre plus le menu (FL-014). M et le bouton ☰ restent.
31. Un objectif de présence peut être rempli sans aucun ordre : dans « Port sous tension », l'unité part déjà dans la zone. La première phase ne demande alors aucune décision. Dans `l11`, ne donner aucun ordre réussit une partie sur deux (4 parties, versions 30 et 31) : présence, défense automatique et consignes suffisent.
32. Face à une cyberattaque, « Chasser l'intrus » réussit quelle que soit la vérité (table `EFF`). Tant que l'équipe cyber a des emplois, ce choix n'est pas un dilemme.
33. Une mission peut être réussie en perdant la plupart des crises, si les tâches et les contrôles tiennent. Le verdict « Victoire fragile » le signale, mais le score reste élevé.
34. Même avec la version 31, le script passe 71 % du temps sans crise ouverte. Un joueur réel décide plus lentement, mais les temps calmes restent longs sans l'avance rapide.
35. Audit bêta du 10 novembre (sur la version 30) : constats non traités en version 32, à mesurer ou décider : conseil trop fort (FL-003), preuves trop peu décisives dans certaines missions (FL-004), scénarios trop durs (FL-005, en partie corrigé en v31), mécaniques à faible effet (FL-006), navigation plus grossière que la côte affichée (FL-007, défaut 14), pédagogie du score (FL-015), parcours progressif après le tutoriel (FL-016), poids de la page ~8 Mo (FL-017), sonar (FL-018), tests E2E sans injection (FL-019), mesure de l'apprentissage (FL-020), validation APP-6 (FL-021).
36. Le retour automatique à ×1 (FL-001) rallonge les parties jouées surtout en ×4 : effet sur le confort à observer avec de vrais joueurs.
37. Version 33 : sur téléphone, une seule vue sous la carte à la fois. Le journal et les contacts restent accessibles par les onglets du panneau, pas par la barre basse. À observer : un joueur trouve-t-il le dossier, et revient-il aux crises.
38. Version 33 : les pictogrammes mesurent environ 11 px dans un cadre de 22 px. Leur lecture à distance, sur projecteur, n'est pas vérifiée.
39. Bilan « Décision ou chance ? » : une stratégie qui répond toujours sans preuve obtient 100 % de bons choix, car le classement juge le choix à preuves données. Seul le signal « Décidé sans vérifier » la distingue (98 % contre 1 % pour la référence). La valeur d'une preuve supplémentaire n'est pas mesurée.
40. Bilan « Décision ou chance ? » : les crises à navires et de combat ne sont pas évaluées (5.25), alors qu'elles portent le tir, où la confusion entre chance et jugement est la plus forte.

41. Version 34 : la batterie côtière défend tout objet visé à moins de 120, y compris un navire au large proche de la côte. Simplification de jeu.
42. Version 34 : l'hélicoptère n'a pas de limite de sorties, seulement 45 s de remise en condition. À régler si les joueurs en abusent.
43. Version 34 : les scripts de test n'emploient pas les formations ni l'hélicoptère de reconnaissance. Leur valeur n'est pas mesurée.

44. Version 35 : le brouilleur porte moins loin (150) que le tir d'un navire armé (175). Il faut s'approcher sous le feu ou envoyer les chasseurs. À observer.
45. Version 35 : la crise publique s'ouvre 20 à 40 s après le repérage ; une cyberattaque lancée dans la dernière minute n'a donc presque jamais de suite publique.
46. Version 35 : « assumer » reste la meilleure réponse sans preuve (issue attendue 0,67 contre 0,49 et 0,33). Le dilemme ne naît que si le joueur vérifie.
47. Version 35 : les ordres par domaine et les deux vues ne sont employés par aucun script.

48. Version 36 : les états « suspect » et « neutre » de la planche ne correspondent à aucune piste du jeu. Le pictogramme « Missile » de la légende V2 ne sert plus qu'aux réglages OTAN et losanges.

49. Version 37 : au tour par tour, une crise de combat (raid, salve, essaim) se joue pendant la résolution du tour, sans arrêt. Le joueur ne peut réagir qu'au tour suivant.
50. Version 37 : la grille de relief (18 km) est plus grossière que les côtes : près du rivage, une pente ou un fond peut être faux de quelques centaines de mètres.
51. Version 37 : le relief assombrit ou éclaircit le fond selon l'endroit ; la lisibilité des étiquettes sur les montagnes claires n'est pas vérifiée.

52. Version 38 : le tir sans vérifier réussit 35 % des missions contre 23 % en version 37, toujours loin sous la référence (76 %) et avec 44 % de seuil 1. Cause non isolée (vitesses, inertie).
53. Version 38 : les avions s'arrêtent sur place à leur point d'arrivée, comme avant. L'inertie ne les fait pas orbiter.
54. Version 38 : la séparation déplace de quelques unités de carte un navire à l'arrêt ; au port, il peut se trouver sur la côte fine affichée (2,8 % des relevés contre 0,35 %), où l'affichage le recale déjà.
55. Version 38 : les règles réalistes changent peu les résultats des scripts ; leur poids réel dépend de joueurs qui emploient le silence radar, l'allure et les bouées.
56. Interface V4 : les boutons de vitesse et de zoom mesurent 34 px sur ordinateur ; le kit demande 44 px pour les actions.
57. Interface V4 : la confirmation ajoute un clic sous compte à rebours ; son effet sur la pression du temps n'est pas observé.

58. Version 39 : les scripts ne laissent presque jamais la réserve baisser (ils décident en 5 s) ; la stabilité fantôme n'apparaît chez eux que s'ils ne coordonnent pas. Son poids réel dépend de joueurs humains, plus lents.
59. Version 39 : la dette agit maintenant sur les délais à tous les tours, réseau coupé ou non. Un joueur du niveau Complet qui n'utilise jamais « Coordonner » verra ses autorisations ralentir de 50 % ou plus vers le milieu de partie.
60. Version 39 : un script qui ne coordonne jamais réussit autant que la référence (79 % contre 76 %, une partie par scénario) malgré 38 % de tours en stabilité fantôme. Les effets de la dette et de la réserve sont peut-être trop faibles ; à régler après observation de vrais joueurs, pas sur ce seul tirage.

### Décisions ouvertes des versions 40 et 41

58. **Base des versions 40 et 41 :** elles partent de la v39 GitHub, sans les travaux locaux du 17 novembre ni la publication du 18. Les reporter sur la copie locale (patchs `git am`), puis publier sur le prototype officiel.
59. **Torpilles :** valeurs de jeu fictives (destroyer 4, P-8A 4, MH-60R 2, chance de 0,30 à 0,85). Naully a autorisé le 17 novembre les noms et portées réels en mode Réalité ; les nommer (par exemple Mk 54) reste à décider.
60. **Bouées actives au niveau Simple :** absentes (triangle passif seulement). Les ouvrir, ou non.
61. **Silhouettes :** le destroyer prend la silhouette « frégate », le LCS celle du « navire de surface » ; le pack n'a pas de destroyer. Faire dessiner une silhouette de destroyer, ou garder ce choix.
62. **Appartenance d'un sous-marin classé par le joueur :** hostile (comme les navires classés). Un classement est une estimation : le passer en « suspect » tant qu'il n'a pas attaqué, ou non.

61. Version 41 : la règle de `shipSidc` qui affiche hostile un navire armé localisé dès que le joueur a tiré lit la vérité ; les nouveaux symboles ne la reprennent pas (`fzShipAff`), les anciens symboles la gardent.
62. Version 41 : sur téléphone, la colonne de zoom recouvre le bas de la carte et certains marqueurs ; en vue tactique, les marqueurs de 48 px se chevauchent dans les zones chargées. Le chevauchement est géré pour les étiquettes, pas pour les symboles. Version 44 : les marqueurs suivent maintenant l'écartement des symboles (30 px au plus) ; dans les zones très chargées, ils se touchent encore.
63. Version 41 : le bandeau retiré, la mention fictive défile avec la barre de titre sur téléphone et n'est plus visible quand on lit le dossier.
64. Version 40 : la torpille vise le centre de la zone, mais l'issue dépend de la vérité et de la tenue ; le joueur ne voit pas les malus cachés (alerte, couche thermique).

63. **Choix des huit missions :** liste proposée par Claude (un thème par mission, six théâtres, trois niveaux). La valider ou la modifier dans `MISSIONS`.
64. **Scénarios masqués :** les 67 autres restent dans la base. Les supprimer de `gen_db.py`, ou les garder pour la campagne et les tests.
65. **Exercice rapide :** il ne tire plus que parmi les huit missions ; beaucoup de combinaisons n'ont plus de mission. Le garder, le retirer, ou le faire tirer dans toute la base.
66. **Campagne et multijoueur :** boutons grisés seulement ; aucun contenu.

67. **Ralenti au zoom :** formule 1,6 / facteur (plancher 0,25), consommation de la réserve de pause au niveau Complet. Garder, régler, ou réserver le ralenti au niveau Simple.
68. **Report du correctif local du 17 novembre :** la boucle de la copie locale a déjà le plafond à 1 s ; au moment de fusionner, garder une seule version.

65. Version 44 : une passe navigable plus étroite qu'une unité de carte est fermée (Bosphore, canaux de Suez et de Corinthe, fond de certains fjords). Trondheim (18 unités), le site PORT de l'Atlantique Nord (12) et Tromsø (10) ne sont atteints qu'à leur entrée.
66. Version 44 : si MapLibre se déclare prêt sans rien dessiner (vu une fois avec huit navigateurs en parallèle), le dessin de secours du canevas ne prend pas le relais et la carte reste sans terre.
67. Version 44 : deux unités qui visent le même point peuvent rester immobiles, repoussées par l'écartement (5 relevés sur 50 parties, 6 en version 43).

69. **Taille des silhouettes :** 28 à 64 px selon le zoom, multipliés par la longueur relative du type (5.44). Une vraie échelle est impossible à cette carte. Garder cette règle, ou des tailles fixes plus petites.
70. **Silhouettes manquantes :** SEAL et FAST gardent leur symbole au zoom détaillé ; les nouvelles silhouettes (avion, chasseur, hélicoptère, drone, lanceur) sont dessinées pour FOGLINE, non homologuées. Les valider, ou en faire dessiner.
71. **Passes fermées :** accepter que le Bosphore, Suez et Corinthe soient fermés, ou rouvrir des passes choisies à la main.
72. **Pointeurs :** visée, cible, déplacement, refus et placement (5.44). Les garder, ou revenir au pointeur en croix du navigateur.

76. **Câbles hors mission :** retirés des missions sans sabotage ni fonds marins, donc aussi des infrastructures et des cibles de missiles. Garder cette règle, ou les afficher en décor sans qu'ils comptent.
77. **Ports d'atterrissage :** choisis d'après le nom de chaque câble (Islande atterrit à Reykjavik, Malaisie à Port Klang). Les remplacer par des stations d'atterrissage réelles, ou non.
78. **Difficulté des missions avec câbles :** la référence y perd environ 5 à 10 points de réussite (5.46). Accepter, ou rapprocher les points de départ des navires des câbles.
79. **Europe continentale :** ses cinq liaisons restent terrestres et ne sont montrées dans aucune mission. Les remplacer par des câbles sous-marins (mer du Nord, Baltique), ou les garder.


### Décisions ouvertes de la version 47

80. **Noms d'armes réels dans les fiches :** le garde-fou 2 interdit tout modèle d'arme réel, alors que la demande du 20 novembre demande des fiches sourcées ; plusieurs fiches citent comme faits publics des systèmes réels (NSM, Hellfire, RAM), sans aucune valeur chiffrée. Les garder comme références documentaires, les remplacer par des catégories (« missile antinavire »), ou modifier le garde-fou.
81. **Fiches et groupes reconstruits :** 8 fiches (astérisque dans `UNITS.md`) et la composition des 9 groupes ont été rédigées par Claude faute d'archive. Les faire relire par une personne compétente avant toute diffusion.
82. **Profils d'allocation :** les 8 profils (5.47) sont une proposition. Les valider mission par mission, en particulier le groupe aéronaval permis dans `a4` et son coût de tension de 0,3.
83. **Chasse sous-marine plus dure pour l'omniscient :** 19 réussites sur 24 contre 22 en version 46 (bouées finies, plafond d'aéronefs). La composition recommandée inclut désormais le ravitailleur (12 bouées de réserve) ; sur 12 parties, mêmes réussites qu'avec deux LCS (référence 7, omniscient 10), score de référence 694 contre 662, omniscient 769 contre 788. À confirmer avec de vrais joueurs, qui seuls ravitaillent.
84. **Scripts incomplets :** `bots.js` n'emploie ni les équipes, ni le rappel, ni le ravitaillement, ni les groupes personnalisés pour jouer ; ces mécaniques sont vérifiées par `navlab.js` (fonctionnement), pas leur valeur pour le score.
85. **Spécifications aérienne et terrestre :** seules les parties utiles aux aéronefs embarqués et aux équipes sont reprises. Ouvrir une version dédiée, ou non.
86. **Branche :** le 21 novembre 2026, à la demande de Naully, `main` a été remplacé par la version 47 (commit de fusion `2d2a73e`, sans réécriture d'historique). L'ancien `main` (`7ececa2`, avec des marqueurs de conflit non résolus) reste dans l'historique ; le déploiement par points de la version 45 reste sur `v45-deploiement`, non fusionné. Le reprendre dans `main`, ou non.
87. **Garde-fou 2 :** d'après `FOGLINE-deploiement.md`, Naully a levé le 17 novembre l'interdiction des noms d'armes réels (portées publiques en mode Réalité) ; la rédaction du garde-fou 2 n'a pas été mise à jour. Le point 80 se réduit donc à corriger ce texte.

### Décisions ouvertes de la version 48

88. **Règles de présomption :** trois règles, dont une faillible une fois sur deux (immobile près d'un site : leurre ou bateau de pêche). Les garder, en ajouter, ou laisser le joueur couper le classement automatique au niveau Complet.
89. **Présomption et réaction :** la réaction « Suspect » part vers un contact supposé hostile. Garder ce lien, ou réserver la réaction aux contacts étayés par une preuve.
90. **Recoupement gratuit et automatique :** dès que deux unités sont bien placées, la zone se réduit sans ordre ni jeton, environ 5 fois par partie chez le script. Le garder ainsi, exiger un ordre « Recouper », ou réduire la portée d'interception (260).
91. **Échos écartés par relèvement :** un écho sans objet disparaît seul après 16 s d'instabilité. Le garder, ou n'afficher que l'instabilité et laisser le joueur classer.
92. **Variantes des huit missions :** proposition de Claude (`VAR` dans `gen_db.py`). Les valider mission par mission ; `c1` reste la plus simple (trois crises, comme avant).
93. **Objectifs à parent et fenêtres par objectif :** non faits (les phases en tiennent lieu). Les ajouter si une mission en a besoin.
94. **Citation de la démo :** le dossier public peut citer la démo de *Fleet Command* comme source d'inspiration, ou non. Aucun contenu n'en est repris ; un avis juridique reste utile avant diffusion.
95. **Défaut :** `uiv38.js` échoue depuis le changement de flotte de `asw` (20 novembre). À réparer.
97. **Vitesse par défaut ×½ :** les parties durent deux fois plus longtemps en temps réel (16 à 22 min). La garder pour tous, la réserver au niveau Simple, ou enregistrer la dernière vitesse choisie. Le tutoriel reste à ×1 : l'aligner, ou non.
96. **Défaut :** le contrôle du sonar trempé de `navlab.js` dépend du tirage (le contact n'est pas toujours tenu en 9 s). Il passe avec le script complet (`novar`), pas avec toutes les variantes.

### Décisions ouvertes de la version 49

98. **Phrases « exercice fictif » restantes :** pied de l'accueil, description de cinq crises, diplomatie, légende. Les retirer aussi, ou les garder.
99. **Images hors de la page :** `fogline-…-jouable.html` seul n'affiche plus les illustrations ; il faut le dossier `assets/missions/web/` à côté. Garder ce choix, ou intégrer les dérivés à la page (environ 1,3 Mo de plus).
100. **Rotation du globe :** un tour en 150 s, repères masqués sur la face cachée. Garder, ralentir, ou revenir au balancement autour des théâtres en gardant les satellites.
101. **Droits des illustrations :** à confirmer par Naully avant diffusion publique ; crédit à ajouter dans `NOTICE.md` si nécessaire.
102. **Défaut :** deux satellites d'une même traînée peuvent passer devant un repère de théâtre et gêner sa lecture un instant.

### Décisions ouvertes de la version 50

103. **Jetons :** tranché le 24 novembre 2026, retirés en version 51 (5.51). Ancien texte : le prompt de l'extension les dit retirés du produit ; ils sont toujours là. Les retirer demande de décider ce qui remplace le lien entre le CGC et la capacité d'agir, la réserve d'état-major et les coûts d'action, puis de refaire tout l'équilibre.
104. **Cinq bases :** catalogues rangés et contrôlés, non branchés. Lancer la seconde étape du pack (définitions, instances, gestionnaires), ou non.
105. **Fond marin :** modèle de jeu par distance à la côte. Le remplacer par le relief ETOPO embarqué demande de le décoder avant le lancement de la partie.
106. **Objectifs essentiels :** posés sur `hc`, `m6` et `f2`. Les étendre aux six autres missions (lesquels ?), ou non.
107. **Chasse sous-marine :** plus facile pour le script avec les bouées actives par défaut. Durcir (gain d'une impulsion, portées, réaction du sous-marin) après des essais avec de vrais joueurs, ou revenir au défaut passif.
108. **Répartition des bouées :** moitié actives, moitié passives, valeur de jeu. La régler par mission, ou la laisser au joueur à la préparation.
109. **Mission `hc` :** nom du groupe fictif (« Cercle d'Haren »), théâtre (golfe de Guinée), six navires, ports de repli. Les valider ; faire dessiner une illustration.
110. **Convoi des autres missions** (`asw`, `ic`, `i10`) : il garde son réservoir unique. Le passer en navires individuels, ou non.
111. **Défaut :** la crise de l'embarcation qui suit le convoi peut rester ouverte plus de 8 tours.
112. **Défaut :** le fond estimé ne suit pas la bathymétrie réelle (mer du Nord trop profonde) ; une couche peut donc exister là où elle n'aurait pas de sens.

### Décisions ouvertes de la version 51

113. **Tranché le 24 novembre 2026 (version 52) :** valeurs réglées, voir 5.52. Ancien texte : **Ce qui remplace les jetons :** plafond de vérifications simultanées, attentes de 20 s et 25 s, délais allongés par un CGC bas. Valeurs proposées par Claude ; les garder, les régler, ou ne rien mettre du tout.
114. **Difficulté sans jetons :** la référence passe à 77 %. Durcir après des essais avec de vrais joueurs, ou non.
115. **Tranché le 24 novembre 2026 (version 52) :** missions rallongées (`LONG` 2,2). Ancien texte : **Allure lente et durée :** tout se déplace à 0,55, les parties ne sont pas rallongées. Rallonger les missions, allonger les délais des crises à déplacement, ou garder.
116. **Tranché le 24 novembre 2026 :** définition gardée. Ancien texte : **Navire de guerre compatible :** tout navire armé ou doté d'une défense, hors sous-marin, câblier et allié ; rayon d'insertion de 255 milles. Restreindre à certaines classes, ou garder.
117. **Fenêtre de crise :** une par crise, toujours. Ajouter un réglage pour la couper au niveau Complet, ou non.
118. **En partie fait en version 52** (5.52, avec la liste de ce qui reste). Ancien texte : **Lot B du prompt V2.1 :** datum en probabilité, observations, classification automatique, pings, projectiles, mini-menu. À lancer dans une version suivante, dans l'ordre que Naully choisira.
119. **Tranché le 24 novembre 2026 :** Naully confirme détenir les droits des 14 illustrations de crise ; noté dans `NOTICE.md`.
120. **Défaut :** crises de navire fantôme et de sous-marin ouvertes plus de 8 tours depuis l'allure lente.

### Décisions ouvertes de la version 52

121. **Tranché le 25 novembre 2026 (version 53) :** limites retirées, voir 5.53. Ancien texte : **Valeurs réglées :** une vérification à la fois (deux avec la cellule d'analyse), 30 s et 35 s d'attente, + 40 % et + 80 % de délai sous 55 et 40 de CGC. La référence revient à 70 %. Les garder, ou les revoir après des essais avec de vrais joueurs.
122. **Durée :** 22 et 31 tours, soit environ 22 et 31 minutes à ×½. Garder, ou remettre la vitesse par défaut à ×1 maintenant que tout est lent (décision 97).
123. **Délais des crises à déplacement :** non allongés ; `ghost` et `sabotage` restent ouvertes plus de 8 tours (défaut 120).
124. **Seuils de la revue d'engagement :** 80 % de couverture, 75 % pour l'hypothèse, 30 s d'âge (valeurs du prompt). Les garder, ou les assouplir au niveau Simple.
125. **Classement automatique :** il classe sans clic dès 75 % et 15 points d'écart. Le joueur garde le classement manuel ; le bilan distingue « auto ». Garder, ou le réserver au niveau Simple.
126. **Analyse acoustique automatique :** lancée seule quand un capteur tient le contact. La garder, ou en faire un ordre.
127. **Reste du lot B** (liste en 5.52) : ordre de priorité à donner.
128. **Fenêtre de crise :** le temps reste arrêté tant que le joueur n'a pas cliqué « Reprendre le temps ». Sans limite : la pression du délai disparaît à l'ouverture de chaque crise. Garder, ou limiter par la réserve de pause.
129. **Défaut :** deux contrôles de `uiv52.js` passent par l'aide de test `dtFocus`, qui concentre l'estimation à la main ; ils ne prouvent pas qu'un joueur y parvient avec ses capteurs.
130. **Défaut :** `asw` plus dure pour la référence (13 sur 20 contre 16). À observer avant de régler.

### Décisions ouvertes de la version 53

131. **Lecture de la demande :** « options » lu comme les six moyens Veille, Air, Mer, Réparer, Cyber, Parole ; « utilisation illimitée » lu comme la fin des plafonds, des attentes et des emplois comptés. Les stocks (bouées, torpilles, tirs, défense), le carburant et les délais d'autorisation restent. Les rendre illimités aussi, ou non.
132. **Coordonner sans attente :** la dette de coordination s'efface à volonté ; l'axe T du score (19 % de P) et la réserve d'état-major perdent presque tout leur poids. Retirer aussi cet axe, ou redonner un prix à « Coordonner ».
133. **Difficulté :** la référence remonte à 78 % (79 % sur les neuf missions). Accepter, ou durcir ailleurs après des essais avec de vrais joueurs.
134. **Rangée des moyens :** elle reste affichée dans l'ordre d'opération au niveau Complet, sans enjeu. La garder comme information, ou la retirer.
135. **Poids du score :** les 20 % de l'axe retiré sont répartis sur les trois autres (44, 37 et 19 %). Garder cette répartition, ou en choisir une autre.

### Décisions ouvertes de la version 54

136. **Chasse trop facile pour le script :** la référence réussit `asw` 19 fois sur 20. Durcir (sous-marin plus rapide, pression plus longue, bouées plus rares) après des essais avec de vrais joueurs, ou accepter.
137. **Chasse automatique :** un clic engage toutes les unités libres, qui emploient seules leurs capteurs, sonars actifs compris. La garder aussi large, ou la réserver au niveau Simple et laisser le niveau Complet tout faire à la main.
138. **Écho qui reste :** après le premier contact, l'écho reste affiché à l'estimation, daté, tant que la crise est ouverte. Le garder, ou l'effacer après un délai.
139. **Faux écho non éclairci :** issue 0,4 sans pénalité, compté parmi les crises perdues au bilan. Le garder ainsi, ou ne pas le compter.
140. **Premier contact toujours réel dans `asw` :** le joueur qui rejoue le sait. Le garder, ou tirer l'ordre des contacts.
141. **Défaut :** dans les scénarios hors catalogue qui visent un câble ou un site, le sous-marin plus lent arrive plus tard ; non mesuré scénario par scénario.

### Décisions ouvertes de la version 55

142. **Indice de l'alerte :** l'alerte nomme ce que le contact menace (route du convoi, câble, site), sans zone. Le garder, le rendre plus vague, ou ne rien dire du tout.
143. **Chasse automatique :** refusée avant le premier écho, permise après. La garder ainsi, ou la retirer tout à fait pour que la poursuite se fasse aussi à la main.
144. **Ordres par unité au niveau Simple :** sonar actif, pings périodiques, suivi et torpille par unité y sont maintenant ouverts, puisque le joueur doit chercher seul. Garder, ou réserver une partie au niveau Complet.
145. **Distance de suivi :** 22 à 40 unités de carte (≈ 55 milles), réglée pour rester à portée d'écoute. La régler, ou la laisser choisir au joueur.
146. **Suivi pour les bâtiments de surface :** réservé aux sous-marins. L'ouvrir au destroyer, ou non.
147. **Catalogue naval :** bouton retiré, code gardé sans accès. Supprimer aussi le code et `gen_naval.py`, ou garder pour plus tard. La préparation de la flotte reste.
148. **Autres crises à zone** (navire fantôme, signal, mines) : elles gardent leur cercle. Les traiter de la même façon, ou non.
149. **Défaut :** le cercle de sonar affiche la portée nominale ; la couche peut la réduire d'un tiers sans que rien ne le montre.

**Tranché le 26 novembre 2026** (« Valide les décisions et déploie la version »), lu comme la validation des choix en place : l'indice de l'alerte est gardé (142) ; la chasse automatique reste refusée avant le premier écho et permise après (143) ; les ordres par unité restent ouverts au niveau Simple (144) ; la distance de suivi reste de 22 à 40 unités, environ 55 milles (145) ; le suivi reste réservé aux sous-marins (146) ; le code du catalogue est gardé sans accès (147) ; les autres crises à zone gardent leur cercle (148). Les versions 54 et 55 sont fusionnées dans `main`. Le défaut 149 reste ouvert.

### Décisions ouvertes de la version 56

150. **Pas fixe de la boucle :** 1/60 s, pour que la vitesse de jeu ne change plus le résultat. Une partie jouée dans la page ne suit donc plus exactement la trajectoire de la version 55. Garder, ou revenir à l'ancien pas.
151. **Canon rapproché :** habillage d'une interception à moins de 20 unités du défenseur (`V3D.gun`) et des pistes d'essaim. Garder ce seuil, ou réserver le canon aux essaims.
152. **Défense à deux étages :** aujourd'hui un seul étage dans les règles. En créer un second est un changement de règle, hors de cette version.
153. **Ordres au clic dans la vue 3D :** refusés avec leur motif. Les permettre dans une version suivante, ou non.
154. **Modèles :** génériques par classe, construits en code. Les garder, ou passer à des modèles fidèles (droits et poids à vérifier).
155. **Vitesse d'entrée dans la vue :** ×¼. La garder, ou ajouter ×⅛ si ×¼ paraît encore rapide pour les avions.
156. **Vitesses de table :** inchangées. Les baisser aussi est un changement d'équilibre, à mesurer au banc avant toute décision.
157. **×¼ sur la carte :** la carte garde ×½ par défaut. Étendre ×¼, ou non.
158. **Bruits d'armes :** départs et impacts « contenus », demandés par le prompt sonore, contre la règle 5.13 octies. Garder, ou revenir à la règle.
159. **Hélicoptère :** rattaché à son bâtiment. Le garder, ou en faire une unité de l'ordre de bataille sans porteur.
160. **Seuils de la vue :** entrée au facteur 6, inclinaison complète à 12, 57° au plus, altitudes d'affichage. Valeurs de Claude, à régler à l'œil.
161. **Mixage :** gains du contrat du pack, jamais écoutés. Faire l'écoute humaine (cas AUDIO-18) avant de les tenir pour bons.
162. **Voix :** répliques en anglais de synthèse seulement ; en français, signal et sous-titre, ou voix de l'appareil si le joueur l'active. Enregistrer des voix françaises et les 18 comptes rendus de mission, ou garder ce repli.
163. **Anciens sons :** les trois anciens fonds sont remplacés ; les bruits de salle (clavier, téléscripteur) et les signaux par type de crise restent. Les garder, ou tout passer au pack.
164. **Poids du dépôt :** 37 Mo de WAV d'origine dans git. Les garder dans le dépôt, ou les sortir (archive, Git LFS).
165. **Sous-titre « Nouvelle crise signalée » :** il s'ajoute à la fenêtre de crise. Le garder, ou le retirer.
166. **Réponses à la sélection :** signature à chaque sélection d'une unité (5 s par unité). Les garder au niveau Simple, ou les réserver au niveau Complet.

### Décisions ouvertes de la version 57

167. **Ordres dans la vue 3D :** permis en version 57 (clic, toucher, menu d'ordres), à la suite de la demande d'intégrer le mode semi-3D. Le confirmer, ou revenir au refus de la version 56.
168. **3D sur téléphone :** active par défaut dès 360 px (demande du 28 novembre), sans réglage à l'écran. Ajouter un réglage, ou la réserver aux tablettes, selon des essais sur de vrais appareils.
169. **Menu d'ordres et pause :** la démo arrêtait le temps pendant le menu ; le jeu ne le fait pas (la pause a sa réserve au niveau Complet). Garder, ou arrêter le temps comme dans la démo.
170. **Caméra orthographique et inclinaison de 0,9 rad :** remplacent la perspective et le 1 rad de la version 56. Garder, ou proposer les deux.
171. **Disque « Défense rapprochée (affichage) » :** il montre l'habillage canon, qui n'est pas une règle. Le garder, le retirer, ou en faire une vraie couche de défense (changement de règle, décision 152).
172. **Mécaniques de la démo non reprises :** frappe navire-sol, défense en couches réglée par bandes, torpilles du P-8, réaction aux bouées actives. Les ajouter demande des changements de règles et un passage au banc.

### Décisions ouvertes de la version 60

189. **Couverture combinée partout :** le bonus de détection joue dans toutes les missions. Avec lui, la référence passe de 78 à 82 % de réussite, plus loin au-dessus de la cible de 50 à 70 %. Le garder ainsi, le réserver aux engins volants, ou le réduire.
190. **Défense en deux temps :** avec l'E-2D, un missile peut être visé une fois à distance puis une fois de près. C'est la défense à deux étages restée ouverte (décision 152). Valider, ou garder une seule tentative.
191. **Valeurs de l'E-2D et du réseau :** liaison 70 et 220, +10 % par voisin (25 % au plus), capteur 190, tir à 170, chance 0,65, autonomie 200. Valeurs de Claude, à régler.
192. **Où mettre l'E-2D :** aujourd'hui dans les 15 scénarios à salve ou essaim. L'étendre aux raids, l'offrir dans la préparation de la flotte, ou le laisser ainsi.
193. **Vulnérabilité :** l'E-2D ne peut pas être visé. En faire une cible de l'adversaire (et donc une perte possible) est un changement de règle de plus.
194. **Chasseurs :** ils ne profitent pas de l'engagement à distance. Les y ajouter, ou non.
195. **Numérotation :** deux « versions 59 » existent (interface haute résolution, branche `v59-desktop-hires` ; Fogline-engine, ici). Choisir l'ordre de fusion et renuméroter.

### Décisions ouvertes de la version 59 (Fogline-engine)

La note de projet `claude/FOGLINE-v59.md` décrit une autre « version 59 » (interface desktop haute résolution, branche `v59-desktop-hires`, décisions 179 à 185), faite dans une autre session à partir de `v57-semi3d`. Les décisions du Fogline-engine sont donc numérotées 186 à 188.

186. **Nom à l'écran :** « Fogline-engine » n'apparaît que dans le code et la documentation. L'afficher (crédits, menu), ou non.
187. **Premier abonné extérieur :** le mode animateur (données agrégées seulement, garde-fou 7), un journal d'analyse pour le bilan, ou rien pour l'instant.
188. **Ordres par l'interface :** `FE.order` et `FE.act` exécutent les ordres sans passer par les clics. Les réserver aux tests et aux outils internes, ou les ouvrir à un futur mode instructeur (demande du 20 novembre 2026).

### Décisions ouvertes de la version 58

173. **Correspondance unités et profils :** le tir offensif du destroyer joue le SM-2 et la batterie côtière le Patriot, deux approximations ; Mk 45 et Mk 38 ne servent pas. Garder, ou ajouter des événements de canon au moteur (changement de règle).
174. **Tir ordonné pendant la pause :** silencieux, selon la règle du pack. Garder, ou lui laisser son départ comme un retour d'interface.
175. **Menu d'ordres et pause :** le prompt V2 demande que le menu arrête la simulation (décision 169, toujours ouverte). Non fait.
176. **Noms d'armes réels :** SM-2, Patriot, Phalanx apparaissent dans les crédits, les catalogues et `NOTICE.md`, pas dans les sous-titres. Le texte du garde-fou 2 les interdit encore (point 87).
177. **Écoute :** niveaux, fondus et raccord des prises proches et éloignées jamais écoutés. À faire avant diffusion.
178. **Domaine public :** statut DVIDS repris du pack, non revérifié page par page.

**Défauts connus de la version 56**

- La vue centre l'unité sans tenir compte du panneau de droite ; seul le cadrage d'un engagement en tient compte.
- Les étiquettes de la vue ne s'évitent pas : elles se recouvrent quand plusieurs objets sont proches.
- Le relief du décor vient d'une grille de 18 km : la côte de la vue est plus grossière que celle de la carte.
- Pendant une interception, la piste d'affichage avance moins vite que la vraie : la marque de la vue ne tombe pas exactement sur celle de la carte.
- Les objets au-delà d'une fois et demie la distance de la caméra restent de simples repères.
- `tourcmp.js` : la partie en semi-réel ne finit plus dans les 420 s du script (tour 20 sur 22), déjà en version 55 depuis l'allongement des missions ; même état final dans les deux versions.
- `uiv38.js` : toujours en échec depuis la version 47.

### Décisions ouvertes de la version 59

(Les numéros 173 à 178 appartiennent à la version 58, restée hors de GitHub.)

179. **Pause du panneau d'ordres :** elle ne consomme pas la réserve de pause, comme le demande le prompt (« aucune ressource abstraite »). Au niveau Complet, un panneau laissé ouvert arrête donc le temps sans limite. Garder, la plafonner, ou la faire payer à la réserve. Tranche aussi la décision 169 de la version 57 dans le sens du prompt.
180. **Clic gauche sur la mer avec une unité sélectionnée :** il donne toujours un ordre de déplacement, comme avant (et désélectionne). La charte veut sélection et ordre séparés ; le retirer changerait l'habitude de tous les tests et du tutoriel.
181. **Scores de décision dans le journal :** seuls « maîtrisée », « perdue » ou « en attente » y figurent ; les scores détaillés restent au bilan pour ne pas dévoiler la vérité. Garder, ou montrer davantage.
182. **Formes des contacts :** le statut connu donne désormais la forme à tous les milieux (cercle, carré, losange, double losange), à la place des cadres de milieu de la bibliothèque v41 ; vos unités gardent leurs cadres. Un ami de surface (cercle bleu) et un inconnu (cercle gris) ne se distinguent que par la couleur. À valider, avec la validation APP-6 (défaut 15).
183. **Jauges de l'en-tête :** sous 1360 px, coalition et posture quittent l'en-tête. Garder, ou les remettre ailleurs.
184. **Polices servies à côté de la page :** l'artifact seul ou une page ouverte sans `assets/` tombe sur les polices système. Garder, ou intégrer les polices à la page (environ 1,4 Mo de plus en base64).
185. **Version 58 et branche `v56b-rendu-demo` :** la version 59 part de `v57-semi3d` ; la 58 (sons d'armes) n'est pas sur GitHub, la `v56b` n'est pas fusionnée. Dire laquelle reprendre et dans quel ordre.

### Décisions ouvertes de la version 61

196. **Ordre de fusion (tranche 195) :** la version 61 fusionne `main` (57 à 60) et l'interface desktop (59 bis). La branche `v56b-rendu-demo` (orbite de la caméra) reste hors de `main`.
197. **Pack sonore révision 3 :** l'archive reçue est le pack V2. Renvoyer l'archive qui contient les 24 créations et les fichiers de direction, ou confirmer qu'elle n'existe pas encore.
198. **Profondeur de jeu :** ressources, transferts, sous-systèmes, graphe de services et arcs régionaux ne sont pas faits. C'est un chantier de plusieurs versions ; dire par quelle chaîne de service commencer (le prompt propose une par région).
199. **Correspondance catalogue–jeu :** 9 crises du catalogue n'ont pas de crise dans le jeu (incendie de quai, conflit de navigation, débris, urgence médicale, accès terrestre, front de tempête, avarie de machine, perte de liaison, perte de contact sous la couche). Les créer, ou les laisser en dehors.
200. **Rythme :** intervalle de 75 à 120 s entre crises imprévues, une évaluation par tour. La référence passe de 85 à 75 % sur trois missions (20 parties). Garder, ou régler après des essais avec de vrais joueurs.
201. **Exclusion sans moyen de réponse :** une crise imprévue n'arrive plus si le joueur n'a aucun moyen d'y répondre. L'ancien tirage faisait l'inverse. Le script des missions, lui, n'est pas filtré.
202. **Fenêtre de crise :** fermer rend le temps à son état d'avant (il restait arrêté depuis la version 52). Au niveau Simple, la pause automatique s'applique toujours.
203. **Seuil de 90 % :** la torpille demande 90 % de confiance au lieu de 80 %. Le gabarit (45 milles, toutes profondeurs) est une valeur de jeu : le resserrer rendrait la chasse plus dure.
204. **Silhouettes :** deux fichiers reliés sur treize. Ajouter des classes au jeu pour les autres (France, alliés, chars) est un changement de contenu, pas d'affichage.
205. **Crédits des silhouettes :** ajoutés au menu de partie, sous ceux des sons d'armes. Faire un écran de crédits commun accessible depuis l'accueil, ou garder ainsi.
206. **Mission d'appui amphibie :** demandée par le prompt, absente. À écrire comme une dixième mission, ou à laisser.

### Décisions ouvertes de la version 62

207. **Pause à la sélection :** sélectionner une de vos unités arrête le temps tant que son panneau est ouvert, à tous les niveaux, sans entamer la réserve. C'est ce que demande le prompt V2 ; au niveau Complet, cela rend la pression du temps facile à contourner. Garder, limiter par la réserve de pause, ou réserver au niveau Simple.
208. **Tenir la position :** ajouté comme déplacement vers la position de l'unité. Le garder, ou en faire une vraie consigne (« rester sur zone » qui suspend la patrouille et la réaction).
209. **Secours :** ouvre le dossier de la détresse. Le prompt parle d'un ordre ; le jeu traite le secours par les réponses de la crise.
210. **Silhouettes :** deux exactes seulement (P-8A, Nimitz). Destroyer, LCS, sous-marins, MH-60R et drones gardent leur pictogramme. Faire dessiner des silhouettes, ou garder.
211. **Kit graphique :** reçu le 2 décembre 2026 et appliqué, avec les écarts de largeur listés en 5.62. Valider sur capture, ou demander l'application stricte des 148 px (libellés tronqués).

### Décisions de la version 63

**Tranché le 4 décembre 2026** (« retire partout les mentions « exercice fictif », sinon valide les autres points »), lu comme la validation des choix en place pour 212 à 215 et 217 à 219 ; 216 : mentions retirées partout. Le pack V4 (219) reste à renvoyer avant tout travail sur les sessions et l'éditeur.

212. **Capacités par pays dans le moteur :** aujourd'hui seuls la classe, l'indicatif et les capacités documentées changent ; les valeurs de jeu sont celles du scénario. Retirer réellement une capacité absente au catalogue (défense aérienne de la FREMM, par exemple) change l'équilibre de la France.
213. **Moyens sans classe française :** profils génériques (drones, guet aérien, batterie, chasseur de mines, navire-hôpital, cellules). Les garder, les remplacer par des appuis partenaires en coordination (moteur à adapter), ou retirer la France des missions concernées.
214. **Câblier opérateur :** archétype civil commandé directement, comme le câblier américain. Le passer en « demande à l'opérateur » change la mission `f2`.
215. **Patrouilleur allié :** ordres directs dans le moteur une fois arrivé, alors que les prompts demandent une coordination. À trancher.
216. **Textes fictifs restants :** le briefing les masque ; l'accueil, cinq descriptions de crise, l'écran des missions et la légende les gardent (garde-fou 1). Les retirer partout, ou non.
217. **Image de mission :** retirée du briefing, gardée sur la carte de mission.
218. **Départ bloqué :** le bouton est désactivé quand la flotte est invalide (avant : refus au clic, puis écran de composition).
219. **Pack V4 :** renvoyer l'archive (migration, autorité, atelier) avant de traiter sessions et éditeur ; un multijoueur entre ordinateurs demande en plus un service et un transport.
220. **Échéance d'un survol (alpha 0.1.0) :** portée à 120 s au moins pour laisser le temps du suivi, de l'appel et de l'identification, même en mode difficile (30 s). Garder, ou réserver la procédure au mode facile.
221. **Valeurs de la procédure d'interception :** suivi 6 s, réponse radio 10 s, identification à 14 unités pendant 4 s, fiabilité de l'appel 0,6. Valeurs de Claude, à régler en playtest.
222. **Survol dans la mission Baltique `c4` :** la procédure existe, mais aucune des trois missions de l'alpha ne contient de survol (A1-05). En ajouter un à `c4`, avec E-2D et chasseurs, ou attendre le contenu du profil Baltique.

### Demandes à garder en mémoire

- **Mode tutorat multijoueur (demande de Naully du 20 novembre 2026, pour plus tard) :** un instructeur rejoint la partie dans un mode spécial ; il joue l'adversaire et peut, à la demande, ajouter des unités ennemies ou alliées et déclencher des événements « aléatoires ». À concevoir avec le multijoueur (bouton grisé de l'accueil, 5.42). Point à trancher : le garde-fou 7 réserve aujourd'hui au futur mode animateur des données agrégées, alors qu'un instructeur qui joue l'adversaire voit la partie d'un joueur en direct.

### Absent de cette version

Niveaux de difficulté réglables, missions secondaires au choix, multijoueur, mode animateur, éditeur de formation, groupes aériens. Porte-avions : présent dans le catalogue et dans le groupe aéronaval (5.47), sans groupe aérien embarqué jouable.

## 14. Priorités recommandées

1. Faire jouer 5 à 8 personnes sur 3 scénarios, avec observation et entretien court : c'est le manque le plus important.
2. Mesurer le temps réel de décision et les erreurs de compréhension.
3. Rendre le tir plus décisif et corriger les défauts 1 à 7 à partir de ces observations.
4. Observer si le tutoriel suffit et si le conseil remplace la réflexion, puis ajouter les niveaux de difficulté.
5. Prévoir ensuite un mode animateur avec données agrégées et conforme au RGPD et à la nLPD.
6. Migrer vers la cible technique seulement quand la boucle de jeu est validée.
