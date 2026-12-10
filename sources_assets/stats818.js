/* 8.18 : « Mes stats » dans Trajets, et deux boutons dans la fiche d'un trajet.
   56 meilleur temps sur un trajet répété · 57 grille « quand tu roules » · 61 types de route ·
   65 ce mois contre le même mois l'an dernier · 66 export tableur · 68 temps moteur au ralenti ·
   89 courbe du kilométrage · 60 carte souvenir d'un trajet · 62 revoir un trajet. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const LIST = [
  ['stats818', 'Mes stats (Trajets)', 'Records sur tes trajets répétés, grille des heures de route, types de route, comparaison avec l’an dernier, ralenti, courbe des km, export.'],
  ['souvenir818', 'Carte souvenir et revoir un trajet', 'Dans la fiche d’un trajet : une image à garder sur le téléphone, et le tracé qui se redessine.'],
  ['ralenti818', 'Temps moteur au ralenti', 'Compte le temps moteur tournant à l’arrêt et estime le carburant brûlé pour rien.'],
  ['routes818', 'Types de route', 'Retient en roulant si tu es en ville, sur route ou sur autoroute.']
 ];
 if (window.Try750) LIST.forEach(([id, l, d]) => Try750.register(id, l, d, '8.18'));
 const on = id => !window.Try750 || Try750.on(id);
 const e = s => esc(s);
 const n1 = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR');
 const n0 = v => Math.round(v).toLocaleString('fr-FR');
 const dur = m => { m = Math.round(m); const h = Math.floor(m / 60); return h ? h + ' h ' + String(m % 60).padStart(2, '0') : m + ' min'; };
 const card = (p, x) => `background:${p.card};border-radius:16px;padding:14px 16px;min-width:0;${x || ''}`;
 const h2 = t => `<div style="font-size:19px;font-weight:800;margin-bottom:8px">${t}</div>`;
 const J = () => window.Journeys733;
 const rows = () => safe(() => J().rows(), []) || [];
 const mins = t => Math.max(0, (t.end - t.start) / 60000);
 const ym = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
 const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
 const fresh = () => typeof car !== 'undefined' && car && Date.now() - (car.ts || 0) < 15000;
 // « Mes stats » vit dans la page Stats (une sous-page de plus ferait sortir l'heure de l'écran).
 const M = { mine: false };

 // ======================= Mesures en roulant (61, 68) et km du jour (89) =======================
 setInterval(() => safe(() => {
  const now = new Date(), k = ym(now), sp = safe(() => curSpeed().v, 0) || 0;
  if (on('routes818') && sp > 5 && typeof roadScene === 'function' && store.get('roadScene', 'auto') === 'auto') {   // 61 : une mesure toutes les 30 s
   if (!(now.getSeconds() % 30 < 10)) return;
   const sc = String(roadScene() || 'autre'), o = store.get('routes818', {}); o[k] = o[k] || {}; o[k][sc] = (o[k][sc] || 0) + 0.5; if (!o.since) o.since = Date.now(); store.set('routes818', o);
  }
 }), 10000);
 setInterval(() => safe(() => {   // 68 : moteur qui tourne, voiture immobile
  if (!on('ralenti818') || !fresh()) return;
  const rpm = val(car.rpm), batt = val(car.batt), sp = safe(() => curSpeed().v, 0) || 0;
  const running = rpm != null ? rpm > 400 : batt != null ? batt > 13.2 : false;
  if (!running || sp > 1) return;
  const k = ym(new Date()), o = store.get('ralenti818', {}); o[k] = (o[k] || 0) + 10; if (!o.since) o.since = Date.now(); o.src = rpm != null ? 'régime moteur' : 'tension batterie'; store.set('ralenti818', o);
 }), 10000);
 setInterval(() => safe(() => {   // 89 : un relevé du compteur par jour
  const km = typeof kmNow === 'function' ? kmNow() : null; if (!km) return;
  const d = new Date().toISOString().slice(0, 10), o = store.get('odo818', {}); if (o[d] === km) return; o[d] = km;
  const ks = Object.keys(o).sort(); if (ks.length > 800) delete o[ks[0]]; store.set('odo818', o);
 }), 60000);

 // ======================= 56. Records =======================
 const place = s => String(s || '').split(',')[0].trim();
 function records(all) {
  const m = new Map();
  all.forEach(t => { const a = place(t.from), b = place(t.to), mn = mins(t); if (!a || !b || a === b || mn < 3 || !(t.km > 1)) return; const k = a + ' → ' + b; const o = m.get(k) || { k, L: [] }; o.L.push({ mn, t }); m.set(k, o); });
  return [...m.values()].filter(o => o.L.length >= 3).map(o => { const best = o.L.reduce((x, y) => y.mn < x.mn ? y : x), avg = o.L.reduce((s, x) => s + x.mn, 0) / o.L.length, last = o.L.reduce((x, y) => y.t.start > x.t.start ? y : x);
   const hr = {}; o.L.forEach(x => { const h = new Date(x.t.start).getHours(); (hr[h] = hr[h] || []).push(x.mn); });
   const bestH = Object.entries(hr).filter(([, v]) => v.length >= 2).map(([h, v]) => [+h, v.reduce((a, b) => a + b, 0) / v.length]).sort((a, b) => a[1] - b[1])[0];
   return { k: o.k, n: o.L.length, best, avg, last, bestH }; }).sort((a, b) => b.n - a.n).slice(0, 6);
 }
 // Nouveau record : annoncé quand le trajet se termine.
 let lastN = rows().length;
 setInterval(() => safe(() => {
  const all = rows(); if (all.length <= lastN) { lastN = all.length; return; } lastN = all.length;
  const t = all[0], a = place(t.from), b = place(t.to); if (!on('stats818') || !a || !b) return;
  const same = all.filter(x => place(x.from) === a && place(x.to) === b); if (same.length < 3) return;
  if (same.slice(1).every(x => mins(x) > mins(t))) toast('🏆 Record sur ' + a + ' → ' + b + ' : ' + dur(mins(t)));
 }), 60000);

 // ======================= 57. Grille des heures =======================
 function grid(all) {
  const G = Array.from({ length: 7 }, () => new Array(24).fill(0));
  all.forEach(t => { let s = t.start; const end = Math.min(t.end, t.start + 6 * 3600e3); while (s < end) { const d = new Date(s), nx = Math.min(end, new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours() + 1).getTime()); G[(d.getDay() + 6) % 7][d.getHours()] += (nx - s) / 60000; s = nx; } });
  return G;
 }
 function gridHtml(p, G) {
  const mx = Math.max(1, ...G.flat()), J7 = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  let busy = [0, 0, 0]; G.forEach((r, d) => r.forEach((v, h) => { if (v > busy[2]) busy = [d, h, v]; }));
  const cell = v => { const k = v / mx; return `<div title="${Math.round(v)} min" style="height:22px;border-radius:4px;background:${v ? p.acc : p.card2};opacity:${v ? (0.25 + 0.75 * k).toFixed(2) : 1}"></div>`; };
  return `<div style="display:grid;grid-template-columns:40px repeat(24,minmax(0,1fr));gap:3px;align-items:center">${G.map((r, d) => `<div style="font-size:13px;color:${p.mut}">${J7[d]}</div>${r.map(cell).join('')}`).join('')}
   <div></div>${Array.from({ length: 24 }, (_, h) => `<div style="font-size:11px;color:${p.mut};text-align:center">${h % 3 ? '' : h + 'h'}</div>`).join('')}</div>
   <div style="font-size:14px;color:${p.mut};margin-top:6px">${busy[2] ? 'Ton créneau le plus chargé : ' + ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'][busy[0]] + ' ' + busy[1] + ' h – ' + (busy[1] + 1) + ' h.' : 'Pas encore de trajets.'}</div>`;
 }

 // ======================= 61. Types de route =======================
 const SC = { autoroute: ['Autoroute', '#3D8BFF'], ville: ['Ville', '#E0312B'], village: ['Village', '#F0A030'], campagne: ['Route', '#5BC07A'], foret: ['Forêt', '#2E8B57'], montagne: ['Montagne', '#9B7BD8'], mer: ['Bord de mer', '#2BB3C0'] };
 function routesHtml(p) {
  const o = store.get('routes818', {}), tot = {};
  Object.keys(o).filter(k => /^\d{4}-/.test(k)).forEach(k => Object.entries(o[k]).forEach(([s, v]) => { tot[s] = (tot[s] || 0) + v; }));
  const all = Object.values(tot).reduce((a, b) => a + b, 0);
  if (!all) return `<div style="color:${p.mut};font-size:15px">Les mesures commencent maintenant : reviens après quelques trajets.</div>`;
  const L = Object.entries(tot).sort((a, b) => b[1] - a[1]);
  return `<div style="display:flex;height:26px;border-radius:8px;overflow:hidden;margin-bottom:10px">${L.map(([s, v]) => `<div style="width:${(v / all * 100).toFixed(1)}%;background:${(SC[s] || [s, '#888'])[1]}"></div>`).join('')}</div>
   ${L.map(([s, v]) => `<div style="display:flex;justify-content:space-between;font-size:16px;padding:3px 0"><span><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${(SC[s] || [s, '#888'])[1]};margin-right:8px"></i>${e((SC[s] || [s])[0])}</span><b>${Math.round(v / all * 100)} % · ${dur(v)}</b></div>`).join('')}
   <div style="font-size:13px;color:${p.mut};margin-top:6px">Mesuré depuis le ${new Date(o.since || Date.now()).toLocaleDateString('fr-FR')}, d’après le décor reconnu (OpenStreetMap).</div>`;
 }

 // ======================= 65. Ce mois contre l'an dernier =======================
 function sums(L) { const k = safe(() => Trajets817.kpis(L), null), n = k ? k.n : { km: L.reduce((s, t) => s + (+t.km || 0), 0), minutes: L.reduce((s, t) => s + mins(t), 0), euros: 0, knownCost: 0 }; return { km: n.km || 0, min: n.minutes || 0, eur: n.knownCost ? n.euros : null, cons: k ? k.cons : 0, n: L.length }; }
 function compareHtml(p, all) {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
  const span = (yy, mm, dd) => { const a = +new Date(yy, mm, 1), b = dd ? +new Date(yy, mm, dd + 1) : +new Date(yy, mm + 1, 1); return all.filter(t => t.start >= a && t.start < b); };
  const A = sums(span(y, m, d)), B = sums(span(y - 1, m, d)), Bf = sums(span(y - 1, m)), P1 = sums(span(m ? y : y - 1, m ? m - 1 : 11, d));
  const line = (lbl, a, b, f, better) => { const diff = b ? (a - b) / b * 100 : null, good = diff == null ? null : better === 'low' ? diff <= 0 : diff >= 0;
   return `<div style="display:grid;grid-template-columns:1.1fr 1fr 1fr 0.8fr;gap:8px;padding:7px 0;border-top:1px solid #ffffff12;font-size:16px;align-items:center"><span style="color:${p.mut}">${lbl}</span><b>${a == null ? '—' : f(a)}</b><span>${b == null || !b ? '—' : f(b)}</span><span style="font-weight:800;color:${diff == null ? p.mut : good ? '#5BC07A' : '#F0A030'}">${diff == null ? '' : (diff > 0 ? '+' : '') + Math.round(diff) + ' %'}</span></div>`; };
  const mo = MOIS[m];
  return `<div style="display:grid;grid-template-columns:1.1fr 1fr 1fr 0.8fr;gap:8px;font-size:13px;color:${p.mut};font-weight:700"><span></span><span>${mo} ${y}<br>(1er–${d})</span><span>${mo} ${y - 1}<br>(1er–${d})</span><span>écart</span></div>
   ${line('Kilomètres', A.km, B.km, n0)}${line('Trajets', A.n, B.n, n0)}${line('Au volant', A.min, B.min, dur)}${line('Carburant', A.eur, B.eur, v => n0(v) + ' €', 'low')}${line('Conso moyenne', A.cons || null, B.cons || null, v => n1(v) + ' L/100', 'low')}
   <div style="font-size:14px;color:${p.mut};margin-top:8px">${Bf.n ? `Tout ${mo} ${y - 1} : ${n0(Bf.km)} km en ${Bf.n} trajets.` : `Pas de trajet enregistré en ${mo} ${y - 1}.`} ${P1.n ? `Le mois dernier à la même date : ${n0(P1.km)} km.` : ''}</div>`;
 }

 // ======================= 68. Ralenti =======================
 function idleHtml(p) {
  const o = store.get('ralenti818', {}), k = ym(new Date()), lh = +store.get('ralentiLh818', 0.6), pr = safe(() => fuelPrice(), 1.85) || 1.85;
  const sec = o[k] || 0, all = Object.keys(o).filter(x => /^\d{4}-/.test(x)).reduce((s, x) => s + o[x], 0);
  const L = h => h * lh, row = (a, s) => `<div style="display:flex;justify-content:space-between;font-size:16px;padding:4px 0"><span style="color:${p.mut}">${a}</span><b>${dur(s / 60)} · ≈ ${n1(L(s / 3600))} L · ≈ ${n1(L(s / 3600) * pr)} €</b></div>`;
  return `${row('Ce mois', sec)}${row('Depuis le ' + new Date(o.since || Date.now()).toLocaleDateString('fr-FR'), all)}
   <div style="display:flex;gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap"><span style="font-size:14px;color:${p.mut}">Consommation au ralenti :</span>${[0.5, 0.6, 0.8, 1].map(v => chipBtn(p, 'st818:lh:' + v, String(v).replace('.', ',') + ' L/h', lh === v)).join('')}</div>
   <div style="font-size:13px;color:${p.mut};margin-top:6px">Estimation : moteur tournant (${e(o.src || 'régime moteur ou tension > 13,2 V')}) et voiture immobile. Le 1.2 PureTech brûle environ 0,5 à 0,8 L/h au ralenti.</div>`;
 }

 // ======================= 89. Courbe du kilométrage =======================
 function odoPoints() {
  const P = [];
  Object.entries(store.get('odo818', {})).forEach(([d, km]) => P.push([+new Date(d + 'T12:00:00'), +km]));
  safe(() => store.get('trkIndex', []).forEach(t => { if (t.o1 > 1000) P.push([t.t1, t.o1]); }));
  safe(() => store.get('serviceLog', []).forEach(s => { if (+s.km > 1000 && s.date) P.push([+new Date(s.date + 'T12:00:00'), +s.km]); }));
  const m = new Map(); P.filter(x => isFinite(x[0]) && isFinite(x[1])).forEach(([t, k]) => { const d = new Date(t).toISOString().slice(0, 10); m.set(d, Math.max(m.get(d) || 0, k)); });
  return [...m.entries()].map(([d, k]) => [+new Date(d + 'T12:00:00'), k]).sort((a, b) => a[0] - b[0]);
 }
 function odoHtml(p) {
  const P = odoPoints();
  if (P.length < 2) return `<div style="color:${p.mut};font-size:15px">Il faut au moins deux relevés du compteur (lus sur la voiture chaque jour, ou notés dans le carnet d’entretien).</div>`;
  const w = 560, h = 170, x0 = P[0][0], x1 = P[P.length - 1][0], y0 = P[0][1], y1 = P[P.length - 1][1];
  const X = t => 30 + (t - x0) / Math.max(1, x1 - x0) * (w - 40), Y = k => h - 22 - (k - y0) / Math.max(1, y1 - y0) * (h - 40);
  const perDay = (y1 - y0) / Math.max(1, (x1 - x0) / 864e5), perYear = perDay * 365;
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" style="display:block"><polyline points="${P.map(q => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join(' ')}" fill="none" stroke="${p.acc}" stroke-width="3" stroke-linejoin="round"/>
   ${P.length < 40 ? P.map(q => `<circle cx="${X(q[0]).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="3.5" fill="${p.acc}"/>`).join('') : ''}
   <text x="30" y="${h - 4}" fill="${p.mut}" font-size="12">${new Date(x0).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}</text><text x="${w - 10}" y="${h - 4}" text-anchor="end" fill="${p.mut}" font-size="12">${new Date(x1).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}</text>
   <text x="30" y="14" fill="${p.mut}" font-size="12">${n0(y1)} km</text></svg>
   <div style="font-size:15px;margin-top:4px">≈ <b>${n0(perYear)} km/an</b> à ce rythme (${n1(perDay)} km/jour) · 100 000 km atteints ${y1 >= 100000 ? 'déjà' : 'vers ' + new Date(x1 + (100000 - y1) / Math.max(0.1, perDay) * 864e5).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}.</div>`;
 }

 // ======================= 66. Export tableur =======================
 const csvCell = v => { const s = String(v == null ? '' : v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
 const dec = v => v == null || v === '' || !isFinite(v) ? '' : String(Math.round(v * 100) / 100).replace('.', ',');
 function exportCsv(kind) {
  let name, lines;
  if (kind === 'entretien') {
   name = 'entretien-2008.csv';
   lines = [['Date', 'Intervention', 'Kilométrage', 'Coût (€)', 'Note']].concat(store.get('serviceLog', []).map(s => [s.date, s.type, s.km, String(s.cost || '').replace('.', ','), s.note]));
  } else {
   name = 'trajets-2008.csv';
   lines = [['Date', 'Départ (heure)', 'Arrivée (heure)', 'De', 'À', 'Km', 'Durée (min)', 'Conso (L/100)', 'Prix (€/L)', 'Coût (€)', 'Vitesse max', 'Conducteur']].concat(rows().slice().reverse().map(t => { const c = safe(() => J().cost(t), null), d = new Date(t.start);
    return [d.toLocaleDateString('fr-FR'), d.toTimeString().slice(0, 5), new Date(t.end).toTimeString().slice(0, 5), t.from, t.to, dec(t.km), Math.round(mins(t)), dec(t.cons), dec(t.price), dec(c), t.max || '', t.driver || '']; }));
  }
  const text = '﻿' + lines.map(r => r.map(csvCell).join(';')).join('\r\n');
  const r = safe(() => Transfer738.saveText(name, 'text/csv', text), { ok: false });
  if (r && r.ok) { safe(() => Transfer738.showQR(r.path || name)); toast('Fichier prêt : scanne le QR pour l’avoir sur le téléphone.'); }
  else toast('Export impossible' + (r && r.error ? ' : ' + r.error : ' (module de transfert absent).'));
  return text;
 }

 // ======================= Page « Mes stats » =======================
 const switcher = p => `<div style="display:flex;gap:8px;margin:0 0 10px">${chipBtn(p, 'st818:mine:0', 'Stats', !M.mine)}${chipBtn(p, 'st818:mine:1', '🏆 Mes stats : records, heures, ralenti, km', M.mine)}</div>`;
 function page(p) {
  const all = rows(), rec = records(all);
  const recHtml = rec.length ? rec.map(r => { const dl = mins(r.last.t) - r.best.mn;
   return `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #ffffff12"><div style="flex:1;min-width:0"><b style="font-size:16px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(r.k)}</b><span style="font-size:13.5px;color:${p.mut}">${r.n} fois · moyenne ${dur(r.avg)}${r.bestH ? ' · plus rapide en partant vers ' + r.bestH[0] + ' h' : ''}</span></div>
    <div style="text-align:right"><div style="font-size:18px;font-weight:800">🏆 ${dur(r.best.mn)}</div><div style="font-size:13px;color:${dl <= 0.5 ? '#5BC07A' : p.mut}">dernier : ${dl <= 0.5 ? 'record !' : '+' + dur(dl)}</div></div></div>`; }).join('') : `<div style="color:${p.mut};font-size:15px">Un trajet fait au moins 3 fois (même départ, même arrivée) apparaîtra ici avec son meilleur temps.</div>`;
  const body = `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px">
   <div style="${card(p)}">${h2('🏆 Meilleurs temps')}${recHtml}</div>
   <div style="${card(p)}">${h2('📅 Ce mois contre l’an dernier')}${compareHtml(p, all)}</div>
   <div style="${card(p, 'grid-column:1/-1')}">${h2('🕑 Quand tu roules')}${gridHtml(p, grid(all))}</div>
   ${on('routes818') ? `<div style="${card(p)}">${h2('🛣️ Types de route')}${routesHtml(p)}</div>` : ''}
   ${on('ralenti818') ? `<div style="${card(p)}">${h2('⏱️ Moteur au ralenti')}${idleHtml(p)}</div>` : ''}
   <div style="${card(p)}">${h2('📈 Kilométrage')}${odoHtml(p)}</div>
   <div style="${card(p)}">${h2('📤 Export tableur')}<div style="font-size:15px;color:${p.mut};margin-bottom:10px">Un fichier .csv (Excel, LibreOffice, Google Sheets) à récupérer sur le téléphone par QR.</div><div style="display:flex;gap:8px;flex-wrap:wrap">${chipBtn(p, 'st818:csv:trajets', 'Trajets (' + all.length + ')', true)}${chipBtn(p, 'st818:csv:entretien', 'Carnet d’entretien')}</div></div></div>`;
  return pageFrame(p, `${switcher(p)}<div class="scroll" style="overflow:auto;padding:4px 2px 20px;min-height:0">${body}</div>`);
 }
 const pt0 = window.pageTrips;
 window.pageTrips = function (p) {
  if (tripSub === 'stats818') tripSub = 'stats';
  if (tripSub === 'stats' && M.mine && on('stats818')) return page(p);
  let h = pt0.apply(this, arguments);
  if (tripSub === 'stats' && on('stats818') && typeof h === 'string') h = h.replace(/(<div (?:data-page81[68]="1" )*style="min-height:0;display:flex;flex-direction:column">)/, '$1' + switcher(p));
  if (on('souvenir818') && typeof h === 'string' && tripSub === 'hist') { const id = safe(() => Trajets817.S.pick, null);
   if (id) h = h.replace('<button data-act="tj817:close"', `<button data-act="st818:replay:${e(id)}" style="flex:none;height:48px;padding:0 14px;border-radius:14px;background:${p.card2};color:${p.txt};font-size:15px;font-weight:700">▶ Revoir</button><button data-act="st818:card:${e(id)}" style="flex:none;height:48px;padding:0 14px;border-radius:14px;background:${p.card2};color:${p.txt};font-size:15px;font-weight:700">🖼 Souvenir</button><button data-act="tj817:close"`); }
  return h;
 };

 // ======================= 62. Revoir un trajet =======================
 function trackOf(id) { const t = rows().find(x => x.id === id); return { t, pts: t && t.track ? safe(() => trkLoad(t.id), []) : [] }; }
 function proj(pts, w, h, pad) {
  const la = pts.map(q => q[0]), lo = pts.map(q => q[1]), mnx = Math.min(...lo), mxx = Math.max(...lo), mny = Math.min(...la), mxy = Math.max(...la);
  const kx = Math.cos((mny + mxy) / 2 * Math.PI / 180), sx = (mxx - mnx) * kx || 1e-5, sy = (mxy - mny) || 1e-5, s = Math.min((w - 2 * pad) / sx, (h - 2 * pad) / sy), ox = (w - sx * s) / 2, oy = (h - sy * s) / 2;
  return q => [ox + (q[1] - mnx) * kx * s, h - (oy + (q[0] - mny) * s)];
 }
 function replay(id, speed) {
  const { t, pts } = trackOf(id); if (!t || pts.length < 2) { toast('Pas de tracé pour ce trajet.'); return; }
  const p = curP || palette(), w = 1000, h = 520, f = proj(pts, w, h, 30), xy = pts.map(f), d = 'M' + xy.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L');
  const secs = Math.max(4, Math.min(14, mins(t) / 6)) / (speed || 1);
  const old = document.getElementById('rp818'); if (old) old.remove();
  const o = document.createElement('div'); o.id = 'rp818';
  o.style.cssText = 'position:absolute;inset:0;z-index:70;background:#05080bee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px';
  o.innerHTML = `<div style="display:flex;align-items:center;gap:12px;width:${w}px;color:#fff"><div style="flex:1;min-width:0"><div style="font-size:22px;font-weight:800">${e(place(t.from) || 'Départ')} → ${e(place(t.to) || 'Arrivée')}</div><div style="font-size:15px;color:#9aa">${new Date(t.start).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} · ${n1(+t.km || 0)} km · ${dur(mins(t))}</div></div>
   <button data-act="st818:replay:${e(id)}:2" style="height:48px;padding:0 16px;border-radius:14px;background:#ffffff1a;color:#fff;font-size:16px;font-weight:700">Rejouer ×2</button><button data-act="st818:rpx" style="height:48px;padding:0 16px;border-radius:14px;background:#ffffff1a;color:#fff;font-size:16px;font-weight:700">✕ Fermer</button></div>
   <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="background:#1d2a33;border-radius:18px"><path d="${d}" fill="none" stroke="#ffffff22" stroke-width="5" stroke-linejoin="round"/><path id="rpl818" d="${d}" fill="none" stroke="${p.acc || '#61b1ff'}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
   <circle cx="${xy[0][0]}" cy="${xy[0][1]}" r="8" fill="#5BC07A"/><circle cx="${xy[xy.length - 1][0]}" cy="${xy[xy.length - 1][1]}" r="8" fill="#E0312B"/>
   <circle r="11" fill="#fff" stroke="${p.acc || '#61b1ff'}" stroke-width="4"><animateMotion dur="${secs}s" fill="freeze" path="${d}"/></circle></svg>
   <div id="rpt818" style="color:#cfd8dc;font-size:17px;font-weight:600">${hm(t.start)}</div>`;
  (document.getElementById('screen') || document.body).appendChild(o);
  const pl = o.querySelector('#rpl818'), L = safe(() => pl.getTotalLength(), 3000);
  pl.style.strokeDasharray = L; pl.style.strokeDashoffset = L;
  pl.getBoundingClientRect();
  pl.style.transition = `stroke-dashoffset ${secs}s linear`; pl.style.strokeDashoffset = '0';
  const t0 = performance.now(), lbl = o.querySelector('#rpt818');
  (function tickF(now) { if (!o.isConnected) return; const k = Math.min(1, (now - t0) / (secs * 1000)); if (lbl) lbl.textContent = hm(t.start + (t.end - t.start) * k) + (k >= 1 ? ' · arrivée' : ''); if (k < 1) requestAnimationFrame(tickF); })(t0);
 }
 const hm = t => new Date(t).toTimeString().slice(0, 5);

 // ======================= 60. Carte souvenir =======================
 function souvenir(id) {
  const { t, pts } = trackOf(id); if (!t) return;
  const W = 1200, H = 675, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0f1c2b'); gr.addColorStop(1, '#2a1830'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (pts.length > 1) { const f = proj(pts, 700, 560, 30); g.save(); g.translate(460, 60); g.lineJoin = g.lineCap = 'round';
   g.strokeStyle = '#ffffff22'; g.lineWidth = 14; g.beginPath(); pts.forEach((q, i) => { const [x, y] = f(q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
   const lg = g.createLinearGradient(0, 0, 700, 560); lg.addColorStop(0, '#61b1ff'); lg.addColorStop(1, '#ff6b9a'); g.strokeStyle = lg; g.lineWidth = 7; g.stroke();
   [[pts[0], '#5BC07A'], [pts[pts.length - 1], '#E0312B']].forEach(([q, c]) => { const [x, y] = f(q); g.fillStyle = c; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }); g.restore(); }
  g.fillStyle = '#fff'; g.font = '800 46px Inter, sans-serif';
  const wrap = (s, x, y, mw, lh) => { const w = String(s).split(' '); let l = ''; for (const m of w) { if (g.measureText(l + m).width > mw && l) { g.fillText(l, x, y); y += lh; l = ''; } l += m + ' '; } g.fillText(l, x, y); return y; };
  let y = wrap((place(t.from) || 'Départ') + ' → ' + (place(t.to) || 'Arrivée'), 60, 120, 400, 54);
  g.font = '600 24px Inter, sans-serif'; g.fillStyle = '#b8c4cc'; g.fillText(new Date(t.start).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), 60, y + 46);
  const st = [['Distance', n1(+t.km || 0) + ' km'], ['Durée', dur(mins(t))], ['Vitesse moy.', Math.round((+t.km || 0) / Math.max(0.01, mins(t) / 60)) + ' km/h'], ['Conso', t.cons ? n1(t.cons) + ' L/100' : '—']];
  st.forEach(([a, b], i) => { const yy = y + 120 + i * 84; g.fillStyle = '#8fa0ab'; g.font = '600 20px Inter, sans-serif'; g.fillText(a, 60, yy); g.fillStyle = '#fff'; g.font = '800 38px Inter, sans-serif'; g.fillText(b, 60, yy + 40); });
  g.fillStyle = '#ffffff66'; g.font = '600 18px Inter, sans-serif'; g.fillText('Peugeot 2008 GT Line · Accueil 2008', 60, H - 34);
  const url = cv.toDataURL('image/jpeg', 0.9), name = 'souvenir-' + String(t.id).replace(/[^a-z0-9-]/gi, '') + '.html';
  const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Souvenir de trajet</title><body style="margin:0;background:#111;color:#eee;font-family:sans-serif;text-align:center"><img src="${url}" alt="Carte souvenir du trajet" style="max-width:100%;display:block;margin:0 auto"><p>Appui long sur l’image → « Enregistrer l’image ».</p><a download="souvenir.jpg" href="${url}" style="color:#7cf">Télécharger l’image</a></body></html>`;
  const p = curP || palette(), old = document.getElementById('rp818'); if (old) old.remove();
  const o = document.createElement('div'); o.id = 'rp818'; o.style.cssText = 'position:absolute;inset:0;z-index:70;background:#05080bee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px';
  o.innerHTML = `<img src="${url}" alt="" style="width:840px;border-radius:16px;box-shadow:0 20px 50px #000"><div style="display:flex;gap:10px"><button data-act="st818:send:${e(id)}" style="height:52px;padding:0 20px;border-radius:14px;background:${p.acc};color:${p.onAcc};font-size:17px;font-weight:700">📱 Sur le téléphone (QR)</button><button data-act="st818:rpx" style="height:52px;padding:0 20px;border-radius:14px;background:#ffffff1a;color:#fff;font-size:17px;font-weight:700">✕ Fermer</button></div>`;
  (document.getElementById('screen') || document.body).appendChild(o);
  souvenir.last = { name, html };
 }

 // ======================= Actions =======================
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'tsub:stats818') { tripSub = 'stats'; M.mine = true; tab = 'trips'; render(); return; }
  if (typeof a === 'string' && a.indexOf('tsub:') === 0) M.mine = false;
  if (typeof a !== 'string' || a.indexOf('st818:') !== 0) return act0.apply(this, arguments);
  const [, op, x, y] = a.split(':');
  if (op === 'mine') { M.mine = x === '1'; tripSub = 'stats'; render(); return; }
  if (op === 'lh') { store.set('ralentiLh818', +x); render(); return; }
  if (op === 'csv') { exportCsv(x); return; }
  if (op === 'replay') { replay(x, +y || 1); return; }
  if (op === 'card') { souvenir(x); return; }
  if (op === 'send') { const s = souvenir.last; if (!s) return; const r = safe(() => Transfer738.saveText(s.name, 'text/html', s.html), { ok: false }); if (r && r.ok) { const o = document.getElementById('rp818'); if (o) o.remove(); safe(() => Transfer738.showQR(r.path || s.name)); } else toast('Envoi impossible' + (r && r.error ? ' : ' + r.error : '.')); return; }
  if (op === 'rpx') { const o = document.getElementById('rp818'); if (o) o.remove(); return; }
 };
 window.Stats818 = { M, records, grid, odoPoints, exportCsv, souvenir, replay, page };
})();
