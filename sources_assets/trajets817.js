/* 8.17 : chantier 4, « Trajets refait » (choix du 9/12/2026, docs/chantiers/CHANTIERS_RETENUS.md).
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
 const S = { pick: null, old: false };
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
 const route = t => { const a = place(t.from), b = place(t.to);
  if (!a && !b) return 'Trajet sans adresse';
  if (a && a === b) return 'Dans ' + escH(a);
  return `${escH(a || 'Départ ?')} → ${escH(b || 'Arrivée ?')}`; };

 // ---------- Tracé en SVG (mis en cache : le décodage coûte) ----------
 const cache = new Map();
 function pts(t) {
  if (!t.track) return [];
  if (cache.has(t.id)) return cache.get(t.id);
  let p = safe(() => trkLoad(t.id), []) || [];
  if (p.length > 160) { const k = Math.ceil(p.length / 160); p = p.filter((_, i) => i % k === 0 || i === p.length - 1); }
  if (cache.size > 80) cache.clear();
  cache.set(t.id, p); return p;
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
  const cards = list.slice(0, 60).map(t => { const c = costOf(t);
   return `<button data-act="tj817:pick:${escH(t.id)}" style="display:flex;gap:14px;align-items:center;width:100%;min-height:84px;padding:8px;border-radius:16px;background:${S.pick === t.id ? p.card2 : p.card};color:${p.txt};text-align:left;margin-bottom:8px;${S.pick === t.id ? `outline:2px solid ${col}` : ''}">
    ${svg(t, 120, 68, '#61b1ff')}<div style="flex:1;min-width:0"><div style="font-size:13px;color:${p.mut};font-weight:600">${when(t.start)}</div>
    <div style="font-size:18px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${route(t)}</div>
    <div style="font-size:15px;color:${p.mut}">${n1(+t.km || 0)} km · ${dur(mins(t))}${c != null ? ' · ' + eur(c) : ''}</div></div></button>`; }).join('');
  const days = perDay(all), mx = Math.max(1, ...days.map(d => d.km)), fq = frequent(all);
  const right = `<div style="background:${p.card};border-radius:16px;padding:14px 18px;min-height:0;overflow-y:auto">
   <div style="font-size:18px;font-weight:700">Km par jour</div>
   <div style="display:flex;align-items:flex-end;gap:10px;height:150px;margin-top:10px">${days.map(d => `<div style="flex:1;text-align:center;min-width:0"><div style="font-size:12px;color:${p.mut};margin-bottom:3px">${d.km ? Math.round(d.km) : ''}</div><div style="height:${Math.max(3, d.km / mx * 110)}px;background:${d.today ? col : '#3A3B44'};border-radius:6px 6px 0 0"></div><div style="font-size:13px;color:${d.today ? p.txt : p.mut};margin-top:4px;font-weight:${d.today ? 700 : 500}">${d.lbl}</div></div>`).join('')}</div>
   <div style="font-size:18px;font-weight:700;margin-top:18px">Trajets fréquents</div>
   ${fq.length ? fq.map(o => `<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid #ffffff12;margin-top:6px;font-size:15px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escH(o.k)}</span><b style="white-space:nowrap">×${o.n} · ${dur(o.min / o.n)}</b></div>`).join('') : `<div style="font-size:15px;color:${p.mut};margin-top:8px">Ils apparaissent quand tu fais au moins deux fois le même trajet.</div>`}</div>`;
  const pick = S.pick && all.find(t => t.id === S.pick);
  const head = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap">${PER.map(([v, l]) => chipBtn(p, 'tj817:per:' + v, l, st.period === v)).join('')}<span style="flex:1"></span>${chipBtn(p, 'tj817:old', '🔎 Recherche avancée')}</div>`;
  const body = `${head}
  <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:10px">${kpi(perLbl(), n1(k.n.km) + ' km')}${kpi('Au volant', dur(k.n.minutes))}${kpi('Carburant', k.n.knownCost ? eur(k.n.euros) : '—')}${kpi('Conso moyenne', k.cons > 0 ? n1(k.cons) + ' L/100' : '—')}</div>
  <div style="display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:12px;flex:1;min-height:0;position:relative">
   <div class="scroll" style="min-height:0;overflow-y:auto">${live}${cards || `<div style="text-align:center;padding:40px 20px;color:${p.mut};font-size:18px">Aucun trajet sur cette période.<br><span style="font-size:15px">Chaque trajet s’enregistre tout seul quand tu roules.</span></div>`}</div>
   ${pick ? detail(p, pick) : right}</div>`;
  return pageFrame(p, `<div style="display:flex;flex-direction:column;flex:1;min-height:0" data-tj817="1">${body}</div>`);
 }
 function detail(p, t) {
  const c = costOf(t), m = mins(t), v = m > 0 ? (+t.km || 0) / (m / 60) : 0;
  const tile = (a, b) => `<div style="background:${p.card2};border-radius:12px;padding:10px 12px;min-width:0"><div style="font-size:13px;color:${p.mut}">${a}</div><div style="font-weight:800;font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${b}</div></div>`;
  return `<div style="background:${p.card};border-radius:16px;padding:14px 16px;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px">
   <div style="display:flex;align-items:flex-start;gap:10px"><div style="flex:1;min-width:0"><div style="font-size:13px;color:${p.mut};font-weight:600">${when(t.start)} → ${hhmm(t.end)}</div><div style="font-size:22px;font-weight:800;line-height:1.2">${route(t)}</div></div>
   <button data-act="tj817:close" aria-label="Fermer" style="flex:none;width:48px;height:48px;border-radius:50%;background:${p.card2};color:${p.txt};font-size:20px">✕</button></div>
   ${svg(t, 470, 210, '#61b1ff', true)}
   <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${tile('Distance', n1(+t.km || 0) + ' km')}${tile('Durée', dur(m))}${tile('Vitesse moy.', v ? Math.round(v) + ' km/h' : '—')}${tile('Vitesse max', t.max > 0 ? Math.round(t.max) + ' km/h' : '—')}${tile('Conso', t.cons > 0 ? n1(t.cons) + ' L/100' : '—')}${tile('Coût', c != null ? eur(c) : '—')}</div>
   ${t.from || t.to ? `<div style="font-size:14px;color:${p.mut}">${escH(t.from || '?')} → ${escH(t.to || '?')}</div>` : ''}
   ${t.note ? `<div style="font-size:15px;color:${p.mut}">📝 ${escH(t.note)}</div>` : ''}
   <div style="display:flex;gap:8px;flex-wrap:wrap">${chipBtn(p, 'journey733:select:' + escH(t.id), 'Carte et détails', true)}</div></div>`;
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
   if (op === 'pick') S.pick = S.pick === v ? null : v;
   else if (op === 'close') S.pick = null;
   else if (op === 'per') { J().state.period = v; S.pick = null; }
   else if (op === 'old') S.old = true;
   else if (op === 'new') { S.old = false; J().state.selected = null; }
   else if (op === 'live') { S.old = true; }
   tab = 'trips'; tripSub = 'hist'; safe(() => render()); return;
  }
  if (a === 'tsub:hist') { S.pick = null; if (J()) J().state.view = 'history'; }
  return a0.apply(this, arguments);
 };
 window.Trajets817 = { S, page, svg, when, perDay, frequent, kpis };
})();
