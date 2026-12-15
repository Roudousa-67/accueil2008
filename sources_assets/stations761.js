/* 7.61 : page Trajets › Stations enrichie.
   - « Rentable ? » : depuis ta position exacte, pour le montant que tu mets (en € ou en litres), ce que te coûte
     chaque station trajet aller-retour compris (distance par la route, OSRM ; sinon vol d'oiseau + 30 %, « ≈ »).
     Dans la liste : seulement le gain ou la perte à côté du prix, en vert ou en rouge, par rapport à la plus
     proche. Dans la fiche : le calcul complet, comparé à la plus proche et à la moins chère.
   - Badge de chaque enseigne, à ses couleurs, avec son nom (liste, fiche et carte, sur chaque marqueur avec le prix).
   - Services lisibles : WC, boutique, lavage, gonflage, café/resto, DAB, recharge… (flux officiel + OpenStreetMap).
   - Menus dépliants « Enseignes » et « Rentabilité », dans la même barre que Carburant / Rayon / Paiement / Trier / Pays :
     Rentabilité propose « je mets » en euros (20/30/50/70 €) ou en litres (20/30/40/plein), valeur affichée dans le menu.
     toutes les enseignes présentes près de toi (avec le nombre de stations), les autres grandes enseignes
     France / Allemagne frontalière, mes préférées (★, à choisir dans la fiche) et celles déjà utilisées.
     Le choix filtre la liste ET la carte. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (!window.Stations738) return;
 if (window.Try750) Try750.register('rent761', 'Stations : rentable, logos, services', 'Gain ou perte de chaque station trajet compris, logos des enseignes, services, filtre par enseigne et préférées.', '7.61');
 const on = () => !window.Try750 || Try750.on('rent761');
 const OSRM = 'https://router.project-osrm.org/table/v1/driving/';
 const R = { road: {}, time: {}, key: '', at: 0, pos: null, busy: false, error: '' };
 const rad = x => x * Math.PI / 180;
 const hv = (a, b, c, d) => { const x = rad(c - a), y = rad(d - b), h = Math.sin(x / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(y / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
 const n2 = v => (Math.round(v * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
 const eur = v => n2(v) + ' €';
 const l1 = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' L';
 const kmT = v => (v < 10 ? (Math.round(v * 10) / 10).toLocaleString('fr-FR') : Math.round(v)) + ' km';
 const cons = () => safe(() => fuelCons(), 0) || Number(String(store.get('consFallback', '')).replace(',', '.')) || 6.0;
 const CAP = () => Number(store.get('tank761', 44)) || 44;
 const tankL = () => safe(() => (car && Date.now() - car.ts < 60000 && car.fuel > 0.5 && car.fuel < 80) ? car.fuel : null, null);

 // ---------- Montant : en euros (par défaut) ou en litres ----------
 const amt = () => Object.assign({ u: 'eur', v: 50 }, store.get('amt761', {}) || {});
 function litresWanted() { const a = amt(); if (a.v === 'auto') { const t = tankL(); return t == null ? 40 : Math.max(5, Math.round(CAP() - t)); } return Number(a.v) || 40; }

 // ---------- Distances par la route (une requête pour toutes, au plus toutes les 2 min ou après 1 km) ----------
 function fetchRoad(list) {
  if (!loc || R.busy || !list.length) return;
  const sel = list.slice().sort((a, b) => a.dist - b.dist).slice(0, 80), key = sel.map(s => s.id).join(',');
  const moved = R.pos ? hv(R.pos[0], R.pos[1], loc.lat, loc.lon) : 99;
  if (key === R.key && moved < 1 && Date.now() - R.at < 120000) return;
  if (R.error && Date.now() - R.at < 120000 && moved < 1) return;
  R.busy = true; R.at = Date.now(); R.pos = [loc.lat, loc.lon];
  const pts = [[loc.lon, loc.lat]].concat(sel.map(s => [s.lon, s.lat])).map(([a, b]) => a.toFixed(5) + ',' + b.toFixed(5)).join(';');
  getJSON(OSRM + pts + '?sources=0&annotations=distance,duration')
   .then(j => {
    const d = j && j.distances && j.distances[0], t = j && j.durations && j.durations[0];
    if (!d) throw Error((j && j.code) || 'réponse vide');
    R.road = {}; R.time = {};
    sel.forEach((s, i) => { if (d[i + 1] > 0) R.road[s.id] = d[i + 1] / 1000; if (t && t[i + 1] > 0) R.time[s.id] = t[i + 1] / 60; });
    R.key = key; R.error = '';
   })
   .catch(e => { R.error = String(e && e.message || e).slice(0, 80); })
   .finally(() => { R.busy = false; safe(() => { if (tab === 'trips' && document.querySelector('#screen .st738')) render(); }); });
 }

 // ---------- Calcul ----------
 // En € : ce que tu mets est fixe ; on compare les litres utiles (achetés − brûlés pour l'aller-retour),
 // ramenés en € au prix de la station de référence. En litres : plein + carburant du trajet.
 function compute(list) {
  const a = amt(), c = cons(), known = list.filter(s => s.p > 0 && !s.closed), out = {};
  const E = Number(a.v) || 50, L = litresWanted();
  for (const s of known) {
   const road = R.road[s.id], km1 = road || s.dist * 1.3, tripL = 2 * km1 * c / 100;
   const o = { km: km1, exact: !!road, min: R.time[s.id] ? 2 * R.time[s.id] : 2 * km1 / 45 * 60, tripL, trip: tripL * s.p, p: s.p };
   if (a.u === 'eur' && a.v !== 'auto') { o.mode = 'eur'; o.E = E; o.bought = E / s.p; o.net = o.bought - tripL; }
   else { o.mode = 'l'; o.L = L; o.fillCost = L * s.p; o.total = o.fillCost + o.trip; }
   out[s.id] = o;
  }
  const ids = Object.keys(out); if (!ids.length) return { out, c };
  const near = ids.reduce((x, y) => out[x].km <= out[y].km ? x : y), cheap = ids.reduce((x, y) => out[x].p <= out[y].p ? x : y);
  const diff = (o, ref) => o.mode === 'eur' ? (ref.net - o.net) * ref.p : o.total - ref.total;   // < 0 : tu gagnes
  for (const id of ids) { const o = out[id]; o.diff = diff(o, out[near]); o.diffCheap = diff(o, out[cheap]); o.near = id === near; o.cheap = id === cheap; }
  const best = ids.reduce((x, y) => out[x].diff <= out[y].diff ? x : y);
  out[best].best = true;
  return { out, c, near, cheap, best };
 }
 // Liste : gain ou perte à côté du prix, en vert ou en rouge.
 function tag(o) {
  const col = o.best || o.diff <= -0.3 ? '#2f9e44' : o.diff >= 0.3 ? '#e03131' : '#8a94a3';
  const txt = o.near && !o.best ? 'la + proche' : Math.abs(o.diff) < 0.3 ? '≈ pareil' : (o.diff < 0 ? '−' : '+') + n2(Math.abs(o.diff)) + ' €';
  return `<small class="rent761" style="display:block;margin-top:2px;font-size:13px;font-weight:800;color:${col};white-space:nowrap">${o.best ? '🏆 ' : ''}${txt}</small>`;
 }
 const vs = (d, name) => Math.abs(d) < 0.3 ? `≈ pareil que ${name}` : d < 0 ? `<b style="color:#2f9e44">tu gagnes ${eur(-d)}</b> par rapport à ${name}` : `<b style="color:#e03131">tu perds ${eur(d)}</b> par rapport à ${name}`;
 // Fiche : le calcul complet.
 function detail(o) {
  const head = o.best ? '🏆 Le meilleur choix d’ici' : o.near ? '📍 La station la plus proche' : o.diff <= -0.3 ? '✅ Rentable' : o.diff >= 0.3 ? '❌ Pas rentable' : '≈ Ça revient au même';
  const calc = o.mode === 'eur'
   ? `Pour ${eur(o.E)} : ${l1(o.bought)} achetés − ${l1(o.tripL)} brûlés pour l’aller-retour = <b>${l1(o.net)} utiles</b>`
   : `Plein ${l1(o.L)} : ${eur(o.fillCost)} + trajet ${eur(o.trip)} = <b>${eur(o.total)}</b>`;
  return `<div class="rent761" style="margin:8px 0;padding:8px 10px;border-radius:10px;background:#00000022;font-size:14px;line-height:1.45"><b style="font-size:15px">${head}</b><br>${calc}<br>${o.exact ? '' : '≈ '}${kmT(2 * o.km)} aller-retour · ${Math.max(1, Math.round(o.min))} min<br>${o.near ? '' : vs(o.diff, 'la plus proche') + '<br>'}${o.cheap ? 'C’est la moins chère au litre.' : vs(o.diffCheap, 'la moins chère au litre')}</div>`;
 }

 // ---------- Enseignes : détection et badge aux couleurs de la marque ----------
 // [motif dans le nom / l'enseigne, enseigne, couleur du badge, nom court écrit sur le badge]
 // Aucun vrai logo n'est embarqué dans l'appli : le badge porte le nom de l'enseigne, en blanc
 // (ou en noir sur les enseignes jaunes), sur sa couleur, pour rester lisible sur la carte.
 const BR = [
  [/\bas ?24\b/i, 'AS24', '#003da5', 'AS24'], [/\belan\b/i, 'Elan', '#e2001a', 'ELAN'],
  [/total ?energies|^total\b|total access/i, 'TotalEnergies', '#e30613', 'TOTAL'], [/\besso\b/i, 'Esso', '#e2001a', 'ESSO'],
  [/\bshell\b/i, 'Shell', '#fbce07', 'SHELL'], [/\bbp\b/i, 'BP', '#009b3a', 'BP'], [/\bavia\b/i, 'Avia', '#e2001a', 'AVIA'],
  [/\bagip\b|\beni\b/i, 'Eni', '#ffd200', 'ENI'], [/dyneff/i, 'Dyneff', '#004b8d', 'DYNEFF'], [/\bvito\b/i, 'Vito', '#e2001a', 'VITO'],
  [/leclerc/i, 'E.Leclerc', '#0066b3', 'E.LECLERC'], [/intermarch|mousquetaires/i, 'Intermarché', '#e2001a', 'INTERMARCHÉ'],
  [/carrefour/i, 'Carrefour', '#004e9f', 'CARREFOUR'], [/auchan/i, 'Auchan', '#e2001a', 'AUCHAN'],
  [/super ?u\b|hyper ?u\b|u express|syst[eè]me ?u|magasins u/i, 'Système U', '#e2001a', 'SUPER U'],
  [/\bcora\b/i, 'Cora', '#e2001a', 'CORA'], [/casino|g[ée]ant/i, 'Casino', '#00703c', 'CASINO'], [/\bnetto\b/i, 'Netto', '#d9b300', 'NETTO'],
  [/supermarch[ée]s? match|\bmatch\b/i, 'Match', '#e2001a', 'MATCH'],
  [/\baral\b/i, 'Aral', '#0063ad', 'ARAL'], [/\bjet\b/i, 'JET', '#f5c400', 'JET'], [/\bhem\b/i, 'HEM', '#00843d', 'HEM'],
  [/\bstar\b/i, 'Star', '#e2001a', 'STAR'], [/\bomv\b/i, 'OMV', '#003c71', 'OMV'], [/orlen/i, 'ORLEN', '#e2001a', 'ORLEN'],
  [/westfalen/i, 'Westfalen', '#e2001a', 'WESTFALEN'], [/\bbft\b/i, 'bft', '#e2001a', 'BFT'], [/\bq1\b/i, 'Q1', '#e2001a', 'Q1'],
  [/\bsprint\b/i, 'Sprint', '#e2001a', 'SPRINT'], [/\bscore\b/i, 'Score', '#0057a8', 'SCORE'], [/\bclassic\b/i, 'Classic', '#0057a8', 'CLASSIC'],
  [/markant/i, 'Markant', '#e2001a', 'MARKANT'], [/edeka/i, 'Edeka', '#004b8d', 'EDEKA'], [/globus/i, 'Globus', '#e2001a', 'GLOBUS'],
  [/raiffeisen/i, 'Raiffeisen', '#00843d', 'RAIFFEISEN'], [/tamoil/i, 'Tamoil', '#e2001a', 'TAMOIL'], [/\bhoyer\b/i, 'Hoyer', '#00843d', 'HOYER'],
  [/tank ?& ?rast|serways/i, 'Tank & Rast', '#004b8d', 'SERWAYS'], [/mundorf/i, 'Mundorf', '#0057a8', 'MUNDORF'],
  [/q8 ?easy|\bq8\b/i, 'Q8', '#e2001a', 'Q8'], [/texaco/i, 'Texaco', '#e2001a', 'TEXACO'],
  [/\bgulf\b/i, 'Gulf', '#004b8d', 'GULF'], [/tango/i, 'Tango', '#e2001a', 'TANGO'],
  [/monoprix|monop'?\b/i, 'Monoprix', '#e2001a', 'MONOPRIX'], [/franprix/i, 'Franprix', '#e2001a', 'FRANPRIX'],
  [/leader price/i, 'Leader Price', '#e2001a', 'LEADER PRICE'], [/colruyt/i, 'Colruyt', '#e2001a', 'COLRUYT'],
  [/\baldi\b/i, 'Aldi', '#004b8d', 'ALDI'], [/\blidl\b/i, 'Lidl', '#0057a8', 'LIDL'],
  [/\bnorma\b/i, 'Norma', '#e2001a', 'NORMA'], [/\bpenny\b/i, 'Penny', '#e2001a', 'PENNY'],
  [/\brewe\b/i, 'Rewe', '#cc071e', 'REWE'], [/kaufland/i, 'Kaufland', '#e2001a', 'KAUFLAND'],
  [/\boil\s*!|\boil\b/i, 'OIL!', '#e2001a', 'OIL!'], [/greenline/i, 'Greenline', '#00843d', 'GREENLINE'],
  [/\bbaywa\b/i, 'BayWa', '#00843d', 'BAYWA'], [/allguth/i, 'Allguth', '#0057a8', 'ALLGUTH'],
  [/\bran\b/i, 'RAN', '#e2001a', 'RAN'], [/l[uü]hmann/i, 'Lühmann', '#0057a8', 'LÜHMANN'],
  [/\bspar\b|\bvival\b|\bproxi\b/i, 'Spar', '#00843d', 'SPAR'],
  [/markenfrei|freie tankstelle/i, 'Indépendante', '#6b7685', '⛽'],
 ];
 const KNOWN_BRANDS = [...new Set(BR.map(b => b[1]))].sort((a, b) => a.localeCompare(b, 'fr'));
 function brandOf(s) {
  // Reconnaissance par ordre de fiabilité, sans rien inventer :
  // 1) enseigne déclarée (brand OSM / flux allemand), 2) exploitant
  // (operator), 3) nom de la station. Chercher d'abord dans l'enseigne
  // évite les faux positifs du nom (rue Leclerc, « Station de … »).
  const t = s.tags || {};
  const fields = [
   ['enseigne', s.brand || t.brand],
   ['exploitant', s.operator || t.operator],
   ['nom', s.osmName || t.name || t.official_name || s.name]
  ];
  for (const [src, val] of fields) {
   const txt = String(val || '').trim(); if (!txt) continue;
   const b = BR.find(x => x[0].test(txt));
   if (b) return { key: b[1], label: b[1], col: b[2], short: b[3], known: true, source: src };
  }
  // Enseigne nommée dans les sources mais hors catalogue : elle garde son
  // vrai nom (et son logo sera cherché), dans le menu aussi.
  const rawBrand = String(s.brand || t.brand || '').trim();
  if (rawBrand) { const lab = rawBrand.slice(0, 28); return { key: lab, label: lab, col: '#5f6b78', short: lab.toUpperCase().slice(0, 14), known: true, source: 'enseigne' }; }
  // Rien de connu : enseigne inconnue, dite honnêtement par l'écran.
  return { key: 'Autres', label: 'Autre station', col: '#5f6b78', short: '⛽', known: false, source: '' };
 }
 const escA = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const badgeFg = col => { const n = parseInt(col.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; return (r * .299 + g * .587 + b * .114) > 165 ? '#1d2733' : '#fff'; };
 // Badge de l'enseigne : même badge dans la liste, la fiche et sur les marqueurs de la carte.
 // `size` = hauteur en px ; la largeur suit le nom de l'enseigne.
 function logo(s, size) {
  if (!on()) return '';
  const b = brandOf(s), n = size || 26, fs = Math.max(9, Math.round(n * .4));
  return `<span class="lg761" title="${escA(b.label)}" aria-label="Enseigne ${escA(b.label)}" style="position:relative;display:inline-flex;align-items:center;justify-content:center;height:${n}px;min-width:${n}px;padding:0 ${Math.max(6, Math.round(n * .34))}px;flex:none;border-radius:${Math.max(6, Math.round(n / 3.2))}px;background:${b.col};color:${badgeFg(b.col)};font:800 ${fs}px Inter,sans-serif;letter-spacing:.4px;white-space:nowrap;vertical-align:middle;border:1px solid rgba(0,0,0,.25);box-shadow:inset 0 -2px 0 rgba(0,0,0,.18)">${escA(b.short)}</span>`;
 }

 // ---------- Services ----------
 const SV = [
  ['🚻', 'WC', /toilettes/i, t => t.toilets === 'yes'], ['🛒', 'Boutique', /boutique|alimentaire/i, t => !!t.shop && t.shop !== 'no'], ['🧽', 'Lavage', /lavage/i, t => t.car_wash === 'yes'],
  ['🛞', 'Gonflage', /gonflage/i, t => t.compressed_air === 'yes'], ['☕', 'Café / resto', /restauration|\bbar\b|caf[ée]/i, t => t.cafe === 'yes' || /cafe|restaurant|fast_food/.test(t['amenity:secondary'] || '')],
  ['🏧', 'DAB', /\bDAB\b|billets/i, t => t.atm === 'yes'], ['⚡', 'Recharge', /bornes?.*lectrique|recharge/i, t => t['fuel:electricity'] === 'yes'], ['🚿', 'Douches', /douche/i, t => t.shower === 'yes'],
  ['👕', 'Laverie', /laverie/i, () => false], ['📶', 'Wi-Fi', /wifi|wi-fi/i, t => t.internet_access === 'wlan'], ['🔥', 'Gaz', /gaz domestique|\bgpl\b/i, t => t['fuel:lpg'] === 'yes'],
 ];
 function services(s) { const tx = (s.services || []).join(' | '), t = s.tags || {}; return SV.filter(([, , re, f]) => re.test(tx) || safe(() => f(t), false)).map(([i, l]) => [i, l]); }
 const svLine = (list, max) => list.length ? `<span class="sv761">${list.slice(0, max || 99).map(([i, l]) => `<span>${i} ${l}</span>`).join('')}</span>` : '';

 // ---------- Préférées et déjà utilisées ----------
 const favs = () => store.get('stFav761', []) || [];
 const used = () => store.get('stUsed761', []) || [];
 const near80 = (s, x) => x && Number.isFinite(x.lat) && hv(s.lat, s.lon, x.lat, x.lon) < .08;
 const isFav = s => favs().some(f => f.id === s.id || near80(s, f));
 const isUsed = s => used().some(u => u.id === s.id || near80(s, u));
 function toggleFav(id) {
  const s = (Stations738.state.all || []).find(x => x.id === id); if (!s) return;
  const L = favs(); const i = L.findIndex(f => f.id === s.id || near80(s, f));
  if (i >= 0) L.splice(i, 1); else L.push({ id: s.id, name: s.name, lat: s.lat, lon: s.lon });
  store.set('stFav761', L);
 }
 // Un nouveau plein enregistré près d'une station : elle passe dans « déjà utilisées ».
 function watchFills() {
  const n = safe(() => fuelLog().length, null); if (n == null) return;
  const was = store.get('stUsedN761', null); store.set('stUsedN761', n);
  if (was == null || n <= was || !loc || Date.now() - (loc.ts || 0) > 600000) return;
  let best = null, bd = .15; for (const s of Stations738.state.all || []) { const d = hv(loc.lat, loc.lon, s.lat, s.lon); if (d < bd) { bd = d; best = s; } }
  if (!best) return;
  const L = used().filter(u => !(u.id === best.id || near80(best, u))); L.unshift({ id: best.id, name: best.name, lat: best.lat, lon: best.lon, t: Date.now() }); store.set('stUsed761', L.slice(0, 40));
 }

 // ---------- Filtre « Enseigne » (liste et carte) ----------
 const F = { brands: [], total: 0 };
 const brandPref = () => store.get('stBrand761', 'all');
 function filter(list) {
  if (!on()) return list;
  const seen = new Map(); for (const s of list) { const b = brandOf(s).key; seen.set(b, (seen.get(b) || 0) + 1); }
  F.total = list.length;
  F.brands = [...seen.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr'));
  const v = brandPref();
  if (v === 'all') return list;
  if (v === 'fav') return list.filter(isFav);
  if (v === 'used') return list.filter(isUsed);
  return list.filter(s => brandOf(s).key === v);
 }
 // Menu dépliant « Enseignes », exactement comme Carburant / Rayon / Paiement / Trier / Pays :
 // libellé au-dessus, même hauteur, dans la même barre. D'abord les enseignes présentes près de toi
 // (avec leur nombre de stations), puis toutes les autres grandes enseignes.
 function brandSelect() {
  const v = brandPref(), present = F.brands, presentKeys = new Set(present.map(x => x[0]));
  const absent = KNOWN_BRANDS.filter(k => !presentKeys.has(k));
  const opt = (k, l) => `<option value="${escA(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`;
  let h = opt('all', 'Toutes les enseignes (' + F.total + ')')
   + opt('fav', '★ Mes préférées (' + favs().length + ')')
   + opt('used', '↺ Déjà utilisées (' + used().length + ')');
  if (present.length) h += `<optgroup label="Près de toi">${present.map(([k, n]) => opt(k, k + ' (' + n + ')')).join('')}</optgroup>`;
  if (absent.length) h += `<optgroup label="Autres enseignes">${absent.map(k => opt(k, k + ' (0)')).join('')}</optgroup>`;
  if (v !== 'all' && v !== 'fav' && v !== 'used' && !presentKeys.has(v) && !absent.includes(v)) h += opt(v, v + ' (0)');
  return `<label class="brand761-lab">Enseignes<select data-st761="brand" aria-label="Choisir une enseigne de station-service">${h}</select></label>`;
 }
 // Menu dépliant « Rentabilité », exactement comme Carburant : libellé au-dessus,
 // même hauteur, dans la même barre. La valeur choisie reste affichée dans le menu :
 // « je mets » en euros, ou en litres (plein compris quand la jauge est connue).
 function rentSelect(C) {
  const a = amt(), t = tankL(), cur = a.u + ':' + a.v;
  const opt = (v, l) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`;
  const litres = [20, 30, 40, CAP()].filter((x, i, arr) => arr.indexOf(x) === i);
  let h = `<optgroup label="Je mets (euros)">${[20, 30, 50, 70].map(x => opt('eur:' + x, x + ' €')).join('')}</optgroup>`
   + `<optgroup label="Je mets (litres)">${litres.map(x => opt('l:' + x, x + ' L')).join('')}`
   + opt('l:auto', t != null ? `Plein (${Math.max(5, Math.round(CAP() - t))} L)` : 'Plein') + `</optgroup>`;
  const src = C && C.c ? `${String(Math.round(C.c * 10) / 10).replace('.', ',')} L/100 · ${Object.keys(R.road).length ? 'par la route' : '≈ vol d’oiseau + 30 %'}` : '';
  return `<label class="rent761-lab">Rentabilité<select data-st761="rent" aria-label="Rentabilité : montant que je mets, en euros ou en litres" title="Gain ou perte de chaque station, trajet aller-retour compris${src ? ' · ' + esc(src) : ''}">${h}</select></label>`
   + (src ? `<span class="rent761-src" aria-hidden="true">${esc(src)}</span>` : '');
 }
 document.addEventListener('change', e => {
  const el = e.target; if (!el || !el.dataset) return;
  if (el.dataset.st761 === 'brand') { store.set('stBrand761', el.value); safe(() => render()); }
  if (el.dataset.st761 === 'rent') {
   const [u, v] = String(el.value).split(':');
   if (u === 'eur' || u === 'l') { store.set('amt761', { u, v: v === 'auto' ? 'auto' : Number(v) }); safe(() => render()); }
  }
 });

 // ---------- Page ----------
 const CSS = `.st738-list .st738-row{border-bottom:1px solid #ffffff2e!important;grid-template-columns:minmax(0,1fr) auto!important}.st738-row .lg761{margin-right:7px}.sv761{display:flex;flex-wrap:wrap;margin-top:4px;font-size:12px;line-height:1.2}.sv761>span{padding:1px 6px;border-left:1px solid #ffffff55;white-space:nowrap}.sv761>span:first-child{border-left:0;padding-left:0}.st738-card .sv761{font-size:14px;margin:6px 0}.st738-card .sv761>span{padding:3px 10px}.st738-bub .lg761{display:inline-flex!important;margin:1px auto 3px}.fav761{color:#f5c400}`;
 if (!document.getElementById('css761')) { const st = document.createElement('style'); st.id = 'css761'; st.textContent = CSS; document.head.appendChild(st); }
 const page0 = Stations738.page;
 Stations738.page = function (p) {
  const html = page0.apply(this, arguments);
  if (!on()) return html;
  safe(watchFills);
  const list = safe(() => Stations738.rows(), []), adblue = safe(() => Stations738.prefs().fuel, '') === 'AdBlue';
  const C = loc && list.length && !adblue ? (fetchRoad(list), compute(list)) : { out: {} };
  const byId = new Map(list.map(s => [s.id, s]));
  const t = document.createElement('template'); t.innerHTML = html;
  t.content.querySelectorAll('.st738-row').forEach(b => {
   const id = (b.getAttribute('data-act') || '').slice('st738:pick:'.length), s = byId.get(id), d = b.firstElementChild, pr = b.lastElementChild; if (!s || !d) return;
   const nm = d.querySelector('b'); if (nm) nm.insertAdjacentHTML('beforebegin', logo(s, 24)), nm.insertAdjacentHTML('afterbegin', (isFav(s) ? '<span class="fav761">★</span> ' : '') + (isUsed(s) ? '↺ ' : ''));
   d.insertAdjacentHTML('beforeend', svLine(services(s), 5));
   const o = C.out[id]; if (o && pr && pr !== d) pr.insertAdjacentHTML('beforeend', tag(o));
  });
  const card = t.content.querySelector('.st738-card'), pid = safe(() => Stations738.state.pickId, ''), ps = (Stations738.state.all || []).find(s => s.id === pid);
  if (card && ps) {
   const h = card.querySelector('.st738-card-h b'); if (h) h.insertAdjacentHTML('beforebegin', logo(ps, 30) + ' ');
   const pr = card.querySelector('.st738-prices'), o = C.out[pid];
   if (pr) pr.insertAdjacentHTML('afterend', (o ? detail(o) : '') + (services(ps).length ? `<div style="font-size:13px;opacity:.8;margin-top:6px">Services</div>${svLine(services(ps))}` : ''));
   const go = card.querySelector('.st738-go'); if (go) go.insertAdjacentHTML('beforeend', chipBtn(p, 'rent761:fav:' + pid, isFav(ps) ? '★ Préférée' : '☆ Mettre en préférée', isFav(ps)));
  }
  const tools = t.content.querySelector('.st738-tools');
  if (tools) {
   const spacer = tools.querySelector('span');
   const menus = brandSelect() + rentSelect(C);
   if (spacer) spacer.insertAdjacentHTML('beforebegin', menus); else tools.insertAdjacentHTML('beforeend', menus);
  }
  return t.innerHTML;
 };
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string' && a.startsWith('rent761:')) {
   const [, op, x, y] = a.split(':');
   if (op === 'unit') store.set('amt761', { u: x, v: x === 'eur' ? 50 : 40 });
   else if (op === 'amt') store.set('amt761', { u: x, v: y === 'auto' ? 'auto' : Number(y) });
   else if (op === 'fav') toggleFav(a.slice('rent761:fav:'.length));
   render(); return;
  }
  return act0.apply(this, arguments);
 };
 window.St761 = { filter, logo, brandOf, services, brands: () => F.brands, knownBrands: KNOWN_BRANDS, brandSelect, rentSelect };
 window.Rent761 = { R, compute, amt, litresWanted, cons, fetchRoad, brandOf, services, isFav, isUsed, watchFills };
})();
