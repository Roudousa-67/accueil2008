/* 8.16 : améliorations retenues le 10/12/2026 (docs/chantiers/CHANTIERS_RETENUS.md).
   1  Zones d'appui : les petits boutons (précédent/suivant, crayon, languette, icônes d'état) réagissent
      sur 48 px environ, sans changer leur dessin.
   2  Taille du texte : Normal / Grand / Très grand pour Trajets, Entretien, Jeux et Réglages
      (Réglages › Apparence › Confort de lecture). L'accueil et le cadre Waze ne bougent pas.
   3  Stations : les 3 meilleures en grosses cartes (moins chère, plus proche, CB 24h/24) avec « Y aller » ;
      en roulant, seulement ces 3 cartes (filtres et carte à l'arrêt).
   4  Dates lisibles : « 2026-12-03 » devient « mer. 3 », « hier », « auj. ».
   5  Plus de « Trafic indisponible » ni « Adresse indisponible » à l'écran : rien tant qu'il n'y a rien.
   6  Pages vides (Pleins, Mon carnet, Voyages) : à quoi sert la page et un gros bouton.
   7  « J'ai fait ma révision » : date et km remplis, opérations dues pré-cochées, un seul bouton.
   8  Plein : on peut taper seulement le montant (litres = montant ÷ prix de la station) ; arrêté plus d'une
      minute à une station connue alors que la jauge n'est pas lue, l'appli propose « Plein ici ? ».
   9  Cloche : ce que « Le point au démarrage » montre 15 s reste dans une cloche en haut, avec « Plus tard ».
   10 Annuler : effacer un trajet, un plein, une intervention… se fait en un appui et « Annuler » reste 5 s.
   18 Carnet d'entretien sur le téléphone du garagiste par QR (même serveur que le carnet de voyage).
   Chaque point se coupe dans Réglages › Aide et dépannage › Nouveautés à tester. Rien ne touche au module natif. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const T = window.Try750;
 const REG = [
  ['zones816', 'Boutons plus faciles à toucher', 'Les petits boutons réagissent sur une zone plus grande, sans changer leur dessin.'],
  ['texte816', 'Taille du texte', 'Normal, Grand ou Très grand pour Trajets, Entretien, Jeux et Réglages (Réglages › Apparence › Confort de lecture).'],
  ['stations816', 'Stations : les 3 meilleures en gros', 'Moins chère, plus proche, CB 24h/24 avec « Y aller » ; en roulant, seulement ces 3 cartes.'],
  ['dates816', 'Dates lisibles', '« 2026-12-03 » devient « mer. 3 », « hier » ou « auj. ».'],
  ['indispo816', 'Plus de messages « indisponible »', 'Trafic et adresse inconnus ne s’affichent plus sur le widget route.'],
  ['vides816', 'Pages vides plus claires', 'Pleins, Mon carnet et Voyages vides : explication et gros bouton.'],
  ['revision816', 'J’ai fait ma révision', 'Toutes les opérations faites au garage validées d’un coup.'],
  ['plein816', 'Plein : seulement le montant', 'Litres calculés avec le prix de la station ; « Plein ici ? » quand la jauge n’est pas lue.'],
  ['cloche816', 'Cloche des alertes', 'Ce qui demande ton attention reste dans une cloche en haut, avec « Plus tard ».'],
  ['annuler816', 'Annuler au lieu de confirmer', 'Effacer se fait en un appui, « Annuler » reste 5 secondes.'],
  ['qr816', 'Carnet sur le téléphone du garagiste', 'QR code qui ouvre le carnet d’entretien sur un téléphone.']
 ];
 if (T) REG.forEach(r => T.register(r[0], r[1], r[2], '8.16'));
 const on = id => !T || T.on(id);
 const P = () => safe(() => palette(), { card: '#16171B', card2: '#202127', txt: '#F4F4F6', mut: '#8D8E97', acc: '#E0312B', on: '#fff', r: 16 });
 const escH = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const scr = () => document.getElementById('screen');
 const speed = () => safe(() => (curSpeed() || {}).v || 0, 0);
 const rolling = () => speed() > 10;

 // ======================= Calque à part (fenêtres de la 8.16) =======================
 // Rangé dans #stage, à côté de #screen : un render() de l'appli ne l'efface pas.
 const O = { rev: null, undo: null, bell: false, offer: null };
 let layer = null;
 function host() {
  if (layer && layer.isConnected) return layer;
  const st = document.getElementById('stage'); if (!st) return null;
  layer = document.createElement('div'); layer.id = 'o816';
  layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:4000';
  st.appendChild(layer); return layer;
 }
 function draw() {
  const h = host(); if (!h) return;
  const p = P();
  h.innerHTML = [O.rev ? revHtml(p) : '', O.bell ? bellHtml(p) : '', O.offer ? offerHtml(p) : '', O.undo ? undoHtml(p) : ''].join('');
  if (O.undo) { const b = h.querySelector('[data-bar816]'); if (b) { const left = Math.max(0, O.undo.until - Date.now()); b.style.transition = 'none'; b.style.width = (left / 50) + '%'; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.transition = `width ${left}ms linear`; b.style.width = '0%'; })); } }
 }
 const btn = (p, a, t, pri, extra = '') => `<button data-act="${a}" style="pointer-events:auto;height:56px;padding:0 20px;border-radius:14px;font-size:18px;font-weight:700;border:${pri ? '0' : '1px solid #ffffff1f'};background:${pri ? p.acc : p.card2};color:${pri ? (p.on || '#fff') : p.txt};${extra}">${t}</button>`;

 // ======================= 10. Annuler =======================
 const set0 = store.set;
 let rec = null;
 store.set = function (k, v) {
  if (rec && !(k in rec.s)) rec.s[k] = safe(() => localStorage.getItem('a08_' + k), null);   // valeur écrite avant l'action (pas la copie en mémoire, qui peut déjà être modifiée)
  return set0.apply(this, arguments);
 };
 const rm0 = Storage.prototype.removeItem;
 Storage.prototype.removeItem = function (k) {
  if (rec && this === window.localStorage && !(k in rec.ls)) rec.ls[k] = rm0 && this.getItem(k);
  return rm0.call(this, k);
 };
 function recording(fn) {
  safe(() => store.flush());
  rec = { s: {}, ls: {} };
  try { return fn(); } finally { const r = rec; rec = null; r.empty = !Object.keys(r.s).length && !Object.keys(r.ls).length; O.lastRec = r; }
 }
 function offerUndo(label, r) {
  if (!r || r.empty) return;
  clearTimeout(O.undoT);
  O.undo = { label, r, until: Date.now() + 5000 };
  O.undoT = setTimeout(() => { O.undo = null; draw(); }, 5000);
  draw();
 }
 function undo() {
  const u = O.undo; if (!u) return;
  clearTimeout(O.undoT); O.undo = null;
  safe(() => store.flush());
  for (const [k, raw] of Object.entries(u.r.s)) safe(() => { if (raw === null) localStorage.removeItem('a08_' + k); else localStorage.setItem('a08_' + k, raw); });
  for (const [k, raw] of Object.entries(u.r.ls)) safe(() => { if (raw !== null && raw !== undefined) localStorage.setItem(k, raw); });
  safe(() => store.invalidate());
  draw(); safe(() => render()); safe(() => toast('Annulé : tout est revenu.'));
 }
 const undoHtml = p => {
  const home = typeof tab !== 'undefined' && tab === 'home';
  return `<div style="pointer-events:auto;position:absolute;${home ? 'left:22px;width:510px' : 'left:50%;transform:translateX(-50%);width:640px'};bottom:24px;background:#2A2B31;color:#fff;border-radius:16px;box-shadow:0 14px 34px #000a;overflow:hidden;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 20px">
  <div style="flex:1;font-size:18px;font-weight:600;min-width:0">${escH(O.undo.label)}</div>
  <button data-act="u816:undo" style="height:52px;padding:0 22px;border-radius:12px;background:#fff;color:#111;font-size:18px;font-weight:800">ANNULER</button>
  <div data-bar816 style="position:absolute;left:0;bottom:0;height:5px;background:#F0A030;width:100%"></div></div>`;
 };
 // Actions qui effacent : [début, texte, préparation pour sauter la 2e confirmation]
 const DEL = [
  [/^delLog:/, 'Intervention supprimée du carnet'],
  [/^trk:del:/, 'Trajet supprimé', a => safe(() => { trkDelArm = a.slice(8); })],
  [/^pl:del:/, 'Plein supprimé', a => safe(() => { plDelArm = +a.slice(7); })],
  [/^pl805:del:/, 'Endroit supprimé'],
  [/^al:del:/, 'Signal oublié'],
  [/^ph760:del:/, 'Photo retirée'],
  [/^imp805:del:/, 'Élément supprimé'],
  [/^arapp:del:/, 'Raccourci retiré']
 ];

 // ======================= 7. J'ai fait ma révision =======================
 const revRows = () => safe(() => planRows(), []).filter(r => r.it && r.it.id !== 'press');
 function revOpen() {
  const rows = revRows();
  O.rev = { date: dayKey(Date.now()), km: String(safe(() => kmNow(), 0) || ''), on: {} };
  rows.forEach(r => { O.rev.on[r.it.id] = r.it.id === 'rev' || r.st === 'late' || r.st === 'soon'; });
  draw();
 }
 function revKeep() { const h = host(); if (!h || !O.rev) return; const d = h.querySelector('#rev816d'), k = h.querySelector('#rev816k'); if (d) O.rev.date = d.value; if (k) O.rev.km = k.value; }
 function revHtml(p) {
  const rows = revRows(), n = rows.filter(r => O.rev.on[r.it.id]).length;
  const inp = `height:60px;border-radius:14px;border:1px solid #ffffff22;background:${p.card2};color:${p.txt};font-size:22px;padding:0 14px;width:100%`;
  return `<div style="pointer-events:auto;position:absolute;inset:0;background:#000000b0;display:flex;align-items:center;justify-content:center">
   <div style="width:860px;max-height:690px;display:flex;flex-direction:column;gap:12px;background:${p.card};border-radius:20px;padding:22px 26px;box-shadow:0 20px 50px #000c">
    <div style="display:flex;align-items:center;gap:12px"><div style="font-size:28px;font-weight:800;flex:1">J’ai fait ma révision</div><button data-act="u816:revx" style="width:52px;height:52px;border-radius:50%;background:${p.card2};color:${p.txt};font-size:22px">✕</button></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><label style="font-size:15px;color:${p.mut}">Fait le<input id="rev816d" type="date" value="${escH(O.rev.date)}" style="${inp};margin-top:4px"></label>
     <label style="font-size:15px;color:${p.mut}">Au compteur (km)<input id="rev816k" type="number" inputmode="numeric" value="${escH(O.rev.km)}" style="${inp};margin-top:4px"></label></div>
    <div style="font-size:15px;color:${p.mut}">Coche ce que le garage a fait. Ce qui était en retard ou bientôt dû est déjà coché.</div>
    <div style="overflow-y:auto;min-height:0;display:flex;flex-direction:column;gap:8px">${rows.map(r => { const c = !!O.rev.on[r.it.id];
     return `<button data-act="u816:revt:${r.it.id}" style="display:flex;align-items:center;gap:16px;min-height:62px;padding:8px 16px;border-radius:14px;background:${p.card2};color:${p.txt};text-align:left;font-size:20px;font-weight:600">
      <span style="flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font-weight:900;${c ? 'background:#34C759;color:#062' : 'border:3px solid #666'}">${c ? '✓' : ''}</span><span style="flex:1;min-width:0">${escH(r.it.n)}</span>
      <span style="font-size:14px;font-weight:700;color:${r.st === 'late' ? '#E24B4A' : r.st === 'soon' ? '#EF9F27' : p.mut}">${r.st === 'late' ? 'en retard' : r.st === 'soon' ? 'bientôt' : r.st === 'chk' ? 'à vérifier' : ''}</span></button>`; }).join('')}</div>
    <button data-act="u816:revok" style="height:72px;border-radius:16px;background:${n ? p.acc : p.card2};color:${n ? (p.on || '#fff') : p.mut};font-size:24px;font-weight:800">${n ? `Tout valider (${n})` : 'Coche au moins une opération'}</button>
   </div></div>`;
 }
 function revOk() {
  revKeep(); const v = O.rev; if (!v) return;
  const rows = revRows().filter(r => v.on[r.it.id]); if (!rows.length) return;
  const km = parseInt(v.km, 10) || '', date = v.date || dayKey(Date.now());
  recording(() => {
   const log = store.get('serviceLog', []).slice(), t0 = Date.now();
   rows.forEach((r, i) => log.push({ id: (t0 + i).toString(36), date, type: r.it.m[0], km, cost: '', note: r.it.n + ' — révision', plan: r.it.id }));
   store.set('serviceLog', log);
   if (km && !safe(() => car && val(car.odo), 0) && km >= (safe(() => kmNow(), 0) || 0)) { store.set('odoManual', km); store.set('odoManualAt', Date.now()); }
   const rv = rows.find(r => r.it.id === 'rev'); if (rv && km) store.set('oilKm', km + (store.get('planSevere', false) ? rv.it.kmS : rv.it.km));
  });
  const r = O.lastRec; O.rev = null;
  safe(() => render());
  offerUndo(`${rows.length} opération${rows.length > 1 ? 's' : ''} ajoutée${rows.length > 1 ? 's' : ''} au carnet`, r);
 }

 // ======================= 9. Cloche =======================
 let bellAt = 0, bellItems = [];
 const snooze = () => store.get('cloche816', {}) || {};
 function items() {
  if (Date.now() - bellAt < 15000) return bellItems;
  bellAt = Date.now();
  const sz = snooze(), now = Date.now();
  const out = safe(() => brfRows(), []).filter(x => x && x.tone !== 'ok' && !(sz[x.k] > now));
  safe(() => { if (updInfo && verNum(updInfo.version) > verNum(APP_VERSION) && !(sz['maj' + updInfo.version] > now)) out.push({ k: 'maj' + updInfo.version, tone: 'info', ic: '⬇️', t: 'Mise à jour ' + updInfo.version + ' prête', s: 'Réglages › Système › Mises à jour', b: [] }); });
  const rank = { bad: 0, warn: 1, n: 2, info: 3 };
  bellItems = out.sort((a, b) => (rank[a.tone] ?? 3) - (rank[b.tone] ?? 3));
  return bellItems;
 }
 const toneCol = t => t === 'bad' ? '#E0312B' : t === 'warn' ? '#F0A030' : t === 'n' ? '#F0A030' : '#3D8BFF';
 function bellHtml(p) {
  const L = items();
  return `<div style="pointer-events:auto;position:absolute;inset:0" data-act="u816:bellx"></div><div style="pointer-events:auto;position:absolute;left:22px;top:128px;width:520px;max-height:560px;overflow-y:auto;background:${p.card};border-radius:18px;box-shadow:0 18px 44px #000c;border:1px solid #ffffff14;padding:16px">
   <div style="display:flex;align-items:center;margin-bottom:10px"><div style="font-size:24px;font-weight:800;flex:1">À traiter</div><button data-act="u816:bellx" style="width:48px;height:48px;border-radius:50%;background:${p.card2};color:${p.txt};font-size:20px">✕</button></div>
   ${L.length ? L.map(x => `<div style="background:${p.card2};border-radius:14px;border-left:7px solid ${toneCol(x.tone)};padding:12px 14px;margin-bottom:10px">
     <div style="font-size:18px;font-weight:700">${escH(x.ic || '')} ${escH(x.t)}</div>${x.s ? `<div style="font-size:15px;color:${p.mut};margin-top:3px">${escH(x.s)}</div>` : ''}
     <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">${(x.b || []).slice(0, 2).map(([a, l], i) => `<button data-act="u816:bgo:${encodeURIComponent(a)}" style="height:48px;padding:0 16px;border-radius:12px;font-size:16px;font-weight:700;background:${i ? p.card : p.acc};color:${i ? p.txt : (p.on || '#fff')}">${escH(l)}</button>`).join('')}
     <button data-act="u816:bsnz:${encodeURIComponent(x.k)}" style="height:48px;padding:0 16px;border-radius:12px;font-size:16px;font-weight:600;background:${p.card};color:${p.txt}">Plus tard</button></div></div>`).join('')
    : `<div style="font-size:17px;color:${p.mut};padding:8px 2px">Rien ne t’attend. 👍</div>`}</div>`;
 }
 function placeBell() {
  const s = scr(); if (!s) return;
  const old = s.querySelector('[data-bell816]');
  if (!on('cloche816')) { if (old) old.remove(); return; }
  const L = items().filter(x => x.tone === 'bad' || x.tone === 'warn' || x.tone === 'n' || x.k.startsWith('maj') || x.k[0] === 'm');
  if (!L.length) { if (old) old.remove(); return; }
  const anchor = s.querySelector('[data-act="sys:mobile"]') || s.querySelector('[data-act="set:clock"]');
  const pill = anchor && (anchor.closest('[data-k2]') || anchor.parentElement);   // la pastille d'état est redessinée toute seule : la cloche se met à côté
  if (!pill || !pill.parentElement) return;
  const col = L.some(x => x.tone === 'bad') ? '#E0312B' : '#F0A030';
  const html = `<button data-act="u816:bell" data-bell816="1" aria-label="Alertes" style="position:relative;flex:none;width:46px;height:42px;border-radius:12px;background:#ffffff14;display:grid;place-items:center;margin-right:8px;font-size:21px">🔔<span style="position:absolute;right:-5px;top:-6px;min-width:22px;height:22px;border-radius:11px;background:${col};color:#fff;font-size:13px;font-weight:800;display:grid;place-items:center;padding:0 5px">${L.length}</span></button>`;
  if (old) old.outerHTML = html; else pill.insertAdjacentHTML('beforebegin', html);
 }

 // ======================= 8. Plein =======================
 if (typeof window.plAct === 'function') {
  const pa0 = window.plAct;
  window.plAct = function (op, x) {
   if (on('plein816') && op === 'kp' && x === 'ok') safe(() => {
    const v = plKp; if (!v) return;
    const e = parseFloat(String(v.e || '').replace(',', '.')), l = parseFloat(String(v.l || '').replace(',', '.'));
    if (!(l > 0) && e > 0 && v.pr > 0) v.l = (Math.round(e / v.pr * 100) / 100).toFixed(2).replace('.', ',');   // seulement le montant tapé
   });
   return pa0.apply(this, arguments);
  };
 }
 if (typeof window.plwNew === 'function') {
  const pn0 = window.plwNew;
  window.plwNew = function () { const o = pn0.apply(this, arguments); safe(() => { if (on('plein816') && plKp && plKp.pr > 0) { plKp.f = 'e'; render(); } }); return o; };
 }
 let stillSince = 0;
 function offerTick() {
  if (!on('plein816')) { if (O.offer) { O.offer = null; draw(); } return; }
  const v = speed();
  if (v > 3) { stillSince = 0; if (O.offer) { O.offer = null; draw(); } return; }
  if (!stillSince) stillSince = Date.now();
  if (O.offer || safe(() => plKp, null) || Date.now() - stillSince < 60000) return;
  if (safe(() => car && val(car.fuel) > 0.5, false) || safe(() => plwPend(), null)) return;   // jauge lue : la détection de la 7.1 s'en charge
  const s = safe(() => plwNear(), null); if (!s) return;
  const seen = store.get('offre816', {}) || {}, k = s.lbl;
  if (seen[k] && Date.now() - seen[k] < 6 * 3600e3) return;
  seen[k] = Date.now(); store.set('offre816', seen);
  O.offer = s; draw();
 }
 const offerHtml = p => `<div style="pointer-events:auto;position:absolute;left:22px;bottom:110px;width:510px;background:#22232A;border-radius:18px;box-shadow:0 14px 34px #000c;padding:16px 18px;border:1px solid #ffffff14">
  <div style="font-size:21px;font-weight:800">⛽ Plein ici ?</div><div style="font-size:16px;color:${p.mut};margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escH(O.offer.lbl)}${O.offer.pr ? ' · ' + O.offer.pr.toFixed(3).replace('.', ',') + ' €/L' : ''}</div>
  <div style="display:flex;gap:10px;margin-top:12px">${btn(p, 'u816:offok', 'Oui, je tape le montant', true, 'flex:1')}${btn(p, 'u816:offno', 'Non')}</div></div>`;
 function padAnywhere() {
  const s = scr(); if (!s) return;
  if (safe(() => plKp, null) && !s.querySelector('[data-plpad]') && typeof plPad === 'function') safe(() => s.insertAdjacentHTML('beforeend', plPad(P())));
 }

 // ======================= 18. Carnet par QR =======================
 function carnetHtml() {
  const rows = safe(() => planRows(), []), log = store.get('serviceLog', []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const km = safe(() => kmNow(), 0), reg = store.get('regDate', '');
  const col = st => st === 'late' ? '#c62828' : st === 'soon' ? '#e08600' : st === 'ok' ? '#2e7d32' : '#555';
  const due = rows.filter(r => r.it.id !== 'press').map(r => `<tr><td>${escH(r.it.n)}</td><td>${escH(safe(() => planDue(r), ''))}</td><td style="color:${col(r.st)};font-weight:700">${escH(safe(() => planLeft(r), ''))}</td></tr>`).join('');
  const lines = log.map(e => `<tr><td>${e.date ? escH(fmtDate(e.date)) : '—'}</td><td>${escH(e.type || '')}</td><td>${e.km ? Number(e.km).toLocaleString('fr-FR') + ' km' : ''}</td><td>${escH(e.note || '')}</td><td>${e.cost ? escH(e.cost) + ' €' : ''}</td></tr>`).join('');
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Carnet Peugeot 2008</title>
<body style="font-family:sans-serif;max-width:780px;margin:auto;padding:16px;color:#123"><h1 style="margin:0">Peugeot 2008 GT Line</h1><p style="margin:4px 0 16px;color:#556">1.2 PureTech${km ? ' · ' + Number(km).toLocaleString('fr-FR') + ' km' : ''}${reg ? ' · 1re mise en circulation ' + escH(fmtDate(reg)) : ''} · édité le ${escH(fmtDate(Date.now()))}</p>
<h2>À faire</h2><table style="width:100%;border-collapse:collapse" cellpadding="6" border="1">${due || '<tr><td>Plan indisponible</td></tr>'}</table>
<h2>Carnet</h2><table style="width:100%;border-collapse:collapse" cellpadding="6" border="1"><tr><th>Date</th><th>Type</th><th>Km</th><th>Détail</th><th>Prix</th></tr>${lines || '<tr><td colspan="5">Carnet vide</td></tr>'}</table>
<p style="color:#667;font-size:13px">Intervalles d’après le plan constructeur Peugeot 1.2 PureTech, à vérifier avec le carnet officiel. Envoyé depuis Accueil 2008 GT ${escH(typeof APP_VERSION !== 'undefined' ? APP_VERSION : '')}.</p></body></html>`;
 }
 function carnetQR() {
  if (!window.Transfer738) { toast('Envoi vers le téléphone indisponible.'); return; }
  const r = safe(() => Transfer738.saveText('carnet-2008.html', 'text/html', carnetHtml()), null);
  if (!r || r.ok === false) { toast('Impossible de préparer le carnet (seulement sur l’autoradio).'); return; }
  safe(() => Transfer738.showQR('carnet-2008.html'));
 }

 // ======================= 3. Stations =======================
 if (window.Stations738 && typeof Stations738.page === 'function') {
  const sp0 = Stations738.page;
  Stations738.page = function (p) {
   const html = sp0.apply(this, arguments);
   if (!on('stations816')) return html;
   const top = safe(() => top3(p), '');
   if (!top) return html;
   // 8.30 : en roulant, la carte reste affichée (avant : cachée) ; à côté, les 3 stations conseillées en grand. Filtres à l'arrêt.
   if (rolling()) return `<div class="j733-panel st738"><div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:12px;align-items:stretch"><div class="st738-mapwrap"><div id="stationMap733" class="j733-map st738-map"></div></div><div>${safe(() => top3(p, true), top)}<div style="margin-top:4px;font-size:14px;color:${p.mut}">Filtres et liste complète à l’arrêt.</div></div></div></div>`;
   // 8.30 : à l'arrêt, filtres puis carte tout de suite dessous (les 3 conseillées sont déjà en tête de liste)
   return html.replace('<div class="j733-panel st738">', '<div class="j733-panel st738"><style>.st738 .st738-map{height:min(300px,44vh)!important}.st738 .st738-list{max-height:min(300px,44vh)!important}.st738 .st738-tools{margin-bottom:0}</style>');
  };
 }
 function top3(p, vert) {
  const L = safe(() => Stations738.rows(), []).filter(s => !s.closed && s.p > 0);
  if (!L.length) return '';
  const pick = [], add = (s, why) => { if (s && !pick.some(x => x.s.id === s.id)) pick.push({ s, why }); };
  add(L.slice().sort((a, b) => a.p - b.p)[0], 'la moins chère');
  add(L.slice().sort((a, b) => a.dist - b.dist)[0], 'la plus proche');
  add(L.filter(s => s.auto24).sort((a, b) => a.dist - b.dist).find(s => !pick.some(x => x.s.id === s.id)), 'CB 24h/24');
  for (const s of L.slice().sort((a, b) => a.p - b.p)) { if (pick.length >= 3) break; add(s, 'pas chère'); }
  const d = x => x < 1 ? Math.round(x * 1000) + ' m' : x.toFixed(1).replace('.', ',') + ' km';
  return `<div data-top816="1" style="display:grid;grid-template-columns:${vert ? '1fr' : `repeat(${pick.length},minmax(0,1fr))`};gap:10px;margin-bottom:12px">${pick.map((x, i) => `<div style="background:${p.card2};border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:4px;min-width:0">
   <div style="display:flex;align-items:center;gap:10px"><span style="flex:none;width:34px;height:34px;border-radius:50%;background:${p.acc};color:#fff;display:grid;place-items:center;font-weight:800;font-size:18px">${i + 1}</span><b style="font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escH(x.s.name)}</b></div>
   <div style="font-size:15px;color:${p.mut}">${d(x.s.dist)} · ${x.why}</div>
   <div style="display:flex;align-items:center;gap:10px;margin-top:4px"><div style="font-size:34px;font-weight:800;color:#7BE495;flex:1">${x.s.p.toFixed(3).replace('.', ',')} €</div>
   <button data-act="st738:go:${escH(x.s.id)}" style="height:56px;padding:0 18px;border-radius:14px;background:${p.acc};color:${p.on || '#fff'};font-size:18px;font-weight:800">Y aller</button></div></div>`).join('')}</div>`;
 }

 // ======================= 2. Taille du texte =======================
 const ZOOM = { normal: 1, grand: 1.15, tresgrand: 1.3 };
 const zoom = () => on('texte816') ? (ZOOM[store.get('texte816', 'normal')] || 1) : 1;
 const MARK = '<div style="min-height:0;display:flex;flex-direction:column">';
 if (typeof window.chromeFrame === 'function') {
  const cf0 = window.chromeFrame;
  window.chromeFrame = function () {
   const html = cf0.apply(this, arguments);
   if (typeof tab === 'undefined' || tab === 'home' || zoom() === 1 || typeof html !== 'string') return html;
   const i = html.indexOf(MARK); if (i < 0) return html;
   return html.slice(0, i) + '<div data-page816="1" style="min-height:0;display:flex;flex-direction:column">' + html.slice(i + MARK.length);
  };
 }
 function applyZoom() { document.documentElement.style.setProperty('--z816', String(zoom())); }
 const readRows = p => {
  const cur = store.get('texte816', 'normal');
  return setRow(p, 'Taille du texte', 'Trajets, Entretien, Jeux et Réglages. L’accueil et le cadre Waze ne changent pas.',
   `<div style="display:flex;gap:8px">${[['normal', 'Normal'], ['grand', 'Grand'], ['tresgrand', 'Très grand']].map(([k, l]) => chipBtn(p, 'u816:z:' + k, l, cur === k)).join('')}</div>`)
   + `<div style="margin-top:14px;font-size:${Math.round(15 * (ZOOM[cur] || 1))}px;color:${p.mut}">Aperçu : « Distance par jour · 316,1 km »</div>`;
 };
 safe(() => {
  const c = SETCATS.find(x => x[0] === 'Accueil et affichage');
  if (c && !c[1].some(s => s[0] === 'Confort de lecture')) c[1].push(['Confort de lecture', readRows]);
  const O7 = window.Settings796 && Settings796.ORDER;
  if (O7) for (const g of O7) for (const r of g) if (r.label === 'Apparence' && !r.pages.some(x => x[1] === 'Confort de lecture')) r.pages.push(['Accueil et affichage', 'Confort de lecture']);
 });

 // ======================= 1. Zones d'appui =======================
 // 8.18 : lectures puis écritures en deux passes, après l'affichage. Avant, chaque bouton
 // mesuré puis modifié forçait une nouvelle mise en page (≈ 300 ms par changement d'onglet, processeur ×6).
 let zRaf = 0;
 function zones() { if (zRaf) return; zRaf = requestAnimationFrame(() => { zRaf = 0; safe(zones0); }); }
 function zones0() {
  const s = scr(); if (!s || !on('zones816')) return;
  const todo = [];
  s.querySelectorAll('[data-act],button').forEach(e => {
   if (e.dataset.hit816 !== undefined) return;
   const r = e.getBoundingClientRect();
   if (r.width < 1 || r.height < 1) { todo.push([e]); return; }
   const k = r.width / Math.max(1, e.offsetWidth || r.width);   // écran mis à l'échelle : on raisonne en px de l'appli
   const w = r.width / k, h = r.height / k;
   if (w >= 40 && h >= 40) { todo.push([e]); return; }
   if (e.closest('[data-plpad],#o816,.leaflet-container')) { todo.push([e]); return; }
   if (safe(() => getComputedStyle(e, '::after').content, 'none') !== 'none') { todo.push([e]); return; }
   todo.push([e, Math.min(12, Math.max(0, (48 - w) / 2)), Math.min(12, Math.max(0, (48 - h) / 2)), getComputedStyle(e).position === 'static']);
  });
  for (const [e, hx, hy, st] of todo) {
   e.dataset.hit816 = '';
   if (hx === undefined) continue;
   if (st) e.classList.add('hit816r');
   e.classList.add('hit816'); e.style.setProperty('--hx', hx + 'px'); e.style.setProperty('--hy', hy + 'px');
  }
 }

 // ======================= 4. Dates lisibles =======================
 const DAY = 864e5;
 function niceDay(y, m, d) {
  const t = new Date(y, m - 1, d), now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((t0 - t) / DAY);
  if (diff === 0) return 'auj.';
  if (diff === 1) return 'hier';
  if (diff > 1 && diff < 7) return t.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
  return t.toLocaleDateString('fr-FR', y === now.getFullYear() ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
 }
 function dates() {
  const s = scr(); if (!s || !on('dates816') || tab === 'home') return;
  const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
   const v = n.nodeValue; if (!v || v.length > 12) continue;
   let m = v.trim().match(/^(\d{4})-(\d\d)-(\d\d)$/);
   if (m) { n.nodeValue = niceDay(+m[1], +m[2], +m[3]); continue; }
   m = v.trim().match(/^(\d{4})-(\d\d)$/);
   if (m && +m[2] >= 1 && +m[2] <= 12) n.nodeValue = new Date(+m[1], +m[2] - 1, 1).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
  }
 }

 // ======================= 5. « indisponible » =======================
 function indispo() {
  const s = scr(); if (!s) return;
  const off = on('indispo816');
  s.querySelectorAll('.roadAddress722').forEach(a => { a.style.visibility = off && /indisponible\s*$/i.test(a.textContent || '') ? 'hidden' : ''; });
  document.documentElement.toggleAttribute('data-indispo816', off);
 }

 // ======================= 6. Pages vides + boutons Entretien =======================
 const emptyBox = (p, ic, t, d, buttons) => `<div data-vide816="1" style="text-align:center;padding:34px 20px"><div style="font-size:64px;line-height:1">${ic}</div><div style="font-size:26px;font-weight:800;margin-top:10px">${t}</div><div style="font-size:17px;color:${p.mut};margin:8px auto 0;max-width:640px">${d}</div><div style="display:flex;gap:12px;justify-content:center;margin-top:22px;flex-wrap:wrap">${buttons}</div></div>`;
 function findText(s, re) { const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (re.test(n.nodeValue)) return n.parentElement; return null; }
 function pages() {
  const s = scr(); if (!s || tab === 'home') return;
  const p = P();
  if (on('vides816') && tab === 'trips') {
   const e = tripSub === 'pleins' && findText(s, /^Aucun plein pour cette période\.?$/);
   if (e && !e.closest('[data-vide816]')) e.outerHTML = emptyBox(p, '⛽', 'Aucun plein sur cette période', 'Note ton prochain plein : prix au litre, consommation et budget se calculent tout seuls. Avec le prix de la station, tu tapes juste le montant.', btn(p, 'pl:new', '＋ Ajouter un plein', true, 'height:64px;font-size:20px') + btn(p, 'tsub:tickets', '📷 Photo du ticket', false, 'height:64px;font-size:20px'));
   const v = tripSub === 'voyages' && findText(s, /^Pas encore de voyage\./);
   if (v && !v.closest('[data-vide816]')) v.outerHTML = emptyBox(p, '🧳', 'Pas encore de voyage', 'Rien à faire : dès que tu roules à plus de 60 km de chez toi (au moins 100 km au total), le voyage se crée tout seul avec les villes, les pleins et la carte.', '');
  }
  if (tab === 'service') {
   if (svcSub === 'log' && safe(() => store.get('serviceLog', []).some(e => e && !e.id), false)) { safe(ids); return safe(() => render()); }
   if (on('vides816') && svcSub === 'log') {
    const e = findText(s, /^Ton carnet est vide\./);
    if (e && !e.closest('[data-vide816]')) e.outerHTML = emptyBox(p, '🔧', 'Ton carnet est vide', 'Ajoute ta dernière révision : le plan d’entretien se recale tout seul sur tes vraies dates et ton kilométrage.', on('revision816') ? btn(p, 'u816:rev', '✓ J’ai fait ma révision', true, 'height:64px;font-size:20px') : '');
   }
   if (!s.querySelector('[data-svc816]')) {
    const head = svcSub === 'plan' ? findText(s, /^Entretiens à faire/) : svcSub === 'log' ? findText(s, /^Carnet d.entretien$/) : null;
    const b = (on('revision816') && svcSub === 'plan' ? btn(p, 'u816:rev', '✓ J’ai fait ma révision', true, 'height:48px;font-size:16px') : '') + (on('qr816') ? btn(p, 'u816:qr', '📱 Carnet sur un téléphone', false, 'height:48px;font-size:16px') : '');
    if (head && b) head.insertAdjacentHTML('afterend', `<div data-svc816="1" style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 4px">${b}</div>`);
   }
  }
 }

 // Les interventions validées depuis le plan (avant la 8.16) n'avaient pas d'identifiant : « Suppr. » ne pouvait pas les effacer.
 function ids() { const L = store.get('serviceLog', []); if (Array.isArray(L) && L.some(e => e && !e.id)) store.set('serviceLog', L.map((e, i) => e && !e.id ? Object.assign({}, e, { id: 'x' + (Date.now() + i).toString(36) }) : e)); }
 safe(ids);

 // ======================= Branchements =======================
 const a0 = window.act;
 window.act = function (a, long) {
  if (typeof a === 'string' && a.startsWith('u816:')) { safe(() => mine(a.slice(5))); return; }
  if (typeof a === 'string' && on('annuler816')) {
   const d = DEL.find(x => x[0].test(a));
   if (d) {
    if (d[2]) d[2](a);
    const c0 = window.confirm; window.confirm = () => true;
    let out;
    try { out = recording(() => a0.apply(this, arguments)); } finally { window.confirm = c0; }
    offerUndo(d[1], O.lastRec);
    return out;
   }
  }
  if (typeof a === 'string' && O.bell && a !== 'u816:bell') { O.bell = false; draw(); }
  return a0.apply(this, arguments);
 };
 function mine(a) {
  if (a === 'undo') return undo();
  if (a === 'rev') return revOpen();
  if (a === 'revx') { O.rev = null; draw(); return; }
  if (a.startsWith('revt:')) { revKeep(); const k = a.slice(5); O.rev.on[k] = !O.rev.on[k]; draw(); return; }
  if (a === 'revok') return revOk();
  if (a === 'bell') { O.bell = !O.bell; bellAt = 0; draw(); return; }
  if (a === 'bellx') { O.bell = false; draw(); return; }
  if (a.startsWith('bsnz:')) { const k = decodeURIComponent(a.slice(5)), z = snooze(); z[k] = Date.now() + 6 * 3600e3; for (const x in z) if (z[x] < Date.now()) delete z[x]; store.set('cloche816', z); bellAt = 0; draw(); safe(placeBell); return; }
  if (a.startsWith('bgo:')) { O.bell = false; draw(); act(decodeURIComponent(a.slice(4))); bellAt = 0; return; }
  if (a === 'offok') { O.offer = null; draw(); safe(() => plwNew()); return; }
  if (a === 'offno') { O.offer = null; draw(); return; }
  if (a === 'qr') return carnetQR();
  if (a.startsWith('z:')) { store.set('texte816', a.slice(2)); applyZoom(); render(); return; }
 }
 function after() { applyZoom(); safe(zones); safe(dates); safe(indispo); safe(pages); safe(placeBell); safe(padAnywhere); }
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); after(); return o; };
 let lastRoll = null;
 setInterval(() => {
  safe(indispo); safe(offerTick); safe(placeBell);
  const r = rolling();
  if (lastRoll !== null && r !== lastRoll && typeof tab !== 'undefined' && tab === 'trips' && tripSub === 'stations' && on('stations816')) safe(() => render());
  lastRoll = r;
 }, 2000);
 const css = document.createElement('style');
 css.textContent = `.hit816r{position:relative}.hit816::after{content:'';position:absolute;left:calc(-1*var(--hx,0px));right:calc(-1*var(--hx,0px));top:calc(-1*var(--hy,0px));bottom:calc(-1*var(--hy,0px))}
[data-page816]{zoom:var(--z816,1)}
html[data-indispo816] .traffic772[data-kind="unknown"]{display:none!important}`;
 document.head.appendChild(css);
 applyZoom();
 setTimeout(() => safe(render), 0);
 window.Am816 = { O, items, top3, niceDay, carnetHtml, undo, revOpen, draw, zoom };
})();
