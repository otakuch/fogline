# FOGLINE : matrice QA de l'alpha 0.1.0

Campagne du 11 décembre 2026, branche `alpha-0.1.0`, machine : conteneur Linux x64 (Chromium de Playwright 1.63, Node 22, Python 3.13), sans carte graphique. Pièces brutes : `resultats/`.

**À lire avant les chiffres :** ce sont des tests automatiques et des parcours à vrais clics joués par des scripts. Ils prouvent que le jeu tourne, reste cohérent et ne se bloque pas. Ils ne disent rien du plaisir, de la compréhension ni de la difficulté perçue. **Aucun playtest humain n'a eu lieu** (protocole : `PROTOCOLE-PLAYTEST.md`). Les résultats des versions précédentes ne valident pas ce build.

## 1. Matrice mission × pays × graine × mode

| Axe | Valeurs couvertes | Non couvert |
|---|---|---|
| Missions | `c4` Baltique, `asw` Atlantique, `hc` corridor humanitaire (+ 77 missions au banc, États-Unis) | — |
| Pays | France, États-Unis | — |
| Graines | 5 par couple mission/pays et par stratégie (30 configurations × 5 stratégies = 150 parties) | — |
| Modes | Temps réel par la boucle du moteur (pas fixe 0,1 s) ; niveau Complet | Semi-réel et tour par tour non rejoués dans ce lot |
| Résolutions | 2560 × 1440, 1920 × 1080, 1440 × 900, 1280 × 720 DPR 2, 390 × 844 (`uiv62`, `uiv63`) | Écran QHD réel, échelle Windows réelle |
| Version | `0.1.0-alpha.1` (branche) | Build Windows lancé sous Windows |

## 2. Résultats

| Passe | Commande | Résultat | Statut |
|---|---|---|---|
| Assemblage reproductible | `python3 proto/build.py` sur `main` | `index.html` identique à l'octet | Réussi |
| Invariants (bornes, terres, NaN, jetons absents, reproductibilité) | `stress.js 2 inv` | 616 parties finies, 0 non déterministe ; signalements « crise ouverte > 8 tours » (`ghost`, `sabotage`, `sub`) déjà connus depuis la version 54 | Réussi, avec signalement connu |
| Stratégies (77 missions × 2 graines, États-Unis) | `stress.js 2 exploit` | Référence 762 et 79 %, omniscient 827 et 94 %, tir sans vérifier 430 et 24 % (seuil 1 dans 56 %), aucun ordre 265 et 3 %, aucune force 230 et 0 % ; identique à la version 61 : moteur inchangé | Réussi |
| Mécaniques isolées | `stress.js 2 labo` | Bouées actives localisent 6/8, passives 3/8 ; torpille 83 %, 74 % si alerté ; batterie 0,5 coup reçu contre 6 sans | Réussi |
| Clics au hasard | `stress.js 2 monkey` | 53 900 clics, 0 blocage, 0 texte manquant, 0 erreur de page | Réussi |
| Matrice alpha | `tools/alpha/matrix.js 5` | 150 parties finies, 0 erreur ; détail section 3 | Réussi (scripts) |
| Sauvegarde : 10 cycles pendant mouvement, analyse sonar, convoi en route | `tools/alpha/saveload.js` | 6/6 : état final identique à la partie jouée d'un trait, aucun écart après chargement, aucun doublon d'unité ni de crise | Réussi |
| Briefing, pays, départ unique, reprise | `uiv63.js` | 161/161 (dont `c4` et `hc` en France) | Réussi |
| Panneau de commandement, pauses | `uiv62.js` | 55/55 | Réussi |
| Directeur, carte ASM 90 %, silhouettes | `uiv61.js` | 84/84 | Réussi |
| Fenêtre de crise, allure unique, SEAL embarqués | `uiv51.js` | 53/53 après correction du contrôle (voir FL-A1-006) | Réussi |
| Convoi humanitaire, bouées, couche | `uiv50.js` | 53/53 | Réussi |
| Parcours complet à vrais clics, mobile | `ui5.js` | Aucun texte manquant, aucune erreur | Réussi |
| Tutoriel complet | `uit.js fr 390`, `uit.js en 1440` | 14 étapes, bilan atteint (946 points, 3 étoiles), aucune erreur | Réussi |
| Menu de partie | `uimenu.js` | FR 1440 et EN 390 conformes, aucune erreur | Réussi |
| Coque desktop | `xvfb-run -a node desktop/smoke.js` | 10/10 sous Linux : titre, version, ressources `app://`, requête externe refusée, polices locales, partie FR, sauvegarde, relance, reprise à la même horloge, aucune requête réseau | Réussi sous Linux ; **non testé sous Windows** |
| Performance QHD 60 images/s | — | — | **Non testé** (pas de machine déclarée ni de GPU) |
| Audio à l'oreille, synchronisation | — | — | **Non testé** |
| Installation propre Windows, Alt-Tab, DPI, plein écran | — | — | **Non testé** |
| Éditeur | — | Absent | **Non testé** |
| Coopération (A2) | — | Absent | **Non testé** |
| Playtests humains | — | — | **Non réalisé** |

## 3. Matrice alpha : mission × pays × stratégie (5 graines chacune)

Stratégies : **référence** (vérifie puis décide), **prudence** (ne tire jamais), **offensive** (posture Engager, tire sans vérifier), **conseil** (ne suit que le conseil affiché, comme un débutant), **inaction** (aucun ordre).

