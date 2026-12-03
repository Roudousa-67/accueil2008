/* 7.99 : résumé du trajet à l'arrêt.
   L'autoradio ne reçoit pas la coupure du contact et le Stop & Start coupe aussi le moteur aux feux : le résumé
   s'ouvre à la fin du trajet (8.01 : plus aux feux rouges) : contact coupé si le boîtier l'envoie, sinon au démarrage suivant.
   Chiffres : parcours en cours (distance, durée, départ), consommation et prix du carburant de l'appli, et le
   compteur d'éco-conduite du trajet (freinages, accélérations, secondes au-dessus de la limite).
   Si le boîtier CAN transmet le contact (car.ign), le résumé s'ouvre dès qu'il est coupé. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const R = { open: null, since: 0, shownKm: {}, auto: false };
 const on = () => store.get('resume799', true) !== false;
 const fr = (n, d = 1) => Number(n).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
 const dur = ms => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
 function snapshot() {
  const t = safe(() => trk, null); if (!t) return null;
  const km = Number(t.km) || 0, cons = Number(safe(() => fuelCons(), 0)) || 0, price = Number(safe(() => fuelPrice(), 0)) || 0;
  const e = safe(() => trip && trip.eco, null), score = safe(() => ecoScore(e), null);
  const notes = []; if (e) { if (e.brk) notes.push(e.brk + ' freinage' + (e.brk > 1 ? 's' : '') + ' fort' + (e.brk > 1 ? 's' : '')); if (e.acc) notes.push(e.acc + ' accélération' + (e.acc > 1 ? 's' : '') + ' forte' + (e.acc > 1 ? 's' : '')); if (e.over) notes.push(e.over + ' s au-dessus de la limite'); }
  return { id: t.id, km, from: t.from || '', to: safe(() => trkPlace(), '') || '', ms: (t.t1 || Date.now()) - t.t0, cons, cost: cons && price ? km * cons / 100 * price : null, score, notes, at: new Date() };
 }
 function markup(p) {
  const s = R.open; if (!s) return '';
  const cell = (a, b) => `<div style="background:#ffffff14;border-radius:14px;padding:12px 14px"><div style="font-size:12px;opacity:.7">${a}</div><div style="font-size:21px;font-weight:700;margin-top:4px">${b}</div></div>`;
  const route = s.from && s.to && s.from !== s.to ? `${esc(s.from)} → ${esc(s.to)}` : esc(s.to || s.from || 'Ton trajet');
  const sc = s.score == null ? '' : `<div style="margin-top:14px;background:#ffffff10;border-radius:14px;padding:12px 14px;display:flex;align-items:center;gap:14px"><div style="font-size:32px;font-weight:700;color:${safe(() => scoreColor(s.score), '#7CF29A')}">${s.score}</div><div style="flex:1"><div style="font-size:14px;font-weight:600">Éco-conduite : ${s.score >= 80 ? 'bien' : s.score >= 60 ? 'moyen' : 'à améliorer'}</div><div style="font-size:12px;opacity:.75">${esc(s.notes.join(' · ') || 'Conduite souple, rien à signaler')}</div><div style="height:6px;background:#ffffff22;border-radius:3px;margin-top:6px"><div style="width:${s.score}%;height:100%;background:${safe(() => scoreColor(s.score), '#7CF29A')};border-radius:3px"></div></div></div></div>`;
  return `<div data-resume799 data-act="res799:close" style="position:absolute;inset:0;z-index:3900;background:#0008;display:flex;align-items:center;justify-content:center;font-family:Inter,sans-serif;color:#fff">
   <div data-act="ge:noop" style="width:640px;max-width:92%;background:linear-gradient(160deg,${hex7(p.acc)}55,#1c2a5a);background-color:${hex7(p.card)};border:1px solid #ffffff22;border-radius:22px;padding:24px 28px;box-shadow:0 20px 50px #0008">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div><div style="font-size:13px;opacity:.7">${s.boot ? 'Ton dernier trajet · arrivé à ' : 'Trajet terminé · '}${String(s.at.getHours()).padStart(2, '0')} h ${String(s.at.getMinutes()).padStart(2, '0')}</div><div style="font-size:23px;font-weight:700;margin-top:2px">${route}</div></div><button data-act="res799:close" style="background:#ffffff22;color:#fff;border-radius:12px;padding:10px 16px;font-size:15px;font-weight:600">Fermer</button></div>
    <div style="display:grid;grid-template-columns:repeat(${s.cost != null ? 4 : 3},1fr);gap:10px;margin-top:18px">${cell('Distance', fr(s.km) + ' km')}${cell('Durée', dur(s.ms))}${cell('Conso', s.cons ? fr(s.cons) + ' L/100' : '—')}${s.cost != null ? cell('Coût', fr(s.cost, 2) + ' €') : ''}</div>${sc}
    <div style="font-size:12px;opacity:.6;margin-top:12px">À la fin du trajet (contact coupé) ou au démarrage suivant. Désactivable dans Réglages › Trajets et carburant.</div></div></div>`;
 }
 // 8.01 : plus de résumé aux feux rouges. Le résumé vient à la fin du trajet :
 // - dès que le contact est coupé, si le boîtier CAN l'envoie (car.ign passe de 1 à 0) ;
 // - sinon au démarrage suivant (« Ton dernier trajet »), car l'autoradio s'éteint souvent avec le contact.
 // Pendant le trajet, le résumé est gardé en mémoire toutes les 15 s pour pouvoir le montrer au démarrage.
 const SNAP = 'resume800snap';
 function show(s, boot) { if (!s) return; R.open = Object.assign({}, s, { at: new Date(s.at), boot: !!boot }); R.auto = !boot; store.set(SNAP, null); safe(() => render()); }
 function tick() {
  if (!on()) return;
  const t = safe(() => trk, null), v = safe(() => { const s = curSpeed(); return s ? s.v : null; }, null);
  if (t && Number(t.km) >= 1 && Date.now() - (R.savedAt || 0) > 15000) { const s = snapshot(); if (s) { store.set(SNAP, Object.assign({}, s, { at: Date.now() })); R.savedAt = Date.now(); } }
  if (v != null && v > 8 && R.open && R.auto) { R.open = null; safe(() => render()); }
  const ign = safe(() => (car && Date.now() - car.ts < 5000 && (car.ign === 0 || car.ign === 1)) ? car.ign : null, null);
  if (ign === 0 && R.lastIgn === 1 && t && Number(t.km) >= 1 && !R.open) show(snapshot(), false);
  if (ign != null) R.lastIgn = ign;
 }
 // Au démarrage : résumé du trajet d'avant s'il est bien terminé (pas un simple redémarrage de l'appli en route).
 setTimeout(() => safe(() => {
  if (!on()) return; const s = store.get(SNAP, null); if (!s || !(s.km >= 1)) return;
  const t = safe(() => trk, null); if (t && t.id === s.id) return;   // même trajet qui continue
  show(s, true);
 }), 8000);
 setInterval(tick, 2000);
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); const h = safe(() => markup(curP || palette()), ''); if (h) safe(() => $('screen').insertAdjacentHTML('beforeend', h)); return o; };
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'res799:close') { R.open = null; render(); return; }
  if (a === 'res799:toggle') { store.set('resume799', !on()); render(); return; }
  if (a === 'res799:test') { const s = snapshot() || { id: 'test', km: 14.8, from: 'Strasbourg', to: 'Geispolsheim', ms: 23 * 60000, cons: 6.1, cost: 1.67, score: 82, notes: ['3 freinages forts', '8 s au-dessus de la limite'], at: new Date() }; R.open = s; R.auto = false; tab = 'home'; render(); return; }
  return act0.apply(this, arguments);
 };
 // Réglage dans Trajets › Enregistrement des trajets
 const c = SETCATS.find(x => x[0] === 'Trajets'), i = c ? c[1].findIndex(s => s[0] === 'Enregistrement des trajets') : -1;
 if (i >= 0) { const f0 = c[1][i][1]; c[1][i] = [c[1][i][0], p => safe(() => f0(p), '') + setRow(p, 'Résumé du trajet', 'À la fin du trajet : dès que tu coupes le contact si ta voiture l’envoie, sinon au démarrage suivant. Jamais aux feux rouges. Au moins 1 km.', togBtn(p, 'res799:toggle', on()) + chipBtn(p, 'res799:test', 'Voir un exemple'))]; }
 window.Resume799 = { R, snapshot, tick, markup, show, SNAP };
})();
