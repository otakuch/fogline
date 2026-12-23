# FOGLINE — v0.22.1 Silent Waters · Web Parity (candidate QA)

**[Jouer dans le navigateur](https://otakuch.github.io/fogline/)** · [Ancienne édition Web](https://otakuch.github.io/fogline/legacy.html) · [Client natif Godot](native/README.md)

FOGLINE est un jeu tactique en temps réel avec pause, centré sur les décisions dans l'incertitude. Les capacités et valeurs sont des paramètres fictifs de jeu. Le candidat web reprend l'interface et le moteur Three.js de l'édition Alpha 2 et les modules de simulation natifs v0.22.0.

## Jouer

- Ouvrez le lien web et sélectionnez une mission, un pays puis le briefing. Opération PHARE dispose également d'un accès direct sur l'accueil.
- Le bouton « Commandement · v0.22.1 » ouvre la console de flotte : routes à passages multiples, formations, avaries, EW, cyber et profil acoustique.
- Sélection rectangle : bouton Rectangle ou Maj + glisser sur une zone vide. Glisser une unité : aperçu de trajet. Maj + clic ajoute un passage ; Entrée confirme, Retour arrière retire, Échap annule. Clic droit bref : ordre contextuel ; glisser droit en 3D : orbite ; glisser central : translation.
- Profil acoustique : sélection d'une unité équipée, relevé, immersion propre, fraîcheur et incertitude. Les contacts ASM restent des estimations.
- La sauvegarde web v0.22.1 est isolée de l'ancienne édition. Les fichiers sources du client natif restent utilisables via Node et Godot.

## Validation

[Rapport de parité web v0.22.1](web/QA-0221.md) · [Tests natifs v0.22.0](native/docs/QA-0220.md) · [Historique antérieur](README-legacy.md).

Le client web n'est pas un export Godot : il ne reproduit pas à l'identique ses shaders, modèles 3D, effets volumétriques ou pistes audio. Les nouveaux modules de règles sont générés depuis les sources natives via `node web/build-parity.cjs`. Version de validation, pas une version Steam.
