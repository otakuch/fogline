# FOGLINE 0.1.0-alpha.1 : notes de version (build interne)

**Date :** 11 décembre 2026 · **Branche :** `alpha-0.1.0` · **Révision du build :** `41de4aa` · **Base :** `main` `668fa1b` (version 63)
**Statut :** build interne de test. Ce n'est **pas** un build testeur A1 : plusieurs critères de sortie manquent (voir `DOSSIER-ALPHA.md`, section 5). La coopération (A2) n'est pas incluse.

## Installer et lancer (Windows 10/11, x64)

1. Décompresser `FOGLINE-0.1.0-alpha.1-win-x64.zip` dans un dossier où vous avez les droits d'écriture.
2. Lancer `FOGLINE.exe`. Le fichier n'est pas signé : Windows SmartScreen peut demander « Informations complémentaires » puis « Exécuter quand même ».
3. F11 bascule le plein écran. Le jeu fonctionne sans connexion Internet ; il n'en ouvre aucune.
4. Sauvegardes et réglages : `%APPDATA%\FOGLINE` (un seul emplacement de sauvegarde, écrit à chaque tour et par « Sauvegarder » dans le menu). Supprimer ce dossier remet le jeu à zéro.

**Non vérifié :** ce build n'a jamais été lancé sous Windows. Il a été construit sous Linux et lancé sous Linux (Xvfb) : fenêtre, version, ressources, polices, partie, sauvegarde, relance et reprise sans réseau (10 contrôles réussis). L'icône est celle d'Electron par défaut.

## Contenu

- Trois missions de l'alpha, en France ou aux États-Unis : « Baltique connectée » (`c4`), « Chasse en eaux profondes » (`asw`), « Convoi humanitaire » (`hc`). Les autres missions de la version 63 restent jouables.
- Tutoriel, briefing QHD, panneau de commandement, carte thermique ASM, directeur de crises, sauvegarde et reprise.
- Version affichée à l'accueil et dans le menu de partie.

## Changements depuis la version 63

- La France est proposée sur `c4` et `hc` (profils V3 `baltic_cables_cut_v1` et `convoy_humanitarian`).
- La légende visible « Illustration d'ambiance » de la fenêtre de crise est retirée.
- Coque desktop Windows (Electron 45.7.0), hors ligne.

## Limites connues

- **Le pays ne change que les noms et les classes affichées** : les valeurs de jeu (capteurs, défense, munitions, aéronefs embarqués) sont les mêmes en France et aux États-Unis.
- La mission Baltique ne contient pas encore d'incident de câble, de survol non identifié ni de soutien diplomatique.
- Le nombre de crises dépasse souvent la cible de 4 à 6 par mission, et deux crises peuvent s'ouvrir à moins de 120 s d'intervalle.
- Pas de grille hexagonale, pas d'éditeur, pas de coopération, pas de séquence terrestre/amphibie.
- Voix des unités non intégrées ; licences de quatre sons Freesound à confirmer.

## Signaler un problème

Indiquer : build (`0.1.0-alpha.1`), machine et Windows, mission, pays, mode (temps réel, semi-réel, tour par tour), étapes pour reproduire, ce qui était attendu, ce qui s'est passé, capture ou vidéo. Gravité : P0 crash bloquant, sauvegarde corrompue ou faille majeure ; P1 mission ou commande essentielle bloquée, pause ou résolution incorrecte ; P2/P3 gêne limitée ou défaut visuel.

## Empreinte

`FOGLINE-0.1.0-alpha.1-win-x64.zip` · SHA-256 `06ee353415141ff512f9e4150f50b6fdd45f29f7efe5f52091b6c3197eae4fe0`
