# Backlog alpha — état initial
Priorités de réalisation (pas des gravités d'anomalie). Tailles relatives S/M/L/XL, à revoir après exécution. Toutes les lignes sont à faire sauf F01 (outillage ajouté, exécution locale non acquise).
| ID | Jalon | Priorité/taille | Dépendances | Résultat et acceptation |
|---|---|---|---|---|
| F01 | A1 | 0/S | aucune | Audit + préflight + matrice ; détecte profils manquants sans prétendre tester le jeu |
| F02 | A1 | 0/M | F01 | Build propre reproductible ; versions outillage, empreintes, tests existants et rapports sur une révision |
| F03 | A1 | 0/L | F02 | Premier parcours asw US par interface réelle jusqu'au bilan, sans console ; reprise au milieu |
| F04 | A1 | 0/XL | F03 | Capacités nationales effectives, rôle/parent/compatibilité validés par un même contrôle avant et pendant l'ordre ; pas de doublons |
| F05 | A1 | 0/L | F04 | c4 et hc France avec profils valides, aucune capacité inventée ; tests des six couples |
| F06 | A1 | 0/L | F03 | Sessions et sauvegardes versionnées isolées, validation avant remplacement, récupération fichier invalide ; dix cycles sans dérive |
| F07 | A1 | 1/L | F04 | ASM : seuil 90 %, classification/autorisation séparées, indices indépendants et vieillissement ; tests aux bornes |
| F08 | A1 | 1/L | F05 | Crises régionales, cause figée, rythme et délais viables, convoi 50 % sur pertes initiales, renforts en transit ; aucune répétition |
| F09 | A1 | 1/L | F05 | c4 infrastructure/terre/amphibie : parcours valide et résultat visible ; cyber/GE par états de jeu |
| F10 | A1 | 1/L | F03,F06 | Collisions, grille et échelle cohérentes, pauses imbriquées, zoom et disques ; aucun clic traversant |
| F11 | A1 | 1/L | F05,F10 | Console QHD et FR/EN, silhouettes exactes ou pictogramme neutre, tutoriel, refus, clavier, accessibilité |
| F12 | A1 | 1/M | F10 | Audio synchronisé, volumes séparés, droits documentés et écoute humaine |
| F13 | A1 | 1/XL | F06,F09 | Éditeur : brouillon, révision, test isolé, import JSON validé, pas d'exécution de code |
| F14 | A1 | 0/L | F02,F06 | Spike wrapper Windows ; installation, ressources locales, sauvegardes et fonctionnement réseau coupé ; choix justifié |
| F15 | A1 | 0/XL | F03–F14 | QA des 30 configurations, stratégies, manuels, playtests, perf, aucune P0/P1 ; dossier de distribution |
| C01 | A2 | 0/XL | A1 validée | Autorité partagée, droits et projection publique, deux clients réels |
| C02 | A2 | 0/XL | C01 | Reconnexion, pauses, concurrence, latence/pertes, huit clients réels |
| C03 | A2 | 0/L | C02 | QA A2, limites et version distincte |
Ordre recommandé : F02 → F03 → F04/F06 → F05 → lots intégration → F14/F15. Pas de date inventée.
