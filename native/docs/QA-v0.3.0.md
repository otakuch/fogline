# QA 0.3.0 – 17 décembre 2026
Linux x86_64, Godot 4.8.stable.official.6b1d9928d, Node 24.24.0, Blender 4.3.2. Pas de GPU matériel ni session graphique disponible. Xorg dummy a échoué à l'ouverture des sockets ; aucun rendu Godot QHD n'est revendiqué. Rendu CPU Blender réussi et inspecté, modèles représentatifs (coques/structures simplifiées) loin d'une fidélité de production.

| Suite | Résultat actuel | Preuve |
|---|---:|---|
| Moteur Alpha 2 convoi FR/US graine 101 | 28/28 | qa-engine-v030.log |
| Module caméra isolé | 46/46 | qa-camera-v030.log |
| Assets, LOD, interpolation, sillage, confidentialité | 55/55 | qa-visual.log |
| Liaison live FR 101 avec profils | 23/23 | qa-live-FR.log |
| Liaison live US 101 avec profils | 23/23 | qa-live-US.log |
| Fixture géométrique commune | 22/22 | qa-benchmark-fixture.log |
| Import 15 GLB Godot | réussi headless | qa-import-v030.log |
| Rendu Blender de 5 GLB LOD2 | réussi CPU | qa-preview-render.log |
| Benchmark graphique Godot vs Three.js | non testé (refus headless) | qa-benchmark-headless.log |
| FPS, temps de trame, CPU/RAM comparatifs de parties | non testé | pas de mesures |
| Contrôle GPU du matériau, sillage, QHD, FR/EN, DPI | non testé | pas de rendu Godot |
| C#/.NET, export Windows, Steam, missions complètes | non testé | hors périmètre |

197 vérifications ciblées, dont 46 isolées sur le module caméra hérité. Aucun P0/P1 observé dans ce périmètre automatisé ; la conformité Steam reste inconnue. Les logs des travaux antérieurs sont historiques et ne constituent pas une preuve du lot courant. La simulation Alpha 2 conserve son SHA-256 d'origine. Le modèle humain/allié caché n'est jamais généré d'après l'état secret ; seuls les profils explicitement associés à une unité contrôlée ou le convoi visible sont matérialisés.

Limites connues : profil compatibilité OpenGL ; qualité des shaders à valider via rendu ; modèles de navire représentatifs, échelles visuelles non techniques, matériaux simples, aucune texture détaillée. Collision et règles du jeu inchangées. Échecs initiaux de l'aperçu Blender dus à l'absence de débruitage OpenImageDenoise, corrigés en désactivant le débruitage puis rendu réel. Aucun push GitHub ni nouvelle branche distante ; l'espace courant n'est pas le clone Git d'origine.
