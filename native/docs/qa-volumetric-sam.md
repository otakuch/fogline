# Banc VFX — interception sol-air
- Godot 4.8, rendu GL Compatibility sur Mesa llvmpipe : 96 images QHD générées, zéro erreur de script ou shader observée dans le journal final.
- Visuel : shader spatial à intégration de densité par rayon dans une sphère, bruit 3D, accumulation d'opacité, panaches et expansion, particules, dissipation.
- Test scénarisé autonome. Lanceur et cible génériques, positions/durées/trajectoire artistiques ; aucune simulation balistique, aucun ordre de combat Native. Aucun résultat de performance ou d'intégration live revendiqué.
- MP4 8 s, 2560×1440, H.264 + AAC, 24 i/s encodées (12 images distinctes/s), vitesse 1×. Décodage complet réussi. Contrôle visuel départ/vol/interception/dissipation effectué.
- À tester : performances GPU réelle QHD, occlusion dense, réglage LOD, accessibilité et branchement aux événements publics de simulation.
