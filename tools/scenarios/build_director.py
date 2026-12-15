#!/usr/bin/env python3
"""Version 61 : relie le catalogue « scénarios dynamiques » (data/scenarios/) aux crises réelles du jeu.
Écrit proto/director-data.json (inséré dans la page par build.py) et docs/v61/registre-raccordement.md.
Le catalogue est une spécification : seules les correspondances écrites ici sont branchées. Rien n'est inventé pour les autres."""
import json, os, sys
d = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(d, '..', '..')
C = json.load(open(os.path.join(root, 'data/scenarios/catalogue_scenarios_regions_v1.json'), encoding='utf-8'))
M = json.load(open(os.path.join(root, 'data/scenarios/mecaniques_profondeur_v2.json'), encoding='utf-8'))
DB = json.load(open(os.path.join(root, 'proto/scenarios.json'), encoding='utf-8'))
# région du catalogue -> théâtre du jeu
REG = {'europe_ports': 'eu', 'north_atlantic': 'natl', 'gulf_guinea': 'gn', 'aden_red_sea': 'ad', 'eastern_mediterranean': 'em', 'malacca_singapore': 'ml'}
# crise du catalogue -> types de crise du jeu (CR) ; liste vide = non raccordée, avec sa raison
MAP = {
 'surface_warning_incident': (['raid', 'mirror'], ''), 'port_blackout': (['cyber'], ''), 'manifest_corruption': (['cyber'], 'même crise que port_blackout : le jeu n’a qu’une crise cyber (hypothèses crime, État, fausse alerte)'),
 'cable_fault': (['sabotage'], ''), 'cable_survey': (['seabed'], ''), 'subsurface_contact': (['sub'], ''), 'biological_echo': (['sub'], 'hypothèse « biologique » de la crise sous-marine'),
 'convoy_drone_alert': (['swarm'], ''), 'fast_craft_approach': (['ghost'], 'embarcation sans transpondeur'), 'tanker_distress': (['sar'], ''), 'boarding_report': (['seize'], ''),
 'evacuation_surge': (['evac'], ''), 'mine_suspect': (['mine'], ''), 'sensor_jamming': (['jam'], ''), 'logistics_delay': (['hcport'], 'seulement dans la mission du convoi humanitaire (accès au port refusé)'),
 'rumor_wave': (['desinfo'], ''), 'convoy_half_losses': (['hcloss'], 'conséquence obligatoire, déjà dans le moteur (version 50)'),
 'layer_contact_loss': ([], 'état de piste de l’estimation ASM (perdue, retrouvée), pas une crise : événements trkLost et aswDeg'),
 'communications_outage': ([], 'hypothèse comm.c2 et coupure du réseau de commandement (version 39), pas une crise à dossier'),
 'storm_front': ([], 'aléa météo existant (friction, exercice rapide), pas une crise à dossier'),
 'ship_machinery_failure': ([], 'avarie de machine du convoi humanitaire seulement (imprévu de hcStep)'),
 'ground_access_blocked': ([], 'aucun accès terrestre modélisé'), 'berth_fire': ([], 'aucun quai ni service de quai modélisé'), 'navigation_conflict': ([], 'aucune règle de priorité entre navires civils'),
 'drifting_debris': ([], 'aucun objet dérivant modélisé'), 'medical_emergency': ([], 'aucune capacité de soin modélisée'),
}
# famille, type de choix demandé au joueur, gravité, pour chaque crise du jeu (réglage de jeu)
FAM = {'incursion': ('air', 'threat', 'major'), 'cyber': ('cyber', 'tech', 'major'), 'desinfo': ('information', 'info', 'minor'), 'sar': ('rescue', 'rescue', 'major'), 'site': ('infrastructure', 'tech', 'minor'),
       'jam': ('ew', 'tech', 'major'), 'sabotage': ('infrastructure', 'tech', 'major'), 'ghost': ('surface', 'nav', 'major'), 'sub': ('asw', 'threat', 'major'), 'swarm': ('air', 'threat', 'major'),
       'salvo': ('air', 'threat', 'major'), 'raid': ('surface', 'threat', 'major'), 'seize': ('surface', 'threat', 'major'), 'mine': ('mine', 'nav', 'major'), 'evac': ('humanitarian', 'rescue', 'major'),
       'seabed': ('cable', 'tech', 'minor'), 'mirror': ('information', 'info', 'minor'), 'alarm': ('information', 'info', 'minor'), 'expose': ('information', 'info', 'minor'),
       'hcloss': ('humanitarian', 'rescue', 'major'), 'hcport': ('logistics', 'nav', 'major')}
