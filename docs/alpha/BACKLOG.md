# FOGLINE : backlog de l'alpha

Priorités : **P0** bloque la diffusion · **P1** critère de sortie du jalon · **P2** gêne ou dette · **P3** confort.
Tailles estimées : S (≤ 1 jour), M (2–4 jours), L (1–2 semaines), XL (> 2 semaines). Aucune date n'est fixée avant les premiers playtests.
État : ✓ fait et testé dans ce lot · ◐ partiel · ○ à faire.

Ordre conseillé : baseline reproductible → première mission solo complète, sauvegarde et débriefing → sous-marin, crises, diplomatie → trois missions et pays, interface, audio → éditeur, export desktop, QA A1 → réseau, permissions, QA A2.

## A1 — Alpha solo fermée

| Id | Résultat pour le joueur | Dépend de | Prio | Taille | Test d'acceptation | État |
|---|---|---|---|---|---|---|
| A1-01 | Le build est reproductible et versionné ; la version s'affiche à l'accueil et dans le menu | — | P1 | S | `build.py` redonne `index.html` à l'octet ; `.fl-build` affiche `BUILD.json` | ✓ |
| A1-02 | Les trois missions de l'alpha se jouent en France et aux États-Unis | — | P1 | S | `uiv63.js` : `c4`, `asw`, `hc` proposent FR et la retiennent | ✓ |
| A1-03 | Le pays change réellement les unités et leurs capacités (FREMM, NH90, Atlantique 2, commandos…), sans égalité de performances | Décision 212 | P1 | L | Matrice : empreinte des unités FR ≠ US ; capacité absente → ordre refusé avec motif ; 5 graines × 3 missions × 2 pays jouables par la référence | ○ |
| A1-04 | Le résultat d'une partie ne dépend pas de l'indicatif des unités | — | P2 | M | Même flotte, identifiants renommés, même graine → même score, mêmes crises | ○ |
| A1-05 | Baltique : protéger un câble ou un service portuaire au milieu d'un trafic neutre, gérer un survol non identifié (suivi, appel, identification avant interception) et obtenir un soutien diplomatique | A1-03 | P1 | L | Scénario `c4` (ou nouveau) : crises `seabed`/`sabotage`, `incursion`, demande de soutien ; objectifs vérifiables ; graines × 2 pays jouables. 12/12 : procédure d'interception du survol codée et testée (`uiinc.js`), reste à placer un survol dans `c4` | ◐ |
| A1-06 | Séquence terrestre/amphibie contrôlable en Baltique (départ valide, déplacement, objectif, résultat observable) | A1-05 | P2 | L | Unité débarquée depuis un bâtiment compatible ; trajet terre validé ; objectif atteint ou refus motivé | ○ |
| A1-07 | Rythme des crises conforme au réglage V5 à tester : ≤ 2 majeures, 1 mineure, 1 information ouvertes ; 120 s simulées entre annonces ; 4 à 6 crises par mission | Décision 2 du dossier | P1 | M | `summarize.py` : 0 partie hors 4–6 ; écart minimal ≥ 120 s ; objectif principal toujours réalisable (omniscient ≥ 80 %) | ○ |
| A1-08 | Diplomatie minimale à chaîne visible : demande → examen → accord/refus → transit → arrivée valide ; réserves finies ; aucun renfort doublé par clic ; persistance après sauvegarde | — | P1 | L | Test : deux clics → une demande ; refus motivé ; arrivée après transit ; sauvegarde pendant le transit → même arrivée | ◐ |
| A1-09 | Sauvegarde fiable : écriture atomique, copie de secours, migration testée sans détruire l'ancien fichier, emplacements multiples | — | P1 | M | Coupure simulée pendant l'écriture → ancien fichier intact ; fichier de version N−1 migré ; 10 cycles sans dérive (déjà ✓ pour la dérive) | ◐ |
| A1-10 | Sessions isolées : identifiants, sauvegardes et journal propres à chaque partie ; modèle de données qui sépare modèle, brouillon, révision publiée et partie | — | P1 | M | Deux parties successives ne partagent ni état ni journal ; schéma documenté et compatible avec A2 | ○ |
| A1-11 | Éditeur minimal : dupliquer une mission, modifier moyens/objectifs/crises, valider, publier une révision immuable, tester en session séparée sans toucher la source ; import/export JSON borné | Pack V4 ou décision 4 | P1 | XL | Mission dupliquée jouable ; références, cycles, capacités, pays, fonds et collisions initiales contrôlés ; import invalide refusé ; aucun code exécuté | ○ |
| A1-12 | Version Windows installable et lancée hors ligne | — | P1 | M | Sur Windows 10/11 : décompression, lancement, partie, sauvegarde, fermeture, relance, reprise ; fenêtré/plein écran (F11), redimensionnement, Alt-Tab, DPI 100/150/200 % | ◐ (zip construit, essai Linux 10/10) |
| A1-13 | Installateur (NSIS) avec raccourci et désinstallation qui garde les sauvegardes | A1-12 | P2 | S | Installation, désinstallation, réinstallation : sauvegarde conservée | ○ |
| A1-14 | Libellés de maquette absents (« Exercice fictif », « Scénario fictif », « Fiche unité », « Illustration ») | — | P2 | S | `uiv63.js` (mentions) ; `uiv51.js` (légende de la fenêtre de crise) | ✓ |
| A1-15 | Voix des unités (Fenrir, Kokoro, Apache 2.0) sur sélection et ordres, avec bus « voix », simultanéité limitée et licence documentée | — | P2 | M | Événement de sélection → une réplique ; jamais de réplique sur un contact caché ; volume voix à 0 → silence | ○ |
| A1-16 | Licences audio confirmées (Freesound kyles 452454, thaighaudio 349689, dergraph 832122, cloyen 800349) | — | P1 | S | Crédits et licences vérifiés dans `SOUND-CREDITS.md` | ○ |
| A1-17 | Briefing : durée affichée en minutes jouées, textes `asw` adaptés au pays (« destroyer » en France) | A1-03 | P3 | S | Texte du briefing FR sans classe américaine | ○ |
| A1-18 | Grille hexagonale dans les modes de jeu (positions, déplacements, portées, durées cohérents ; zoom sans effet sur les règles) | Décision 3 | P1 (V5) | XL | Banc de navigation et de portée sur grille ; `navlab.js` adapté ; aucune régression de collision | ○ |
| A1-19 | Parcours manuel complet jusqu'au bilan dans chaque couple mission/pays, avec captures QHD | A1-03, A1-05 | P1 | M | 6 parcours documentés, captures relues | ○ |
| A1-20 | Playtests humains (3 à 5 nouveaux joueurs) | Build A1 candidat | P1 | M | `PROTOCOLE-PLAYTEST.md` appliqué ; rapport ; anomalies classées | ○ |
| A1-21 | Mesure de performance : 60 images/s visées en QHD sur une machine déclarée | A1-12 | P1 | S | Temps de trame, CPU/GPU, mémoire, chargement mesurés sous Windows sur une machine nommée | ○ |
| A1-22 | Matrice automatisée et 10 cycles de sauvegarde intégrés aux tests obligatoires | — | P2 | S | `tools/alpha/matrix.js`, `saveload.js` documentés dans `CLAUDE.md` | ✓ |

