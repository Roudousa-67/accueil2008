/* Voyages propre —
   recentré et rangé comme Stations / Autour de moi / Tram et bus :
   UNE seule ligne en haut (‹ Retour, 🧳 Voyages, Grand départ / Mes voyages),
   carte géante à gauche avec l'itinéraire, préparation à droite qui remplit
   l'écran adapté aux bords. Fini le contenu collé à droite et le vide noir.
   Grand départ : destination (recherche + micro), date/heure de départ,
   étapes, pauses proposées toutes les X h avec stations/toilettes proches,
   péages estimés honnêtement (km d'autoroute × tarif moyen, écrit comme
   estimation, jamais comme tarif exact), carburant et pleins, temps de
   route, météo du trajet (départ / mi-parcours / arrivée, Open-Meteo),
   bouton Préparer, puis « 🧭 Guide-moi là-bas » vers le GPS par défaut.
   Mon télépéage Fulli : bouton qui ouvre l'espace client officiel
   fulli.com (connexion là-bas, aucun mot de passe demandé ni gardé ici),
   compte, trajets et factures. Péages détaillés par tronçon d'autoroute
   en estimation honnête (pas de tarif exact par barrière inventé : les
   grilles officielles ne sont pas toutes en données ouvertes utilisables).
   Mes voyages : voyages préparés et gardés + carnet de voyage automatique
   existant (voyage805 : trajets à plus de 60 km, villes, pleins, lieux vus).
   Comparaison d'itinéraires :
   Préparer calcule 3 combinaisons Valhalla (OpenStreetMap) — le plus
   rapide avec péages, un compromis où l'on rentre/sort de l'autoroute
   plus tard ou plus tôt, et sans péage — chacune avec km, temps, péages
   estimés détaillés par autoroute (km réellement à péage d'après les
   manœuvres Valhalla, portions gratuites exclues), carburant, coût
   total, entrée/sortie de péage en km, badges « Le plus rentable »
   (péages + carburant + temps valorisé, réglable 0/10/20 €/h) et
   « Le plus rapide ». Toucher un itinéraire le dessine en grand sur la
   carte (les autres restent en pointillés). Sans trafic : le GPS par
   défaut reste la référence le jour J.
   Essence d'après le DERNIER PLEIN rentré dans Pleins (store fuelLog :
   litres, montant payé, compteur) : prix au litre de ce plein,
   consommation réelle entre les deux derniers pleins complets
   (litres du dernier ÷ km au compteur entre les deux), prix au
   kilomètre, coût essence de chaque itinéraire et autonomie restante
   estimée (jauge si reçue, sinon réservoir plein au dernier plein
   moins les km parcourus depuis). Aucun plein rentré = aucun prix
   inventé : l'essence n'est pas comptée et un bouton propose de
   rentrer le plein. Le compromis (partie péage, partie sans péage)
   porte une note verte chiffrée : économie vs tout-péage et vs
   sans-péage (et temps gagné), renforcée quand le mixte est le plus
   rentable. Les 3 tracés restent en couleurs sur la carte (bleu /
   orange / vert, touchables) et de côté dans le panneau ; choisir un
   itinéraire ouvre son détail : entrée/sortie de péage, tronçons,
   pauses, pleins, météo, coût essence + péage + total, prix au km.
   Tracés qui se croisent ou partagent la même route : le choisi plein
   et plus épais au-dessus (contour sombre + blanc), les deux autres
   en tirets de périodes différentes et décalés (dashArray/dashOffset)
   avec contour en tirets aussi, pour que leurs couleurs alternent
   visiblement (couleur 1 / couleur 2 / couleur 1…) au lieu de se
   cacher, même quand les longueurs avant le tronçon commun diffèrent.
   Chaque carte d'infos à droite porte la couleur de son tracé (trait
   latéral épais, pastille, titre coloré, fond teinté si choisi).
   Carte ~65 % / infos ~35 % (2026-12-13, Roudousa : rétrécir un peu la
   carte pour des informations un tout petit peu plus grandes et
   adaptées à l'écran ; pas 50/50, la carte reste plus grande).
   Deux visuels proposés, A actif par défaut : A = panneau compact,
   B = cartes itinéraires empilées plus aérées, détail dépliable
   (boutons « Visuel A / Visuel B » dans Comparer les itinéraires).
   Compte : un seul accès, « Mon compte télépéage Fulli », dans Grand
   départ comme dans Mes voyages ; l'autre partie, « Prix des péages »,
   est une section séparée et claire (estimation par autoroute), sans
   second bouton compte dedans.
   Choix de Roudousa (2026-12-13) : visuel 5 (panneau sombre premium)
   actif par défaut, et seulement TROIS catégories en gros en haut —
   Grand voyage, Mon compte télépéage Fulli, Prix des péages.
   L'onglet « Mes voyages » est retiré de la barre du haut ; les voyages
   gardés et le carnet restent accessibles par le bouton discret
   « Mes voyages gardés et carnet » dans le panneau (et le menu Route).
   Finition pro (2026-12-13) : panneau rangé par sections aux titres
   clairs, cartes itinéraires lisibles d'un coup d'œil (prix total en
   très grand à droite, distance / temps / arrivée et péages / essence /
   prix au km alignés en colonnes, badges nets), boutons test et Fulli
   intégrés en cartes d'accès rapide, légende de carte nette. Aucune
   fonction, aucun calcul, aucun prix changés : présentation seule.
   Péage + route uniquement (2026-12-13, demande de Roudousa : « que ça
   se concentre que sur le péage et sur la route, rien d'autre, mais
   des options qui se servent dans tout ça ») : les propositions hors
   sujet (hôtels, checklist, budget vacances, partage…) sont retirées,
   le sélecteur de visuels aussi (visuel 5 gardé). Options ajoutées,
   toutes péage/route : trafic sur la carte + heure de départ
   conseillée (honnête sans clé TomTom : heures de pointe habituelles,
   aucun trafic inventé), stations les moins chères sur le trajet
   (flux officiel prix des carburants, détour estimé en km/min et
   économie), pauses et aires sur le trajet, aller-retour péages +
   essence, coût par passager, vignettes/zones des pays traversés
   (pays détectés sur le tracé), alerte météo route (neige, orage,
   brouillard, rafales, forte pluie). Carte ~65 % / infos ~35 %.
   Onglets (2026-12-13, Roudousa) : seulement DEUX en haut —
   « Prix de péage » (l'ancien Grand voyage renommé, l'onglet séparé
   Prix des péages enlevé, ses prix sont dans la page) et « Mon compte
   télépéage Fulli », qui ouvre un panneau compte clair DANS l'appli
   (badge, passages, factures, montant exact) avec bouton connexion
   officielle Fulli. Jamais de mot de passe demandé ni gardé, aucune
   info de compte inventée : la récupération automatique n'est pas
   possible ici, c'est écrit honnêtement, et les infos du badge /
   des factures peuvent être saisies à la main.
   Recherche sans essence (2026-12-13, Roudousa : « dans le prix de
   péage, il y a le prix d'essence, tu peux l'enlever, mets juste
   rechercher, avec le reste ») : encadré « Ton essence », pleins,
   prix au km et stations les moins chères RETIRÉS de cette page ;
   bouton « 🔎 Rechercher » ; tous les totaux = péages seuls, écrit
   comme tel. Options péage/route ajoutées : ce que le péage fait
   gagner vs sans-péage (temps gagné, € par heure gagnée), conseils
   au péage (voie télépéage, ticket, flux libre), en plus du trafic/
   heure de départ, pauses/aires, aller-retour, coût par passager,
   vignettes et alerte météo route. Trois visuels proposés,
   testables dans le panneau, visuel 1 actif par défaut :
   1 = recherche en haut + cartes itinéraires, 2 = recherche + prix
   géant, 3 = recherche + détail des barrières (péages par
   autoroute remontés juste après la comparaison). Style sombre
   premium (ancien visuel 5 choisi) gardé pour les trois.
   Choix de Roudousa (2026-12-13) : visuel 1 (recherche en haut +
   cartes itinéraires) gardé comme actif, sélecteur de visuels
   retiré. Recherche en mode DÉPLIANT, harmonisée avec les autres
   pages (2026-12-13) : bouton « 🔎 Rechercher ⌄ » en haut à gauche,
   juste après Retour + titre, même taille/place que les boutons
   Filtres de Stations / Autour de moi / Tram et bus / Entretien ; il
   ouvre à GAUCHE le tiroir de recherche (destination, étapes, départ,
   bouton Rechercher, tests Paris/Marseille), même largeur que les
   tiroirs Filtres. Fermé (état de repos, et replié tout seul dès
   qu'une recherche est lancée) : il laisse toute la place à la carte
   et aux résultats ; ouvert : on remplit et on lance. Aucun calcul
   ni prix changés.
   Sans trafic + écritures nettoyées (2026-12-13, Roudousa : « Le
   trafic, j'en ai pas besoin. Et c'est quoi les écritures qu'il y a ?
   … Est-ce qu'ils vont être écrits tout le temps ? ») : section
   trafic/heure conseillée et bouton Trafic de la carte RETIRÉS de
   Prix de péage (couche TomTom aussi) ; les longs textes d'aide/
   explications ne sont plus affichés en permanence sur la page —
   il ne reste que titres courts, km, prix, temps et boutons utiles.
   Les explications longues vivent dans le panneau ℹ️ (index.html),
   seulement quand on le touche. */