# profil de mission du catalogue -> identifiant historique du jeu (inchangé)
MIS = {'port_recovery': 'c1', 'cable_watch': 'f2', 'deep_hunt': 'asw', 'warning_shot': 'l12', 'tanker_held': 'g3', 'commercial_corridor': 'a4', 'evacuation_watch': 'e6', 'beneath_strait': 'm6',
       'humanitarian_convoy': 'hc', 'amphibious_support': None}
# capacité du catalogue -> moyen réel du jeu ; None = non résolue
CAP = {'surface_surveillance': 'unité navale ou avion de patrouille (optionState.sea ou watch)', 'escort': 'unité navale (ordre « Escorter »)', 'asw_tracking': 'bouées, sonar de coque, sonar trempé, sous-marin (seekUnits)',
       'air_interception': 'réserve de défense (u.def) au radar actif', 'air_surveillance': 'radar actif, E-2D', 'interception': 'unité navale à portée de visite', 'search_rescue': 'unité navale ou sauvetage civil (crise sar)',
       'cyber_recovery': 'équipe cyber (S.cap.team), isolement toujours possible', 'cable_repair': 'câblier (repair)', 'infrastructure_repair': 'câblier (repair)', 'mine_inspection': 'capacité mcm de la flotte (version 47)',
       'ew_assessment': 'liaisons de repli, localisation de l’émetteur (crise jam)', 'information_verification': 'seconde source, cellule d’analyse', 'independent_observation': 'avion, drone, hélicoptère (preuve à vue)',
       'humanitarian_transport': 'capacité lift de la flotte, moyens civils (crise evac)', 'wide_search': 'avion de patrouille', 'route_protection': 'unité navale en escorte',
       'local_coordination': None, 'communications_recovery': None, 'fire_response': None, 'logistics_coordination': None, 'logistics_transport': None, 'medical_care': None, 'medical_transport': None,
       'route_planning': None, 'towing': None, 'traffic_coordination': None, 'weather_assessment': None}
ids = {x['id'] for x in C['crises']}; err = []
for k in MAP:
    if k not in ids: err.append('crise inconnue du catalogue : ' + k)
for k in ids:
    if k not in MAP: err.append('crise du catalogue sans décision de raccordement : ' + k)
caps = sorted({c for x in C['crises'] for s in x['required_response_any'] for c in s})
for c in caps:
    if c not in CAP: err.append('capacité sans décision : ' + c)
for r in C['regions']:
    if r['id'] not in REG: err.append('région inconnue : ' + r['id'])
    for p in r['crisis_pool']:
        if p['crisis_id'] not in ids: err.append('référence cassée : ' + p['crisis_id'])
for m in C['mission_profiles']:
    if m['id'] not in MIS: err.append('profil sans décision : ' + m['id'])
    lid = MIS.get(m['id'])
    if lid and lid not in {s['id'] for s in DB['scenarios']}: err.append('mission absente du jeu : ' + lid)
if err: print('\n'.join(err)); sys.exit(1)
# affinité régionale d'un type du jeu : poids le plus fort d'une crise raccordée présente dans le sac de la région (2 → 2 ; 1 → 1,2) ; raccordée mais absente → 0,5 ; sans équivalent → 1
aff = {}
for r in C['regions']:
    th = REG[r['id']]; w = {p['crisis_id']: p['base_weight'] for p in r['crisis_pool']}; a = {}
    for cid, (ts, _) in MAP.items():
        for ty in ts:
            v = {2: 2.0, 1: 1.2}.get(w.get(cid), 0.5); a[ty] = max(a.get(ty, 0), v)
    aff[th] = a
