/* 7.93 : « Vue 3D réelle » pour le widget route (option, coupée par défaut).
   À la place du décor dessiné : les vraies rues et les vrais immeubles en 3D (OpenStreetMap, cartes OpenFreeMap
   gratuites, sans compte), caméra inclinée derrière la voiture qui suit la position et la direction GPS.
   La voiture, la vitesse, la météo et la limitation restent par-dessus. Retour tout seul au décor dessiné si la
   carte ne charge pas (pas de réseau, WebGL absent). Réglage : Widgets › Vue voiture et route › « Vue du widget ». */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('view3d793', 'Vue 3D réelle (widget route)', 'Les vraies rues et les vrais immeubles en 3D à la place du décor dessiné, si tu la choisis.', '7.93');
 const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
 const V = { map: null, el: null, ok: false, failed: 0, failAt: 0, loadedAt: 0, bearing: 0, notice: 0, err: '' };
 const wanted = () => (!window.Try750 || Try750.on('view3d793')) && store.get('view3d793', 'decor') === '3d';
 const canGL = () => safe(() => { if (!window.maplibregl) return false; const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }, false);
 const usable = () => wanted() && canGL() && !(V.failAt && Date.now() - V.failAt < 5 * 60000);
 const here = () => (typeof loc !== 'undefined' && loc && Number.isFinite(loc.lat)) ? loc : null;
 function fail(why) {
  V.err = String(why || 'carte indisponible').slice(0, 120); V.failAt = Date.now(); V.failed++;
  if (Date.now() - V.notice > 10 * 60000) { V.notice = Date.now(); safe(() => toast('Vue 3D indisponible (' + (navigator.onLine === false ? 'pas de réseau' : 'carte non chargée') + ') : décor dessiné.')); }
  destroy(); safe(() => render());
 }
 function destroy() { safe(() => V.map && V.map.remove()); V.map = null; if (V.el) V.el.remove(); V.el = null; V.ok = false; document.querySelectorAll('#screen canvas[data-road]').forEach(c => { c.style.visibility = ''; }); }
 function create() {
  const l = here(); const el = document.createElement('div'); el.className = 'v3d793'; el.style.cssText = 'position:absolute;inset:0;z-index:0;pointer-events:none';
  const inner = document.createElement('div'); inner.style.cssText = 'position:absolute;inset:0';
  const shade = document.createElement('div'); shade.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.18) 32%,transparent 48%,transparent 82%,rgba(0,0,0,.35))';   // lisibilité de la vitesse et de la météo
  el.appendChild(inner); el.appendChild(shade);
  V.el = el; V.ok = false; V.loadedAt = 0;
  try {
   V.map = new maplibregl.Map({ container: inner, style: V.style || STYLE, center: l ? [l.lon, l.lat] : [7.75, 48.58], zoom: 17.2, pitch: 62, bearing: 0, interactive: false, attributionControl: false, fadeDuration: 0, maxPitch: 70 });
   V.map.on('load', () => { V.ok = true; V.loadedAt = Date.now(); V.failed = 0; follow(true); });
   V.map.on('error', e => { if (!V.ok) fail(e && e.error && e.error.message); });
   setTimeout(() => { if (V.map && !V.ok) fail('délai dépassé'); }, 15000);
  } catch (e) { fail(e && e.message); }
 }
 // Accroche la carte dans le widget route (après chaque rendu de l'écran, le même calque est réutilisé).
 function attach() {
  if (wanted() && !window.maplibregl && !V.loading && window.Perf725 && Perf725.script) { V.loading = true; Perf725.script('lib/maplibre-gl.js').then(() => safe(attach)).catch(() => {}); }
  const box = document.querySelector('#screen [data-roadbox]:not([data-decor721-preview] [data-roadbox])');
  if (!usable() || !box || tab !== 'home') { if (V.el && !document.body.contains(V.el)) destroy(); if (!usable() && V.map) destroy(); return; }
  if (!V.map) create(); if (!V.el) return;
  const cv = box.querySelector('canvas[data-road]');
  if (V.el.parentNode !== box) { if (cv && cv.nextSibling) box.insertBefore(V.el, cv.nextSibling); else box.appendChild(V.el); safe(() => V.map.resize()); }
  if (cv) cv.style.visibility = V.ok ? 'hidden' : '';
  V.el.style.filter = safe(() => roadKind().night, false) ? 'brightness(.55) saturate(.85)' : '';
 }
 // Caméra : derrière la voiture, dans le sens de marche (direction GPS au-dessus de 8 km/h).
 function follow(now) {
  const l = here(); if (!V.map || !V.ok || !l) return;
  if (Number.isFinite(l.brg) && l.brg >= 0 && (l.spd || 0) > 2.2) V.bearing = l.brg;
  const h = (V.el && V.el.clientHeight) || 300;
  safe(() => V.map.easeTo({ center: [l.lon, l.lat], bearing: V.bearing, pitch: 62, zoom: 17.2, padding: { top: Math.round(h * .45), bottom: 0, left: 0, right: 0 }, duration: now ? 0 : 950, easing: t => t }));
 }
 setInterval(() => { safe(attach); safe(() => follow(false)); }, 1000);
 const r0 = window.render; window.render = function () { const o = r0.apply(this, arguments); safe(attach); return o; };
 document.addEventListener('visibilitychange', () => { if (document.hidden) destroy(); });

 // ---------- Réglage ----------
 function row(p) {
  const v = store.get('view3d793', 'decor'), st = V.ok ? 'chargée' : V.failAt && Date.now() - V.failAt < 5 * 60000 ? 'indisponible : ' + esc(V.err) : v === '3d' ? 'en chargement' : '';
  return `<div style="font-size:12px;font-weight:700;letter-spacing:.06em;color:${p.mut};margin:14px 0 4px">VUE DU WIDGET</div>`
   + setRow(p, 'Vue du widget route', 'Décor dessiné (léger, sans réseau) ou Vue 3D réelle : les vraies rues et les vrais immeubles en 3D (OpenStreetMap). La 3D utilise la 4G (quelques Mo par trajet) et fait plus travailler l’autoradio.' + (v === '3d' && st ? ' État : ' + st + '.' : ''), chipBtn(p, 'v3d793:decor', 'Décor dessiné', v !== '3d') + chipBtn(p, 'v3d793:3d', 'Vue 3D réelle', v === '3d'));
 }
 function install() {
  const c = SETCATS.find(x => x[0] === 'Widgets'), i = c ? c[1].findIndex(s => s[0] === 'Vue voiture et route') : -1; if (i < 0) return;
  const f0 = c[1][i][1]; if (f0.__v793) return;
  const f = p => row(p) + safe(() => f0(p), ''); f.__v793 = true; c[1][i] = ['Vue voiture et route', f];
 }
 install();
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'v3d793:3d' || a === 'v3d793:decor') { store.set('view3d793', a.slice(7)); V.failAt = 0; if (a === 'v3d793:decor') destroy(); render(); if (a === 'v3d793:3d' && !canGL()) safe(() => toast('Vue 3D impossible : l’autoradio ne gère pas WebGL.')); return; }
  const r = act0.apply(this, arguments);
  if (typeof a === 'string' && a.startsWith('try750:')) safe(install);
  return r;
 };
 window.View3D793 = { V, attach, follow, destroy, usable, reportLines: () => ['== Vue 3D réelle 7.93 ==', 'Choisie : ' + store.get('view3d793', 'decor'), 'Chargée : ' + V.ok, 'Échecs : ' + V.failed + (V.err ? ' (' + V.err + ')' : '')] };
})();
