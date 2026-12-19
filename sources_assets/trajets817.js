/* 8.49 : Trajets, les deux points demandés sur la capture.
   1) La map de chaque trajet est cliquable : un toucher sur le petit tracé
      (ou sur le grand tracé de la fiche) ouvre la GRANDE CARTE plein écran,
      avec le tracé complet, le départ en vert et l'arrivée en rouge, pour
      voir où on est allé. Zoom et déplacement au doigt, fermeture en un toucher.
   2) Le profil qui a roulé est affiché sur chaque trajet (pastille couleur
      du conducteur + prénom, « Non renseigné » pour les anciens trajets sans
      conducteur), dans la fiche et sur la grande carte, avec un filtre par
      conducteur en haut de la liste (Tous · chaque profil · Non renseigné).
   Carte plus fluide (demande « La carte peux était plus fluide ») :
   tuiles gardées en cache (keepBuffer + carte conservée en mémoire à la
   fermeture, réouverture sans recharger), zoom/déplacement composés par
   le GPU (will-change/translateZ, animation de zoom Leaflet, rendu canvas
   du tracé), tracé affiché simplifié (Douglas-Peucker, données GPS
   d'origine inchangées) et préchargement en tâche de fond des tuiles du
   trajet sélectionné (ou du premier) + de la bibliothèque Leaflet.
   Le conducteur vient des données existantes (driver733, posé au démarrage
   du trajet avec le profil actif, modifiable dans « Carte et détails ») :
   rien n'est inventé, aucun trajet n'est effacé.
   8.17 : chantier 4, « Trajets refait » (choix du 9/12/2026, docs/chantiers/CHANTIERS_RETENUS.md).
   Trajets › Trajets :
   - en haut, la période en 4 chiffres : km, temps au volant, carburant (€), conso moyenne ;
   - à gauche, les trajets en cartes : petit tracé, « Hier · 19:45 », départ → arrivée, km · durée · coût ;
   - à droite, les km par jour des 7 derniers jours et les trajets fréquents ;
   - un appui sur un trajet ouvre sa fiche : grand tracé, distance, durée, vitesse moyenne et max, conso, coût,
     avec « Carte et détails » (l'ancienne fiche : carte, conducteur, note, export).
   Rien n'est effacé : « Recherche avancée » rouvre l'ancienne liste avec tous ses filtres.
   Données : celles de journeys733.js (tracés de v47.js + anciens trajets). Le tracé GPS n'a pas l'heure de chaque point :
   pas de courbe de vitesse ni d'arrêts (on ne les invente pas). */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('trajets817', 'Trajets refait', 'Le mois en 4 chiffres, les trajets avec leur tracé, la fiche d’un trajet en un appui.', '8.17');
 const on = () => (!window.Try750 || Try750.on('trajets817')) && !!window.Journeys733;
 const J = () => window.Journeys733;
 const S = { pick: null, old: false, limit: 0 };
 // Zoom/pan GPU : les panneaux et tuiles Leaflet sont composés par le GPU
 // (transform), sans repeindre la page à chaque déplacement du doigt.
 safe(() => {
  if (!document.head || document.getElementById('tjfluid849css')) return;
  const st = document.createElement('style'); st.id = 'tjfluid849css';
  st.textContent = '#tjmap849map{touch-action:none;transform:translateZ(0)}'
   + '#tjmap849 .leaflet-pane,#tjmap849 .leaflet-tile-container,#tjmap849 .leaflet-zoom-animated{will-change:transform}'
   + '#tjmap849 .leaflet-tile{will-change:transform;backface-visibility:hidden}'
   + '#tjmap849 .leaflet-overlay-pane canvas{will-change:transform}'
   + '#tjmap849 .leaflet-fade-anim .leaflet-tile{transition:none}';
  document.head.appendChild(st);
 });
 const escH = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const n1 = v => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
 const eur = v => v.toFixed(2).replace('.', ',') + ' €';
 const dur = min => { min = Math.max(0, Math.round(min)); return min < 60 ? min + ' min' : Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0'); };
 // Formats créés une seule fois : toLocale…String recrée son formateur à chaque appel (lent sur l'autoradio).
 const FT = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }), FW = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' }), FD = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
 const hhmm = t => FT.format(new Date(t));
 const WC = new Map();
 function when(t) { const day0 = new Date().toDateString(), key = t + '|' + day0; let v = WC.get(key); if (v) return v; if (WC.size > 800) WC.clear(); v = when0(t); WC.set(key, v); return v; }
 function when0(t) {
  const d = new Date(t), now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), d0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const k = Math.round((t0 - d0) / 864e5);
  const day = k === 0 ? 'Aujourd’hui' : k === 1 ? 'Hier' : k < 7 ? FW.format(d).replace(/^./, c => c.toUpperCase()) : FD.format(d);
  return day + ' · ' + hhmm(t);
 }
 // « 12 Rue du Rhin, Strasbourg » → « Strasbourg » : la ville se lit d'un coup d'œil (l'adresse complète reste dans la fiche).
 const place = s => { const a = String(s || '').split(',').map(x => x.trim()).filter(Boolean); return (a.length > 1 ? a[a.length - 1] : a[0] || '').replace(/^\d{5}\s+/, ''); };
 // ---------- Profil qui a roulé (8.49) ----------
 const driverName = t => { const id = t && t.driver; const names = safe(() => profiles(), []) || []; return Number.isInteger(id) && id >= 0 && id < names.length ? names[id] : 'Non renseigné'; };
 const driverColor = t => safe(() => J().driverColor(t && t.driver), '#a7b1ba') || '#a7b1ba';
 const driverBadge = (p, t, big) => `<span data-driver849="${escH(driverName(t))}" style="display:inline-flex;align-items:center;gap:7px;flex:none;max-width:100%;padding:${big ? '7px 14px' : '4px 11px'};border-radius:999px;background:${p.card2};color:${p.txt};font-size:${big ? 17 : 14}px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span style="width:${big ? 14 : 11}px;height:${big ? 14 : 11}px;border-radius:50%;background:${driverColor(t)};flex:none;box-shadow:0 0 0 2px #ffffff55"></span>👤 ${escH(driverName(t))}</span>`;
 const route = t => { const a = place(t.from), b = place(t.to);
  if (!a && !b) return 'Trajet sans adresse';
  if (a && a === b) return 'Dans ' + escH(a);
  return `${escH(a || 'Départ ?')} → ${escH(b || 'Arrivée ?')}`; };

 // ---------- Tracé simplifié pour l'affichage (données intactes) ----------
 // Douglas-Peucker : on ne dessine que les points qui changent vraiment la
 // forme (tolérance ~1 pixel à l'écran), départ et arrivée toujours gardés.
 // Un trajet de milliers de positions GPS devient quelques centaines de
 // points : le zoom et le déplacement ne rament plus. L'original n'est
 // jamais modifié, seule la copie dessinée est simplifiée.
 function simplify(P, maxPts) {
  if (!P || P.length <= 2) return (P || []).slice();
  const lat0 = P[0][0] * Math.PI / 180, kx = 111320 * Math.cos(lat0), ky = 110540;
  const X = P.map(q => (q[1] - P[0][1]) * kx), Y = P.map(q => (q[0] - P[0][0]) * ky);
  let mnx = 1e18, mxx = -1e18, mny = 1e18, mxy = -1e18;
  for (let i = 0; i < P.length; i++) { if (X[i] < mnx) mnx = X[i]; if (X[i] > mxx) mxx = X[i]; if (Y[i] < mny) mny = Y[i]; if (Y[i] > mxy) mxy = Y[i]; }
  const diag = Math.hypot(mxx - mnx, mxy - mny) || 1;
  const cap = maxPts || 700;
  // Entrée bornée (autoradio) : au-delà de 2000 positions, un point sur
  // N suffit pour la forme affichée, puis Douglas-Peucker affine.
  let idxs = P.map((_, i) => i);
  if (idxs.length > 2000) { const k = Math.ceil(idxs.length / 2000); idxs = idxs.filter((_, i) => i % k === 0 || i === idxs.length - 1); }
  let tol = Math.max(1.5, diag / 1000);
  for (let pass = 0; pass < 10 && idxs.length > 2; pass++) {
   const keep = new Uint8Array(idxs.length); keep[0] = keep[idxs.length - 1] = 1;
   const stack = [[0, idxs.length - 1]];
   while (stack.length) {
    const [a, b] = stack.pop(); if (b <= a + 1) continue;
    const ia = idxs[a], ib = idxs[b];
    const dx = X[ib] - X[ia], dy = Y[ib] - Y[ia], len = Math.hypot(dx, dy) || 1;
    let dmax = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
     const ii = idxs[i];
     const d = Math.abs(dy * X[ii] - dx * Y[ii] + X[ib] * Y[ia] - Y[ib] * X[ia]) / len;
     if (d > dmax) { dmax = d; idx = i; }
    }
    if (dmax > tol && idx > 0) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
   }
   idxs = idxs.filter((_, i) => keep[i]);
   if (idxs.length <= cap) break;
   tol *= Math.max(1.9, idxs.length / cap);
  }
  return idxs.map(i => P[i]);
 }
 // ---------- Tracé en SVG (mis en cache : le décodage coûte) ----------
 const cache = new Map();
 function pts(t) {
  if (!t.track) return [];
  if (cache.has(t.id)) return cache.get(t.id);
  let p = safe(() => trkLoad(t.id), []) || [];
  if (p.length > 140) p = simplify(p, 140);
  if (cache.size > 80) cache.clear();
  cache.set(t.id, p); return p;
 }
 // ---------- Préchargement des tuiles (cache navigateur) ----------
 // Dès la liste Trajets affichée, en tâche de fond et une seule fois par
 // trajet : bibliothèque Leaflet + tuiles du cadrage du trajet sélectionné
 // (ou du premier avec tracé), anneau autour pour le déplacement, et le
 // centre au zoom suivant. À l'ouverture, la carte est déjà là.
 const preloaded849 = new Set(), tileImgs849 = new Map();
 const mercX = lon => lon / 360 + .5;
 const mercY = lat => { const r = Math.max(-85, Math.min(85, lat)) * Math.PI / 180; return .5 - Math.log(Math.tan(Math.PI / 4 + r / 2)) / (2 * Math.PI); };
 function tileUrl849(tpl, z, x, y) {
  const n = Math.pow(2, z); if (y < 0 || y >= n) return null;
  x = ((x % n) + n) % n;
  return tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y).replace('{s}', 'a').replace('{r}', '');
 }
 function preloadTrip(t) {
  if (!t || !t.track || typeof Image === 'undefined') return;
  const conn = safe(() => navigator.connection, null);
  if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;
  const P = pts(t); if (P.length < 2) return;
  const tpl = (window.Maps738 && Maps738.PROVIDERS) ? Maps738.PROVIDERS[Maps738.provider || 0][0]
   : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  let x0 = 1, x1 = 0, y0 = 1, y1 = 0;
  P.forEach(q => { const x = mercX(q[1]), y = mercY(q[0]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  const zx = (x1 - x0) > 0 ? Math.log2(980 / (256 * (x1 - x0))) : 16;
  const zy = (y1 - y0) > 0 ? Math.log2(520 / (256 * (y1 - y0))) : 16;
  const z = Math.max(3, Math.min(16, Math.floor(Math.min(zx, zy))));
  const n = Math.pow(2, z), cx = (x0 + x1) / 2 * n, cy = (y0 + y1) / 2 * n, urls = [];
  for (let x = Math.floor(x0 * n) - 1; x <= Math.floor(x1 * n) + 1; x++)
   for (let y = Math.floor(y0 * n) - 1; y <= Math.floor(y1 * n) + 1; y++) {
    const u = tileUrl849(tpl, z, x, y); if (u) urls.push([Math.hypot(x + .5 - cx, y + .5 - cy), u]);
   }
  urls.sort((a, b) => a[0] - b[0]);
  const list = urls.slice(0, 34).map(u => u[1]);
  if (z < 16) { // centre au zoom suivant : le premier pincement est prêt
   const n2 = n * 2;
   for (let x = Math.floor(cx * 2) - 1; x <= Math.floor(cx * 2); x++)
    for (let y = Math.floor(cy * 2) - 1; y <= Math.floor(cy * 2); y++) {
     const u = tileUrl849(tpl, z + 1, x, y); if (u) list.push(u);
    }
  }
  list.forEach((u, i) => {
   if (tileImgs849.has(u)) return;
   setTimeout(() => {
    if (tileImgs849.has(u)) return;
    const im = new Image(); im.decoding = 'async';
    try { im.fetchPriority = 'low'; } catch (e) {}
    im.src = u;
    if (tileImgs849.size > 240) tileImgs849.delete(tileImgs849.keys().next().value);
    tileImgs849.set(u, im);
   }, i * 35);
  });
 }
 function preloadSoon(t) {
  if (!t || !t.track || preloaded849.has(t.id)) return;
  preloaded849.add(t.id);
  const run = () => {
   if (typeof L === 'undefined' && window.Maps738 && Maps738.ensure) Maps738.ensure().catch(() => {});
   safe(() => preloadTrip(t));
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 1500 });
  else setTimeout(run, 400);
 }
 function svg(t, w, h, col, big) {
  const p = pts(t);
  const bg = `<rect width="${w}" height="${h}" rx="${big ? 14 : 10}" fill="#1d2a33"/>`;
  if (p.length < 2) return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;flex:none">${bg}<text x="${w / 2}" y="${h / 2 + 5}" text-anchor="middle" fill="#7c8a94" font-size="${big ? 16 : 12}" font-family="Inter,sans-serif">sans tracé</text></svg>`;
  const la = p.map(q => q[0]), lo = p.map(q => q[1]);
  const mnx = Math.min(...lo), mxx = Math.max(...lo), mny = Math.min(...la), mxy = Math.max(...la);
  const kx = Math.cos((mny + mxy) / 2 * Math.PI / 180), pad = big ? 22 : 9;
  const sx = (mxx - mnx) * kx || 1e-5, sy = (mxy - mny) || 1e-5, s = Math.min((w - 2 * pad) / sx, (h - 2 * pad) / sy);
  const ox = (w - sx * s) / 2, oy = (h - sy * s) / 2;
  const xy = q => [(ox + (q[1] - mnx) * kx * s).toFixed(1), (h - oy - (q[0] - mny) * s).toFixed(1)];
  const line = p.map(q => xy(q).join(',')).join(' '), a = xy(p[0]), b = xy(p[p.length - 1]);
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;flex:none">${bg}<polyline points="${line}" fill="none" stroke="${col}" stroke-width="${big ? 5 : 3}" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]}" r="${big ? 7 : 4}" fill="#34C759"/><circle cx="${b[0]}" cy="${b[1]}" r="${big ? 7 : 4}" fill="#E0312B"/></svg>`;
 }

 // ---------- Calculs ----------
 const mins = t => Math.max(0, (t.end - t.start) / 60000);
 const costOf = t => safe(() => J().cost(t), null);
 function kpis(list) {
  const n = safe(() => J().totals(list), { km: 0, minutes: 0, litres: 0, euros: 0, knownLitres: 0, knownCost: 0, count: 0 });
  const cons = n.knownLitres && n.km ? list.filter(t => t.cons > 0).reduce((a, t) => a + t.km * t.cons / 100, 0) / list.filter(t => t.cons > 0).reduce((a, t) => a + (+t.km || 0), 0) * 100 : 0;
  return { n, cons };
 }
 function perDay(all) {
  const out = [], d = new Date(); d.setHours(0, 0, 0, 0);
  for (let i = 6; i >= 0; i--) {
   const a = new Date(d); a.setDate(d.getDate() - i); const b = new Date(a); b.setDate(a.getDate() + 1);
   out.push({ lbl: i === 0 ? 'auj.' : a.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', ''), km: all.filter(t => t.start >= +a && t.start < +b).reduce((s, t) => s + (+t.km || 0), 0), today: i === 0 });
  }
  return out;
 }
 function frequent(list) {
  const m = new Map();
  list.forEach(t => { const a = place(t.from), b = place(t.to); if (!a || !b || a === b) return; const k = a + ' → ' + b; const o = m.get(k) || { k, n: 0, min: 0 }; o.n++; o.min += mins(t); m.set(k, o); });
  return [...m.values()].filter(o => o.n >= 2).sort((x, y) => y.n - x.n).slice(0, 4);
 }
 const PER = [['week', 'Semaine'], ['month', 'Mois'], ['year', 'Année'], ['all', 'Tout']];
 const perLbl = () => ({ day: 'Aujourd’hui', week: 'Cette semaine', month: 'Ce mois', year: 'Cette année', all: 'Depuis le début', dates: 'Ces dates' }[J().state.period] || 'Période');

 // ---------- Page ----------
 function page(p) {
  const st = J().state, list = J().filtered(), all = J().rows(), k = kpis(list);
  const col = p.acc || '#E0312B';
  const kpi = (a, b) => `<div style="background:${p.card};border-radius:16px;padding:12px 16px;min-width:0"><div style="font-size:14px;color:${p.mut};font-weight:600">${a}</div><div style="font-size:30px;font-weight:800;letter-spacing:-.02em;white-space:nowrap">${b}</div></div>`;
  const live = typeof trk !== 'undefined' && trk ? `<button data-act="tj817:live" style="display:flex;align-items:center;gap:10px;width:100%;min-height:52px;margin-bottom:10px;padding:0 16px;border-radius:14px;background:#163020;color:#8FD9A8;font-size:17px;font-weight:700;text-align:left">● Trajet en cours${trk.km ? ' · ' + n1(trk.km) + ' km' : ''}<span style="flex:1"></span>Voir ›</button>` : '';
  const limit849 = S.limit || ((typeof window !== 'undefined' && window.innerHeight && window.innerHeight < 500) ? 2 : 60);
  const cards = list.slice(0, limit849).map(t => { const c = costOf(t);
   return `<button data-act="tj817:pick:${escH(t.id)}" style="display:flex;gap:14px;align-items:center;width:100%;min-height:92px;padding:8px;border-radius:16px;background:${S.pick === t.id ? p.card2 : p.card};color:${p.txt};text-align:left;margin-bottom:8px;${S.pick === t.id ? `outline:2px solid ${col}` : ''}">
    <span data-act="tj817:map:${escH(t.id)}" role="button" aria-label="Ouvrir la grande carte de ce trajet" title="Toucher : grande carte plein écran" style="position:relative;flex:none;display:block;border-radius:10px;overflow:hidden">${svg(t, 132, 76, driverColor(t))}<span style="position:absolute;right:5px;bottom:5px;background:#000c;color:#fff;border-radius:999px;padding:3px 9px;font-size:12.5px;font-weight:800">🗺️ Carte</span></span><div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:8px;min-width:0"><span style="font-size:13px;color:${p.mut};font-weight:600;white-space:nowrap">${when(t.start)}</span>${driverBadge(p, t)}</div>
    <div style="font-size:18px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px">${route(t)}</div>
    <div style="font-size:15px;color:${p.mut}">${n1(+t.km || 0)} km · ${dur(mins(t))}${c != null ? ' · ' + eur(c) : ''}</div></div></button>`; }).join('');
  const days = perDay(all), mx = Math.max(1, ...days.map(d => d.km)), fq = frequent(all);
  const right = `<div style="background:${p.card};border-radius:16px;padding:14px 18px;min-height:0;overflow-y:auto">
   <div style="font-size:18px;font-weight:700">Km par jour</div>
   <div style="display:flex;align-items:flex-end;gap:10px;height:150px;margin-top:10px">${days.map(d => `<div style="flex:1;text-align:center;min-width:0"><div style="font-size:12px;color:${p.mut};margin-bottom:3px">${d.km ? Math.round(d.km) : ''}</div><div style="height:${Math.max(3, d.km / mx * 110)}px;background:${d.today ? col : '#3A3B44'};border-radius:6px 6px 0 0"></div><div style="font-size:13px;color:${d.today ? p.txt : p.mut};margin-top:4px;font-weight:${d.today ? 700 : 500}">${d.lbl}</div></div>`).join('')}</div>
   <div style="font-size:18px;font-weight:700;margin-top:18px">Trajets fréquents</div>
   ${fq.length ? fq.map(o => `<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid #ffffff12;margin-top:6px;font-size:15px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escH(o.k)}</span><b style="white-space:nowrap">×${o.n} · ${dur(o.min / o.n)}</b></div>`).join('') : `<div style="font-size:15px;color:${p.mut};margin-top:8px">Ils apparaissent quand tu fais au moins deux fois le même trajet.</div>`}</div>`;
  const pick = S.pick && all.find(t => t.id === S.pick);
  const names849 = safe(() => profiles(), []) || [];
  const inPeriod = all.filter(t => { const b = safe(() => J().bounds(), { start: 0, end: Infinity }); return t.start >= b.start && t.start < b.end; });
  const drvCount = v => inPeriod.filter(t => v === 'all' ? true : String(t.driver ?? 'unknown') === v).length;
  const drvChips = [['all', '👥 Tous conducteurs'], ...names849.map((n, i) => [String(i), '👤 ' + n]), ['unknown', 'Non renseigné']]
   .map(([v, l]) => chipBtn(p, 'tj817:drv:' + v, escH(l) + ' (' + drvCount(v) + ')', String(st.driver || 'all') === v)).join('');
  const head = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">${PER.map(([v, l]) => chipBtn(p, 'tj817:per:' + v, l, st.period === v)).join('')}<span style="flex:1"></span>${chipBtn(p, 'tj817:old', '🔎 Recherche avancée')}</div>
  <div data-driverfilter849="1" style="display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap"><span style="font-size:14px;font-weight:700;color:${p.mut}">Qui a roulé :</span>${drvChips}</div>`;
  const body = `${head}
  <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:10px">${kpi(perLbl(), n1(k.n.km) + ' km')}${kpi('Au volant', dur(k.n.minutes))}${kpi('Carburant', k.n.knownCost ? eur(k.n.euros) : '—')}${kpi('Conso moyenne', k.cons > 0 ? n1(k.cons) + ' L/100' : '—')}</div>
  <div style="display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:12px;flex:1;min-height:0;position:relative">
   <div class="scroll" style="min-height:0;overflow-y:auto">${live}${cards}${list.length > limit849 ? `<button data-act="tj817:more" style="position:sticky;bottom:0;width:100%;min-height:56px;border-radius:14px;background:${p.card2};color:${p.txt};font-size:17px;font-weight:800;margin-bottom:8px;box-shadow:0 -6px 18px #000a">Afficher les ${list.length - limit849} autres trajets</button>` : ''}${cards ? '' : `<div style="text-align:center;padding:40px 20px;color:${p.mut};font-size:18px">Aucun trajet sur cette période.<br><span style="font-size:15px">Chaque trajet s’enregistre tout seul quand tu roules.</span></div>`}</div>
   ${pick ? detail(p, pick) : right}</div>`;
  preloadSoon(pick || list.find(t => t.track));
  return pageFrame(p, `<div style="display:flex;flex-direction:column;flex:1;min-height:0" data-tj817="1">${body}</div>`);
 }
 function detail(p, t) {
  const c = costOf(t), m = mins(t), v = m > 0 ? (+t.km || 0) / (m / 60) : 0;
  const tile = (a, b) => `<div style="background:${p.card2};border-radius:12px;padding:10px 12px;min-width:0"><div style="font-size:13px;color:${p.mut}">${a}</div><div style="font-weight:800;font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${b}</div></div>`;
  return `<div style="background:${p.card};border-radius:16px;padding:14px 16px;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px">
   <div style="display:flex;align-items:flex-start;gap:10px"><div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="font-size:13px;color:${p.mut};font-weight:600">${when(t.start)} → ${hhmm(t.end)}</span>${driverBadge(p, t, true)}</div><div style="font-size:22px;font-weight:800;line-height:1.2;margin-top:4px">${route(t)}</div></div>
   <button data-act="tj817:close" aria-label="Fermer" style="flex:none;width:48px;height:48px;border-radius:50%;background:${p.card2};color:${p.txt};font-size:20px">✕</button></div>
   <button data-act="tj817:map:${escH(t.id)}" aria-label="Ouvrir la grande carte plein écran de ce trajet" style="position:relative;display:block;width:100%;padding:0;border-radius:14px;overflow:hidden;text-align:left">${svg(t, 470, 210, driverColor(t), true)}<span style="position:absolute;right:10px;bottom:10px;background:#000d;color:#fff;border-radius:999px;padding:8px 16px;font-size:16px;font-weight:800">🗺️ Grande carte plein écran</span></button>
   <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${tile('Distance', n1(+t.km || 0) + ' km')}${tile('Durée', dur(m))}${tile('Vitesse moy.', v ? Math.round(v) + ' km/h' : '—')}${tile('Vitesse max', t.max > 0 ? Math.round(t.max) + ' km/h' : '—')}${tile('Conso', t.cons > 0 ? n1(t.cons) + ' L/100' : '—')}${tile('Coût', c != null ? eur(c) : '—')}</div>
   ${t.from || t.to ? `<div style="font-size:14px;color:${p.mut}">${escH(t.from || '?')} → ${escH(t.to || '?')}</div>` : ''}
   ${t.note ? `<div style="font-size:15px;color:${p.mut}">📝 ${escH(t.note)}</div>` : ''}
   <div style="display:flex;gap:8px;flex-wrap:wrap">${chipBtn(p, 'tj817:map:' + escH(t.id), '🗺️ Grande carte plein écran', true)}${chipBtn(p, 'journey733:select:' + escH(t.id), 'Carte et détails')}</div></div>`;
 }

 // ---------- 1) Grande carte plein écran (8.49, fluide) ----------
 // La carte Leaflet et ses tuiles sont CONSERVÉES en mémoire à la
 // fermeture : rouvrir (même trajet ou un autre) ne recharge rien, seul
 // le tracé est remplacé. Tuiles en cache autour de l'écran
 // (keepBuffer, voir Maps738.tiles), zoom animé par le GPU, tracé
 // simplifié dessiné sur canvas.
 let bigMap = null, bigGroup = null, bigMapEl = null;
 function closeMap() { const o = document.getElementById('tjmap849'); if (o) o.remove(); }
 function openMap(id) {
  const t = J().rows().find(x => String(x.id) === String(id)); if (!t) return;
  closeMap();
  const P = safe(() => trkLoad(t.id), []) || [];
  const Q = P.length > 1 ? simplify(P, 700) : P;
  const o = document.createElement('div'); o.id = 'tjmap849';
  o.style.cssText = 'position:absolute;inset:0;z-index:90;background:#05080b;color:#fff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif';
  o.innerHTML = `<div style="display:flex;align-items:center;gap:12px;padding:12px 64px 12px 16px;flex:none;flex-wrap:nowrap">
    <button data-act="tj817:mapx" style="flex:none;min-height:54px;padding:0 20px;border-radius:14px;background:#ffffff1f;color:#fff;font-size:18px;font-weight:800">✕ Fermer la carte</button>
    <div style="flex:1;min-width:0"><div style="font-size:23px;font-weight:800;line-height:1.15">🗺️ ${route(t)}</div>
    <div style="font-size:15px;color:#c7cfd8;margin-top:2px">${when(t.start)} → ${hhmm(t.end)} · ${n1(+t.km || 0)} km · ${dur(mins(t))}</div></div>
    <span style="display:inline-flex;flex:none;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;background:#ffffff1f;font-size:18px;font-weight:800"><span style="width:15px;height:15px;border-radius:50%;background:${driverColor(t)};box-shadow:0 0 0 2px #ffffff66"></span>👤 ${escH(driverName(t))} a roulé</span></div>
   <div id="tjmap849map" data-fluid849="tuiles-cache zoom-gpu trace-simplifie precharge" style="flex:1;min-height:0;position:relative;background:#1d2a33">${P.length < 2 ? '<div style="padding:28px;font-size:19px;line-height:1.5">Le tracé GPS n’est pas disponible pour ce trajet (ancien trajet sans parcours enregistré).<br>Le départ et l’arrivée enregistrés sont écrits ci-dessous.</div>' : ''}</div>
   <div style="display:flex;gap:14px;align-items:center;padding:12px 16px;flex:none;flex-wrap:wrap;font-size:17px">
    <span><b style="color:#34C759">● Départ</b> ${escH(t.from || 'Adresse de départ inconnue')}</span>
    <span style="flex:1"></span>
    <span><b style="color:#ff5a52">● Arrivée</b> ${escH(t.to || 'Adresse d’arrivée inconnue')}</span>
    ${P.length > 1 ? `<span style="color:#9fb0bf;font-size:14px">${P.length} positions GPS${Q.length < P.length ? ' · tracé affiché simplifié à ' + Q.length + ' points pour la fluidité' : ''} · zoome et déplace la carte au doigt</span>` : ''}</div>`;
  (document.getElementById('screen') || document.body).appendChild(o);
  if (P.length < 2) return;
  preloadSoon(t);
  const mount = (tries) => {
   let el = document.getElementById('tjmap849map'); if (!el || typeof L === 'undefined') return;
   if (!el.clientWidth && (tries || 0) < 3 && typeof requestAnimationFrame === 'function') { requestAnimationFrame(() => mount((tries || 0) + 1)); return; }
   if (bigMap && bigMapEl && el !== bigMapEl && el.replaceWith) { el.replaceWith(bigMapEl); el = bigMapEl; }
   if (!bigMap) {
    bigMapEl = el;
    bigMap = L.map(el, {
     zoomControl: false, attributionControl: true,
     preferCanvas: true, renderer: L.canvas ? L.canvas({ padding: .5 }) : undefined,
     zoomAnimation: true, fadeAnimation: false, markerZoomAnimation: false,
     zoomSnap: 0, zoomDelta: .5, wheelPxPerZoomLevel: 90,
     inertia: true, inertiaDeceleration: 2800, inertiaMaxSpeed: 2200, easeLinearity: .22,
     bounceAtZoomLimits: false, worldCopyJump: true, tapTolerance: 18,
     boxZoom: false, keyboard: false,
    });
    if (L.control && L.control.zoom) L.control.zoom({ position: 'bottomright' }).addTo(bigMap);
    if (bigMap.attributionControl && bigMap.attributionControl.setPrefix) bigMap.attributionControl.setPrefix('');
    if (window.Maps738 && Maps738.tiles) Maps738.tiles(bigMap);
    else L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap', keepBuffer: 4, updateWhenIdle: false, updateWhenZooming: false, detectRetina: false }).addTo(bigMap);
    bigGroup = L.layerGroup ? L.layerGroup().addTo(bigMap) : null;
   }
   if (bigGroup && bigGroup.clearLayers) bigGroup.clearLayers();
   const add = layer => bigGroup ? layer.addTo(bigGroup) : layer.addTo(bigMap);
   add(L.polyline(Q, { color: '#ffffff', weight: 11, opacity: .92, lineJoin: 'round', smoothFactor: 2.5, interactive: false }));
   const line = add(L.polyline(Q, { color: driverColor(t), weight: 6, lineJoin: 'round', lineCap: 'round', smoothFactor: 2.5, interactive: false }));
   add(L.circleMarker(P[0], { radius: 11, color: '#fff', weight: 4, fillColor: '#34C759', fillOpacity: 1 })).bindTooltip('Départ : ' + (t.from || ''), { permanent: true, direction: 'top' });
   add(L.circleMarker(P[P.length - 1], { radius: 11, color: '#fff', weight: 4, fillColor: '#E0312B', fillOpacity: 1 })).bindTooltip('Arrivée : ' + (t.to || ''), { permanent: true, direction: 'top' });
   if (bigMap.invalidateSize) bigMap.invalidateSize({ animate: false, pan: false });
   bigMap.fitBounds(line.getBounds(), { padding: [72, 72], maxZoom: 16, animate: false });
  };
  if (typeof L !== 'undefined') mount(0);
  else if (window.Maps738 && Maps738.ensure) Maps738.ensure().then(() => mount(0)).catch(() => { const el = document.getElementById('tjmap849map'); if (el && !bigMap) el.innerHTML = '<div style="padding:28px;font-size:19px">Carte indisponible pour le moment (bibliothèque de cartes non chargée). Le tracé reste enregistré.</div>'; });
 }

 // ---------- Branchements ----------
 const pt0 = window.pageTrips;
 window.pageTrips = function (p) {
  if (on() && tripSub === 'hist' && !S.old && !J().state.selected && J().state.view !== 'fuel') return safe(() => page(p), null) || pt0.apply(this, arguments);
  if (on() && tripSub === 'hist' && S.old && !J().state.selected) {
   const html = String(pt0.apply(this, arguments));
   return html.replace('<div style="min-height:0;display:flex;flex-direction:column">', '<div style="min-height:0;display:flex;flex-direction:column"><div style="margin-bottom:8px">' + chipBtn(p, 'tj817:new', '← Nouvelle vue des trajets') + '</div>');
  }
  return pt0.apply(this, arguments);
 };
 const a0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string' && a.startsWith('tj817:')) {
   const [, op, ...rest] = a.split(':'), v = rest.join(':');
   if (op === 'map') { S.pick = v; openMap(v); return; }
   if (op === 'mapx') { closeMap(); return; }
   if (op === 'pick') S.pick = S.pick === v ? null : v;
   else if (op === 'close') S.pick = null;
   else if (op === 'more') { S.limit = 60; }
   else if (op === 'drv') { J().state.driver = v; S.pick = null; S.limit = 0; }
   else if (op === 'per') { J().state.period = v; S.pick = null; S.limit = 0; }
   else if (op === 'old') S.old = true;
   else if (op === 'new') { S.old = false; J().state.selected = null; }
   else if (op === 'live') { S.old = true; }
   tab = 'trips'; tripSub = 'hist'; safe(() => render()); return;
  }
  if (a === 'tsub:hist') { S.pick = null; if (J()) J().state.view = 'history'; }
  return a0.apply(this, arguments);
 };
 window.Trajets817 = { S, page, svg, when, perDay, frequent, kpis, openMap, closeMap, driverName, driverBadge, simplify, preloadTrip, fluid849: () => ({ preloaded: [...preloaded849], tiles: tileImgs849.size, mapKept: !!bigMap }) };
})();