## A2 — Alpha coopérative (après A1)

| Id | Résultat pour le joueur | Dépend de | Prio | Taille | Test d'acceptation | État |
|---|---|---|---|---|---|---|
| A2-01 | Autorité de simulation unique qui valide droits, intentions, doublons et révisions ; aucun client ordinaire ne reçoit la vérité cachée ni la graine | A1-10 | P1 | XL | Client modifié qui demande la vérité → refus ; ordre en double → un seul effet | ○ |
| A2-02 | Invitation privée, une coalition, un pays par session | A2-01 | P1 | L | Lien d'invitation à usage limité ; pays fixé à la création | ○ |
| A2-03 | Rôles commandement/naval/aérien/terrestre/cyber/diplomatie/observateur/instructeur ; hôte ≠ instructeur ; l'observateur ne commande pas | A2-01 | P1 | L | Ordre hors rôle refusé avec motif | ○ |
| A2-04 | Pause partagée annoncée, causes séparées, baux serveur de 30 s renouvelables pour les menus ; déconnexion libère la cause du joueur | A2-01 | P1 | M | Menu ouvert puis client coupé → reprise après expiration du bail ; autres pauses conservées ; aucun rattrapage | ○ |
| A2-05 | Reconnexion sans duplication ni rattrapage temporel | A2-01 | P1 | M | Coupure de 10 s → mêmes unités, même horloge serveur | ○ |
| A2-06 | Validation réseau : 2 clients réels, puis jusqu'à 8 ; latence, pertes, ordres concurrents, accès interdits, fuite d'information | A2-01 à 05 | P1 | L | Rapport par nombre de clients ; deux clients ne valident pas huit | ○ |

## Reporté après l'alpha

PvP ; catalogue mondial ; autres théâtres et pays ; intégrations Steam facultatives (cloud, succès, lobby, manette) ; mode animateur à données agrégées ; groupes aériens embarqués jouables.
