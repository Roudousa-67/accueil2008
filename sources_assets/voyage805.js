/* 8.05 (2/3) : carnet de voyage, guide du coin (Wikipédia), péage ou nationale, parkings proches.
   Trajets › Voyages regroupe : Mes voyages · Mes endroits · Péage ou pas. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const NV = () => window.Nouveau805;
 const P = () => safe(() => curP, null) || palette();
 const DAY = 86400000;
 const box = (p, extra) => `background:${p.card2};border-radius:16px;padding:16px 18px;${extra || ''}`;
 const dateFr = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
 const dShort = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
 const kmTxt = k => (k < 10 ? (Math.round(k * 10) / 10).toString().replace('.', ',') : Math.round(k).toLocaleString('fr-FR')) + ' km';
 const hm = min => { min = Math.round(min); return min >= 60 ? Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0') : min + ' min'; };
 const eur = n => (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
 const here = () => { const l = safe(() => loc, null); return l && Number.isFinite(l.lat) && Number.isFinite(l.lon) ? l : null; };
 const speed = () => safe(() => curSpeed().v, null) ?? safe(() => (loc.spd || 0) * 3.6, 0);
 const acts = {};
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string') { const m = a.match(/^([a-z]+805):(.*)$/); if (m && acts[m[1]]) { safe(() => acts[m[1]](m[2])); return; } }
  return act0.apply(this, arguments);
 };
 const after = [];
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); after.forEach(f => safe(f)); return o; };
 const openWaze = (lat, lon) => { if (!A || !A.openUrl(`https://waze.com/ul?ll=${lat},${lon}&navigate=yes`)) toast('Waze introuvable'); };

 // ---- Envoi vers les téléphones des passagers (même boîte aux lettres que les jeux) ----
 function phoneTopic() { const G = safe(() => Games751.G.phone, null); return G && G.topic && Date.now() < G.until ? G.topic : ''; }
 function carPost(obj) {
  const t = phoneTopic(); if (!t || typeof fetch !== 'function') return false;
  safe(() => fetch('https://ntfy.sh/' + t, { method: 'POST', body: JSON.stringify(Object.assign({ from: 'car', at: Date.now() }, obj)) }).catch(() => {}));
  return true;
 }
 window.CarPost805 = carPost;

 // ======================= Sous-onglet Trajets › Voyages =======================
 const S = { view: store.get('voySub805', 'voyages'), open: null, toll: null, tollBusy: false };
 if (typeof tripSubs !== 'undefined' && !tripSubs.some(x => x[0] === 'voyages')) tripSubs.push(['voyages', 'Voyages']);
 const VIEWS = [['voyages', '🧳 Mes voyages'], ['endroits', '⭐ Mes endroits'], ['peage', '🛣 Péage ou pas']];
 const pt0 = window.pageTrips;
 window.pageTrips = function (p) {
  if (tripSub !== 'voyages') return pt0.apply(this, arguments);
  const body = S.view === 'endroits' ? safe(() => NV().placesPage(p), '') : S.view === 'peage' ? tollPage(p) : S.open ? voyageDetail(p, S.open) : voyagesPage(p);
  return pageFrame(p, `<div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">${VIEWS.map(([k, l]) => chipBtn(p, 'voy805:view:' + k, l, S.view === k)).join('')}</div><div class="scroll" style="flex:1;min-height:0;padding:2px 2px 20px">${body}</div>`);
 };
 acts.voy805 = a => {
  const [op, v] = a.split(':');
  if (op === 'view') { S.view = v; S.open = null; store.set('voySub805', v); tab = 'trips'; tripSub = 'voyages'; render(); return; }
  if (op === 'open') { S.open = v; render(); return; }
  if (op === 'back') { S.open = null; render(); return; }
  if (op === 'start') { store.set('voyNow805', { t0: Date.now(), name: '' }); toast('🧳 Bon voyage ! Tout ce que tu fais jusqu’au retour va dans le carnet.'); render(); return; }
  if (op === 'stop') { const n = store.get('voyNow805', null); if (n) { const l = store.get('voyMan805', []); l.unshift({ t0: n.t0, t1: Date.now(), name: n.name || '' }); store.set('voyMan805', l.slice(0, 100)); } store.set('voyNow805', null); toast('Voyage rangé dans le carnet.'); render(); return; }
  if (op === 'share') { shareVoyage(v); return; }
  if (op === 'hide') { const h = store.get('voyHide805', []); h.push(v); store.set('voyHide805', h); S.open = null; render(); return; }
 };

 // ---- Détection des voyages ----
 // Un voyage = des trajets qui t'emmènent à plus de 60 km de chez toi, enchaînés sans pause de plus de 2 jours,
 // ou un voyage que tu as démarré toi-même (bouton « Je pars en voyage »).
 function endpoints(t) {
  const c = store.get('voyEnds805', {}); if (c[t.id]) return c[t.id];
  const pts = safe(() => trkLoad(t.id), []); if (!pts.length) return null;
  const a = pts[0], b = pts[pts.length - 1], v = [+a[0].toFixed(3), +a[1].toFixed(3), +b[0].toFixed(3), +b[1].toFixed(3)];
  c[t.id] = v; const keys = Object.keys(c); if (keys.length > 800) keys.slice(0, keys.length - 800).forEach(k => delete c[k]);
  store.set('voyEnds805', c); return v;
 }
 function home() {
  const fixed = store.get('home805', null); if (fixed) return fixed;
  const cnt = {}; safe(() => trkIndex(), []).slice(-300).forEach(t => { const e = endpoints(t); if (!e) return; [[e[0], e[1]], [e[2], e[3]]].forEach(([la, lo]) => { const k = (Math.round(la * 50) / 50) + ',' + (Math.round(lo * 50) / 50); cnt[k] = (cnt[k] || 0) + 1; }); });
  const best = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]; if (!best) return null;
  const [la, lo] = best[0].split(',').map(Number); return { lat: la, lon: lo };
 }
 function voyages() {
  const trips = safe(() => trkIndex(), []).slice().sort((a, b) => a.t0 - b.t0), H = home(), hide = store.get('voyHide805', []);
  const far = t => { const e = endpoints(t); if (!e || !H) return false; return Math.max(hav(H.lat, H.lon, e[0], e[1]), hav(H.lat, H.lon, e[2], e[3])) > 60; };
  const out = []; let cur = null;
  for (const t of trips) {
   if (far(t)) { if (cur && t.t0 - cur.t1 < 2 * DAY) { cur.trips.push(t); cur.t1 = t.t1 || t.t0; } else { cur = { t0: t.t0, t1: t.t1 || t.t0, trips: [t], auto: true }; out.push(cur); } }
  }
  const man = store.get('voyMan805', []).concat(store.get('voyNow805', null) ? [Object.assign({ now: true, t1: Date.now() }, store.get('voyNow805'))] : []);
  man.forEach(m => { out.push({ t0: m.t0, t1: m.t1, name: m.name, trips: trips.filter(t => t.t0 >= m.t0 && t.t0 <= m.t1), now: !!m.now }); });
  const res = out.filter(v => v.trips.length && (v.trips.reduce((a, t) => a + (t.km || 0), 0) >= 100 || !v.auto)).map(v => Object.assign(v, { id: 'v' + v.t0.toString(36) }));
  // Un voyage automatique inclus dans un voyage manuel disparaît.
  return res.filter(v => !(v.auto && res.some(m => !m.auto && m.t0 <= v.t0 && m.t1 >= v.t1))).filter(v => !hide.includes(v.id)).sort((a, b) => b.t0 - a.t0);
 }
 function summary(v) {
  const km = v.trips.reduce((a, t) => a + (t.km || 0), 0), dur = v.trips.reduce((a, t) => a + Math.max(0, (t.t1 || t.t0) - t.t0), 0);
  const fills = safe(() => store.get('fuelLog', []), []).filter(f => f.t >= v.t0 - 3600000 && f.t <= v.t1 + 3600000);
  const fuel = fills.reduce((a, f) => a + (Number(f.e) || 0), 0), est = fuel ? 0 : km * (safe(() => fuelCons(), 6.5) || 6.5) / 100 * (safe(() => fuelPrice(), 1.85) || 1.85);
  const towns = []; v.trips.forEach(t => [t.from, t.to].forEach(s => { const c = String(s || '').split(',').pop().trim(); if (c && !towns.includes(c)) towns.push(c); }));
  const seen = store.get('guideLog805', []).filter(g => g.t >= v.t0 && g.t <= v.t1);
  const places = safe(() => NV().places(), []).filter(x => x.at >= v.t0 && x.at <= v.t1);
  const days = Math.max(1, Math.round((new Date(v.t1).setHours(0, 0, 0, 0) - new Date(v.t0).setHours(0, 0, 0, 0)) / DAY) + 1);
  const far = (() => { const H = home(); let best = null; if (!H) return null; v.trips.forEach(t => { const e = endpoints(t); if (!e) return; const d = hav(H.lat, H.lon, e[2], e[3]); if (!best || d > best.d) best = { d, name: String(t.to || '').split(',').pop().trim() }; }); return best; })();
  const name = v.name || (far && far.name ? 'Voyage à ' + far.name : 'Voyage du ' + dShort(v.t0));
  return { km, dur, fuel, est, towns, seen, places, days, far, name, fills: fills.length };
 }
 function mapSvg(v, w, h, p) {
  const lines = v.trips.map(t => safe(() => trkLoad(t.id), [])).filter(x => x.length > 1);
  if (!lines.length) return `<div style="height:${h}px;display:flex;align-items:center;justify-content:center;color:${p.mut};background:#0002;border-radius:12px">Pas de tracé</div>`;
  let a = 90, b = -90, c = 180, d = -180; lines.forEach(l => l.forEach(([la, lo]) => { a = Math.min(a, la); b = Math.max(b, la); c = Math.min(c, lo); d = Math.max(d, lo); }));
  const k = Math.cos((a + b) / 2 * Math.PI / 180), sx = (d - c) * k || 1e-4, sy = (b - a) || 1e-4, s = Math.min((w - 24) / sx, (h - 24) / sy);
  const X = lo => 12 + ((lo - c) * k) * s + ((w - 24) - sx * s) / 2, Y = la => 12 + (b - la) * s + ((h - 24) - sy * s) / 2;
  const step = l => l.filter((_, i) => i % Math.max(1, Math.floor(l.length / 300)) === 0 || i === l.length - 1);
  const pois = summary(v).seen.concat(safe(() => NV().places(), []).filter(x => x.at >= v.t0 && x.at <= v.t1)).filter(g => Number.isFinite(g.lat));
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" style="background:${p.light ? '#e8eef5' : '#0e1a2e'};border-radius:12px;display:block">${lines.map(l => `<polyline fill="none" stroke="${p.acc}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${step(l).map(([la, lo]) => X(lo).toFixed(1) + ',' + Y(la).toFixed(1)).join(' ')}"/>`).join('')}
   ${pois.map(g => `<circle cx="${X(g.lon).toFixed(1)}" cy="${Y(g.lat).toFixed(1)}" r="5" fill="#FFD34D" stroke="#000" stroke-width="1"/>`).join('')}
   <circle cx="${X(lines[0][0][1]).toFixed(1)}" cy="${Y(lines[0][0][0]).toFixed(1)}" r="6" fill="#34C759"/></svg>`;
 }
 function voyagesPage(p) {
  const now = store.get('voyNow805', null), list = voyages();
  const head = `<div style="${box(p, 'display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px')}"><div><b style="font-size:20px">🧳 Carnet de voyage</b><div style="font-size:14px;color:${p.mut};margin-top:4px">Fait tout seul dès que tu pars à plus de 60 km de chez toi : trajets, villes, lieux vus, pleins, endroits ⭐.</div></div>${now ? chipBtn(p, 'voy805:stop', '🏁 Fin du voyage', true) : chipBtn(p, 'voy805:start', 'Je pars en voyage')}</div>`;
  if (!list.length) return head + `<div style="${box(p)};color:${p.mut};font-size:16px">Pas encore de voyage. Ton premier apparaîtra ici après un trajet à plus de 60 km de chez toi (au moins 100 km au total).</div>`;
  return head + `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px">${list.slice(0, 30).map(v => { const s = summary(v);
   return `<button data-act="voy805:open:${v.id}" style="${box(p, 'text-align:left;color:inherit;display:block')}">${mapSvg(v, 330, 130, p)}<div style="font-size:18px;font-weight:800;margin-top:10px">${esc(s.name)}${v.now ? ' <span style="font-size:12px;color:#34C759">· en cours</span>' : ''}</div><div style="font-size:13.5px;color:${p.mut};margin-top:4px">${dShort(v.t0)}${s.days > 1 ? ' → ' + dShort(v.t1) + ' · ' + s.days + ' jours' : ''} · ${kmTxt(s.km)} · ${s.towns.length} ville${s.towns.length > 1 ? 's' : ''}${s.seen.length ? ' · ' + s.seen.length + ' lieu' + (s.seen.length > 1 ? 'x' : '') + ' vu' + (s.seen.length > 1 ? 's' : '') : ''}</div></button>`; }).join('')}</div>`;
 }
 const find = id => voyages().find(v => v.id === id);
 function voyageDetail(p, id) {
  const v = find(id); if (!v) { S.open = null; return voyagesPage(p); }
  const s = summary(v), cell = (t, val) => `<div style="${box(p, 'flex:1;min-width:150px;padding:12px 14px')}"><div style="font-size:12.5px;color:${p.mut}">${t}</div><div style="font-size:21px;font-weight:800;margin-top:3px">${val}</div></div>`;
  return `<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap">${chipBtn(p, 'voy805:back', '← Tous les voyages')}<b style="font-size:22px;flex:1">${esc(s.name)}</b>${chipBtn(p, 'voy805:share:' + id, '📱 Garder sur mon téléphone', true)}${chipBtn(p, 'voy805:hide:' + id, 'Retirer')}</div>
   <div style="display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:12px"><div style="min-width:0">${mapSvg(v, 560, 330, p)}</div><div style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:10px;flex-wrap:wrap">${cell('Distance', kmTxt(s.km))}${cell('Au volant', hm(s.dur / 60000))}</div><div style="display:flex;gap:10px;flex-wrap:wrap">${cell(s.fuel ? 'Carburant (' + s.fills + ' plein' + (s.fills > 1 ? 's' : '') + ')' : 'Carburant (estimé)', eur(s.fuel || s.est))}${cell('Le plus loin', s.far ? kmTxt(s.far.d) : '—')}</div>
   <div style="${box(p, 'padding:12px 14px')}"><div style="font-size:12.5px;color:${p.mut}">Villes traversées</div><div style="font-size:15px;margin-top:4px;line-height:1.5">${esc(s.towns.slice(0, 20).join(' · ')) || '—'}</div></div></div></div>
   ${s.seen.length || s.places.length ? `<div style="${box(p, 'margin-top:12px')}"><b>Lieux croisés</b>${s.seen.map(g => `<div style="padding:8px 0;border-bottom:1px solid #ffffff12"><b>${esc(g.title)}</b> <span style="color:${p.mut};font-size:13px">· ${dShort(g.t)}</span><div style="font-size:13.5px;color:${p.mut};margin-top:2px">${esc(String(g.extract || '').slice(0, 160))}${String(g.extract || '').length > 160 ? '…' : ''}</div></div>`).join('')}${s.places.map(x => `<div style="padding:8px 0;border-bottom:1px solid #ffffff12">⭐ <b>${esc(x.name)}</b> <span style="color:${p.mut};font-size:13px">· ${dShort(x.at)}</span></div>`).join('')}</div>` : ''}
   <div style="${box(p, 'margin-top:12px')}"><b>Jour par jour</b>${v.trips.map(t => `<div style="display:flex;gap:12px;padding:7px 0;border-bottom:1px solid #ffffff12;font-size:14.5px"><span style="width:120px;color:${p.mut}">${new Date(t.t0).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} ${new Date(t.t0).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span><span style="flex:1">${esc(t.from || '?')} → ${esc(t.to || '?')}</span><span>${kmTxt(t.km || 0)}</span></div>`).join('')}</div>`;
 }
 function shareVoyage(id) {
  const v = find(id); if (!v) return; const s = summary(v), p = { light: true, acc: '#1f6fd1', mut: '#667' };
  const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(s.name)}</title><body style="font-family:sans-serif;max-width:760px;margin:auto;padding:16px;color:#123"><h1 style="margin:0 0 4px">${esc(s.name)}</h1><p style="color:#667;margin:0 0 12px">${dateFr(v.t0)}${s.days > 1 ? ' → ' + dateFr(v.t1) : ''} · ${kmTxt(s.km)} · ${hm(s.dur / 60000)} au volant · carburant ${eur(s.fuel || s.est)}${s.fuel ? '' : ' (estimé)'}</p>${mapSvg(v, 720, 420, p)}<h2>Villes</h2><p>${esc(s.towns.join(' · '))}</p>${s.seen.length ? '<h2>Lieux croisés</h2>' + s.seen.map(g => `<p><b>${esc(g.title)}</b><br>${esc(g.extract || '')}</p>`).join('') : ''}<h2>Trajets</h2>${v.trips.map(t => `<p>${new Date(t.t0).toLocaleString('fr-FR')} — ${esc(t.from || '?')} → ${esc(t.to || '?')} (${kmTxt(t.km || 0)})</p>`).join('')}<p style="color:#889;font-size:12px">Carnet de voyage · Accueil 2008 GT</p></body></html>`;
  const name = 'voyage-' + new Date(v.t0).toISOString().slice(0, 10) + '.html';
  const r = safe(() => Transfer738.saveText(name, 'text/html', html), null);
  if (r === false || r && r.ok === false) { toast('Impossible de préparer le fichier.'); return; }
  safe(() => Transfer738.showQR(name));
 }

 // ======================= Guide du coin (Wikipédia) =======================
 const G = { last: null, at: 0, busy: false, card: null, shownAt: 0, list: [], listAt: 0 };
 const gOn = () => store.get('guide805', true) !== false;
 const gEvery = () => Math.max(3, Number(store.get('guideEvery805', 10)) || 10);   // minutes entre deux cartes
 const gMaxSpeed = () => Number(store.get('guideMaxSpeed805', 110)) || 110;
 async function guideTick() {
  if (!gOn() || G.busy || safe(() => NV().pret().on, false)) return;
  const l = here(); if (!l) return;
  if (G.card && Date.now() - G.shownAt > 20000) { G.card = null; render(); }
  if (G.card || Date.now() - G.at < gEvery() * 60000) return;
  if (speed() > gMaxSpeed()) return;
  G.busy = true;
  try {
   if (!G.last || hav(G.last.lat, G.last.lon, l.lat, l.lon) > 3 || Date.now() - G.listAt > 30 * 60000) {
    const r = await getJSON(`https://fr.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${l.lat.toFixed(4)}|${l.lon.toFixed(4)}&gsradius=10000&gslimit=20&gsnamespace=0&format=json`, 15000);
    G.list = safe(() => r.query.geosearch, []).filter(x => !/^(Liste|Gare de|Arrêt|Ligne)\b/.test(x.title)); G.last = { lat: l.lat, lon: l.lon }; G.listAt = Date.now();
   }
   const seen = store.get('guideSeen805', {}), now = Date.now();
   const pick = G.list.filter(x => !(seen[x.pageid] && now - seen[x.pageid] < 30 * DAY)).sort((a, b) => a.dist - b.dist)[0];
   if (!pick) return;
   const s = await getJSON('https://fr.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(pick.title.replace(/ /g, '_')), 15000);
   if (!s || !s.extract || s.type === 'disambiguation') { seen[pick.pageid] = now; store.set('guideSeen805', seen); return; }
   const ext = String(s.extract).replace(/\s+/g, ' ').trim(), first = (ext.match(/^.{40,260}?[.!?](\s|$)/) || [ext.slice(0, 220)])[0].trim();
   seen[pick.pageid] = now; const keys = Object.keys(seen); if (keys.length > 2000) keys.slice(0, 500).forEach(k => delete seen[k]); store.set('guideSeen805', seen);
   G.card = { title: s.title || pick.title, text: first, full: ext, lat: pick.lat, lon: pick.lon, dist: pick.dist, url: safe(() => s.content_urls.mobile.page, '') };
   G.shownAt = now; G.at = now;
   const log = store.get('guideLog805', []); log.unshift({ t: now, title: G.card.title, extract: first, lat: pick.lat, lon: pick.lon }); store.set('guideLog805', log.slice(0, 400));
   carPost({ type: 'coin', title: G.card.title, text: ext.slice(0, 900), dist: pick.dist, url: G.card.url });
   render();
  } catch (e) { G.at = Date.now() - gEvery() * 60000 + 120000; } finally { G.busy = false; }
 }
 setInterval(() => safe(guideTick), 15000); setTimeout(() => safe(guideTick), 20000);
 after.push(() => {
  if (!G.card || typeof tab === 'undefined' || tab !== 'home') return;
  if (speed() > gMaxSpeed()) return;
  const rb = document.querySelector('#screen [data-roadbox]'); if (!rb || rb.querySelector('[data-guide805]')) return;
  if (getComputedStyle(rb).position === 'static') rb.style.position = 'relative';
  const d = G.card.dist < 1000 ? Math.round(G.card.dist / 10) * 10 + ' m' : (G.card.dist / 1000).toFixed(1).replace('.', ',') + ' km';
  rb.insertAdjacentHTML('beforeend', `<div data-guide805 data-act="guide805:open" style="position:absolute;left:3%;right:64px;bottom:10px;z-index:8;background:#0b1630e6;color:#fff;border:1px solid #ffffff30;border-radius:14px;padding:9px 12px;font-family:Inter,sans-serif;box-shadow:0 6px 20px #0008"><div style="display:flex;gap:8px;align-items:baseline"><span style="font-size:11px;font-weight:700;color:#8fd3ff;letter-spacing:.04em">📍 LE COIN · ${d}</span><b style="font-size:14px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(G.card.title)}</b><span data-act="guide805:close" style="font-size:16px;padding:0 4px;opacity:.7">✕</span></div><div style="font-size:12.5px;line-height:1.35;margin-top:3px;max-height:3.9em;overflow:hidden;opacity:.92">${esc(G.card.text)}</div></div>`);
 });
 acts.guide805 = a => {
  const [op] = a.split(':');
  if (op === 'close') { G.card = null; render(); return; }
  if (op === 'open' && G.card) {
   const p = P(), c = G.card, ov = document.createElement('div'); ov.setAttribute('data-guidebox805', '');
   ov.style.cssText = 'position:absolute;inset:0;z-index:4100;background:#000a;display:flex;align-items:center;justify-content:center';
   ov.innerHTML = `<div style="width:min(760px,92%);max-height:86%;overflow:auto;background:${hex7(p.card)};color:${p.txt};border-radius:22px;padding:24px;font-family:Inter,sans-serif"><div style="font-size:13px;color:${p.mut}">📍 Le coin · Wikipédia</div><div style="font-size:26px;font-weight:800;margin:4px 0 12px">${esc(c.title)}</div><div style="font-size:17px;line-height:1.55">${esc(safe(() => moving(), false) ? c.text : c.full)}</div><div style="display:flex;gap:10px;margin-top:16px">${chipBtn(p, 'guide805:go', 'Y aller avec Waze', true)}${chipBtn(p, 'guide805:x', 'Fermer')}</div></div>`;
   ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
   const s = document.getElementById('screen'); if (s) s.appendChild(ov); return;
  }
  if (op === 'go' && G.card) { openWaze(G.card.lat, G.card.lon); }
  if (op === 'go' || op === 'x') { document.querySelectorAll('[data-guidebox805]').forEach(e => e.remove()); }
 };
 const guideRows = p => setRow(p, 'Guide du coin', 'Une petite carte en bas du widget route raconte un lieu proche (château, village, musée…) d’après Wikipédia. Elle reste 20 secondes et va dans ton carnet de voyage.', togBtn(p, 'gset805:on', gOn()))
  + setRow(p, 'Une carte au plus toutes les', '', [5, 10, 20, 30].map(m => chipBtn(p, 'gset805:every:' + m, m + ' min', gEvery() === m)).join(''))
  + setRow(p, 'Cacher au-dessus de', 'Pas de lecture à grande vitesse.', [90, 110, 130].map(m => chipBtn(p, 'gset805:max:' + m, m + ' km/h', gMaxSpeed() === m)).join(''))
  + setRow(p, 'Aussi sur les téléphones des passagers', 'Onglet « Le coin » de la page des jeux (Jeux › Sur les téléphones).', '');
 acts.gset805 = a => { const [op, v] = a.split(':'); if (op === 'on') store.set('guide805', !gOn()); if (op === 'every') store.set('guideEvery805', +v); if (op === 'max') store.set('guideMaxSpeed805', +v); render(); };
 safe(() => NV().addPage('Widgets', 'Guide du coin', guideRows));

 // ======================= Péage ou nationale ? =======================
 const tKey = () => String(store.get('tomtomKey740', '') || '').trim();
 const tollRate = () => Number(String(store.get('toll740Rate', 0.10)).replace(',', '.')) || 0.10;
 async function route(from, to, avoid) {
  const u = `https://api.tomtom.com/routing/1/calculateRoute/${from.lat},${from.lon}:${to.lat},${to.lon}/json?key=${encodeURIComponent(tKey())}&traffic=true&travelMode=car&routeType=fastest&sectionType=tollRoad${avoid ? '&avoid=tollRoads' : ''}`;
  const r = await getJSON(u, 20000), rt = r.routes && r.routes[0]; if (!rt) throw new Error('aucun itinéraire');
  const pts = (rt.legs || []).flatMap(l => l.points || []);
  let toll = 0; (rt.sections || []).filter(s => s.sectionType === 'TOLL_ROAD').forEach(s => { for (let i = s.startPointIndex; i < s.endPointIndex && i + 1 < pts.length; i++) toll += hav(pts[i].latitude, pts[i].longitude, pts[i + 1].latitude, pts[i + 1].longitude); });
  return { km: rt.summary.lengthInMeters / 1000, min: rt.summary.travelTimeInSeconds / 60, late: (rt.summary.trafficDelayInSeconds || 0) / 60, toll };
 }
 async function geocode(q) {
  const l = here(), u = `https://api.tomtom.com/search/2/geocode/${encodeURIComponent(q)}.json?key=${encodeURIComponent(tKey())}&limit=1&language=fr-FR&countrySet=FR,DE,CH,LU,BE${l ? `&lat=${l.lat}&lon=${l.lon}` : ''}`;
  const r = await getJSON(u, 15000), x = r.results && r.results[0]; if (!x) throw new Error('adresse introuvable');
  return { lat: x.position.lat, lon: x.position.lon, label: x.address && x.address.freeformAddress || q };
 }
 async function compare(q, pos) {
  if (S.tollBusy) return; if (!tKey()) { toast('Il faut la clé TomTom (Réglages › GPS et Waze).'); return; }
  const l = here(); if (!l) { toast('Position GPS pas encore connue.'); return; }
  S.tollBusy = true; S.toll = { q, busy: true }; render();
  try {
   const to = pos || await geocode(q), [a, b] = await Promise.all([route(l, to, false), route(l, to, true)]);
   const cons = safe(() => fuelCons(), 6.5) || 6.5, price = safe(() => fuelPrice(), 1.85) || 1.85;
   S.toll = { q, to, a, b, fuelA: a.km * cons / 100 * price, fuelB: b.km * cons / 100 * price, tollA: a.toll * tollRate(), at: Date.now() };
   const h = store.get('tollHist805', []).filter(x => x.label !== to.label); h.unshift({ label: to.label, lat: to.lat, lon: to.lon }); store.set('tollHist805', h.slice(0, 6));
  } catch (e) { S.toll = { q, err: String(e && e.message || e).slice(0, 140) }; }
  finally { S.tollBusy = false; render(); }
 }
 function tollPage(p) {
  const r = S.toll, st = safe(() => moving(), false);
  const quick = [['🏠 Maison', store.get('addrHome', '')], ['💼 Travail', store.get('addrWork', '')]].filter(x => x[1]);
  const hist = store.get('tollHist805', []), pl = safe(() => NV().places(), []).slice(0, 4);
  let res = '';
  if (r && r.busy) res = `<div style="${box(p)};font-size:17px">Calcul des deux itinéraires…</div>`;
  else if (r && r.err) res = `<div style="${box(p)};color:#FF8A80">Calcul impossible : ${esc(r.err)}</div>`;
  else if (r && r.a) {
   const same = r.a.toll < 1 || Math.abs(r.a.min - r.b.min) < 1 && Math.abs(r.a.km - r.b.km) < 1;
   const gain = r.b.min - r.a.min, extra = r.tollA + r.fuelA - r.fuelB, perH = gain > 1 ? extra / (gain / 60) : null;
   const col = (t, x, f, tl, best) => `<div style="${box(p, `flex:1;min-width:260px;${best ? 'outline:3px solid ' + p.acc : ''}`)}"><div style="font-size:15px;color:${p.mut}">${t}</div><div style="font-size:34px;font-weight:800;margin:6px 0">${hm(x.min)}</div><div style="font-size:15px;line-height:1.6">${kmTxt(x.km)}${x.late >= 1 ? ' · dont ' + hm(x.late) + ' de bouchons' : ''}<br>Carburant ≈ ${eur(f)}${tl != null ? '<br>Péage ≈ ' + eur(tl) + ' <span style="color:' + p.mut + ';font-size:13px">(' + kmTxt(x.toll) + ' payants)</span>' : ''}<br><b>Total ≈ ${eur(f + (tl || 0))}</b></div></div>`;
   const verdict = same ? 'Les deux trajets sont pareils : pas de péage sur la route la plus rapide.' : gain <= 2 ? `Le péage ne fait presque rien gagner (${hm(Math.max(0, gain))}) : prends la nationale, tu économises ${eur(Math.max(0, extra))}.` : `Le péage te fait gagner ${hm(gain)} pour ${eur(Math.max(0, extra))} de plus${perH ? ', soit ' + eur(perH) + ' par heure gagnée' : ''}.`;
   res = `<div style="font-size:15px;color:${p.mut};margin-bottom:8px">Vers ${esc(r.to.label)}</div><div style="${box(p, 'font-size:19px;font-weight:700;margin-bottom:12px;line-height:1.4')}">${verdict}</div><div style="display:flex;gap:12px;flex-wrap:wrap">${col('🛣 Par l’autoroute (route la plus rapide)', r.a, r.fuelA, r.tollA, !same && gain > 2)}${same ? '' : col('🌳 Sans péage', r.b, r.fuelB, null, gain <= 2)}</div>
    <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">${chipBtn(p, 'toll805:go', 'Lancer Waze', true)}</div>
    <div style="font-size:12.5px;color:${p.mut};margin-top:10px;line-height:1.5">Temps et distances : TomTom avec le trafic actuel. Péage : estimation à ${String(tollRate()).replace('.', ',')} €/km payant (réglable dans Réglages › Carburant et tickets), pas le tarif exact de la société d’autoroute. Pour la route sans péage dans Waze : Paramètres › Navigation › « Éviter les routes à péage ».</div>`;
  }
  return `<div style="${box(p, 'margin-bottom:12px')}"><b style="font-size:20px">🛣 Péage ou nationale ?</b><div style="font-size:14px;color:${p.mut};margin:4px 0 12px">Compare le temps et le prix des deux routes avant de partir.</div>
   ${st ? `<div style="color:${p.mut}">Choisis une destination enregistrée (saisie au clavier à l’arrêt).</div>` : `<div style="display:flex;gap:10px;flex-wrap:wrap"><input id="tollQ805" placeholder="Où vas-tu ? (ville ou adresse)" value="${esc(r && r.q || '')}" style="flex:1;min-width:260px;height:48px;border-radius:12px;border:1px solid #fff3;background:${p.card};color:${p.txt};padding:0 14px;font-size:17px">${chipBtn(p, 'toll805:calc', 'Comparer', true)}</div>`}
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${quick.map((x, i) => chipBtn(p, 'toll805:quick:' + i, x[0])).join('')}${hist.map((x, i) => chipBtn(p, 'toll805:hist:' + i, esc(x.label.slice(0, 28)))).join('')}${pl.map((x, i) => chipBtn(p, 'toll805:pl:' + i, '⭐ ' + esc(x.name.slice(0, 22)))).join('')}</div></div>${res}`;
 }
 acts.toll805 = a => {
  const [op, i] = a.split(':');
  if (op === 'calc') { const q = safe(() => document.getElementById('tollQ805').value.trim(), ''); if (q) compare(q); else toast('Écris une destination.'); return; }
  if (op === 'quick') { const q = [store.get('addrHome', ''), store.get('addrWork', '')].filter(Boolean)[+i]; if (q) compare(q); return; }
  if (op === 'hist') { const h = store.get('tollHist805', [])[+i]; if (h) compare(h.label, h); return; }
  if (op === 'pl') { const x = safe(() => NV().places()[+i], null); if (x) compare(x.name, { lat: x.lat, lon: x.lon, label: x.name }); return; }
  if (op === 'go' && S.toll && S.toll.to) openWaze(S.toll.to.lat, S.toll.to.lon);
 };
 document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'tollQ805') act('toll805:calc'); });

 // ======================= Parkings proches =======================
 const K = { list: [], at: 0, from: null, busy: false, occ: {}, occAt: 0, hideUntil: 0, show: false };
 const pkOn = () => store.get('parking805', true) !== false;
 const nearSxb = l => hav(l.lat, l.lon, 48.583, 7.746) < 25;
 const pick = (o, re) => { for (const k of Object.keys(o || {})) if (re.test(k) && o[k] != null && o[k] !== '') return o[k]; return null; };
 const normName = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^parking\s+(de\s+la\s+|du\s+|des\s+|de\s+l'|de\s+)?/, '').replace(/[^a-z0-9]+/g, ' ').trim();
 async function loadOsm(l) {
  const q = `[out:json][timeout:20];(node["amenity"="parking"]["access"!="private"](around:1500,${l.lat},${l.lon});way["amenity"="parking"]["access"!="private"](around:1500,${l.lat},${l.lon}););out center tags 60;`;
  const r = await getJSON('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q), 25000);
  return (r.elements || []).map(e => { const t = e.tags || {}, la = e.lat || e.center && e.center.lat, lo = e.lon || e.center && e.center.lon;
   return { name: t.name || (t.parking === 'underground' ? 'Parking souterrain' : t.parking === 'multi-storey' ? 'Parking à étages' : 'Parking'), lat: la, lon: lo, cap: +t.capacity || null, fee: t.fee === 'no' ? 'gratuit' : t.fee === 'yes' ? 'payant' : '', kind: t.parking || 'surface', named: !!t.name };
  }).filter(x => Number.isFinite(x.lat));
 }
 async function loadOcc() {
  // Eurométropole de Strasbourg : occupation des parkings en temps réel (mise à jour toutes les 3 min).
  const r = await getJSON('https://data.strasbourg.eu/api/explore/v2.1/catalog/datasets/occupation-parkings-temps-reel/records?limit=100', 15000);
  const out = {}; (r.results || r.records || []).forEach(x => { const o = x.fields || x, name = pick(o, /^(nom|name|lib)/i), free = pick(o, /libre|free|dispo/i), tot = pick(o, /total|capacit/i), etat = pick(o, /^etat|status/i), geo = pick(o, /geo|position|coord/i);
   if (!name) return; const g = geo && (geo.lat != null ? [geo.lat, geo.lon] : Array.isArray(geo) ? geo : null);
   out[normName(name)] = { name: String(name), free: free == null ? null : +free, tot: tot == null ? null : +tot, closed: /ferm|clos/i.test(String(etat || '')), lat: g ? +g[0] : null, lon: g ? +g[1] : null }; });
  return out;
 }
 async function parkTick() {
  if (!pkOn() || K.busy || typeof tab === 'undefined') return;
  const l = here(), v = speed(); if (!l) return;
  const town = !!safe(() => geoA.city, '') && !safe(() => (Road723.match && /motorway|trunk/.test(Road723.match.hw || '')), false);
  const want = tab === 'home' && v != null && v < 15 && v >= 0 && Date.now() > K.hideUntil && town && !!safe(() => trk, null);
  if (want !== K.show) { K.show = want; render(); }
  if (!want) return;
  K.busy = true;
  try {
   if (!K.from || hav(K.from.lat, K.from.lon, l.lat, l.lon) > 0.8 || Date.now() - K.at > 20 * 60000) { K.list = await loadOsm(l); K.from = { lat: l.lat, lon: l.lon }; K.at = Date.now(); render(); }
   if (nearSxb(l) && Date.now() - K.occAt > 180000) { K.occAt = Date.now(); K.occ = await safe(() => loadOcc(), Promise.resolve({})).catch(() => ({})); render(); }
  } catch (e) { K.at = Date.now() - 15 * 60000; } finally { K.busy = false; }
 }
 setInterval(() => safe(parkTick), 6000);
 function parkList() {
  const l = here(); if (!l) return [];
  const occ = Object.values(K.occ || {}), all = K.list.map(x => Object.assign({}, x));
  all.forEach(x => { const o = K.occ[normName(x.name)] || occ.find(o2 => o2.lat && hav(o2.lat, o2.lon, x.lat, x.lon) < 0.12); if (o) Object.assign(x, { free: o.free, tot: o.tot, closed: o.closed, live: true }); });
  occ.filter(o => o.lat && !all.some(x => x.live && normName(x.name) === normName(o.name))).forEach(o => all.push({ name: o.name, lat: o.lat, lon: o.lon, free: o.free, tot: o.tot, closed: o.closed, live: true, kind: 'multi-storey' }));
  return all.map(x => Object.assign(x, { d: hav(l.lat, l.lon, x.lat, x.lon) })).filter(x => x.d < 1.6 && !x.closed && (x.named || x.live || (x.cap || 0) >= 20))
   .sort((a, b) => (b.live && b.free > 0) - (a.live && a.free > 0) || a.d - b.d).slice(0, 4);
 }
 after.push(() => {
  if (!K.show || tab !== 'home') return; const s = document.getElementById('screen'); if (!s || s.querySelector('[data-park805]')) return;
  const list = parkList(); if (!list.length) return; const p = P();
  s.insertAdjacentHTML('beforeend', `<div data-park805 style="position:absolute;right:22px;top:150px;z-index:3900;width:310px;background:${hex7(p.card)}f2;color:${p.txt};border:1px solid #ffffff22;border-radius:18px;padding:12px 14px;box-shadow:0 10px 30px #0008;font-family:Inter,sans-serif"><div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><b style="font-size:16px;flex:1">🅿 Parkings proches</b><button data-act="park805:hide" style="background:none;color:${p.mut};font-size:18px;padding:0 4px">✕</button></div>${list.map((x, i) => `<button data-act="park805:go:${i}" style="display:flex;width:100%;align-items:center;gap:10px;text-align:left;padding:8px 0;border-top:1px solid #ffffff14;color:inherit;background:none"><div style="flex:1;min-width:0"><div style="font-size:14.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.name)}</div><div style="font-size:12.5px;color:${p.mut}">${x.d < 1 ? Math.round(x.d * 1000 / 10) * 10 + ' m' : x.d.toFixed(1).replace('.', ',') + ' km'}${x.fee ? ' · ' + x.fee : ''}${x.cap && !x.live ? ' · ' + x.cap + ' places' : ''}</div></div>${x.live && x.free != null ? `<div style="text-align:right"><div style="font-size:20px;font-weight:800;color:${x.free > 20 ? '#34C759' : x.free > 0 ? '#FF9500' : '#FF453A'}">${x.free}</div><div style="font-size:11px;color:${p.mut}">libres</div></div>` : ''}</button>`).join('')}${Object.keys(K.occ || {}).length ? `<div style="font-size:11px;color:${p.mut};margin-top:4px">Places libres : Eurométropole de Strasbourg (temps réel)</div>` : ''}</div>`);
  K.shown = list;
 });
 acts.park805 = a => { const [op, i] = a.split(':'); if (op === 'hide') { K.hideUntil = Date.now() + 15 * 60000; K.show = false; render(); return; } if (op === 'go') { const x = (K.shown || [])[+i]; if (x) openWaze(x.lat, x.lon); } };
 safe(() => NV().addPage('GPS et navigation', 'Parkings', p => setRow(p, 'Parkings proches', 'Quand tu roules à moins de 15 km/h en ville pendant un trajet, une carte à droite de l’accueil montre les parkings les plus proches. À Strasbourg, avec les places libres en direct.', togBtn(p, 'pset805', pkOn()))));
 acts.pset805 = () => { store.set('parking805', !pkOn()); render(); };

 window.Voyage805 = { S, G, K, voyages, summary, home, endpoints, guideTick, parkTick, parkList, loadOcc, normName, compare, route, tollPage, voyagesPage, voyageDetail, carPost, phoneTopic, mapSvg };
})();
