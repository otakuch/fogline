# FOGLINE : protocole de playtest humain (alpha)

**Statut : non réalisé.** Aucun testeur n'a joué ce build. Les parties jouées par des scripts (voir `QA-MATRICE.md`) ne remplacent pas cet avis et ne disent rien du plaisir, de la compréhension ou de la charge mentale.

## 1. Objectif

Observer, sur le build `0.1.0-alpha.x`, si de nouveaux joueurs comprennent la boucle de FOGLINE (estimer dans l'incertitude, répartir des moyens limités, décider, voir les conséquences) sans aide, et repérer ce qui bloque, du choix de la mission jusqu'à la reprise d'une partie sauvegardée.

## 2. Participants

- **3 à 5 personnes** qui n'ont jamais vu FOGLINE. Viser au moins une personne qui joue peu aux jeux de stratégie et une qui connaît le domaine (officier, gestion de crise, étudiant en stratégie).
- Consentement écrit : enregistrement d'écran et de voix facultatif, données gardées par Naully seul, pas de note individuelle transmise à un tiers (garde-fou 7 de `CLAUDE.md`).
- Aucune rémunération conditionnée au résultat.

## 3. Matériel

- Machine Windows déclarée (modèle, processeur, carte graphique, mémoire, écran, échelle d'affichage) ; écran QHD 2560 × 1440 si possible, sinon noter la résolution.
- Build `FOGLINE-0.1.0-alpha.x-win-x64.zip` décompressé, profil vierge (supprimer `%APPDATA%\FOGLINE` avant chaque séance).
- Enregistreur d'écran (OBS ou outil de capture Windows), chronomètre, grille d'observation (section 6) imprimée.
- Casque ou haut-parleurs, volume réglé avant la séance.

## 4. Déroulé (environ 60 minutes par personne)

| Étape | Durée | Consigne donnée au joueur | Ce que l'observateur note |
|---|---|---|---|
| Accueil | 2 min | « Pensez à voix haute. Nous testons le jeu, pas vous. » | — |
| Lancement | 3 min | « Lancez le jeu. » | Temps jusqu'à l'accueil, hésitations, erreurs Windows |
| Tutoriel | 8 min | Aucune : laisser choisir entre le tutoriel et une mission | Choix fait, étapes où il bloque, s'il quitte le tutoriel |
| Mission 1 | 20 min | « Choisissez la mission Atlantique, le pays de votre choix, et jouez. » | Temps jusqu'au premier ordre ; compréhension du briefing ; première crise ; lecture de la carte thermique ; décision de tir ou non |
| Sauvegarde | 3 min | Au milieu de la mission : « Sauvegardez, quittez le jeu, relancez et reprenez. » | Trouve-t-il la sauvegarde ? La reprise est-elle exacte ? |
| Mission 2 | 15 min | « Jouez le convoi humanitaire avec l'autre pays. » | Comprend-il que le convoi avance seul ? Réaction aux drones ; crise des 50 % |
| Entretien | 8 min | Questions de la section 5 | Réponses mot pour mot |
| Questionnaire | 2 min | Échelles de la section 5 | — |

Ne jamais aider pendant les missions, sauf blocage de plus de 3 minutes : noter alors l'aide donnée, mot pour mot, et l'heure.

## 5. Entretien et questionnaire

Questions ouvertes :
1. Racontez ce qui s'est passé dans la mission Atlantique.
2. À quel moment avez-vous su (ou pas) où était le sous-marin ? Qu'est-ce qui vous l'a dit ?
3. Avez-vous hésité à tirer ? Pourquoi ?
4. Qu'est-ce qui vous a semblé injuste ou incompréhensible ?
5. Le débriefing vous a-t-il appris quelque chose sur vos décisions ?
6. Qu'est-ce qui changeait entre la France et les États-Unis ?

Échelles de 1 à 5 : clarté des objectifs ; lisibilité de la carte ; compréhension des refus d'ordre ; sentiment de contrôle ; envie de rejouer.

## 6. Grille d'observation

Pour chaque événement : heure, écran, action, attendu, observé, citation, gravité supposée (P0 à P3).

Mesures à relever :
- temps jusqu'au premier ordre valide (mission 1 et 2) ;
- nombre d'ordres refusés et si le motif a été lu ;
- erreurs de compréhension (exemple : croire qu'un contact inconnu est hostile) ;
- moments de pause et leur cause ;
- usage du conseil, de la carte ASM, du menu, des raccourcis ;
- reprise de sauvegarde exacte ou non ;
- problèmes d'affichage (texte coupé, menu hors écran, clic traversant).

## 7. Analyse et restitution

- Regrouper les observations par étape ; une difficulté vue chez 2 joueurs ou plus devient une anomalie du backlog.
- Classer chaque anomalie selon `QA-MATRICE.md` (P0 à P3), avec la séance et l'horodatage de la vidéo comme preuve.
- Rapport : participants (profil anonymisé), machine, build, résultats par mesure, citations, anomalies, ce qui n'a pas été testé.
- Ne pas conclure sur l'équilibre à partir de 3 à 5 personnes : c'est une étude de compréhension, pas une mesure statistique.
