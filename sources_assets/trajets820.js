/* 8.20 : Trajets › Stats › « 🗺️ Mes lieux, objectifs ».
   58 objectifs du mois · 59 records · 63 couper ou recoller des trajets · 217 communes traversées · 218 pays visités ·
   219 profil d'altitude · 222 quel chemin est le plus rapide · 226 calendrier des trajets · 434 villes les plus visitées ·
   435 départements visités (carte) · 441 comparer deux mois.
   Les communes et pays sont trouvés petit à petit, à l'arrêt, avec la 4G (geo.api.gouv.fr, puis Nominatim hors de France). */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const LIST = [
  ['objectifs820', 'Objectifs du mois', 'Budget carburant ou km maximum : une jauge, une alerte à 80 % dans la cloche.'],
  ['records820', 'Records de trajets', 'Plus long trajet, plus haut col, plus loin du départ habituel, plus de km en un jour.'],
  ['couper820', 'Couper ou recoller des trajets', 'Dans la fiche d’un trajet : recoller au suivant, ou couper en deux.'],
  ['lieux820t', 'Communes, départements et pays', 'La collection des communes traversées, la carte des départements qui se colorie, les pays et leurs km.'],
  ['alti820', 'Profil d’altitude', 'Dans la fiche d’un trajet : montées, descentes et dénivelé total (altitudes Open-Meteo).'],
  ['chemins820', 'Quel chemin est le plus rapide ?', 'Pour un trajet répété, tes variantes de route et leurs temps.'],
  ['calendrier820', 'Calendrier des trajets', 'Le mois en calendrier, chaque jour coloré selon les km.'],
  ['villes820', 'Villes les plus visitées', 'Le classement des villes où tu vas le plus souvent.'],
  ['deuxmois820', 'Comparer deux mois', 'Deux mois côte à côte : km, conso, budget.']
 ];
 if (window.Try750) LIST.forEach(([id, l, d]) => Try750.register(id, l, d, '8.20'));
 const on = id => !window.Try750 || Try750.on(id);
 const e = s => esc(s);
 const n1 = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR');
 const n0 = v => Math.round(v).toLocaleString('fr-FR');
 const card = (p, x) => `background:${p.card};border-radius:16px;padding:14px 16px;min-width:0;${x || ''}`;
 const h2 = t => `<div style="font-size:19px;font-weight:800;margin-bottom:8px">${t}</div>`;
 const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
 const ym = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
 const rows = () => safe(() => Journeys733.rows(), []) || [];
 const mins = t => Math.max(0, (t.end - t.start) / 60000);
 const dur = m => { m = Math.round(m); const h = Math.floor(m / 60); return h ? h + ' h ' + String(m % 60).padStart(2, '0') : m + ' min'; };
 const place = s => String(s || '').split(',').pop().trim() || String(s || '').split(',')[0].trim();
 const city = s => { const a = String(s || '').split(',').map(x => x.trim()).filter(Boolean); return (a.length > 1 ? a[a.length - 1] : a[0] || '').replace(/^\d{5}\s*/, ''); };
 const pts = id => safe(() => trkLoad(id), []) || [];
 const kp = L => { const k = safe(() => Trajets817.kpis(L), null), n = k ? k.n : { km: L.reduce((s, t) => s + (+t.km || 0), 0), minutes: L.reduce((s, t) => s + mins(t), 0), euros: 0, knownCost: 0 }; return { km: n.km || 0, min: n.minutes || 0, eur: n.knownCost ? n.euros : 0, cons: k ? k.cons : 0, n: L.length }; };
 const ptsSvg = (P, w, h, col) => { if (!P || P.length < 2) return ''; const la = P.map(q => q[0]), lo = P.map(q => q[1]), mnx = Math.min(...lo), mxx = Math.max(...lo), mny = Math.min(...la), mxy = Math.max(...la), kx = Math.cos((mny + mxy) / 2 * Math.PI / 180), pad = 12, sx = (mxx - mnx) * kx || 1e-5, sy = (mxy - mny) || 1e-5, k = Math.min((w - 2 * pad) / sx, (h - 2 * pad) / sy), ox = (w - sx * k) / 2, oy = (h - sy * k) / 2, st = Math.max(1, Math.ceil(P.length / 200));
  const xy = q => (ox + (q[1] - mnx) * kx * k).toFixed(1) + ',' + (h - oy - (q[0] - mny) * k).toFixed(1); return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;flex:none"><rect width="${w}" height="${h}" rx="10" fill="#1d2a33"/><polyline points="${P.filter((_, i) => i % st === 0 || i === P.length - 1).map(xy).join(' ')}" fill="none" stroke="${col}" stroke-width="4" stroke-linejoin="round"/></svg>`; };
 const monthRows = (y, m) => { const a = +new Date(y, m, 1), b = +new Date(y, m + 1, 1); return rows().filter(t => t.start >= a && t.start < b); };
 const V = { on: false, part: 'obj', cal: null, m1: '', m2: '', dep: null };

 // ======================= 58. Objectifs du mois =======================
 const goals = () => Object.assign({ km: 0, eur: 0 }, store.get('objectifs820', {}) || {});
 function goalState() { const d = new Date(), k = kp(monthRows(d.getFullYear(), d.getMonth())), G = goals(); return { k, G, pk: G.km ? k.km / G.km : 0, pe: G.eur ? k.eur / G.eur : 0 }; }
 function gauge(p, label, v, max, unit) {
  const r = max ? v / max : 0, col = r >= 1 ? '#E0605A' : r >= .8 ? '#F0A030' : '#5BC07A';
  return `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font-size:16px"><b>${label}</b><span>${n0(v)} / ${max ? n0(max) + ' ' + unit : '—'}${max ? ` · <b style="color:${col}">${Math.round(r * 100)} %</b>` : ''}</span></div><div style="height:16px;border-radius:8px;background:${p.card2};overflow:hidden;margin-top:6px"><div style="height:100%;width:${Math.min(100, r * 100)}%;background:${col}"></div></div></div>`;
 }
 function goalsHtml(p) {
  const s = goalState();
  return gauge(p, '🛣️ Kilomètres', s.k.km, s.G.km, 'km') + gauge(p, '⛽ Budget carburant', s.k.eur, s.G.eur, '€')
   + `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center"><span style="font-size:15px">Km max :</span>${[0, 500, 1000, 1500, 2000, 3000].map(v => chipBtn(p, 'tr820:gkm:' + v, v ? v + ' km' : 'Aucun', s.G.km === v)).join('')}</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center"><span style="font-size:15px">Budget :</span>${[0, 80, 120, 150, 200, 300].map(v => chipBtn(p, 'tr820:geur:' + v, v ? v + ' €' : 'Aucun', s.G.eur === v)).join('')}</div>
   <div style="font-size:13px;color:${p.mut};margin-top:8px">Budget calculé avec le prix des pleins connus. La cloche prévient à 80 % et à 100 %.</div>`;
 }

 // ======================= 59. Records =======================
 const ALT = () => store.get('alti820', {}) || {};
 function homeCell(all) { const c = {}; all.slice(-200).forEach(t => { const P = t.track ? pts(t.id) : []; if (!P.length) return; const k = P[0][0].toFixed(2) + ',' + P[0][1].toFixed(2); c[k] = (c[k] || 0) + 1; }); const best = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return best ? best[0].split(',').map(Number) : null; }
 function records() {
  const all = rows(), R = {}; if (!all.length) return R;
  R.long = all.reduce((a, t) => (+t.km || 0) > (+a.km || 0) ? t : a, all[0]);
  const day = {}; all.forEach(t => { const k = new Date(t.start).toISOString().slice(0, 10); day[k] = (day[k] || 0) + (+t.km || 0); }); const bd = Object.entries(day).sort((a, b) => b[1] - a[1])[0]; if (bd) R.day = bd;
  const A = ALT(), hi = Object.entries(A).filter(([, v]) => v && v.max != null).sort((a, b) => b[1].max - a[1].max)[0]; if (hi) R.high = { t: all.find(t => t.id === hi[0]), max: hi[1].max };
  const H = homeCell(all); if (H) { let far = null; all.filter(t => t.track).slice(-300).forEach(t => { pts(t.id).forEach((q, i) => { if (i % 5) return; const d = hav(H[0], H[1], q[0], q[1]); if (!far || d > far.d) far = { d, t, q }; }); }); R.far = far; }
  return R;
 }
 function recordsHtml(p) {
  const R = records(), when = t => t ? new Date(t.start).toLocaleDateString('fr-FR') : '';
  const it = (ic, l, v, s) => `<div style="display:flex;gap:12px;align-items:center;padding:8px 0;border-top:1px solid #ffffff12"><span style="font-size:28px">${ic}</span><span style="flex:1;min-width:0"><b>${l}</b><div style="font-size:13.5px;color:${p.mut}">${s || ''}</div></span><b style="font-size:20px">${v}</b></div>`;
  if (!R.long) return `<div style="color:${p.mut}">Pas encore de trajet enregistré.</div>`;
  return it('🛣️', 'Plus long trajet', n1(R.long.km) + ' km', `${when(R.long)} · ${e(place(R.long.from))} → ${e(place(R.long.to))}`)
   + (R.day ? it('📅', 'Plus de km en un jour', n0(R.day[1]) + ' km', new Date(R.day[0] + 'T12:00:00').toLocaleDateString('fr-FR')) : '')
   + (R.far ? it('🧭', 'Plus loin du départ habituel', n0(R.far.d) + ' km', when(R.far.t) + ' · ' + e(place(R.far.t.to))) : '')
   + it('⛰️', 'Plus haut point', R.high ? n0(R.high.max) + ' m' : '—', R.high ? when(R.high.t) + ' · ' + e(place(R.high.t && R.high.t.to)) : 'Calcule les altitudes de tes trajets (bouton ci-dessous).')
   + `<div style="margin-top:8px">${chipBtn(p, 'tr820:altall', ALTQ.busy ? 'Calcul en cours… (' + ALTQ.left + ')' : '⛰️ Calculer les altitudes des 20 derniers trajets')}</div>`;
 }

 // ======================= 219. Profil d'altitude (Open-Meteo, 100 points par trajet) =======================
 const ALTQ = { busy: false, left: 0 };
 function sample(P, n) { if (P.length <= n) return P; const out = []; for (let i = 0; i < n; i++) out.push(P[Math.round(i * (P.length - 1) / (n - 1))]); return out; }
 async function altitude(id) {
  const A = ALT(); if (A[id] && A[id].z) return A[id];
  const P = sample(pts(id), 100); if (P.length < 2) return null;
  const j = await getJSON('https://api.open-meteo.com/v1/elevation?latitude=' + P.map(q => q[0].toFixed(5)).join(',') + '&longitude=' + P.map(q => q[1].toFixed(5)).join(','), 20000);
  const z = (j && j.elevation || []).map(Number); if (z.length !== P.length) return null;
  let up = 0, down = 0; for (let i = 1; i < z.length; i++) { const d = z[i] - z[i - 1]; if (d > 0) up += d; else down -= d; }
  const dist = [0]; for (let i = 1; i < P.length; i++) dist.push(dist[i - 1] + hav(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]));
  const o = { z: z.map(Math.round), d: dist.map(x => Math.round(x * 10) / 10), up: Math.round(up), down: Math.round(down), max: Math.max(...z), min: Math.min(...z) };
  const B = ALT(); B[id] = o; const ks = Object.keys(B); while (ks.length > 150) delete B[ks.shift()]; store.set('alti820', B); return o;
 }
 async function altAll() {
  if (ALTQ.busy) return; const L = rows().filter(t => t.track).slice(-20).filter(t => !(ALT()[t.id] && ALT()[t.id].z)); ALTQ.busy = true; ALTQ.left = L.length; redraw();
  for (const t of L) { await safe(() => altitude(t.id).catch(() => null), null); ALTQ.left--; redraw(); await new Promise(r => setTimeout(r, 400)); }
  ALTQ.busy = false; redraw();
 }
 function profileSvg(p, o) {
  const W = 900, H = 260, mx = Math.max(...o.z), mn = Math.min(...o.z), span = Math.max(20, mx - mn), D = o.d[o.d.length - 1] || 1;
  const xy = (d, z) => [30 + d / D * (W - 50), H - 30 - (z - mn) / span * (H - 60)], line = o.z.map((z, i) => xy(o.d[i], z).join(',')).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%"><polygon points="30,${H - 30} ${line} ${W - 20},${H - 30}" fill="${p.acc}33"/><polyline points="${line}" fill="none" stroke="${p.acc}" stroke-width="3"/><text x="32" y="20" fill="${p.mut}" font-size="15">${n0(mx)} m</text><text x="32" y="${H - 8}" fill="${p.mut}" font-size="15">${n0(mn)} m · 0 km</text><text x="${W - 22}" y="${H - 8}" fill="${p.mut}" font-size="15" text-anchor="end">${n1(D)} km</text></svg>`;
 }
 async function showProfile(id) {
  const p = curP || palette(), o0 = document.getElementById('alt820'); if (o0) o0.remove();
  const o = document.createElement('div'); o.id = 'alt820'; o.style.cssText = 'position:absolute;inset:0;z-index:75;background:#05080bf2;display:flex;flex-direction:column;gap:12px;padding:24px;color:#fff';
  o.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:24px">⛰️ Profil d’altitude</b><button data-act="tr820:altx" style="height:52px;padding:0 20px;border-radius:14px;background:#ffffff1a;color:#fff;font-size:17px;font-weight:700">✕ Fermer</button></div><div id="altb820" style="font-size:18px">Calcul des altitudes…</div>`;
  (document.getElementById('screen') || document.body).appendChild(o);
  try { const r = await altitude(id), b = document.getElementById('altb820'); if (!b) return; b.innerHTML = r ? `<div style="display:flex;gap:22px;flex-wrap:wrap;font-size:20px;margin-bottom:10px"><span>↗ Montée <b>${n0(r.up)} m</b></span><span>↘ Descente <b>${n0(r.down)} m</b></span><span>⛰️ Plus haut <b>${n0(r.max)} m</b></span><span>Plus bas <b>${n0(r.min)} m</b></span></div><div style="background:#ffffff0d;border-radius:14px;padding:10px">${profileSvg(Object.assign({}, p, { mut: '#b9c3cf' }), r)}</div><div style="font-size:13px;opacity:.7;margin-top:8px">Altitudes du terrain (Open-Meteo, maille 90 m) sur 100 points du tracé : les ponts et tunnels peuvent fausser un peu.</div>` : 'Tracé GPS trop court ou altitudes indisponibles (4G ?).'; }
  catch (err) { const b = document.getElementById('altb820'); if (b) b.textContent = 'Altitudes indisponibles (4G ?).'; }
 }

 // ======================= 63. Couper ou recoller =======================
 function idxGet() { return safe(() => trkIndex(), []) || []; }
 function joinNext(id) {
  const I = idxGet().slice().sort((a, b) => a.t0 - b.t0), i = I.findIndex(t => String(t.id) === String(id)), a = I[i], b = I[i + 1];
  if (!a || !b) { toast('Pas de trajet suivant à recoller.'); return false; }
  if (b.t0 - a.t1 > 4 * 3600000) { toast('Le trajet suivant commence plus de 4 h après : pas recollé.'); return false; }
  const P = pts(a.id).concat(pts(b.id)), km = (+a.km || 0) + (+b.km || 0);
  const m = Object.assign({}, a, { t1: b.t1, km: Math.round(km * 100) / 100, mx: Math.max(+a.mx || 0, +b.mx || 0), to: b.to || a.to, n: P.length, co: a.co && b.co ? Math.round(((a.co * a.km + b.co * b.km) / Math.max(0.1, km)) * 10) / 10 : a.co || b.co, joined820: true });
  try { localStorage.setItem(trkKey(a.id), plEnc(P)); localStorage.removeItem(trkKey(b.id)); } catch (err) { toast('Mémoire pleine : recollage impossible.'); return false; }
  store.set('trkIndex', idxGet().filter(t => String(t.id) !== String(b.id)).map(t => String(t.id) === String(a.id) ? m : t));
  logEdit('Recollé : ' + place(a.from) + ' → ' + place(b.to)); toast('Trajets recollés.'); return true;
 }
 function splitAt(id, frac) {
  const I = idxGet(), a = I.find(t => String(t.id) === String(id)); if (!a) return false; const P = pts(a.id); if (P.length < 6) { toast('Tracé trop court pour être coupé.'); return false; }
  const k = Math.max(2, Math.min(P.length - 3, Math.round(P.length * frac))), P1 = P.slice(0, k + 1), P2 = P.slice(k);
  const len = L => L.reduce((s, q, i) => i ? s + hav(L[i - 1][0], L[i - 1][1], q[0], q[1]) : 0, 0), l1 = len(P1), l2 = len(P2), r = l1 / Math.max(0.01, l1 + l2), tm = a.t0 + (a.t1 - a.t0) * r;
  const nid = String(a.t0 + 1 + Math.round(tm - a.t0)) + 's';
  const a1 = Object.assign({}, a, { t1: Math.round(tm), km: Math.round(a.km * r * 100) / 100, n: P1.length, to: '≈ km ' + n1(l1) }), a2 = Object.assign({}, a, { id: nid, t0: Math.round(tm), km: Math.round(a.km * (1 - r) * 100) / 100, n: P2.length, from: '≈ km ' + n1(l1) });
  try { localStorage.setItem(trkKey(a.id), plEnc(P1)); localStorage.setItem(trkKey(nid), plEnc(P2)); } catch (err) { toast('Mémoire pleine : coupure impossible.'); return false; }
  store.set('trkIndex', I.flatMap(t => String(t.id) === String(a.id) ? [a1, a2] : [t]));
  logEdit('Coupé en deux : ' + place(a.from) + ' → ' + place(a.to)); toast('Trajet coupé en deux.'); return true;
 }
 const logEdit = t => { const L = store.get('trEdits820', []); L.unshift({ t, at: Date.now() }); store.set('trEdits820', L.slice(0, 30)); };
 const CUT = { id: null, f: 50 };
 function cutPanel(id) {
  const o0 = document.getElementById('cut820'); if (o0) o0.remove(); if (!id) return; CUT.id = id;
  const P = pts(id), t = rows().find(x => x.id === id); if (!t) return;
  const o = document.createElement('div'); o.id = 'cut820'; o.style.cssText = 'position:absolute;inset:0;z-index:75;background:#05080bf2;display:flex;flex-direction:column;gap:14px;padding:24px;color:#fff';
  const draw = () => { const k = Math.round(P.length * CUT.f / 100), q = P[Math.max(0, Math.min(P.length - 1, k))]; const box = o.querySelector('#cutb820'); if (box) box.innerHTML = `Coupure à <b>${CUT.f} %</b> du tracé${q ? ` (≈ ${q[0].toFixed(4)}, ${q[1].toFixed(4)})` : ''}. <div style="display:flex;gap:10px">${ptsSvg(P.slice(0, k + 1), 380, 220, '#5BC07A')}${ptsSvg(P.slice(k), 380, 220, '#F0A030')}</div>`; };
  o.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:24px">✂️ Couper ou recoller</b><button data-act="tr820:cutx" style="height:52px;padding:0 20px;border-radius:14px;background:#ffffff1a;color:#fff;font-size:17px;font-weight:700">✕ Fermer</button></div>
   <div style="font-size:17px">${e(place(t.from))} → ${e(place(t.to))} · ${n1(t.km)} km · ${new Date(t.start).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><button data-act="tr820:join:${e(id)}" style="height:56px;padding:0 20px;border-radius:14px;background:#2f9e44;color:#fff;font-size:17px;font-weight:700">🔗 Recoller au trajet suivant</button></div>
   <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${[-10, -2, 2, 10].map(d => `<button data-act="tr820:cf:${d}" style="height:52px;min-width:70px;border-radius:12px;background:#ffffff1a;color:#fff;font-size:17px;font-weight:700">${d > 0 ? '+' : ''}${d} %</button>`).join('')}<button data-act="tr820:split:${e(id)}" style="height:56px;padding:0 20px;border-radius:14px;background:#e0312b;color:#fff;font-size:17px;font-weight:700">✂️ Couper ici</button></div>
   <div id="cutb820" style="font-size:16px;display:flex;flex-direction:column;gap:6px"></div><div style="font-size:13px;opacity:.7">Le tracé garde ses points GPS ; les heures et km des deux morceaux sont répartis selon la distance.</div>`;
  (document.getElementById('screen') || document.body).appendChild(o); o._draw = draw; draw();
 }

 // ======================= 217 / 218 / 435. Communes, pays, départements =======================
 // Un point tous les ~2 km de chaque tracé ; cache par case de 0,02° (≈ 2 km) ; une requête à la fois, à l'arrêt.
 const PL = () => Object.assign({ cells: {}, com: {}, cc: {}, done: {} }, store.get('lieux820t', {}) || {});
 const JOB = { busy: false, n: 0 };
 const CC = { FR: '🇫🇷 France', DE: '🇩🇪 Allemagne', CH: '🇨🇭 Suisse', BE: '🇧🇪 Belgique', LU: '🇱🇺 Luxembourg', IT: '🇮🇹 Italie', ES: '🇪🇸 Espagne', NL: '🇳🇱 Pays-Bas', AT: '🇦🇹 Autriche', PT: '🇵🇹 Portugal', GB: '🇬🇧 Royaume-Uni', AD: '🇦🇩 Andorre', MC: '🇲🇨 Monaco', MA: '🇲🇦 Maroc', PL: '🇵🇱 Pologne', CZ: '🇨🇿 Tchéquie' };
 async function cellInfo(D0, la, lo) {
  const k = (Math.round(la * 50) / 50).toFixed(2) + ',' + (Math.round(lo * 50) / 50).toFixed(2); if (D0.cells[k]) return D0.cells[k];
  let r = null;
  try { const j = await getJSON(`https://geo.api.gouv.fr/communes?lat=${la.toFixed(4)}&lon=${lo.toFixed(4)}&fields=nom,code,codeDepartement,centre&format=json`, 12000); const c = Array.isArray(j) && j[0]; if (c) { r = { c: c.code, cc: 'FR' }; if (!D0.com[c.code]) D0.com[c.code] = { n: c.nom, d: c.codeDepartement, at: Date.now(), ll: c.centre && c.centre.coordinates ? [c.centre.coordinates[1], c.centre.coordinates[0]] : [la, lo] }; } } catch (err) { /* hors ligne */ return null; }
  if (!r) { try { const j = await getJSON(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=3&lat=${la.toFixed(3)}&lon=${lo.toFixed(3)}`, 12000); const cc = String(j && j.address && j.address.country_code || '').toUpperCase(); r = { c: '', cc: cc || '?' }; await new Promise(x => setTimeout(x, 1100)); } catch (err) { return null; } }
  D0.cells[k] = r; return r;
 }
 async function placesJob() {
  if (JOB.busy || !on('lieux820t') || safe(() => moving(), false)) return; JOB.busy = true;
  try {
   const D0 = PL(), todo = rows().filter(t => t.track && !D0.done[t.id]).slice(-40);
   for (const t of todo.slice(0, 2)) {
    const P = pts(t.id); let acc = 0, last = null, per = {};
    for (let i = 0; i < P.length; i++) { const q = P[i]; if (last) acc += hav(last[0], last[1], q[0], q[1]); if (last && acc < 2 && i < P.length - 1) { last = q; continue; } const seg = acc; acc = 0; last = q; const r = await cellInfo(D0, q[0], q[1]); if (!r) { JOB.busy = false; store.set('lieux820t', D0); return; } per[r.cc] = (per[r.cc] || 0) + seg; JOB.n++; }
    Object.entries(per).forEach(([c, km]) => { D0.cc[c] = (D0.cc[c] || 0) + km; }); D0.done[t.id] = 1;
   }
   const ks = Object.keys(D0.cells); if (ks.length > 20000) ks.slice(0, ks.length - 20000).forEach(k => delete D0.cells[k]);
   store.set('lieux820t', D0);
  } catch (err) { /* on réessaie plus tard */ }
  JOB.busy = false; if (V.on && V.part === 'lieux') redraw();
 }
 setInterval(placesJob, 45000);
 function depMap() {
  const el = document.getElementById('depmap820'); if (!el || el._m) return; if (typeof L === 'undefined') { (typeof L !== 'undefined' ? Promise.resolve() : (window.Perf725 ? Perf725.script('lib/leaflet.js') : Promise.reject())).then(depMap, () => {}); return; } el._m = 1;
  const D0 = PL(), seen = {}; Object.values(D0.com).forEach(c => { seen[c.d] = (seen[c.d] || 0) + 1; });
  const m = L.map(el, { zoomControl: false, attributionControl: false, dragging: true }).setView([46.6, 2.4], 5);
  const draw = gj => L.geoJSON(gj, { style: f => ({ color: '#ffffff', weight: 1, fillColor: seen[f.properties.code] ? '#e0312b' : '#3a4656', fillOpacity: seen[f.properties.code] ? .85 : .5 }) }).addTo(m).eachLayer(l => l.bindTooltip(`${l.feature.properties.nom} (${l.feature.properties.code})${seen[l.feature.properties.code] ? ' · ' + seen[l.feature.properties.code] + ' communes' : ''}`));
  const c = safe(() => JSON.parse(localStorage.getItem('depgeo820') || 'null'), null);
  if (c) draw(c); else getJSON('https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson', 30000).then(gj => { safe(() => localStorage.setItem('depgeo820', JSON.stringify(gj))); draw(gj); }).catch(() => { el.innerHTML = '<div style="padding:20px;color:#fff">Carte des départements indisponible (4G ?).</div>'; });
  Object.values(D0.com).slice(-1500).forEach(c => L.circleMarker(c.ll, { radius: 3, color: '#ffd24a', weight: 0, fillOpacity: .9 }).addTo(m));
 }
 function lieuxHtml(p) {
  const D0 = PL(), com = Object.values(D0.com), deps = {}; com.forEach(c => { (deps[c.d] = deps[c.d] || []).push(c); });
  const todo = rows().filter(t => t.track && !D0.done[t.id]).length;
  setTimeout(depMap, 0);
  return `<div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:12px"><div style="${card(p)}">${h2(`🗺️ Départements : ${Object.keys(deps).length} / 96`)}<div id="depmap820" style="height:420px;border-radius:12px;overflow:hidden;background:#1b2430"></div></div>
   <div style="display:flex;flex-direction:column;gap:12px"><div style="${card(p)}">${h2('🌍 Pays où tu as roulé')}${Object.entries(D0.cc).filter(([c]) => c !== '?').sort((a, b) => b[1] - a[1]).map(([c, km]) => `<div style="display:flex;justify-content:space-between;font-size:17px;padding:4px 0"><span>${CC[c] || c}</span><b>${n0(km)} km</b></div>`).join('') || `<div style="color:${p.mut}">Pas encore calculé.</div>`}</div>
   <div style="${card(p)}">${h2(`🏘️ Communes traversées : ${com.length}`)}<div style="max-height:260px;overflow:auto">${Object.entries(deps).sort((a, b) => b[1].length - a[1].length).map(([d, L]) => `<div style="margin-bottom:8px"><b>${e(d)}</b> <span style="color:${p.mut}">· ${L.length}</span><div style="font-size:13.5px;color:${p.mut}">${L.slice(-40).map(c => e(c.n)).join(', ')}</div></div>`).join('') || `<div style="color:${p.mut}">La collection se remplit à l’arrêt, petit à petit.</div>`}</div></div></div></div>
   <div style="font-size:13px;color:${p.mut};margin-top:8px">${todo ? `${todo} trajet(s) à analyser : 2 trajets toutes les 45 s, à l’arrêt, avec la 4G (geo.api.gouv.fr, Nominatim hors de France).` : 'Tous les trajets sont analysés.'} Les contours des départements viennent de france-geojson (une fois, ≈ 300 Ko).</div>`;
 }

 // ======================= 222. Quel chemin est le plus rapide ? =======================
 function variants() {
  const m = new Map(); rows().filter(t => t.track && mins(t) > 3).forEach(t => { const a = city(t.from), b = city(t.to); if (!a || !b || a === b) return; const k = a + ' → ' + b; (m.get(k) || m.set(k, []).get(k)).push(t); });
  return [...m.entries()].filter(([, L]) => L.length >= 3).slice(0, 8).map(([k, L]) => {
   const V0 = []; L.forEach(t => { const P = pts(t.id); if (P.length < 4) return; const mid = P[Math.floor(P.length / 2)]; let v = V0.find(x => hav(x.mid[0], x.mid[1], mid[0], mid[1]) < 3); if (!v) { v = { mid, L: [], P }; V0.push(v); } v.L.push(t); });
   V0.forEach(v => { v.avg = v.L.reduce((s, t) => s + mins(t), 0) / v.L.length; v.best = Math.min(...v.L.map(mins)); v.km = v.L.reduce((s, t) => s + (+t.km || 0), 0) / v.L.length; });
   return { k, V: V0.sort((a, b) => a.avg - b.avg) };
  }).filter(x => x.V.length >= 2);
 }
 function cheminsHtml(p) {
  const L = variants(); if (!L.length) return `<div style="color:${p.mut}">Quand un même trajet aura été fait au moins 3 fois par au moins deux routes différentes, elles apparaîtront ici avec leurs temps.</div>`;
  const cols = ['#5BC07A', '#F0A030', '#5AA0F0', '#E0605A'];
  return L.map(x => `<div style="margin-bottom:14px"><b style="font-size:17px">${e(x.k)}</b><div style="display:flex;gap:12px;align-items:center;margin-top:6px"><div style="flex:none">${ptsSvg(x.V[0].P, 150, 110, cols[0])}</div><div style="flex:1">${x.V.slice(0, 4).map((v, i) => `<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:15.5px"><span><b style="color:${cols[i]}">● Variante ${'ABCD'[i]}</b> · ${v.L.length} fois · ${n1(v.km)} km</span><span>moy. <b>${dur(v.avg)}</b> · record ${dur(v.best)}</span></div>`).join('')}</div></div>${x.V.length > 1 ? `<div style="font-size:14px;color:${p.mut}">La variante A est en moyenne ${dur(x.V[1].avg - x.V[0].avg)} plus rapide que la B.</div>` : ''}</div>`).join('');
 }

 // ======================= 226. Calendrier =======================
 function calHtml(p) {
  const now = new Date(), c = V.cal || ym(now), [y, m] = c.split('-').map(Number), first = new Date(y, m - 1, 1), nd = new Date(y, m, 0).getDate(), off = (first.getDay() + 6) % 7;
  const km = {}; monthRows(y, m - 1).forEach(t => { const d = new Date(t.start).getDate(); km[d] = (km[d] || 0) + (+t.km || 0); }); const mx = Math.max(1, ...Object.values(km));
  const prev = ym(new Date(y, m - 2, 1)), next = ym(new Date(y, m, 1));
  return `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">${chipBtn(p, 'tr820:cal:' + prev, '‹')}<b style="font-size:18px">${MOIS[m - 1]} ${y} · ${n0(Object.values(km).reduce((a, b) => a + b, 0))} km</b>${chipBtn(p, 'tr820:cal:' + next, '›')}</div>
   <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<div style="text-align:center;font-size:13px;color:${p.mut}">${d}</div>`).join('')}${'<div></div>'.repeat(off)}${[...Array(nd)].map((_, i) => { const v = km[i + 1] || 0, a = v ? .25 + .75 * v / mx : 0; return `<div title="${n0(v)} km" style="aspect-ratio:1.3;border-radius:8px;background:${v ? `rgba(224,49,43,${a.toFixed(2)})` : p.card2};display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:14px"><b>${i + 1}</b>${v ? `<span style="font-size:11px">${n0(v)}</span>` : ''}</div>`; }).join('')}</div>`;
 }

 // ======================= 434. Villes les plus visitées =======================
 function villesHtml(p) {
  const c = {}; rows().forEach(t => { const v = city(t.to); if (v && !/^≈/.test(v)) c[v] = (c[v] || 0) + 1; }); const L = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 12), mx = L.length ? L[0][1] : 1;
  return L.length ? L.map(([v, n], i) => `<div style="display:flex;align-items:center;gap:10px;padding:4px 0"><b style="width:24px">${i + 1}.</b><span style="width:170px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(v)}</span><div style="flex:1;height:12px;border-radius:6px;background:${p.card2}"><div style="height:100%;width:${n / mx * 100}%;border-radius:6px;background:${p.acc}"></div></div><b>${n}</b></div>`).join('') : `<div style="color:${p.mut}">Pas encore de destination enregistrée.</div>`;
 }

 // ======================= 441. Comparer deux mois =======================
 function twoHtml(p) {
  const now = new Date(), opts = [...Array(24)].map((_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); return [ym(d), MOIS[d.getMonth()] + ' ' + d.getFullYear()]; });
  const a = V.m1 || opts[1][0], b = V.m2 || opts[0][0], k = s => { const [y, m] = s.split('-').map(Number); return kp(monthRows(y, m - 1)); }, A0 = k(a), B0 = k(b);
  const sel = (id, v) => `<select data-tr820="${id}" style="height:44px;border-radius:10px;background:${p.card2};color:${p.txt};border:1px solid #8899aa55;padding:0 10px;font-size:16px">${opts.map(([x, l]) => `<option value="${x}" ${x === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const row = (l, x, y, f, better) => { const d = y - x, good = better === 'less' ? d < 0 : d > 0; return `<tr style="border-top:1px solid ${p.line || '#ffffff14'}"><td style="padding:8px 4px">${l}</td><td style="text-align:right;font-weight:700">${f(x)}</td><td style="text-align:right;font-weight:700">${f(y)}</td><td style="text-align:right;color:${!d ? p.mut : good ? '#5BC07A' : '#E0605A'}">${d > 0 ? '+' : ''}${f(d)}</td></tr>`; };
  return `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px">${sel('m1', a)}<span>contre</span>${sel('m2', b)}</div>
   <table style="width:100%;border-collapse:collapse;font-size:16px"><tr style="color:${p.mut}"><td></td><td style="text-align:right">${opts.find(o => o[0] === a)[1]}</td><td style="text-align:right">${opts.find(o => o[0] === b)[1]}</td><td style="text-align:right">écart</td></tr>
   ${row('Trajets', A0.n, B0.n, v => String(v))}${row('Kilomètres', A0.km, B0.km, v => n0(v) + ' km')}${row('Temps au volant', A0.min, B0.min, v => (v < 0 ? '−' : '') + dur(Math.abs(v)))}${row('Budget carburant', A0.eur, B0.eur, v => n0(v) + ' €', 'less')}${row('Consommation', A0.cons, B0.cons, v => n1(v) + ' L/100', 'less')}</table>`;
 }

 // ======================= Page =======================
 const PARTS = [['obj', '🎯 Objectifs', 'objectifs820'], ['rec', '🏆 Records', 'records820'], ['lieux', '🗺️ Communes et pays', 'lieux820t'], ['chem', '🔀 Chemins', 'chemins820'], ['cal', '📅 Calendrier', 'calendrier820'], ['villes', '🏙️ Villes', 'villes820'], ['two', '⚖️ Deux mois', 'deuxmois820']];
 function page(p) {
  const P0 = PARTS.filter(x => on(x[2])); if (!P0.some(x => x[0] === V.part)) V.part = P0.length ? P0[0][0] : 'obj';
  const body = V.part === 'obj' ? goalsHtml(p) : V.part === 'rec' ? recordsHtml(p) : V.part === 'lieux' ? lieuxHtml(p) : V.part === 'chem' ? cheminsHtml(p) : V.part === 'cal' ? calHtml(p) : V.part === 'villes' ? villesHtml(p) : twoHtml(p);
  const sw = `<div style="display:flex;gap:8px;margin:0 0 10px">${chipBtn(p, 'st818:mine:0', 'Stats', false)}${on('stats818') ? chipBtn(p, 'st818:mine:1', '🏆 Mes stats', false) : ''}${chipBtn(p, 'tr820:v:1', '🗺️ Mes lieux, objectifs', true)}</div>`;
  return pageFrame(p, `${sw}<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px">${P0.map(([k, l]) => chipBtn(p, 'tr820:part:' + k, l, V.part === k)).join('')}</div><div class="scroll" style="overflow:auto;padding:4px 2px 20px;min-height:0"><div style="${card(p)}">${body}</div></div>`);
 }
 const anyOn = () => PARTS.some(x => on(x[2]));
 const pt0 = window.pageTrips;
 window.pageTrips = function (p) {
  if (tripSub === 'stats' && V.on && anyOn()) return page(p);
  let h = pt0.apply(this, arguments);
  if (typeof h !== 'string') return h;
  if (tripSub === 'stats' && anyOn()) h = h.replace(/(<button data-act="st818:mine:1"[\s\S]*?<\/button>)/, `$1${chipBtn(p, 'tr820:v:1', '🗺️ Mes lieux, objectifs', false)}`);
  if (tripSub === 'hist') { const id = safe(() => Trajets817.S.pick, null), t = id && rows().find(x => x.id === id);
   if (t && t.track) h = h.replace('<button data-act="tj817:close"', `${on('alti820') ? `<button data-act="tr820:alt:${e(id)}" style="flex:none;height:48px;padding:0 14px;border-radius:14px;background:${p.card2};color:${p.txt};font-size:15px;font-weight:700">⛰️ Altitude</button>` : ''}${on('couper820') ? `<button data-act="tr820:cut:${e(id)}" style="flex:none;height:48px;padding:0 14px;border-radius:14px;background:${p.card2};color:${p.txt};font-size:15px;font-weight:700">✂️ Couper / recoller</button>` : ''}<button data-act="tj817:close"`); }
  return h;
 };
 const redraw = () => { if (typeof tab !== 'undefined' && tab === 'trips') safe(() => render()); };
 document.addEventListener('change', ev => { const k = ev.target && ev.target.dataset && ev.target.dataset.tr820; if (!k) return; V[k] = ev.target.value; render(); });

 // ======================= Cloche : objectifs à 80 % et 100 % =======================
 if (typeof window.brfRows === 'function') {
  const b0 = window.brfRows;
  window.brfRows = function () {
   const out = b0.apply(this, arguments);
   safe(() => { if (!on('objectifs820')) return; const s = goalState(), mk = ym(new Date());
    [['km', s.pk, '🛣️', `${n0(s.k.km)} km sur ${n0(s.G.km)}`], ['eur', s.pe, '⛽', `${n0(s.k.eur)} € sur ${n0(s.G.eur)}`]].forEach(([k, r, ic, t]) => { if (r >= .8) out.push({ k: 'obj' + k + mk + (r >= 1 ? 'x' : ''), tone: r >= 1 ? 'warn' : 'info', ic, t: `Objectif du mois ${r >= 1 ? 'dépassé' : 'à ' + Math.round(r * 100) + ' %'}`, s: t, b: [['tr820:open', 'Voir']] }); }); });
   return out;
  };
 }

 // ======================= Actions =======================
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string' && a.startsWith('st818:mine:')) V.on = false;
  if (typeof a !== 'string' || !a.startsWith('tr820:')) return act0.apply(this, arguments);
  const [, op, x, ...r] = a.split(':'), id = [x, ...r].join(':');
  if (op === 'v') { V.on = x === '1'; tab = 'trips'; tripSub = 'stats'; render(); return; }
  if (op === 'open') { V.on = true; V.part = 'obj'; tab = 'trips'; tripSub = 'stats'; render(); return; }
  if (op === 'part') { V.part = x; render(); return; }
  if (op === 'gkm' || op === 'geur') { const G = goals(); G[op === 'gkm' ? 'km' : 'eur'] = +x; store.set('objectifs820', G); render(); return; }
  if (op === 'cal') { V.cal = x; render(); return; }
  if (op === 'altall') { altAll(); return; }
  if (op === 'alt') { showProfile(id); return; }
  if (op === 'altx') { const o = document.getElementById('alt820'); if (o) o.remove(); return; }
  if (op === 'cut') { CUT.f = 50; cutPanel(id); return; }
  if (op === 'cutx') { cutPanel(null); return; }
  if (op === 'cf') { CUT.f = Math.max(5, Math.min(95, CUT.f + +x)); const o = document.getElementById('cut820'); if (o && o._draw) o._draw(); return; }
  if (op === 'join') { if (joinNext(id)) { cutPanel(null); safe(() => { Trajets817.S.pick = null; }); render(); } return; }
  if (op === 'split') { if (splitAt(id, CUT.f / 100)) { cutPanel(null); safe(() => { Trajets817.S.pick = null; }); render(); } return; }
  return act0.apply(this, arguments);
 };
 window.Trajets820 = { V, goals, goalState, records, altitude, profileSvg, joinNext, splitAt, PL, placesJob, cellInfo, variants, kp, monthRows, page, JOB };
})();
