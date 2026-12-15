/* Stations — plan validé par Roudousa :
   proposition 1 : carte géante à gauche (~70 %), stations détaillées à droite.
   SANS Rentabilité, SANS filtre Enseignes, SANS Paiement, SANS Pays.
   Remontée comme les autres pages Route (Autour de moi, Tram et bus, Voyages) :
   UNE seule ligne en haut (‹ Retour + ⛽ Stations + Filtres ⌄ à gauche + Actualiser),
   carte et liste collées en haut, sans grand vide entre les onglets et la carte.
   Bouton « Filtres ⌄ » en haut à gauche, juste après Retour + titre, même taille et même
   place que dans Autour de moi, Tram et bus, Voyages et Entretien : il déplie à GAUCHE le tiroir
   (dépliant 5) avec seulement Carburant, Rayon, Trier, et le bouton vert « Voir les stations ».
   Distance PAR LA ROUTE exacte + temps de trajet pour chaque station (calcul OSRM existant,
   stations761 fetchRoad), recalculée à l'ouverture, à Actualiser, et quand la position avance
   (au plus toutes les 2 min ou après 1 km, comme l'existant). Si OSRM/Internet est indisponible :
   « ≈ » + estimation, jamais présenté comme exact. Tri « La plus proche » par distance route.
   Vrai logo de chaque enseigne (Wikidata/Commons, sinon icône du site officiel, sinon initiales
   aux couleurs de la marque — jamais de faux logo) dans la liste, la fiche et les bulles de la carte.
   Bulles de la carte : logo + prix, fond en dégradé selon le prix parmi les stations affichées
   pour le carburant choisi (vert = moins chère → jaune → orange → rouge = plus chère).
   Ouverte/fermée affichée quand on le sait. Bouton « Y aller » dans la liste : ouvre le GPS
   par défaut choisi dans les réglages (Navigation → Appli GPS), station en destination. */
