# QA alpha — protocole et état
Révision de départ : 668fa1b. Aucun résultat de jeu exécuté dans cet audit. Les écarts constatés par lecture sont des obstacles de périmètre, pas des échecs de tests dynamiques. La matrice générée par tools/alpha/preflight.py utilise les graines 101 à 105 (choix initial), FR/US, c4/asw/hc, solo, et la version fournie. 30 configurations ; quatre stratégies par configuration donnent 120 parcours planifiés, pas 120 réussites.

## Exécution
À la racine : python tools/alpha/preflight.py --out alpha-report
Après installation Python 3, Node, Playwright et Chromium (voir BUILD.md) :
python tools/alpha/preflight.py --out alpha-report --run
Ajouter --strict pour faire échouer le contrôle tant que des écarts statiques sont présents. Un rapport sans --run ne donne aucun résultat d'exécution du moteur. Même un rapport vert n'autorise pas une diffusion.

| Groupe | Cas | Attendu | État |
|---|---|---|---|
| Règles | jetons, allure, ressources, 89.9/90/90.1 %, 49.9/50/50.1 % | seuils exacts, pas de gains par répétition, motifs | Non testé |
| Intégration | ordre→mouvement→effet→bilan ; c4/asw/hc × FR/US | objectif accessible, vérité distincte, aucune commande debug nécessaire | Non testé |
| Équilibre | 5 graines × 6 couples × prudence/offensive/secours/inaction | objectifs, pertes, ressources, temps et escalade ; pas de quota artificiel | Non testé |
| Collisions | côte, fond, détroit, obstacles, pas temporel, arrivées simultanées | aucun passage invalide ou blocage permanent | Non testé |
| Sauvegarde | mouvement, capteur, projectile, crise, pauses, 10 cycles | état et cause stables, sessions séparées, migration non destructive | Non testé |
| UI/UX | QHD, 1440, 390 (compatibilité héritée), DPI, 200 %, FR/EN, zoom, clavier | texte et clics lisibles, pas de fuite ni de clic traversant | Non testé |
| Audio | alertes, volumes, pause, simultanéité, son caché | synchronisation et aucune révélation de vérité | Non testé |
| Robustesse | installation propre Windows, hors ligne, Alt-Tab, session longue | lancement/reprise, 60 FPS QHD cible, mesures et machine | Non testé |
| Éditeur | créer/dupliquer/importer/valider/tester | isolation, invalides refusés, révision immuable | Non testé |
| A2 | 2 puis 8 clients réels | droits, pauses, reconnexion, réseau, aucune fuite | Non testé |

Tests historiques : uiv50, uiv51, uiv55, uiv59, uiv61, uiv62, uiv63 et naval-alloc.test.js sont présents. Plusieurs désactivent des modules dans t.html ; ils ne remplacent pas des parcours de production. uiv63 contient un cas qui attend explicitement le refus de France pour hc : modifier cette attente seulement avec le changement de capacité correspondant.
Conserver logs, SHA, versions outils, OS/machine, graine, mode, étapes et preuve. P0 crash/corruption/faille ; P1 boucle essentielle bloquée/résultat incorrect ; P2/P3 gêne/défaut mineur. Corriger, retester et contrôler les régressions. Aucun P0/P1 ouvert à la sortie.
