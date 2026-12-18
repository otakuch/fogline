# Benchmark naval commun — Godot vs Three.js
## Préconditions
PC QHD, GPU matériel, mêmes versions/pilotes, même fréquence écran, régime énergie identique, applications parasites arrêtées. Ne pas utiliser une VM graphique logicielle ou un onglet en arrière-plan. Documenter modèle du GPU, CPU, RAM, OS, pilote, navigateur, Godot, fréquence écran et réglages. Ne pas comparer des résultats sur machines différentes.

Fixture identique `godot/benchmark/fixture.json` : géométrie du modèle FREMM représentatif exportée du GLB LOD1, 3312 triangles par navire, matériau uni non éclairé, 8 surfaces, plan de mer, même implantation, animations et quatre cadrages orthographiques. 12 / 48 / 96 navires, QHD 2560×1440, pas de MSAA/shadow, VSync demandée dans Godot et rAF synchronisé navigateur. Couleurs et culling peuvent varier selon les pipelines. Les quatre caméras benchmark ne reproduisent pas exactement la présentation live (F4 benchmark est orthographique pour l'équivalence).

Mesure 30 s chauffe puis 120 s ; 3 répétitions pour chaque combinaison (4 × 3 densités), alterner l'ordre des moteurs. Les résultats évaluent la charge géométrique de référence, **pas** l'Alpha 2 en complet ni la fidélité visuelle cible. La synchronisation navigateur et Godot diffère ; temps de trame mesurés côté application, pas temps GPU pur. Aucun chiffre n'est présent en sortie tant que le test graphique n'a pas tourné.

## Three.js
À la racine du dossier, lancer un serveur HTTP local :
```
python -m http.server 8090 --bind 127.0.0.1
```
Ouvrir sur le navigateur dédié :
`http://127.0.0.1:8090/performance/benchmark.html?density=48&camera=3`
Exporter JSON à la fin. Changer les valeurs par 12, 48, 96 et F1–F4. Le Three.js extrait de l'Alpha 2 est r159. Il n'y a pas de téléchargement CDN.
Ne pas changer d'onglet. Le rapport invalide une exécution logicielle ou une interruption de visibilité.
## Godot
Lancer avec écran réel, pilote graphique ; la taille réelle doit être 2560×1440 (utiliser un écran offrant cette taille ; si décoration réduit la fenêtre, ajuster la configuration ou écran plus grand).
```
godot --path godot --script res://benchmark/run.gd -- --density=48 --camera=3 --output=godot-F3-48.json
```
Le script force MSAA désactivé et tente VSync activée. Si headless ou résolution incorrecte : arrêt sans métriques. Rapport JSON FPS moyenne dérivée des trames, P50/P95/P99, trames >16,67 ms et valeurs brutes. Vérifier `valid` et les conditions réelles. Un GPU logiciel reconnu invalide la mesure.
## CPU / RAM
Outil facultatif : Python + psutil. Identifier le PID Godot ou navigateur dédié avec un profil isolé. Lancer dès le démarrage effectif :
```
python performance/sample_process.py PID mesures-process.json
```
Mesure CPU en % d'un cœur logique, RAM RSS agrégée du processus et descendants (pages partagées potentiellement comptées plusieurs fois). Aligner les fenêtres temporelles, noter les décalages et ne pas mélanger mesure navigateur multi-onglet. GPU VRAM/temps GPU requièrent un outil constructeur indépendant ; ils restent null dans les rapports. Les métriques CPU/RAM ne sont pas fusionnées automatiquement.
## Décision de migration
Cible 60 FPS QHD sur matériel déclaré, comparer p95/p99 et régularité des trames, mémoire, CPU et qualité visuelle. Procéder ensuite à une mesure du jeu réel sur les deux moteurs, scènes équivalentes. La scène de référence seule ne justifie pas une migration C# ni la sortie Steam.