(() => {
 'use strict';
 if (!window.Stations738 || !window.Rent761) return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const e = s => (typeof esc === 'function' ? esc(s == null ? '' : s) : String(s == null ? '' : s));
 let drawerOpen = false;

 const RADII = [2, 5, 10, 20, 30];
 const fuelLabel = k => { const f = (Stations738.fuels || []).find(x => x[0] === k); return f ? f[1] : k; };
 const price3 = v => v.toFixed(3).replace('.', ',');
 const kmTxt = d => d < 1 ? Math.round(d * 1000) + ' m' : (d < 10 ? d.toFixed(1).replace('.', ',') : String(Math.round(d))) + ' km';
 const rad = x => x * Math.PI / 180;
 const havKm = (a, b, c, d) => { const x = rad(c - a), y = rad(d - b), h = Math.sin(x / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(y / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };

 // Anciens filtres retirés de l'écran : on les remet à « tous » pour qu'ils ne filtrent plus en silence.
 function neutraliseOldFilters() {
  safe(() => {
   const f = Object.assign({}, store.get('st738f', {}) || {});
   if (f.pay !== 'all' || f.country !== 'all') { f.pay = 'all'; f.country = 'all'; store.set('st738f', f); }
   if (store.get('stBrand761', 'all') !== 'all') store.set('stBrand761', 'all');
  });
 }
 function forceRoad() { const R = Rent761.R; if (R && !R.busy) { R.key = ''; R.at = 0; R.error = ''; } }

 // Distance affichée : route exacte + temps si OSRM les a donnés, sinon estimation étiquetée « ≈ ».
 function distOf(s) {
  const road = Rent761.R.road[s.id];
  if (road > 0) return { km: road, exact: true, min: Rent761.R.time[s.id] || 0 };
  return { km: s.dist * 1.3, exact: false, min: 0 };
 }
 function distTxt(s) {
  const d = distOf(s);
  if (d.exact) return kmTxt(d.km) + (d.min ? ' · ' + Math.max(1, Math.round(d.min)) + ' min' : '') + ' par la route';
  return '≈ ' + kmTxt(d.km) + (Rent761.R.busy ? ' (calcul par la route…)' : ' (estimation)');
 }
 // Couleur du prix en dégradé continu, parmi les stations affichées pour le carburant choisi :
 // vert (moins chère) → vert-jaune → jaune → orange → rouge (plus chère).
 function priceRatio(s, low, high) { return s.p > 0 && high > low ? Math.min(1, Math.max(0, (s.p - low) / (high - low))) : 0; }
 function priceColor(s, low, high, light) {
  if (!(s.p > 0)) return '#5f6b78';
  return `hsl(${Math.round(130 - priceRatio(s, low, high) * 130)},72%,${light || 42}%)`;
 }
 // Ouverte / fermée, seulement quand on le sait : état fourni par la source (Allemagne),
 // ou horaires OpenStreetMap lisibles (24/7, plages par jour). Sinon : rien, pas d'invention.
 function openState(s) {
  if (s.closed === true) return ['Fermée', '#b54a2c'];
  if (s.closed === false) return ['Ouverte', '#2f855a'];
  const h = String(s.hours || '').trim();
  if (!h) return null;
  if (/^24\/7$/.test(h)) return ['Ouverte 24h/24', '#2f855a'];
  const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const now = new Date(), today = DAYS[now.getDay()], mins = now.getHours() * 60 + now.getMinutes();
  let parsed = false, applies = false;
  for (const seg of h.split(';').map(x => x.trim()).filter(Boolean)) {
   const m = seg.match(/^(?:((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*[-,]\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))*)\s+)?(.+)$/);
   if (!m) continue;
   const rest = m[2];
   const ranges = [...rest.matchAll(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/g)];
   if (!ranges.length && !/\b(off|closed)\b/i.test(rest)) continue;
   parsed = true;
   let dayOk = true;
   if (m[1]) {
    dayOk = false;
    for (const part of m[1].split(',').map(x => x.trim())) {
     const r = part.split('-').map(x => x.trim());
     if (r.length === 2) {
      const order = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
      const a = order.indexOf(r[0]), b = order.indexOf(r[1]), t = order.indexOf(today);
      if (a >= 0 && b >= 0 && (a <= b ? (t >= a && t <= b) : (t >= a || t <= b))) dayOk = true;
     } else if (part === today) dayOk = true;
    }
   }
   if (!dayOk) continue;
   applies = true;
   if (/\b(off|closed)\b/i.test(rest)) return ['Fermée', '#b54a2c'];
   for (const r of ranges) {
    const a = (+r[1]) * 60 + (+r[2]), b = (+r[3]) * 60 + (+r[4]);
    if (b > a ? (mins >= a && mins < b) : (mins >= a || mins < b)) return ['Ouverte', '#2f855a'];
   }
  }
  if (parsed && applies) return ['Fermée', '#b54a2c'];
  return null;
 }
 function tags(s, fuel) {
  const b = [];
  const os = openState(s); if (os) b.push(os);
  if (s.out && s.out.some(x => x.toLowerCase() === String(fuel).toLowerCase())) b.push(['Rupture ' + fuelLabel(fuel), '#b54a2c']);
  if (s.auto24) b.push(['CB 24h/24', '#2b6cb0']); else if (s.card === true) b.push(['Carte', '#2b6cb0']);
  if (s.cash === true) b.push(['Espèces', '#2f855a']); else if (s.cash === false) b.push(['Sans espèces', '#7b5a2a']);
  if (s.adblue === true) b.push(['AdBlue', '#2c7a9b']);
  return b.map(([t, c]) => `<i class="st830-tag" style="background:${c}">${e(t)}</i>`).join('');
 }

 // ---------- Vrai logo de l'enseigne ----------
 // 1) Logo officiel via Wikidata (propriété P154) servi par Wikimedia Commons.
 // 2) Sinon icône du site officiel (site déclaré dans Wikidata, P856 ; à défaut domaine connu).
 // 3) Sinon initiales aux couleurs de la marque. Jamais de faux logo, jamais de trou vide.
 const brandOf = s => safe(() => window.St761 ? St761.brandOf(s) : null, null) || { key: 'Autres', label: 'Autre station', col: '#5f6b78', short: '⛽', known: false };
 // Nom montré partout (liste, fiche en grand, bulles) : la vraie enseigne si
 // elle est connue, sinon le vrai nom de la station, sinon le nom du lieu
 // (« Station de Lingolsheim ») — jamais un nom inventé.
 const isGeneric = s => s.genericName === true || /^station( de | du | des | d['’])?/i.test(String(s.name || '').trim()) && !brandOf(s).known && !(s.osmName || (s.tags && s.tags.name));
 function displayName(s) {
  const b = brandOf(s);
  if (b.known) return b.label;
  const real = String(s.osmName || (s.tags && s.tags.name) || '').trim();
  if (real) return real;
  return String(s.name || 'Station').trim();
 }
 // Sous-titre honnête quand l'enseigne n'est dans aucune source.
 function brandNote(s) {
  const b = brandOf(s);
  if (b.known) {
   const real = String(s.osmName || (s.tags && s.tags.name) || s.name || '').trim();
   return real && real.toLowerCase() !== b.label.toLowerCase() && !isGeneric(s) ? real : '';
  }
  const op = String(s.operator || (s.tags && s.tags.operator) || '').trim();
  return 'Enseigne non renseignée dans les sources' + (op ? ' · exploitant : ' + op : '');
 }
 const LOGO_SEARCH = { // noms ambigus : on précise la recherche Wikidata
  'JET': 'JET Tankstelle', 'Star': 'Star Tankstelle', 'HEM': 'HEM Tankstelle', 'bft': 'bft Tankstelle',
  'Q1': 'Q1 Tankstelle', 'Sprint': 'Sprint Tankstelle', 'Classic': 'Classic Tankstelle', 'Score': 'Score Tankstelle',
  'Markant': 'Markant Tankstelle', 'Westfalen': 'Westfalen Tankstelle', 'Mundorf': 'Mundorf Tankstelle',
  'Hoyer': 'Hoyer Tankstelle', 'Tamoil': 'Tamoil', 'Elan': 'Elan station-service', 'Match': 'Match supermarché',
  'Netto': 'Netto Marken-Discount', 'Casino': 'Casino supermarché', 'Cora': 'Cora hypermarché',
  'Système U': 'Système U', 'Tank & Rast': 'Tank & Rast', 'Raiffeisen': 'Raiffeisen Tankstelle'
 };
 const LOGO_DOMAIN = { // domaines officiels sûrs, seulement en dernier recours pour l'icône du site
  'TotalEnergies': 'totalenergies.fr', 'Esso': 'esso.fr', 'Shell': 'shell.fr', 'BP': 'bp.com',
  'E.Leclerc': 'e-leclerc.com', 'Intermarché': 'intermarche.com', 'Carrefour': 'carrefour.fr',
  'Auchan': 'auchan.fr', 'Système U': 'magasins-u.com', 'Cora': 'cora.fr', 'Casino': 'casino.fr',
  'Aral': 'aral.de', 'JET': 'jet-tankstellen.de', 'Avia': 'avia.de', 'Eni': 'eni.com',
  'AS24': 'as24.com', 'Dyneff': 'dyneff.fr', 'OMV': 'omv.com', 'ORLEN': 'orlen.de',
  'Edeka': 'edeka.de', 'Globus': 'globus.de', 'Westfalen': 'westfalen.de'
 };
 const logoCache = new Map(); // clé enseigne -> {at, urls:[...]} (urls vide = aucun logo trouvé)
 const logoPending = new Set();
 function initials(b, s) {
  if (b.known && b.short && b.short.length <= 3 && b.short !== '⛽') return b.short;
  // Aucun logo connu : initiales colorées du nom affiché (sans « Station de »),
  // jamais l'icône générique seule.
  const base = b.known ? b.label : (s ? displayName(s).replace(/^station\s+(de\s+|du\s+|des\s+|d['’]\s*)/i, '') : b.label);
  const words = String(base || '').replace(/[^A-Za-zÀ-ÿ0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  if (!words.length) return '⛽';
  return (words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0]).toUpperCase();
 }
 // Couleur stable du repli quand l'enseigne est inconnue (même station = même couleur).
 function fallbackCol(s) {
  const txt = displayName(s); let h = 0;
  for (let i = 0; i < txt.length; i++) h = (h * 31 + txt.charCodeAt(i)) >>> 0;
  return `hsl(${h % 360},55%,38%)`;
 }
 const badgeFg = col => { const n = parseInt(String(col).slice(1), 16); if (!Number.isFinite(n)) return '#fff'; const r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; return (r * .299 + g * .587 + b * .114) > 165 ? '#1d2733' : '#fff'; };
 function logo(s, n, wide) {
  // Carré fixe (bulle de la carte, liste, fiche) : le logo ENTIER tient dans le carré,
  // réduit à ~82 % avec du blanc autour (object-fit:contain strict, voir le CSS plus bas) :
  // jamais zoomé, jamais coupé, jamais déformé — un logo large type TotalEnergies tient
  // en entier dans la largeur, quitte à être petit en hauteur. Mieux petit et reconnaissable.
  // JAMAIS de case blanche : les initiales aux couleurs de la marque sont TOUJOURS
  // affichées dessous. L'image n'apparaît par-dessus (classe « has ») que lorsque son
  // chargement est réellement terminé et vérifié (voir checkLogo) — jamais à l'avance
  // dès qu'une adresse est connue : c'était le bug des cases blanches sur iPhone
  // (initiales masquées, image lente, bloquée ou vide, carré blanc).
  const b = brandOf(s), h = n || 32, w = wide ? Math.round(h * 1.7) : h;
  const col = b.known ? b.col : fallbackCol(s);
  const hit = b.known ? logoCache.get(b.key) : null;
  const url = hit && hit.urls.length ? hit.urls[0] : '';
  return `<span class="st830-logo${wide ? ' st830-logo-wide' : ''}" title="${e(displayName(s))}" aria-label="Logo ${e(displayName(s))}" style="width:${w}px;height:${h}px">
   <i class="st830-logo-fb" style="background:${e(col)};color:${badgeFg(col)};font-size:${Math.max(11, Math.round(h * .4))}px">${e(initials(b, s))}</i>
   <img data-st830-logo="${e(b.key)}" data-st830-idx="0" alt="" decoding="async" referrerpolicy="no-referrer" ${url ? `src="${e(url)}"` : ''}></span>`;
 }
 async function fetchJson(url) {
  const ctl = window.AbortController ? new AbortController() : null;
  const t = ctl ? setTimeout(() => ctl.abort(), 9000) : 0;
  try {
   const r = await fetch(url, ctl ? { signal: ctl.signal } : undefined);
   if (!r.ok) throw new Error('HTTP ' + r.status);
   return await r.json();
  } finally { if (t) clearTimeout(t); }
 }
 async function resolveLogo(b) {
  const urls = [];
  try {
   const q = LOGO_SEARCH[b.key] || b.label;
   const api = 'https://www.wikidata.org/w/api.php?format=json&origin=*';
   const found = await fetchJson(`${api}&action=wbsearchentities&language=fr&uselang=fr&type=item&limit=6&search=${encodeURIComponent(q)}`);
   const hits = (found && found.search) || [];
   const norm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
   const want = norm(b.label);
   const scored = hits.map(x => {
    const desc = String(x.description || '').toLowerCase();
    let sc = 0;
    if (norm(x.label) === want) sc += 4;
    if (/fuel|petrol|gas station|tankstelle|station-service|carburant|supermarket|supermarch|hypermarket|retail|oil|energy|pétrole|energie/.test(desc)) sc += 3;
    return { x, sc };
   }).sort((a, c) => c.sc - a.sc);
   const best = scored.length && scored[0].sc > 0 ? scored[0].x : null;
   if (best) {
    const ent = await fetchJson(`${api}&action=wbgetentities&props=claims&ids=${encodeURIComponent(best.id)}`);
    const claims = ent && ent.entities && ent.entities[best.id] && ent.entities[best.id].claims || {};
    // Logo actuel d'abord : rang « preferred » et sans date de fin (P582).
    // Le premier P154 est souvent l'ancien logo (ex. Total 2003-2021 avant
    // TotalEnergies 2021-actuel, marqué preferred). Tous sont essayés dans l'ordre.
    const logos = (claims.P154 || []).filter(c => c && c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value)
     .sort((a, c) => ((c.rank === 'preferred') - (a.rank === 'preferred')) ||
      (!!(a.qualifiers && a.qualifiers.P582) - !!(c.qualifiers && c.qualifiers.P582)));
    for (const c of logos) urls.push('https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(c.mainsnak.datavalue.value) + '?width=240');
    const site = claims.P856 && claims.P856[0] && claims.P856[0].mainsnak && claims.P856[0].mainsnak.datavalue && claims.P856[0].mainsnak.datavalue.value;
    if (site) { try { const o = new URL(site).origin; urls.push(o + '/apple-touch-icon.png', o + '/favicon.ico'); } catch (err) {} }
   }
  } catch (err) { /* pas d'Internet / Wikidata indisponible : on garde le repli ci-dessous */ }
  const dom = LOGO_DOMAIN[b.key];
  if (dom) urls.push('https://' + dom + '/apple-touch-icon.png', 'https://' + dom + '/favicon.ico');
  return [...new Set(urls)];
 }
 // Une image n'est montrée que si elle a réellement chargé, avec une vraie taille
 // (au moins 8×8 : écarte les images vides, 1×1 et les pages d'erreur servies en 200).
 // Sinon on essaie l'adresse suivante ; à la fin, l'image est retirée et les
 // initiales dessous restent visibles. Aucun chemin ne laisse un carré blanc.
 function logoLoaded(img) { return img.complete && img.naturalWidth >= 8 && img.naturalHeight >= 8; }
 function setLogoSrc(img, url, idx) {
  const wrap = img.closest('.st830-logo'); if (wrap) wrap.classList.remove('has');
  img.dataset.st830Idx = String(idx);
  img.dataset.st830Since = String(Date.now());
  img.src = url;
 }
 function nextLogo(img) {
  const wrap = img.closest('.st830-logo'); if (wrap) wrap.classList.remove('has');
  const hit = logoCache.get(img.dataset.st830Logo);
  const idx = Number(img.dataset.st830Idx || 0) + 1;
  if (hit && hit.urls[idx]) { setLogoSrc(img, hit.urls[idx], idx); return; }
  img.removeAttribute('src');
  img.dataset.st830Idx = String(idx);
  delete img.dataset.st830Since;
 }
 function checkLogo(img) {
  const wrap = img.closest('.st830-logo');
  if (!wrap) return;
  if (logoLoaded(img)) { wrap.classList.add('has'); return; }
  wrap.classList.remove('has'); // initiales visibles tant que ce n'est pas prouvé
  const src = img.getAttribute('src');
  if (!src) {
   const hit = logoCache.get(img.dataset.st830Logo);
   if (hit && hit.urls.length && Number(img.dataset.st830Idx || 0) < hit.urls.length) setLogoSrc(img, hit.urls[0], 0);
   return;
  }
  if (img.complete) { nextLogo(img); return; } // terminé mais vide/cassé
  const since = Number(img.dataset.st830Since || 0);
  if (!since) img.dataset.st830Since = String(Date.now());
  else if (Date.now() - since > 8000) nextLogo(img); // bloquée/trop lente : suivante, initiales en attendant
 }
 function paintLogos() {
  document.querySelectorAll('img[data-st830-logo]').forEach(checkLogo);
 }
 function ensureLogos(list) {
  const brands = new Map();
  for (const s of list || []) { const b = brandOf(s); if (b.known && b.key !== 'Indépendante') brands.set(b.key, b); }
  for (const b of brands.values()) {
   const hit = logoCache.get(b.key);
   if (logoPending.has(b.key)) continue;
   if (hit && (hit.urls.length || Date.now() - hit.at < 5 * 60e3)) continue;
   logoPending.add(b.key);
   resolveLogo(b).then(urls => { logoCache.set(b.key, { at: Date.now(), urls }); paintLogos(); })
    .catch(() => logoCache.set(b.key, { at: Date.now(), urls: [] }))
    .finally(() => logoPending.delete(b.key));
  }
  // La carte se dessine après la liste : on repasse vérifier les logos une fois les bulles en place.
  setTimeout(paintLogos, 0); setTimeout(paintLogos, 60); setTimeout(paintLogos, 600); setTimeout(paintLogos, 2000);
 }
 // Image de logo réellement chargée : elle passe par-dessus les initiales.
 // Échec ou image vide : adresse suivante, puis initiales (toujours dessous).
 document.addEventListener('load', ev => {
  const img = ev.target;
  if (img && img.dataset && img.dataset.st830Logo) checkLogo(img);
 }, true);
 document.addEventListener('error', ev => {
  const img = ev.target;
  if (!img || !img.dataset || !img.dataset.st830Logo) return;
  nextLogo(img);
 }, true);
 // Filet de sécurité : tant que Stations est à l'écran, on revérifie chaque case.
 // Une image cassée déjà en cache, un marqueur Leaflet redessiné ou une image
 // bloquée ne peuvent donc jamais rester en carré blanc : soit le vrai logo
 // chargé, soit les initiales.
 setInterval(() => { if (document.querySelector('#screen .st830')) paintLogos(); }, 900);

 // ---------- « Y aller » : GPS par défaut choisi dans les réglages ----------
 function defaultGps() {
  const pk = safe(() => (typeof gbPk === 'function' ? gbPk() : ''), '') || safe(() => store.get('gbApp', ''), '') || 'com.waze';
  const name = safe(() => (typeof gbName === 'function' ? gbName(pk) : ''), '') || pk;
  return { pk, name };
 }
 function gpsUrl(s) {
  const { pk } = defaultGps(), lat = s.lat, lon = s.lon, label = encodeURIComponent(s.name || 'Station');
  switch (pk) {
   case 'com.waze': return `https://waze.com/ul?ll=${lat},${lon}&navigate=yes`;
   case 'com.google.android.apps.maps': return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}&travelmode=driving`;
   case 'com.here.app.maps': return `https://wego.here.com/directions/drive/${lat},${lon}?map=${lat},${lon},15`;
   case 'net.osmand': case 'net.osmand.plus': return `https://osmand.net/map?pin=${lat},${lon}#15/${lat}/${lon}`;
   case 'com.sygic.aura': return `com.sygic.aura://coordinate|${lon}|${lat}|drive`;
   case 'ru.yandex.yandexnavi': return `yandexnavi://build_route_on_map?lat_to=${lat}&lon_to=${lon}`;
   case 'com.tomtom.gplay.navapp': return `tomtomgo://x-callback-url/navigate?destination=${lat},${lon}`;
   case 'cz.aponia.bor3': return `https://mapy.cz/zakladni?x=${lon}&y=${lat}&z=15&source=coor&id=${lon},${lat}`;
   case 'app.organicmaps': return `om://map?v=1&ll=${lat},${lon}&n=${label}`;
   case 'com.mapswithme.maps.pro': return `https://maps.me/ul/?ll=${lat},${lon}&n=${label}`;
   default: return `geo:${lat},${lon}?q=${lat},${lon}(${label})`;
  }
 }
 function goStation(id) {
  const s = (Stations738.state.all || []).find(x => x.id === id) || safe(() => Stations738.rows(), []).find(x => x.id === id);
  if (!s) return;
  const gps = defaultGps(), url = gpsUrl(s);
  safe(() => toast(`Y aller : ouverture de ${gps.name} (ton GPS par défaut) avec ${s.name} en destination.`));
  const A = window.Android;
  try { if (A && A.openUrl) { if (A.openUrl(url) === false) safe(() => toast('Aucune application compatible sur le poste.')); return; } } catch (err) {}
  const w = window.open(url, '_blank');
  if (!w && /^https?:/.test(url)) safe(() => toast(`Ici, le navigateur a bloqué l’ouverture de ${gps.name}. Sur l’autoradio, ton GPS par défaut s’ouvrira avec la station en destination.`));
 }

 function select(key, label, options, value) {
  return `<label class="st830-f">${e(label)}<select data-st738="${key}" aria-label="${e(label)}">${options.map(([v, n]) => `<option value="${e(String(v))}" ${String(v) === String(value) ? 'selected' : ''}>${e(n)}</option>`).join('')}</select></label>`;
 }
 function drawer(f, radKm) {
  if (!drawerOpen) return '';
  return `<div class="st830-drawer" role="dialog" aria-label="Filtres des stations">
   <div class="st830-drawer-h"><b>Filtres</b><button type="button" class="st830-x" data-act="st830:close" aria-label="Fermer les filtres">✕</button></div>
   ${select('fuel', 'Carburant', (Stations738.fuels || []).map(x => [x[0], x[1]]), f.fuel)}
   ${select('rad', 'Rayon', RADII.map(r => [r, r + ' km']), radKm)}
   ${select('sort', 'Trier', [['distance', 'La plus proche'], ['price', 'La moins chère']], f.sort)}
   <button type="button" class="st830-see" data-act="st830:close">Voir les stations</button>
  </div>`;
 }
 function card(s, f) {
  const prices = (Stations738.fuels || []).filter(x => s.prices[x[0]] > 0)
   .map(x => `<div><small>${e(x[1])}</small><b>${price3(s.prices[x[0]])} €</b></div>`).join('');
  const pay = `Carte : ${s.auto24 ? 'oui, automate CB 24h/24' : s.card === true ? 'oui' : s.card === false ? 'non' : 'non renseigné'} · Espèces : ${s.cash === true ? 'oui' : s.cash === false ? 'non' : 'non renseigné'}${s.dab ? ' · distributeur de billets' : ''}`;
  const sv = safe(() => window.St761 ? St761.services(s) : [], []);
  const gps = defaultGps();
  const note = brandNote(s);
  return `<div class="st738-card st830-card"><div class="st738-card-h st830-card-h">${logo(s, 76, true)}<div class="st830-card-t"><b class="st830-big">${e(displayName(s))}</b>${note ? `<small class="st830-note">${e(note)}</small>` : ''}<small>${e(distTxt(s))} · ${e(s.addr || '')}</small></div><button type="button" class="st830-chip" data-act="st738:pick:-1">Fermer</button></div>
   <div class="st738-prices">${prices || '<div><small>Prix</small><b>non publiés</b></div>'}${s.adblue === true ? '<div><small>AdBlue</small><b>disponible</b></div>' : ''}</div>
   <p>${e(pay)}${s.hours ? ' · Horaires : ' + e(s.hours) : ''}</p>
   <div class="st738-badges">${tags(s, f.fuel)}</div>
   ${sv.length ? `<p>Services : ${e(sv.map(x => x[1]).join(' · '))}</p>` : ''}
   <div class="st738-go"><button type="button" class="st830-chip on" data-act="st830:go:${e(s.id)}">Y aller</button><small class="st830-gpsnote">Ouvre ${e(gps.name)}, ton GPS par défaut (Réglages → Navigation → Appli GPS), avec cette station en destination.</small></div></div>`;
 }

 Stations738.page = function (p) {
  neutraliseOldFilters();
  const f = Stations738.prefs(), radKm = Number(safe(() => store.get('stRad', 10), 10));
  let list = safe(() => Stations738.rows(), []);
  // Distances par la route : demandées dès l'affichage (le calcul existant limite lui-même
  // à une requête toutes les 2 min ou après 1 km de déplacement).
  if (safe(() => !!loc, false) && list.length) safe(() => Rent761.fetchRoad(list));
  if (f.sort !== 'price') {
   list = list.slice().sort((a, b) => (a.closed ? 1 : 0) - (b.closed ? 1 : 0) || distOf(a).km - distOf(b).km);
  }
  ensureLogos(list);
  const known = list.filter(s => s.p > 0);
  const low = known.length ? Math.min(...known.map(s => s.p)) : 0;
  const high = known.length ? Math.max(...known.map(s => s.p)) : 0;
  const open = list.filter(s => !s.closed);
  const nearId = open.length ? open.reduce((x, y) => distOf(x).km <= distOf(y).km ? x : y).id : null;
  const cheapId = known.length ? known.reduce((x, y) => x.p <= y.p ? x : y).id : null;
  const pick = list.find(s => s.id === Stations738.state.pickId);
  const busy = !!Stations738.state.busy;
  const exactN = list.filter(s => Rent761.R.road[s.id] > 0).length;
  const sub = `${fuelLabel(f.fuel)} · ${radKm} km · ${list.length} station${list.length > 1 ? 's' : ''}` +
   (list.length ? (exactN ? ' · distances par la route' : Rent761.R.busy ? ' · calcul des distances par la route…' : ' · ≈ distances estimées') : '');
  const rowsHtml = list.map(s => {
   const c = priceColor(s, low, high), ct = priceColor(s, low, high, 58);
   const marks = [s.id === nearId ? 'la + proche' : '', s.id === cheapId ? 'la moins chère' : ''].filter(Boolean).join(' · ');
   return `<div class="st830-row${pick && pick.id === s.id ? ' on' : ''}" style="border-left:6px solid ${c}">
    <button type="button" class="st830-main" data-act="st738:pick:${e(s.id)}" aria-label="Fiche de ${e(displayName(s))}">
     <span class="st830-name">${logo(s, 40)}<b>${e(displayName(s))}</b></span>
     <small class="st830-dist">${e(distTxt(s))}</small>
     <small class="st830-addr">${s.c === 'DE' ? 'Allemagne · ' : ''}${e(s.addr || '')}</small>
     <span class="st738-badges">${tags(s, f.fuel)}</span>
    </button>
    <span class="st830-side"><span class="st830-price"><b style="color:${ct}">${s.p > 0 ? price3(s.p) + ' €' : f.fuel === 'AdBlue' ? 'AdBlue' : '—'}</b>${marks ? `<small>${e(marks)}</small>` : ''}</span>
    <button type="button" class="st830-go" data-act="st830:go:${e(s.id)}" aria-label="Y aller : ouvrir le GPS par défaut vers ${e(s.name)}">Y aller</button></span>
   </div>`;
  }).join('');
  return `<div class="j733-panel st738 st830">
   <div class="st830-head">
    <button type="button" class="st830-back retour830btn" data-act="retour830" aria-label="Retour vers Route">‹ Retour</button>
    <b class="st830-title">⛽ <span>Stations</span></b>
    <button type="button" class="st830-filters" data-act="st830:filters" aria-expanded="${drawerOpen ? 'true' : 'false'}">Filtres ⌄</button>
    <span class="st830-sub">${e(sub)}</span><span style="flex:1"></span>
    <button type="button" class="st830-refresh" data-act="st738:refresh">${busy ? 'Recherche…' : '↻ Actualiser'}</button>
   </div>
   <div class="st738-grid st830-grid">
    <div class="st738-mapwrap">${list.length || safe(() => !!loc, false) ? '<div id="stationMap733" class="j733-map st738-map"></div>' : ''}${pick ? card(pick, f) : ''}</div>
    <div class="st738-list st830-list">${rowsHtml || '<p class="st830-empty">Aucune station pour ces critères. Ouvre Filtres pour élargir le rayon ou changer de carburant.</p>'}</div>
   </div>
   <p class="st830-src">Prix : France (flux officiel), Allemagne (Tankerkönig / MTS-K). Distances et temps par la route (OSRM) ; « ≈ » = estimation quand le calcul par la route est indisponible. Logos des enseignes : Wikidata / site officiel, sinon initiales.</p>
   ${drawer(f, radKm)}
  </div>`;
 };

 // ---------- Carte : bulles logo + prix, fond en dégradé selon le prix ----------
 let map = null, layer = null, drawnKey = '', fitKey = '';
 Stations738.mount = function () {
  const el = document.getElementById('stationMap733');
  if (map && map.getContainer() !== el) { safe(() => map.remove()); map = null; layer = null; drawnKey = ''; fitKey = ''; }
  if (!el || typeof L === 'undefined') return;
  if (!map) {
   map = L.map(el, { zoomControl: true, attributionControl: true, zoomSnap: .5, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false });
   if (window.Maps738 && Maps738.tiles) Maps738.tiles(map);
   else L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
   layer = L.layerGroup().addTo(map);
  }
  const list = safe(() => Stations738.rows(), []);
  ensureLogos(list);
  const known = list.filter(s => s.p > 0);
  const low = known.length ? Math.min(...known.map(s => s.p)) : 0;
  const high = known.length ? Math.max(...known.map(s => s.p)) : 0;
  const here = safe(() => loc, null);
  const key = JSON.stringify([list.map(s => s.id + ':' + s.p + ':' + (s.closed ? 1 : 0)), Stations738.state.pickId, here && [here.lat.toFixed(4), here.lon.toFixed(4)]]);
  if (key === drawnKey) { map.invalidateSize(); paintLogos(); return; }
  drawnKey = key; layer.clearLayers();
  if (here) {
   L.circle([here.lat, here.lon], { radius: Math.max(15, Math.min(150, here.acc || 25)), color: '#1a73e8', weight: 1, fillColor: '#1a73e8', fillOpacity: .14, interactive: false }).addTo(layer);
   L.circleMarker([here.lat, here.lon], { radius: 8, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1, interactive: false }).addTo(layer);
  }
  for (const s of list) {
   const on = s.id === Stations738.state.pickId;
   const c = priceColor(s, low, high, 44);
   const r = priceRatio(s, low, high);
   const fg = s.p > 0 && r > .34 && r < .72 ? '#1d2733' : '#fff'; // jaune/orange clair : texte foncé
   const text = s.p > 0 ? price3(s.p) : 'AdBlue';
   const os = openState(s);
   const icon = L.divIcon({
    className: 'st738-pin', iconSize: null, iconAnchor: [0, 0],
    html: `<div class="st738-bub st830-bub${on ? ' on' : ''}${s.closed ? ' off' : ''}" style="--c:${c};--fg:${fg}" title="${e(displayName(s))}${os ? ' · ' + e(os[0]) : ''}">${logo(s, 48)}<b>${e(text)}</b></div>`
   });
   L.marker([s.lat, s.lon], { icon, zIndexOffset: on ? 1000 : Math.round(-s.dist * 10) })
    .addTo(layer).on('click', () => window.act('st738:pick:' + s.id));
  }
  const fk = JSON.stringify(list.map(s => s.id));
  if (fk !== fitKey) {
   fitKey = fk;
   const pts = list.slice(0, 25).map(s => [s.lat, s.lon]).concat(here ? [[here.lat, here.lon]] : []);
   if (pts.length > 1) map.fitBounds(pts, { paddingTopLeft: [44, 96], paddingBottomRight: [44, 44], maxZoom: 15 });
   else if (pts.length) map.setView(pts[0], 14);
   else map.setView([48.58, 7.75], 10);
  }
  const pick = list.find(s => s.id === Stations738.state.pickId);
  if (pick && !map.getBounds().pad(-.15).contains([pick.lat, pick.lon])) map.panTo([pick.lat, pick.lon]);
  map.invalidateSize();
  paintLogos();
 };

 // Position qui avance pendant qu'on reste sur Stations : on redemande le calcul
 // seulement après 1 km ou 2 min (même règle que le calcul existant), sans toucher
 // à l'écran entre-temps. La réponse du calcul redessine la page toute seule.
 setInterval(() => {
  const el = document.querySelector('#screen .st830');
  if (!el || drawerOpen || !safe(() => !!loc, false)) return;
  const R = Rent761.R;
  if (R.busy || !R.pos) return;
  const moved = havKm(R.pos[0], R.pos[1], loc.lat, loc.lon);
  if (moved >= 1 || (moved > 0.05 && Date.now() - R.at >= 120000)) {
   safe(() => Rent761.fetchRoad(Stations738.rows()));
  }
 }, 15000);

 const act0 = window.act;
 window.act = function (a) {
  if (a === 'st830:filters') { drawerOpen = !drawerOpen; safe(() => render()); return; }
  if (a === 'st830:close') { drawerOpen = false; safe(() => render()); return; }
  if (typeof a === 'string' && a.startsWith('st830:go:')) { goStation(a.slice('st830:go:'.length)); return; }
  // À l'ouverture et à Actualiser, les distances par la route sont recalculées depuis la position du moment.
  if (a === 'st738:refresh' || a === 'tsub:stations' || a === 'nav830:open:stations') forceRoad();
  return act0.apply(this, arguments);
 };

 const css = document.createElement('style');
 css.textContent = `
 /* Une seule ligne en haut, comme Autour de moi, Tram et bus et Voyages :
    la rangée Retour et la barre de mini-appli (‹ Route, titre) disparaissent
    sur cet écran, le ‹ Retour est dans la ligne Stations. Carte et liste
    remontent donc collées sous les onglets, sans grand vide. */
 #screen:has(.st830) #retour830bar{display:none!important}
 #screen>div:has(>#retour830bar):has(.st830){grid-template-rows:auto 0px minmax(0,1fr)!important}
 #screen div:has(>.nav830-bar):has(.st830){grid-template-rows:0px minmax(0,1fr)!important}
 #screen:has(.st830) .nav830-bar{display:none!important}
 #stage:has(.st830) #retour830float{display:none!important}
 /* Hauteur pleine jusqu'aux bords : le flex d'origine (.j733 → panneau →
    grille) remplit déjà l'écran ; ne pas forcer height:100% ici, la
    structure Stations (.j733 scroll) s'effondrerait. */
 #stage.r830-short:has(.st830) .dock830{display:none!important}
 #stage.r830-short #screen>div>div:has(.dock830):has(.st830){grid-template-rows:minmax(0,1fr) 0px!important}
 #screen .j733:has(>.st830){padding:0;gap:0;flex:none;height:auto}
 #screen .j733>.st830{flex:none;height:auto}
 .st830{position:relative;padding:0!important;overflow:hidden;background:#0b0d12!important;color:#f2f2f4;display:flex;flex-direction:column;gap:0;min-width:0;max-width:100%;width:100%;flex:none;height:auto}
 #screen .j733:has(>.st830),#screen div:has(>.j733>.st830){min-width:0!important;max-width:100%!important;width:100%}
 .st830-head{display:flex;width:100%;max-width:100%;align-items:center;gap:10px;flex:none;min-height:52px;padding:4px 10px;background:#0b0d12;color:#f2f2f4;min-width:0}
 .st830-back{flex:none;height:46px;min-width:118px;padding:0 16px;border-radius:12px;background:#1c212b;color:#f2f2f4;font:600 16px Inter,system-ui,sans-serif;border:1px solid #ffffff2a;display:flex;align-items:center;justify-content:center}
 #stage.r830-compact .st830-back{min-width:104px;height:42px;font-size:15px}
 .st830-title{flex:none;font-size:20px;white-space:nowrap}
 #stage.r830-compact .st830-title{font-size:17px}
 #stage.r830-narrow .st830-title span{display:none}
 .st830-sub{font-size:13px;color:#aeb6c2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
 .st830-refresh{flex:none;height:46px;padding:0 12px;border-radius:12px;background:#1c212b;color:#dbe2ec;font-size:14px;font-weight:600}
 .st830-filters{flex:none;width:148px;height:46px;padding:0 14px;border-radius:12px;background:#232a36;color:#fff;font-size:15px;font-weight:700;border:1px solid #ffffff33;display:flex;align-items:center;justify-content:center;gap:7px}
 #stage.r830-compact .st830-refresh{height:42px}
 #stage.r830-compact .st830-filters{width:132px;height:42px;padding:0 10px;font-size:14.5px}
 /* Même hauteur de grille que Autour de moi / Tram et bus / Voyages :
    sans les rangées supprimées, la carte prend toute la place gagnée. */
 .st830 .st830-grid{grid-template-columns:minmax(0,7fr) minmax(300px,3fr)!important;grid-template-rows:minmax(0,1fr);gap:10px;padding:0 10px;flex:none;height:calc(var(--lh830,720px) - 248px);min-height:0;min-width:0;max-width:100%;width:100%}
 #stage.r830-compact .st830 .st830-grid{height:calc(var(--lh830,600px) - 218px)}
 #stage.r830-short .st830 .st830-grid{height:calc(var(--lh830,540px) - 152px);flex:none}
 /* Écran bas : neutraliser les anciennes règles plein écran de l'index
    (height:100% sur .j733/.st738) qui écrasaient le panneau remonté. */
 #stage.r830-short #screen .j733:has(>.st830){height:auto;max-height:none}
 #stage.r830-short #screen .j733>.st830{height:auto;max-height:none}
 #stage.r830-short #screen div:has(>.j733>.st830){height:auto;min-height:0}
 .st830-grid>*{min-width:0;min-height:0}
 .st830 .st738-mapwrap{height:100%;min-height:0}
 .st830 .st738-map{height:100%!important;min-height:0}
 #stage.r830-large .st830 .st830-grid{grid-template-columns:minmax(0,7fr) minmax(320px,3fr)!important}
 #stage.r830-compact .st830 .st830-grid{grid-template-columns:minmax(0,1.9fr) minmax(250px,1fr)!important;gap:8px;padding:0 8px}
 #stage.r830-narrow .st830 .st830-grid{grid-template-columns:minmax(0,1.6fr) minmax(230px,1fr)!important}
 .st830-list{display:flex;flex-direction:column;gap:6px;overflow-y:auto;overflow-x:hidden;min-height:0;min-width:0;padding:2px 2px 8px 0}
 .st830-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:stretch;width:100%;max-width:100%;min-width:0;flex:none;background:#151a23;color:#f2f2f4;border-radius:12px;padding:10px 12px}
 .st830-row.on{outline:2px solid #1a73e8}
 .st830-main{display:flex;flex-direction:column;gap:2px;min-width:0;text-align:left;color:inherit;font:inherit;padding:0}
 .st830-name{display:flex;align-items:center;gap:7px;min-width:0}
 .st830-name b{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .st830-dist{font-size:14.5px;font-weight:700;color:#fff;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .st830-addr{font-size:13px;color:#aeb6c2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;width:100%}
 .st738-badges{display:flex;flex-wrap:wrap;gap:4px}
 .st830-tag{font-style:normal;color:#fff;font-size:11.5px;font-weight:600;border-radius:6px;padding:2px 7px}
 .st830-side{display:flex;flex-direction:column;align-items:flex-end;justify-content:space-between;gap:6px}
 .st830-price{display:flex;flex-direction:column;align-items:flex-end;gap:2px}
 .st830-price b{font-size:21px;line-height:1.1;white-space:nowrap}
 .st830-price small{font-size:12px;font-weight:700;color:#dbe2ec;white-space:nowrap}
 .st830-go{flex:none;min-height:40px;padding:0 16px;border-radius:10px;background:#1f6fd1;color:#fff;font-size:15px;font-weight:800;white-space:nowrap}
 .st830-go:active{background:#1859ad}
 .st830-gpsnote{font-size:12.5px;color:#4a5562;align-self:center}
 .st830-empty{color:#aeb6c2;font-size:15px;line-height:1.45;margin:8px}
 .st830-src{flex:none;margin:0;padding:6px 12px 8px;font-size:12px;color:#8b94a3;background:#0b0d12;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;width:100%}
 #stage.r830-short .st830-src{display:none}
 #stage.r830-short .st830-head{min-height:44px}
 .st830-logo{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;aspect-ratio:1/1;background:#fff;border-radius:8px;padding:0;overflow:hidden;vertical-align:middle;box-shadow:inset 0 0 0 1px #0002}
 /* Initiales TOUJOURS dessous, sur la couleur de la marque : la case n'est jamais blanche. */
 .st830-logo-fb{position:absolute;inset:0;z-index:1;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;letter-spacing:.4px;line-height:1}
 /* Logo réduit à ~82 % du carré, blanc autour, contain strict : le logo entier et ses
    écritures restent visibles, jamais coupés. Les !important et le sélecteur Leaflet sont
    indispensables sur la carte : leaflet.css impose width:auto + max-width:none !important
    aux images des marqueurs, ce qui affichait le logo à sa taille d'origine (240 px),
    zoomé et coupé par le carré — le bug vu sur Total.
    L'image est en opacity:0 (mais bien présente, donc elle charge) tant que son
    chargement n'est pas vérifié ; « has » la montre et masque alors les initiales. */
 .st830-logo img,.leaflet-container .leaflet-marker-pane .st830-logo img{position:absolute!important;left:9%!important;top:9%!important;z-index:2;display:block!important;flex:none;width:82%!important;height:82%!important;max-width:82%!important;max-height:82%!important;margin:0!important;padding:0!important;border:0!important;object-fit:contain!important;object-position:center;opacity:0!important;pointer-events:none}
 /* !important + sélecteur Leaflet complet indispensables ici aussi : sans eux, la
    règle ci-dessus (plus spécifique dans les marqueurs Leaflet) gardait l'image
    invisible sur la carte alors que les initiales étaient masquées = case blanche,
    exactement le bug vu par Roudousa. Vérifié par capture avec de vrais logos. */
 .st830-logo.has img,.leaflet-container .leaflet-marker-pane .st830-logo.has img{opacity:1!important}
 .st830-logo.has .st830-logo-fb{visibility:hidden!important}
 .st738-bub.st830-bub{background:var(--c);color:var(--fg);border:2px solid #ffffffd9;padding:4px 4px 5px;width:58px;box-sizing:border-box}
 .st738-bub.st830-bub b{color:var(--fg);font-size:16px;margin-top:4px;text-shadow:0 1px 2px #0004}
 .st738-bub.st830-bub:after{border-top-color:var(--c)}
 .st738-bub.st830-bub.on{background:var(--c);outline:3px solid #1a73e8;outline-offset:1px}
 .st738-bub.st830-bub .st830-logo{display:flex;margin:0 auto;width:48px!important;height:48px!important;border-radius:7px}
 .st830-drawer{position:absolute;top:0;left:0;bottom:0;z-index:1400;width:min(430px,94%);background:#11151d;color:#f2f2f4;border-right:1px solid #ffffff2a;box-shadow:12px 0 32px #000a;padding:18px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;animation:st830in .18s ease-out}
 @keyframes st830in{from{transform:translateX(-40px);opacity:.4}to{transform:none;opacity:1}}
 @media (prefers-reduced-motion:reduce){.st830-drawer{animation:none}}
 .st830-drawer-h{display:flex;align-items:center;justify-content:space-between}
 .st830-drawer-h b{font-size:21px}
 .st830-x{width:44px;height:44px;border-radius:12px;background:#1c212b;color:#fff;font-size:18px}
 .st830-f{display:flex;flex-direction:column;gap:7px;font-size:15px;font-weight:700;color:#dbe2ec}
 .st830-f select{height:58px;border-radius:12px;border:1px solid #ffffff33;background:#1c212b;color:#fff;font:600 18px Inter,sans-serif;padding:0 14px;width:100%}
 .st830-see{margin-top:auto;min-height:60px;border-radius:14px;background:#1e9e4a;color:#fff;font-size:19px;font-weight:800}
 .st830-card-h{display:flex;align-items:center;gap:14px;min-width:0}
 .st830-card-t{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
 .st830-card-t small{color:#4a5562;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .st830-big{font-size:30px;line-height:1.08;font-weight:850;letter-spacing:-.3px;color:#141a22;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .st830-note{font-weight:650}
 .st830-logo-wide{border-radius:12px}
 #stage.r830-compact .st830-big{font-size:25px}
 #stage.r830-short .st830-big{font-size:23px}
 .st830-chip{min-height:44px;padding:0 16px;border-radius:11px;background:#e8edf3;color:#1d2733;font-size:15px;font-weight:700}
 .st830-chip.on{background:#1f6fd1;color:#fff}`;
 document.head.appendChild(css);
 window.Stations830 = { isDrawerOpen: () => drawerOpen, distOf, distTxt, openState, priceColor, defaultGps, gpsUrl, logoCache, paintLogos, displayName, brandNote, logo };
})();
