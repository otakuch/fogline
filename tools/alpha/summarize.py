# Résume la sortie JSON de matrix.js : par mission × pays × stratégie, et contrôles de règles.
import json, sys, statistics as st, collections as co
d = json.load(open(sys.argv[1]))
rows = d['rows']
print(f"Matrice du {d['when']} : {len(rows)} parties, {d['seeds']} graines, missions {','.join(d['missions'])}, erreurs de page : {len(d['pageErrors'])}")
G = co.OrderedDict()
for r in rows: G.setdefault((r['sc'], r['nat'], r['strat']), []).append(r)
print("\n| Mission | Pays | Stratégie | Parties | Réussite | Score moyen | Objectifs | Crises/partie | Crises perdues | Unités perdues | Tension max | Seuil 1 | Écart min. entre crises (s) | Durée (s) |")
print("|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|")
for (sc, nat, s), L in G.items():
    L2 = [x for x in L if 'err' not in x and 'na' not in x]
    if not L2:
        print(f"| {sc} | {nat} | {s} | 0 | non jouable : {L[0].get('why') or L[0].get('err')} |||||||||||"); continue
    m = lambda k: st.mean([x[k] for x in L2 if x.get(k) is not None]) if any(x.get(k) is not None for x in L2) else float('nan')
    print(f"| {sc} | {nat} | {s} | {len(L2)} | {100*m('ok'):.0f} % | {m('s'):.0f} | {100*m('obj'):.0f} % | {m('crises'):.1f} | {m('lost'):.1f} | {m('unitsLost'):.2f} | {m('tensMax'):.2f} | {100*m('seuil1'):.0f} % | {min(x['minGap'] for x in L2 if x['minGap'] is not None)} | {m('t'):.0f} |")
# FR contre US : mêmes graines, même stratégie
print("\nFR contre US, même graine et même stratégie :")
for sc in d['missions']:
    same = diff = fpdiff = 0
    for r in rows:
        if r['sc'] != sc or r['nat'] != 'FR' or 'fp' not in r: continue
        u = next((x for x in rows if x['sc'] == sc and x['nat'] == 'US' and x['strat'] == r['strat'] and x['seed'] == r['seed']), None)
        if not u or 'fp' not in u: continue
        if (u['s'], u['ok'], u['crises'], u['lost']) == (r['s'], r['ok'], r['crises'], r['lost']): same += 1
        else: diff += 1
        if u['fp'] != r['fp']: fpdiff += 1
    print(f"- {sc} : {same} parties au résultat identique, {diff} différentes ; valeurs de départ des unités (type, position, défense, munitions) différentes dans {fpdiff} cas")
# convoi
hc = [r for r in rows if r['sc'] == 'hc' and 'convoyN0' in r and r.get('convoyN0') is not None]
if hc:
    bad = [r for r in hc if (r['hcloss'] > 1) or (r['hcloss'] == 1 and 2 * r['convoyLost'] < r['convoyN0']) or (r['hcloss'] == 0 and r['convoyN0'] and 2 * r['convoyLost'] >= r['convoyN0'] and r['convoyThr'] == 0)]
    print(f"\nConvoi : {len(hc)} parties ; pertes {co.Counter((r['convoyLost'], r['convoyN0']) for r in hc)} ; crises « convoi » {co.Counter(r['hcloss'] for r in hc)} ; incohérences seuil 50 % : {len(bad)}")
asw = [r for r in rows if r['sc'] == 'asw' and 'asmMax' in r]
if asw:
    print(f"ASM : confiance max moyenne {st.mean(r['asmMax'] for r in asw):.2f}, parties avec contact ciblable (≥ 90 %) {sum(1 for r in asw if r['asmTg'] > 0)}/{len(asw)}")
crs = [r['crises'] for r in rows if 'crises' in r]
print(f"Crises par partie : min {min(crs)}, max {max(crs)}, hors cible 4–6 : {sum(1 for c in crs if c < 4 or c > 6)}/{len(crs)}")
gaps = [r['minGap'] for r in rows if r.get('minGap') is not None]
print(f"Écart minimal entre deux ouvertures de crise : {min(gaps)} s ; parties sous 120 s : {sum(1 for g in gaps if g < 120)}/{len(gaps)}")
