# FOGLINE — périmètre A1/A2
Date : 2026-12-13. Base auditée : 668fa1becbb99156be6d2bda9743f3eaa5f99772 (v63).
Statut : préparation, pas une alpha livrée. Cible 0.1.0-alpha.1, non attribuée à un exécutable.

## A1 — solo fermé
Windows desktop, hors ligne, FR/EN, QHD 2560×1440. Boucle mission → pays → briefing → jeu → bilan → reprise/rejouer.
| Mission de départ | ID existant | Écart |
|---|---|---|
| Baltique connectée | c4 | Ajouter le profil national, le raccord directeur et les objectifs infrastructure/incident/soutien ; parcours terrestre/amphibie compatible à concevoir |
| Chasse en eaux profondes | asw | Profil national et directeur présents ; vérifier les capacités effectives, les limites de capteurs et le cycle complet |
| Convoi humanitaire | hc | Directeur présent ; ajouter un profil France et vérifier secours, escorte autonome et seuil de pertes |
Les identifiants sont un choix de cadrage réversible ; ne pas créer de duplicatas. Le contenu exact de c4 doit être validé sur la carte et les moyens disponibles. Durée 20–30 min : hypothèse de playtest.

## Constat statique
- proto/src.html : moteur/rendu/UI encore mêlés, assemblés par proto/build.py. Conserver cette pile pour A1 jusqu'à preuve d'un blocage.
- proto/world.js : natOpts ne propose FR que si FW.prof[id] existe ; natAttach associe des métadonnées, ne change pas les capacités du moteur. c4 et hc absents des profils (hc est explicitement refusée en FR par uiv63.js). asw présente.
- proto/director.js : directeur par région, état pseudo-aléatoire dans S.dir ; c4 absent de DIRD.mis. Vérifier rythme, causes stables, préconditions et délais ; l'absence de profil spécifique ne signifie pas absence totale du directeur.
- proto/src.html : saveGame/loadGame et autosauvegarde, clé unique seuil.save, format SV_V=1. Pas une preuve de sessions isolées ni de migration robuste.
- Tests existants uiv50/51/52/55/59/61/62/63, etc. Résultats historiques non repris comme validation courante. t.html désactive plusieurs modules par défaut : tester aussi la page de production.
- CLAUDE.md v63 : éditeur et coopération absents, pack V4 (migration/autorité/atelier) demandé ; silhouettes partielles, écoute humaine et droits de certains sons à vérifier.
- README public en retard (jetons, forces US fixes) : aligner sur le build effectivement testé.
- Valeurs de jeu fictives, cyber/GE par effets, pas de paramètres d'armement réels ni de frappe stratégique ; conserver les garde-fous du dépôt.

## Sortie A1
Trois missions × deux pays, du lancement au débriefing ; installation propre, hors ligne, reprise, tutoriel, éditeur minimal, UI et audio ; aucun P0/P1 ouvert. Exécutable signé/versionné si possible, ressources et licences embarquées. Les essais humains et performances sur matériel déclaré ne sont pas remplaçables par des scripts.

## A2 — coopératif
Une coalition/un pays, autorité commune, droits par rôle, invitations, pauses à causes indépendantes, reconnexion, protection de la vérité cachée. Deux clients réels d'abord ; huit pour valider la cible. Aucun lobby seul ne vaut validation. Pack V4 à récupérer ou spécification de remplacement explicite. PvP et intégrations Steam facultatives hors A1.

## Décisions
Branche isolée, pas de migration de moteur ni choix définitif de wrapper desktop avant une mesure du build. Aucune fusion main, publication ou mise en vente dans ce lot.
