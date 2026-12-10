/* 8.18 : plein soleil (16), factures jointes (79), fiche technique (80), musique de chaque profil (102),
   compteur 4G de l'appli (112), rapport du mois (114), animation des pages (125), unité de consommation (143). */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const LIST = [
  ['soleil818', 'Plein soleil', 'Contraste maximal en un appui (raccourci « Plein soleil » ou Réglages › Apparence).'],
  ['dossier818', 'Factures et fiche technique', 'Entretien : photos des factures jointes à chaque intervention, et la fiche des références de ta voiture.'],
  ['musprof818', 'Musique de chaque profil', 'Chaque profil retrouve sa dernière musique quand il prend le volant.'],
  ['data818', 'Compteur 4G de l’appli', 'Ce que l’appli télécharge par jour et par mois (Waze et les autres applis non comptés).'],
  ['rapport818', 'Rapport du mois', 'Le 1er du mois, la cloche propose d’envoyer le bilan du mois par e-mail.'],
  ['anim818', 'Animation des pages', 'Changement de page sans effet, en fondu doux ou en glissé.'],
  ['unite818', 'Unité de consommation', 'L/100 km ou km/L partout dans l’appli.']
 ];
 if (window.Try750) LIST.forEach(([id, l, d]) => Try750.register(id, l, d, '8.18'));
 const on = id => !window.Try750 || Try750.on(id);
 const e = s => esc(s);
 const n1 = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR');
 const card = (p, x) => `background:${p.card};border-radius:16px;padding:14px 16px;min-width:0;${x || ''}`;
 const inp = p => `height:46px;padding:0 12px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:16px;min-width:0`;
 const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
 const ym = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
 const css = document.createElement('style');
 css.textContent = `html.sun818 #stage{filter:contrast(1.28) brightness(1.1) saturate(1.12)}html.sun818 #stage *{text-shadow:none!important}`;
 document.head.appendChild(css);

 // ======================= 16. Plein soleil =======================
 const sunOn = () => on('soleil818') && !!store.get('soleil818', false);
 function sunApply() { document.documentElement.classList.toggle('sun818', sunOn()); }
 const pal0 = window.palette;
 window.palette = function () {
  const p = pal0.apply(this, arguments);
  if (!sunOn()) return p;
  const dark = !p.light;   // textes secondaires et fonds des cartes plus tranchés
  return Object.assign({}, p, dark ? { txt: '#ffffff', mut: '#e6e6e6', onmut: '#f0f0f0', card: '#141414', card2: '#2e2e2e', line: '#ffffff66' } : { txt: '#000000', mut: '#1f1f1f', onmut: '#111111', card: '#ffffff', card2: '#e9e9e9', line: '#00000055' });
 };
 function sun() { store.set('soleil818', !store.get('soleil818', false)); sunApply(); safe(() => render()); toast(sunOn() ? '☀️ Plein soleil : contraste maximal' : 'Plein soleil coupé'); }
 sunApply();

 // ======================= 79 / 80. Factures et fiche technique =======================
 if (on('dossier818') && typeof svcSubs !== 'undefined' && !svcSubs.some(s => s[0] === 'dossier818')) svcSubs.push(['dossier818', 'Dossier']);
 const FICHE = [['immat', 'Immatriculation'], ['vin', 'Numéro de série (VIN)'], ['mec', 'Première mise en circulation'], ['moteur', 'Moteur'], ['boite', 'Boîte de vitesses'], ['huile', 'Huile moteur (norme et viscosité)'], ['huileq', 'Quantité d’huile avec filtre'], ['fhuile', 'Filtre à huile (référence)'], ['fair', 'Filtre à air (référence)'], ['fhab', 'Filtre d’habitacle (référence)'], ['bougies', 'Bougies (référence)'], ['batt', 'Batterie (Ah / A)'], ['pneus', 'Dimensions des pneus'], ['ampoules', 'Ampoules des feux'], ['essuie', 'Balais d’essuie-glace (tailles)'], ['refroid', 'Liquide de refroidissement'], ['clim', 'Gaz de climatisation'], ['notes', 'Autres notes']];
 const DS = { pick: null };
 const bills = () => store.get('factures818', {}) || {};
 const imgs = () => safe(() => Transfer738.list(), []).filter(f => /\.(jpe?g|png|webp|pdf)$/i.test(f.name)).sort((a, b) => b.time - a.time).slice(0, 14);
 const thumbs = new Map();
 const thumb = n => { if (/\.pdf$/i.test(n)) return ''; if (!thumbs.has(n)) thumbs.set(n, safe(() => Transfer738.dataUrl(n), '') || ''); if (thumbs.size > 40) thumbs.delete(thumbs.keys().next().value); return thumbs.get(n); };
 const fileTile = (p, n, actn, sel) => { const t = thumb(n); return `<button data-act="${actn}" style="position:relative;padding:0;border-radius:10px;overflow:hidden;width:120px;height:84px;background:${p.card2};outline:${sel ? '4px solid ' + p.acc : 'none'};flex:none">${t ? `<img src="${t}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">` : `<span style="display:grid;place-items:center;height:100%;font-size:14px;color:${p.txt}">📄 PDF</span>`}</button>`; };
 function dossierPage(p) {
  const log = store.get('serviceLog', []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')), B = bills(), F = store.get('fiche818', {}) || {};
  const sel = DS.pick && log.find(x => x.id === DS.pick);
  const left = `<div style="${card(p)}"><div style="font-size:19px;font-weight:800;margin-bottom:8px">🧾 Factures par intervention</div>
   ${log.length ? log.slice(0, 40).map(x => { const n = (B[x.id] || []).length; return `<button data-act="ds818:pick:${e(x.id)}" style="display:flex;width:100%;align-items:center;gap:10px;min-height:56px;padding:6px 10px;border-radius:12px;margin-bottom:6px;text-align:left;color:${p.txt};background:${DS.pick === x.id ? p.card2 : 'transparent'}"><span style="flex:1;min-width:0"><b style="font-size:16px">${e(x.type)}</b><span style="display:block;font-size:13.5px;color:${p.mut}">${x.date ? new Date(x.date + 'T12:00:00').toLocaleDateString('fr-FR') : ''}${x.km ? ' · ' + e(x.km) + ' km' : ''}${x.cost ? ' · ' + e(x.cost) + ' €' : ''}</span></span><span style="font-size:15px;font-weight:700;color:${n ? p.acc : p.mut}">${n ? '📎 ' + n : 'aucune'}</span></button>`; }).join('') : `<div style="color:${p.mut}">Le carnet d’entretien est vide.</div>`}</div>`;
  const att = sel ? `<div style="${card(p, 'margin-top:12px')}"><div style="font-size:18px;font-weight:800">📎 ${e(sel.type)} du ${sel.date ? new Date(sel.date + 'T12:00:00').toLocaleDateString('fr-FR') : '?'}</div>
   <div style="font-size:14px;color:${p.mut};margin:4px 0 8px">Touche une photo reçue pour la joindre ou la retirer.</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap">${imgs().map(f => fileTile(p, f.name, 'ds818:att:' + encodeURIComponent(f.name), (B[sel.id] || []).includes(f.name))).join('')}</div>
   <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">${chipBtn(p, 'ds818:recv', '📱 Envoyer une photo ou un PDF du téléphone', true)}${(B[sel.id] || []).length ? chipBtn(p, 'ds818:view', '👁 Voir les factures') : ''}</div></div>` : '';
  const right = `<div style="${card(p)}"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><div style="font-size:19px;font-weight:800;flex:1">📋 Fiche technique</div>${chipBtn(p, 'ds818:fsave', 'Enregistrer', true)}</div>
   <div style="font-size:13.5px;color:${p.mut};margin-bottom:8px">Recopie chaque valeur depuis la carte grise, le carnet ou une facture, puis coche ✓ quand elle est vérifiée. L’appli n’invente rien.</div>
   ${FICHE.map(([k, l]) => { const v = F[k] || {}; return `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) 48px;gap:8px;align-items:center;margin-bottom:6px"><span style="font-size:14.5px">${l}</span><input data-fiche818="${k}" value="${e(v.v || '')}" style="${inp(p)};width:100%"><button data-act="ds818:ok:${k}" aria-label="Vérifiée" style="width:48px;height:46px;border-radius:12px;background:${v.ok ? '#2f7d4a' : p.card2};color:#fff;font-size:20px">${v.ok ? '✓' : ''}</button></div>`; }).join('')}</div>`;
  return pageFrame(p, `<div class="scroll" style="overflow:auto;padding:4px 2px 20px;min-height:0"><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:12px;align-items:start"><div>${left}${att}</div>${right}</div></div>`);
 }
 function viewBills(id) {
  const L = (bills()[id] || []), p = curP || palette(), old = document.getElementById('bv818'); if (old) old.remove();
  const o = document.createElement('div'); o.id = 'bv818'; o.style.cssText = 'position:absolute;inset:0;z-index:70;background:#05080bf2;display:flex;flex-direction:column;gap:10px;padding:20px;overflow:auto';
  o.innerHTML = `<div style="display:flex;justify-content:flex-end"><button data-act="ds818:vx" style="height:52px;padding:0 20px;border-radius:14px;background:#ffffff1a;color:#fff;font-size:17px;font-weight:700">✕ Fermer</button></div>` + L.map(n => { const t = thumb(n); return t ? `<img src="${t}" alt="" style="max-width:100%;max-height:560px;margin:0 auto;border-radius:12px">` : `<div style="color:#fff;text-align:center;padding:20px;font-size:18px">📄 ${e(n)} (PDF : à ouvrir sur le téléphone, Réglages › Transfert)</div>`; }).join('');
  (document.getElementById('screen') || document.body).appendChild(o);
 }
 const ps0 = window.pageService;
 window.pageService = function (p) { if (svcSub === 'dossier818') return on('dossier818') ? dossierPage(p) : pageFrame(p, '<div style="padding:20px">« Factures et fiche » est désactivé dans Nouveautés à tester.</div>'); return ps0.apply(this, arguments); };
 function ficheRead() { const F = Object.assign({}, store.get('fiche818', {}) || {}); document.querySelectorAll('[data-fiche818]').forEach(i => { const k = i.dataset.fiche818; F[k] = Object.assign({}, F[k], { v: String(i.value || '').trim().slice(0, 120) }); }); return F; }

 // ======================= 102. Musique de chaque profil =======================
 const prof = () => safe(() => profIdx(), 0);
 const sg0 = store.get, ss0 = store.set;
 store.set = function (k, v) {
  if (k === 'lastMusic799' && on('musprof818')) safe(() => { const o = Object.assign({}, sg0.call(store, 'musProf818', {})); o[prof()] = v; ss0.call(store, 'musProf818', o); });
  return ss0.apply(this, arguments);
 };
 store.get = function (k, d) {
  if (k === 'lastMusic799' && on('musprof818')) { const o = sg0.call(store, 'musProf818', {}) || {}; if (o[prof()]) return o[prof()]; }
  return sg0.apply(this, arguments);
 };
 let lastProf = prof();
 function profChanged() {
  const i = prof(); if (i === lastProf) return; lastProf = i;
  if (!on('musprof818')) return;
  const m = (sg0.call(store, 'musProf818', {}) || {})[i]; if (!m || !m.pkg) return;
  const name = safe(() => profiles()[i], '');
  const playingNow = safe(() => media && media.playing, false);
  if (playingNow && media.pkg === m.pkg) return;
  toast(`🎵 Musique de ${name} : ${m.title || m.pkg}`);
  safe(() => { if (!launch745(m.pkg)) return; setTimeout(() => { safe(() => A.media('play')); setTimeout(() => safe(() => launch745('fr.gtline.accueil2008')), 1500); }, 3500); });
 }

 // ======================= 112. Compteur 4G =======================
 const day = () => new Date().toISOString().slice(0, 10);
 let dataBuf = {}, dataT = 0;
 function addData(bytes, cat) {
  if (!on('data818') || !(bytes > 0)) return;
  dataBuf[cat] = (dataBuf[cat] || 0) + bytes;
  if (!dataT) dataT = setTimeout(flushData, 20000);
 }
 function flushData() {
  dataT = 0; const o = store.get('data818', {}), d = day(); o[d] = o[d] || {};
  Object.entries(dataBuf).forEach(([c, b]) => { o[d][c] = Math.round((o[d][c] || 0) + b); }); dataBuf = {};
  const ks = Object.keys(o).sort(); while (ks.length > 400) delete o[ks.shift()]; store.set('data818', o);
 }
 window.addEventListener('pagehide', flushData);
 const catOf = u => { const h = safe(() => new URL(u).hostname, ''); return /overpass|openstreetmap|nominatim|osrm/.test(h) ? 'Cartes et lieux' : /meteo|open-meteo|weather/.test(h) ? 'Météo' : /carbu|prix-carburants|economie\.gouv|roulez-eco/.test(h) ? 'Carburant' : /github/.test(h) ? 'Mises à jour' : /radio-browser|archive\.org|librivox/.test(h) ? 'Radio et livres' : /tile|mapbox|arcgis/.test(h) ? 'Cartes et lieux' : 'Autres'; };
 if (typeof window.http === 'function') {
  const h0 = window.http;
  window.http = function (url) {
   const pr = h0.apply(this, arguments);
   safe(() => pr.then(r => addData(String(url || '').length + 600 + (r && r.b ? String(r.b).length : 0), catOf(String(url || '')))).catch(() => {}));
   return pr;
  };
 }
 safe(() => {   // images de carte (tuiles) : taille réelle si connue, sinon 18 Ko par tuile (estimation)
  const po = new PerformanceObserver(l => l.getEntries().forEach(en => { if (!/^https?:/.test(en.name)) return; if (en.initiatorType === 'img' || en.initiatorType === 'css') addData(en.transferSize || en.encodedBodySize || (/tile|\/\d+\/\d+\/\d+/.test(en.name) ? 18000 : 0), catOf(en.name)); else if (en.initiatorType === 'fetch' || en.initiatorType === 'xmlhttprequest') addData(en.transferSize || en.encodedBodySize || 0, catOf(en.name)); }));
  po.observe({ type: 'resource', buffered: false });
 });
 const mo = b => b > 1e9 ? n1(b / 1e9) + ' Go' : b > 1e6 ? n1(b / 1e6) + ' Mo' : Math.round(b / 1e3) + ' Ko';
 function dataStats() {
  flushData(); const o = store.get('data818', {}), t = day(), m = t.slice(0, 7), sum = x => Object.values(x || {}).reduce((a, b) => a + b, 0);
  const month = {}; Object.keys(o).filter(k => k.startsWith(m)).forEach(k => Object.entries(o[k]).forEach(([c, b]) => { month[c] = (month[c] || 0) + b; }));
  const last30 = Object.keys(o).sort().slice(-30).map(k => [k, sum(o[k])]);
  return { today: sum(o[t]), month: sum(month), cats: month, last30 };
 }
 function dataRows(p) {
  const s = dataStats(), mx = Math.max(1, ...s.last30.map(x => x[1])), quota = +store.get('forfait818', 0);
  return setRow(p, 'Aujourd’hui', 'Ce que l’appli Accueil a téléchargé.', `<b style="font-size:20px">${mo(s.today)}</b>`)
   + setRow(p, 'Ce mois', quota ? `Sur un forfait de ${quota} Go : ${Math.round(s.month / (quota * 1e9) * 100)} %` : 'Indique ton forfait pour voir la part utilisée.', `<b style="font-size:20px">${mo(s.month)}</b>`)
   + setRow(p, 'Forfait de la carte SIM', '', [0, 5, 20, 50, 100].map(g => chipBtn(p, 'dt818:quota:' + g, g ? g + ' Go' : 'Non précisé', quota === g)).join(''))
   + `<div style="margin:12px 0 6px;font-size:15px;font-weight:700">Par usage ce mois</div>` + Object.entries(s.cats).sort((a, b) => b[1] - a[1]).map(([c, b]) => `<div style="display:flex;justify-content:space-between;padding:4px 2px;font-size:15px"><span>${e(c)}</span><b>${mo(b)}</b></div>`).join('')
   + `<div style="display:flex;align-items:flex-end;gap:3px;height:90px;margin-top:12px">${s.last30.map(([k, b]) => `<div title="${k} : ${mo(b)}" style="flex:1;background:${p.acc};border-radius:3px 3px 0 0;height:${Math.max(2, b / mx * 86)}px"></div>`).join('')}</div><div style="font-size:12.5px;color:${p.mut}">30 derniers jours</div>`
   + `<div style="font-size:13px;color:${p.mut};margin-top:8px">Waze, Spotify et les autres applis ne sont pas comptés (Android ne le permet pas sans autorisation spéciale). Radio et livres audio : estimés d’après leur débit.</div>`;
 }

 // ======================= 114. Rapport du mois =======================
 function monthReport(y, m) {
  const a = +new Date(y, m, 1), b = +new Date(y, m + 1, 1), L = safe(() => Journeys733.rows(), []).filter(t => t.start >= a && t.start < b);
  const k = safe(() => Trajets817.kpis(L), null), n = k ? k.n : { km: 0, minutes: 0, euros: 0, knownCost: 0 };
  const svc = store.get('serviceLog', []).filter(s => s.date && s.date.startsWith(ym(new Date(y, m, 1))));
  const idle = (store.get('ralenti818', {}) || {})[ym(new Date(y, m, 1))] || 0;
  const data = Object.entries(store.get('data818', {})).filter(([d]) => d.startsWith(ym(new Date(y, m, 1)))).reduce((s, [, x]) => s + Object.values(x).reduce((q, w) => q + w, 0), 0);
  const h = Math.floor((n.minutes || 0) / 60);
  return [`Bilan de ${MOIS[m]} ${y} — Peugeot 2008 GT Line`, '',
   `Trajets : ${L.length}`, `Distance : ${n1(n.km || 0)} km`, `Au volant : ${h} h ${String(Math.round((n.minutes || 0) % 60)).padStart(2, '0')}`,
   n.knownCost ? `Carburant (estimé) : ${Math.round(n.euros)} €` : '', k && k.cons ? `Consommation moyenne : ${n1(k.cons)} L/100 km` : '',
   idle ? `Moteur au ralenti : ${Math.round(idle / 60)} min` : '', svc.length ? `Entretien : ${svc.map(s => s.type + (s.cost ? ' (' + s.cost + ' €)' : '')).join(', ')}` : 'Entretien : rien ce mois-ci',
   data ? `Données 4G de l’appli : ${mo(data)}` : '', '', 'Envoyé depuis Accueil 2008 GT.'].filter((x, i, A) => x !== '' || (A[i - 1] !== '' && i)).join('\n');
 }
 function sendReport(y, m) {
  const to = store.get('journeyEmail733', '') || '';
  const u = 'mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(`Bilan de ${MOIS[m]} ${y} – 2008 GT Line`) + '&body=' + encodeURIComponent(monthReport(y, m));
  if (!(typeof A !== 'undefined' && A && A.openUrl && A.openUrl(u))) toast('Aucune appli e-mail sur le poste. Le bilan est dans Réglages › Système › Données 4G et rapport.');
  const s = store.get('rapport818', {}); s[ym(new Date(y, m, 1))] = Date.now(); store.set('rapport818', s);
 }
 const prevMonth = () => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return [d.getFullYear(), d.getMonth()]; };
 if (typeof window.brfRows === 'function') {
  const b0 = window.brfRows;
  window.brfRows = function () {
   const out = b0.apply(this, arguments);
   safe(() => { if (!on('rapport818') || new Date().getDate() > 7) return; const [y, m] = prevMonth(); if ((store.get('rapport818', {}) || {})[ym(new Date(y, m, 1))]) return;
    out.push({ k: 'rap' + y + m, tone: 'n', ic: '📊', t: `Bilan de ${MOIS[m]} prêt`, s: 'Trajets, carburant, entretien du mois dernier', b: [['rp818:send', '✉️ Envoyer']] }); });
   return out;
  };
 }
 function reportRows(p) {
  const [y, m] = prevMonth(), to = store.get('journeyEmail733', '');
  return setRow(p, 'Adresse e-mail', 'La même que pour les rapports de trajet.', `<input id="rpm818" value="${e(to)}" placeholder="toi@exemple.fr" style="${inp(p)};width:280px">${chipBtn(p, 'rp818:mail', 'Enregistrer')}`)
   + setRow(p, 'Bilan de ' + MOIS[m] + ' ' + y, 'Ouvre ton appli e-mail avec le bilan déjà écrit : il reste à appuyer sur Envoyer. (Un envoi 100 % automatique demanderait un serveur de mail.)', chipBtn(p, 'rp818:send', '✉️ Préparer l’e-mail', true))
   + `<pre style="white-space:pre-wrap;font:14px/1.5 Inter,sans-serif;background:${p.card2};border-radius:12px;padding:12px 14px;color:${p.mut}">${e(monthReport(y, m))}</pre>`;
 }

 // ======================= 125. Animation des pages =======================
 const ANIM = { aucune: null, douce: [[{ opacity: 0 }, { opacity: 1 }], 200], glisse: [[{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }], 240] };
 const MARK = '<div style="min-height:0;display:flex;flex-direction:column">';
 const cf0 = window.chromeFrame;
 if (typeof cf0 === 'function') window.chromeFrame = function () {
  const h = cf0.apply(this, arguments);
  if (typeof h !== 'string' || typeof tab === 'undefined' || tab === 'home') return h;
  if (h.indexOf('data-page816="1"') >= 0) return h.replace('data-page816="1"', 'data-page816="1" data-page818="1"');
  const i = h.indexOf(MARK); return i < 0 ? h : h.slice(0, i) + '<div data-page818="1" ' + MARK.slice(5) + h.slice(i + MARK.length);
 };
 let pageKey = '';
 const r0 = window.render;
 window.render = function () {
  const out = r0.apply(this, arguments);
  safe(() => {
   const k = [tab, typeof tripSub !== 'undefined' ? tripSub : '', typeof svcSub !== 'undefined' ? svcSub : '', window.Applis818 ? Applis818.S.sub : ''].join('|');
   const A0 = ANIM[store.get('anim818', 'aucune')];
   if (k !== pageKey && pageKey && on('anim818') && A0 && tab !== 'home') { const el = document.querySelector('#screen [data-page818]'); if (el && el.animate) el.animate(A0[0], { duration: A0[1], easing: 'cubic-bezier(.2,.7,.2,1)' }); }
   pageKey = k;
  });
  safe(profChanged); safe(unitSoon);
  return out;
 };

 // ======================= 143. Unité de consommation =======================
 const RE = /(\d+(?:[,.]\d+)?)(\s| )*L\/100(?:(?:\s| )*km)?/g;
 const kmL = () => on('unite818') && store.get('unite818', 'l100') === 'kml';
 let uRaf = 0;
 function unitSoon() { if (!kmL() || uRaf) return; uRaf = requestAnimationFrame(() => { uRaf = 0; safe(unitNow); }); }
 function unitNow() {
  const root = document.getElementById('screen'); if (!root || !kmL()) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.indexOf('L/100') >= 0 && !(n.parentElement && n.parentElement.closest('input,textarea,[data-nounit818]')) ? 1 : 3 }), L = [];
  while (w.nextNode()) L.push(w.currentNode);
  L.forEach(n => { n.nodeValue = n.nodeValue.replace(RE, (m, v) => { const x = parseFloat(v.replace(',', '.')); return x > 0 ? (Math.round(1000 / x) / 10).toLocaleString('fr-FR') + ' km/L' : m; }); });
 }
 safe(() => { const mo2 = new MutationObserver(unitSoon); const go = () => { const s = document.getElementById('screen'); if (s) mo2.observe(s, { childList: true, subtree: true, characterData: true }); else setTimeout(go, 1000); }; go(); });

 // ======================= Barre du haut : tout tient avec l'onglet Applis =======================
 // Avec les sous-pages de Trajets ou d'Entretien, les onglets se resserrent : l'heure ne bouge pas.
 const hd0 = window.header;
 if (typeof hd0 === 'function') window.header = function (p) {
  const h = hd0.apply(this, arguments);
  if (typeof h !== 'string' || (tab !== 'trips' && tab !== 'service' && tab !== 'eco' && tab !== 'tracks')) return h;
  return h.replace(/(data-act="tab:[a-z0-9]+" style="height:42px;padding:0 )16px/g, '$18px');
 };

 // ======================= Réglages =======================
 function lookRows(p) {
  const an = store.get('anim818', 'aucune'), un = store.get('unite818', 'l100');
  return setRow(p, 'Plein soleil', 'Contraste maximal, textes secondaires blancs, fonds noirs. Aussi en raccourci (Actions › Plein soleil).', togBtn(p, 'dv818:sun', !!store.get('soleil818', false)))
   + setRow(p, 'Animation des pages', 'Quand tu changes d’onglet ou de page. L’accueil et Waze ne bougent jamais.', [['aucune', 'Aucune'], ['douce', 'Fondu doux'], ['glisse', 'Glissé']].map(([k, l]) => chipBtn(p, 'dv818:anim:' + k, l, an === k)).join(''))
   + setRow(p, 'Unité de consommation', 'Partout dans l’appli. 6,5 L/100 km = 15,4 km/L.', chipBtn(p, 'dv818:unit:l100', 'L/100 km', un !== 'kml') + chipBtn(p, 'dv818:unit:kml', 'km/L', un === 'kml'));
 }
 function musRows(p) {
  const o = store.get('musProf818', {}) || {}, names = safe(() => profiles(), []);
  return setRow(p, 'Musique de chaque profil', 'Quand on change de profil (bouton rond en haut à gauche), sa dernière musique est relancée.', togBtn(p, 'dv818:mus', on('musprof818')))
   + names.map((n, i) => setRow(p, n, o[i] ? (o[i].title || '') + (o[i].artist ? ' · ' + o[i].artist : '') + ' (' + o[i].pkg + ')' : 'Pas encore de musique retenue.', '')).join('');
 }
 safe(() => {
  const add = (cat, name, fn, grp) => { const c = SETCATS.find(x => x[0] === cat); if (c && !c[1].some(s => s[0] === name)) c[1].push([name, fn]); const O = window.Settings796 && Settings796.ORDER; if (O) for (const g of O) for (const r of g) if (r.label === grp && !r.pages.some(x => x[1] === name)) r.pages.push([cat, name]); };
  add('Accueil et affichage', 'Plein soleil, animations, unités', lookRows, 'Apparence');
  add('Système', 'Données 4G et rapport du mois', p => dataRows(p) + '<div style="height:18px"></div>' + reportRows(p), 'Système');
  add('Widgets', 'Musique de chaque profil', musRows, 'Musique');
 });

 // ======================= Actions =======================
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'profNext') { const o = act0.apply(this, arguments); setTimeout(() => safe(profChanged), 300); return o; }
  if (typeof a !== 'string' || !/^(dv818|ds818|dt818|rp818):/.test(a)) return act0.apply(this, arguments);
  const [k, op, x] = a.split(':');
  if (k === 'dv818') {
   if (op === 'sun') { sun(); return; }
   if (op === 'anim') store.set('anim818', x);
   if (op === 'unit') { store.set('unite818', x); if (x !== 'kml') { render(); return; } }
   if (op === 'mus') safe(() => Try750.set('musprof818', on('musprof818') ? 'off' : 'on'));
   render(); return;
  }
  if (k === 'ds818') {
   if (op === 'pick') DS.pick = DS.pick === x ? null : x;
   else if (op === 'att' && DS.pick) { const n = decodeURIComponent(x), B = Object.assign({}, bills()), L = (B[DS.pick] || []).slice(), i = L.indexOf(n); if (i >= 0) L.splice(i, 1); else { L.push(n); safe(() => Transfer738.keep(n, true)); } B[DS.pick] = L; store.set('factures818', B); }
   else if (op === 'recv') { safe(() => Transfer738.open('fichier')); return; }
   else if (op === 'view' && DS.pick) { viewBills(DS.pick); return; }
   else if (op === 'vx') { const o = document.getElementById('bv818'); if (o) o.remove(); return; }
   else if (op === 'fsave') { store.set('fiche818', ficheRead()); toast('Fiche enregistrée.'); }
   else if (op === 'ok') { const F = ficheRead(); F[x] = Object.assign({}, F[x], { ok: !(F[x] && F[x].ok) }); store.set('fiche818', F); }
   render(); return;
  }
  if (k === 'dt818') { if (op === 'quota') store.set('forfait818', +x); render(); return; }
  if (k === 'rp818') {
   if (op === 'mail') { const el = document.getElementById('rpm818'); if (el) store.set('journeyEmail733', String(el.value || '').trim()); toast('Adresse enregistrée.'); render(); return; }
   if (op === 'send') { const [y, m] = prevMonth(); sendReport(y, m); render(); return; }
  }
  return act0.apply(this, arguments);
 };
 // La cloche transmet ses boutons par act() : rien d'autre à brancher.
 window.Divers818 = { sun, sunOn, addData, dataStats, monthReport, sendReport, unitNow, FICHE };
})();
