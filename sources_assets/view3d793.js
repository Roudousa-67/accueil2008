/* 7.93 : « Vue 3D réelle » pour le widget route (option). 7.94 : en plus, « Mapbox 3D ».
   - 3D OpenStreetMap : MapLibre + cartes OpenFreeMap (gratuites, sans compte), immeubles en volumes.
   - Mapbox 3D : Mapbox GL JS + style « Standard » (vrais volumes, monuments modélisés, éclairage jour / aube /
     soir / nuit selon l'heure réelle), bouchons en temps réel (Mapbox Traffic, mis à jour ~ toutes les 8 min).
   Caméra inclinée derrière la voiture, qui suit la position et la direction GPS. La voiture, la vitesse, la
   météo et la limitation restent par-dessus. Si Mapbox refuse (clé, réseau, WebGL 2) : 3D OpenStreetMap ;
   si rien ne charge : vue habituelle. Réglage : Widgets › Vue voiture et route › « Vue du widget ». */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('view3d793', 'Vue 3D réelle (widget route)', 'Les vraies rues et les vrais immeubles en 3D (OpenStreetMap ou Mapbox) à la place du décor dessiné, si tu la choisis.', '7.93');
 const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
 // Clé publique Mapbox (pk.) du propriétaire : jamais dans le dépôt. GitHub l'écrit dans mbxkey794.js au moment de
 // construire l'APK (secret MAPBOX_TOKEN) ; remplaçable sur l'autoradio par « mapboxKey794 ».
 const MBX_DEFAULT = () => String(window.MAPBOX_KEY794 || '');
 const mbxKey = () => String(store.get('mapboxKey794', '') || MBX_DEFAULT()).trim();
 const V = { map: null, el: null, ok: false, failed: 0, failAt: 0, loadedAt: 0, bearing: 0, notice: 0, err: '', engine: '', mbxFailAt: 0, mbxErr: '', light: '' };
 // 7.94 : qui avait choisi la 3D passe une fois en Mapbox 3D.
 if (store.get('view3d793', 'decor') === '3d' && !store.get('view3d794migr', false)) { store.set('view3d793', 'mapbox'); store.set('view3d794migr', true); }
 const mode = () => store.get('view3d793', 'decor');
 const wanted = () => (!window.Try750 || Try750.on('view3d793')) && (mode() === '3d' || mode() === 'mapbox');
 // 7.96 : test fait une seule fois. Avant, chaque appel (toutes les secondes et à chaque rendu) créait un contexte
 // WebGL jamais libéré ; Android en garde ~16 et tuait celui de la carte (widget bleu → blanc → carte en boucle).
 const GLC = {};
 const gl = v => {
  if (v in GLC) return GLC[v];
  GLC[v] = safe(() => { const c = document.createElement('canvas'), x = v === 2 ? c.getContext('webgl2') : (c.getContext('webgl2') || c.getContext('webgl')); safe(() => x && x.getExtension('WEBGL_lose_context').loseContext()); return !!x; }, false);
  return GLC[v];
 };
 const mbxOK = () => mode() === 'mapbox' && !!mbxKey() && gl(2) && !(V.mbxFailAt && Date.now() - V.mbxFailAt < 10 * 60000);
 const engineWanted = () => mbxOK() ? 'mapbox' : 'maplibre';
 const libReady = e => e === 'mapbox' ? !!window.mapboxgl : !!window.maplibregl;
 const usable = () => wanted() && gl(1) && !(V.failAt && Date.now() - V.failAt < 5 * 60000);
 const here = () => (typeof loc !== 'undefined' && loc && Number.isFinite(loc.lat)) ? loc : null;
 // Éclairage Mapbox selon l'heure réelle (soleil levé / couché).
 function lightPreset() {
  const night = safe(() => roadKind().night, null); const h = new Date().getHours() + new Date().getMinutes() / 60;
  if (night === true) return 'night';
  if (h < 8.5 && h >= 5) return 'dawn';
  if (h >= 17 && h < 21) return 'dusk';
  return night === null && (h >= 21 || h < 5) ? 'night' : 'day';
 }
 function notice(msg) { if (Date.now() - V.notice > 10 * 60000) { V.notice = Date.now(); safe(() => toast(msg)); } }
 function fail(why) {
  const msg = String(why || 'carte indisponible').slice(0, 120);
  if (V.engine === 'mapbox') {   // Mapbox refusé : on passe sur la 3D OpenStreetMap
   V.mbxFailAt = Date.now(); V.mbxErr = /401|403|token|unauthor/i.test(msg) ? 'clé Mapbox refusée' : msg;
   notice('Mapbox indisponible (' + V.mbxErr + ') : 3D OpenStreetMap à la place.');
   destroy(); safe(() => render()); return;
  }
  V.err = msg; V.failAt = Date.now(); V.failed++;
  notice('Vue 3D indisponible (' + (navigator.onLine === false ? 'pas de réseau' : 'carte non chargée') + ') : vue habituelle.');
  destroy(); safe(() => render());
 }
 function destroy() { safe(() => V.map && V.map.remove()); V.map = null; if (V.el) V.el.remove(); V.el = null; V.ok = false; V.engine = ''; document.querySelectorAll('#screen canvas[data-road]').forEach(c => { c.style.visibility = ''; }); document.querySelectorAll('[data-v3d798]').forEach(b => b.removeAttribute('data-v3d798')); }
 // 7.98 : sur la carte, la voiture est centrée, à une taille lisible, vue de derrière ; la carte se décale pour que la
 // position GPS tombe sous ses roues (comme Waze). Avant, elle restait sur la voie du décor dessiné (à droite, en bas).
 const SIZES = { s: 20, m: 26, l: 34 }, CAR_BOTTOM = 9;
 const carH = () => SIZES[store.get('v3dCar798', 'm')] || SIZES.m;
 function carCss() {
  let st = document.getElementById('css798'); if (!st) { st = document.createElement('style'); st.id = 'css798'; document.head.appendChild(st); }
  const css = `[data-roadbox][data-v3d798] [data-car360]{left:50%!important;right:auto!important;top:auto!important;bottom:${CAR_BOTTOM}%!important;height:${carH()}%!important;width:auto!important;aspect-ratio:503/300!important;transform:translateX(-50%)!important;background-position:52.174% 0!important;z-index:3}`;
  if (st.textContent !== css) st.textContent = css;
 }
 // Hauteur, depuis le haut du widget, du point où les roues touchent la route.
 const contactY = h => h * (1 - CAR_BOTTOM / 100) - h * carH() / 100 * 0.1;
 function trafficLayer(m) {   // bouchons en direct (Mapbox Traffic v1)
  safe(() => {
   m.addSource('trafic794', { type: 'vector', url: 'mapbox://mapbox.mapbox-traffic-v1' });
   m.addLayer({ id: 'trafic794', type: 'line', source: 'trafic794', 'source-layer': 'traffic', slot: 'middle',
    paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 2, 17, 7], 'line-offset': ['interpolate', ['linear'], ['zoom'], 13, 1, 17, 4], 'line-opacity': .9,
     'line-color': ['match', ['get', 'congestion'], 'low', '#2fbf4a', 'moderate', '#f2a31b', 'heavy', '#e8492b', 'severe', '#8e1a1a', '#2fbf4a'] } });
  });
 }
 function create() {
  const l = here(), eng = engineWanted();
  const el = document.createElement('div'); el.className = 'v3d793'; el.style.cssText = 'position:absolute;inset:0;z-index:0;pointer-events:none';
  const inner = document.createElement('div'); inner.style.cssText = 'position:absolute;inset:0';
  const shade = document.createElement('div'); shade.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.18) 32%,transparent 48%,transparent 82%,rgba(0,0,0,.35))';   // lisibilité de la vitesse et de la météo
  el.appendChild(inner); el.appendChild(shade);
  V.el = el; V.ok = false; V.loadedAt = 0; V.engine = eng;
  const center = l ? [l.lon, l.lat] : [7.75, 48.58];
  try {
   if (eng === 'mapbox') {
    mapboxgl.accessToken = mbxKey(); V.light = lightPreset();
    V.map = new mapboxgl.Map({ container: inner, style: 'mapbox://styles/mapbox/standard', config: { basemap: { lightPreset: V.light, show3dObjects: true, showPointOfInterestLabels: true, showTransitLabels: false } },
     center, zoom: 17, pitch: 64, bearing: 0, interactive: false, attributionControl: true, fadeDuration: 0, maxPitch: 75 });
    V.map.on('style.load', () => trafficLayer(V.map));
   } else {
    V.map = new maplibregl.Map({ container: inner, style: V.style || STYLE, center, zoom: 17.2, pitch: 62, bearing: 0, interactive: false, attributionControl: false, fadeDuration: 0, maxPitch: 70 });
   }
   V.map.on('load', () => { V.ok = true; V.loadedAt = Date.now(); V.failed = 0; follow(true); safe(attach); });
   V.map.on('webglcontextlost', () => { destroy(); });   // jamais de cadre vide : le décor revient, la carte est recréée
   V.map.on('error', e => { const er = (e && e.error) || {}, m = [er.status, er.message].filter(Boolean).join(' '); if (!V.ok || (V.engine === 'mapbox' && /401|403|token|unauthori[sz]ed|forbidden/i.test(m))) fail(m || 'erreur'); });
   const mine = V.map; setTimeout(() => { if (V.map === mine && !V.ok) fail('délai dépassé'); }, 20000);
  } catch (e) { fail(e && e.message); }
 }
 const CSS_DONE = {};
 function loadLib(e) {
  if (libReady(e) || V.loading === e || !window.Perf725 || !Perf725.script) return;
  V.loading = e;
  if (e === 'mapbox' && !CSS_DONE.m) { CSS_DONE.m = 1; const k = document.createElement('link'); k.rel = 'stylesheet'; k.href = 'lib/mapbox-gl.css'; document.head.appendChild(k); }
  Perf725.script(e === 'mapbox' ? 'lib/mapbox-gl.js' : 'lib/maplibre-gl.js').then(() => { V.loading = ''; safe(attach); }).catch(() => { V.loading = ''; if (e === 'mapbox') { V.mbxFailAt = Date.now(); V.mbxErr = 'bibliothèque Mapbox non chargée'; safe(attach); } });
 }
 // Accroche la carte dans le widget route (après chaque rendu de l'écran, le même calque est réutilisé).
 function attach() {
  const box = document.querySelector('#screen [data-roadbox]:not([data-decor721-preview] [data-roadbox])');
  if (!usable() || !box || tab !== 'home') { if (V.el && !document.body.contains(V.el)) destroy(); if (!usable() && V.map) destroy(); return; }
  const eng = engineWanted();
  if (!libReady(eng)) { loadLib(eng); return; }
  if (V.map && V.engine !== eng) destroy();
  if (!V.map) create(); if (!V.el) return;
  const cv = box.querySelector('canvas[data-road]');
  if (V.el.parentNode !== box) { if (cv && cv.nextSibling) box.insertBefore(V.el, cv.nextSibling); else box.appendChild(V.el); safe(() => V.map.resize()); }
  if (cv) cv.style.visibility = V.ok ? 'hidden' : '';
  if (V.ok) { carCss(); if (!box.hasAttribute('data-v3d798')) { box.setAttribute('data-v3d798', ''); follow(true); } } else box.removeAttribute('data-v3d798');
  V.el.style.filter = V.engine !== 'mapbox' && safe(() => roadKind().night, false) ? 'brightness(.55) saturate(.85)' : '';
  if (V.engine === 'mapbox' && V.ok) { const lp = lightPreset(); if (lp !== V.light) { V.light = lp; safe(() => V.map.setConfigProperty('basemap', 'lightPreset', lp)); } }
 }
 // Caméra : derrière la voiture, dans le sens de marche (direction GPS au-dessus de 8 km/h).
 function follow(now) {
  const l = here(); if (!V.map || !V.ok || !l) return;
  if (Number.isFinite(l.brg) && l.brg >= 0 && (l.spd || 0) > 2.2) V.bearing = l.brg;
  const h = (V.el && V.el.clientHeight) || 300, mb = V.engine === 'mapbox';
  const top = Math.max(0, Math.min(h - 20, Math.round(2 * contactY(h) - h)));   // le centre de la carte = sous les roues
  safe(() => V.map.easeTo({ center: [l.lon, l.lat], bearing: V.bearing, pitch: mb ? 64 : 62, zoom: mb ? 17.6 : 17.8, padding: { top, bottom: 0, left: 0, right: 0 }, duration: now ? 0 : 950, easing: t => t }));
 }
 setInterval(() => { safe(attach); safe(() => follow(false)); }, 1000);
 const r0 = window.render; window.render = function () { const o = r0.apply(this, arguments); safe(attach); return o; };
 document.addEventListener('visibilitychange', () => { if (document.hidden) destroy(); });

 // ---------- Réglage ----------
 function row(p) {
  const v = mode();
  const st = V.ok ? (V.engine === 'mapbox' ? 'Mapbox chargé (bouchons en direct, éclairage ' + ({ day: 'jour', dawn: 'aube', dusk: 'soir', night: 'nuit' }[V.light] || V.light) + ')' : '3D OpenStreetMap chargée')
   : V.failAt && Date.now() - V.failAt < 5 * 60000 ? 'indisponible : ' + esc(V.err) : (v === 'mapbox' && V.mbxFailAt && Date.now() - V.mbxFailAt < 10 * 60000) ? 'Mapbox indisponible (' + esc(V.mbxErr) + '), 3D OpenStreetMap à la place' : v !== 'decor' ? 'en chargement' : '';
  return `<div style="font-size:12px;font-weight:700;letter-spacing:.06em;color:${p.mut};margin:14px 0 4px">VUE DU WIDGET</div>`
   + setRow(p, 'Vue du widget route', 'Décor dessiné (léger, sans réseau) · 3D OpenStreetMap (gratuite) · Mapbox 3D : vrais volumes, monuments en 3D, éclairage selon l’heure et bouchons en direct. Les vues 3D utilisent la 4G et font plus travailler l’autoradio.' + (v !== 'decor' && st ? ' État : ' + st + '.' : ''),
     chipBtn(p, 'v3d793:decor', 'Décor dessiné', v === 'decor') + chipBtn(p, 'v3d793:3d', '3D OpenStreetMap', v === '3d') + chipBtn(p, 'v3d793:mapbox', 'Mapbox 3D', v === 'mapbox'))
   + (v !== 'decor' ? setRow(p, 'Taille de la voiture sur la carte', 'La voiture reste au centre ; ta position GPS est toujours sous ses roues.', [['s', 'Petite'], ['m', 'Moyenne'], ['l', 'Grande']].map(([k, n]) => chipBtn(p, 'v3dcar798:' + k, n, store.get('v3dCar798', 'm') === k)).join('')) : '');
 }
 function install() {
  const c = SETCATS.find(x => x[0] === 'Widgets'), i = c ? c[1].findIndex(s => s[0] === 'Vue voiture et route') : -1; if (i < 0) return;
  const f0 = c[1][i][1]; if (f0.__v793) return;
  const f = p => row(p) + safe(() => f0(p), ''); f.__v793 = true; c[1][i] = ['Vue voiture et route', f];
 }
 install();
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string' && a.startsWith('v3dcar798:')) { store.set('v3dCar798', a.slice(10)); carCss(); follow(true); render(); return; }
  if (a === 'v3d793:3d' || a === 'v3d793:decor' || a === 'v3d793:mapbox') {
   const m = a.slice(7); store.set('view3d793', m); V.failAt = 0; if (m === 'mapbox') V.mbxFailAt = 0; destroy(); render();
   if (m !== 'decor' && !gl(1)) safe(() => toast('Vue 3D impossible : l’autoradio ne gère pas WebGL.'));
   else if (m === 'mapbox' && !gl(2)) safe(() => toast('Mapbox demande WebGL 2, absent sur cet autoradio : 3D OpenStreetMap à la place.'));
   return;
  }
  const r = act0.apply(this, arguments);
  if (typeof a === 'string' && a.startsWith('try750:')) safe(install);
  return r;
 };
 window.View3D793 = { V, attach, follow, destroy, usable, lightPreset, engineWanted, reportLines: () => ['== Vue 3D 7.94 ==', 'Choisie : ' + mode(), 'Moteur : ' + (V.engine || '—') + (V.ok ? ' (chargé)' : ''), 'WebGL 2 : ' + gl(2), 'Mapbox : ' + (V.mbxErr || 'ok'), 'Échecs : ' + V.failed + (V.err ? ' (' + V.err + ')' : '')] };
})();
