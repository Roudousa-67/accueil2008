/* 8.21 : Applis › « Tram et bus » : la carte des lignes de tram et de bus autour de toi, avec leurs couleurs,
   leurs arrêts et un filtre par ligne. Données OpenStreetMap (Overpass), sans clé ni compte. Mise en cache par zone. */
(() => {
 'use strict';
 const AP = window.Applis818; if (!AP || !AP.addApp) return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('lignes821', 'Tram et bus', 'La carte des lignes de tram et de bus autour de toi, avec arrêts et couleurs (OpenStreetMap).', '8.21');
 const on = () => !window.Try750 || Try750.on('lignes821');
 const e = s => esc(s);
 const S = { lines: null, busy: false, err: '', modes: store.get('lignesModes821', { tram: true, bus: false, trolleybus: true }) || { tram: true, bus: true }, sel: null, at: null, map: null, layer: null, radius: +store.get('lignesR821', 8) || 8 };
 const ROUTES = [['tram', '🚊 Tram'], ['bus', '🚌 Bus'], ['trolleybus', '🚎 Trolleybus']];
 const where = () => typeof loc !== 'undefined' && loc ? [loc.lat, loc.lon] : null;
 const keyOf = (la, lo, r) => 'a08l_v2_' + la.toFixed(2) + '_' + lo.toFixed(2) + '_' + r;
 const okCol = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : null;
 const DEF = { tram: '#e0312b', bus: '#1f6fd1', trolleybus: '#2f9e44' };

 // Les relations « route » de la zone : géométrie de chaque tronçon et arrêts (rôle stop / platform).
 function parse(j) {
  const L = new Map(), W = new Map(), N = new Map();
  // 8.28 : réponse allégée : relations sans géométrie + chaque voie et chaque arrêt une seule fois.
  (j.elements || []).forEach(o => { if (o.type === 'way' && o.geometry) W.set(o.id, o.geometry); else if (o.type === 'node' && o.lat != null) N.set(o.id, o); });
  (j.elements || []).forEach(r => {
   if (r.type !== 'relation' || !r.tags) return; const t = r.tags, ref = (t.ref || t.name || '?').slice(0, 12), mode = t.route;
   const k = mode + ':' + ref + ':' + (t.network || '');
   const x = L.get(k) || { k, ref, mode, name: t.name || ref, net: t.network || t.operator || '', col: okCol(t.colour) || DEF[mode] || '#888', segs: [], stops: new Map(), dirs: [] };
   if (t.from || t.to) x.dirs.push((t.from || '?') + ' → ' + (t.to || '?'));
   (r.members || []).forEach(m => {
    if (m.type === 'way' && !m.geometry && W.has(m.ref)) m = Object.assign({}, m, { geometry: W.get(m.ref) });
    else if (m.type === 'node' && m.lat == null && N.has(m.ref)) { const n = N.get(m.ref); m = Object.assign({}, m, { lat: n.lat, lon: n.lon, tags: n.tags }); }
    if (m.type === 'way' && m.geometry && (!m.role || m.role === 'forward' || m.role === 'backward')) x.segs.push(m.geometry.map(g => [Math.round(g.lat * 1e5) / 1e5, Math.round(g.lon * 1e5) / 1e5]));
    else if (m.type === 'node' && /stop|platform/.test(m.role || '') && m.lat != null) { const nm = (m.tags && m.tags.name) || ''; const sk = nm || m.lat.toFixed(4) + ',' + m.lon.toFixed(4); if (!x.stops.has(sk)) x.stops.set(sk, { n: nm, ll: [m.lat, m.lon] }); }
   });
   L.set(k, x);
  });
  L.forEach(x => { const seen = new Set(); x.segs = x.segs.filter(g => { const k = g.length + ':' + g[0] + ':' + g[g.length - 1]; const k2 = g.length + ':' + g[g.length - 1] + ':' + g[0]; if (seen.has(k) || seen.has(k2)) return false; seen.add(k); return true; }); });
  return [...L.values()].filter(x => x.segs.length).map(x => Object.assign(x, { stops: [...x.stops.values()], dirs: [...new Set(x.dirs)].slice(0, 2) }))
   .sort((a, b) => (a.mode === b.mode ? 0 : a.mode === 'tram' ? -1 : b.mode === 'tram' ? 1 : 0) || a.ref.localeCompare(b.ref, 'fr', { numeric: true }));
 }
 async function load(force) {
  const w = where(); if (!w) { S.err = 'Position GPS pas encore connue.'; redraw(); return; }
  const modes = ROUTES.map(r => r[0]).filter(m => S.modes[m]); if (!modes.length) { S.lines = []; redraw(); return; }
  const k = keyOf(w[0], w[1], S.radius) + '_' + modes.join('');
  if (!force) { const c = safe(() => JSON.parse(localStorage.getItem(k) || 'null'), null); if (c && c.L && c.L.length && Date.now() - c.at < 14 * 86400000) { S.lines = c.L; S.at = w; redraw(); return; } }
  if (S.busy) return; S.busy = true; S.err = ''; redraw();
  const R = S.radius * 1000, ll = w[0].toFixed(5) + ',' + w[1].toFixed(5);
  // 8.28 : avant, chaque ligne arrivait avec tout son tracé (aller ET retour) : à Strasbourg, des Mo, coupés au bout de 17 s.
  // Maintenant : les lignes, puis chaque voie et chaque arrêt une seule fois ; et un 2e serveur si le 1er est saturé.
  const q = `[out:json][timeout:80];relation["type"="route"]["route"~"^(${modes.join('|')})$"](around:${R},${ll})->.r;.r out body;way(r.r)->.w;.w out skel geom qt;node(r.r)->.n;.n out qt;`;
  const SRV = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  let why = '';
  for (const u of SRV) {
   try {
    const t0 = Date.now(), j = await getJSON(u + '?data=' + encodeURIComponent(q), 60000);
    if (j && j.remark && !(j.elements || []).length) throw new Error(String(j.remark).slice(0, 120));
    S.lines = parse(j); S.at = w; S.sel = null; S.ms = Date.now() - t0; S.src = new URL(u).host;
    try { Object.keys(localStorage).filter(x => x.startsWith('a08l_')).slice(0, -4).forEach(x => localStorage.removeItem(x)); if (S.lines.length) localStorage.setItem(k, JSON.stringify({ at: Date.now(), L: S.lines })); } catch (err) { /* zone trop grosse pour le cache : tant pis */ }
    if (!S.lines.length) S.err = 'Aucune ligne trouvée autour de toi dans OpenStreetMap.';
    why = ''; break;
   } catch (err) { why = String(err && err.message || err).slice(0, 140); safe(() => window.dlogAdd && dlogAdd('lignes', new URL(u).host + ' : ' + why)); }
  }
  if (why) S.err = 'Lignes injoignables pour l’instant (' + (/d[ée]lai/i.test(why) ? 'serveur trop lent' : /429|too many/i.test(why) ? 'serveur saturé' : why) + '). Réessaie dans un moment, ou réduis le rayon.';
  S.busy = false; redraw();
 }
 const redraw = () => { if (typeof tab !== 'undefined' && tab === 'outils' && AP.S.sub === 'lignes') safe(() => render()); };

 function mapMount() {
  const el = document.getElementById('lmap821'); if (!el) return; if (typeof L === 'undefined') { (typeof L !== 'undefined' ? Promise.resolve() : (window.Perf725 ? Perf725.script('lib/leaflet.js') : Promise.reject())).then(mapMount, () => { el.innerHTML = '<div style="padding:20px">Carte indisponible.</div>'; }); return; }
  if (S.map && S.map.getContainer() !== el) { safe(() => S.map.remove()); S.map = null; }
  const w = S.at || where() || [48.58, 7.75];
  if (!S.map) { S.map = L.map(el, { zoomControl: false, attributionControl: true }).setView(w, 13); safe(() => Maps738.tiles(S.map, { traffic: false }), null) || L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(S.map); S.map.attributionControl.setPrefix(''); }
  if (S.layer) S.layer.remove(); S.layer = L.layerGroup().addTo(S.map);
  const L0 = (S.lines || []).filter(x => S.modes[x.mode]), sel = S.sel && L0.find(x => x.k === S.sel);
  L0.forEach(x => { const dim = sel && sel !== x; x.segs.forEach(g => L.polyline(g, { color: x.col, weight: dim ? 3 : x.mode === 'tram' ? 6 : 4, opacity: dim ? .2 : .9 }).on('click', () => act('lg821:sel:' + encodeURIComponent(x.k))).addTo(S.layer)); });
  if (sel) { sel.stops.forEach(s => L.circleMarker(s.ll, { radius: 7, color: '#fff', weight: 2, fillColor: sel.col, fillOpacity: 1 }).bindTooltip(s.n || 'Arrêt').addTo(S.layer)); const b = L.latLngBounds(sel.segs.flat()); if (b.isValid()) S.map.fitBounds(b, { padding: [30, 30] }); }
  if (where()) L.circleMarker(where(), { radius: 8, color: '#fff', weight: 3, fillColor: '#1F6FD1', fillOpacity: 1 }).addTo(S.layer);
  setTimeout(() => safe(() => S.map.invalidateSize()), 50);
 }
 const badge = x => `<span style="display:inline-flex;align-items:center;justify-content:center;min-width:40px;height:34px;padding:0 8px;border-radius:${x.mode === 'tram' ? '50%' : '8px'};background:${x.col};color:#fff;font-weight:800;font-size:16px;text-shadow:0 1px 2px #0008">${e(x.ref)}</span>`;
 function page(p) {
  if (!S.lines && !S.busy && !S.err) setTimeout(() => load(false), 0);
  setTimeout(mapMount, 0);
  const L0 = (S.lines || []).filter(x => S.modes[x.mode]), sel = S.sel && L0.find(x => x.k === S.sel);
  const side = sel ? `<div style="display:flex;align-items:center;gap:10px">${badge(sel)}<b style="font-size:18px;flex:1;min-width:0">${e(sel.name)}</b>${chipBtn(p, 'lg821:sel:', '✕')}</div><div style="font-size:13.5px;color:${p.mut};margin:6px 0">${e(sel.net)}${sel.dirs.length ? ' · ' + sel.dirs.map(e).join(' / ') : ''}</div><div style="font-size:15px;font-weight:700;margin:4px 0">${sel.stops.length} arrêts</div><div class="scroll" style="flex:1;min-height:0;overflow:auto">${sel.stops.map(s => `<div style="padding:7px 0;border-bottom:1px solid #ffffff10;display:flex;gap:8px;align-items:center"><span style="width:10px;height:10px;border-radius:50%;background:${sel.col};flex:none"></span>${e(s.n || 'Arrêt sans nom')}</div>`).join('')}</div>`
   : `<b style="font-size:17px">${S.busy ? 'Chargement des lignes…' : L0.length + ' ligne' + (L0.length > 1 ? 's' : '') + ' autour de toi'}</b>${S.err ? `<div style="color:#F0B070;margin-top:6px">${e(S.err)}</div>` : ''}<div class="scroll" style="flex:1;min-height:0;overflow:auto;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;margin-top:10px">${L0.map(x => `<button data-act="lg821:sel:${encodeURIComponent(x.k)}" title="${e(x.name)}">${badge(x)}</button>`).join('')}</div>`;
  return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">${ROUTES.map(([k, l]) => chipBtn(p, 'lg821:m:' + k, l, !!S.modes[k])).join('')}<span style="width:12px"></span>${[3, 8, 15].map(r => chipBtn(p, 'lg821:r:' + r, r + ' km', S.radius === r)).join('')}${chipBtn(p, 'lg821:reload', '↻ Recharger')}</div>
   <div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:12px;height:min(560px,62vh)"><div id="lmap821" style="border-radius:16px;overflow:hidden;background:#1b2430;min-height:0"></div><div style="background:${p.card};border-radius:16px;padding:14px;display:flex;flex-direction:column;min-height:0">${side}</div></div>
   <div style="font-size:12.5px;color:${p.mut};margin-top:8px">Tracés et arrêts d’OpenStreetMap (bénévoles) : très complets pour les trams, parfois incomplets pour les bus. Pas d’horaires en direct.</div>`;
 }
 AP.addApp('lignes', '🚊', 'Tram et bus', 'lignes821', () => S.lines ? S.lines.length + ' lignes autour de toi' : 'Les lignes autour de toi', page);

 const act0 = window.act;
 window.act = function (a) {
  if (typeof a !== 'string' || !a.startsWith('lg821:')) return act0.apply(this, arguments);
  const [, op, ...r] = a.split(':'), x = r.join(':');
  if (op === 'sel') { S.sel = x ? decodeURIComponent(x) : null; render(); return; }
  if (op === 'm') { S.modes[x] = !S.modes[x]; store.set('lignesModes821', S.modes); S.lines = null; S.err = ''; S.sel = null; render(); return; }
  if (op === 'r') { S.radius = +x; store.set('lignesR821', S.radius); S.lines = null; S.err = ''; render(); return; }
  if (op === 'reload') { load(true); return; }
  return act0.apply(this, arguments);
 };
 window.Lignes821 = { S, parse, load, page };
})();
