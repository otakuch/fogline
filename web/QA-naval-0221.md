# FOGLINE — Revue de sortie du lot naval v0.22.1

28 décembre 2026 — Référence testée : main `f01f3118d7775d35ab03e135c4f6be9a7c6290eb`. Aucun changement de simulation. Décision : **GO conditionnel pour développer d'autres mécaniques ; NO-GO pour certifier le combat naval complet ou diffuser une version stable Steam.** Garder les règles validées comme référence de non-régression.

## Environnement et preuves
Linux x86_64, AMD EPYC 9V74, Node 24.24.0, Godot 4.8 headless. Les six fichiers de la distribution web publiés (`index.html`, `web/boot.js`, `web/parity-patches.js`, `web/parity-ui.js`, `web/parity.css`, `native/alpha2/index.html`) ont été téléchargés depuis GitHub Pages et comparés octet pour octet aux fichiers testés : 6/6 identiques. Ce contrôle HTTP ne constitue pas un playtest dans le navigateur. Le binaire Chromium et Xvfb sont absents ; pas de rendu physique ni mesure FPS. Les tests Godot de logique/UI utilisent le viewport QHD déclaré (2560×1440) en headless, sans vérification visuelle.

- 14 suites de régression moteur natives réussies, dont 11 à résultat chiffré (435/435 assertions), 3 parcours affirmatifs (formation, secours FR/US, inaction). Les assertions se recoupent : ne pas les additionner aux parcours pour produire un indicateur arbitraire.
- 6 suites Godot headless : 132/132 contrôles (caméra, immersion, rejeu, réalisme naval, Silent Waters et Spectrum). Avertissement de deux instances ObjectDB non libérées à la fermeture de test Silent Waters ; à investiguer.
- 53/53 contrôles VM web (37 existants + 16 supplémentaires : déviation entrante/sortante et échec, ressources, impact non confirmé et avaries FR/US). Les tirs EW sont des fixtures contrôlées du vrai résolveur, pas des événements spontanés, ni une validation UI.
- 18 parties complètes convoi (hc), 8 parcours ASM/C4 sur moteur natif. Aucun blocage observé. Les quatre premiers scripts convoi ont terminé leurs assertions mais échoué à écrire les fichiers de résultat (répertoire de sortie absent) ; répertoire créé, 4/4 retests terminés sans erreur.

## Résultat des parties convoi — FR et US, graines 101/102/103
| Politique simulée | Victoires | Arrivés par partie | Pertes par partie | Interceptions |
|---|---:|---:|---:|---:|
| Sans autorisation défensive | 0/6 | 4/6 | 2 | 0 |
| Défense autorisée | 6/6 | 6/6 | 0 | 60 |
| Défense avec règles strictes | 6/6 | 6/6 | 0 | 64 |

124 interceptions sur 124 engagements observés dans ce lot ; ce n'est pas une probabilité générale. Le système répond aux décisions mais ces résultats trop uniformes réclament une matrice plus large et un contrôle de diversité des scénarios, pas une modification arbitraire des probabilités. PHARE : FR et US, victoire 5/5 objectifs, 6/6 arrivés, score 706 ; formation périmètre FR 101, victoire 5/5, score 756 ; inaction, secours échoué et coque dégradée.

## ASM/C4
| Mission | Graine | FR | US |
|---|---:|---|---|
| ASM | 101 | victoire 6/7 | victoire 6/7 |
| ASM | 102 | défaite 6/8 | défaite 6/8 |
| C4 | 101 | victoire 4/5 | victoire 4/5 |
| C4 | 102 | défaite 2/5 | défaite 2/5 |

La classification et le seuil 90 %, le profil local, la fraîcheur des données, l'immersion et les contrôles de profondeur réussissent les tests. Les stratégies publiques évaluées ne gagnent pas la graine 102 ; cela ne prouve pas une mission impossible. Les résultats France/États-Unis sont identiques dans cette matrice : vérifier à terme la différenciation des forces.

## Registre ouvert
- Naval-QA-01 : équilibrage défense, 124/124 interceptés dans la matrice ; élargir les situations et vérifier la variété. Pas de P1 démontré.
- Naval-QA-02 : équilibre ASM/C4 graine 102 ; rechercher une solution au moyen d'ordres disponibles, sans révéler la vérité ; pas de P1 démontré.
- Naval-QA-03 : EW activée en partie convoi mais aucun effet EW naturel dans le parcours FR 101 ; vérifier scénarios de combat naturels en plus des fixtures.
- Naval-QA-04 : QHD rendu, 60 FPS sur GPU déclaré, audio audible, réel parcours de clics/drag et sauvegarde/reprise pendant combat non validés le 28/12. Portage web n'est pas une parité visuelle Godot complète ; débrief PHARE web encore distinct du suivi des objectifs.
- Naval-QA-05 : avertissement ObjectDB à la fermeture du test Godot Silent Waters ; impact en session non établi.

## Suite proposée
Geler les règles actuelles, reprendre les défauts dans un lot naval ciblé, développer ensuite la boucle aérienne (patrouille, reconnaissance, disponibilité, carburant, retour, compatibilité embarquée et coordination interarmes). Garder la validation Steam bloquée tant que la matrice complète, le rendu et les P0/P1 éventuels ne sont pas traités. Aucun playtest humain ni certification Steam. Les valeurs sont des paramètres fictifs du jeu.

Preuves : `QA-naval-0221-results.json`, `web/test-naval-combat-0221.cjs`. Reproduire les suites moteur depuis `native/`, avec les répertoires `docs/` et `docs/qa-0211/` disponibles ; exécuter `node web/test-naval-combat-0221.cjs` depuis la racine pour le portage. La branche QA préserve main sans changement de gameplay.
