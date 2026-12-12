# FOGLINE : dossier de l'alpha 0.1.0

État au 11 décembre 2026. Branche `alpha-0.1.0`, partie de `main` à la révision `668fa1b` (version 63, fusionnée le 4 décembre 2026).
Ce dossier distingue toujours **prévu**, **implémenté** et **testé**. Un test automatique n'est pas un playtest humain.

**Verdict court : A1 n'est pas validée.** Le jeu tourne de bout en bout sur les trois missions retenues, avec les deux pays, et une première version Windows portable existe. Mais plusieurs critères de sortie de A1 manquent (voir section 5) : le pays ne change que les noms, la mission Baltique n'a pas le contenu demandé, le rythme des crises dépasse la cible, l'éditeur n'existe pas, la version Windows n'a pas été lancée sous Windows et aucun playtest humain n'a eu lieu. A2 (coopération) n'est pas commencée.

## 1. Audit de l'existant

### 1.1 Dépôt, pile et commandes

| Élément | Constat |
|---|---|
| Dépôt | `otakuch/fogline`, branche `main`, révision `668fa1b` « Fusion de la version 63 dans main » (4 décembre 2026) |
| Pile | Une page HTML autonome (`proto/src.html`, assemblée par `proto/build.py`), JavaScript sans framework, MapLibre GL 4.7.1 et three.js r159 intégrés, milsymbol 3.0.5. Python 3 pour les générateurs, Node.js et Playwright/Chromium pour les tests |
| Assemblage | `cd proto && python3 build.py` écrit `index.html`, `proto/seuil-prototype.html` et `proto/t.html`. **Reproductible** : sur `main`, l'assemblage redonne `index.html` à l'octet près (aucun écart `git status`) |
| Tests | `proto/stress.js` (banc : invariants, stratégies, mécaniques isolées, clics au hasard), environ 60 scripts `ui*.js` à vrais clics, `navlab.js`. Liste obligatoire : section 8 de `CLAUDE.md` |
| Données | `proto/scenarios.json` (77 missions, généré par `gen_db.py`), `naval-catalogue.json`, `director-data.json`, `world-data.json` (extrait du pack V3 France–États-Unis rangé dans `data/world-v3/`), `data/bases/` (catalogues non branchés) |
| Ressources | `assets/` : polices locales (Inter, IBM Plex Mono), icônes Lucide, 13 silhouettes, illustrations, audio (pack V2, 4,9 Mo de dérivés Web). Aucune ressource n'est chargée depuis Internet à l'exécution |
| Sauvegarde | Un seul emplacement `localStorage` (`seuil.save`), manuel et automatique à chaque tour. Contient horloge, générateur, directeur, contacts, crises, ressources, caméra |
| Desktop | **Aucun avant ce lot.** Ajouté sur la branche : coque Electron dans `desktop/` (section 4) |
| Moteur | Pas de migration proposée : aucun blocage démontré. La page tient la boucle complète ; le coût d'une migration (moteur natif) ne se justifie pas avant les playtests |

### 1.2 Classement des fonctions par rapport à l'instruction maître V5 et à la demande alpha

Légende : **Opérationnel** (intégré à la simulation, parcouru par un test) · **Partiel** · **Absent** · **Non vérifié** (présent, sans preuve courante).

