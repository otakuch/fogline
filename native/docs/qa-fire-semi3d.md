# QA — Rejeu F3 des tirs, 17 décembre 2026
- Source : événements publics du moteur Alpha 2, mission convoi humanitaire FR, graine 101, FREMM-DA-1, 260–268 secondes de jeu.
- Rendu : Godot 4.8, GL Compatibility / llvmpipe. 96 échantillons, 12 images distinctes/s, vidéo 24 i/s par duplication à vitesse 1×. Ce n'est pas un benchmark FPS.
- Deux interceptions de type gun enregistrées par le moteur. Animation rétrospective uniquement : recul, traceur, arc, durée de transit, flash, fumée et effet d'impact non calculés par la simulation. Les points publics d'interception sont conservés.
- Capture F3 orthographique inclinée, encart orthographique rapproché. Les effets ne modifient pas le moteur, les ressources ni les décisions.
- Rendu des 96 trames : réussi. Inspection manuelle des images départ / flash / traceur / interception : réussie. Intégration au gameplay live, tests humains et performances : non testés.
