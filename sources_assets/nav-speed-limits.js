/* 7.95 : limitations de vitesse sans internet.
   1. Mémoire : chaque fois que la limite est connue (carte OpenStreetMap ou TomTom), l'autoradio la garde pour
      cet endroit et ce sens (cases d'environ 25 m). Au passage suivant, elle sert même sans réseau.
   2. Préchargement de l'Alsace : quand il y a du réseau, l'autoradio télécharge petit à petit (une zone toutes les
      8 s, en commençant autour de toi) toutes les routes d'Alsace qui ont une limitation sur OpenStreetMap, et les
      garde (IndexedDB). Sans réseau, la limite est lue dans ces routes.
   Ordre : limite en direct, puis mémoire, puis Alsace préchargée. Rien n'est inventé : route inconnue = pas de limite. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const OVERPASS = 'https://overpass-api.de/api/interpreter?data=';
 // Alsace (Bas-Rhin + Haut-Rhin) et ses bords, en zones de 0,15° × 0,15°.
 const BOX = { s: 47.40, n: 49.10, w: 6.80, e: 8.25 }, STEP = .15;
 const ROWS = Math.ceil((BOX.n - BOX.s) / STEP), COLS = Math.ceil((BOX.e - BOX.w) / STEP), NT = ROWS * COLS;
 const tileOf = (lat, lon) => (lat < BOX.s || lat >= BOX.n || lon < BOX.w || lon >= BOX.e) ? -1 : Math.floor((lat - BOX.s) / STEP) * COLS + Math.floor((lon - BOX.w) / STEP);
 const tileBox = i => { const r = Math.floor(i / COLS), c = i % COLS; return { s: BOX.s + r * STEP, w: BOX.w + c * STEP, n: BOX.s + (r + 1) * STEP, e: BOX.w + (c + 1) * STEP }; };
 const P = { done: new Set(), bytes: 0, busy: false, last: 0, err: '', errAt: 0, mem: new Map(), loading: new Set(), db: null };
 const kmh = v => { const x = safe(() => parseMax(v), null); return Number.isFinite(x) && x >= 5 && x <= 150 ? x : null; };

 // ---------- Stockage (IndexedDB) ----------
 function db() {
  if (P.db) return Promise.resolve(P.db);
  return new Promise((ok, ko) => { try { const r = indexedDB.open('accueil2008-lim795', 1); r.onupgradeneeded = () => r.result.createObjectStore('tiles'); r.onsuccess = () => { P.db = r.result; ok(P.db); }; r.onerror = () => ko(r.error); } catch (e) { ko(e); } });
 }
 const tx = (mode, fn) => db().then(d => new Promise((ok, ko) => { const t = d.transaction('tiles', mode), s = t.objectStore('tiles'), r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => ko(t.error); }));
 const putTile = (i, data) => tx('readwrite', s => s.put(data, i));
 const getTile = i => tx('readonly', s => s.get(i));
 const keys = () => tx('readonly', s => s.getAllKeys());
 // Liste des zones déjà téléchargées (gardée aussi en clair pour l'affichage).
 const meta = () => store.get('lim795meta', { done: [], bytes: 0 }) || { done: [], bytes: 0 };
 { const m = meta(); (m.done || []).forEach(i => P.done.add(i)); P.bytes = m.bytes || 0; }
 const saveMeta = () => store.set('lim795meta', { done: [...P.done], bytes: P.bytes });

 // Compression : [vitesse aller, vitesse retour, lat0, lon0, dlat1, dlon1, …] en 1e-5 degré.
 function pack(els) {
  const out = [];
  for (const e of els || []) {
   const t = e.tags || {}, g = e.geometry; if (!Array.isArray(g) || g.length < 2) continue;
   if (Object.keys(t).some(k => /^maxspeed.*:conditional$/.test(k))) continue;
   const f = kmh(t['maxspeed:forward'] || t.maxspeed), b = kmh(t['maxspeed:backward'] || t.maxspeed); if (!f && !b) continue;
   const a = [f || 0, b || 0]; let la = 0, lo = 0;
   g.forEach((p, k) => { const y = Math.round(p.lat * 1e5), x = Math.round(p.lon * 1e5); a.push(k ? y - la : y, k ? x - lo : x); la = y; lo = x; });
   out.push(a);
  }
  return out;
 }
 function unpack(a) { const pts = []; let y = 0, x = 0; for (let k = 2; k < a.length; k += 2) { y += a[k]; x += a[k + 1]; pts.push([y / 1e5, x / 1e5]); } return { f: a[0], b: a[1], pts }; }

 // ---------- Téléchargement de l'Alsace, zone par zone ----------
 function nextTile() {
  const l = typeof loc !== 'undefined' && loc && Number.isFinite(loc.lat) ? loc : { lat: 48.58, lon: 7.75 };
  const here = tileOf(l.lat, l.lon), r0 = here >= 0 ? Math.floor(here / COLS) : Math.floor((48.58 - BOX.s) / STEP), c0 = here >= 0 ? here % COLS : Math.floor((7.75 - BOX.w) / STEP);
  let best = -1, bd = 1e9;
  for (let i = 0; i < NT; i++) { if (P.done.has(i)) continue; const r = Math.floor(i / COLS), c = i % COLS, d = (r - r0) ** 2 + (c - c0) ** 2; if (d < bd) { bd = d; best = i; } }
  return best;
 }
 async function step() {
  if (P.busy || document.hidden || navigator.onLine === false || P.done.size >= NT) return;
  if (P.errAt && Date.now() - P.errAt < 120000) return;   // après une erreur, on attend 2 min
  const i = nextTile(); if (i < 0) return;
  P.busy = true; P.last = Date.now();
  try {
   const b = tileBox(i), bb = [b.s, b.w, b.n, b.e].map(v => v.toFixed(3)).join(',');
   const q = `[out:json][timeout:60];way[highway~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|road)$"][~"^maxspeed"~"."](${bb});out tags geom;`;
   const j = await getJSON(OVERPASS + encodeURIComponent(q));
   if (!j || !Array.isArray(j.elements)) throw Error('réponse vide');
   if (j.remark && /runtime error|timeout|too many/i.test(j.remark)) throw Error(j.remark.slice(0, 60));
   const data = pack(j.elements); await putTile(i, data);
   P.done.add(i); P.bytes += JSON.stringify(data).length; P.err = ''; saveMeta();
   P.mem.delete(i);
  } catch (e) { P.err = String(e && e.message || e).slice(0, 80); P.errAt = Date.now(); }
  finally { P.busy = false; }
 }
 setInterval(() => { safe(() => { step(); }); }, 8000);

 // ---------- Lecture : zone en mémoire vive ----------
 function tile(i) {
  if (i < 0 || !P.done.has(i)) return null;
  if (P.mem.has(i)) return P.mem.get(i);
  if (!P.loading.has(i)) { P.loading.add(i); getTile(i).then(d => { P.mem.set(i, (d || []).map(unpack)); if (P.mem.size > 9) P.mem.delete(P.mem.keys().next().value); }).catch(() => {}).finally(() => P.loading.delete(i)); }
  return null;
 }
 const rad = x => x * Math.PI / 180;
 function nearest(lat, lon, brg) {
  const ky = 111320, kx = 111320 * Math.cos(rad(lat)), ids = new Set();
  for (const dy of [-.0003, 0, .0003]) for (const dx of [-.0004, 0, .0004]) ids.add(tileOf(lat + dy, lon + dx));
  let best = null;
  for (const i of ids) { const T = tile(i); if (!T) continue;
   for (const w of T) { const p = w.pts;
    for (let k = 1; k < p.length; k++) {
     const ax = (p[k - 1][1] - lon) * kx, ay = (p[k - 1][0] - lat) * ky, bx = (p[k][1] - lon) * kx, by = (p[k][0] - lat) * ky;
     const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, -(ax * vx + ay * vy) / L)), d = Math.hypot(ax + u * vx, ay + u * vy);
     if (d > 18 || (best && d >= best.d)) continue;
     const segBrg = (Math.atan2(vx, vy) * 180 / Math.PI + 360) % 360;
     let v; if (brg == null) v = Math.min(w.f || 999, w.b || 999); else { const diff = Math.abs(((brg - segBrg) + 540) % 360 - 180); v = diff < 90 ? (w.f || w.b) : (w.b || w.f); }
     if (v && v < 999) best = { d, v };
    } } }
  return best ? best.v : null;
 }

 // ---------- Mémoire des limites déjà vues ----------
 const MEM_MAX = 40000;
 let memo = store.get('limMem795', {}) || {}, memoN = Object.keys(memo).length, memoDirty = false;
 const cell = (lat, lon) => Math.round(lat * 4000) + ':' + Math.round(lon * 2700);   // ~ 28 m × 28 m
 const dir = b => b == null ? '' : String(Math.round(b / 45) % 8);
 function learn(lat, lon, brg, v) {
  if (!Number.isFinite(lat) || !(v > 0)) return;
  const k = cell(lat, lon) + '/' + dir(brg); if (memo[k] === v) return;
  if (memo[k] == null) memoN++;
  memo[k] = v; memoDirty = true;
  if (memoN > MEM_MAX) { const ks = Object.keys(memo); ks.slice(0, ks.length - MEM_MAX).forEach(x => delete memo[x]); memoN = MEM_MAX; }
 }
 setInterval(() => { if (memoDirty) { memoDirty = false; safe(() => store.set('limMem795', memo)); } }, 30000);
 function recall(lat, lon, brg) {
  const c = cell(lat, lon), d = dir(brg);
  if (d && memo[c + '/' + d]) return memo[c + '/' + d];
  for (let k = 0; k < 8; k++) if (memo[c + '/' + k]) return memo[c + '/' + k];
  return memo[c + '/'] || null;
 }

 // ---------- Limite à utiliser ----------
 const fresh = () => typeof loc !== 'undefined' && loc && Number.isFinite(loc.lat) && Date.now() - (loc.ts || 0) < 10000;
 const head = () => (loc && Number.isFinite(loc.brg) && loc.brg >= 0 && (loc.spd || 0) > 2) ? loc.brg : null;
 let lastBrg = null;
 function current() {
  if (!fresh()) return { v: null, src: '' };
  const h = head(); if (h != null) lastBrg = h;
  const live = typeof limit === 'number' && limit > 0 ? limit : null;
  if (live) { learn(loc.lat, loc.lon, lastBrg, live); return { v: live, src: 'direct' }; }
  const m = recall(loc.lat, loc.lon, lastBrg); if (m) return { v: m, src: 'mémoire' };
  const a = nearest(loc.lat, loc.lon, lastBrg); if (a) return { v: a, src: 'Alsace préchargée' };
  return { v: null, src: '' };
 }
 const status = () => ({ zones: P.done.size, total: NT, mo: P.bytes / 1048576, memory: memoN, err: P.err, busy: P.busy });
 window.Lim795 = { current, learn, recall, nearest, pack, unpack, status, step, tileOf, P, NT, forget: () => { memo = {}; memoN = 0; memoDirty = true; } };
})();
