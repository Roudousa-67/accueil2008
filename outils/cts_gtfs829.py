#!/usr/bin/env python3
"""8.29 : convertit le GTFS officiel de la CTS (Strasbourg) en un fichier compact pour l'appli.

Source : « Données théoriques (GTFS) et temps réel (SIRI-lite) du réseau CTS », transport.data.gouv.fr,
Licence Ouverte v2 (réutilisation libre, mention de la source).

Usage : python3 outils/cts_gtfs829.py google_transit.zip sources_assets/cts829.js

Sortie : window.CTS829 = {
  src, gen, from, to,
  routes: [[court, long, type(0 tram / 3 bus), couleur, couleur du texte]],
  stops:  [[lat, lon, nom_index]],             noms: [nom]
  shapes: {"route:sens": "polyline encodée (précision 5)"},
  heads:  [destination],
  pats:   [[route, sens, destination, [arrêts], [minutes depuis le départ]]],
  svc:    [[jours (bit 0 = lundi), début AAAAMMJJ, fin AAAAMMJJ, [dates ajoutées], [dates retirées]]],
  trips:  [[pat, svc, [départs en minutes depuis minuit, en écarts successifs]]]
}
"""
import csv, io, json, sys, zipfile, datetime
from collections import Counter, defaultdict


def rows(z, name):
    with z.open(name) as f:
        yield from csv.DictReader(io.TextIOWrapper(f, encoding='utf-8-sig'))


def mins(t):
    h, m, s = (int(x) for x in t.split(':'))
    return h * 60 + m + (1 if s >= 30 else 0)


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    n = (dx * dx + dy * dy) ** .5 or 1e-12
    best, idx = 0, 0
    for i in range(1, len(pts) - 1):
        x, y = pts[i]
        d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / n
        if d > best:
            best, idx = d, i
    if best <= eps:
        return [pts[0], pts[-1]]
    return rdp(pts[:idx + 1], eps)[:-1] + rdp(pts[idx:], eps)


def enc(pts):
    out, pl, pn = [], 0, 0
    for la, lo in pts:
        a, b = round(la * 1e5), round(lo * 1e5)
        for v in (a - pl, b - pn):
            v = ~(v << 1) if v < 0 else v << 1
            while v >= 0x20:
                out.append(chr((0x20 | (v & 0x1f)) + 63)); v >>= 5
            out.append(chr(v + 63))
        pl, pn = a, b
    return ''.join(out)


def main(src, dst):
    z = zipfile.ZipFile(src)
    R = list(rows(z, 'routes.txt'))
    rix = {r['route_id']: i for i, r in enumerate(R)}
    routes = [[r['route_short_name'], ' '.join(r['route_long_name'].split()), int(r['route_type']), '#' + (r['route_color'] or '888888'), '#' + (r['route_text_color'] or 'FFFFFF')] for r in R]

    S = list(rows(z, 'stops.txt'))
    names, nix, six, stops = [], {}, {}, []
    for s in S:
        if s.get('location_type') not in ('', '0', None):
            continue
        nm = ' '.join(s['stop_name'].split()); key = nm.lower()   # « Gare Centrale » = « Gare centrale »
        if key not in nix:
            nix[key] = len(names); names.append(nm)
        six[s['stop_id']] = len(stops)
        stops.append([round(float(s['stop_lat']), 5), round(float(s['stop_lon']), 5), nix[key]])

    T = {t['trip_id']: t for t in rows(z, 'trips.txt')}
    st = defaultdict(list)
    for r in rows(z, 'stop_times.txt'):
        if r['trip_id'] in T and r['stop_id'] in six:
            st[r['trip_id']].append((int(r['stop_sequence']), six[r['stop_id']], mins(r['departure_time'] or r['arrival_time'])))

    heads, hix, pats, pix, svcs, svix = [], {}, [], {}, [], {}
    tr = defaultdict(list)
    shape_use = defaultdict(Counter)
    for tid, L in st.items():
        L.sort(); t = T[tid]
        h = ' '.join((t.get('trip_headsign') or '').split())
        if h not in hix:
            hix[h] = len(heads); heads.append(h)
        ri, d = rix[t['route_id']], int(t.get('direction_id') or 0)
        t0 = L[0][2]
        key = (ri, d, hix[h], tuple(x[1] for x in L), tuple(x[2] - t0 for x in L))
        if key not in pix:
            pix[key] = len(pats); pats.append([ri, d, hix[h], list(key[3]), list(key[4])])
        sv = t['service_id']
        if sv not in svix:
            svix[sv] = len(svcs); svcs.append(sv)
        tr[(pix[key], svix[sv])].append(t0)
        if t.get('shape_id'):
            shape_use[(ri, d)][t['shape_id']] += 1

    cal = {r['service_id']: r for r in rows(z, 'calendar.txt')}
    ex = defaultdict(lambda: ([], []))
    for r in rows(z, 'calendar_dates.txt'):
        ex[r['service_id']][0 if r['exception_type'] == '1' else 1].append(int(r['date']))
    D = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    svc = []
    for sv in svcs:
        c = cal.get(sv)
        bits = sum(1 << i for i, k in enumerate(D) if c and c[k] == '1')
        a, r_ = ex[sv]
        svc.append([bits, int(c['start_date']) if c else 0, int(c['end_date']) if c else 0, sorted(a), sorted(r_)])

    want = {sid: k for k, cnt in shape_use.items() for sid in [cnt.most_common(1)[0][0]]}
    pts = defaultdict(list)
    for r in rows(z, 'shapes.txt'):
        if r['shape_id'] in want:
            pts[r['shape_id']].append((int(r['shape_pt_sequence']), float(r['shape_pt_lat']), float(r['shape_pt_lon'])))
    shapes = {}
    for sid, (ri, d) in want.items():
        P = [(a, b) for _, a, b in sorted(pts[sid])]
        shapes[f'{ri}:{d}'] = enc(rdp(P, 0.00004))
    # sens sans tracé officiel : on relie les arrêts du trajet le plus fréquent
    freq = Counter()
    for (p, _), L in tr.items():
        freq[p] += len(L)
    for p in sorted(range(len(pats)), key=lambda p: -freq[p]):
        ri, d = pats[p][0], pats[p][1]
        if f'{ri}:{d}' not in shapes:
            shapes[f'{ri}:{d}'] = enc([(stops[i][0], stops[i][1]) for i in pats[p][3]])

    trips = []
    for (p, s), L in sorted(tr.items()):
        L = sorted(L); dl = [L[0]] + [b - a for a, b in zip(L, L[1:])]
        trips.append([p, s, dl])

    cal_all = [x for c in svc for x in (c[1], c[2]) if x]
    out = {'src': 'CTS — transport.data.gouv.fr (Licence Ouverte v2)', 'gen': datetime.date.today().isoformat(),
           'from': min(cal_all), 'to': max(cal_all), 'routes': routes, 'names': names, 'stops': stops,
           'shapes': shapes, 'heads': heads, 'pats': pats, 'svc': svc, 'trips': trips}
    js = '/* 8.29 : réseau CTS (Strasbourg), données officielles GTFS — généré par outils/cts_gtfs829.py, ne pas modifier à la main. */\nwindow.CTS829=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(dst, 'w', encoding='utf-8').write(js)
    print(f'{dst}: {len(js) // 1024} Ko, {len(routes)} lignes, {len(stops)} arrêts, {len(pats)} trajets types, {sum(len(x[2]) for x in trips)} courses, {out["from"]}→{out["to"]}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
