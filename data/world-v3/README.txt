FOGLINE — MONDE DYNAMIQUE FRANCE / ÉTATS-UNIS — V3

Ce pack fournit une base de données et un module JavaScript de référence. Le jeu public n’a pas été modifié. L’adaptation au dépôt, l’interface et la simulation physique restent à intégrer avec le prompt joint.

PARCOURS
Mission → France ou États-Unis → moyens compatibles → briefing → lancement.

CONTENU
fogline-world.sqlite : base relationnelle SQLite, avec clés étrangères, contraintes et index.
fogline-world.json : export des mêmes données pour un jeu web statique.
schema.sql : schéma relationnel, sans dépendance de serveur.
fogline-world.sql : export SQL des données.
fogline-world.mjs : résolution des affectations, pauses, diplomatie, réservations, directeur et sauvegarde de référence.
fogline-world.test.mjs : contrôles ciblés et simulations du directeur.
EXEMPLES_BRIEFING_FR_US.json : deux affectations de la mission Baltique produites par le module.
PROMPT_CLAUDE_MONDE_DYNAMIQUE.txt : intégration détaillée à transmettre avec le dépôt du jeu.
SOURCES_ET_LIMITES.txt : périmètre documentaire et limites des données.
PROVENANCE_IMPORTS.json : versions et empreintes des bases antérieures.
VERIFICATION.json : résultats exacts des contrôles du module.
MANIFESTE.json : tailles et empreintes des fichiers du pack final.

LES DONNÉES
Deux pays jouables : France et États-Unis. Les profils GB/CA hérités sont des appuis abstraits non jouables, conservés pour compatibilité. Les archétypes civils sont indépendants du choix du pays.

Les unités sont reliées à des rôles et capacités, pas à une équivalence universelle. Les réserves d’appui sont propres à chaque mission et pays bénéficiaire. Un actif dans le catalogue n’est pas nécessairement disponible dans la mission.

Les groupes de mission référencent les mêmes instances que la liste d’unités. Ils ne donnent pas de contrôle direct sur les partenaires et ne dupliquent pas les hélicoptères embarqués.

La contestation est stockée par zone. La tension de mission, la confiance par partenaire et la légitimité sont distinctes. Ces états ne se dépensent pas : il n’existe aucun token d’action ou de diplomatie.

EXÉCUTION DES CONTRÔLES
Depuis ce répertoire :
node --test fogline-world.test.mjs

Les tests lisent l’export JSON et écrivent VERIFICATION.json et EXEMPLES_BRIEFING_FR_US.json. Aucun serveur ni paquet Node supplémentaire n’est requis.

UTILISATION WEB
Charger fogline-world.json avec le système de chargement déjà employé par le jeu, puis importer les fonctions de fogline-world.mjs. L’exemple EXEMPLE_INTEGRATION.mjs montre les appels, sans constituer un nouvel écran ni un jeu autonome.

Pour éditer les données, travailler sur le générateur et relancer les exports avant de tester : python3 build_database.py. Les trois archives historiques nécessaires sont conservées dans imports/. Elles servent uniquement à la reconstruction et à la provenance : ne pas charger leur ancien code dans le jeu, ne pas réactiver leurs anciens bandeaux et ne pas les utiliser comme un catalogue parallèle.

Pour reconstruire sans le générateur, utiliser fogline-world.sql. Le navigateur n’a besoin ni du générateur ni des imports.

RECONSTRUCTION SQLITE À PARTIR DU SQL LIVRÉ
Avec Python standard :
import sqlite3
from pathlib import Path
db = sqlite3.connect('fogline-world-rebuilt.sqlite')
db.executescript(Path('fogline-world.sql').read_text(encoding='utf-8'))
db.execute('PRAGMA foreign_keys=ON')
assert not db.execute('PRAGMA foreign_key_check').fetchall()
db.close()

LIMITES IMPORTANTES POUR L’INTÉGRATION
Le module ne remplace ni les déplacements, ni les capteurs, ni les collisions, ni les combats de FOGLINE. Il produit des affectations et des transitions logiques.

Le moteur doit placer les unités initiales et les contacts sur une carte valide. Un renfort atteint d’abord arrival_ready ; confirmSupportSpawn doit seulement être appelé après une arrivée ou un point d’entrée réellement validé par le moteur. Les appuis distants utilisent un ancrage logique approprié.

Le point d’entrée scénarisé de chaque mission, notamment la rupture initiale de câble en Baltique, reste à brancher séparément. Le directeur de référence illustre les incidents secondaires et leurs conditions ; il ne remplace pas l’écriture du scénario initial.

Les preuves et résolutions sont des événements produits par les capteurs, opérateurs et tâches simulées. Ne pas exposer registerEvidence ou resolveIncident comme des boutons permettant de fabriquer des preuves ou de terminer une crise.

Les paramètres numériques sont ludiques. Le pack n’affirme aucune portée réelle, dotation militaire, route géographique précise, météo réelle, présence opérationnelle actuelle ou permission d’accès réelle.
