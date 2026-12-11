/* 8.29 : Tram et bus à Strasbourg avec les données officielles de la CTS (GTFS, Licence Ouverte v2), intégrées à l'appli :
   lignes avec leurs vraies couleurs et leurs tracés, tous les arrêts, et les prochains passages (horaires prévus),
   sans internet et sans dépendre d'un serveur. Données : cts829.js (outils/cts_gtfs829.py). */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const BOX = [48.40, 48.75, 7.50, 7.92];   // Eurométropole + 6 km autour
 const inZone = (la, lo) => la > BOX[0] && la < BOX[1] && lo > BOX[2] && lo < BOX[3];
 let D = null, idx = null, loading = null;
 function ensure() {
  if (D) return Promise.resolve(D);
  if (window.CTS829) { D = window.CTS829; return Promise.resolve(D); }
  if (!loading) loading = (window.Perf725 ? Perf725.script('cts829.js') : Promise.reject(new Error('chargeur absent'))).then(() => { D = window.CTS829 || null; if (!D) throw new Error('données CTS absentes'); return D; });
  return loading;
 }
 function dec(str) {
  const out = []; let i = 0, la = 0, lo = 0;
  while (i < str.length) {
   for (const k of [0, 1]) { let b, sh = 0, r = 0; do { b = str.charCodeAt(i++) - 63; r |= (b & 0x1f) << sh; sh += 5; } while (b >= 0x20); const v = r & 1 ? ~(r >> 1) : r >> 1; if (k) lo += v; else la += v; }
   out.push([la / 1e5, lo / 1e5]);
  }
  return out;
 }
 function build() {
  if (idx) return idx;
  const byPat = new Map(), atStop = new Map();
  D.trips.forEach(t => { (byPat.get(t[0]) || byPat.set(t[0], []).get(t[0])).push(t); });
  D.pats.forEach((p, pi) => p[3].forEach((s, pos) => { if (pos < p[3].length - 1) (atStop.get(s) || atStop.set(s, []).get(s)).push([pi, pos]); }));
  return (idx = { byPat, atStop });
 }
 const ymd = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
 function active(si, d) {
  const c = D.svc[si], v = ymd(d);
  if (c[3].includes(v)) return true; if (c[4].includes(v)) return false;
  return v >= c[1] && v <= c[2] && !!(c[0] & (1 << ((d.getDay() + 6) % 7)));
 }
 const MODE = t => t === 0 ? 'tram' : 'bus';
 // Les lignes au format de Tram et bus (lignes821.js).
 function lines() {
  if (!D) return [];
  return D.routes.map((r, ri) => {
   const segs = [0, 1].map(d => D.shapes[ri + ':' + d]).filter(Boolean).map(dec);
   const st = new Map(), dirs = new Map();
   D.pats.forEach(p => { if (p[0] !== ri) return; dirs.set(D.heads[p[2]], (dirs.get(D.heads[p[2]]) || 0) + 1); p[3].forEach(s => { const S0 = D.stops[s], n = D.names[S0[2]]; if (!st.has(n)) st.set(n, { n, ll: [S0[0], S0[1]], s }); }); });
   const order = D.pats.filter(p => p[0] === ri).sort((a, b) => b[3].length - a[3].length)[0];
   const stops = order ? [...new Set(order[3].map(s => D.names[D.stops[s][2]]))].map(n => st.get(n)).concat([...st.values()].filter(x => !order[3].some(s => D.names[D.stops[s][2]] === x.n))) : [...st.values()];
   return { k: 'cts:' + r[0], ref: r[0], mode: MODE(r[2]), name: r[1], net: 'CTS', col: r[3], txt: r[4], segs, stops, dirs: [...dirs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => '→ ' + x[0]), cts: ri };
  });
 }
 // Arrêts de même nom à moins de 500 m = la même station (quais des deux sens).
 function station(s) {
  const S0 = D.stops[s]; if (!S0) return [];
  return D.stops.map((x, i) => [x, i]).filter(([x]) => x[2] === S0[2] && hav(S0[0], S0[1], x[0], x[1]) < 0.5).map(([, i]) => i);
 }
 // Prochains passages (horaires prévus) : [{ ri, ref, col, txt, head, t (minutes depuis maintenant), at 'hh:mm' }]
 function departures(s, when, horizon) {
  if (!D) return []; build();
  const now = when || new Date(), nm = now.getHours() * 60 + now.getMinutes(), H = horizon || 120;
  const y = new Date(now.getTime() - 86400000), out = [];
  station(s).forEach(si => (idx.atStop.get(si) || []).forEach(([pi, pos]) => {
   const P = D.pats[pi], off = P[4][pos];
   (idx.byPat.get(pi) || []).forEach(([, sv, dl]) => {
    for (const [day, shift] of [[now, 0], [y, 1440]]) {
     if (!active(sv, day)) continue;
     let t0 = 0;
     for (const dt of dl) { t0 += dt; const t = t0 + off - shift - nm; if (t > H) break; if (t >= 0) out.push({ ri: P[0], head: D.heads[P[2]], t }); }
    }
   });
  }));
  return out.sort((a, b) => a.t - b.t).map(x => { const r = D.routes[x.ri], m = (nm + x.t) % 1440; return Object.assign(x, { ref: r[0], col: r[3], txt: r[4], mode: MODE(r[2]), at: String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') }); });
 }
 // Regroupé par ligne + destination, 3 prochains passages chacun.
 function board(s, when) {
  const G = new Map();
  departures(s, when).forEach(x => { const k = x.ref + '|' + x.head; const g = G.get(k) || G.set(k, Object.assign({}, x, { next: [] })).get(k); if (g.next.length < 3) g.next.push(x); });
  return [...G.values()].sort((a, b) => a.next[0].t - b.next[0].t);
 }
 function nearest(la, lo, n) {
  if (!D) return []; const seen = new Set(), out = [];
  D.stops.map((x, i) => [hav(la, lo, x[0], x[1]), i]).sort((a, b) => a[0] - b[0]).forEach(([d, i]) => { const nm = D.stops[i][2]; if (seen.has(nm) || out.length >= (n || 5)) return; seen.add(nm); out.push({ s: i, n: D.names[nm], d, ll: [D.stops[i][0], D.stops[i][1]] }); });
  return out;
 }
 const name = s => D && D.stops[s] ? D.names[D.stops[s][2]] : '';
 const until = () => D ? String(D.to).replace(/(\d{4})(\d\d)(\d\d)/, '$3/$2/$1') : '';
 const expired = (d) => D ? ymd(d || new Date()) > D.to : false;
 window.Tram829 = { ensure, inZone, lines, departures, board, nearest, station, name, until, expired, dec, data: () => D };
})();