byid = {x['id']: x for x in C['crises']}; sc = {s['id']: s for s in DB['scenarios']}; mis = {}; couples = []
for m in C['mission_profiles']:
    lid = MIS[m['id']]
    if not lid:
        couples += [(m['id'], r, None, 'aucune mission du jeu ne correspond : pas d’unité amphibie jouable, pas d’accès terrestre ni de quai modélisés') for r in m['region_ids']]; continue
    a = {}
    for cid, (ts, _) in MAP.items():
        if set(byid[cid].get('preferred_mission_tags', [])) & set(m['tags']):
            for ty in ts: a[ty] = 1.5
    mis[lid] = {'p': m['id'], 'a': a}
    th = sc[lid].get('th', 'natl')
    for r in m['region_ids']:
        couples.append((m['id'], r, lid if REG[r] == th else None, '' if REG[r] == th else 'la mission ' + lid + ' n’existe que sur le théâtre ' + th + ' : aucune scène validée ailleurs'))
mis['c4'] = {'p': 'alpha_baltic_connected', 'a': {'cyber': 1.5, 'desinfo': 1.5, 'jam': 1.5}}  # local game tuning
out = {'v': C['schema_version'], 'rev': C['revision'], 'fam': FAM, 'aff': aff, 'mis': mis, 'prof': C['director']['difficulty_profiles'], 'map': {k: v[0] for k, v in MAP.items()}}
json.dump(out, open(os.path.join(root, 'proto/director-data.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
L = ['# FOGLINE version 61 : registre de raccordement du catalogue « scénarios dynamiques »', '', 'Généré par `tools/scenarios/build_director.py` à partir de `data/scenarios/`. Le catalogue est une spécification ; ce registre dit ce qui est réellement branché.', '',
     f"Catalogue {C['schema_version']} révision {C['revision']} : {len(C['regions'])} régions, {len(C['mission_profiles'])} profils de mission, {len(C['crises'])} crises, {len(caps)} capacités.", '',
     '## Crises', '', '| Crise du catalogue | Famille | Crise du jeu | Remarque |', '|---|---|---|---|']
for x in C['crises']:
    ts, why = MAP[x['id']]; L.append(f"| `{x['id']}` | {x['family']} | {', '.join('`'+t+'`' for t in ts) if ts else '**non raccordée**'} | {why} |")
n = sum(1 for v in MAP.values() if v[0]); L += ['', f'{n} crises raccordées sur {len(MAP)}, {len(MAP)-n} non raccordées.', '', 'Crises du jeu sans équivalent dans le catalogue (affinité régionale neutre) : ' + ', '.join('`'+k+'`' for k in FAM if not any(k in v[0] for v in MAP.values())) + '.', '',
      '## Couples mission–région', '', '| Profil | Région | Mission du jeu | Cause si indisponible |', '|---|---|---|---|']
for p, r, lid, why in couples: L.append(f"| `{p}` | `{r}` | {'`'+lid+'`' if lid else '**indisponible**'} | {why} |")
L += ['', '## Capacités', '', '| Capacité du catalogue | Moyen du jeu |', '|---|---|']
for c in caps: L.append(f"| `{c}` | {CAP[c] or '**non résolue** : aucun moyen du jeu'} |")
L += ['', f"{sum(1 for c in caps if CAP[c])} capacités résolues sur {len(caps)}.", '', '## Mécaniques de profondeur (révision 2)', '',
      f"Non branchées dans cette version : {len(M.get('systems', M.get('depth_systems', [])))} systèmes, graphes de services, ressources physiques et arcs régionaux de `mecaniques_profondeur_v2.json`. Le fichier est rangé dans `data/scenarios/` sans effet sur le jeu.", '']
open(os.path.join(root, 'docs/v61/registre-raccordement.md'), 'w', encoding='utf-8').write('\n'.join(L))
print('ok', n, 'crises raccordées,', sum(1 for c in couples if c[2]), 'couples disponibles sur', len(couples))
