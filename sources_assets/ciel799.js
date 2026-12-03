/* 7.99 : ciel, soleil, lune et météo sur la carte 3D du widget route (comme sur le décor dessiné).
   - Derrière la carte (3D OpenStreetMap) : ciel selon la hauteur réelle du soleil (jour, aube, soir, nuit étoilée),
     soleil ou lune à leur vraie place, du bon côté selon la direction où tu roules. Mapbox garde son propre ciel.
   - Devant la carte (les deux) : pluie, bruine, neige, brouillard, vent et éclairs d'après la météo actuelle
     (code météo et vent d'open-meteo). Rien n'est inventé : sans météo, ciel seul. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const D = Math.PI / 180;
 const S = { back: null, front: null, box: null, parts: [], kind: '', flash: 0, stars: null, last: 0, raf: 0 };
 // Météo actuelle (codes WMO) → genre et intensité.
 function meteo() {
  const w = typeof weather !== 'undefined' && weather ? weather : null, c = w ? Number(w.c) : NaN, wind = w ? Number(w.wind) || 0 : 0;
  let kind = 'clair', n = 0;
  if ([45, 48].includes(c)) kind = 'brouillard';
  else if (c >= 51 && c <= 57) { kind = 'pluie'; n = .35; }
  else if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) { kind = 'pluie'; n = [61, 80].includes(c) ? .55 : [63, 66, 81].includes(c) ? .8 : 1; }
  else if ((c >= 71 && c <= 77) || c === 85 || c === 86) { kind = 'neige'; n = [71, 85].includes(c) ? .5 : c === 73 ? .75 : 1; }
  else if (c >= 95) { kind = 'orage'; n = 1; }
  else if (c >= 2 && c <= 3) kind = 'nuages';
  return { kind, n, wind, cloudy: c >= 3 || kind !== 'clair' && kind !== 'nuages' };
 }
 function sunMoon() {
  const l = typeof loc !== 'undefined' && loc && Number.isFinite(loc.lat) ? loc : { lat: 48.58, lon: 7.75 }, d = new Date();
  if (!window.SunCalc) return null;
  const s = SunCalc.getPosition(d, l.lat, l.lon), m = SunCalc.getMoonPosition(d, l.lat, l.lon), f = SunCalc.getMoonIllumination(d);
  const comp = a => (a / D + 180 + 360) % 360;   // azimut SunCalc (depuis le sud) → cap boussole
  return { sunAlt: s.altitude / D, sunAz: comp(s.azimuth), moonAlt: m.altitude / D, moonAz: comp(m.azimuth), phase: f.phase, frac: f.fraction };
 }
 const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
 const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
 // Couleurs du ciel (haut, horizon) selon la hauteur du soleil, grisées par les nuages ou la pluie.
 function skyColors(alt, m) {
  const day = [[64, 140, 222], [190, 222, 247]], gold = [[70, 92, 160], [246, 170, 110]], night = [[8, 14, 34], [28, 42, 78]];
  let top, hor;
  if (alt >= 12) [top, hor] = day;
  else if (alt >= -2) { const t = (alt + 2) / 14; top = mix(gold[0], day[0], t); hor = mix(gold[1], day[1], t); }
  else if (alt >= -10) { const t = (alt + 10) / 8; top = mix(night[0], gold[0], t); hor = mix(night[1], gold[1], t); }
  else [top, hor] = night;
  if (m.kind === 'brouillard') { top = mix(top, [196, 200, 204], .75); hor = mix(hor, [214, 217, 220], .8); }
  else if (m.cloudy) { const g = m.kind === 'orage' ? .7 : .5; top = mix(top, [120, 128, 140], g * (alt > -6 ? 1 : .3)); hor = mix(hor, [165, 172, 182], g * (alt > -6 ? 1 : .3)); }
  return [rgb(top), rgb(hor)];
 }
 // Ligne d'horizon : point de la carte à 4 km devant, projeté à l'écran.
 function horizonY(h) {
  const V = View3D793.V, l = loc;
  return safe(() => { const b = V.bearing * D, dl = 4000 / 111320; const p = V.map.project([l.lon + dl * Math.sin(b) / Math.cos(l.lat * D), l.lat + dl * Math.cos(b)]); return Math.max(8, Math.min(h * .7, p.y)); }, h * .3);
 }
 function canvas(z) { const c = document.createElement('canvas'); c.setAttribute('data-ciel799', z); c.style.cssText = `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:${z === 'back' ? 0 : 2}`; return c; }
 function place(box, V) {
  if (!S.back || !S.back.isConnected || S.box !== box) { S.back = canvas('back'); S.front = canvas('front'); S.box = box; }
  if (S.back.parentNode !== box) box.insertBefore(S.back, V.el);       // derrière la carte
  if (S.front.parentNode !== box) V.el.after(S.front);                  // devant la carte, sous la voiture et les infos
  for (const c of [S.back, S.front]) { const w = Math.round(box.clientWidth * (devicePixelRatio || 1)), h = Math.round(box.clientHeight * (devicePixelRatio || 1)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; S.stars = null; } }
 }
 function drawBack(g, W, H, hy, sm, m, osm) {
  g.clearRect(0, 0, W, H); if (!osm) return;
  const [top, hor] = skyColors(sm ? sm.sunAlt : 30, m), gr = g.createLinearGradient(0, 0, 0, hy);
  gr.addColorStop(0, top); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, W, hy + 2);
  if (!sm) return;
  const night = sm.sunAlt < -6, k = W / 470;
  if (night && !m.cloudy) {   // étoiles fixes
   if (!S.stars) { S.stars = []; let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 70; i++) S.stars.push([r(), r(), r()]); }
   for (const [x, y, b] of S.stars) if (y * hy < hy - 6) { g.fillStyle = `rgba(255,255,255,${.35 + .6 * b})`; g.fillRect(x * W, y * (hy - 6), 1.6 * k, 1.6 * k); }
  }
  const body = (alt, az, draw) => {
   const rel = ((az - View3D793.V.bearing + 540) % 360) - 180; if (Math.abs(rel) > 62 || alt < -3) return;
   draw(W * (.5 + rel / 124), hy - Math.max(0, Math.min(1, (alt + 2) / 45)) * (hy - 16 * k) - 6 * k);
  };
  if (!m.cloudy || m.kind === 'nuages') {
   body(sm.sunAlt, sm.sunAz, (x, y) => { const r = 13 * k, gl = g.createRadialGradient(x, y, r * .3, x, y, r * 3.2); gl.addColorStop(0, 'rgba(255,240,190,.9)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gl; g.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4); g.fillStyle = sm.sunAlt < 6 ? '#ffb15a' : '#fff6d6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
   if (sm.sunAlt < 4) body(sm.moonAlt, sm.moonAz, (x, y) => {   // lune avec sa vraie phase
    const r = 10 * k; g.fillStyle = 'rgba(235,238,250,.95)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    const dx = (sm.phase <= .5 ? -1 : 1) * 2 * r * sm.frac; if (sm.frac < .97) { g.fillStyle = rgb([16, 24, 50]); g.beginPath(); g.arc(x + dx, y, r * 1.02, 0, 7); g.fill(); }
   });
  }
 }
 function particles(m, W, H) {
  const want = m.kind === 'pluie' || m.kind === 'orage' ? Math.round(170 * Math.max(m.n, .4)) : m.kind === 'neige' ? Math.round(120 * m.n) : m.wind >= 30 ? 18 : 0;
  const kind = m.kind === 'orage' ? 'pluie' : m.kind === 'neige' ? 'neige' : m.kind === 'pluie' ? 'pluie' : 'vent';
  if (S.kind !== kind) { S.parts = []; S.kind = kind; }
  while (S.parts.length < want) S.parts.push({ x: Math.random() * W, y: Math.random() * H, v: .6 + Math.random() * .8, s: .5 + Math.random() });
  S.parts.length = Math.min(S.parts.length, want);
  return kind;
 }
 function drawFront(g, W, H, hy, m, dt) {
  g.clearRect(0, 0, W, H);
  const k = W / 470, slant = Math.max(-.6, Math.min(.6, (m.wind - 10) / 50));
  if (m.kind === 'brouillard') {   // voile plus épais vers l'horizon
   const gr = g.createLinearGradient(0, hy - 30 * k, 0, H); gr.addColorStop(0, 'rgba(225,228,232,.92)'); gr.addColorStop(.45, 'rgba(220,224,228,.6)'); gr.addColorStop(1, 'rgba(215,220,225,.25)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  } else if (m.cloudy && m.kind !== 'nuages') { g.fillStyle = 'rgba(40,48,60,.16)'; g.fillRect(0, 0, W, H); }
  const kind = particles(m, W, H), sp = dt / 16;
  g.lineCap = 'round';
  for (const p of S.parts) {
   if (kind === 'pluie') {
    p.y += 15 * k * p.v * sp; p.x += 15 * k * p.v * slant * sp;
    g.strokeStyle = `rgba(210,225,245,${.35 + .3 * p.s})`; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 9 * k * slant * p.v, p.y - 13 * k * p.v); g.stroke();
   } else if (kind === 'neige') {
    p.y += 1.6 * k * p.v * sp; p.x += (Math.sin((p.y + p.s * 50) / (24 * k)) * .6 + slant * 2.2) * k * sp;
    g.fillStyle = `rgba(255,255,255,${.6 + .35 * p.s})`; g.beginPath(); g.arc(p.x, p.y, (1.2 + 1.6 * p.s) * k, 0, 7); g.fill();
   } else {   // vent : traînées rapides
    p.x += 22 * k * p.v * sp * (m.wind / 40); p.y += Math.sin(p.x / (40 * k)) * .4 * k;
    g.strokeStyle = `rgba(255,255,255,${.18 + .2 * p.s})`; g.lineWidth = 1.4 * k; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 34 * k * p.v, p.y - 2 * k); g.stroke();
   }
   if (p.y > H + 20) { p.y = -20 * Math.random(); p.x = Math.random() * W; }
   if (p.x > W + 40) { p.x = -40; p.y = Math.random() * H; } else if (p.x < -40) p.x = W + 40;
  }
  if (m.kind === 'orage') { if (S.flash <= 0 && Math.random() < .004 * sp) S.flash = 9; if (S.flash > 0) { g.fillStyle = `rgba(235,240,255,${.06 * S.flash})`; g.fillRect(0, 0, W, H); S.flash -= sp; } }
 }
 function frame(t) {
  S.raf = 0;
  const V = safe(() => View3D793.V, null), box = V && V.el && V.el.parentNode;
  if (!V || !V.ok || !box || !box.isConnected || document.hidden || (typeof tab !== 'undefined' && tab !== 'home')) { if (S.back) { S.back.remove(); S.front.remove(); S.back = S.front = null; } S.loop = setTimeout(() => request(), 1000); return; }
  const dt = Math.min(64, S.last ? t - S.last : 16); S.last = t;
  place(box, V);
  const W = S.back.width, H = S.back.height, ratio = H / box.clientHeight, hy = horizonY(box.clientHeight) * ratio, m = meteo(), sm = sunMoon();
  drawBack(S.back.getContext('2d'), W, H, hy, sm, m, V.engine !== 'mapbox');
  drawFront(S.front.getContext('2d'), W, H, hy, m, dt);
  const busy = S.parts.length || m.kind === 'orage';
  if (busy) request(); else S.loop = setTimeout(() => request(), 1000);   // sans pluie ni neige : une image par seconde suffit
 }
 function request() { if (!S.raf) S.raf = requestAnimationFrame(frame); }
 request();
 window.Ciel799 = { meteo, sunMoon, skyColors, S, frame };
})();
