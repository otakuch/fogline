#!/usr/bin/env python3
"""FOGLINE — extrait du monde V3 France–États-Unis pour la page.

Lit data/world-v3/fogline-world.json (pack V3, non modifié) et
tools/world/engine-map.json (raccordement aux identifiants réels du jeu),
puis écrit proto/world-data.json, inséré par build.py au marqueur __FWORLD__.

Seules les tables utiles au choix du pays et au briefing sont gardées :
pays, classes, capacités, rôles, candidats, compatibilités d'embarquement,
profils de mission reliés aux missions du jeu. Les valeurs numériques du pack
sont des paramètres de jeu ; aucune n'est reprise ici comme performance.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'data' / 'world-v3' / 'fogline-world.json'
MAP = ROOT / 'tools' / 'world' / 'engine-map.json'
OUT = ROOT / 'proto' / 'world-data.json'


def main():
    w = json.loads(SRC.read_text(encoding='utf-8'))
    m = json.loads(MAP.read_text(encoding='utf-8'))
    T = w['tables']
    playable = [c for c in T['countries'] if c['playable']]
    keep_cls = {u['id'] for u in T['unit_classes'] if u['country_id'] in ('FR', 'US') or u['id'].startswith('civil.')}
    cls = {}
    for u in T['unit_classes']:
        if u['id'] not in keep_cls:
            continue
        cls[u['id']] = {'c': u['country_id'], 'fr': u['name_fr'], 'en': u['name_en'], 'd': u['domain'],
                        'k': u['profile_kind'], 'w': u['is_warship'], 'src': u['source_status'], 'caps': []}
    for r in T['unit_capabilities']:
        if r['unit_id'] in cls:
            cls[r['unit_id']]['caps'].append(r['capability_id'])
    caps = {c['id']: {'fr': c['label_fr'], 'en': c.get('label_en') or c['label_fr']} for c in T['capabilities']}
    roles = {r['id']: {'fr': r['label_fr'], 'need': json.loads(r['required_capabilities_json'])} for r in T['roles']}
    cand = {}
    for r in sorted(T['role_candidates'], key=lambda r: -r['priority']):
        cand.setdefault(r['role_id'], {}).setdefault(r['country_id'], []).append(r['unit_id'])
    host = {}
    for h in T['host_compatibility']:
        host.setdefault(h['host_id'], []).append(h['child_id'])
    prof = {}
    for game_id, pid in m['missions'].items():
        p = next((x for x in T['mission_profiles'] if x['id'] == pid), None)
        if not p:
            sys.exit(f'profil absent : {pid}')
        prof[game_id] = {'id': pid, 'fr': p['name_fr'], 'region': p['region_id'], 'env': json.loads(p['environment_json'])}
    # Local alpha scenario profiles: game assumptions, not operational permissions.
    for game_id, profile in m.get('local_missions', {}).items():
        if game_id in prof:
            sys.exit(f'duplicate mission profile: {game_id}')
        prof[game_id] = profile
    for k, v in m['engine'].items():
        for c in ('US', 'FR'):
            for cid in v.get(c, []) if isinstance(v.get(c), list) else ([v[c]] if v.get(c) else []):
                if cid not in cls:
                    sys.exit(f'classe inconnue dans engine-map : {k} → {cid}')
        if v.get('role') and v['role'] not in roles:
            sys.exit(f'rôle inconnu : {v["role"]}')
    out = {'v': w['dataVersion'], 'countries': [{'id': c['id'], 'fr': c['name_fr'], 'en': c['name_en']} for c in playable],
           'cls': cls, 'caps': caps, 'roles': roles, 'cand': cand, 'host': host, 'prof': prof,
           'engine': m['engine'], 'generic': m['generic'], 'needs': m['needs'], 'codes': m['codes']}
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{OUT.relative_to(ROOT)} : {OUT.stat().st_size} octets, {len(cls)} classes, {len(prof)} missions reliées')


if __name__ == '__main__':
    main()