| Mission | Pays | Référence | Prudence | Offensive | Conseil | Inaction |
|---|---|---|---|---|---|---|
| `c4` | US | 100 % · 820 | 100 % · 820 | 60 % · 523 · seuil 1 40 % | 100 % · 799 | 0 % · 237 |
| `c4` | FR | 100 % · 820 | 100 % · 820 | 60 % · 523 · seuil 1 40 % | 100 % · 800 | 0 % · 237 |
| `asw` | US | 80 % · 713 | 80 % · 720 | 0 % · 250 · seuil 1 100 % | 100 % · 760 | 0 % · 380 |
| `asw` | FR | 100 % · 884 | 100 % · 862 | 20 % · 355 · seuil 1 80 % | 100 % · 715 | 0 % · 380 |
| `hc` | US | 100 % · 830 | 100 % · 830 | 0 % · 250 · seuil 1 100 % | 100 % · 777 | 0 % · 279 |
| `hc` | FR | 100 % · 818 | 100 % · 815 | 0 % · 250 · seuil 1 100 % | 100 % · 792 | 0 % · 279 |

Réussite · score moyen. Tableau complet (objectifs, crises, pertes, tension, durées) : `resultats/matrix.md`.

**Lecture :**
- Inaction et tir sans vérifier échouent presque partout : la destruction ne paie pas, l'inaction non plus. C'est conforme à V5.
- La référence et le conseil réussissent 80 à 100 % : au-dessus de l'ancienne cible de 50 à 70 % ; V5 demande de ne pas viser 50 % artificiellement. Seuls des joueurs diront si c'est trop facile.
- Le conseil seul réussit toutes les parties : suivre le bouton sans réfléchir suffit encore (défaut 12 connu).
- Aucune unité perdue dans ces 150 parties.

**Règles contrôlées dans la matrice :**
- Convoi : 50 parties ; 10 crises « convoi », toutes à 50 % de navires perdus ou plus (3/6 au moins), jamais deux dans une partie, jamais sous le seuil : **0 incohérence**. Le seuil exact (3 sur 6) et les dégâts sans perte ne sont pas isolés ici ; ils le sont dans `uiv50.js`.
- ASM : localisation ciblable (≥ 90 %) atteinte dans 47 parties sur 50 ; confiance maximale moyenne 0,96.
- Rythme : 2 à 13 crises par partie, 107 parties sur 150 hors de 4–6 ; écart minimal entre deux ouvertures de 0 à 60 s, sous 120 s dans les 150 parties (FL-A1-003).
- Pays : empreinte de départ (type, position, défense, munitions) identique en France et aux États-Unis dans les 75 paires ; résultat pourtant différent dans 36 paires sur 75 (FL-A1-001, FL-A1-002).

## 4. Anomalies

| Id | Gravité | Build | Machine/OS | Mission · pays · mode · graine | Reproduction | Attendu | Observé | Preuve | État |
|---|---|---|---|---|---|---|---|---|---|
| FL-A1-001 | P1 | 0.1.0-alpha.1 | Linux, Chromium | `asw` · FR et US · temps réel · 59 | Lancer `asw` en France puis aux États-Unis avec la même graine ; comparer les unités | Classes et capacités françaises (FREMM, NH90, Atlantique 2) avec leurs valeurs | Seuls les identifiants changent (`FREMM-1` garde `cls: arleigh_burke`, 2 MH-60R, mêmes stocks) | `matrix.md` (empreintes identiques 75/75) | Ouvert, décision 212 |
| FL-A1-002 | P2 | 0.1.0-alpha.1 | Linux, Chromium | `asw`, `hc` · FR/US · temps réel · 20, 37, 54… | Même graine, même stratégie, pays différent | Même partie (valeurs identiques) | Score et crises différents dans 36 paires sur 75 | `matrix.json` | Ouvert |
| FL-A1-003 | P1 | 0.1.0-alpha.1 | Linux, Chromium | `hc` · FR/US · toutes graines | `matrix.js 5 hc` | 4 à 6 crises, 120 s entre annonces | 11 crises en moyenne, ouvertures à moins de 120 s | `matrix.md` | Ouvert |
| FL-A1-004 | P1 | 0.1.0-alpha.1 | — | `c4` | Lire le scénario | Câble/service portuaire, trafic neutre, survol non identifié, soutien diplomatique | Brouillage, cyber, désinformation seulement | `scenarios.json` (`c4.script`) | Ouvert |
| FL-A1-005 | P2 | 0.1.0-alpha.1 | Linux, Chromium | `c4` · FR/US · offensive | `matrix.js 5 c4` | La stratégie qui tire sans vérifier échoue | 60 % de réussite malgré 40 % de seuil 1 | `matrix.md` | À observer en playtest |
| FL-A1-006 | P3 | 0.1.0-alpha.1 | Linux, Chromium | Fenêtre de crise | `uiv51.js` | Pas de libellé « Illustration » (V5) | Libellé visible « Illustration d'ambiance » | `ui-parcours.txt` | **Corrigé** dans ce lot, retesté (53/53) |
| FL-A1-007 | P1 | 0.1.0-alpha.1 | Windows | — | Lancer le zip sous Windows | Lancement, partie, sauvegarde, relance | Jamais essayé | — | Ouvert (test à faire) |
| FL-A1-008 | P3 | 0.1.0-alpha.1 | Linux, Xvfb | Coque desktop | `xvfb-run -a node desktop/smoke.js` | Aucune connexion sortante | Le processus principal d'Electron tente de joindre `redirector.gvt1.com` (composant Chromium), malgré `disable-component-update` ; la page n'émet aucune requête et le jeu fonctionne sans réseau | Journal du proxy pendant l'essai | Ouvert (vérifier sous Windows avec un moniteur réseau) |

Aucun P0 constaté dans les passes exécutées. Les passes non exécutées (Windows, performance, audio, humains) peuvent en cacher.
