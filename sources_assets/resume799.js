/* 7.99 : résumé du trajet à l'arrêt.
   L'autoradio ne reçoit pas la coupure du contact et le Stop & Start coupe aussi le moteur aux feux : le résumé
   s'ouvre quand la voiture est arrêtée depuis 45 s après au moins 1 km, et se ferme tout seul si tu repars.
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
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div><div style="font-size:13px;opacity:.7">Trajet · arrêté à ${String(s.at.getHours()).padStart(2, '0')} h ${String(s.at.getMinutes()).padStart(2, '0')}</div><div style="font-size:23px;font-weight:700;margin-top:2px">${route}</div></div><button data-act="res799:close" style="background:#ffffff22;color:#fff;border-radius:12px;padding:10px 16px;font-size:15px;font-weight:600">Fermer</button></div>
    <div style="display:grid;grid-template-columns:repeat(${s.cost != null ? 4 : 3},1fr);gap:10px;margin-top:18px">${cell('Distance', fr(s.km) + ' km')}${cell('Durée', dur(s.ms))}${cell('Conso', s.cons ? fr(s.cons) + ' L/100' : '—')}${s.cost != null ? cell('Coût', fr(s.cost, 2) + ' €') : ''}</div>${sc}
    <div style="font-size:12px;opacity:.6;margin-top:12px">S'affiche après 45 s d'arrêt ; se ferme si tu repars. Désactivable dans Réglages › Trajets et carburant.</div></div></div>`;
 }
 function tick() {
  if (!on() || document.hidden) return;
  const t = safe(() => trk, null), v = safe(() => { const s = curSpeed(); return s ? s.v : null; }, null);
  if (v != null && v > 8) { R.since = 0; if (R.open && R.auto) { R.open = null; safe(() => render()); } return; }
  if (!t || v == null || v > 2) { R.since = 0; return; }
  if (!R.since) R.since = Date.now();
  // Si le boîtier envoie le contact : résumé dès qu'il est coupé, sans attendre 45 s.
  const ign = safe(() => (car && Date.now() - car.ts < 5000 && (car.ign === 0 || car.ign === 1)) ? car.ign : null, null);
  if ((ign !== 0 && Date.now() - R.since < 45000) || R.open) return;
  const km = Number(t.km) || 0, last = R.shownKm[t.id] || 0;
  if (km < 1 || km - last < 1) return;   // au moins 1 km depuis le dernier résumé de ce parcours
  const s = snapshot(); if (!s) return;
  R.shownKm[t.id] = km; R.open = s; R.auto = true; safe(() => render());
 }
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
 if (i >= 0) { const f0 = c[1][i][1]; c[1][i] = [c[1][i][0], p => safe(() => f0(p), '') + setRow(p, 'Résumé à l’arrêt', 'Après 45 s d’arrêt (au moins 1 km parcouru) : distance, durée, conso, coût et éco-conduite. Se ferme si tu repars.', togBtn(p, 'res799:toggle', on()) + chipBtn(p, 'res799:test', 'Voir un exemple'))]; }
 window.Resume799 = { R, snapshot, tick, markup };
})();