| Domaine | État | Constat vérifié |
|---|---|---|
| Boucle accueil → mission → pays → briefing → partie → crise → bilan | Opérationnel | `ui5.js`, `uiv63.js` (161 contrôles), matrice de 150 parties |
| Tokens, points d'action, monnaies diplomatiques | Opérationnel (retirés) | Retirés en version 51 ; le banc contrôle l'absence de `S.tokens` à chaque seconde (616 parties) |
| Allure lente unique | Opérationnel | 0,55 × vitesse de table pour toutes les unités (version 51) |
| Grille hexagonale | **Absent** | Carte continue ; cellules carrées pour l'estimation ASM. Écart majeur avec V5 |
| Vérité simulée / connaissance du joueur | Opérationnel | Symboles, conseil et carte ASM ne lisent pas `truth` ; contrôlé par plusieurs tests (`uiv52`, `uiv61`) |
| ASM : datum, carte thermique, 90 % ciblable | Opérationnel | 47 parties sur 50 atteignent la localisation ciblable dans la matrice ; seuils 89,9 / 90 / 89,96 % contrôlés par `uiv61.js` |
| Couche thermique locale | Partiel | Profondeur et couche par théâtre (version 50) ; pas de saison ni de stratification fine |
| Convoi humanitaire A → B, crise à 50 % des navires perdus | Opérationnel | 50 parties : 10 crises « convoi », toutes à 50 % de pertes ou plus, jamais deux ; aucune incohérence |
| SEAL embarqués sur navire de guerre seulement | Opérationnel | Règle `sofWar`, contrôlée par `uiv63.js` (commandos sur FREMM en France) |
| Pays France / États-Unis | **Partiel** | Classe, indicatif et capacités documentées changent ; **les valeurs de jeu sont identiques** (mesuré : mêmes types, défenses, munitions, aéronefs embarqués). V5 et la demande alpha exigent des capacités différentes |
| Pays sur les trois missions de l'alpha | Opérationnel (ce lot) | `c4` et `hc` reliés aux profils V3 `baltic_cables_cut_v1` et `convoy_humanitarian` |
| Directeur de crises (graine, préconditions, délais) | Opérationnel | Version 61 ; générateur propre sauvegardé |
| Rythme 4–6 crises, 120 s entre annonces | **Écart mesuré** | 107 parties sur 150 hors de 4–6 crises ; écart minimal entre deux ouvertures sous 120 s dans toutes les parties (scripts de mission + directeur) |
| Diplomatie demande → examen → accord → transit → arrivée | Partiel | Diplomatie à relations et soutiens ; la chaîne V3 n'est pas branchée |
| Survol inconnu : suivi, appel, identification avant interception | Opérationnel hors alpha (12/12) | Crise `incursion` : E-2D et chasseurs contrôlables dans les 13 missions à survol ; suivi par capteur aérien, appel radio, identification à vue, interception refusée avec motif tant qu'une étape manque (`proto/uiinc.js`). Aucune des trois missions de l'alpha n'a de survol (A1-05) ; pas de FIR ni d'espace souverain distincts |
| Terrestre / amphibie contrôlable | Absent | Unités terrestres fixes (peloton, batterie) ; profil amphibie déclaré indisponible |
| Cyber / guerre électronique comme états de jeu | Partiel | Brouillage, cyberattaque, services SAT/PNT/C2 dégradés ; pas de graphe de services ni de restauration détaillée |
| Interface QHD « Veille satellitaire » | Opérationnel, non vérifié par un humain | `uiv59` à `uiv63` ; captures QHD, 1440, 390, DPR 2, zooms jusqu'à 200 % |
| Libellés de maquette interdits | Opérationnel (ce lot) | « Exercice fictif », « Scénario fictif », « Fiche unité » absents ; la légende visible « Illustration d'ambiance » de la fenêtre de crise est retirée dans ce lot (l'image y est décorative, texte alternatif vide) |
| Pauses à causes séparées (solo) | Opérationnel | Raisons `brief`, `cw`, panneau d'unité, menu ; contrôlées par `uiv59`, `uiv62`, `uiv63` |
| Audio | Partiel | Pack V2 intégré, volumes par bus ; voix d'unités Fenrir (Kokoro, Apache 2.0) produites mais **non intégrées** ; licences Freesound à confirmer avant diffusion |
| Tutoriel avec « Passer » | Opérationnel, non vérifié par un humain | Tutoriel complet à vrais clics (`uit.js` FR 390 et EN 1440, 14 étapes, bilan atteint) ; bouton « Quitter le tutoriel » ; l'accueil propose aussi une nouvelle opération sans tutoriel |
| Sauvegarde / reprise | Opérationnel | 10 cycles × 6 couples mission/pays : état identique à la partie d'un trait, aucun doublon (ce lot) |
| Sauvegarde atomique, copie de secours, migrations | Absent | Un seul emplacement, écrasé ; version incompatible refusée sans migration |
| Sessions isolées (modèle, brouillon, révision, partie) | Absent | Une partie = l'état `S` en mémoire et un emplacement de sauvegarde |
| Éditeur minimal | **Absent** | Pack V4 jamais reçu (décision 219) |
| Coopération (A2) | **Absent** | Aucun réseau, aucune autorité de simulation |
| Version Windows installable | Partiel (ce lot) | Zip portable construit ; jamais lancé sous Windows ; pas d'installateur |