(() => {
 'use strict';
 const AP = window.Applis818;
 if (!AP || typeof pageFrame !== 'function') return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const e = s => (typeof esc === 'function' ? esc(s == null ? '' : s) : String(s == null ? '' : s));
 const here = () => (typeof loc !== 'undefined' && loc && loc.lat) ? { lat: loc.lat, lon: loc.lon, acc: loc.acc } : null;
 const n1 = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR');
 const dur = m => { m = Math.round(m); const h = Math.floor(m / 60); return h ? h + ' h ' + String(m % 60).padStart(2, '0') : m + ' min'; };
 const eur = v => (Math.round(v * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
 const pad = n => String(n).padStart(2, '0');
 const isoDay = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
 const hm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
 const dayFr = d => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

 const now0 = new Date();
 const V = {
  q: '', cands: null, dest: null, steps: [], stepCands: {},
  date: isoDay(now0), time: hm(now0),
  r: null, stops: null, wx: null, wxMsg: '', busy: '', msg: '',
  options: null, sel: 0, optMsg: '', wantKind: '', preparing: false,
  timeValue: [0, 10, 20].includes(+safe(() => store.get('voyTimeValue830', 10), 10)) ? +safe(() => store.get('voyTimeValue830', 10), 10) : 10,
  avoidToll: false, voice: false, mapCtl: false, style: 'plan', night: false,
  savedMsg: '', searchOpen: false, detailOpen: false, view: 'depart', bigMap: false, cmp: null, cmpOpen: true,
  roundTrip: false, passengers: 1, fulliMsg: '', countries: null
 };
 const pauseEvery = () => +safe(() => store.get('pause818', 120), 120) || 120;
 // Redessiner sans perdre la place dans le panneau de droite (les pauses
 // et la météo arrivent après coup et ne doivent pas remonter en haut).
 const redraw = () => {
  if (!document.querySelector('#screen .vy830')) return;
  const sc = document.querySelector('.vy830-scroll'), top = sc ? sc.scrollTop : 0;
  safe(() => render());
  const sc2 = document.querySelector('.vy830-scroll');
  if (sc2 && top) sc2.scrollTop = top;
 };
 function scrollSideTo(id, back) {
  setTimeout(() => {
   const el = document.getElementById(id), sc = document.querySelector('.vy830-scroll');
   if (!el || !sc) return;
   // Coordonnées logiques (offsetTop) : juste aussi quand l'écran est
   // pivoté d'un quart de tour (téléphone), où les rectangles affichés
   // ne donnent plus le sens du défilement.
   let y = el.offsetTop || 0, n = el.offsetParent;
   while (n && n !== sc && n !== sc.offsetParent) { y += n.offsetTop || 0; n = n.offsetParent; }
   if (n === sc.offsetParent) y -= sc.offsetTop || 0;
   sc.scrollTop = Math.max(0, y - (back == null ? 8 : back));
  }, 90);
 }
 const val = id => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
 function keepForm() {
  if (document.getElementById('vy830q')) V.q = val('vy830q');
  if (document.getElementById('vy830date')) V.date = val('vy830date') || V.date;
  if (document.getElementById('vy830time')) V.time = val('vy830time') || V.time;
  V.steps.forEach((s, i) => { const el = document.getElementById('vy830step' + i); if (el) s.q = String(el.value || '').trim(); });
 }
 const departAt = () => { const d = new Date(V.date + 'T' + (V.time || '08:00') + ':00'); return isNaN(d) ? new Date() : d; };
 const chosenSteps = () => V.steps.filter(s => s.lat != null);
 const saved = () => safe(() => store.get('voyPrep830', []), []) || [];
 // Espace client officiel Fulli (vérifié le 2026-12-13 depuis la page
 // d'aide officielle fulli.com → « espace client télépéage » → connexion).
 const FULLI_URL = 'https://www.fulli.com/customer/login';
 function fulliHtml() {
  return `<div class="vy830-fulli">
   <button type="button" class="vy830-fullibtn" data-act="voy830:fulli" aria-label="Ouvrir mon compte télépéage Fulli sur fulli.com">
    <span class="vy830-fulliic" aria-hidden="true">🎫</span>
    <span class="vy830-fullitxt"><b>Mon compte télépéage Fulli</b><small>Compte, trajets et factures · fulli.com</small></span>
    <span class="vy830-chev" aria-hidden="true">↗</span>
   </button>
  </div>`;
 }
 function openFulli() {
  safe(() => toast('🎫 Ouverture de ton espace client Fulli sur fulli.com : connecte-toi là-bas, aucun mot de passe ici.'));
  const A = window.Android;
  try { if (A && A.openUrl) { if (A.openUrl(FULLI_URL) === false) safe(() => toast('Aucune application compatible sur le poste pour ouvrir fulli.com.')); return; } } catch (err) {}
  const w = window.open(FULLI_URL, '_blank', 'noopener');
  if (!w) safe(() => toast('Ici, le navigateur a bloqué l’ouverture de fulli.com. Autorise les fenêtres pour cette page, ou va sur fulli.com → Espace client.'));
 }

 // Réseau : pont Android sur l'autoradio, fetch direct ici dans le
 // navigateur (comme Valhalla) — sinon météo, pauses et recherche
 // d'adresse restaient « injoignables » dans cette version.
 async function fetchJSON(url, timeout) {
  if (window.Android && window.Android.http) return getJSON(url, timeout);
  const ctrl = window.AbortController ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeout || 20000) : 0;
  try {
   const r = await fetch(url, { signal: ctrl ? ctrl.signal : undefined });
   if (!r.ok) throw new Error('HTTP ' + r.status);
   return await r.json();
  } finally { clearTimeout(timer); }
 }

 // ---------- Recherche d'adresse (Nominatim / OpenStreetMap) ----------
 async function geocode(q) {
  const j = await fetchJSON('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=fr&q=' + encodeURIComponent(q), 20000);
  return (j || []).map(x => ({ name: String(x.display_name || '').split(',').slice(0, 3).join(','), lat: +x.lat, lon: +x.lon }));
 }
 async function searchDest() {
  keepForm();
  if (!V.q) { safe(() => toast('Écris ou dis où tu pars : une ville, une adresse…')); return; }
  V.busy = 'Recherche de la destination…'; V.cands = null; redraw();
  try { V.cands = await geocode(V.q); }
  catch (err) { V.cands = []; safe(() => toast('Destination introuvable (Internet ?)')); }
  V.busy = ''; redraw();
 }
 async function searchStep(i) {
  keepForm();
  const s = V.steps[i]; if (!s || !s.q) { safe(() => toast('Écris l’étape : une ville, une adresse…')); return; }
  V.busy = 'Recherche de l’étape…'; redraw();
  try { V.stepCands[i] = await geocode(s.q); }
  catch (err) { V.stepCands[i] = []; safe(() => toast('Étape introuvable (Internet ?)')); }
  V.busy = ''; redraw();
 }

 // ---------- Itinéraire OSRM, pauses, météo ----------
 function pointAt(frac) {
  const P = V.r.pts; let tot = 0; const seg = [];
  for (let i = 1; i < P.length; i++) { const d = hav(P[i - 1][1], P[i - 1][0], P[i][1], P[i][0]); seg.push(d); tot += d; }
  let goal = tot * frac;
  for (let i = 0; i < seg.length; i++) { if (goal <= seg[i]) return { lat: P[i + 1][1], lon: P[i + 1][0] }; goal -= seg[i]; }
  return { lat: P[P.length - 1][1], lon: P[P.length - 1][0] };
 }
 // Sans péage : le serveur OSRM public ne sait pas exclure les péages
 // (réponse « Exclude flag combination is not supported », vérifiée) ;
 // Valhalla (OpenStreetMap) sait, avec use_tolls = 0.
 function decodeShape(str) {   // polyline précision 6 de Valhalla -> [[lon,lat],…]
  const pts = []; let i = 0, lat = 0, lon = 0;
  while (i < str.length) {
   let b, shift = 0, res = 0;
   do { b = str.charCodeAt(i++) - 63; res |= (b & 31) << shift; shift += 5; } while (b >= 32);
   lat += (res & 1) ? ~(res >> 1) : (res >> 1);
   shift = 0; res = 0;
   do { b = str.charCodeAt(i++) - 63; res |= (b & 31) << shift; shift += 5; } while (b >= 32);
   lon += (res & 1) ? ~(res >> 1) : (res >> 1);
   pts.push([lon / 1e6, lat / 1e6]);
  }
  return pts;
 }
 // Valhalla sait doser les péages : use_tolls 1 = autoroute à péage
 // libre, 0 = aucun péage, entre les deux = compromis (rentrer plus
 // tard / sortir plus tôt). Ses manœuvres marquent toll:true sur les
 // seuls km réellement à péage : les portions gratuites (A35, M35…)
 // ne sont pas facturées dans l'estimation.
 async function valhallaRoute(pts, useTolls) {
  const ctrl = window.AbortController ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 30000) : 0;
  try {
   const r = await fetch('https://valhalla1.openstreetmap.de/route', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ locations: pts.map(p => ({ lat: p.lat, lon: p.lon })), costing: 'auto',
     costing_options: { auto: { use_tolls: useTolls } }, units: 'kilometers', language: 'fr-FR' }),
    signal: ctrl ? ctrl.signal : undefined
   });
   if (!r.ok) throw new Error('Valhalla ' + r.status);
   const j = await r.json(), legs = j.trip && j.trip.legs;
   if (!legs || !legs.length) throw new Error('aucun itinéraire');
   const km = legs.reduce((a, l) => a + (l.summary ? l.summary.length : 0), 0);
   const min = legs.reduce((a, l) => a + (l.summary ? l.summary.time : 0), 0) / 60;
   const shape = legs.flatMap(l => decodeShape(l.shape || ''));
   let cum = 0, hwyKm = 0, tollKm = 0, lastRef = '';
   const tollSegs = [], tollBlocks = [];
   legs.forEach(l => (l.maneuvers || []).forEach(mv => {
    const len = mv.length || 0;
    if (mv.highway) hwyKm += len;
    if (mv.toll && len > 0) {
     let ref = '';
     (mv.street_names || []).forEach(n => { const m = /\bA\s?(\d{1,3})\b/.exec(n); if (m && !ref) ref = 'A' + m[1]; });
     if (!ref) ref = lastRef || 'Autres péages';
     lastRef = ref; tollKm += len;
     const seg = tollSegs.find(x => x.ref === ref);
     if (seg) seg.km += len; else tollSegs.push({ ref, km: len });
     const block = tollBlocks[tollBlocks.length - 1];
     if (block && cum - block.to <= 3) block.to = cum + len;
     else tollBlocks.push({ from: cum, to: cum + len });
    }
    cum += len;
   }));
   return { km, min, pts: shape, hwyKm, tollKm, tollSegs, tollBlocks, src: 'Valhalla' };
  } finally { clearTimeout(timer); }
 }
 const KIND = {
  // col = couleur du tracé sur la carte ET de sa carte d'infos à droite
  // (trait latéral, pastille, bordure, fond teinté si choisi) ;
  // txt = même couleur éclaircie, lisible en titre sur le panneau sombre.
  rapide: { lab: 'Avec péages', sub: 'Autoroute à péage libre, le plus rapide', ic: '🚀', col: '#2563eb', txt: '#8db8ff' },
  compromis: { lab: 'Compromis autoroute', sub: 'Rentrer / sortir plus tôt ou plus tard', ic: '⚖️', col: '#f97316', txt: '#ffb066' },
  sans: { lab: 'Sans péage', sub: 'Aucun péage, routes gratuites', ic: '🆓', col: '#16a34a', txt: '#4ade80' }
 };
 const distinct = (a, b) => Math.abs(a.km - b.km) > 2 || Math.abs(a.min - b.min) > 3 || Math.abs(a.tollKm - b.tollKm) > 5;
 async function osrmFallback(pts) {
  const coords = pts.map(p => p.lon.toFixed(5) + ',' + p.lat.toFixed(5)).join(';');
  const j = await fetchJSON('https://router.project-osrm.org/route/v1/driving/' + coords + '?overview=full&geometries=geojson&steps=true', 30000);
  const r = j.routes && j.routes[0];
  if (!r) throw new Error('aucun itinéraire');
  let motorway = 0, gap = 0; const tollSegs = [];
  (r.legs || []).forEach(l => (l.steps || []).forEach(s => {
   const m = /\bA\s?(\d{1,3})\b/.exec(s.ref || '') || /^A\s?(\d{1,3})\b/.exec(s.name || '');
   if (m) {
    const ref = 'A' + m[1]; motorway += s.distance;
    const last = tollSegs[tollSegs.length - 1];
    if (last && last.ref === ref && gap < 3000) last.km += s.distance / 1000;
    else tollSegs.push({ ref, km: s.distance / 1000 });
    gap = 0;
   } else gap += s.distance;
  }));
  return { km: r.distance / 1000, min: r.duration / 60, pts: r.geometry.coordinates,
   hwyKm: motorway / 1000, tollKm: motorway / 1000, tollSegs, tollBlocks: [], src: 'OSRM' };
 }
 function selectOption(i, silent) {
  if (!V.options || !V.options[i]) return;
  V.sel = i; V.r = V.options[i]; V.r.at = Date.now();
  V.avoidToll = V.r.kind === 'sans';
  drawnKey = '';
  if (V.r._stops) { V.stops = V.r._stops; } else { V.stops = null; pauses(); }
  if (V.r._countries) V.countries = V.r._countries; else { V.countries = null; routeCountries(); }
  const wxKey = V.date + ' ' + V.time;
  if (V.r._wx && V.r._wxKey === wxKey) { V.wx = V.r._wx; V.wxMsg = V.r._wxMsg || ''; }
  else { V.r._wxKey = wxKey; weather(); }
  if (!silent) { redraw(); scrollSideTo('vy830detail'); }
 }
 async function prepare() {
  if (V.preparing) { safe(() => toast('⏳ Calcul déjà en cours, laisse-lui quelques secondes…')); return; }
  keepForm();
  const me = here();
  if (!me) {
   V.msg = 'Position GPS inconnue pour l’instant : impossible de calculer depuis ta position. Attends le GPS, puis réessaie.';
   V.searchOpen = true; redraw(); safe(() => toast('Position GPS inconnue pour l’instant.')); return;
  }
  if (!V.dest) {
   if (!V.q) { V.msg = 'Écris ou dis où tu pars (ville, adresse…).'; V.searchOpen = true; redraw(); focusSearch(); return; }
   V.searchOpen = true; await searchDest(); return;
  }
  // Recherche lancée : le panneau se replie tout seul, la carte et
  // les résultats prennent toute la place.
  V.searchOpen = false; V.bigMap = false; // résultats à droite d'abord
  V.preparing = true;
  const pts = [me].concat(chosenSteps(), [V.dest]);
  V.busy = 'Calcul des 3 itinéraires : avec péages, compromis, sans péage…';
  V.msg = ''; V.optMsg = ''; V.savedMsg = ''; redraw();
  try {
   const settled = await Promise.allSettled([
    valhallaRoute(pts, 1), valhallaRoute(pts, 0.45), valhallaRoute(pts, 0)
   ]);
   const got = k => settled[k].status === 'fulfilled' ? settled[k].value : null;
   let rapide = got(0), compromis = got(1), sans = got(2);
   if (!rapide && !compromis && !sans) {
    // Valhalla injoignable : repli honnête sur un seul itinéraire OSRM.
    const fb = await osrmFallback(pts);
    V.options = [Object.assign({ kind: 'rapide' }, fb)];
    V.optMsg = 'Comparaison indisponible ici (Valhalla injoignable) : un seul itinéraire OSRM affiché, péages estimés sur les km d’autoroute.';
   } else {
    if (!rapide) rapide = compromis || sans;
    if (!sans) sans = compromis || rapide;
    // Le compromis doit être une vraie autre combinaison : sinon on
    // resserre le dosage des péages jusqu'à en trouver une distincte.
    const usable = c => c && distinct(c, rapide) && distinct(c, sans)
     && c.tollKm < rapide.tollKm - 5 && c.min <= sans.min + 5;
    if (!usable(compromis)) {
     compromis = null;
     // Dosages essayés EN PARALLÈLE (avant : en série, le test pouvait
     // sembler bloqué de longues secondes sur téléphone).
     const tries = await Promise.allSettled([0.4, 0.35, 0.3].map(d => valhallaRoute(pts, d)));
     compromis = tries.map(t => t.status === 'fulfilled' ? t.value : null).find(usable) || null;
    }
    V.options = [Object.assign({ kind: 'rapide' }, rapide)];
    if (compromis) V.options.push(Object.assign({ kind: 'compromis' }, compromis));
    if (distinct(sans, rapide) && (!compromis || distinct(sans, compromis)))
     V.options.push(Object.assign({ kind: 'sans' }, sans));
    if (V.options.length < 3)
     V.optMsg = 'Sur ce trajet, pas d’autre combinaison distincte : les itinéraires trouvés se recouvrent (péages déjà évités ou autoroute unique).';
   }
   V.busy = '';
   let start = 0;
   if (V.wantKind) { const k = V.options.findIndex(o => o.kind === V.wantKind); if (k >= 0) start = k; V.wantKind = ''; }
   else if (V.avoidToll) { const k = V.options.findIndex(o => o.kind === 'sans'); if (k >= 0) start = k; }
   V.cmp = V.options.map((o, i) => i).slice(0, 3);
   selectOption(start, true);
   redraw();
   const rb = document.querySelector('.vy830-route');
   scrollSideTo(V.options.length > 1 ? 'vy830compare' : 'vy830detail', V.options.length > 1 ? (rb ? rb.offsetHeight + 24 : 86) : 8);
  } catch (err) {
   V.busy = ''; V.searchOpen = true; V.msg = 'Itinéraire impossible ici (' + (err.message || err) + '). Vérifie Internet, puis touche « 🔁 Réessayer » ci-dessus.';
   redraw();
  } finally { V.preparing = false; }
 }
 async function pauses() {
  const route = V.r;
  const every = pauseEvery(), n = Math.floor(V.r.min / every);
  if (n < 1) { V.stops = []; route._stops = V.stops; redraw(); return; }
  V.stops = [];
  for (let k = 1; k <= Math.min(n, 8); k++) V.stops.push(Object.assign(pointAt(k * every / V.r.min), { at: k * every, wc: null }));
  drawnKey = ''; redraw();
  const q = '[out:json][timeout:25];(' + V.stops.map(s =>
   `node[amenity=toilets](around:5000,${s.lat.toFixed(4)},${s.lon.toFixed(4)});nwr[highway~"^(services|rest_area)$"](around:6000,${s.lat.toFixed(4)},${s.lon.toFixed(4)});`).join('') + ');out center body 200;';
  try {
   const j = await fetchJSON('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q), 30000), el = j.elements || [];
   V.stops.forEach(s => {
    const near = t => el.filter(x => x.tags && x.tags.amenity === t)
     .map(x => ({ name: x.tags.brand || x.tags.name || 'Toilettes', lat: x.lat, lon: x.lon, d: hav(s.lat, s.lon, x.lat, x.lon) }))
     .filter(x => x.d < 5).sort((a, b) => a.d - b.d);
    s.wc = near('toilets').length;
    const aires = el.filter(x => x.tags && /^(services|rest_area)$/.test(x.tags.highway || ''))
     .map(x => { const la = x.lat != null ? x.lat : x.center && x.center.lat, lo = x.lon != null ? x.lon : x.center && x.center.lon;
       return la != null ? { name: x.tags.name || (x.tags.highway === 'services' ? 'Aire de service' : 'Aire de repos'), lat: la, lon: lo, d: hav(s.lat, s.lon, la, lo), services: x.tags.highway === 'services' } : null; })
     .filter(x => x && x.d < 6).sort((a, b) => a.d - b.d);
    s.aire = aires[0] || null;
   });
  } catch (err) { V.stops.forEach(s => { s.wc = 0; }); }
  route._stops = V.stops;
  if (V.r === route) redraw();
 }
 const WMO = c => c === 0 ? ['☀️', 'Ciel dégagé'] : c <= 2 ? ['🌤️', 'Peu nuageux'] : c === 3 ? ['☁️', 'Couvert']
  : c === 45 || c === 48 ? ['🌫️', 'Brouillard'] : c >= 51 && c <= 57 ? ['🌦️', 'Bruine']
  : c >= 61 && c <= 67 ? ['🌧️', 'Pluie'] : c >= 71 && c <= 77 ? ['🌨️', 'Neige']
  : c >= 80 && c <= 82 ? ['🌦️', 'Averses'] : c >= 85 && c <= 86 ? ['🌨️', 'Averses de neige']
  : c >= 95 ? ['⛈️', 'Orage'] : ['🌡️', 'Météo'];
 async function weather() {
  const route = V.r;
  V.wx = null; V.wxMsg = '';
  const dep = departAt(), totalMin = V.r.min + (V.stops || []).length * 15;
  const spots = [
   { lab: 'Départ', at: dep, ll: pointAt(0) },
   { lab: 'Mi-parcours', at: new Date(dep.getTime() + totalMin * 30000), ll: pointAt(0.5) },
   { lab: 'Arrivée', at: new Date(dep.getTime() + totalMin * 60000), ll: pointAt(1) }
  ];
  if (dep.getTime() > Date.now() + 15 * 86400000) { V.wxMsg = 'Météo : trop tôt (plus de 15 jours).'; route._wx = null; route._wxMsg = V.wxMsg; redraw(); return; }
  try {
   const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + spots.map(s => s.ll.lat.toFixed(3)).join(',')
    + '&longitude=' + spots.map(s => s.ll.lon.toFixed(3)).join(',')
    + '&hourly=temperature_2m,weather_code,precipitation_probability,precipitation,wind_gusts_10m&forecast_days=16&timezone=auto';
   const j = await fetchJSON(u, 20000), arr = Array.isArray(j) ? j : [j];
   V.wx = spots.map((s, i) => {
    const h = arr[i] && arr[i].hourly; if (!h || !h.time) return null;
    let best = 0, bd = Infinity;
    h.time.forEach((t, k) => { const d = Math.abs(new Date(t) - s.at); if (d < bd) { bd = d; best = k; } });
    if (bd > 3 * 3600000) return null;
    const [ic, tx] = WMO(h.weather_code[best]);
    return { lab: s.lab, at: s.at, ic, tx, code: h.weather_code[best], t: Math.round(h.temperature_2m[best]), pp: h.precipitation_probability ? h.precipitation_probability[best] : null, precip: h.precipitation ? h.precipitation[best] : null, gust: h.wind_gusts_10m ? Math.round(h.wind_gusts_10m[best]) : null };
   }).filter(Boolean);
   if (!V.wx.length) V.wxMsg = 'Météo injoignable ici.';
  } catch (err) { V.wxMsg = 'Météo injoignable ici.'; }
  route._wx = V.wx; route._wxMsg = V.wxMsg;
  if (V.r === route) redraw();
 }


 // ---------- Péage + route : options utiles (rien d'autre) ----------
 // (Trafic retiré de Prix de péage à la demande de Roudousa.)
 // Pays traversés : reverse-geocoding OpenStreetMap sur le tracé, puis
 // vignettes / zones connues de ces pays (règles générales, à vérifier
 // avant le départ — les zones changent).
 const VIGNETTE = {
  FR: '🇫🇷 France : pas de vignette autoroute. Crit’Air en ville.',
  DE: '🇩🇪 Allemagne : pas de vignette autoroute. Pastille verte en ville.',
  CH: '🇨🇭 Suisse : vignette autoroute obligatoire.',
  AT: '🇦🇹 Autriche : vignette obligatoire + péages tunnels/cols.',
  IT: '🇮🇹 Italie : péages aux barrières, pas de vignette.',
  ES: '🇪🇸 Espagne : pas de vignette, péages par endroits.',
  BE: '🇧🇪 Belgique : pas de vignette voiture.',
  LU: '🇱🇺 Luxembourg : autoroutes gratuites.',
  NL: '🇳🇱 Pays-Bas : pas de vignette voiture.',
  PL: '🇵🇱 Pologne : péages par endroits, pas de vignette.',
  CZ: '🇨🇿 Tchéquie : vignette électronique obligatoire.',
  SI: '🇸🇮 Slovénie : vignette électronique obligatoire.',
  HR: '🇭🇷 Croatie : péages aux barrières.',
  PT: '🇵🇹 Portugal : péages électroniques, pas de vignette.'
 };
 async function routeCountries() {
  const route = V.r;
  try {
   const spots = [0, 0.25, 0.5, 0.75, 1].map(f => pointAt(f));
   const codes = [];
   for (const sp of spots) {
    try {
     const j = await fetchJSON('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=3&addressdetails=1&accept-language=fr&lat='
      + sp.lat.toFixed(4) + '&lon=' + sp.lon.toFixed(4), 15000);
     const cc = j && j.address && String(j.address.country_code || '').toUpperCase();
     if (cc && !codes.includes(cc)) codes.push(cc);
    } catch (err) {}
   }
   V.countries = codes;
  } catch (err) { V.countries = []; }
  route._countries = V.countries;
  if (V.r === route) redraw();
 }
 function wxAlertHtml() {
  if (!V.wx || !V.wx.length) return '';
  const alerts = [];
  V.wx.forEach(w => {
   if (w.code >= 71 && w.code <= 77 || w.code === 85 || w.code === 86) alerts.push('🌨️ Neige vers ' + e(w.lab.toLowerCase()) + ' (' + w.t + '°) : prudence.');
   else if (w.code >= 95) alerts.push('⛈️ Orage vers ' + e(w.lab.toLowerCase()) + ' : ralentis.');
   else if (w.code === 45 || w.code === 48) alerts.push('🌫️ Brouillard vers ' + e(w.lab.toLowerCase()) + ' : ralentis, distances doublées.');
   if (w.gust && w.gust >= 70) alerts.push('💨 Rafales ≈ ' + w.gust + ' km/h vers ' + e(w.lab.toLowerCase()) + '.');
   if (w.precip && w.precip >= 4) alerts.push('🌧️ Forte pluie vers ' + e(w.lab.toLowerCase()) + ' : ralentis.');
   if (w.t <= 1 && w.pp >= 40) alerts.push('🧊 Verglas possible vers ' + e(w.lab.toLowerCase()) + ' (' + w.t + '°) : prudence.');
  });
  if (!alerts.length) return '<p class="vy830-ok">🌦️ Pas d’alerte météo.</p>';
  return alerts.map(a => '<p class="vy830-wxalert">' + a + '</p>').join('');
 }
 function roadHtml(f) {
  const mult = V.roundTrip ? 2 : 1;
  const toll = f.toll * mult;
  const per = toll / Math.max(1, V.passengers);
  const rk = ranking();
  // Ce que le péage fait gagner : itinéraire choisi vs sans-péage
  // (temps gagné, péages en plus, prix de l'heure gagnée).
  let gain = '';
  if (rk && rk.sansPeage >= 0 && V.r.kind !== 'sans') {
   const sans = V.options[rk.sansPeage], sansCost = rk.costs[rk.sansPeage];
   const savedMin = Math.round(sans.min - V.r.min), extra = f.toll - sansCost.toll;
   if (savedMin > 0) gain = `<p class="vy830-mut">⏱️ <b>${dur(savedMin)} gagnées</b> vs sans péage · <b>+${eur(Math.max(0, extra))}</b> · ≈ <b>${eur(Math.max(0, extra) / (savedMin / 60))}/h gagnée</b></p>`;
   else gain = '<p class="vy830-mut">⏱️ Pas de temps gagné vs sans péage.</p>';
  } else if (V.r.kind === 'sans') gain = '<p class="vy830-mut">🆓 Sans péage : 0 €.</p>';
  const countries = V.countries == null
   ? '<p class="vy830-mut">Pays traversés : chargement…</p>'
   : V.countries.length ? V.countries.map(cc => '<p class="vy830-mut">' + e(VIGNETTE[cc] || (cc + ' : à vérifier avant de partir.')) + '</p>').join('')
    : '<p class="vy830-mut">Pays non détectés : vérifie avant de partir.</p>';
  return `<section class="vy830-sec vy830-roadsec"><div class="vy830-sechead"><h3>🛣️ Péage + route : options utiles</h3><small>rien d’autre</small></div>
  <div class="vy830-subhead">💶 Ce que le péage te fait gagner</div>
  ${gain}
  <div class="vy830-subhead">🎫 Au péage</div>
  <p class="vy830-mut">Badge : voies « t ». Sans badge : garde ton ticket jusqu’à la sortie.</p>
  <div class="vy830-subhead">🔁 Aller-retour et partage des frais</div>
  <div class="vy830-row">
   <button type="button" class="vy830-chip${!V.roundTrip ? ' on' : ''}" data-act="voy830:roundtrip:0" aria-pressed="${!V.roundTrip}">Aller simple</button>
   <button type="button" class="vy830-chip${V.roundTrip ? ' on' : ''}" data-act="voy830:roundtrip:1" aria-pressed="${V.roundTrip}">🔁 Aller-retour</button>
  </div>
  <div class="vy830-tolls">
   <div class="vy830-tollrow"><b>${V.roundTrip ? '🔁 Aller-retour' : '➡️ Aller simple'}</b><span>${Math.round(V.r.km * mult)} km · ${dur(V.r.min * mult)} de route</span><b>≈ ${eur(toll)}</b></div>
   <div class="vy830-tollrow"><b>🛣️ Péages seuls</b><span>${n1((V.r.tollKm || 0) * mult)} km à péage</span><b>≈ ${eur(toll)}</b></div>
  </div>
  <div class="vy830-row"><span>👥 Passagers :</span>
   <button type="button" class="vy830-chip" data-act="voy830:pass:-1" aria-label="Un passager de moins">−</button>
   <b class="vy830-passn">${V.passengers}</b>
   <button type="button" class="vy830-chip" data-act="voy830:pass:1" aria-label="Un passager de plus">＋</button>
   <span>soit <b>≈ ${eur(per)} de péages par personne</b></span>
  </div>
  <div class="vy830-subhead">🎫 Vignettes</div>
  ${countries}
  </section>`;
 }

 // ---------- Péages seuls (essence retirée de cette page) ----------
 function baseFigures() {
  const tollRate = Number(String(safe(() => store.get('toll740Rate', 0.10), 0.10)).replace(',', '.')) || 0.10;
  return { tollRate };
 }
 function routeCost(route, base) {
  const b = base || baseFigures();
  const toll = (route.tollKm || 0) * b.tollRate;
  // Total = péages seuls (essence retirée de cette page).
  // « Rentable » = péages + temps de route valorisé au prix de
  // l'heure choisi (0 € = que l'argent, temps non compté).
  const score = toll + V.timeValue * route.min / 60;
  return { toll, money: toll, score };
 }
 function figures() {
  if (!V.r) return null;
  const b = baseFigures(), c = routeCost(V.r, b);
  const dep = departAt(), pauseMin = (V.stops || []).length * 15;
  return {
   base: b, toll: c.toll, tollRate: b.tollRate, money: c.money, score: c.score,
   dep, arr: new Date(dep.getTime() + (V.r.min + pauseMin) * 60000), pauseMin
  };
 }
 function ranking() {
  if (!V.options || !V.options.length) return null;
  const b = baseFigures();
  const costs = V.options.map(o => routeCost(o, b));
  let rentable = 0, rapide = 0, moinsCher = 0;
  costs.forEach((c, i) => {
   if (c.score < costs[rentable].score) rentable = i;
   if (c.money < costs[moinsCher].money) moinsCher = i;
   if (V.options[i].min < V.options[rapide].min) rapide = i;
  });
  return { base: b, costs, rentable, rapide, moinsCher,
   mixte: V.options.findIndex(o => o.kind === 'compromis'),
   toutPeage: V.options.findIndex(o => o.kind === 'rapide'),
   sansPeage: V.options.findIndex(o => o.kind === 'sans') };
 }
 // Note verte du mixte : ce que la partie péage / partie sans péage
 // fait gagner (ou non) vs tout-péage et vs sans-péage, en € et en temps.
 function mixteNote(rk) {
  if (!rk || rk.mixte < 0) return '';
  const mix = V.options[rk.mixte], mc = rk.costs[rk.mixte];
  const signed = saving => (saving >= 0 ? '−' : '+') + eur(Math.abs(saving));
  const parts = [];
  if (rk.toutPeage >= 0 && rk.toutPeage !== rk.mixte) {
   const save = rk.costs[rk.toutPeage].money - mc.money;
   const dMin = Math.round(mix.min - V.options[rk.toutPeage].min);
   parts.push('<b>' + signed(save) + ' vs tout-péage</b>' + (dMin > 0 ? ' (' + dur(dMin) + ' de plus)' : dMin < 0 ? ' (' + dur(-dMin) + ' de moins)' : ''));
  }
  if (rk.sansPeage >= 0 && rk.sansPeage !== rk.mixte) {
   const save = rk.costs[rk.sansPeage].money - mc.money;
   const dMin = Math.round(V.options[rk.sansPeage].min - mix.min);
   parts.push('<b>' + signed(save) + ' vs sans-péage</b>' + (dMin > 0 ? ' mais <b>' + dur(dMin) + ' gagnées</b>' : dMin < 0 ? ' et ' + dur(-dMin) + ' de plus' : ''));
  }
  if (!parts.length) return '';
  const win = rk.rentable === rk.mixte;
  return `<span class="vy830-mixte${win ? ' win' : ''}">${win
    ? '✅ <b>Le mixte est le plus rentable pour toi</b> (partie péage, partie sans péage) : '
    : '⚖️ <b>Mixte partie péage / partie sans péage</b> : '}${parts.join(' · ')} — péages seuls.</span>`;
 }
 // Détail de l'itinéraire choisi : entrée/sortie de péage, tronçons
 // par autoroute, pauses, météo, péages seuls.
 function detailHtml(f) {
  const o = V.r, k = KIND[o.kind] || KIND.rapide, rk = ranking();
  const segs = (o.tollSegs || []).filter(x => x.km >= 1)
   .map(x => e(x.ref) + ' ' + Math.round(x.km) + ' km à péage ≈ ' + eur(x.km * f.tollRate)).join(' · ');
  const freeKm = Math.max(0, o.km - (o.tollKm || 0));
  const row = (a, v) => `<div class="vy830-drow"><span>${a}</span><b>${v}</b></div>`;
  const wxTxt = V.wx && V.wx.length
   ? V.wx.map(w => e(w.lab) + ' ' + w.ic + ' ' + w.t + '°').join(' · ')
   : e(V.wxMsg || 'chargement…');
  return `<section class="vy830-sec"><div class="vy830-sechead" id="vy830detail"><h3>🔎 Détail</h3><span class="vy830-optdot" style="background:${k.col}"></span><b class="vy830-sectag" style="color:${k.txt}">${k.ic} ${e(k.lab)}</b></div>
  ${o.kind === 'compromis' && rk ? mixteNote(rk) : ''}
  <div class="vy830-detail" style="--vy-route:${k.col}">
   ${row('Entrée / sortie de péage', e(blocksTxt(o)))}
   ${row('Tronçons', (segs ? segs + ' · ' : '') + n1(freeKm) + ' km gratuits' + (o.hwyKm > 5 ? ' · ' + n1(o.hwyKm) + ' km d’autoroute au total' : ''))}
   ${row('Pauses', (V.stops && V.stops.length ? V.stops.length + ' × 15 min (toutes les ' + dur(pauseEvery()) + ')' : 'aucune'))}
   ${row('🛣️ Péages (estimation)', n1(o.tollKm || 0) + ' km à péage ≈ <b>' + eur(f.toll) + '</b>')}
   ${row('💶 Total à payer', '≈ <b>' + eur(f.money) + '</b> (péages seuls)')}
   ${V.timeValue ? row('Avec ton heure à ' + V.timeValue + ' €', '≈ ' + eur(f.score)) : ''}
  </div></section>`;
 }

 // ---------- Panneau de droite : recherche ----------
 function destHtml() {
  return `<section class="vy830-sec"><div class="vy830-sechead"><h3>🏁 Où pars-tu ?</h3></div>
  <div class="vy830-searchwrap">
   <span aria-hidden="true">🔎</span>
   <input id="vy830q" type="search" autocomplete="off" maxlength="90" value="${e(V.q)}"
    placeholder="Où pars-tu ? Ville, adresse…" aria-label="Destination du voyage">
   ${V.q ? '<button type="button" class="vy830-clear" data-act="voy830:clear" aria-label="Effacer la destination">✕</button>' : ''}
   <button type="button" class="vy830-mic${V.voice ? ' listening' : ''}" data-act="voy830:voice" aria-pressed="${V.voice}" aria-label="Dicter la destination" title="Dicter"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></button>
  </div>
  ${V.cands ? (V.cands.length
    ? V.cands.map((c, i) => `<button type="button" class="vy830-cand" data-act="voy830:to:${i}">📍 <span>${e(c.name)}</span></button>`).join('')
    : '<p class="vy830-mut">Aucune destination trouvée avec ce texte.</p>') : ''}
  ${V.dest ? `<div class="vy830-dest">🏁 <b>${e(V.dest.name)}</b><button type="button" class="vy830-chip" data-act="voy830:clear">Changer</button></div>` : ''}</section>`;
 }
 function stepsHtml() {
  const rows = V.steps.map((s, i) => `<div class="vy830-step">
    <span class="vy830-stepn">${i + 1}</span>
    <input id="vy830step${i}" type="search" autocomplete="off" maxlength="90" value="${e(s.q)}"
     placeholder="Étape ${i + 1} : ville, adresse…" aria-label="Étape ${i + 1} du voyage">
    <button type="button" class="vy830-chip" data-act="voy830:stepsearch:${i}" aria-label="Chercher l’étape ${i + 1}">🔎</button>
    <button type="button" class="vy830-chip" data-act="voy830:stepdel:${i}" aria-label="Retirer l’étape ${i + 1}">✕</button>
   </div>
   ${s.lat != null ? `<div class="vy830-stepok">✓ ${e(s.name)}</div>` : ''}
   ${(V.stepCands[i] || []).map((c, k) => `<button type="button" class="vy830-cand" data-act="voy830:steppick:${i}:${k}">📍 <span>${e(c.name)}</span></button>`).join('')}`).join('');
  return `<section class="vy830-sec"><div class="vy830-sechead"><h3>🛣️ Étapes</h3><small>facultatif</small></div>${rows}
   ${V.steps.length < 4 ? '<button type="button" class="vy830-chip vy830-addstep" data-act="voy830:stepadd">＋ Ajouter une étape</button>' : ''}</section>`;
 }
 function whenHtml() {
  return `<section class="vy830-sec"><div class="vy830-sechead"><h3>🕐 Départ</h3><small>date et heure</small></div>
  <div class="vy830-when">
   <input id="vy830date" type="date" value="${e(V.date)}" aria-label="Date de départ">
   <input id="vy830time" type="time" value="${e(V.time)}" aria-label="Heure de départ">
   <button type="button" class="vy830-chip" data-act="voy830:now">Maintenant</button>
  </div>
  <div class="vy830-subhead">☕ Pause conseillée</div>
  <div class="vy830-pausechips">${[90, 120, 150].map(m =>
    `<button type="button" class="vy830-chip${pauseEvery() === m ? ' on' : ''}" data-act="voy830:every:${m}" aria-pressed="${pauseEvery() === m}">Toutes les ${dur(m)}</button>`).join('')}
   <button type="button" class="vy830-chip${V.avoidToll ? ' on' : ''}" data-act="voy830:toll" aria-pressed="${V.avoidToll}">🛣️ Éviter les péages</button>
  </div></section>`;
 }
 function blocksTxt(o) {
  if (!o.tollBlocks || !o.tollBlocks.length) return o.tollKm > 1 ? 'Péage sur ' + n1(o.tollKm) + ' km' : 'Jamais d’autoroute à péage';
  return o.tollBlocks.map(b => 'Péage du km ' + Math.round(b.from) + ' au km ' + Math.round(b.to)).join(' · ');
 }
 // ---------- Comparateur 2 ou 3 routes côte à côte (sans temps) ----------
 // Kilomètres, prix de l'essence, prix du péage, total. La plus
 // rentable (total essence + péage le plus bas) en vert, avec
 // l'économie vs la plus chère des routes comparées. Essence depuis
 // le dernier plein rentré (prix au litre + consommation entre pleins
 // quand elle est calculable), sinon estimation étiquetée.
 function fuelInfo() {
  const fills = safe(() => (typeof fuelLog === 'function' ? fuelLog() : store.get('fuelLog', [])), []) || [];
  const last = fills.filter(f => f && f.l > 0 && f.e > 0).slice(-1)[0];
  let priceL = last ? last.e / last.l : 0;
  const fromFill = priceL > 0.5 && priceL < 4;
  if (!fromFill) {
   // Dernier prix d'essence rentré dans l'app (réglage fuelPrice,
   // mis à jour à chaque plein). Aucun prix rentré : on le dit,
   // on n'invente pas de prix.
   const stored = Number(safe(() => store.get('fuelPrice', 0), 0));
   priceL = stored > 0.5 && stored < 4 ? stored : 0;
  }
  let cons = 0, consFromFills = false;
  const withKm = fills.filter(f => f && f.l > 0 && f.k > 0);
  if (withKm.length >= 2) {
   const a = withKm[withKm.length - 2], b = withKm[withKm.length - 1];
   if (b.k > a.k) { const c = b.l / (b.k - a.k) * 100; if (c > 2 && c < 25) { cons = c; consFromFills = true; } }
  }
  if (!cons) cons = safe(() => (typeof fuelCons === 'function' ? fuelCons() : 0), 0)
   || Number(String(safe(() => store.get('consFallback', ''), '')).replace(',', '.')) || 6.0;
  const eurL = priceL.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 3 });
  const consTxt = (Math.round(cons * 10) / 10).toLocaleString('fr-FR');
  return {
   priceL, cons, perKm: priceL ? cons / 100 * priceL : 0, hasPrice: !!priceL,
   label: !priceL
    ? 'Essence : aucun prix rentré dans l’app pour l’instant — rentre un plein ou ton prix au litre, et l’essence sera calculée avec. En attendant, totaux = péage seul.'
    : fromFill
     ? 'Essence : dernier plein ' + eurL + ' €/L · consommation ' + consTxt + ' L/100 km' + (consFromFills ? ' (entre tes pleins)' : ' (réglée)')
     : 'Essence : dernier prix rentré dans l’app ' + eurL + ' €/L · consommation ' + consTxt + ' L/100 km (réglée)'
  };
 }
 function comparatorHtml() {
  if (!V.options || V.options.length < 2) return '';
  if (!Array.isArray(V.cmp) || V.cmp.length < 2) V.cmp = V.options.map((o, i) => i).slice(0, 3);
  const chosen = V.cmp.filter(i => V.options[i]).slice(0, 3);
  const fi = fuelInfo(), rk = ranking();
  const rows = chosen.map(i => {
   const o = V.options[i], k = KIND[o.kind] || KIND.rapide;
   const fuel = o.km * fi.perKm, toll = rk ? rk.costs[i].toll : (o.tollKm || 0) * baseFigures().tollRate;
   return { i, o, k, fuel, toll, total: fuel + toll };
  });
  const best = rows.reduce((a, b) => b.total < a.total ? b : a);
  const worst = rows.reduce((a, b) => b.total > a.total ? b : a);
  const saving = worst.total - best.total;
  const lab = o => o.kind === 'compromis' ? 'Compromis' : (KIND[o.kind] || KIND.rapide).lab;
  const colorName = o => o.kind === 'rapide' ? 'la bleue' : o.kind === 'compromis' ? 'l’orange' : o.kind === 'sans' ? 'la verte' : lab(o);
  const cell = (r, val, cls) => `<div class="vy830-cmpcell ${cls || ''}${r.i === best.i ? ' best' : ''}">${val}</div>`;
  const cmpBtn = `<button type="button" class="vy830-cmpbtn" data-act="voy830:cmptoggle" aria-expanded="${V.cmpOpen}" aria-label="${V.cmpOpen ? 'Fermer le comparateur de routes' : 'Comparer deux ou trois routes côte à côte : kilomètres, essence, péage, total'}">⚖️ Comparer les routes<small>2 ou 3 routes côte à côte ${V.cmpOpen ? '⌃' : '⌄'}</small></button>`;
  if (!V.cmpOpen) return cmpBtn;
  return cmpBtn + `<section class="vy830-sec vy830-cmpsec" id="vy830cmp"><div class="vy830-sechead"><h3>⚖️ Comparer côte à côte</h3><small>2 ou 3 routes</small></div>
  <div class="vy830-row vy830-cmpchips" role="group" aria-label="Choisir les routes à comparer, deux ou trois">
   ${V.options.map((o, i) => { const k = KIND[o.kind] || KIND.rapide, on = chosen.includes(i);
     return `<button type="button" class="vy830-chip vy830-cmpchip${on ? ' on' : ''}" style="--vy-route:${k.col}" data-act="voy830:cmp:${i}" aria-pressed="${on}" aria-label="${on ? 'Retirer' : 'Ajouter'} la route ${e(lab(o))} ${on ? 'du' : 'au'} comparateur"><span class="vy830-optdot" style="background:${k.col}"></span>${e(lab(o))}</button>`; }).join('')}
  </div>
  <div class="vy830-cmp" style="grid-template-columns:minmax(86px,.8fr) repeat(${rows.length},minmax(0,1fr))" role="table" aria-label="Comparaison des routes : kilomètres, essence, péage, total">
   <div class="vy830-cmpcell head"></div>
   ${rows.map(r => cell(r, `<span class="vy830-cmpsw" style="background:${r.k.col}"></span><b>${e(lab(r.o))}</b>${r.i === best.i ? '<span class="vy830-cmpwin">🏆 La plus rentable</span>' : ''}`, 'head')).join('')}
   <div class="vy830-cmpcell rowlab">Kilomètres</div>${rows.map(r => cell(r, `<b>${Math.round(r.o.km)} km</b>`)).join('')}
   <div class="vy830-cmpcell rowlab">⏱️ Durée</div>${rows.map(r => cell(r, dur(r.o.min))).join('')}
   <div class="vy830-cmpcell rowlab">⛽ Essence</div>${rows.map(r => cell(r, fi.hasPrice ? `≈ ${eur(r.fuel)}` : '<small>prix non rentré</small>')).join('')}
   <div class="vy830-cmpcell rowlab">🛣️ Péage</div>${rows.map(r => cell(r, `≈ ${eur(r.toll)}`)).join('')}
   <div class="vy830-cmpcell rowlab total">${fi.hasPrice ? 'Total' : 'Total (péage seul)'}</div>${rows.map(r => cell(r, `<b>≈ ${eur(r.total)}</b>`, 'total')).join('')}
  </div>
  <p class="vy830-cmpverdict">🏆 <b>La plus rentable : ${e(colorName(best.o))}</b> (${e(lab(best.o))}) · ≈ ${eur(best.total)}${saving > 0.005 ? ' · <b>économie ≈ ' + eur(saving) + '</b> vs la plus chère comparée (' + e(colorName(worst.o)) + ')' : ''}</p>
  <p class="vy830-mut">${e(fi.label)}${fi.hasPrice ? ' · prix au km ≈ ' + fi.perKm.toLocaleString('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' €/km.' : ''} Péages estimés.</p>
  </section>`;
 }
 function compareHtml() {
  const rk = ranking();
  if (!rk || V.options.length < 2) return V.optMsg ? `<p class="vy830-mut">${e(V.optMsg)}</p>` : '';
  const dep = departAt(), fast = V.options[rk.rapide], fastCost = rk.costs[rk.rapide];
  const cards = V.options.map((o, i) => {
   const k = KIND[o.kind] || KIND.rapide, c = rk.costs[i];
   const pauseMin = Math.min(8, Math.floor(o.min / pauseEvery())) * 15;
   const arr = new Date(dep.getTime() + (o.min + pauseMin) * 60000);
   const badges = [
    i === rk.rentable ? '<span class="vy830-badge gold">🏆 Le plus rentable</span>' : '',
    i === rk.rapide ? '<span class="vy830-badge blue">⚡ Le plus rapide</span>' : '',
    i === rk.moinsCher && i !== rk.rentable ? '<span class="vy830-badge green">💶 Le moins cher</span>' : ''
   ].join('');
   const segs = (o.tollSegs || []).filter(x => x.km >= 1)
    .map(x => e(x.ref) + ' ' + Math.round(x.km) + ' km ≈ ' + eur(x.km * rk.base.tollRate)).join(' · ');
   const dMin = Math.round(o.min - fast.min), dMoney = c.money - fastCost.money;
   const delta = i === rk.rapide ? 'Le plus rapide des trois'
    : (dMin >= 0 ? '+' : '−') + dur(Math.abs(dMin)) + ' · ' + (dMoney <= 0 ? '−' : '+') + eur(Math.abs(dMoney)).replace(' €', ' €') + ' vs le plus rapide';
   const col = (lab, val, sub) => `<span class="vy830-optcol"><small>${lab}</small><b>${val}</b>${sub ? `<span>${sub}</span>` : ''}</span>`;
   return `<button type="button" class="vy830-opt${i === V.sel ? ' on' : ''}" style="--vy-route:${k.col};--vy-route-txt:${k.txt}" data-act="voy830:option:${i}"
     aria-pressed="${i === V.sel}" aria-label="Itinéraire ${e(k.lab)} : ${n1(o.km)} km, ${dur(o.min)}, arrivée vers ${hm(arr)}, péages estimés ${eur(c.money)}">
    <span class="vy830-opttop">
     <span class="vy830-opthead"><span class="vy830-optdot" style="background:${k.col}"></span>
      <span class="vy830-optname"><b>${k.ic} ${e(k.lab)}</b><small>${e(k.sub)}</small></span></span>
     <span class="vy830-optprice"><small>Péages estimés</small><b>≈ ${eur(c.money)}</b><span>péages seuls</span></span>
    </span>
    ${badges || i === V.sel ? `<span class="vy830-badges">${badges}${i === V.sel ? '<span class="vy830-badge sel">✓ Choisi · sur la carte</span>' : ''}</span>` : ''}
    <span class="vy830-big"><span class="vy830-bigkm"><small>Distance</small><b>${Math.round(o.km)} km</b><span>par la route</span></span><span class="vy830-bigtotal"><small>Péages à payer</small><b>≈ ${eur(c.money)}</b><span>péages seuls</span></span></span>
    <span class="vy830-optcols">
     ${col('Temps de route', dur(o.min), pauseMin ? 'pauses +' + pauseMin + ' min' : 'sans pause obligée')}
     ${col('Arrivée ≈', hm(arr), (isoDay(arr) !== isoDay(dep) ? dayFr(arr) + ' · ' : '') + 'pauses comprises')}
     ${col('Départ', hm(dep), dayFr(dep))}
    </span>
    <span class="vy830-optcols money">
     ${col('🛣️ Péages', '≈ ' + eur(c.toll), n1(o.tollKm || 0) + ' km à péage')}
     ${col('Km gratuits', n1(Math.max(0, o.km - (o.tollKm || 0))) + ' km', 'sans péage')}
     ${col('Autoroute', n1(o.hwyKm || 0) + ' km', 'au total')}
    </span>
    <span class="vy830-optsmall">🛣️ ${e(blocksTxt(o))}${segs ? '<br>' + segs : ''}</span>
    ${o.kind === 'compromis' ? mixteNote(rk) : ''}
    <span class="vy830-optfoot"><span>${e(delta)}</span><b>Voir en grand sur la carte ›</b></span>
   </button>`;
  }).join('');
  const win = V.options[rk.rentable], winCost = rk.costs[rk.rentable];
  return `<section class="vy830-sec"><div class="vy830-sechead" id="vy830compare"><h3>⚖️ Comparer les itinéraires</h3><small>${V.options.length} itinéraires</small></div>
  <div class="vy830-row vy830-timevalue"><span>⏱️ Ton heure de route :</span>${[0, 10, 20].map(v =>
    `<button type="button" class="vy830-chip${V.timeValue === v ? ' on' : ''}" data-act="voy830:timevalue:${v}" aria-pressed="${V.timeValue === v}">${v === 0 ? '0 € (que l’argent)' : v + ' €/h'}</button>`).join('')}</div>
  <div class="vy830-opts">${cards}</div>
  <p class="vy830-verdict">🏆 <b>Le plus rentable : ${e((KIND[win.kind] || KIND.rapide).lab)}</b> · ≈ ${eur(winCost.toll)} · ${dur(win.min)}</p>
  ${V.optMsg ? `<p class="vy830-mut">${e(V.optMsg)}</p>` : ''}</section>`;
 }
 function tollHtml(f) {
  if (!(V.r.tollKm > 1)) return `<section class="vy830-sec vy830-tollsec"><div class="vy830-sechead"><h3>🛣️ Prix des péages</h3><small>sur ta route</small></div>
   '<p class="vy830-mut">Aucun péage estimé.</p></section>'`;
  const segs = (V.r.tollSegs || []).filter(x => x.km >= 1);
  const shown = segs.reduce((a, x) => a + x.km, 0), rest = V.r.tollKm - shown;
  const row = (lab, km) => `<div class="vy830-tollrow"><b>🛣️ ${e(lab)}</b><span>${n1(km)} km à péage</span><b>≈ ${eur(km * f.tollRate)}</b></div>`;
  return `<section class="vy830-sec vy830-tollsec"><div class="vy830-sechead"><h3>🛣️ Prix des péages</h3><small>estimation par autoroute</small></div>
  <div class="vy830-tolls">
   ${segs.map(x => row(x.ref, x.km)).join('')}
   ${rest >= 1 ? row('Autres péages', rest) : ''}
   <div class="vy830-tollrow total"><b>Total estimé</b><span>${n1(V.r.tollKm)} km à péage</span><b>≈ ${eur(f.toll)}</b></div>
  </div>
  <p class="vy830-mut">${e(blocksTxt(V.r))} · estimation ≈ ${String(f.tollRate).replace('.', ',')} €/km à péage, pas le tarif exact par barrière.</p></section>`;
 }
 function resultHtml() {
  if (!V.r) return `<div class="vy830-help"><b>🛣️ Prix de péage</b><p>Touche <b>🔎 Rechercher</b> ci-dessus, écris ta destination : km, temps et péages s’affichent ici.</p></div>`;
  const f = figures();
  const kpi = (a, b, s) => `<div class="vy830-kpi"><small>${a}</small><b>${b}</b>${s ? `<span>${s}</span>` : ''}</div>`;
  const tollTxt = V.r.tollKm > 1 ? '≈ ' + Math.round(f.toll) + ' €' : '0 €';
  const tollSub = V.r.tollKm > 1 ? n1(V.r.tollKm) + ' km à péage × ' + String(f.tollRate).replace('.', ',') + ' €/km'
    : 'Aucun péage sur cet itinéraire';
  return `<div class="vy830-route"><span class="vy830-routeic" aria-hidden="true">🏁</span><span class="vy830-routetxt"><small>Ton trajet</small><b>→ ${e(V.dest.name)}</b>${chosenSteps().length ? `<span>par ${chosenSteps().map(s => e(s.name.split(',')[0])).join(' · ')}</span>` : ''}</span></div>
  ${comparatorHtml()}
  ${compareHtml()}
  <section class="vy830-sec"><div class="vy830-sechead"><h3>🧭 Itinéraire choisi</h3><span class="vy830-optdot" style="background:${(KIND[V.r.kind] || KIND.rapide).col}"></span><b class="vy830-sectag" style="color:${(KIND[V.r.kind] || KIND.rapide).txt}">${e((KIND[V.r.kind] || KIND.rapide).lab)}</b></div>
  <div class="vy830-kpis">
   ${kpi('Distance', n1(V.r.km) + ' km', 'Par la route')}
   ${kpi('Temps de route', dur(V.r.min), f.pauseMin ? 'Avec pauses : ' + dur(V.r.min + f.pauseMin) : 'Sans pause obligatoire')}
   ${kpi('Départ → arrivée', hm(f.dep) + ' → ' + hm(f.arr), dayFr(f.dep) + (isoDay(f.arr) !== isoDay(f.dep) ? ' → ' + dayFr(f.arr) : '') + ' · pauses comprises')}
   ${kpi('Péages (estimation)', tollTxt, tollSub)}
   ${kpi('Km à péage', n1(V.r.tollKm || 0) + ' km', n1(Math.max(0, V.r.km - (V.r.tollKm || 0))) + ' km gratuits')}
   ${kpi('Péages à payer', '≈ ' + eur(f.money), 'Péages seuls')}
  </div></section>
  ${detailHtml(f)}
  ${tollHtml(f)}
  ${roadHtml(f)}
  <section class="vy830-sec"><div class="vy830-sechead"><h3>☕ Pauses</h3><small>toutes les ${dur(pauseEvery())} · 15 min</small></div>
  ${V.stops && V.stops.length ? V.stops.map((s, i) => {
    const at = new Date(f.dep.getTime() + (s.at + i * 15) * 60000);
    return `<div class="vy830-pause"><span>☕</span><span class="vy830-pausetxt"><b>Pause ${i + 1} · vers ${hm(at)}</b>
     <small>Après ${dur(s.at)} de route · ${s.aire ? '' : 'aire de repos/service à repérer sur place'}${s.wc ? ' · 🚻 ' + s.wc + ' toilettes' : ''}${s.aire ? ' · 🅿️ ' + e(s.aire.name) + ' (' + n1(s.aire.d) + ' km)' : ''}</small></span>
     <button type="button" class="vy830-chip" data-act="voy830:pause:${i}">Y aller</button></div>`;
  }).join('') : `<p class="vy830-mut">Pas de pause obligatoire.</p>`}</section>
  <section class="vy830-sec vy830-actions"><div class="vy830-sechead"><h3>🚗 Prêt à partir ?</h3></div>
  <button type="button" class="vy830-guide" data-act="voy830:guide">🧭 Guide-moi là-bas</button>
  <button type="button" class="vy830-save" data-act="voy830:save">💾 Garder dans Mes voyages</button>
  ${V.savedMsg ? `<p class="vy830-ok">${e(V.savedMsg)}</p>` : ''}</section>`;
 }
 function statusHtml() {
  if (V.busy) return `<div class="vy830-status busy" role="status">⏳ <b>Calcul en cours…</b><span>${e(V.busy)}</span></div>`;
  if (V.msg) return `<div class="vy830-status err" role="alert">⚠️ <b>Ça n’a pas marché.</b><span>${e(V.msg)}</span><button type="button" class="vy830-retry" data-act="voy830:retry">🔁 Réessayer</button></div>`;
  return '';
 }
 // Recherche DÉPLIANTE (visuel 1 gardé, sélecteur de visuels retiré) :
 // bouton « 🔎 Rechercher ⌄ » en haut à gauche, après Retour + titre,
 // même taille/place que les boutons Filtres des autres pages ; il ouvre
 // à gauche le tiroir de recherche (destination, étapes, départ, bouton
 // Rechercher et tests). Fermé, il laisse toute la place à la carte et
 // aux résultats.
 function searchToggleHtml() {
  const dep = departAt();
  const sub = V.busy ? 'Recherche en cours…'
   : V.dest ? '→ ' + V.dest.name.split(',')[0] + ' · départ ' + dayFr(dep) + ' ' + hm(dep) + (chosenSteps().length ? ' · ' + chosenSteps().length + ' étape' + (chosenSteps().length > 1 ? 's' : '') : '') + ' — touche pour ' + (V.searchOpen ? 'replier' : 'modifier')
   : V.q ? '« ' + V.q + ' » — touche pour ' + (V.searchOpen ? 'replier' : 'continuer')
   : 'Destination, étapes, date et heure de départ, tests';
  return `<button type="button" class="vy830-searchtoggle${V.searchOpen ? ' open' : ''}" data-act="voy830:searchtoggle"
   aria-expanded="${V.searchOpen}" aria-controls="vy830searchpanel"
   aria-label="${V.searchOpen ? 'Replier la recherche' : 'Déplier la recherche : destination, étapes, départ et tests Paris et Marseille'}"
   title="${e(sub)}">🔎 Rechercher <span class="vy830-searchchev" aria-hidden="true">⌄</span></button>`;
 }
 function searchPanelHtml() {
  if (!V.searchOpen) return '';
  const dep = departAt();
  const sub = V.busy ? 'Recherche en cours…'
   : V.dest ? '→ ' + V.dest.name.split(',')[0] + ' · départ ' + dayFr(dep) + ' ' + hm(dep) + (chosenSteps().length ? ' · ' + chosenSteps().length + ' étape' + (chosenSteps().length > 1 ? 's' : '') : '')
   : V.q ? '« ' + V.q + ' »'
   : 'Destination, étapes, date et heure de départ, tests';
  return `<div class="vy830-searchpanel vy830-drawer" id="vy830searchpanel" role="dialog" aria-label="Recherche Prix de péage">
   <div class="vy830-drawer-h"><b>🔎 Rechercher</b><button type="button" class="vy830-x" data-act="voy830:searchtoggle" aria-label="Fermer la recherche">✕</button></div>
   <p class="vy830-drawer-sub">${e(sub)}</p>
   ${destHtml()}${stepsHtml()}${whenHtml()}
   <button type="button" class="vy830-prepare" data-act="voy830:prepare" ${V.busy ? 'aria-disabled="true"' : ''}>${V.busy ? '⏳ Recherche en cours…' : '🔎 Rechercher'}</button>
  </div>`;
 }
 function mesLinkHtml() {
  const n = saved().length;
  return `<button type="button" class="vy830-meslink" data-act="voy830:view:mes" aria-label="Ouvrir mes voyages gardés et le carnet de voyage"><span>💾 Mes voyages gardés et carnet</span><small>${n ? n + ' voyage' + (n > 1 ? 's' : '') + ' gardé' + (n > 1 ? 's' : '') : 'tes préparations rangées ici'}</small><b aria-hidden="true">›</b></button>`;
 }
 // Panneau compte Fulli DANS l'appli : badge, passages, factures,
 // montant exact. Aucune récupération automatique possible ici (pas
 // d'accès au compte, et on ne demande JAMAIS le mot de passe) : on le
 // dit honnêtement, bouton vers la connexion officielle, et saisie
 // manuelle des infos du badge / des factures, gardée dans l'appli.
 const fulliManual = () => safe(() => store.get('fulliManual830', {}), {}) || {};
 function compteSide() {
  const m = fulliManual();
  const passages = String(m.passages || '').split('\n').map(x => x.trim()).filter(Boolean);
  const cell = (a, v, sub) => `<div class="vy830-fuelcell"><small>${a}</small><b>${v}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
  const inp = (id, lab, val, ph, type) => `<label class="vy830-fullifield"><span>${lab}</span>
   <input id="${id}" type="${type || 'text'}" autocomplete="off" maxlength="80" value="${e(val || '')}" placeholder="${e(ph)}"></label>`;
  return `<div class="vy830-scroll">${statusHtml()}
  <div class="vy830-route"><span class="vy830-routeic" aria-hidden="true">🎫</span><span class="vy830-routetxt"><small>Mon compte télépéage</small><b>Fulli</b><span>Badge, passages, factures, montant exact</span></span></div>
  <section class="vy830-sec"><div class="vy830-sechead"><h3>🎫 Ton compte Fulli</h3></div>
   <div class="vy830-fuelgrid">
    ${cell('Badge', m.badge ? e(m.badge) : 'non renseigné', m.offre ? e(m.offre) : 'saisie manuelle ci-dessous')}
    ${cell('Dernière facture', m.factureMontant ? e(m.factureMontant) + ' €' : 'non renseignée', m.factureDate ? 'du ' + e(m.factureDate) : 'montant exact, saisi par toi')}
    ${cell('Passages notés', passages.length ? passages.length + ' passage' + (passages.length > 1 ? 's' : '') : 'aucun noté', 'tes derniers passages, saisis par toi')}
    ${cell('Montant exact', m.factureMontant ? e(m.factureMontant) + ' €' : 'dans ton compte Fulli', 'après le trajet, sur fulli.com')}
   </div>
   ${passages.length ? `<div class="vy830-subhead">🧾 Passages notés</div><div class="vy830-tolls">${passages.map(x =>
     `<div class="vy830-tollrow"><b>🛣️</b><span>${e(x)}</span></div>`).join('')}</div>` : ''}
  </section>
  <section class="vy830-sec"><div class="vy830-sechead"><h3>🔐 Voir toutes les informations</h3></div>
   <p class="vy830-mut">Connexion sur <b>fulli.com</b> (badge, passages, factures). Aucun mot de passe ici.</p>
   ${fulliHtml()}
  </section>
  <section class="vy830-sec"><div class="vy830-sechead"><h3>✍️ Noter mes infos à la main</h3><small>facultatif</small></div>
   <p class="vy830-mut">Facultatif. Jamais ton mot de passe.</p>
   ${inp('vy830fbadge', 'N° ou nom du badge', m.badge, 'Ex. badge …1234')}
   ${inp('vy830foffre', 'Offre / formule', m.offre, 'Ex. Nomade, Liber-t…')}
   ${inp('vy830ffacture', 'Dernière facture — montant exact (€)', m.factureMontant, 'Ex. 45,80')}
   ${inp('vy830ffacturedate', 'Dernière facture — date', m.factureDate, 'Ex. 02/12/2026')}
   <label class="vy830-fullifield"><span>Derniers passages (un par ligne : date — trajet — montant)</span>
    <textarea id="vy830fpassages" rows="4" maxlength="600" placeholder="Ex. 28/11 — Strasbourg → Paris — 45,80 €">${e(m.passages || '')}</textarea></label>
   <div class="vy830-row">
    <button type="button" class="vy830-chip on" data-act="voy830:fullisave">💾 Garder ces infos</button>
    <button type="button" class="vy830-chip" data-act="voy830:fulli">🎫 Connexion officielle Fulli ↗</button>
   </div>
   ${V.fulliMsg ? `<p class="vy830-ok">${e(V.fulliMsg)}</p>` : ''}
  </section>
  <button type="button" class="vy830-prepare" data-act="voy830:view:depart">🛣️ Aller à Prix de péage</button>
  </div>`;
 }
 function departSide() {
  return `<div class="vy830-scroll">
   ${statusHtml()}${mesLinkHtml()}
   ${resultHtml()}
   <p class="vy830-src">Péages : estimation. Totaux = péages seuls.</p>
  </div>`;
 }

 // ---------- Panneau de droite : Mes voyages ----------
 function mesSide() {
  const list = saved();
  const now = safe(() => store.get('voyNow805', null), null);
  const carnet = safe(() => Voyage805.voyages(), []) || [];
  const openId = safe(() => Voyage805.S.open, null);
  if (openId) {
   const detail = safe(() => Voyage805.voyageDetail(lastP, openId), '');
   return `<div class="vy830-scroll"><button type="button" class="vy830-chip" data-act="voy830:carnetback">‹ Mes voyages</button>
    <div class="vy830-carnet">${detail}</div></div>`;
  }
  const savedHtml = list.length ? list.map((s, i) => `<div class="vy830-saved">
    <button type="button" class="vy830-savedmain" data-act="voy830:load:${i}">
     <b>🧳 ${e(s.dest.name.split(',')[0])}</b>
     <small>${e(dayFr(new Date(s.date + 'T12:00:00')))} · départ ${e(s.time)}${s.steps && s.steps.length ? ' · par ' + s.steps.map(x => e(x.name.split(',')[0])).join(', ') : ''}${s.km ? ' · ' + n1(s.km) + ' km · ' + dur(s.min) : ''}</small>
    </button>
    <button type="button" class="vy830-chip" data-act="voy830:del:${i}" aria-label="Retirer ce voyage gardé">✕</button>
   </div>`).join('')
   : '<p class="vy830-mut">Aucun voyage gardé.</p>';
  const carnetHtml = carnet.length ? carnet.slice(0, 20).map(v => {
    const s = safe(() => Voyage805.summary(v), null); if (!s) return '';
    return `<button type="button" class="vy830-savedmain vy830-carnetrow" data-act="voy805:open:${e(v.id)}">
     <b>${e(s.name)}${v.now ? ' <small class="vy830-ok">· en cours</small>' : ''}</b>
     <small>${e(new Date(v.t0).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))}${s.days > 1 ? ' → ' + e(new Date(v.t1).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })) + ' · ' + s.days + ' jours' : ''} · ${n1(s.km)} km · ${s.towns.length} ville${s.towns.length > 1 ? 's' : ''}</small>
    </button>`;
  }).join('')
   : '<p class="vy830-mut">Carnet vide pour l’instant.</p>';
  const tollSaved = list.filter(s => s.tollKm > 1);
  const tollMesHtml = tollSaved.length
   ? tollSaved.map(s => `<div class="vy830-tollrow"><b>🧳 ${e(s.dest.name.split(',')[0])}</b><span>${n1(s.tollKm)} km à péage</span><b>≈ ${eur(s.toll || 0)}</b></div>`).join('')
   : '<p class="vy830-mut">Aucun péage gardé.</p>';
  return `<div class="vy830-scroll">
   
   <div class="vy830-meshead"><button type="button" class="vy830-chip" data-act="voy830:view:depart">‹ Prix de péage</button><b>💾 Mes voyages</b></div>
   <section class="vy830-sec vy830-tollsec"><div class="vy830-sechead"><h3>🛣️ Prix des péages</h3><small>estimation, par voyage gardé</small></div>${tollSaved.length ? `<div class="vy830-tolls">${tollMesHtml}</div>` : tollMesHtml}</section>
   <section class="vy830-sec"><div class="vy830-sechead"><h3>💾 Voyages gardés</h3><small>tes préparations</small></div>${savedHtml}</section>
   <section class="vy830-sec"><div class="vy830-sechead"><h3>📒 Carnet de voyage</h3><small>automatique</small></div>
   <div class="vy830-row">${now
     ? '<button type="button" class="vy830-chip on" data-act="voy805:stop">🏁 Fin du voyage</button>'
     : '<button type="button" class="vy830-chip" data-act="voy805:start">🧳 Je pars en voyage</button>'}</div>
   ${carnetHtml}</section>
  </div>`;
 }

 // ---------- Mode carte en grand (choix de Roudousa, 2026-12-15) ----------
 // Rechercher → résultats à DROITE. Toucher un résultat → carte en
 // GRAND, panneau de droite fermé, et en bas les trois routes en très
 // grand (couleur du tracé, km, temps, prix). Gros bouton Retour bien
 // visible pour revenir aux résultats et choisir une autre route ou
 // une autre destination (🔎 Rechercher reste en haut).
 function bigRoutesHtml() {
  // Seulement la route CHOISIE en très grand, dans sa couleur :
  // kilomètres et prix de péage, sans le temps (choix de Roudousa).
  // Pour changer : toucher une autre couleur de tracé sur la carte
  // (même après zoom), ou Retour pour revenir aux résultats.
  const o = V.options[V.sel] || V.r; if (!o) return '';
  const k = KIND[o.kind] || KIND.rapide;
  const rk = safe(() => ranking(), null);
  const c = rk ? rk.costs[V.sel] : safe(() => routeCost(o), null);
  const lab = o.kind === 'compromis' ? 'Compromis' : k.lab;
  const cheapest = rk && V.sel === rk.moinsCher;
  return `<div class="vy830-bigbar" role="group" aria-label="Route choisie en grand : ${e(lab)}, ${Math.round(o.km)} kilomètres, péages estimés ${c ? eur(c.money) : ''}. Touche une autre couleur sur la carte pour changer de route, Retour pour revenir aux résultats">
   <button type="button" class="vy830-bigback" data-act="voy830:bigback" aria-label="Retour aux résultats pour choisir une autre route ou une autre destination">‹ Retour<small>résultats</small></button>
   <button type="button" class="vy830-bigcmp" data-act="voy830:cmpopen" aria-label="Comparer deux ou trois routes côte à côte : kilomètres, essence, péage, total">⚖️ Comparer<small>2 ou 3 routes</small></button>
   <div class="vy830-bigroute on" style="--vy-route:${k.col};--vy-route-txt:${k.txt}">
    <span class="vy830-bigsw" aria-hidden="true"></span>
    <span class="vy830-biglab">${k.ic} ${e(lab)}${cheapest ? ' <em>le moins cher</em>' : ''}<small class="vy830-bighint">Touche une autre couleur sur la carte pour changer</small></span>
    <span class="vy830-bignums"><b>${Math.round(o.km)} km</b><span>${dur(o.min)}</span>${c ? '<b class="vy830-bigprice">≈ ' + eur(c.money) + '</b><span class="vy830-bigsub">péages estimés</span>' : ''}</span>
   </div>
  </div>`;
 }

 // ---------- Page : une seule ligne en haut, carte géante, panneau ----------
 let lastP = null;
 function page(p, view) {
  lastP = p;
  setTimeout(mountMap, 0);
  V.view = view;
  const chip = (v, t) => `<button type="button" class="vy830-tab${view === v ? ' on' : ''}" data-act="voy830:view:${v}" aria-pressed="${view === v}">${t}</button>`;
  return `<div class="vy830" style="--vy-txt:${p.txt};--vy-mut:${p.mut};--vy-card:${p.card};--vy-card2:${p.card2};--vy-acc:${p.acc}">
   <div class="vy830-head">
    <button type="button" class="vy830-back retour830btn" data-act="retour830" aria-label="Retour vers Route">‹ Retour</button>
    <b class="vy830-title">🧳 <span>Voyages</span></b>
    ${searchToggleHtml()}
    <div class="vy830-tabs" role="group" aria-label="Deux catégories Voyages : Prix de péage, Mon compte télépéage Fulli">${chip('depart', '🛣️ Prix de péage')}${chip('compte', '🎫 Mon compte télépéage Fulli')}</div>
   </div>
   <div class="vy830-grid${V.bigMap && view === 'depart' && V.options && V.options.length ? ' big' : ''}">
    <div class="vy830-mapwrap${V.night ? ' night' : ''}${V.style === 'sat' ? ' sat' : ''}"><div id="vy830map" class="vy830-map"></div>${V.busy ? '<div class="vy830-busyoverlay" role="status">⏳ Calcul des itinéraires…</div>' : ''}
     ${V.bigMap && view === 'depart' && V.options && V.options.length ? bigRoutesHtml() : ''}
     ${!V.bigMap && V.options && V.options.length > 1 ? `<div class="vy830-legend">${V.options.map((o, i) => {
       const c = safe(() => routeCost(o), null);
       const kc = (KIND[o.kind] || KIND.rapide).col;
       // Échantillon comme sur la carte : plein pour le choisi, tirets pour les autres.
       const sw = i === V.sel ? `background:${kc}` : `background:repeating-linear-gradient(90deg,${kc} 0 7px,transparent 7px 11px)`;
       return `<button type="button" class="${i === V.sel ? 'on' : ''}" data-act="voy830:option:${i}" aria-pressed="${i === V.sel}" aria-label="Choisir l’itinéraire ${e((KIND[o.kind] || KIND.rapide).lab)} : ${Math.round(o.km)} km, ${dur(o.min)}, péages estimés ${c ? eur(c.money) : ''}"><span class="vy830-legsw" style="${sw}"></span><span class="vy830-leglab">${e(o.kind === 'compromis' ? 'Compromis' : (KIND[o.kind] || KIND.rapide).lab)}</span><b class="vy830-legkm">${Math.round(o.km)} km</b><span class="vy830-legtime">${dur(o.min)}</span>${c ? '<b class="vy830-legprice">≈ ' + eur(c.money) + '</b>' : ''}</button>`;
      }).join('')}</div>` : ''}
     <div class="vy830-mapctl${V.mapCtl ? ' open' : ''}" role="group" aria-label="Contrôles de la carte">
      <button type="button" class="vy830-ctl vy830-ctl-toggle" data-act="voy830:map:ctl" aria-expanded="${V.mapCtl}" aria-label="${V.mapCtl ? 'Fermer les boutons de la carte' : 'Ouvrir les boutons de la carte : boussole, recentrer, satellite, nuit'}" title="${V.mapCtl ? 'Fermer' : 'Boutons de la carte'}">${V.mapCtl ? '✕' : '🗺️'}</button>
      <div class="vy830-ctl-list">
       <button type="button" class="vy830-ctl" data-act="voy830:map:north" aria-label="Boussole : nord en haut" title="Nord en haut"><span class="vy830-ctl-lab">Nord</span><span>🧭</span><small>N</small></button>
       <button type="button" class="vy830-ctl" data-act="voy830:map:me" aria-label="Recentrer sur ma position" title="Recentrer sur ma position"><span class="vy830-ctl-lab">Recentrer</span><span>🎯</span></button>
       <button type="button" class="vy830-ctl${V.style === 'sat' ? ' on' : ''}" data-act="voy830:map:sat" aria-pressed="${V.style === 'sat'}" aria-label="${V.style === 'sat' ? 'Revenir au plan' : 'Vue satellite'}" title="${V.style === 'sat' ? 'Plan' : 'Satellite'}"><span class="vy830-ctl-lab">${V.style === 'sat' ? 'Plan' : 'Satellite'}</span><span class="vy830-ctl-ic">${V.style === 'sat' ? '🗺️' : '🛰️'}</span></button>
       <button type="button" class="vy830-ctl${V.night ? ' on' : ''}" data-act="voy830:map:night" aria-pressed="${V.night}" aria-label="Mode nuit de la carte" title="Mode nuit"><span class="vy830-ctl-lab">Nuit</span><span>🌙</span></button>
      </div>
     </div>
    </div>
    ${V.bigMap && view === 'depart' && V.options && V.options.length ? '' : `<div class="vy830-side">${view === 'mes' ? mesSide() : view === 'compte' ? compteSide() : departSide()}</div>`}
   </div>
   ${view === 'depart' ? searchPanelHtml() : ''}
  </div>`;
 }

 // ---------- Carte Leaflet fluide et tactile, sans +/− ----------
 let map = null, layer = null, baseLayer = null, drawnKey = '', mapView = null, mapRO = null;
 function applyBase() {
  if (!map || !window.L) return;
  const Leaf = window.L;
  if (baseLayer) { safe(() => map.removeLayer(baseLayer)); baseLayer = null; }
  if (V.style === 'sat') baseLayer = Leaf.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
   { maxZoom: 18, attribution: '© Esri, Maxar, Earthstar Geographics' }).addTo(map);
  else if (window.Maps738 && Maps738.tiles) baseLayer = Maps738.tiles(map, { traffic: false });
  else baseLayer = Leaf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
  if (layer) safe(() => layer.bringToFront && layer.bringToFront());
 }
 const pin = (txt, cls) => window.L.divIcon({ className: 'vy830-pinwrap', html: `<span class="vy830-pin ${cls || ''}">${txt}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] });
 function draw() {
  if (!map || !window.L || !layer) return;
  const Leaf = window.L, me = here();
  const key = JSON.stringify([V.r && V.r.at, V.sel, (V.options || []).map(o => o.kind + Math.round(o.km)), V.dest, chosenSteps(), (V.stops || []).length, me && [me.lat.toFixed(3), me.lon.toFixed(3)]]);
  if (key === drawnKey) return;
  drawnKey = key;
  layer.clearLayers();
  const bounds = [];
  if (me) {
   Leaf.circle([me.lat, me.lon], { radius: Math.max(15, Math.min(150, me.acc || 25)), color: '#1a73e8', weight: 1, fillColor: '#1a73e8', fillOpacity: .14, interactive: false }).addTo(layer);
   Leaf.circleMarker([me.lat, me.lon], { radius: 8, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 }).addTo(layer).bindTooltip('Tu es ici');
   bounds.push([me.lat, me.lon]);
  }
  const routes = (V.options && V.options.length) ? V.options : (V.r ? [V.r] : []);
  const thin = pts => { const step = Math.max(1, Math.floor(pts.length / 900));
   return pts.filter((c, i) => i % step === 0 || i === pts.length - 1).map(c => [c[1], c[0]]); };
  // Les 3 tracés en couleurs sur la carte : les autres combinaisons en
  // tirets dessous, la choisie pleine et plus épaisse dessus. Chaque
  // tracé est touchable : le choisir ouvre son détail à droite.
  // Tirets ALTERNÉS là où deux tracés se croisent ou partagent la même
  // route (le vert et l'orange de Strasbourg → Paris ne se voyaient
  // pas : mêmes tirets, celui du dessus cachait l'autre en entier).
  // Les deux tracés non choisis ont des motifs de PÉRIODES DIFFÉRENTES
  // (18 plein / 8 vide, puis 14 plein / 16 vide décalé de 15) : un
  // simple décalage de phase ne suffit pas, car les longueurs
  // parcourues avant le tronçon commun diffèrent et peuvent réaligner
  // les tirets (vérifié en capture : l'orange ne ressortait qu'en
  // petits bouts sous le vert). Avec deux périodes, l'alignement
  // glisse en continu : sur une route partagée, les deux couleurs
  // reviennent forcément en alternance (couleur 1 / couleur 2 /
  // couleur 1…), et on sait par où chacun passe.
  // Le contour (liseré sombre + blanc) suit les MÊMES tirets décalés :
  // un contour plein effacerait l'autre tracé sous lui.
  const DASHES = [{ dash: '18 8', off: '0' }, { dash: '14 16', off: '15' }];
  let dashRank = 0;
  routes.forEach((o, i) => {
   if (i === V.sel || !o.pts || o.pts.length < 2) return;
   const pat = DASHES[Math.min(dashRank++, DASHES.length - 1)];
   const ll = thin(o.pts), col = (KIND[o.kind] || KIND.rapide).col;
   Leaf.polyline(ll, { color: '#111827', weight: 9.6, opacity: .42, dashArray: pat.dash, dashOffset: pat.off, lineJoin: 'round', lineCap: 'round', interactive: false }).addTo(layer);
   Leaf.polyline(ll, { color: '#ffffff', weight: 8.2, opacity: .95, dashArray: pat.dash, dashOffset: pat.off, lineJoin: 'round', lineCap: 'round', interactive: false }).addTo(layer);
   Leaf.polyline(ll, { color: col, weight: 5.2, opacity: 1, dashArray: pat.dash, dashOffset: pat.off, lineJoin: 'round', lineCap: 'round' })
    .addTo(layer)
    .bindTooltip((KIND[o.kind] || KIND.rapide).lab + ' : ' + n1(o.km) + ' km — touche pour ouvrir cette route en grand')
    .on('click', () => { V.bigMap = true; drawnKey = ''; selectOption(i); });
  });
  if (V.r && V.r.pts && V.r.pts.length > 1) {
   const latlngs = V.r.pts.map(c => [c[1], c[0]]);
   Leaf.polyline(latlngs, { color: '#111827', weight: 11, opacity: .45, lineJoin: 'round', lineCap: 'round', interactive: false }).addTo(layer);
   Leaf.polyline(latlngs, { color: '#ffffff', weight: 9.8, opacity: .95, lineJoin: 'round', lineCap: 'round', interactive: false }).addTo(layer);
   Leaf.polyline(latlngs, { color: (KIND[V.r.kind] || KIND.rapide).col, weight: 7, opacity: 1, lineJoin: 'round', lineCap: 'round' })
    .addTo(layer)
    .bindTooltip((KIND[V.r.kind] || KIND.rapide).lab + ' : ' + n1(V.r.km) + ' km — route choisie')
    .on('click', () => { if (!V.bigMap) { V.bigMap = true; drawnKey = ''; redraw(); } });
   routes.forEach(o => { if (o.pts) thin(o.pts).forEach((ll, i) => { if (i % 12 === 0) bounds.push(ll); }); });
   bounds.push(latlngs[latlngs.length - 1]);
  }
  chosenSteps().forEach((s, i) => { Leaf.marker([s.lat, s.lon], { icon: pin(String(i + 1), 'step') }).addTo(layer).bindTooltip('Étape ' + (i + 1) + ' : ' + s.name); bounds.push([s.lat, s.lon]); });
  (V.stops || []).forEach((s, i) => Leaf.marker([s.lat, s.lon], { icon: pin('☕', 'pause') }).addTo(layer).bindTooltip('Pause ' + (i + 1) + ' après ' + dur(s.at)));
  if (V.dest) { Leaf.marker([V.dest.lat, V.dest.lon], { icon: pin('🏁', 'dest') }).addTo(layer).bindTooltip(V.dest.name); bounds.push([V.dest.lat, V.dest.lon]); }
  // Zones tactiles LARGES et invisibles par-dessus chaque tracé : au
  // doigt, même après zoom, toucher une couleur choisit cette route
  // et l'ouvre en grand directement. Les autres couleurs passent
  // au-dessus de la choisie là où les tracés se recouvrent.
  const hitOrder = routes.map((o, i) => i).sort((a, b) => (a === V.sel ? -1 : 0) - (b === V.sel ? -1 : 0));
  for (const i of hitOrder) {
   const o = routes[i]; if (!o.pts || o.pts.length < 2) continue;
   Leaf.polyline(thin(o.pts), { color: '#ffffff', weight: 28, opacity: .01, lineJoin: 'round', lineCap: 'round' })
    .addTo(layer)
    .bindTooltip((KIND[o.kind] || KIND.rapide).lab + ' : ' + n1(o.km) + ' km — touche pour ouvrir cette route en grand')
    .on('click', () => { V.bigMap = true; drawnKey = ''; selectOption(i); });
  }
  // Cadrage seulement quand la destination, les routes ou le mode
  // changent : toucher une autre couleur après un zoom garde le zoom.
  const fitKeyVoy = JSON.stringify([V.dest, routes.map(o => o.kind + Math.round(o.km)), V.bigMap]);
  if (bounds.length > 1 && fitKeyVoy !== draw._fit) { draw._fit = fitKeyVoy; map.fitBounds(bounds, { padding: [52, 52], animate: true }); }
  else if (me && !mapView) map.setView([me.lat, me.lon], 12);
 }
 function mountMap() {
  const el = document.getElementById('vy830map');
  if (!el) return;
  if (!window.L) {
   const load = window.Maps738 && Maps738.ensure ? Maps738.ensure() : (window.Perf725 ? Perf725.script('lib/leaflet.js') : Promise.reject());
   load.then(mountMap, () => { el.innerHTML = '<div class="vy830-maperr">Carte indisponible ici.</div>'; });
   return;
  }
  const Leaf = window.L;
  if (map && map.getContainer() !== el) { safe(() => map.stop()); safe(() => map.remove()); map = null; layer = null; baseLayer = null; drawnKey = ''; }
  const me = here(), c = me ? [me.lat, me.lon] : [48.5839, 7.7455];
  if (!map) {
   map = Leaf.map(el, {
    zoomControl: false, attributionControl: true,
    dragging: true, touchZoom: true, doubleClickZoom: true, scrollWheelZoom: true,
    zoomSnap: 0, zoomDelta: .5, wheelPxPerZoomLevel: 90,
    inertia: true, inertiaDeceleration: 2600, inertiaMaxSpeed: 1400, easeLinearity: .22,
    bounceAtZoomLimits: false, worldCopyJump: true, tapTolerance: 18,
    // Pas d'animation de zoom : changer de page pendant la transition
    // faisait planter Leaflet (_leaflet_pos) de façon intermittente.
    zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false
   }).setView(mapView ? mapView.center : c, mapView ? mapView.zoom : 12);
   applyBase();
   if (map.attributionControl) map.attributionControl.setPrefix('');
   layer = Leaf.layerGroup().addTo(map);
   map.on('moveend zoomend', () => { const cc = map.getCenter(); mapView = { center: [cc.lat, cc.lng], zoom: map.getZoom() }; });
   if (window.ResizeObserver) {
    if (mapRO) safe(() => mapRO.disconnect());
    let roT = 0;
    mapRO = new ResizeObserver(() => { clearTimeout(roT); roT = setTimeout(() => { if (map) map.invalidateSize({ animate: false }); }, 60); });
    mapRO.observe(el);
   }
  }
  setTimeout(() => { if (map) { map.invalidateSize({ animate: false }); draw(); } }, 30);
 }

 // ---------- Voix : pont autoradio, sinon Web Speech fr-FR, sinon micro du clavier ----------
 let voicePending = 0, voiceTimer = 0;
 function focusSearch() {
  let el = document.getElementById('vy830q');
  if (!el && !V.searchOpen) { V.searchOpen = true; redraw(); el = document.getElementById('vy830q'); }
  if (el) el.focus();
 }
 function voiceDone(text) {
  V.voice = false; voicePending = 0;
  if (voiceTimer) { clearInterval(voiceTimer); voiceTimer = 0; }
  if (text) { V.q = text; V.dest = null; V.cands = null; redraw(); searchDest(); return; }
  redraw();
 }
 function startVoice() {
  keepForm();
  try {
   const bridge = window.GpsDock;
   if (bridge && bridge.settingsVoiceStart) {
    voicePending = Date.now(); V.voice = true; redraw();
    bridge.settingsVoiceStart();
    safe(() => toast('Dis où tu pars…'));
    voiceTimer = setInterval(() => {
     try {
      if (bridge.settingsVoiceResult) {
       const payload = JSON.parse(String(bridge.settingsVoiceResult()));
       if (payload && payload.id >= voicePending) {
        if (payload.text) voiceDone(String(payload.text).slice(0, 90));
        else if (payload.error && payload.error !== 'cancelled') { safe(() => toast('Dictée indisponible : utilise le clavier ou son micro.')); voiceDone(''); }
        else voiceDone('');
       }
      }
     } catch (err) {}
     if (Date.now() - voicePending > 60000) voiceDone('');
    }, 500);
    return;
   }
   const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
   if (Recognition) {
    const r = new Recognition();
    r.lang = 'fr-FR'; r.interimResults = false; r.maxAlternatives = 1;
    V.voice = true; redraw();
    safe(() => toast('Dis où tu pars…'));
    r.onresult = ev => voiceDone(String(ev.results[0][0].transcript).slice(0, 90));
    r.onerror = () => { safe(() => toast('Dictée indisponible ici : touche la barre de destination et utilise le micro de ton clavier.')); voiceDone(''); focusSearch(); };
    r.onend = () => { if (V.voice) voiceDone(''); };
    r.start();
    return;
   }
  } catch (err) { V.voice = false; }
  focusSearch();
  safe(() => toast('Touche la barre de destination, puis le micro de ton clavier, et parle.'));
 }

 // ---------- Guide-moi là-bas : GPS par défaut ----------
 function goTo(dest, label) {
  const gps = safe(() => Stations830.defaultGps(), { name: 'ton GPS', pk: '' });
  let url = safe(() => Stations830.gpsUrl(dest), 'geo:' + dest.lat + ',' + dest.lon);
  if (gps.pk === 'com.google.android.apps.maps' && chosenSteps().length && dest === V.dest)
   url += '&waypoints=' + chosenSteps().map(s => s.lat + ',' + s.lon).join('|');
  safe(() => toast('🧭 Guide-moi là-bas : ouverture de ' + gps.name + ' (ton GPS par défaut) avec ' + label + ' en destination.'));
  const A = window.Android;
  try { if (A && A.openUrl) { if (A.openUrl(url) === false) safe(() => toast('Aucune application compatible sur le poste.')); return; } } catch (err) {}
  const w = window.open(url, '_blank');
  if (!w && /^https?:/.test(url)) safe(() => toast('Ici, le navigateur a bloqué l’ouverture de ' + gps.name + '. Sur l’autoradio, ton GPS par défaut s’ouvrira avec la destination.'));
 }

 // ---------- Branchement sur les écrans existants ----------
 const pageOutils0 = window.pageOutils818;
 if (typeof pageOutils0 === 'function') {
  window.pageOutils818 = function (p) {
   if (AP.S.sub === 'depart' || AP.S.sub === 'compte') return pageFrame(p, page(p, AP.S.sub));
   return pageOutils0.apply(this, arguments);
  };
 }
 const pageTrips0 = window.pageTrips;
 if (typeof pageTrips0 === 'function') {
  window.pageTrips = function (p) {
   if (typeof tripSub !== 'undefined' && tripSub === 'voyages') return pageFrame(p, page(p, 'mes'));
   return pageTrips0.apply(this, arguments);
  };
 }
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a !== 'string' || !a.startsWith('voy830:')) return act0.apply(this, arguments);
  const parts = a.split(':'), op = parts[1], x = parts[2], y = parts[3];
  if (op === 'view') {
   keepForm(); V.bigMap = false; drawnKey = '';
   if (x === 'mes') { safe(() => { tab = 'trips'; tripSub = 'voyages'; }); }
   else { AP.S.sub = x === 'compte' ? 'compte' : 'depart'; safe(() => { tab = 'outils'; }); }
   safe(() => render()); return;
  }
  if (op === 'searchtoggle') {
   keepForm(); if (V.bigMap) { V.bigMap = false; drawnKey = ''; }
   if (V.view !== 'depart') { AP.S.sub = 'depart'; safe(() => { tab = 'outils'; }); V.searchOpen = true; safe(() => render()); return; }
   V.searchOpen = !V.searchOpen; redraw(); return;
  }
  if (op === 'prepare') { prepare(); return; }
  if (op === 'option') { keepForm(); V.bigMap = true; drawnKey = ''; selectOption(+x); return; }
  if (op === 'cmptoggle') { keepForm(); V.cmpOpen = !V.cmpOpen; redraw(); if (V.cmpOpen) scrollSideTo('vy830cmp', 8); return; }
  if (op === 'cmpopen') { V.bigMap = false; V.cmpOpen = true; drawnKey = ''; redraw(); scrollSideTo('vy830cmp', 8); return; }
  if (op === 'cmp') {
   keepForm();
   if (!Array.isArray(V.cmp) || V.cmp.length < 2) V.cmp = (V.options || []).map((o, i) => i).slice(0, 3);
   const i = +x, at = V.cmp.indexOf(i);
   if (at >= 0) { if (V.cmp.length > 2) V.cmp.splice(at, 1); else safe(() => toast('⚖️ Garde au moins 2 routes à comparer.')); }
   else if (V.cmp.length < 3) V.cmp.push(i);
   V.cmp.sort((a, b) => a - b);
   redraw(); return;
  }
  if (op === 'bigback') { V.bigMap = false; drawnKey = ''; redraw(); scrollSideTo('vy830compare', 8); return; }
  if (op === 'timevalue') { keepForm(); V.timeValue = +x; safe(() => store.set('voyTimeValue830', V.timeValue)); redraw(); return; }
  if (op === 'retry') { V.msg = ''; prepare(); return; }
  if (op === 'fulli') { openFulli(); return; }
  if (op === 'fullisave') {
   const m = { badge: val('vy830fbadge'), offre: val('vy830foffre'),
    factureMontant: val('vy830ffacture'), factureDate: val('vy830ffacturedate'),
    passages: val('vy830fpassages') };
   safe(() => store.set('fulliManual830', m));
   V.fulliMsg = '✓ Infos gardées.';
   safe(() => toast('🎫 Infos Fulli gardées dans le panneau compte.'));
   redraw(); return;
  }
  if (op === 'voice') { startVoice(); return; }
  if (op === 'clear') { V.searchOpen = true; V.q = ''; V.dest = null; V.msg = ''; V.cands = null; V.r = null; V.options = null; V.sel = 0; V.optMsg = ''; V.stops = null; V.wx = null; V.countries = null; V.bigMap = false; drawnKey = ''; redraw(); focusSearch(); return; }
  if (op === 'to') { const c = V.cands && V.cands[+x]; if (c) { V.dest = c; V.q = c.name.split(',')[0]; V.cands = null; drawnKey = ''; redraw(); prepare(); } return; }
  if (op === 'stepadd') { keepForm(); if (V.steps.length < 4) V.steps.push({ q: '', name: '', lat: null, lon: null }); redraw(); return; }
  if (op === 'stepdel') { keepForm(); V.steps.splice(+x, 1); V.stepCands = {}; drawnKey = ''; redraw(); return; }
  if (op === 'stepsearch') { searchStep(+x); return; }
  if (op === 'steppick') {
   const c = (V.stepCands[+x] || [])[+y];
   if (c && V.steps[+x]) { V.steps[+x] = { q: c.name.split(',')[0], name: c.name, lat: c.lat, lon: c.lon }; V.stepCands[+x] = []; drawnKey = ''; redraw(); if (V.dest) prepare(); }
   return;
  }
  if (op === 'now') { const d = new Date(); V.date = isoDay(d); V.time = hm(d); redraw(); if (V.r) weather(); return; }
  if (op === 'every') { keepForm(); safe(() => store.set('pause818', +x)); if (V.r) pauses(); else redraw(); return; }
  if (op === 'toll') {
   keepForm(); V.avoidToll = !V.avoidToll;
   if (V.options && V.options.length > 1) {
    const k = V.options.findIndex(o => o.kind === (V.avoidToll ? 'sans' : 'rapide'));
    if (k >= 0) { selectOption(k); return; }
   }
   redraw(); if (V.dest) prepare(); return;
  }
  if (op === 'roundtrip') { keepForm(); V.roundTrip = x === '1'; redraw(); return; }
  if (op === 'pass') { keepForm(); V.passengers = Math.min(9, Math.max(1, V.passengers + (+x || 0))); redraw(); return; }
  if (op === 'guide') { if (V.dest) goTo(V.dest, V.dest.name.split(',')[0]); return; }
  if (op === 'pause') {
   const s = V.stops && V.stops[+x], f = s && s.aire;
   if (s) goTo(f ? { name: f.name, lat: f.lat, lon: f.lon } : { name: 'Pause ' + (+x + 1), lat: s.lat, lon: s.lon }, f ? f.name : 'la pause ' + (+x + 1));
   return;
  }
  if (op === 'save') {
   keepForm();
   if (!V.dest) return;
   const item = { id: 'p' + Date.now().toString(36), dest: V.dest, steps: chosenSteps().map(s => ({ q: s.q, name: s.name, lat: s.lat, lon: s.lon })),
    date: V.date, time: V.time, avoidToll: V.avoidToll, kind: V.r ? V.r.kind : '', km: V.r ? V.r.km : 0, min: V.r ? V.r.min : 0,
    tollKm: V.r ? (V.r.tollKm || 0) : 0, toll: V.r ? routeCost(V.r).toll : 0, at: Date.now() };
   const list = saved().filter(s => !(s.dest.name === item.dest.name && s.date === item.date && s.time === item.time));
   list.unshift(item); safe(() => store.set('voyPrep830', list.slice(0, 30)));
   V.savedMsg = '✓ Voyage gardé.';
   safe(() => toast('💾 Voyage gardé dans Mes voyages gardés et carnet.'));
   redraw(); return;
  }
  if (op === 'load') {
   const s = saved()[+x]; if (!s) return;
   V.dest = s.dest; V.q = s.dest.name.split(',')[0]; V.cands = null;
   V.steps = (s.steps || []).map(z => ({ q: z.q || z.name.split(',')[0], name: z.name, lat: z.lat, lon: z.lon })); V.wantKind = s.kind || '';
   V.stepCands = {}; V.date = s.date; V.time = s.time; V.avoidToll = !!s.avoidToll;
   V.r = null; V.options = null; V.stops = null; V.wx = null; drawnKey = '';
   AP.S.sub = 'depart'; safe(() => { tab = 'outils'; });
   safe(() => render()); prepare(); return;
  }
  if (op === 'del') { const list = saved(); list.splice(+x, 1); safe(() => store.set('voyPrep830', list)); redraw(); return; }
  if (op === 'carnetback') { safe(() => { Voyage805.S.open = null; }); redraw(); return; }
  if (op === 'map') {
   if (x === 'ctl') {
    V.mapCtl = !V.mapCtl;
    const box = document.querySelector('.vy830-mapctl');
    if (box) {
     box.classList.toggle('open', V.mapCtl);
     const t = box.querySelector('.vy830-ctl-toggle');
     if (t) { t.textContent = V.mapCtl ? '✕' : '🗺️'; t.setAttribute('aria-expanded', String(V.mapCtl)); t.title = V.mapCtl ? 'Fermer' : 'Boutons de la carte'; }
    }
    return;
   }
   if (x === 'north') { if (map) map.setView(map.getCenter(), map.getZoom()); safe(() => toast('🧭 Nord en haut de la carte.')); return; }
   if (x === 'me') { const me = here(); if (map && me) map.setView([me.lat, me.lon], Math.max(map.getZoom(), 12), { animate: true }); return; }
   if (x === 'sat') {
    V.style = V.style === 'sat' ? 'plan' : 'sat'; applyBase();
    const wrap = document.querySelector('.vy830-mapwrap');
    if (wrap) wrap.classList.toggle('sat', V.style === 'sat');
    const b = document.querySelector('[data-act="voy830:map:sat"]');
    if (b) { const ic = b.querySelector('.vy830-ctl-ic'), lab = b.querySelector('.vy830-ctl-lab'); if (ic) ic.textContent = V.style === 'sat' ? '🗺️' : '🛰️'; if (lab) lab.textContent = V.style === 'sat' ? 'Plan' : 'Satellite'; b.classList.toggle('on', V.style === 'sat'); b.setAttribute('aria-pressed', String(V.style === 'sat')); }
    safe(() => toast(V.style === 'sat' ? '🛰️ Vue satellite.' : '🗺️ Vue plan.'));
    return;
   }
   if (x === 'night') {
    V.night = !V.night;
    const wrap = document.querySelector('.vy830-mapwrap');
    if (wrap) wrap.classList.toggle('night', V.night);
    const b = document.querySelector('[data-act="voy830:map:night"]');
    if (b) { b.classList.toggle('on', V.night); b.setAttribute('aria-pressed', String(V.night)); }
    safe(() => toast(V.night ? '🌙 Mode nuit de la carte.' : '☀️ Carte en mode jour.'));
    return;
   }
   return;
  }
  return act0.apply(this, arguments);
 };
 document.addEventListener('input', ev => {
  const id = ev.target && ev.target.id;
  if (id === 'vy830q') { V.q = ev.target.value; if (V.dest && V.q !== V.dest.name.split(',')[0]) { V.dest = null; } }
  else if (id === 'vy830date') V.date = ev.target.value || V.date;
  else if (id === 'vy830time') V.time = ev.target.value || V.time;
  else if (/^vy830step\d$/.test(id || '')) { const i = +id.slice(-1); if (V.steps[i]) { V.steps[i].q = ev.target.value; V.steps[i].lat = null; V.steps[i].lon = null; } }
 });
 document.addEventListener('keydown', ev => {
  if (ev.key !== 'Enter' || !ev.target || !ev.target.id) return;
  if (ev.target.id === 'vy830q') { ev.preventDefault(); prepare(); }
  else if (/^vy830step\d$/.test(ev.target.id)) { ev.preventDefault(); searchStep(+ev.target.id.slice(-1)); }
 });
 // Ouverture directe pour test/capture : ?voy830=depart ou ?voy830=mes
 safe(() => {
  const q = new URLSearchParams(location.search).get('voy830');
  const qs = new URLSearchParams(location.search).get('voy830search');
  if (qs === 'open') V.searchOpen = true;
  else if (qs === 'closed') V.searchOpen = false;
  if (q === 'depart' || q === 'mes' || q === 'compte') setTimeout(() => window.act('voy830:view:' + q), 600);
  else if (q === 'paris' || q === 'marseille') setTimeout(() => { window.act('voy830:view:depart'); window.act('voy830:test:' + q); }, 900);
 });

 const css = document.createElement('style');
 css.textContent = `
 /* Une seule ligne en haut : la rangée Retour et la barre de mini-appli
    (‹ Route, titre, sous-onglets) disparaissent sur cet écran, le
    ‹ Retour est dans la ligne du haut, comme Tram et bus. */
 #screen:has(.vy830) #retour830bar{display:none!important}
 #screen>div:has(>#retour830bar):has(.vy830){grid-template-rows:auto 0px minmax(0,1fr)!important}
 #screen div:has(>.nav830-bar):has(.vy830){grid-template-rows:0px minmax(0,1fr)!important}
 #screen:has(.vy830) .nav830-bar{display:none!important}
 #stage:has(.vy830) #retour830float{display:none!important}
 #screen>div:has(.vy830){height:100%;min-height:0}
 #screen>div>div:has(.vy830){height:100%;min-height:0}
 #screen div:has(>.nav830-bar):has(.vy830){height:100%;min-height:0}
 #screen div:has(>.vy830){height:100%;min-height:0}
 #stage.r830-short:has(.vy830) .dock830{display:none!important}
 #stage.r830-short #screen>div>div:has(.dock830):has(.vy830){grid-template-rows:minmax(0,1fr) 0px!important}
 .vy830{position:relative;flex:none;height:auto;min-height:0;display:flex;flex-direction:column;gap:8px;color:var(--vy-txt);min-width:0;max-width:100%}
 .vy830-head{display:flex;align-items:center;gap:10px;flex:none;min-height:52px;min-width:0}
 .vy830-back{flex:none;height:46px;min-width:118px;padding:0 16px;border-radius:12px;background:var(--vy-card2);color:var(--vy-txt);font:600 16px Inter,system-ui,sans-serif;border:1px solid #ffffff2a;display:flex;align-items:center;justify-content:center}
 .vy830-title{flex:none;font-size:20px;white-space:nowrap}
 #stage.r830-compact .vy830-title{font-size:17px}
 #stage.r830-narrow .vy830-title span{display:none}
 #stage.r830-compact .vy830-back{min-width:104px;height:42px;font-size:15px}
 .vy830-tab{flex:none;height:48px;padding:0 20px;border-radius:12px;background:var(--vy-card2);color:var(--vy-txt);font-size:16.5px;font-weight:700;border:1px solid #ffffff22}
 .vy830-tab.on{background:#dc2626;color:#fff;border-color:#fff}
 #stage.r830-compact .vy830-tab{height:42px;padding:0 14px;font-size:15px}
 .vy830-grid{flex:none;min-height:300px;height:calc(var(--lh830,720px) - 248px);display:grid;grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,6fr) minmax(340px,4fr);gap:10px;min-width:0}
 #stage.r830-large .vy830-grid{grid-template-columns:minmax(0,6fr) minmax(380px,4fr)}
 #stage.r830-compact .vy830-grid{grid-template-columns:minmax(0,1.55fr) minmax(272px,1fr);gap:8px;height:calc(var(--lh830,600px) - 218px)}
 #stage.r830-narrow .vy830-grid{grid-template-columns:minmax(0,1.25fr) minmax(245px,1fr)}
 #stage.r830-short .vy830-grid{height:calc(var(--lh830,540px) - 152px)}
 .vy830-mapwrap{position:relative;min-width:0;min-height:0;height:100%;width:100%;border-radius:16px;overflow:hidden;background:#1b2430}
 .vy830-map{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
 .vy830-map .leaflet-container{width:100%;height:100%}
 .vy830-maperr{padding:22px;font-size:16px;line-height:1.5;color:#dbe2ec}
 .vy830-mapwrap.night .leaflet-tile-pane{filter:invert(92%) hue-rotate(185deg) brightness(.88) contrast(.92)}
 .vy830-mapwrap.night.sat .leaflet-tile-pane{filter:brightness(.55) saturate(.8)}
 .vy830-pinwrap{background:none;border:0}
 .vy830-pin{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:#fff;color:#1d2733;font:800 15px Inter,system-ui,sans-serif;box-shadow:0 2px 8px #0007;border:2px solid #1f6fd1}
 .vy830-pin.dest{border-color:#dc2626;font-size:17px}
 .vy830-pin.pause{border-color:#d97706;font-size:16px}
 .vy830-wxalert{margin:6px 0;padding:9px 11px;border-radius:10px;background:#7c2d1233;border:1px solid #f9731666;font-size:13.5px;line-height:1.4}
 .vy830-passn{font-size:19px;min-width:26px;text-align:center}
 .vy830-roadsec .vy830-subhead{margin-top:14px}
 .vy830-fullifield{display:block;margin:9px 0}
 .vy830-fullifield span{display:block;font-size:13px;color:var(--vy-mut);margin-bottom:4px}
 .vy830-legend{flex-wrap:wrap}
 .vy830-legend button{flex:none;white-space:nowrap}
 .vy830-fullifield input,.vy830-fullifield textarea{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:10px;border:1px solid #ffffff2a;background:#ffffff10;color:var(--vy-txt);font:inherit;font-size:15px}
 .vy830-side{min-width:0;min-height:0;height:100%;display:flex;flex-direction:column;background:var(--vy-card);border-radius:16px;padding:12px;overflow:hidden}
 .vy830-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding-right:2px}
 .vy830-lab{font-size:15px;font-weight:800;margin:12px 0 7px}
 .vy830-lab:first-child{margin-top:0}
 .vy830-lab small{font-weight:400;color:var(--vy-mut);font-size:12.5px}
 .vy830-mut{color:var(--vy-mut);font-size:13.5px;line-height:1.45;margin:7px 0}
 .vy830-warn{color:#f0b070;font-size:14px;line-height:1.45;margin:7px 0}
 .vy830-ok{color:#4ade80;font-size:14px;font-weight:700;margin:7px 0}
 .vy830-src{margin:10px 0 0;padding-top:8px;border-top:1px solid #ffffff14;font-size:12px;line-height:1.45;color:var(--vy-mut)}
 #stage.r830-short .vy830-src{display:none}
 .vy830-searchwrap{display:flex;align-items:center;gap:6px;min-height:52px;padding:0 8px 0 14px;border-radius:14px;background:var(--vy-card2);border:1px solid #ffffff2a}
 .vy830-searchwrap>span{flex:none;font-size:18px}
 #vy830q{flex:1;min-width:0;height:50px;border:0;background:transparent;color:var(--vy-txt);font:500 17px Inter,system-ui,sans-serif;outline:none}
 #vy830q::placeholder{color:var(--vy-mut)}
 .vy830-clear{flex:none;width:40px;height:40px;border-radius:50%;background:#ffffff1a;color:var(--vy-txt);font-size:16px}
 .vy830-mic{flex:none;width:44px;height:44px;border-radius:50%;background:transparent;color:var(--vy-mut);display:flex;align-items:center;justify-content:center}
 .vy830-mic.listening{background:#ffffff26;color:var(--vy-txt);animation:vy830pulse 1s infinite}
 @keyframes vy830pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
 @media (prefers-reduced-motion:reduce){.vy830-mic.listening{animation:none}}
 .vy830-cand{display:flex;align-items:center;gap:8px;width:100%;min-height:48px;text-align:left;padding:8px 10px;margin-top:6px;border-radius:12px;background:var(--vy-card2);color:var(--vy-txt);font-size:15px}
 .vy830-cand span{flex:1;min-width:0}
 .vy830-dest{display:flex;align-items:center;gap:8px;margin-top:8px;padding:9px 11px;border-radius:12px;background:#dc262622;border:1px solid #dc262655;font-size:15.5px}
 .vy830-dest b{flex:1;min-width:0}
 .vy830-step{display:flex;align-items:center;gap:7px;margin-top:7px}
 .vy830-stepn{flex:none;width:28px;height:28px;border-radius:50%;background:#1f6fd1;color:#fff;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center}
 .vy830-step input{flex:1;min-width:0;height:48px;padding:0 12px;border-radius:12px;border:1px solid #ffffff2a;background:var(--vy-card2);color:var(--vy-txt);font:500 16px Inter,system-ui,sans-serif;outline:none}
 .vy830-stepok{font-size:13.5px;color:#4ade80;margin:4px 0 0 35px}
 .vy830-addstep{margin-top:8px}
 .vy830-when{display:flex;gap:8px;flex-wrap:wrap}
 .vy830-when input{height:50px;padding:0 12px;border-radius:12px;border:1px solid #ffffff2a;background:var(--vy-card2);color:var(--vy-txt);font:600 16px Inter,system-ui,sans-serif;color-scheme:dark}
 .vy830-row{display:flex;gap:7px;flex-wrap:wrap}
 .vy830-chip{flex:none;min-height:46px;padding:0 14px;border-radius:11px;background:var(--vy-card2);color:var(--vy-txt);font-size:15px;font-weight:700;border:1px solid #ffffff1c}
 .vy830-chip.on{background:#1f6fd1;color:#fff;border-color:#fff}
 .vy830-prepare{width:100%;min-height:58px;margin-top:14px;border-radius:14px;background:#dc2626;color:#fff;font-size:19px;font-weight:800}
 .vy830-help{margin-top:12px;padding:12px 14px;border-radius:14px;background:#ffffff10;border:1px solid #ffffff1c;font-size:14.5px;line-height:1.5}
 .vy830-help p{margin:6px 0 0;color:var(--vy-mut)}
 .vy830-help b{color:var(--vy-txt)}
 .vy830-route{margin-top:14px;font-size:19px}
 .vy830-route small{display:block;color:var(--vy-mut);font-size:13px;margin-top:2px}
 .vy830-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
 .vy830-kpi{background:#ffffff10;border:1px solid #ffffff14;border-radius:12px;padding:9px 11px;min-width:0}
 .vy830-kpi small{display:block;color:var(--vy-mut);font-size:12px;font-weight:700}
 .vy830-kpi b{display:block;font-size:20px;margin:2px 0}
 .vy830-kpi span{display:block;color:var(--vy-mut);font-size:12px;line-height:1.35}
 .vy830-pause{display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px solid #ffffff10}
 .vy830-pause>span:first-child{font-size:21px;flex:none}
 .vy830-pausetxt{flex:1;min-width:0}
 .vy830-pausetxt b{display:block;font-size:15px}
 .vy830-pausetxt small{display:block;color:var(--vy-mut);font-size:12.5px;line-height:1.35}
 .vy830-wx{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 .vy830-wxcell{background:#ffffff10;border:1px solid #ffffff14;border-radius:12px;padding:9px 10px;min-width:0}
 .vy830-wxcell small{display:block;color:var(--vy-mut);font-size:11.5px;font-weight:700}
 .vy830-wxcell b{display:block;font-size:19px;margin:2px 0}
 .vy830-wxcell span{display:block;color:var(--vy-mut);font-size:12px;line-height:1.35}
 .vy830-fulli{margin:0 0 12px;padding:10px;border-radius:14px;background:#0b2a5b33;border:1px solid #3b82f655}
 .vy830-fullibtn{width:100%;min-height:56px;border-radius:12px;background:#0b2a5b;color:#fff;font-size:18.5px;font-weight:800;border:1px solid #ffffff55}
 .vy830-fullibtn:active{transform:scale(.985)}
 .vy830-fulli p{margin:8px 2px 0;font-size:13px;line-height:1.45;color:var(--vy-mut)}
 .vy830-fulli p b{color:var(--vy-txt)}
 .vy830-tolls{background:#ffffff10;border:1px solid #ffffff14;border-radius:12px;padding:4px 11px}
 .vy830-tollrow{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #ffffff10;font-size:15px}
 .vy830-tollrow:last-child{border-bottom:0}
 .vy830-tollrow b:first-child{flex:1;min-width:0}
 .vy830-tollrow span{color:var(--vy-mut);font-size:13.5px;white-space:nowrap}
 .vy830-tollrow b:last-child{white-space:nowrap}
 .vy830-tollrow.total{font-size:16.5px}
 .vy830-status{display:flex;flex-direction:column;gap:5px;margin:0 0 12px;padding:12px 13px;border-radius:14px;font-size:15.5px;line-height:1.45}
 .vy830-status span{color:var(--vy-mut);font-size:13.5px}
 .vy830-status.busy{background:#1f6fd133;border:2px solid #3b82f6}
 .vy830-status.err{background:#dc262633;border:2px solid #f87171}
 .vy830-retry{min-height:54px;margin-top:5px;border-radius:12px;background:#dc2626;color:#fff;font-size:17px;font-weight:800}
 .vy830-busyoverlay{position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:660;padding:12px 18px;border-radius:999px;background:#111827e8;color:#fff;font:800 16px Inter,system-ui,sans-serif;box-shadow:0 4px 16px #0009;white-space:nowrap}
 .vy830-timevalue{align-items:center;margin-bottom:8px}
 .vy830-timevalue>span{font-size:13.5px;color:var(--vy-mut);font-weight:700}
 .vy830-timevalue .vy830-chip{min-height:42px;font-size:13.5px;padding:0 9px}
 .vy830-opts{display:flex;flex-direction:column;gap:8px}
 /* Carte d'infos aux couleurs de son tracé (--vy-route, posée en ligne
    depuis KIND) : trait latéral épais + bordure teintée + pastille +
    titre coloré, fond teinté pour l'itinéraire choisi — on relie d'un
    coup d'œil le tracé sur la carte et ses infos à droite. */
 .vy830-opt{display:block;width:100%;text-align:left;padding:11px 13px 11px 14px;border-radius:14px;background:color-mix(in srgb,var(--vy-route,#fff) 7%,#ffffff10);border:2px solid color-mix(in srgb,var(--vy-route,#fff) 50%,transparent);border-left:9px solid var(--vy-route,#fff);color:var(--vy-txt);font-family:inherit}
 .vy830-opt.on{border-color:var(--vy-route,#fff);border-left-color:var(--vy-route,#fff);background:color-mix(in srgb,var(--vy-route,#fff) 21%,#ffffff10);box-shadow:0 2px 14px #0007}
 .vy830-opt:active{transform:scale(.99)}
 .vy830-opthead{display:flex;align-items:center;gap:8px;font-size:16.5px}
 .vy830-opthead b{flex:1;min-width:0;color:var(--vy-route-txt,var(--vy-txt))}
 .vy830-optdot{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 5px #0008}
 .vy830-optsel{flex:none;font-size:12.5px;font-weight:800;color:var(--vy-route-txt,#4ade80)}
 .vy830-badges{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}
 .vy830-badge{font-size:12.5px;font-weight:800;padding:4px 10px;border-radius:999px;color:#14151a}
 .vy830-badge.gold{background:#f5c542}
 .vy830-badge.blue{background:#7dd3fc}
 .vy830-badge.green{background:#86efac}
 .vy830-optline{display:block;margin-top:6px;font-size:14.5px;line-height:1.4}
 .vy830-opttotal{font-size:16.5px;color:var(--vy-route-txt,var(--vy-txt))}
 .vy830-optsmall{display:block;margin-top:4px;font-size:12.5px;line-height:1.4;color:var(--vy-mut)}
 .vy830-verdict{margin:10px 0 0;padding:11px 13px;border-radius:14px;background:#f5c54222;border:1px solid #f5c54266;font-size:14px;line-height:1.5}
 .vy830-legend{position:absolute;left:10px;bottom:10px;z-index:650;display:flex;flex-wrap:wrap;gap:6px;max-width:calc(100% - 20px)}
 .vy830-legend button{display:flex;align-items:center;gap:7px;min-height:40px;padding:0 12px;border-radius:999px;background:#111827cc;color:#fff;font:700 13.5px Inter,system-ui,sans-serif;border:2px solid transparent;box-shadow:0 2px 8px #0007}
 .vy830-legend button.on{border-color:#fff;background:#111827f2}
 .vy830-legend button span{width:18px;height:5px;border-radius:3px;flex:none}
 .vy830-fuel{padding:11px 12px;border-radius:14px;background:#1e9e4a1f;border:1px solid #1e9e4a66}
 .vy830-fuel.warn{background:#d9770622;border-color:#d9770688}
 .vy830-fuel p{margin:6px 0;font-size:13.5px;line-height:1.45;color:var(--vy-mut)}
 .vy830-fuel p b,.vy830-fuel>b{color:var(--vy-txt)}
 .vy830-fuellast{margin-top:0!important;color:var(--vy-txt)!important;font-size:14.5px!important}
 .vy830-fuelgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}
 .vy830-fuelcell{background:#ffffff10;border:1px solid #ffffff14;border-radius:12px;padding:8px 10px;min-width:0}
 .vy830-fuelcell small{display:block;color:var(--vy-mut);font-size:11.5px;font-weight:700;line-height:1.3}
 .vy830-fuelcell b{display:block;font-size:18px;margin:2px 0}
 .vy830-fuelcell span{display:block;color:var(--vy-mut);font-size:11.5px;line-height:1.35}
 .vy830-fuelbtn{width:100%;min-height:52px;margin-top:8px;border-radius:12px;background:#d97706;color:#fff;font-size:16.5px;font-weight:800}
 .vy830-mixte{display:block;margin-top:8px;padding:9px 11px;border-radius:12px;background:#14532d;color:#dcfce7;border:1.5px solid #22c55e;font-size:13.5px;line-height:1.45;text-align:left}
 .vy830-mixte.win{background:#166534;border-color:#4ade80;font-size:14.5px;box-shadow:0 2px 10px #14532d88}
 .vy830-mixte b{color:#fff}
 .vy830-detail{background:color-mix(in srgb,var(--vy-route,#fff) 10%,#ffffff10);border:2px solid color-mix(in srgb,var(--vy-route,#fff) 50%,transparent);border-left:9px solid var(--vy-route,#fff);border-radius:14px;padding:4px 12px;margin-top:8px}
 .vy830-drow{display:flex;align-items:baseline;gap:10px;padding:8px 0;border-bottom:1px solid #ffffff10;font-size:14px;line-height:1.4}
 .vy830-drow:last-child{border-bottom:0}
 .vy830-drow>span{flex:none;width:128px;color:var(--vy-mut);font-weight:700;font-size:12.5px}
 .vy830-drow>b{flex:1;min-width:0;font-weight:500}
 #stage.r830-compact .vy830-drow>span{width:104px}
 .vy830-legend button small{font-weight:600;opacity:.85}
 .vy830-guide{width:100%;min-height:60px;margin-top:14px;border-radius:14px;background:#1e9e4a;color:#fff;font-size:19px;font-weight:800}
 .vy830-save{width:100%;min-height:52px;margin-top:8px;border-radius:14px;background:var(--vy-card2);color:var(--vy-txt);font-size:16.5px;font-weight:800;border:1px solid #ffffff2a}
 .vy830-saved{display:flex;align-items:center;gap:8px;margin-top:8px}
 .vy830-savedmain{flex:1;min-width:0;text-align:left;padding:11px 13px;border-radius:13px;background:var(--vy-card2);color:var(--vy-txt);border:1px solid #ffffff14}
 .vy830-savedmain b{display:block;font-size:16.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .vy830-savedmain small{display:block;color:var(--vy-mut);font-size:13px;margin-top:2px;line-height:1.35}
 .vy830-carnetrow{width:100%;margin-top:8px}
 .vy830-carnet{margin-top:10px}
 .vy830-mapctl{position:absolute;right:10px;top:10px;z-index:650;display:flex;flex-direction:column;align-items:flex-end;gap:7px}
 .vy830-mapctl .vy830-ctl-toggle{width:44px;min-width:44px;height:44px;padding:0;border-radius:50%;background:#111827b8;color:#fff;font-size:20px;font-weight:800;box-shadow:0 2px 8px #0006;display:flex;align-items:center;justify-content:center;line-height:1;border:1.5px solid #ffffff66;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:.88}
 .vy830-mapctl.open .vy830-ctl-toggle{background:#111827e6;opacity:1;font-size:17px}
 .vy830-ctl-list{display:none;flex-direction:column;align-items:flex-end;gap:7px}
 .vy830-mapctl.open .vy830-ctl-list{display:flex}
 .vy830-ctl{min-width:46px;height:46px;padding:0 8px 0 14px;border-radius:999px;background:#fffffff2;color:#1d2733;font-size:20px;font-weight:800;box-shadow:0 3px 12px #0008;display:flex;align-items:center;justify-content:flex-end;gap:7px;line-height:1;border:2px solid transparent}
 .vy830-ctl-lab{font-size:13.5px;font-weight:800}
 .vy830-ctl small{font-size:10px;font-weight:800;margin-left:-5px}
 .vy830-ctl.on{background:#1f6fd1;color:#fff;border-color:#fff}
 .vy830-ctl:active,.vy830-ctl-toggle:active{transform:scale(.94)}
 #stage.r830-short .vy830-mapctl .vy830-ctl-toggle{width:42px;min-width:42px;height:42px;padding:0;font-size:18px}
 #stage.r830-short .vy830-ctl{height:42px;font-size:18px;padding-left:12px}
 #stage.r830-short .vy830-ctl-lab{font-size:12.5px}
 #stage.r830-short .vy830-mapctl{gap:5px;top:8px;right:8px}
 #stage.r830-short .vy830-ctl-list{gap:5px}
 /* ===== Finition pro (2026-12-13) : présentation seule =====
    Alignements nets, marges régulières (échelle 8/12/16), chiffres
    tabulaires partout, panneau rangé par sections, cartes itinéraires
    avec prix total en très grand et colonnes alignées, légende nette.
    Les fonds « verre » suivent la couleur du texte du thème
    (color-mix) pour rester propres en thème clair comme sombre. */
 .vy830{--vy-line:color-mix(in srgb,var(--vy-txt) 13%,transparent);--vy-soft:color-mix(in srgb,var(--vy-txt) 6%,transparent);gap:10px;font-variant-numeric:tabular-nums}
 .vy830-head{min-height:50px;gap:12px}
 .vy830-back{height:48px;border-radius:13px;border-color:var(--vy-line)}
 .vy830-title{flex:1;min-width:0;font-size:21px;font-weight:800;letter-spacing:-.01em}
 .vy830-tabs{flex:none;display:flex;gap:4px;padding:4px;border-radius:15px;background:var(--vy-card2);border:1px solid var(--vy-line)}
 .vy830-tab{height:42px;padding:0 18px;border-radius:11px;background:transparent;border:0;font-size:15.5px;white-space:nowrap}
 .vy830-tab.on{background:#dc2626;color:#fff;box-shadow:0 2px 10px #dc262655}
 #stage.r830-compact .vy830-head{gap:8px;min-height:46px}
 #stage.r830-compact .vy830-back{height:44px}
 #stage.r830-compact .vy830-tab{height:38px;padding:0 13px;font-size:14.5px}
 .vy830-grid{gap:12px}
 .vy830-mapwrap{border-radius:18px;border:1px solid var(--vy-line);box-shadow:0 6px 24px #0006}
 .vy830-side{border-radius:18px;border:1px solid var(--vy-line);padding:14px;box-shadow:0 6px 24px #0005}
 #stage.r830-compact .vy830-side{padding:11px}
 .vy830-scroll{display:flex;flex-direction:column;gap:16px;padding:2px 4px 76px 0;scrollbar-width:thin}
 .vy830-scroll>*,.vy830-sec>*{flex:0 0 auto}
 .vy830-scroll::-webkit-scrollbar{width:5px}
 .vy830-scroll::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--vy-txt) 28%,transparent);border-radius:3px}
 /* Sections du panneau : titre clair + trait régulier, même rythme partout */
 .vy830-sec{display:flex;flex-direction:column;gap:8px;min-width:0}
 .vy830-sechead{display:flex;align-items:center;gap:8px;min-width:0}
 .vy830-sechead h3{margin:0;font-size:15.5px;font-weight:800;letter-spacing:-.01em;white-space:nowrap}
 .vy830-sechead small{color:var(--vy-mut);font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .vy830-sechead::after{content:"";flex:1;min-width:14px;height:1px;background:var(--vy-line)}
 .vy830-sectag{font-size:14.5px;font-weight:800;white-space:nowrap}
 .vy830-secsub{margin:0;color:var(--vy-mut);font-size:12.5px;line-height:1.4}
 .vy830-subhead{font-size:13.5px;font-weight:800;margin-top:4px}
 .vy830-mut{margin:0}
 .vy830-src{margin:0}
 .vy830-help{margin:0;border-radius:16px;background:var(--vy-soft);border:1px solid var(--vy-line);padding:13px 15px}
 /* Accès rapide : Fulli et tests, même carte, même alignement */
 .vy830-fulli{margin:0;padding:12px;border-radius:16px}
 .vy830-fulli{background:linear-gradient(135deg,#0b2a5b26,#0b2a5b0d);border:1px solid #3b82f655}
 .vy830-fullibtn{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:8px 12px;border-radius:13px;background:linear-gradient(135deg,#123f7d,#0b2a5b);text-align:left;box-shadow:0 4px 14px #0b2a5b66}
 .vy830-fulliic{flex:none;width:42px;height:42px;border-radius:12px;background:#ffffff22;display:flex;align-items:center;justify-content:center;font-size:21px}
 .vy830-fullitxt{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
 .vy830-fullitxt b{font-size:17.5px;font-weight:800;line-height:1.2}
 .vy830-fullitxt small{font-size:12.5px;font-weight:600;color:#c7dcff}
 .vy830-chev{flex:none;font-size:19px;font-weight:800;color:#c7dcff}
 .vy830-fulli p{margin:9px 2px 0;font-size:12.5px}
 /* Formulaire : champs et choix alignés, hauteurs régulières */
 .vy830-searchwrap{min-height:54px;border-radius:14px;border-color:var(--vy-line)}
 .vy830-searchwrap:focus-within{border-color:var(--vy-acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--vy-acc) 28%,transparent)}
 .vy830-cand{margin:0;border-radius:12px;border:1px solid var(--vy-line)}
 .vy830-dest{margin:0;border-radius:12px}
 .vy830-step{margin:0}
 .vy830-step input{border-color:var(--vy-line)}
 .vy830-stepok{margin:0 0 0 35px}
 .vy830-addstep{margin:0;align-self:flex-start}
 .vy830-when{display:grid;grid-template-columns:minmax(0,1fr) 122px auto;gap:8px}
 .vy830-when input{width:100%;min-width:0;border-color:var(--vy-line)}
 #stage.r830-narrow .vy830-when{grid-template-columns:minmax(0,1fr) 112px}
 #stage.r830-narrow .vy830-when .vy830-chip{grid-column:1/-1}
 .vy830-pausechips{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 .vy830-pausechips .vy830-chip{width:100%;padding:0 8px}
 .vy830-chip{border-color:var(--vy-line)}
 .vy830-prepare{min-height:60px;margin:0;border-radius:15px;background:linear-gradient(160deg,#e8382f,#b91c1c);box-shadow:0 6px 18px #dc26264d;letter-spacing:.01em}
 .vy830-status{margin:0;border-radius:16px;padding:13px 14px}
 /* Bandeau trajet */
 .vy830-route{display:flex;align-items:center;gap:12px;margin:0;padding:12px 14px;border-radius:16px;background:var(--vy-soft);border:1px solid var(--vy-line)}
 .vy830-routeic{flex:none;width:44px;height:44px;border-radius:13px;background:var(--vy-card2);display:flex;align-items:center;justify-content:center;font-size:21px}
 .vy830-routetxt{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
 .vy830-routetxt small{color:var(--vy-mut);font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.07em}
 .vy830-routetxt b{font-size:18.5px;font-weight:800;line-height:1.25;overflow-wrap:anywhere}
 .vy830-routetxt span{color:var(--vy-mut);font-size:12.5px}
 /* Cartes itinéraires : prix total en très grand, colonnes alignées */
 .vy830-timevalue{margin:0;flex-wrap:nowrap;align-items:center;gap:8px}
 .vy830-timevalue>span{flex:1;min-width:0;font-size:12.5px}
 .vy830-timevalue .vy830-chip{min-height:40px;padding:0 10px;font-size:13px;white-space:nowrap;border-radius:10px}
 .vy830-opts{gap:10px}
 .vy830-opt{position:relative;overflow:hidden;padding:14px 15px 12px 19px;border-radius:16px;border:1.5px solid color-mix(in srgb,var(--vy-route,#fff) 45%,transparent);border-left:1.5px solid color-mix(in srgb,var(--vy-route,#fff) 45%,transparent);background:color-mix(in srgb,var(--vy-route,#fff) 7%,var(--vy-card2));box-shadow:0 3px 12px #0004}
 .vy830-opt::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--vy-route,#fff)}
 .vy830-opt.on{border-color:var(--vy-route,#fff);background:color-mix(in srgb,var(--vy-route,#fff) 17%,var(--vy-card2));box-shadow:0 6px 20px #0007,inset 0 0 0 1px var(--vy-route,#fff)}
 .vy830-opttop{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}
 .vy830-opthead{display:flex;align-items:flex-start;gap:9px;flex:1;min-width:0}
 .vy830-opthead .vy830-optdot{margin-top:3px;width:15px;height:15px}
 .vy830-optname{display:flex;flex-direction:column;gap:2px;min-width:0}
 .vy830-optname b{font-size:17px;font-weight:800;line-height:1.2;color:var(--vy-route-txt,var(--vy-txt))}
 .vy830-optname small{color:var(--vy-mut);font-size:12px;font-weight:600;line-height:1.3}
 .vy830-optprice{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:1px;text-align:right}
 .vy830-optprice small{color:var(--vy-mut);font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.08em}
 .vy830-optprice b{font-size:31px;font-weight:850;line-height:1.05;letter-spacing:-.02em;color:var(--vy-route-txt,var(--vy-txt))}
 .vy830-optprice span{color:var(--vy-mut);font-size:11.5px;font-weight:700}
 .vy830-badges{margin-top:9px;gap:7px}
 .vy830-badge{display:inline-flex;align-items:center;gap:4px;padding:5px 11px;font-size:12.5px;line-height:1.25;box-shadow:0 2px 7px #0005}
 .vy830-badge.gold{background:linear-gradient(160deg,#ffd95e,#f0b41f)}
 .vy830-badge.blue{background:linear-gradient(160deg,#a5e3ff,#5fc3f7)}
 .vy830-badge.green{background:linear-gradient(160deg,#a7f3c0,#5fd68a)}
 .vy830-badge.sel{background:var(--vy-route,#fff);color:#fff}
 .vy830-optcols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:11px;padding:9px 0 7px;border-top:1px solid var(--vy-line)}
 .vy830-optcols.money{margin-top:0;border-top:0;padding-top:2px}
 .vy830-optcol{display:flex;flex-direction:column;gap:2px;min-width:0;padding:0 10px}
 .vy830-optcol:first-child{padding-left:0}
 .vy830-optcol+.vy830-optcol{border-left:1px solid var(--vy-line)}
 .vy830-optcol small{color:var(--vy-mut);font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .vy830-optcol b{font-size:17.5px;font-weight:800;line-height:1.2;white-space:nowrap}
 .vy830-optcols.money .vy830-optcol b{font-size:15px}
 .vy830-optcol span{color:var(--vy-mut);font-size:11px;font-weight:600;line-height:1.3}
 .vy830-optsmall{margin-top:8px;padding-top:8px;border-top:1px dashed var(--vy-line);font-size:12.5px}
 .vy830-mixte{margin-top:10px;border-radius:12px}
 .vy830-optfoot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:9px;font-size:12.5px;color:var(--vy-mut);font-weight:600}
 .vy830-optfoot b{flex:none;color:var(--vy-route-txt,var(--vy-txt));font-size:13px;font-weight:800}
 #stage.r830-compact .vy830-opt{padding:12px 13px 11px 17px}
 #stage.r830-compact .vy830-optprice b{font-size:26px}
 #stage.r830-compact .vy830-optname b{font-size:16px}
 #stage.r830-compact .vy830-optcol{padding:0 8px}
 #stage.r830-compact .vy830-optcol:first-child{padding-left:0}
 #stage.r830-compact .vy830-optcol b{font-size:15.5px}
 #stage.r830-compact .vy830-optcols.money .vy830-optcol b{font-size:13.5px}
 .vy830-verdict{margin:0;border-radius:14px;padding:12px 14px}
 /* Chiffres clés, essence, détail, péages, pauses, météo : même grille */
 .vy830-kpis{gap:9px;margin:0}
 .vy830-kpi,.vy830-fuelcell,.vy830-wxcell{background:var(--vy-soft);border:1px solid var(--vy-line);border-radius:13px;padding:10px 12px}
 .vy830-kpi small,.vy830-fuelcell small,.vy830-wxcell small{text-transform:uppercase;letter-spacing:.05em;font-size:10.5px}
 .vy830-kpi b{font-size:20px;font-weight:800}
 .vy830-fuel{border-radius:16px;padding:13px}
 .vy830-fuelgrid{gap:9px}
 .vy830-detail{border-radius:16px;padding:4px 14px;margin:0;border-left-width:6px}
 .vy830-drow{padding:9px 0;border-bottom-color:var(--vy-line)}
 .vy830-tolls{background:var(--vy-soft);border:1px solid var(--vy-line);border-radius:14px;padding:4px 13px}
 .vy830-tollrow{border-bottom-color:var(--vy-line)}
 .vy830-tollrow span{flex:none;width:118px;text-align:right}
 .vy830-tollrow b:last-child{flex:none;width:92px;text-align:right}
 #stage.r830-compact .vy830-tollrow span{width:98px}
 #stage.r830-compact .vy830-tollrow b:last-child{width:82px}
 .vy830-pause{padding:9px 0;border-bottom-color:var(--vy-line)}
 .vy830-wx{gap:9px}
 .vy830-guide{min-height:62px;margin:0;border-radius:15px;background:linear-gradient(160deg,#23b357,#15803d);box-shadow:0 6px 18px #15803d4d}
 .vy830-save{min-height:54px;margin:0;border-radius:14px;border-color:var(--vy-line)}
 .vy830-saved{margin:0}
 .vy830-savedmain{border-radius:14px;border-color:var(--vy-line);padding:12px 14px}
 .vy830-carnetrow{margin:0}
 /* Légende de carte nette : une barre, échantillon du tracé, prix aligné */
 .vy830-legend{left:12px;bottom:12px;gap:6px;padding:6px;border-radius:17px;background:#0f172ad9;border:1px solid #ffffff2e;box-shadow:0 6px 22px #0009;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);max-width:calc(100% - 24px)}
 .vy830-legend button{min-height:42px;padding:0 13px;border-radius:12px;background:transparent;border:1.5px solid transparent;box-shadow:none;font-size:13.5px}
 .vy830-legend button.on{background:#ffffff1f;border-color:#fff}
 .vy830-legend .vy830-legsw{width:27px;height:6px;border-radius:3px;flex:none;box-shadow:0 0 0 1.5px #ffffffcc}
 .vy830-legend .vy830-leglab{width:auto;height:auto;white-space:nowrap}
 .vy830-legend button{flex-wrap:nowrap;white-space:nowrap}
 .vy830-legend .vy830-legprice{font-weight:850;white-space:nowrap}
 .vy830-busyoverlay{top:12px;border:1px solid #ffffff40}
 #stage.r830-compact .vy830-legend{left:8px;bottom:8px;padding:5px;border-radius:15px}
 #stage.r830-compact .vy830-legend button{min-height:38px;padding:0 10px;font-size:12.5px;gap:6px}
 #stage.r830-compact .vy830-legend .vy830-legsw{width:21px}
 @media (prefers-reduced-motion:reduce){.vy830-opt:active,.vy830-fullibtn:active{transform:none}}

 /* ===== Carte 75 % / infos 25 % (2026-12-13) =====
    La carte prend les trois quarts de la largeur, les informations le
    quart restant à droite, à tous les formats. Le panneau est resserré
    en compact (visuel A, actif par défaut) pour que tout tienne sans
    rien couper : colonnes courtes, textes qui passent à la ligne,
    boutons pleine largeur. Visuel B : mêmes 75/25, cartes itinéraires
    empilées plus aérées et détail dépliable. */
 .vy830-grid,#stage.r830-large .vy830-grid,#stage.r830-compact .vy830-grid,#stage.r830-narrow .vy830-grid{grid-template-columns:calc(65% - 5px) calc(35% - 5px);gap:10px}
 .vy830-side{padding:11px}
 #stage.r830-compact .vy830-side{padding:9px}
 .vy830-scroll{gap:13px;padding:2px 3px 64px 0}
 .vy830-sechead{flex-wrap:wrap;row-gap:2px}
 .vy830-sechead h3{white-space:normal;font-size:14.5px}
 .vy830-sechead small{white-space:normal}
 .vy830-secsub{font-size:12px}
 /* Accès compte unique + Prix des péages séparé */
 .vy830-fulli{padding:9px}
 .vy830-fullibtn{min-height:56px;padding:7px 10px;gap:9px}
 .vy830-fulliic{width:36px;height:36px;border-radius:10px;font-size:18px}
 .vy830-fullitxt b{font-size:15.5px;overflow-wrap:anywhere}
 .vy830-fullitxt small{font-size:11.5px}
 .vy830-fulli p{font-size:11.5px;margin-top:7px}
 .vy830-tollsec{padding:11px;border-radius:16px;background:linear-gradient(135deg,#d9770622,#d977060d);border:1px solid #d9770666}
 .vy830-tollrow{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:10px;row-gap:1px;font-size:14px}
 .vy830-tollrow b:first-child{grid-column:1;grid-row:1;overflow-wrap:anywhere}
 .vy830-tollrow b:last-child{grid-column:2;grid-row:1;width:auto}
 .vy830-tollrow span{grid-column:1/-1;grid-row:2;width:auto;text-align:left;white-space:normal}
 .vy830-tollrow.total{font-size:15.5px}
 /* Tests pleine largeur, un par ligne */
 /* Formulaire dans le quart */
 .vy830-searchwrap{min-height:50px;padding-left:10px}
 #vy830q{font-size:15.5px;height:48px}
 .vy830-mic{width:40px;height:40px}
 .vy830-when{grid-template-columns:minmax(0,1fr)}
 .vy830-when input{height:48px;font-size:15px}
 .vy830-when .vy830-chip{width:100%}
 .vy830-pausechips{grid-template-columns:1fr 1fr;gap:7px}
 .vy830-pausechips .vy830-chip{font-size:12.5px;padding:0 5px;line-height:1.25}
 .vy830-chip{min-height:44px;padding:0 11px;font-size:13.5px}
 .vy830-prepare{min-height:56px;font-size:17.5px}
 .vy830-step input{height:46px;font-size:15px;padding:0 10px}
 .vy830-help{font-size:13px;padding:11px 12px}
 .vy830-status{font-size:14.5px;padding:11px 12px}
 /* Bandeau trajet + cartes itinéraires compactes (A) */
 .vy830-route{padding:10px 11px;gap:9px}
 .vy830-routeic{width:38px;height:38px;font-size:18px}
 .vy830-routetxt b{font-size:16px}
 .vy830-varrow{display:flex;align-items:center;gap:7px}
 .vy830-varrow>span{font-size:12.5px;font-weight:800;color:var(--vy-mut)}
 .vy830-varrow .vy830-chip{flex:1;min-height:42px;padding:0 6px;font-size:13px}
 .vy830-timevalue{flex-wrap:wrap}
 .vy830-timevalue>span{flex:1 1 100%}
 .vy830-timevalue .vy830-chip{flex:1;min-height:42px;padding:0 5px;font-size:12.5px}
 .vy830-opts{gap:9px}
 .vy830-opt{padding:11px 11px 10px 15px}
 .vy830-optname b{font-size:15px}
 .vy830-optname small{font-size:11px}
 .vy830-optprice b{font-size:23px}
 .vy830-optprice span{font-size:10.5px}
 .vy830-badges{margin-top:7px;gap:5px}
 .vy830-badge{font-size:11.5px;padding:4px 9px}
 .vy830-optcols{margin-top:9px;padding:8px 0 5px}
 .vy830-optcol{padding:0 6px}
 .vy830-optcol small{font-size:9.5px;letter-spacing:.04em}
 .vy830-optcol b{font-size:14.5px;white-space:normal;overflow-wrap:anywhere}
 .vy830-optcols.money .vy830-optcol b{font-size:13px}
 .vy830-optcol span{font-size:10.5px}
 .vy830-optsmall{font-size:11.5px;margin-top:7px;padding-top:7px;overflow-wrap:anywhere}
 .vy830-mixte{font-size:12.5px;padding:8px 10px;margin-top:8px}
 .vy830-mixte.win{font-size:13px}
 .vy830-optfoot{font-size:11.5px;flex-wrap:wrap;row-gap:2px}
 .vy830-verdict{font-size:12.5px;padding:10px 11px}
 /* Chiffres clés, essence, détail, pauses, météo dans le quart */
 .vy830-kpis{gap:7px}
 .vy830-kpi{padding:8px 9px}
 .vy830-kpi b{font-size:16px;overflow-wrap:anywhere}
 .vy830-kpi span{font-size:11px}
 .vy830-fuel{padding:11px}
 .vy830-fuelgrid{gap:7px}
 .vy830-fuelcell{padding:7px 8px}
 .vy830-fuelcell b{font-size:15px;overflow-wrap:anywhere}
 .vy830-fuel p{font-size:12.5px}
 .vy830-detail{padding:2px 11px}
 .vy830-drow{gap:8px;font-size:13px;padding:8px 0}
 .vy830-drow>span{width:92px;font-size:11.5px}
 #stage.r830-compact .vy830-drow>span{width:84px}
 .vy830-drow>b{overflow-wrap:anywhere}
 .vy830-pause{gap:7px}
 .vy830-pausetxt b{font-size:14px}
 .vy830-pausetxt small{font-size:11.5px}
 .vy830-wx{grid-template-columns:1fr;gap:7px}
 .vy830-wxcell{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap}
 .vy830-wxcell b{font-size:17px}
 .vy830-guide{min-height:56px;font-size:16.5px}
 .vy830-save{min-height:50px;font-size:15px}
 .vy830-savedmain{padding:10px 11px}
 .vy830-savedmain b{font-size:15px;white-space:normal;overflow-wrap:anywhere}
 .vy830-savedmain small{font-size:12px}
 .vy830-src{font-size:11px}
 /* ===== Onglets en haut + km / total en gros + 5 visuels (2026-12-13) ===== */
 .vy830-head{gap:8px}
 .vy830-title{flex:none;font-size:18px}
 .vy830-tabs{flex:1;min-width:0;display:grid;grid-template-columns:1fr 1.45fr;gap:8px}
 .vy830-tab{height:54px;padding:0 10px;font-size:16.5px;font-weight:850;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #stage.r830-compact .vy830-tab{height:48px;font-size:14.5px;padding:0 7px}
 #stage.r830-narrow .vy830-tab{font-size:13.5px;padding:0 5px}
 .vy830-meslink{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:8px;row-gap:1px;width:100%;min-height:46px;padding:8px 12px;border-radius:13px;background:transparent;color:var(--vy-txt);border:1.5px dashed var(--vy-line);font-family:inherit;text-align:left;cursor:pointer}
 .vy830-meslink span{grid-column:1;font-size:14px;font-weight:800;line-height:1.25}
 .vy830-meslink small{grid-column:1;font-size:11.5px;font-weight:600;color:var(--vy-mut);line-height:1.25}
 .vy830-meslink b{grid-column:2;grid-row:1/3;font-size:20px;line-height:1;color:var(--vy-mut)}
 .vy830-meshead{display:flex;align-items:center;gap:10px}
 .vy830-meshead b{font-size:16px}
  #stage.r830-narrow .vy830-title{display:none}
 .vy830-big{display:grid;grid-template-columns:1fr 1.15fr;gap:8px;margin-top:10px}
 .vy830-big>span{display:flex;flex-direction:column;gap:1px;padding:9px 11px;border-radius:13px;background:#00000038;border:1.5px solid var(--vy-route,#ffffff33)}
 .vy830-big small{font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:.03em;color:var(--vy-mut);line-height:1.25}
 .vy830-big b{font-size:27px;font-weight:850;line-height:1.05;letter-spacing:-.02em;white-space:nowrap}
 .vy830-bigkm b{color:var(--vy-txt)}
 .vy830-bigtotal b{color:var(--vy-route-txt,#ffd95e)}
 .vy830-big>span>span{font-size:11px;font-weight:700;color:var(--vy-mut);line-height:1.3}
 .vy830-legend{flex-wrap:wrap}.vy830-legend button{min-height:44px;font-size:12.5px;padding:0 10px;gap:6px}
 .vy830-legkm{font-size:14.5px;font-weight:850;white-space:nowrap}
 .vy830-legtime{width:auto!important;height:auto!important;white-space:nowrap;opacity:.9;font-weight:700}
 .vy830-legprice{font-size:14.5px}
 /* ===== Recherche sans essence, visuel 1 gardé (2026-12-13) =====
    Style sombre premium (ancien visuel 5 choisi par Roudousa),
    recherche en haut + cartes itinéraires ; sélecteur retiré. */
 .vy830 .vy830-side{background:linear-gradient(170deg,#131a2a,#070b14 70%);border-color:#c9a22788;color:#f5eeda;--vy-txt:#f5eeda;--vy-mut:#b8b09a;--vy-card2:#182136;--vy-line:#c9a22744;--vy-soft:#ffffff0d}
 .vy830 .vy830-opt{background:linear-gradient(160deg,#1a2338,#0d1322);border-color:#c9a22766;box-shadow:0 8px 24px #000a}
 .vy830 .vy830-opt.on{border-color:#e8c34a}
 .vy830 .vy830-big>span{background:#00000066;border-color:#c9a22777}
 .vy830 .vy830-bigtotal b{color:#ffd95e}
 .vy830 .vy830-sechead h3{color:#ffd95e}
 .vy830 .vy830-chip.on{background:#c9a227;color:#141005;border-color:#e8c34a}
 .vy830 .vy830-meslink{border-color:#c9a22766}
 .vy830 .vy830-prepare{font-size:19px;min-height:60px}
 .vy830 .vy830-optprice b{font-size:25px}
 /* Formulaire compacté dans le panneau dépliant */
 .vy830-scroll{gap:10px}
 .vy830-when{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr) auto}
 .vy830-when .vy830-chip{width:auto;padding:0 10px}
 .vy830-pausechips{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
 .vy830-pausechips .vy830-chip{font-size:11.5px;padding:0 3px}
 #stage.r830-narrow .vy830-when{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 #stage.r830-narrow .vy830-when .vy830-chip{grid-column:1/-1;width:100%}
 #stage.r830-narrow .vy830-pausechips{grid-template-columns:repeat(2,minmax(0,1fr))}
 /* ===== Recherche DÉPLIANTE à gauche (2026-12-13, choix de Roudousa) =====
    Bouton « 🔎 Rechercher ⌄ » en haut à gauche, après Retour + titre,
    même taille/place que les boutons Filtres des autres pages ; fermé,
    il laisse toute la place à la carte et aux résultats ; ouvert, le
    tiroir de recherche glisse depuis la gauche, même largeur que les
    tiroirs Filtres (destination, étapes, départ, Rechercher, tests). */
 .vy830-searchtoggle{flex:none;width:148px;height:46px;padding:0 10px;border-radius:12px;background:linear-gradient(160deg,#e8382f,#b91c1c);color:#fff;border:1px solid #e8c34a88;box-shadow:0 4px 14px #dc26264d;font-family:inherit;font-size:15px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;cursor:pointer}
 .vy830-searchtoggle:active{transform:scale(.99)}
 .vy830-searchtoggle.open{border-color:#e8c34a}
 .vy830-searchchev{flex:none;font-size:18px;font-weight:800;line-height:1;transition:transform .22s ease}
 .vy830-searchtoggle.open .vy830-searchchev{transform:rotate(180deg)}
 .vy830-drawer{position:absolute;top:0;left:0;bottom:0;z-index:1400;width:min(430px,94%);background:linear-gradient(170deg,#1a2338,#0d1322);color:#f5eeda;--vy-txt:#f5eeda;--vy-mut:#b8b09a;--vy-card2:#182136;--vy-line:#c9a22744;--vy-soft:#ffffff0d;border-right:1.5px solid #c9a22777;box-shadow:12px 0 32px #000a;padding:18px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;animation:vy830in .18s ease-out}
 .vy830-drawer>*{flex:none}
 .vy830-drawer-h{display:flex;align-items:center;justify-content:space-between}
 .vy830-drawer-h b{font-size:21px}
 .vy830-x{width:44px;height:44px;border-radius:12px;background:#1c212b;color:#fff;font-size:18px}
 .vy830-drawer-sub{margin:0;font-size:13px;font-weight:600;color:#b8b09a;line-height:1.35}
 @keyframes vy830in{from{transform:translateX(-40px);opacity:.4}to{transform:none;opacity:1}}
 @media (prefers-reduced-motion:reduce){.vy830-drawer{animation:none}.vy830-searchchev{transition:none}.vy830-searchtoggle:active{transform:none}}
 #stage.r830-compact .vy830-searchtoggle{width:132px;height:42px;padding:0 8px;font-size:14.5px}
 /* ===== Carte en grand + trois routes en bas (2026-12-15) ===== */
 .vy830-grid.big{grid-template-columns:minmax(0,1fr)!important}
 .vy830-bigbar{position:absolute;left:10px;right:10px;bottom:10px;z-index:660;display:grid;grid-template-columns:auto auto minmax(0,1fr);gap:10px;padding:10px;border-radius:18px;background:#0b1220e8;border:1.5px solid #c9a22788;box-shadow:0 10px 28px #000b;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
 .vy830-bigback{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:104px;min-height:92px;padding:10px 14px;border-radius:14px;background:#e8c34a;color:#141005;font-family:inherit;font-size:21px;font-weight:900;line-height:1.05;cursor:pointer;border:0}
 .vy830-bigback small{font-size:12.5px;font-weight:750;opacity:.75}
 .vy830-bigback:active{transform:scale(.98)}
 .vy830-bigroute{display:flex;flex-direction:column;align-items:stretch;gap:5px;min-height:92px;padding:10px 14px;border-radius:14px;background:#16203a;color:#f5eeda;font-family:inherit;text-align:left;cursor:pointer;border:2.5px solid transparent;min-width:0}
 .vy830-bigroute.on{border-color:#fff;background:#1d2c50;box-shadow:inset 0 0 0 2px var(--vy-route)}
 .vy830-bigsw{display:block;height:8px;border-radius:4px;background:var(--vy-route);box-shadow:0 0 0 1.5px #ffffffcc}
 .vy830-biglab{font-size:17px;font-weight:850;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .vy830-biglab em{font-style:normal;font-size:12.5px;font-weight:800;color:#4ade80}
 .vy830-bignums{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;min-width:0}
 .vy830-bignums b{font-size:38px;font-weight:900;line-height:1;letter-spacing:-.02em;white-space:nowrap}
 .vy830-bignums span{font-size:19px;font-weight:750;opacity:.92;white-space:nowrap}
 .vy830-bignums .vy830-bigprice{color:var(--vy-route-txt,#ffd95e)}
 #stage.r830-compact .vy830-bigbar{left:8px;right:8px;bottom:8px;gap:8px;padding:8px}
 #stage.r830-compact .vy830-bigback{min-width:88px;min-height:80px;font-size:18px;padding:8px 10px}
 #stage.r830-compact .vy830-bigroute{min-height:80px;padding:8px 10px}
 #stage.r830-compact .vy830-biglab{font-size:15px}
 #stage.r830-compact .vy830-bignums{gap:8px}
 #stage.r830-compact .vy830-bignums b{font-size:30px}
 #stage.r830-compact .vy830-bignums span{font-size:16px}
 #stage.r830-narrow .vy830-bigbar{gap:6px;padding:7px}
 .vy830-bighint{display:block;font-size:12.5px;font-weight:650;opacity:.75;white-space:normal}
 .vy830-bigsub{font-size:13px!important;font-weight:650;opacity:.75}
 #stage.r830-narrow .vy830-bigback{min-width:70px;font-size:16px}
 #stage.r830-narrow .vy830-bignums b{font-size:20px}
 #stage.r830-narrow .vy830-bignums span{font-size:14px}
 #stage.r830-narrow .vy830-biglab{font-size:13px}
 @media (prefers-reduced-motion:reduce){.vy830-bigback:active{transform:none}}
 /* Comparateur côte à côte : la plus rentable en vert */
 .vy830-cmpbtn{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:60px;margin:2px 0 10px;border-radius:15px;background:#2563eb;color:#fff;font-family:inherit;font-size:20px;font-weight:900;cursor:pointer;border:0;box-shadow:0 6px 18px #2563eb55}
 .vy830-cmpbtn small{font-size:13px;font-weight:750;opacity:.85}
 .vy830-cmpbtn:active{transform:scale(.99)}
 .vy830-bigcmp{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:104px;min-height:92px;padding:10px 14px;border-radius:14px;background:#2563eb;color:#fff;font-family:inherit;font-size:19px;font-weight:900;line-height:1.05;cursor:pointer;border:0}
 .vy830-bigcmp small{font-size:12.5px;font-weight:750;opacity:.85}
 #stage.r830-compact .vy830-bigcmp{min-width:88px;min-height:80px;font-size:16.5px;padding:8px 10px}
 .vy830-cmpchips{gap:8px;flex-wrap:wrap}
 .vy830-cmpchip{display:inline-flex;align-items:center;gap:7px;min-height:44px}
 .vy830-cmp{display:grid;gap:6px;margin-top:10px}
 .vy830-cmpcell{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:52px;padding:8px 6px;border-radius:12px;background:#00000038;border:1.5px solid #ffffff22;color:#f5eeda;font-size:17px;font-weight:750;text-align:center;min-width:0}
 .vy830-cmpcell b{font-size:20px;font-weight:900;white-space:nowrap}
 .vy830-cmpcell.head{background:#ffffff14}
 .vy830-cmpcell.head b{font-size:16.5px;white-space:normal;line-height:1.15}
 .vy830-cmpcell.rowlab{align-items:flex-start;font-size:14.5px;font-weight:800;color:#b8b09a}
 .vy830-cmpcell.total b{font-size:23px}
 .vy830-cmpcell.best{border-color:#ffffffcc}
 .vy830-cmpsw{display:block;width:100%;height:7px;border-radius:4px;box-shadow:0 0 0 1.5px #ffffffcc}
 .vy830-cmpwin{font-size:12.5px;font-weight:900;color:#f5eeda;line-height:1.2}
 .vy830-cmpverdict{margin:10px 0 4px;padding:10px 12px;border-radius:12px;background:#ffffff14;border:1.5px solid #ffffff33;color:#f5eeda;font-size:16.5px;line-height:1.35}
 #stage.r830-compact .vy830-cmpcell{min-height:46px;font-size:15px;padding:6px 4px}
 #stage.r830-compact .vy830-cmpcell b{font-size:17px}
 #stage.r830-compact .vy830-cmpcell.total b{font-size:19px}
 `;
 document.head.appendChild(css);
 window.Voyages830 = { V, page, prepare, figures, ranking, routeCost, selectOption, saved, FULLI_URL, baseFigures, fuelInfo, comparatorHtml, map: () => map };
})();
