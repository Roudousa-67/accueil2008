/* 8.05 (1/3) : endroits mémorisés, coût réel de la 2008, suivi moteur (1.2 PureTech), mode voiture prêtée,
   sauvegarde en dehors du poste (clé USB, téléphone), profil selon le téléphone Bluetooth, compteur de 4G.
   Le pont Android Extra805Native (volume, Bluetooth, 4G, clé USB) est optionnel : sans lui, chaque fonction
   le dit au lieu de planter. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const N = () => window.Extra805Native || null;
 const nj = (f, d) => safe(() => JSON.parse(f()), d);
 const P = () => safe(() => curP, null) || palette();
 const norm = s => String(s).replace(/[’‘]/g, "'").trim();
 const DAY = 86400000;
 const eur = n => (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
 const km0 = n => Math.round(n).toLocaleString('fr-FR') + ' km';
 const dateFr = t => new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
 const inp = (p, key, val, ph, w, type) => `<input data-s805="${key}" value="${esc(val == null ? '' : String(val))}" placeholder="${esc(ph || '')}" inputmode="${type === 'num' ? 'decimal' : 'text'}" style="width:${w || 140}px;height:44px;border-radius:10px;border:1px solid ${p.light ? '#0002' : '#fff3'};background:${p.card2};color:${p.txt};padding:0 12px;font-size:16px">`;
 const odo = () => safe(() => Number(odoCar47()) || 0, 0) || Number(store.get('odoManual', 0)) || 0;
 const box = (p, extra) => `background:${p.card2};border-radius:16px;padding:16px 18px;${extra || ''}`;
 const H = {};   // gestionnaires des champs de saisie (data-s805)
 document.addEventListener('change', e => { const el = e.target; if (!el || !el.dataset || !el.dataset.s805) return; const h = H[el.dataset.s805.split(':')[0]]; if (h) safe(() => h(el.dataset.s805, el.value.trim())); });
 function findPage(cat, name) { const c = SETCATS.find(x => norm(x[0]) === norm(cat)); const i = c ? c[1].findIndex(s => norm(s[0]) === norm(name)) : -1; return i < 0 ? null : [c, i]; }
 function addPage(cat, name, fn) { const c = SETCATS.find(x => norm(x[0]) === norm(cat)); if (c && !c[1].some(s => norm(s[0]) === norm(name))) c[1].push([name, fn]); }
 function wrapPage(cat, name, rows, before) { const f = findPage(cat, name); if (!f) return false; const [c, i] = f, f0 = c[1][i][1]; c[1][i] = [c[1][i][0], p => before ? safe(() => rows(p), '') + safe(() => f0(p), '') : safe(() => f0(p), '') + safe(() => rows(p), '')]; return true; }
 const acts = {};   // actions « x805:… »
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string') { const m = a.match(/^([a-z]+805):(.*)$/); if (m && acts[m[1]]) { safe(() => acts[m[1]](m[2])); return; } }
  return act0.apply(this, arguments);
 };
 const after = [];   // retouches après chaque affichage
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); after.forEach(f => safe(f)); return o; };

 // ======================= 1. Endroits mémorisés en un clic =======================
 const CATS = [['parking', '🅿', 'Parking gratuit'], ['danger', '⚠', 'Nid-de-poule / danger'], ['garage', '🔧', 'Bon garage'], ['resto', '🍴', 'Bonne adresse'], ['autre', '⭐', 'Autre']];
 const places = () => store.get('places805', []);
 function savePlace() {
  const l = safe(() => loc, null); if (!l || !Number.isFinite(l.lat)) { toast('Position GPS pas encore connue.'); return; }
  const list = places(), name = safe(() => trkPlace(), '') || (l.lat.toFixed(5) + ', ' + l.lon.toFixed(5));
  const it = { id: Date.now().toString(36), lat: +l.lat.toFixed(6), lon: +l.lon.toFixed(6), name: name.slice(0, 80), cat: 'autre', at: Date.now(), note: '' };
  list.unshift(it); store.set('places805', list.slice(0, 300));
  toast('⭐ Endroit mémorisé : ' + it.name + ' (Trajets › Voyages › Mes endroits)');
 }
 function placesPage(p) {
  const list = places(), st = safe(() => moving(), false);
  if (!list.length) return `<div style="${box(p)}"><b style="font-size:20px">Mes endroits</b><div style="color:${p.mut};margin-top:8px;font-size:16px;line-height:1.5">Touche l’étoile ⭐ en bas à droite du widget route pour garder l’endroit où tu es : un parking gratuit, un nid-de-poule, un bon garage… Tu le retrouves ici, avec un bouton pour y aller avec Waze.</div></div>`;
  return `<div style="display:flex;flex-direction:column;gap:10px">${list.map(it => { const c = CATS.find(x => x[0] === it.cat) || CATS[4], d = safe(() => hav(loc.lat, loc.lon, it.lat, it.lon), null);
   return `<div style="${box(p, 'display:flex;gap:14px;align-items:center;flex-wrap:wrap')}"><div style="font-size:30px">${c[1]}</div><div style="flex:1;min-width:220px">${st ? `<b style="font-size:18px">${esc(it.name)}</b>` : inp(p, 'pl:name:' + it.id, it.name, 'Nom', 320)}<div style="font-size:13px;color:${p.mut};margin-top:4px">${esc(c[2])} · ${dateFr(it.at)}${d != null ? ' · à ' + (d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(1).replace('.', ',') + ' km') : ''}</div>${st ? (it.note ? `<div style="font-size:14px;margin-top:4px">${esc(it.note)}</div>` : '') : `<div style="margin-top:6px">${inp(p, 'pl:note:' + it.id, it.note, 'Petite note (à l’arrêt)', 320)}</div>`}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${st ? '' : CATS.map(x => chipBtn(p, 'pl805:cat:' + it.id + ':' + x[0], x[1], it.cat === x[0])).join('')}${chipBtn(p, 'pl805:go:' + it.id, 'Y aller', true)}${st ? '' : chipBtn(p, 'pl805:del:' + it.id, 'Effacer')}</div></div>`; }).join('')}</div>`;
 }
 H.pl = (k, v) => { const [, f, id] = k.split(':'), l = places(), it = l.find(x => x.id === id); if (!it) return; it[f] = v.slice(0, f === 'name' ? 80 : 200); store.set('places805', l); toast('Enregistré'); };
 acts.pl805 = a => {
  const [op, id, v] = a.split(':');
  if (op === 'save') { savePlace(); return; }
  const l = places(), it = l.find(x => x.id === id); if (!it) return;
  if (op === 'go') { if (!A || !A.openUrl(`https://waze.com/ul?ll=${it.lat},${it.lon}&navigate=yes`)) toast('Waze introuvable'); return; }
  if (op === 'cat') { it.cat = v; store.set('places805', l); render(); return; }
  if (op === 'del') { store.set('places805', l.filter(x => x.id !== id)); render(); }
 };
 after.push(() => {   // ⭐ sur le widget route
  if (typeof tab !== 'undefined' && tab !== 'home') return;
  const box2 = document.querySelector('#screen [data-roadbox]'); if (!box2 || box2.querySelector('[data-star805]')) return;
  const p = P(); if (getComputedStyle(box2).position === 'static') box2.style.position = 'relative';
  box2.insertAdjacentHTML('beforeend', `<button data-star805 data-act="pl805:save" aria-label="Mémoriser cet endroit" style="position:absolute;right:10px;bottom:10px;z-index:6;width:46px;height:46px;border-radius:50%;background:#0008;color:#FFFFFF;padding:0;border:1px solid #fff3;display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></button>`);
 });

 // ======================= 2. Coût réel de la 2008 (sur 12 mois) =======================
 const budget = () => Object.assign({ assur: '', autres: '', peages: '' }, store.get('budget805', {}));
 const num = v => { const n = parseFloat(String(v || '').replace(',', '.').replace(/\s/g, '')); return Number.isFinite(n) ? n : 0; };
 function tco(from, to) {
  const fills = safe(() => store.get('fuelLog', []), []).filter(f => f.t >= from && f.t < to), fuel = fills.reduce((a, f) => a + (Number(f.e) || 0), 0);
  const svc = safe(() => store.get('serviceLog', []), []).filter(e => { const t = Date.parse(e.date || ''); return t >= from && t < to; }), maint = svc.reduce((a, e) => a + num(e.cost), 0);
  const trips = safe(() => trkIndex(), []).filter(t => t.t0 >= from && t.t0 < to), km = trips.reduce((a, t) => a + (Number(t.km) || 0), 0);
  const b = budget(), part = (to - from) / (365 * DAY), assur = num(b.assur) * part, peages = num(b.peages) * part, autres = num(b.autres) * part;
  const litres = fills.reduce((a, f) => a + (Number(f.l) || 0), 0);
  return { fuel, maint, assur, peages, autres, total: fuel + maint + assur + peages + autres, km, litres, cons: km > 50 && litres ? litres / km * 100 : null, fills: fills.length };
 }
 function budgetCard(p) {
  const now = Date.now(), y = tco(now - 365 * DAY, now), py = tco(now - 730 * DAY, now - 365 * DAY), perKm = y.km > 50 ? y.total / y.km : null;
  const parts = [['Carburant', y.fuel, '#FF9500'], ['Entretien', y.maint, '#30B0C7'], ['Assurance', y.assur, '#AF52DE'], ['Péages', y.peages, '#34C759'], ['Autres', y.autres, '#8E8E93']].filter(x => x[1] > 0);
  const top = parts.slice().sort((a, b) => b[1] - a[1])[0], b = budget();
  const cell = (t, v, s) => `<div style="${box(p, 'flex:1;min-width:200px')}"><div style="font-size:13px;color:${p.mut}">${t}</div><div style="font-size:28px;font-weight:800;margin-top:4px">${v}</div><div style="font-size:13px;color:${p.mut};margin-top:4px">${s}</div></div>`;
  return `<div data-budget805 style="margin-bottom:16px"><div style="font-size:22px;font-weight:800;margin:4px 0 10px">Budget réel de ma 2008 <span style="font-size:14px;font-weight:500;color:${p.mut}">· 12 derniers mois</span></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap">${cell('Coût total', eur(y.total), parts.map(x => x[0] + ' ' + eur(x[1])).join(' · ') || 'Ajoute tes pleins et ton entretien')}${cell('Coût au kilomètre', perKm ? perKm.toFixed(2).replace('.', ',') + ' €/km' : '—', y.km ? km0(y.km) + ' enregistrés · ' + eur(y.total / 12) + ' par mois' : 'Pas encore de trajets enregistrés')}${cell('Poste le plus élevé', top ? top[0] + ' (' + Math.round(top[1] / (y.total || 1) * 100) + ' %)' : '—', top && top[0] === 'Carburant' ? 'Compare les stations (Trajets › Stations), Allemagne comprise' : ' ')}${cell('Par rapport à l’année d’avant', py.total > 0 ? (y.total - py.total >= 0 ? '+' : '−') + eur(Math.abs(y.total - py.total)) : '—', py.total > 0 ? (py.cons && y.cons ? 'Conso ' + py.cons.toFixed(1).replace('.', ',') + ' → ' + y.cons.toFixed(1).replace('.', ',') + ' L/100' : 'Total l’an dernier ' + eur(py.total)) : 'Il faut un an d’historique')}</div>
   ${num(b.assur) ? '' : `<div style="font-size:14px;color:${p.mut};margin-top:8px">Ajoute ton assurance (par an) pour un vrai total : Réglages › Carburant et tickets › Budget de la voiture. ${chipBtn(p, 'bud805:set', 'Y aller')}</div>`}
   <div style="font-size:12.5px;color:${p.mut};margin-top:8px">Calcul : tes pleins + ton carnet d’entretien des 12 derniers mois + assurance, péages et autres frais que tu as saisis (par an). Sans la perte de valeur de la voiture.</div></div>`;
 }
 acts.bud805 = a => { if (a === 'set') openSet('Carburant et tickets', 'Budget de la voiture'); };
 H.bud = (k, v) => { const b = budget(); b[k.split(':')[1]] = v; store.set('budget805', b); toast('Enregistré'); };
 addPage('Carburant et tickets', 'Budget de la voiture', p => { const b = budget();
  return setRow(p, 'Assurance par an', 'Pour le coût réel de ta 2008 (Trajets › Bilan).', inp(p, 'bud:assur', b.assur, 'ex. 580', 120, 'num') + ' €')
   + setRow(p, 'Péages par an', 'Ce que tu dépenses à peu près en péages dans l’année.', inp(p, 'bud:peages', b.peages, 'ex. 200', 120, 'num') + ' €')
   + setRow(p, 'Autres frais par an', 'Parking, lavage, carte grise, crédit… (facultatif).', inp(p, 'bud:autres', b.autres, 'ex. 150', 120, 'num') + ' €')
   + setRow(p, 'Voir mon budget', 'Trajets › Budget, en haut.', chipBtn(p, 'tsub:bilan', 'Ouvrir', true)); });
 after.push(() => {
  if (typeof tab === 'undefined' || tab !== 'trips' || tripSub !== 'bilan') return;
  const sc = document.querySelector('#screen .scroll'); if (!sc || sc.querySelector('[data-budget805]')) return;
  sc.insertAdjacentHTML('afterbegin', budgetCard(P()));
 });

 // ======================= 3. Suivi moteur (1.2 PureTech) =======================
 const M = () => Object.assign({ type: '', huile: [], courroie: [], bougies: null, rappel: 2000, belt: null }, store.get('moteur805', {}));
 const saveM = m => store.set('moteur805', m);
 function moteurPage(p) {
  const m = M(), k = odo(), st = safe(() => moving(), false);
  if (!m.type) return `<div style="${box(p)}"><b style="font-size:22px">Suivi du moteur</b><div style="font-size:16px;line-height:1.55;margin:10px 0 14px">Quel moteur a ta 2008 ? (écrit sur ta carte grise, case P.3 « essence » et sur la facture : « 1.2 PureTech 100 / 130 / 155 »)</div><div style="display:flex;gap:10px;flex-wrap:wrap">${chipBtn(p, 'mot805:type:puretech', '1.2 PureTech (essence)', true)}${chipBtn(p, 'mot805:type:autre', 'Autre moteur (diesel, électrique…)')}</div></div>`;
  const last = (arr, f) => arr.filter(f || (() => true)).sort((a, b) => b.t - a.t)[0];
  const oil = last(m.huile), oilKm = oil && oil.km && k ? k - oil.km : null, oilDays = oil ? Math.floor((Date.now() - oil.t) / DAY) : null;
  const oilTot = m.huile.filter(h => Date.now() - h.t < 365 * DAY).reduce((a, h) => a + (Number(h.l) || 0), 0);
  const ctrl = last(m.courroie, c => c.kind === 'controle'), repl = last(m.courroie, c => c.kind === 'remplacement') || m.belt;
  const bKm = repl && repl.km && k ? 100000 - (k - repl.km) : null, bDays = repl ? 6 * 365 - Math.floor((Date.now() - repl.t) / DAY) : null;
  const bg = m.bougies, bgLeft = bg && bg.km && bg.every && k ? bg.km + bg.every - k : null;
  const bar = (pct, col) => `<div style="height:8px;background:#ffffff22;border-radius:4px;margin-top:12px"><div style="width:${Math.max(3, Math.min(100, pct))}%;height:100%;background:${col};border-radius:4px"></div></div>`;
  const tag = (t, col) => `<span style="font-size:12px;font-weight:700;padding:4px 9px;border-radius:8px;background:${col}33;color:${col}">${t}</span>`;
  const card = (title, badge, big, small, barH) => `<div style="${box(p, 'display:flex;flex-direction:column;min-height:170px')}"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span style="font-size:14px;color:${p.mut}">${title}</span>${badge}</div><div style="font-size:25px;font-weight:800;margin-top:12px">${big}</div><div style="font-size:13.5px;color:${p.mut};margin-top:6px;line-height:1.45">${small}</div><div style="margin-top:auto">${barH || ''}</div></div>`;
  const puretech = m.type === 'puretech';
  const oilDue = m.rappel && oilKm != null && oilKm >= m.rappel;
  const oilCard = card('Niveau d’huile moteur', oil ? oilDue ? tag('À vérifier', '#FF9500') : tag('À jour', '#34C759') : tag('Pas encore noté', '#8E8E93'), oil ? (oilKm != null ? 'Vérifié il y a ' + km0(oilKm) : 'Vérifié il y a ' + oilDays + ' j') : 'Note ton premier contrôle', `Ton rappel : tous les ${km0(m.rappel)} · Appoints sur 12 mois : ${oilTot ? String(oilTot).replace('.', ',') + ' L' : 'aucun'}${puretech ? '<br>Un 1.2 PureTech qui consomme de l’huile doit être vu par un garage (courroie et segments).' : ''}`, oilKm != null && m.rappel ? bar(100 - oilKm / m.rappel * 100, oilDue ? '#FF9500' : '#34C759') : '');
  const beltCard = puretech ? card('Courroie de distribution (dans l’huile)', repl ? (bKm != null && bKm < 10000 || bDays != null && bDays < 180 ? tag('Bientôt', '#FF9500') : tag('Suivie', '#30B0C7')) : tag('À renseigner', '#8E8E93'),
   repl ? (bKm != null ? (bKm > 0 ? 'Changement dans ' + km0(bKm) : 'Changement dépassé') : 'Changée le ' + dateFr(repl.t)) : 'Date du dernier changement ?',
   `Stellantis : remplacement tous les 6 ans ou 100 000 km, contrôle de l’usure à chaque entretien.${ctrl ? '<br>Dernier contrôle : ' + dateFr(ctrl.t) + (ctrl.note ? ' · ' + esc(ctrl.note) : '') : ''}${bDays != null ? '<br>Limite de date : ' + (bDays > 0 ? 'dans ' + Math.round(bDays / 30) + ' mois' : 'dépassée') : ''}`, repl && bKm != null ? bar(bKm / 1000, bKm < 10000 ? '#FF9500' : '#30B0C7') : '') : '';
  const plugCard = card('Bougies d’allumage', bg ? (bgLeft != null && bgLeft < 3000 ? tag('Proche', '#FF9500') : tag('Suivies', '#34C759')) : tag('À renseigner', '#8E8E93'), bg ? (bgLeft != null ? (bgLeft > 0 ? 'À prévoir dans ' + km0(bgLeft) : 'À changer') : 'Changées le ' + dateFr(bg.t)) : 'Dernier changement ?', 'Intervalle : celui de ton carnet d’entretien Peugeot (je ne l’invente pas). ' + (bg && bg.every ? 'Tu as mis ' + km0(bg.every) + '.' : 'Mets-le ci-dessous.'), bg && bgLeft != null ? bar(bgLeft / bg.every * 100, bgLeft < 3000 ? '#FF9500' : '#34C759') : '');
  const form = st ? `<div style="${box(p)};color:${p.mut}">À l’arrêt pour noter un appoint ou un contrôle.</div>` : `<div style="${box(p)}"><b style="font-size:18px">Noter</b>
   <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px">Compteur ${inp(p, 'mot:km', k || '', 'km', 130, 'num')} ${chipBtn(p, 'mot805:oil:0', 'Niveau d’huile OK', true)}${[0.5, 1].map(l => chipBtn(p, 'mot805:oil:' + l, '+' + String(l).replace('.', ',') + ' L d’huile')).join('')}</div>
   ${puretech ? `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px">${inp(p, 'mot:note', '', 'Note du garage (ex. courroie OK)', 300)}${chipBtn(p, 'mot805:belt:controle', 'Courroie contrôlée')}${chipBtn(p, 'mot805:belt:remplacement', 'Courroie changée')}</div>` : ''}
   <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px">${chipBtn(p, 'mot805:plug', 'Bougies changées')} tous les ${inp(p, 'mot:every', bg && bg.every || '', 'km (carnet)', 130, 'num')} km · Rappel huile tous les ${inp(p, 'mot:rappel', m.rappel, 'km', 110, 'num')} km</div></div>`;
  const hist = [...m.huile.map(h => ({ t: h.t, s: (h.l ? '+' + String(h.l).replace('.', ',') + ' L d’huile' : 'Niveau d’huile OK') + (h.km ? ' · ' + km0(h.km) : '') })), ...m.courroie.map(c => ({ t: c.t, s: (c.kind === 'remplacement' ? 'Courroie changée' : 'Courroie contrôlée') + (c.km ? ' · ' + km0(c.km) : '') + (c.note ? ' · ' + esc(c.note) : '') })), ...(bg ? [{ t: bg.t, s: 'Bougies changées' + (bg.km ? ' · ' + km0(bg.km) : '') }] : [])].sort((a, b) => b.t - a.t).slice(0, 12);
  return `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px"><b style="font-size:22px">${puretech ? 'Suivi spécial 1.2 PureTech · courroie et huile' : 'Suivi du moteur'}</b>${chipBtn(p, 'mot805:type:', 'Changer de moteur')}</div>
   <div style="display:grid;grid-template-columns:repeat(${puretech ? 3 : 2},minmax(0,1fr));gap:12px">${oilCard}${beltCard}${plugCard}</div><div style="margin-top:12px">${form}</div>
   ${hist.length ? `<div style="${box(p, 'margin-top:12px')}"><b>Historique</b>${hist.map(h => `<div style="display:flex;gap:12px;padding:6px 0;border-bottom:1px solid #ffffff12"><span style="color:${p.mut};width:100px">${dateFr(h.t)}</span><span>${h.s}</span></div>`).join('')}</div>` : ''}
   <div style="font-size:12.5px;color:${p.mut};margin-top:10px">L’appli ne mesure ni l’huile ni la courroie : tu notes ce que tu vérifies ou ce que dit le garage. Source de l’intervalle courroie : rappel Stellantis repris par L’argus (6 ans ou 100 000 km). Vérifie sur ta facture si ta courroie a déjà été changée.</div>`;
 }
 const kmNow = () => { const el = document.querySelector('[data-s805="mot:km"]'); const v = el ? num(el.value) : 0; return v || odo() || 0; };
 acts.mot805 = a => {
  const [op, v] = a.split(':'), m = M();
  if (op === 'type') { m.type = v; saveM(m); render(); return; }
  if (op === 'oil') { m.huile.push({ t: Date.now(), km: kmNow(), l: num(v) }); saveM(m); toast(num(v) ? 'Appoint noté' : 'Contrôle noté'); render(); return; }
  if (op === 'belt') { const n = document.querySelector('[data-s805="mot:note"]'); m.courroie.push({ t: Date.now(), km: kmNow(), kind: v, note: n ? n.value.trim().slice(0, 120) : '' }); saveM(m); toast('Noté'); render(); return; }
  if (op === 'plug') { m.bougies = Object.assign({}, m.bougies || {}, { t: Date.now(), km: kmNow() }); saveM(m); toast('Noté'); render(); return; }
 };
 H.mot = (k, v) => { const m = M(), f = k.split(':')[1]; if (f === 'rappel') { m.rappel = Math.max(0, num(v)); saveM(m); toast('Enregistré'); } if (f === 'every') { m.bougies = Object.assign({ t: Date.now(), km: 0 }, m.bougies || {}, { every: num(v) }); saveM(m); toast('Enregistré'); render(); } };
 if (typeof svcSubs !== 'undefined' && !svcSubs.some(x => x[0] === 'moteur')) svcSubs.push(['moteur', 'Moteur']);
 const ps0 = window.pageService;
 window.pageService = function (p) { if (svcSub === 'moteur') return pageFrame(p, `<div class="scroll" style="flex:1;min-height:0;padding:4px 2px 20px">${moteurPage(p)}</div>`); return ps0.apply(this, arguments); };
 // Au démarrage : rappel doux si l'huile n'a pas été vérifiée depuis le kilométrage choisi.
 setTimeout(() => safe(() => { const m = M(); if (!m.type || !m.rappel) return; const o = m.huile.slice().sort((a, b) => b.t - a.t)[0], k = odo(); if (o && o.km && k && k - o.km >= m.rappel && Date.now() - store.get('oilHint805', 0) > 3 * DAY) { store.set('oilHint805', Date.now()); toast('🛢 Pense à vérifier le niveau d’huile (Entretien › Moteur).'); } }), 15000);

 // ======================= 4. Mode voiture prêtée / garage =======================
 const pret = () => store.get('pret805', { on: false });
 const hash = s => { let h = 2166136261; for (const c of 'a08' + s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
 const PERSO = ['addrHome', 'addrWork'];
 let pad = null;   // saisie du code : { mode: 'set' | 'confirm' | 'unlock', code, first }
 function lockOn(code) {
  const bak = {}; PERSO.forEach(k => { bak[k] = store.get(k, ''); store.set(k, ''); });
  const wall = safe(() => pv('wall', ''), ''); if (wall === 'photo') { bak.__wall = 'photo'; safe(() => setPv('wall', '')); }
  bak.__places = places(); store.set('places805', []);
  store.set('pret805', { on: true, h: hash(code), since: Date.now(), bak, prof: safe(() => profIdx(), 0) });
  tab = 'home'; render(); toast('🔒 Mode voiture prêtée activé');
 }
 function lockOff() {
  const s = pret(), bak = s.bak || {};
  PERSO.forEach(k => { if (k in bak) store.set(k, bak[k]); }); if (bak.__wall) safe(() => setPv('wall', bak.__wall)); if (bak.__places) store.set('places805', bak.__places.concat(places()));
  const ids = safe(() => trkIndex(), []).filter(t => t.t0 >= s.since).map(t => t.id);
  store.set('pret805', { on: false, last: { since: s.since, until: Date.now(), trips: ids } });
  toast(ids.length ? '🔓 Tout est revenu. ' + ids.length + ' trajet' + (ids.length > 1 ? 's' : '') + ' fait' + (ids.length > 1 ? 's' : '') + ' pendant le prêt.' : '🔓 Tout est revenu.');
  render();
 }
 function padHTML(p) {
  const t = pad.mode === 'set' ? 'Choisis un code à 4 chiffres' : pad.mode === 'confirm' ? 'Retape le code' : 'Ton code pour tout retrouver';
  const dots = [0, 1, 2, 3].map(i => `<div style="width:54px;height:62px;border-radius:12px;background:#ffffff22;font-size:32px;line-height:62px;text-align:center">${i < pad.code.length ? '•' : ''}</div>`).join('');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', '<'].map(k => k === 'x' ? `<button data-act="lock805:pad:cancel" style="height:62px;border-radius:14px;background:#ffffff14;color:#fff;font-size:16px">Annuler</button>` : `<button data-act="lock805:pad:${k}" style="height:62px;border-radius:14px;background:#ffffff22;color:#fff;font-size:26px;font-weight:700">${k === '<' ? '⌫' : k}</button>`).join('');
  return `<div data-lock805 style="position:absolute;inset:0;z-index:4200;background:#05081acc;display:flex;align-items:center;justify-content:center;font-family:Inter,sans-serif;color:#fff"><div style="width:420px;background:#1b2550;border-radius:24px;padding:24px;text-align:center;box-shadow:0 20px 60px #000a"><div style="font-size:44px">🔒</div><div style="font-size:21px;font-weight:800;margin:6px 0 14px">${t}</div><div style="display:flex;gap:10px;justify-content:center;margin-bottom:16px">${dots}</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${keys}</div>${pad.err ? `<div style="color:#FF8A80;margin-top:10px">${pad.err}</div>` : ''}</div></div>`;
 }
 acts.lock805 = a => {
  const [op, k] = a.split(':');
  if (op === 'start') { pad = { mode: 'set', code: '' }; render(); return; }
  if (op === 'unlock') { pad = { mode: 'unlock', code: '' }; render(); return; }
  if (op === 'pad' && pad) {
   if (k === 'cancel') { pad = null; render(); return; }
   if (k === '<') pad.code = pad.code.slice(0, -1); else if (pad.code.length < 4) pad.code += k;
   pad.err = '';
   if (pad.code.length === 4) {
    if (pad.mode === 'set') { pad = { mode: 'confirm', code: '', first: pad.code }; }
    else if (pad.mode === 'confirm') { if (pad.code === pad.first) { const c = pad.code; pad = null; lockOn(c); return; } pad = { mode: 'set', code: '', err: 'Les deux codes sont différents, recommence.' }; }
    else if (pad.mode === 'unlock') { if (hash(pad.code) === pret().h) { pad = null; lockOff(); return; } pad.code = ''; pad.err = 'Code faux.'; }
   }
   render(); return;
  }
 };
 function lockedPage(p, what) {
  return pageFrame(p, `<div style="flex:1;display:flex;align-items:center;justify-content:center"><div style="text-align:center;max-width:560px"><div style="font-size:60px">🔒</div><div style="font-size:26px;font-weight:800;margin:8px 0">Mode voiture prêtée</div><div style="font-size:17px;color:${p.mut};line-height:1.5">${what} caché${/s$/.test(what) ? 's' : ''} pendant le prêt. GPS, musique, radio et caméra marchent normalement.</div><div style="margin-top:18px">${chipBtn(p, 'lock805:unlock', 'Tout retrouver (code)', true)}</div></div></div>`);
 }
 const ptr0 = window.pageTrips, pse0 = window.pageSettings, psv0 = window.pageService;
 window.pageTrips = function (p) { return pret().on ? lockedPage(p, 'Trajets et pleins') : ptr0.apply(this, arguments); };
 window.pageSettings = function (p) { return pret().on ? lockedPage(p, 'Réglages') : pse0.apply(this, arguments); };
 const actL = window.act;
 window.act = function (a) {
  if (pret().on && typeof a === 'string' && (/^profNext/.test(a) || a === 'tab:tracks' || /^pl805:(go|del|cat)/.test(a))) { toast('🔒 Mode voiture prêtée : touche « Tout retrouver » dans Trajets.'); return; }
  return actL.apply(this, arguments);
 };
 after.push(() => { if (pad) { const s = document.getElementById('screen'); if (s && !s.querySelector('[data-lock805]')) s.insertAdjacentHTML('beforeend', padHTML(P())); } });
 after.push(() => { if (!pret().on) return; const a = document.querySelector('#screen [data-k="avatar"]'); if (a) { a.textContent = '🔒'; a.setAttribute('data-act', 'lock805:unlock'); } });
 const pretRows = p => { const s = pret(), last = s.last;
  return s.on ? setRow(p, 'Mode voiture prêtée', 'Activé depuis le ' + dateFr(s.since) + '.', chipBtn(p, 'lock805:unlock', 'Tout retrouver (code)', true))
   : setRow(p, 'Mode voiture prêtée / garage', 'Un appui cache tes adresses, trajets, pleins, endroits, ta photo de fond et bloque les réglages et les profils. Rien n’est effacé : ton code à 4 chiffres remet tout.', chipBtn(p, 'lock805:start', '🔒 Activer', true))
    + (last ? setRow(p, 'Dernier prêt', `${dateFr(last.since)} → ${dateFr(last.until)} · ${last.trips.length} trajet${last.trips.length > 1 ? 's' : ''} pendant le prêt (dans Trajets, aux mêmes dates).`, '') : ''); };
 addPage('Système', 'Voiture prêtée', pretRows);

 // ======================= 5. Sauvegarde en dehors du poste =======================
 const usbSt = () => store.get('usb805', { auto: true, last: null });
 function fullBackup() {
  const b = safe(() => snapshot(), null); if (!b) return null;
  b.tracks = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('a08t_')) b.tracks[k] = localStorage.getItem(k); }
  b.full805 = true; return b;
 }
 function restoreFull(b) {
  if (!b || !b.data) { toast('Fichier de sauvegarde illisible'); return; }
  if (b.tracks) Object.keys(b.tracks).forEach(k => { if (k.startsWith('a08t_')) safe(() => localStorage.setItem(k, b.tracks[k])); });
  restoreFrom(b);
 }
 function usbBackup(manual) {
  const n = N(); if (!n || !n.usbWrite) { if (manual) toast('Clé USB : Pas disponible : pour garder l’écran noir de Waze, le module Android reste celui de la 7.66.'); return; }
  const b = fullBackup(); if (!b) return;
  const name = 'accueil2008-sauvegarde-' + new Date().toISOString().slice(0, 10) + '.json', r = nj(() => n.usbWrite(name, JSON.stringify(b)), { ok: false, error: 'refusé' });
  const s = usbSt(); s.last = { at: Date.now(), ok: !!r.ok, err: r.error || '', name }; store.set('usb805', s);
  if (r.ok) safe(() => n.usbWrite('accueil2008-sauvegarde-derniere.json', JSON.stringify(b)));
  if (manual || !r.ok && manual !== false) toast(r.ok ? 'Copie enregistrée sur la clé USB.' : 'Pas de copie USB : ' + (r.error || ''));
 }
 setTimeout(() => safe(() => { const s = usbSt(); if (s.auto && N() && (!s.last || Date.now() - s.last.at > 7 * DAY)) { const d = nj(() => N().usb(), { dirs: [] }); if (d.dirs && d.dirs.length) usbBackup(false); } }), 60000);
 let waitRestore = false;
 acts.sav805 = a => {
  if (a === 'usb') { usbBackup(true); render(); return; }
  if (a === 'auto') { const s = usbSt(); s.auto = !s.auto; store.set('usb805', s); render(); return; }
  if (a === 'fromusb') { const t = safe(() => N().usbRead('accueil2008-sauvegarde-derniere.json'), ''); if (!t) { toast('Aucune sauvegarde sur la clé USB.'); return; } if (!confirm805('Remplacer tout ce qu’il y a sur l’autoradio par la copie de la clé USB ?')) return; restoreFull(safe(() => JSON.parse(t), null)); return; }
  if (a === 'fromphone') { waitRestore = true; safe(() => Transfer738.open('fichier')); return; }
 };
 const confirm805 = q => safe(() => window.confirm(q), true) !== false;
 // Fichier de sauvegarde reçu du téléphone : on propose de tout récupérer.
 if (window.Transfer738) { const or0 = Transfer738.onReceived; Transfer738.onReceived = function (info) {
  // Le serveur de la 7.66 n'accepte que photo, PDF et GPX : le téléphone emballe le JSON dans un GPX (<!--A08JSON:base64-->).
  if (info && info.name && (/\.json$/i.test(String(info.name)) || info.type === 'gpx')) { let txt = safe(() => window.Transfer738Native.text(String(info.name)), '') || '';
   const w = txt.match(/<!--A08JSON:([A-Za-z0-9+\/=]+)-->/); if (w) txt = safe(() => decodeURIComponent(escape(atob(w[1]))), ''); else if (info.type === 'gpx') return or0.apply(this, arguments);
   const b = safe(() => JSON.parse(txt), null);
   if (b && b.app === 'accueil2008' && b.data) { safe(() => Transfer738.close()); if (waitRestore || confirm805('Sauvegarde reçue du téléphone. Tout récupérer ?')) { waitRestore = false; restoreFull(b); } return; }
   if (b && window.Import805 && Import805.handle(b, info)) return; }
  if (info && info.name && window.Import805 && Import805.handleFile(info)) return;
  return or0.apply(this, arguments); }; window.onTransfer738 = Transfer738.onReceived; }
 wrapPage('Système', 'Sauvegarde', p => { const s = usbSt(), d = nj(() => N().usb(), null), has = d && d.dirs && d.dirs.length;
  if (!N() || !N().usbWrite) return setRow(p, 'Tout récupérer', 'Nouveau poste ou réinstallation : depuis le fichier gardé sur ton téléphone (« Récupérer sur mon téléphone » plus haut).', chipBtn(p, 'sav805:fromphone', 'Depuis mon téléphone'));
  return setRow(p, 'Copie sur clé USB chaque semaine', N() ? (has ? 'Clé USB ou carte SD détectée.' : 'Aucune clé USB ni carte SD détectée pour l’instant.') + ' Laisse-la branchée : une copie complète (réglages, trajets, pleins, photos) part chaque semaine.' : 'Pas disponible : pour garder l’écran noir de Waze, le module Android reste celui de la 7.66.', togBtn(p, 'sav805:auto', s.auto))
   + setRow(p, 'Dernière copie USB', s.last ? (s.last.ok ? dateFr(s.last.at) : 'échec : ' + esc(s.last.err)) : 'Pas encore faite', chipBtn(p, 'sav805:usb', 'Copier maintenant', true))
   + setRow(p, 'Tout récupérer', 'Nouveau poste ou réinstallation : depuis la clé USB, ou depuis le fichier gardé sur ton téléphone (« Récupérer sur mon téléphone » plus haut).', chipBtn(p, 'sav805:fromusb', 'Depuis la clé USB') + chipBtn(p, 'sav805:fromphone', 'Depuis mon téléphone')); }, true);
 // Rappel : récupérer la copie sur le téléphone une fois par mois.
 setTimeout(() => safe(() => { const b = store.get('backup764', null); if (b && b.ok && Date.now() - store.get('phoneBak805', 0) > 30 * DAY && !safe(() => moving(), false)) { store.set('phoneBak805', Date.now()); toast('💾 Pense à garder ta sauvegarde sur ton téléphone : Réglages › Système › Sauvegarde.'); } }), 90000);

 // ======================= 6. Profil selon le téléphone Bluetooth =======================
 const bt = () => store.get('bt805', { links: {} });
 let btLast = '', btShown = null;
 function btScan() {
  const n = N(); if (!n || !n.bluetooth || pret().on) return;
  const r = nj(() => n.bluetooth(), null); if (!r || !r.ok) return;
  const s = bt(), con = (r.devices || []).filter(d => d.connected && s.links[d.addr] != null);
  const key = con.map(d => d.addr).join(',');
  if (key && key !== btLast) {
   const d = con[0], want = s.links[d.addr], cur = safe(() => profIdx(), 0);
   if (want !== cur && want < 3) { const prev = cur; store.set('profile', want); btShown = { name: safe(() => profiles()[want], ''), dev: d.name, prev, at: Date.now() }; render(); setTimeout(() => { if (btShown && Date.now() - btShown.at >= 7900) { btShown = null; render(); } }, 8000); }
  }
  btLast = key;
 }
 setInterval(() => safe(btScan), 10000); setTimeout(() => safe(btScan), 4000);
 after.push(() => { if (!btShown) return; const s = document.getElementById('screen'); if (!s || s.querySelector('[data-bt805]')) return; const p = P();
  s.insertAdjacentHTML('beforeend', `<div data-bt805 style="position:absolute;left:50%;top:90px;transform:translateX(-50%);z-index:3950;width:560px;background:${hex7(p.card)};border:1px solid #fff2;border-radius:22px;padding:20px 24px;box-shadow:0 20px 50px #0009;color:${p.txt};text-align:center"><div style="font-size:26px;font-weight:800">Bonjour ${esc(btShown.name)}</div><div style="font-size:15px;color:${p.mut};margin-top:4px">📱 ${esc(btShown.dev)} connecté · son profil est chargé</div><div style="display:flex;gap:10px;justify-content:center;margin-top:14px">${chipBtn(p, 'bt805:undo', 'Ce n’est pas moi')}${chipBtn(p, 'bt805:ok', 'OK', true)}</div></div>`); });
 acts.bt805 = a => {
  const [op, addr, v] = a.split('|');
  if (op === 'ok') { btShown = null; render(); return; }
  if (op === 'undo') { if (btShown) store.set('profile', btShown.prev); btShown = null; render(); return; }
  if (op === 'link') { const s = bt(); if (v === '') delete s.links[addr]; else s.links[addr] = Number(v); store.set('bt805', s); btLast = ''; render(); return; }
  if (op === 'scan') { btLast = ''; btScan(); render(); }
 };
 wrapPage('Système', 'Profils', p => {
  const n = N(); if (!n || !n.bluetooth) return '';
  const r = nj(() => n.bluetooth(), { ok: false, error: '?' }), s = bt(), names = safe(() => profiles(), ['Profil 1', 'Profil 2', 'Profil 3']);
  if (!r.ok) return setRow(p, 'Profil selon le téléphone', 'Ton autoradio ne laisse pas voir les téléphones Bluetooth (' + esc(r.error || '') + '). Le choix du profil reste manuel.', '');
  const devs = (r.devices || []).filter(d => d.name && d.name !== 'null');
  const anyKnown = devs.some(d => d.known);
  return setRow(p, 'Profil selon le téléphone', 'Lie chaque téléphone à un profil : quand il se connecte en Bluetooth, son profil se charge tout seul.' + (anyKnown ? '' : ' ⚠ Ton poste ne dit pas quel téléphone est connecté : ça risque de ne pas marcher.'), chipBtn(p, 'bt805:scan', 'Actualiser'))
   + (devs.length ? devs.map(d => setRow(p, '📱 ' + esc(d.name) + (d.connected ? ' · connecté' : ''), d.addr, names.map((nm, i) => chipBtn(p, `bt805:link|${d.addr}|${i}`, nm, s.links[d.addr] === i)).join('') + chipBtn(p, `bt805:link|${d.addr}|`, 'Aucun', s.links[d.addr] == null))).join('') : setRow(p, 'Aucun téléphone appairé visible', 'Appaire ton téléphone avec l’autoradio, puis touche Actualiser.', ''));
 }, false);

 // ======================= 7. Compteur de 4G =======================
 function dataTick() {
  const n = N(); if (!n || !n.traffic) return;
  const r = nj(() => n.traffic(), null); if (!r || !r.ok) return;
  const s = store.get('data805', {}), month = new Date().toISOString().slice(0, 7);
  if (s.month !== month) { s.prev = s.month ? { month: s.month, mob: s.mob || 0, app: s.app || 0 } : s.prev; s.month = month; s.mob = 0; s.app = 0; }
  const sameBoot = s.boot && Math.abs(s.boot - r.boot) < 60000;
  const dm = sameBoot ? r.mobile - (s.lm || 0) : r.mobile, da = sameBoot ? r.app - (s.la || 0) : r.app;
  if (dm > 0) s.mob = (s.mob || 0) + dm; if (da > 0) s.app = (s.app || 0) + da;
  s.lm = r.mobile; s.la = r.app; s.boot = r.boot; store.set('data805', s);
 }
 setInterval(() => safe(dataTick), 60000); setTimeout(() => safe(dataTick), 8000);
 const mo = b => b >= 1073741824 ? (b / 1073741824).toFixed(2).replace('.', ',') + ' Go' : Math.round(b / 1048576) + ' Mo';
 window.Data805 = { tick: dataTick, text() { const s = store.get('data805', null); return s ? { mob: mo(s.mob || 0), app: mo(s.app || 0), prev: s.prev ? mo(s.prev.mob || 0) : '' } : null; } };
 wrapPage('Système', 'Stockage et nettoyage', p => { safe(dataTick); const s = store.get('data805', null);
  if (!N()) return '';
  return setRow(p, '📶 4G utilisée ce mois-ci', N() ? (s ? `Tout le poste : ${mo(s.mob || 0)} · dont l’accueil (4G + Wi-Fi) : ${mo(s.app || 0)}${s.prev ? ' · mois dernier : ' + mo(s.prev.mob || 0) : ''}. Compté quand le poste est allumé.` : 'Mesure en cours…') : 'Pas disponible : pour garder l’écran noir de Waze, le module Android reste celui de la 7.66.', ''); }, true);

 window.Nouveau805 = { places, savePlace, placesPage, tco, budgetCard, moteurPage, M, pret, lockOn, lockOff, hash, fullBackup, restoreFull, usbBackup, btScan, after, acts, addPage, wrapPage, inp, box, H };
})();