### 1.3 Défauts reproduits pendant l'audit

Voir `QA-MATRICE.md`, section 4, pour la fiche complète de chaque anomalie (build, machine, mission, pays, graine, étapes, attendu, observé, gravité).

- **FL-A1-001 (P1)** : le pays ne change pas les capacités. Bloque le critère « le pays change unités et capacités ».
- **FL-A1-002 (P2)** : à graine égale, le résultat dépend du pays alors que les valeurs de jeu sont identiques (seuls les identifiants changent). Effet de bord d'un tri ou d'un départage par identifiant ; à localiser.
- **FL-A1-003 (P1)** : rythme des crises hors de la cible V5 (jusqu'à 13 crises, ouvertures à moins de 120 s).
- **FL-A1-004 (P1)** : la mission Baltique `c4` ne contient ni incident de câble, ni survol non identifié, ni soutien diplomatique : seulement brouillage, cyber et désinformation.
- **FL-A1-009 (P3, outillage)** : `v56speed.js` attend l'événement `load` de la page ouverte depuis le disque et échoue au bout de 30 s ; avec `domcontentloaded`, le test passe. Outil à corriger, pas le jeu.
- **FL-A1-005 (P2)** : stratégie « offensive » (tir sans vérifier) : seuil 1 franchi dans 40 à 100 % des parties, ce qui est voulu ; mais sur `c4` elle réussit encore 60 % des parties. À relire avec des joueurs.

### 1.4 Systèmes examinés, preuves courantes (11 décembre 2026)

| Système | Constat | Preuve rejouée sur cette branche |
|---|---|---|
| Simulation | `step(dt)` dans `src.html`, hasard unique `R()` à graine, directeur avec son propre générateur sauvegardé | `stress.js inv` : 616 parties finies, 0 non reproductible |
| Rendu | Canevas 2D (unités, zones), MapLibre (terre, frontières), three.js (globe, vue semi-3D) ; le rendu ne modifie pas l'état | `uiv57` à `uiv63` ; l'interpolation est rendue après dessin (version 56) |
| Commandes | Une seule source d'actions (`crisisActions`, `shipActions`, `unitCmds`) lue par l'interface, le conseil et les scripts ; refus avec motif | `uife.js` (ordre impossible refusé avec le motif du jeu), clics au hasard 53 900 sans blocage |
| Persistance | Un emplacement `localStorage`, version 1, sans copie de secours ni migration | `tools/alpha/saveload.js` : 6 couples × 10 cycles identiques à la partie d'un trait |
| Horloge | Pas fixe de 1/60 s ; vitesse et fluidité sans effet sur le résultat | `v56speed.js` : `c1` et `asw` identiques à ×¼, ×1, ×4 et en images irrégulières (`hc` non terminé dans le temps imparti) |
| Collisions | Grille de navigation d'une unité de carte tirée des côtes affichées | `colm.js 3 2` (26 scénarios × 2) : 0 relevé sur la terre affichée sur 76 440 (nos navires) et 973 427 (autres) ; 4 paires de navires superposées sur 69 039 ; 2 de nos navires immobiles 3 s avec une route (`i9`, `g4`) |
| Connaissance des contacts | Étapes détecté / classé / identifié, estimation par preuves, présomption sans effet sur l'estimation ; aucune lecture de `truth` hors bilan | `uiv41`, `uiv48`, `uiv52`, `uiv61` (même affichage quand la vérité change) |
| Sessions | Une partie = l'état `S` en mémoire et un emplacement ; pas de modèle, brouillon, révision ni session isolée ; aucun réseau | Lecture du code ; aucune fonction à tester |

### 1.5 Lecture par couche : interface visible, simulation effective, donnée préparatoire

Un bouton ou un fichier n'est pas compté comme fonction jouable : seule la colonne « simulation » le prouve.

| Fonction | Interface visible | Simulation effective | Donnée préparatoire seulement |
|---|---|---|---|
| Choix du pays FR/US | Oui (briefing) | Classe, nom, indicatif changent ; valeurs de combat identiques | Capacités du catalogue V3 (`data/world-v3/`) non appliquées |
| Diplomatie | Onglet Coalition, demandes | Relations, cohésion, soutiens, canal adverse | Chaîne V3 demande → transit → arrivée, zones contestées |
| Crises Baltique | Mission `c4` | Brouillage, cyber, désinformation | Câble, survol, GNSS, pipeline du catalogue `data/scenarios/` |
| Profondeur de jeu | Aucune | Aucune | `mecaniques_profondeur_v2.json` (ressources, services, arcs) |
| Cinq bases | Aucune | Aucune | `data/bases/` (191 identifiants contrôlés par `validate.js`) |
| Catalogue naval | Bouton retiré | Allocation et profils utilisés au lancement | 26 fiches (`naval-catalogue.json`) |
| Campagne, multijoueur | Boutons grisés | Aucune | Aucune |
| Éditeur | Aucune | Aucune | Prompt V4 seul ; pack jamais reçu |
| Voix d'unités | Aucune | Aucune | Pack Fenrir hors dépôt |
| Coque Windows | Fenêtre Electron | Même page, solo hors ligne | Installateur non construit |

### 1.6 Dépendances

Exécution : aucune dépendance réseau ; bibliothèques intégrées à la page (`proto/vendor/` : MapLibre GL 4.7.1 BSD-3, three.js r159 MIT ; milsymbol 3.0.5 MIT). Outillage : Python 3 (Pillow pour les dérivés d'images), Node.js 22, Playwright 1.63 avec Chromium (pas de `package.json` à la racine : Playwright est installé hors dépôt). Desktop : Electron 45.7.0 et electron-builder 26.18.0 (`desktop/package-lock.json`). Ressources servies à côté de la page : audio 49 Mo d'origine (dérivés Web 4,9 Mo), crises 26 Mo, missions 19 Mo, polices 1 Mo.

### 1.7 Migration de moteur

Aucune proposée. Aucun blocage démontré : boucle complète, collisions et horloge tiennent leurs contrôles. Les limites relevées (grille hexagonale, sessions, coopération) sont du travail de conception dans la pile actuelle, pas une impossibilité de la pile. Une migration ne se discute qu'avec une mesure de performance en QHD sur une vraie carte graphique (jamais faite) ou un besoin réseau démontré pour A2.

## 2. Jalons

### A1 — Alpha solo fermée (en cours, non validée)

Version Windows desktop jouable de bout en bout : trois missions, France et États-Unis, sauvegarde/reprise, crises, diplomatie minimale, interface cohérente, audio utile, éditeur minimal ; sessions isolées et modèle qui prépare la coopération.

### A2 — Alpha coopérative (non commencée)

Simulation partagée, invitations privées, rôles, pause partagée à baux de 30 s, reconnexion sans duplication. Validation sur deux clients réels, puis jusqu'à huit. **A2 n'est pas livrée avec A1** et ne sera pas annoncée tant que les preuves réseau manquent.

### Hors périmètre immédiat

PvP, catalogue mondial exhaustif, tous les théâtres, intégrations Steam facultatives (cloud, succès, lobby, manette).

### Versions

| Build | Révision | Date | Périmètre | Limites |
|---|---|---|---|---|
| `0.1.0-alpha.1` | branche `alpha-0.1.0` (voir `NOTES-TESTEURS-0.1.0-alpha.1.md`) | 11 décembre 2026 | Build interne de test : trois missions, deux pays, version Windows portable | Pas un build testeur A1 : critères de sortie non remplis |

La version figure à l'accueil et dans le menu de partie (`FOGLINE 0.1.0-alpha.1`), lue dans `proto/BUILD.json` par `build.py`.

## 3. Périmètre jouable de l'alpha

| Profil | Mission retenue | Ce qui existe | Ce qui manque pour A1 |
|---|---|---|---|
| Baltique | `c4` « Baltique connectée » (Europe du Nord) | Brouillage, cyber, désinformation, drone, LCS ; FR/US | Câble ou service portuaire, trafic neutre visible, survol non identifié, soutien diplomatique, séquence terrestre/amphibie ; contenu du profil V3 `baltic_cables_cut_v1` non porté dans le scénario |
| Atlantique | `asw` « Chasse en eaux profondes » | Chasse ASM complète : datum, carte thermique, 90 %, bouées actives/passives, sonar trempé, torpille conditionnelle, faux contacts biologiques/épaves ; FR/US | Capacités françaises réelles (FREMM, NH90, Atlantique 2) ; MAD selon équipement |
| Corridor humanitaire | `hc` « Convoi humanitaire » (golfe de Guinée) | Convoi autonome A → B, crise unique à 50 %, essaims de drones, secours, batterie et défense rapprochée ; FR/US (ce lot) | Capacités françaises réelles ; vérifier l'interception à distance des hélicoptères selon équipement |

Durée mesurée par les scripts (temps simulé) : `c4` 11 min, `asw` 9,5 min, `hc` 15,5 min. La cible de 20 à 30 minutes reste une hypothèse à tester avec des joueurs ; elle n'est pas atteinte en temps simulé à ×1.

## 4. Travaux réalisés dans ce lot (implémentés et testés)

1. **France sur les trois missions** : `tools/world/engine-map.json` relie `c4` et `hc` aux profils V3 ; `uiv63.js` adapté (161/161).
2. **Version affichée** : `proto/BUILD.json` → constante `FBUILD`, affichée à l'accueil et dans le menu.
3. **Libellé « Illustration d'ambiance » retiré** de la fenêtre de crise (instruction V5) ; `uiv51.js` adapté.
4. **Coque desktop** `desktop/` : Electron 45.7.0, protocole `app://` servant la page et ses ressources depuis le paquet, toute requête externe refusée, permissions refusées, une seule instance, F11 plein écran, sauvegarde dans le profil utilisateur (`%APPDATA%\FOGLINE`). `npm run dist:win` produit `FOGLINE-0.1.0-alpha.1-win-x64.zip`.
5. **Outils de QA alpha** (`tools/alpha/`) : `matrix.js` (mission × pays × graine × stratégie par le vrai lancement), `summarize.py`, `saveload.js` (10 cycles), `desktop/smoke.js` (lancement de la coque).

## 5. Critères de sortie A1 et état

| Critère | État | Preuve ou blocage |
|---|---|---|
| Trois missions × deux pays, du lancement au débriefing, sans commande de débogage | Partiel | Scripts : 150 parties finies, 0 erreur. Parcours à vrais clics : briefing et départ des trois missions dans les deux pays (`uiv63`) ; aucun parcours manuel complet jusqu'au bilan dans chaque couple |
| Le pays change unités et capacités | **Échoué** | FL-A1-001 |
| Systèmes annoncés intégrés | Partiel | Diplomatie V3, terrestre/amphibie, éditeur absents |
| Installation propre, solo hors ligne | Partiel | Coque testée sous Linux (10/10) ; **jamais lancée sous Windows** |
| Reprise | Réussi (scripts) | 10 cycles × 6 couples ; relance de la coque : même horloge |
| Tutoriel | Réussi (vrais clics, sans humain) | `uit.js` FR 390 et EN 1440 : 14 étapes, bilan atteint, aucun texte manquant |
| Éditeur minimal | **Échoué** | Absent |
| Aucun P0/P1 ouvert | **Échoué** | FL-A1-001, 003, 004 ouverts |
| Playtests humains | **Non réalisé** | Protocole prêt : `PROTOCOLE-PLAYTEST.md` |

**Prochain correctif conseillé** : FL-A1-001 (capacités par pays dans le moteur), car il conditionne l'équilibrage des deux pays ; puis le contenu Baltique (FL-A1-004) et le réglage du rythme (FL-A1-003).

## 6. Décisions qui reviennent à Naully

1. **Capacités par pays (décision 212, rouverte par la demande alpha)** : la demande dit « le pays change unités et capacités, pas seulement les noms ». Je propose de le trancher ainsi : capacités absentes du catalogue V3 retirées du moteur (exemple : défense aérienne de zone), valeurs de jeu propres par classe. Cela change l'équilibre de la France.
2. **Rythme des crises** : les scripts de mission imposent déjà des crises ; tenir 4–6 crises et 120 s demande de raccourcir les scripts ou de compter les crises scriptées dans le plafond du directeur.
3. **Grille hexagonale** : l'invariant V5 impose une grille hexagonale ; le jeu est continu. C'est un chantier de moteur (navigation, portées, affichage) à planifier ou à reporter explicitement après A1.
4. **Éditeur et sessions** : le pack V4 n'a jamais été reçu (décision 219). Le renvoyer, ou valider un éditeur minimal conçu sans lui.
5. **Installateur** : zip portable pour l'alpha fermée, ou installateur NSIS (demande Wine ou une machine Windows pour la construction).
