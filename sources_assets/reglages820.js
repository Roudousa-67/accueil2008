/* 8.20 : réglages de confort.
   108 journal des réglages (avec « revenir ») · 123 durée des messages · 136 appui long sur la météo = radar de pluie ·
   141 contenu de la cloche · 159 contour néon des cartes · 175 heure colorée par la température · 327 code des réglages ·
   332 historique de la cloche · 349 durée du QR · 359 taille du texte de toute l'appli · 369 aperçu avant/après d'un thème ·
   371 voile de nuit · 518 remise à zéro par partie · 538 taille des logos de radio · 542 cacher un onglet. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const LIST = [
  ['journal820', 'Journal des réglages', 'Chaque réglage changé, quand, avec un bouton pour revenir à l’ancien.'],
  ['radar820', 'Radar de pluie', 'Appui long sur la météo : le radar de pluie animé des deux dernières heures.'],
  ['clochehist820', 'Historique de la cloche', 'Ce qui a été signalé dans la cloche et ce que tu as fait.'],
  ['apercu820', 'Aperçu avant / après d’un thème', 'En choisissant un thème : l’actuel à gauche, le nouveau à droite, avant d’appliquer.']
 ];
 if (window.Try750) LIST.forEach(([id, l, d]) => Try750.register(id, l, d, '8.20'));
 const on = id => !window.Try750 || Try750.on(id);
 const e = s => esc(s);
 const S = { veil: null, log: false, prevTheme: null, lockOk: 0, pin: '', pinFor: null, tabs: [] };
 const scr = () => document.getElementById('screen') || document.body;

 // ======================= 108. Journal des réglages =======================
 // Seuls les changements faits depuis les réglages sont notés (pas les données qui bougent toutes seules).
 const NOISY = /^(trk|gps|odo|kmNow|car|wx|weather|brf|journal820|brfHist820|lieux820t|alti820|epg820|pdftxt|notesAt|cache|last|seen|cnt|stat|log|err|upd|home_bak_)/i;
 const set0 = store.set;
 store.set = function (k, v) {
  try {
   if (!S.log && on('journal820') && typeof tab !== 'undefined' && tab === 'settings' && typeof k === 'string' && !NOISY.test(k)) {
    const old = store.get(k, undefined), a = JSON.stringify(old), b = JSON.stringify(v);
    if (a !== b && (b || '').length < 4000 && (a || '').length < 4000) {
     S.log = true; const J = store.get('journal820', []) || [], last = J[0];
     if (last && last.k === k && Date.now() - last.at < 8000) { last.nw = v; last.at = Date.now(); } else J.unshift({ k, old, nw: v, at: Date.now(), page: safe(() => SETCATS[setCat][1][setSub][0], '') });
     set0.call(store, 'journal820', J.slice(0, 60)); S.log = false;
    }
   }
  } catch (err) { S.log = false; }
  return set0.apply(this, arguments);
 };
 const short = v => { if (v === undefined || v === null) return '—'; if (typeof v === 'boolean') return v ? 'oui' : 'non'; const s = typeof v === 'string' ? v : JSON.stringify(v); return s.length > 40 ? s.slice(0, 38) + '…' : s; };
 function journalHtml(p) {
  const J = store.get('journal820', []) || [];
  return setRow(p, 'Journal des réglages', 'Les 60 derniers changements faits dans les réglages.', togBtn(p, 'rg820:t:journal820', on('journal820')))
   + (J.length ? J.slice(0, 25).map((x, i) => setRow(p, `${e(x.page || x.k)}`, `${new Date(x.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })} · ${e(x.k)} : ${e(short(x.old))} → ${e(short(x.nw))}`, x.undone ? `<span style="color:${p.mut};font-size:14px">annulé</span>` : chipBtn(p, 'rg820:undo:' + i, '↶ Revenir'))).join('') : `<div style="color:${p.mut};padding:10px 2px">Rien de noté pour l’instant.</div>`);
 }

 // ======================= 123. Durée des messages =======================
 let tT = 0;
 window.toast = function (msg) {
  const t = document.getElementById('toast'); if (!t) return; t.textContent = msg; t.style.display = 'block';
  clearTimeout(tT); safe(() => clearTimeout(toastT)); tT = setTimeout(() => { t.style.display = 'none'; }, (+store.get('toastS820', 3) || 3) * 1000);
 };

 // ======================= 141 / 332. Cloche : contenu et historique =======================
 const BCATS = [['memo', '📝 Pense-bêtes', /^📝/], ['fuel', '⛽ Carburant', /^⛽/], ['meteo', '🌧️ Météo et vigilance', /^(⚠️|🌧️|❄️|⛈️)/], ['entretien', '🔧 Entretien et pneus', /^(🔧|🛞)/], ['hier', '🚗 Trajet d’hier', /^🚗/], ['autre', '🔔 Tout le reste', null]];
 const catOf = r => { for (const [k, , re] of BCATS) if (re && re.test(String(r.ic || ''))) return k; return 'autre'; };
 const offCats = () => store.get('clocheOff820', []) || [];
 if (typeof window.brfRows === 'function') {
  const b0 = window.brfRows;
  window.brfRows = function () {
   let out = b0.apply(this, arguments); if (!Array.isArray(out)) return out;
   const off = offCats(); if (off.length) out = out.filter(r => !off.includes(catOf(r)));
   safe(() => { if (!on('clochehist820')) return; const H = store.get('brfHist820', []) || []; let ch = false;
    out.forEach(r => { if (!H.some(h => h.k === r.k && Date.now() - h.at < 86400000)) { H.unshift({ k: r.k, ic: r.ic, t: r.t, at: Date.now(), did: '' }); ch = true; } });
    if (ch) set0.call(store, 'brfHist820', H.slice(0, 80)); S.lastRows = out; });
   return out;
  };
 }
 function noteDid(a) {
  safe(() => { if (!on('clochehist820') || !S.lastRows) return; const r = S.lastRows.find(x => (x.b || []).some(b => b[0] === a)); if (!r) return;
   const H = store.get('brfHist820', []) || [], h = H.find(x => x.k === r.k); if (h) { h.did = (r.b.find(b => b[0] === a) || [])[1] || 'fait'; h.doneAt = Date.now(); set0.call(store, 'brfHist820', H); } });
 }
 function clocheHtml(p) {
  const off = offCats(), H = store.get('brfHist820', []) || [];
  return setRow(p, 'Ce qui entre dans la cloche', 'Décoche ce que tu ne veux plus voir dans le point au démarrage.', '')
   + `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px">${BCATS.map(([k, l]) => chipBtn(p, 'rg820:bc:' + k, (off.includes(k) ? '☐ ' : '☑ ') + l, !off.includes(k))).join('')}</div>`
   + setRow(p, 'Historique de la cloche', 'Les 80 derniers messages et ce que tu en as fait.', togBtn(p, 'rg820:t:clochehist820', on('clochehist820')) + (H.length ? chipBtn(p, 'rg820:bhclear', 'Vider') : ''))
   + H.slice(0, 30).map(h => `<div style="display:flex;gap:10px;align-items:center;padding:6px 2px;border-bottom:1px solid #ffffff0d"><span style="font-size:22px">${e(h.ic)}</span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(h.t)}</span><span style="font-size:13px;color:${p.mut};white-space:nowrap">${new Date(h.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}${h.did ? ` · <b style="color:#5BC07A">${e(h.did)}</b>` : ''}</span></div>`).join('');
 }

 // ======================= 159 / 175 / 359 / 371. Néon, heure colorée, taille du texte, voile de nuit =======================
 const pal0 = window.palette;
 window.palette = function () {
  const p = pal0.apply(this, arguments);
  if (p && store.get('neon820', false)) { const a = hex7(p.acc), n = safe(() => isNight(), false); p.shadow = `0 0 0 1px ${a}${n ? 'cc' : '88'}, 0 0 ${n ? 16 : 9}px ${a}${n ? '88' : '44'}`; }
  return p;
 };
 const tempCol = t => { const k = Math.max(0, Math.min(1, (t + 5) / 35)), c0 = [90, 160, 255], c1 = [255, 150, 40], m = c0.map((v, i) => Math.round(v + (c1[i] - v) * k)); return `rgb(${m.join(',')})`; };
 function decorate() {
  const s = scr();
  // heure colorée
  if (store.get('heureT820', false) && typeof weather !== 'undefined' && weather && weather.t != null) { const c = tempCol(+weather.t); s.querySelectorAll('[data-k="clock"]').forEach(el => { el.style.color = c; el.title = Math.round(weather.t) + ' °C'; }); }
  // voile de nuit
  const v = +store.get('voile820', 0) || 0, night = safe(() => isNight(), false);
  let o = document.getElementById('veil820');
  if (v > 0 && night) { if (!o) { o = document.createElement('div'); o.id = 'veil820'; o.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9000;background:#000;transition:opacity .6s'; document.body.appendChild(o); } o.style.opacity = String(v / 100); }
  else if (o) o.remove();
 }
 function textScale() {
  const k = (+store.get('texte820', 100) || 100) / 100; if (k === 1) return;
  scr().querySelectorAll('[style*="font-size"]').forEach(el => { if (el.dataset.ts820) return; const m = /font-size:\s*([\d.]+)px/.exec(el.getAttribute('style') || ''); if (!m) return; el.dataset.ts820 = '1'; el.style.fontSize = (Math.round(+m[1] * k * 10) / 10) + 'px'; });
 }
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); safe(textScale); safe(decorate); safe(lockGuard); return o; };
 if (typeof window.paint === 'function') { const pt0 = window.paint; window.paint = function () { const o = pt0.apply(this, arguments); safe(decorate); return o; }; }
 setInterval(() => safe(decorate), 60000);
 function lookHtml(p) {
  const tx = +store.get('texte820', 100) || 100, v = +store.get('voile820', 0) || 0;
  return setRow(p, 'Taille du texte de toute l’appli', 'De 90 à 130 %, accueil compris. Waze ne change pas (c’est une appli à part).', [90, 100, 110, 120, 130].map(x => chipBtn(p, 'rg820:tx:' + x, x + ' %', tx === x)).join(''))
   + `<div style="font-size:${Math.round(15 * tx / 100)}px;color:${p.mut};margin:2px 2px 10px">Aperçu : « Prochain plein dans 420 km »</div>`
   + setRow(p, 'Contour néon des cartes', 'Un liseré lumineux à la couleur du thème, plus fort la nuit.', togBtn(p, 'rg820:s:neon820', store.get('neon820', false)))
   + setRow(p, 'Heure colorée par la température', 'L’heure du haut passe du bleu (froid) à l’orange (chaud).', togBtn(p, 'rg820:s:heureT820', store.get('heureT820', false)))
   + setRow(p, 'Voile de nuit', 'Un voile sombre sur toute l’appli la nuit. Ne change pas la luminosité réelle de l’écran (ni Waze, qui est au-dessus).', [0, 15, 30, 45, 60].map(x => chipBtn(p, 'rg820:veil:' + x, x ? x + ' %' : 'Aucun', v === x)).join(''))
   + setRow(p, 'Aperçu avant / après d’un thème', 'En touchant un thème : l’actuel à gauche, le nouveau à droite.', togBtn(p, 'rg820:t:apercu820', on('apercu820')));
 }

 // ======================= 369. Aperçu avant / après =======================
 function mock(p, label) {
  const c = `background:${p.card};border-radius:${p.r || 14}px;${p.shadow ? 'box-shadow:' + p.shadow + ';' : ''}`;
  return `<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px"><b style="font-size:18px;color:#fff">${label}</b><div style="flex:1;background:${p.bgCss || p.bg};border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px;color:${p.txt}">
   <div style="display:flex;justify-content:space-between;align-items:center;color:${p.ontxt || p.txt}"><span style="width:34px;height:34px;border-radius:50%;background:${p.acc}"></span><span style="background:${p.card2};border-radius:10px;padding:6px 12px;font-size:13px"><span style="background:${p.acc};color:${p.onAcc};border-radius:8px;padding:3px 8px">Accueil</span> Trajets Entretien</span><b style="font-size:20px">14:32</b></div>
   <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:10px;flex:1"><div style="${c}background:${p.map || p.card};min-height:150px"></div><div style="display:flex;flex-direction:column;gap:10px"><div style="${c}padding:10px"><div style="font-size:30px;font-weight:300">14:32</div><div style="font-size:12px;color:${p.mut}">jeudi 10 décembre</div></div><div style="${c}padding:10px;flex:1"><b>♪ Radio</b><div style="font-size:12px;color:${p.mut}">Titre en cours</div><div style="margin-top:8px;height:6px;border-radius:3px;background:${p.card2}"><div style="width:45%;height:100%;border-radius:3px;background:${p.acc}"></div></div></div></div></div></div></div>`;
 }
 function preview(id) {
  const i = profIdx(), m = store.get('profileThemes', {}) || {}, cur = m[i], pa = palette();
  let pb = null; S.log = true; try { const m2 = Object.assign({}, m); m2[i] = id; set0.call(store, 'profileThemes', m2); pb = palette(); } finally { set0.call(store, 'profileThemes', m); S.log = false; }
  const t = safe(() => THEMES.find(x => x.id === id), null), o0 = document.getElementById('prev820'); if (o0) o0.remove();
  const o = document.createElement('div'); o.id = 'prev820'; o.style.cssText = 'position:absolute;inset:0;z-index:80;background:#05080bf5;display:flex;flex-direction:column;gap:14px;padding:22px';
  o.innerHTML = `<div style="display:flex;gap:16px;flex:1;min-height:0">${mock(pa, 'Avant · thème actuel')}<div style="width:3px;background:#fff6;border-radius:2px"></div>${mock(pb, 'Après · ' + e(t ? t.id + ' ' + t.name : id))}</div>
   <div style="display:flex;gap:12px;justify-content:flex-end"><button data-act="rg820:prevx" style="height:56px;padding:0 22px;border-radius:14px;background:#ffffff1a;color:#fff;font-size:17px;font-weight:700">Garder l’actuel</button><button data-act="rg820:prevok:${e(id)}" style="height:56px;padding:0 22px;border-radius:14px;background:${pb.acc};color:${pb.onAcc || '#fff'};font-size:17px;font-weight:700">✓ Appliquer ce thème</button></div>`;
  scr().appendChild(o); void cur;
 }

 // ======================= 136. Radar de pluie (RainViewer) =======================
 const RD = { map: null, frames: [], i: 0, layers: [], timer: 0 };
 function radarClose() { clearInterval(RD.timer); safe(() => RD.map && RD.map.remove()); RD.map = null; RD.layers = []; const o = document.getElementById('radar820'); if (o) o.remove(); }
 async function radarOpen() {
  radarClose(); if (typeof L === 'undefined') { try { await (typeof L !== 'undefined' ? Promise.resolve() : (window.Perf725 ? Perf725.script('lib/leaflet.js') : Promise.reject())); } catch (err) { toast('Carte indisponible.'); return; } }
  const o = document.createElement('div'); o.id = 'radar820'; o.style.cssText = 'position:absolute;inset:0;z-index:80;background:#05080b;display:flex;flex-direction:column';
  o.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 18px;color:#fff"><b style="font-size:22px">🌧️ Radar de pluie</b><span id="rdt820" style="font-size:17px"></span><button data-act="rg820:radarx" style="height:52px;padding:0 20px;border-radius:14px;background:#ffffff1a;color:#fff;font-size:17px;font-weight:700">✕ Fermer</button></div><div id="rdm820" style="flex:1;min-height:0"></div><div style="color:#fff9;font-size:12.5px;padding:6px 18px">Radar RainViewer, deux dernières heures, image toutes les 10 min.</div>`;
  scr().appendChild(o);
  const c = typeof loc !== 'undefined' && loc ? [loc.lat, loc.lon] : [48.58, 7.75];
  RD.map = L.map('rdm820', { zoomControl: false, attributionControl: false }).setView(c, 8);
  safe(() => Maps738.tiles(RD.map, { traffic: false }), null) || L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 12 }).addTo(RD.map);
  L.circleMarker(c, { radius: 7, color: '#fff', weight: 2, fillColor: '#1F6FD1', fillOpacity: 1 }).addTo(RD.map);
  try {
   const j = await getJSON('https://api.rainviewer.com/public/weather-maps.json', 12000); if (!RD.map) return;
   RD.frames = ((j.radar && j.radar.past) || []).concat((j.radar && j.radar.nowcast) || []).slice(-13);
   RD.layers = RD.frames.map(f => L.tileLayer(j.host + f.path + '/256/{z}/{x}/{y}/2/1_1.png', { opacity: 0, maxNativeZoom: 7, maxZoom: 12, zIndex: 5 }).addTo(RD.map));
   RD.i = 0; const step = () => { if (!RD.layers.length) return; RD.layers.forEach((l, k) => l.setOpacity(k === RD.i ? .7 : 0)); const el = document.getElementById('rdt820'); if (el) el.textContent = new Date(RD.frames[RD.i].time * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); RD.i = (RD.i + 1) % RD.layers.length; };
   step(); RD.timer = setInterval(step, 700);
  } catch (err) { const el = document.getElementById('rdt820'); if (el) el.textContent = 'Radar indisponible (4G ?)'; }
 }

 // ======================= 327. Code des réglages =======================
 const pinSet = () => String(store.get('lockSet820', '') || '');
 function pad(p, title) {
  const o0 = document.getElementById('pin820'); if (o0) o0.remove();
  const o = document.createElement('div'); o.id = 'pin820'; o.style.cssText = 'position:absolute;inset:0;z-index:85;background:#05080bf5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:#fff';
  o.innerHTML = `<b style="font-size:24px">🔒 ${title}</b><div id="pind820" style="font-size:40px;letter-spacing:14px;height:50px">${'●'.repeat(S.pin.length)}${'○'.repeat(Math.max(0, 4 - S.pin.length))}</div><div style="display:grid;grid-template-columns:repeat(3,86px);gap:10px">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, 'ok'].map(k => `<button data-act="rg820:pin:${k}" style="height:70px;border-radius:16px;background:${k === 'ok' ? '#2f9e44' : '#ffffff1a'};color:#fff;font-size:26px;font-weight:700">${k === 'x' ? '⌫' : k === 'ok' ? '✓' : k}</button>`).join('')}</div><button data-act="rg820:pinx" style="height:52px;padding:0 24px;border-radius:14px;background:#ffffff14;color:#fff;font-size:17px">Annuler</button>`;
  scr().appendChild(o);
 }
 const locked = () => pinSet().length === 4 && Date.now() - S.lockOk > 10 * 60000;
 function lockGuard() { if (typeof tab !== 'undefined' && tab === 'settings' && locked() && !document.getElementById('pin820')) { tab = 'home'; S.pin = ''; S.pinFor = 'gear'; pad(null, 'Code des réglages'); setTimeout(() => safe(() => render()), 0); } }
 function lockHtml(p) {
  const has = pinSet().length === 4;
  return setRow(p, 'Code pour ouvrir les réglages', has ? 'Un code à 4 chiffres est demandé (puis 10 min sans le redemander).' : 'Aucun code : les réglages s’ouvrent directement.', has ? chipBtn(p, 'rg820:lockoff', 'Retirer le code') + chipBtn(p, 'rg820:lockset', 'Changer') : chipBtn(p, 'rg820:lockset', 'Choisir un code', true))
   + `<div style="font-size:13px;color:${p.mut};padding:6px 2px">Code oublié : désinstaller l’appli n’est pas nécessaire, la sauvegarde (Système › Sauvegarde) garde tout sauf ce code.</div>`;
 }

 // ======================= 349 / 538. QR et logos =======================
 function qrHtml(p) {
  const q = +store.get('qrMin820', 15) || 15, lg = store.get('radLogo820', 'm');
  return setRow(p, 'Durée du QR de transfert', 'Le QR pour envoyer un fichier depuis le téléphone reste valable…', [15, 30, 60].map(x => chipBtn(p, 'rg820:qr:' + x, x + ' min', q === x)).join(''))
   + setRow(p, 'Durée des messages', 'Les petits messages en bas de l’écran restent affichés…', [2, 3, 4, 8].map(x => chipBtn(p, 'rg820:toast:' + x, x + ' s', (+store.get('toastS820', 3) || 3) === x)).join(''))
   + setRow(p, 'Taille des logos de radio', 'Dans l’annuaire et les favoris des radios.', [['s', 'Petit'], ['m', 'Moyen'], ['l', 'Grand']].map(([k, l]) => chipBtn(p, 'rg820:logo:' + k, l, lg === k)).join(''))
   + setRow(p, 'Radar de pluie', 'Appui long sur la météo de l’accueil.', togBtn(p, 'rg820:t:radar820', on('radar820')));
 }

 // ======================= 542. Cacher un onglet =======================
 const hidden = () => store.get('tabsOff820', []) || [];
 const hd0 = window.header;
 if (typeof hd0 === 'function') window.header = function () {
  let h = hd0.apply(this, arguments); if (typeof h !== 'string') return h;
  const found = []; h.replace(/<button data-act="tab:([a-zA-Z0-9_]+)"[^>]*>([\s\S]*?)<\/button>/g, (m, id, l) => { found.push([id, l.replace(/<[^>]+>/g, '').trim() || id]); return m; });
  if (found.length) S.tabs = found;
  const off = hidden().filter(id => id !== 'home' && id !== tab);
  if (off.length) h = h.replace(/<button data-act="tab:([a-zA-Z0-9_]+)"[^>]*>[\s\S]*?<\/button>/g, (m, id) => off.includes(id) ? '' : m);
  return h;
 };
 function tabsHtml(p) {
  const off = hidden(), T = S.tabs.length ? S.tabs : safe(() => TABS.map(([i, l]) => [i, l]), []);
  return setRow(p, 'Onglets du haut', 'Touche un onglet pour le cacher ou le remettre. L’Accueil reste toujours.', '')
   + `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0">${T.map(([id, l]) => id === 'home' ? chipBtn(p, 'rg820:noop', '🔒 ' + e(l), true) : chipBtn(p, 'rg820:tab:' + id, (off.includes(id) ? '🚫 ' : '👁 ') + e(l), !off.includes(id))).join('')}</div>`;
 }

 // ======================= 518. Remise à zéro par partie =======================
 const PARTS = {
  themes: ['Thèmes et couleurs', k => /^a08_(custom_|profileThemes$|autoNight_|wall|ap760|dock760)/.test(k)],
  accueil: ['Disposition de l’accueil', k => /^a08_(home_v2_|home_bak_|grid_|layout_)/.test(k)],
  trajets: ['Tous les trajets enregistrés', k => /^a08_(trkIndex|trkArch)$/.test(k) || /^a08t_/.test(k)]
 };
 function resetPart(part) {
  const P = PARTS[part]; if (!P) return; safe(() => store.flush());
  const keys = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && P[1](k)) keys.push(k); }
  if (!keys.length) { toast('Rien à remettre à zéro.'); return; }
  const bak = {}; keys.forEach(k => { bak[k] = localStorage.getItem(k); }); const txt = JSON.stringify({ part, at: Date.now(), data: bak });
  let saved = false; const r = safe(() => window.Transfer738 && Transfer738.saveText ? Transfer738.saveText('sauvegarde_' + part + '_' + new Date().toISOString().slice(0, 10) + '.json', 'application/json', txt) : null, null);
  if (r && r.ok) saved = true;
  if (txt.length < 1500000) { try { localStorage.setItem('a08r_reset820', txt); saved = true; } catch (err) { /* trop gros */ } }
  if (!saved) { toast('Sauvegarde impossible : rien n’a été effacé.'); return; }
  keys.forEach(k => localStorage.removeItem(k)); safe(() => store.invalidate());
  toast(P[0] + ' : remis à zéro. Une sauvegarde est gardée (bouton « Annuler »).'); safe(() => render());
 }
 function undoReset() {
  const o = safe(() => JSON.parse(localStorage.getItem('a08r_reset820') || 'null'), null); if (!o) { toast('Pas de sauvegarde à remettre.'); return; }
  try { Object.entries(o.data).forEach(([k, v]) => localStorage.setItem(k, v)); } catch (err) { toast('Mémoire pleine : sauvegarde remise en partie.'); }
  localStorage.removeItem('a08r_reset820'); safe(() => store.invalidate()); toast('Remis comme avant.'); safe(() => render());
 }
 function resetHtml(p) {
  const b = safe(() => JSON.parse(localStorage.getItem('a08r_reset820') || 'null'), null);
  return setRow(p, 'Remise à zéro par partie', 'Une seule partie à la fois. Une sauvegarde est faite avant (fichier dans le dossier de l’appli, et copie en mémoire si elle est assez petite).', '')
   + Object.entries(PARTS).map(([k, [l]]) => setRow(p, l, S.confirm === k ? '⚠️ Touche encore pour confirmer.' : '', chipBtn(p, 'rg820:reset:' + k, S.confirm === k ? 'Oui, remettre à zéro' : 'Remettre à zéro', S.confirm === k, S.confirm === k ? 'background:#e0312b;color:#fff' : ''))).join('')
   + (b ? setRow(p, 'Annuler la dernière remise à zéro', `${PARTS[b.part] ? PARTS[b.part][0] : b.part} · ${new Date(b.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}`, chipBtn(p, 'rg820:resetundo', '↶ Annuler', true)) : '');
 }

 // ======================= Pages de réglages =======================
 safe(() => {
  const add = (cat, name, fn, grp) => { const c = SETCATS.find(x => x[0] === cat); if (c && !c[1].some(s => s[0] === name)) c[1].push([name, fn]); const O = window.Settings796 && Settings796.ORDER; if (O) for (const g of O) for (const r of g) if (r.label === grp && !r.pages.some(x => x[1] === name)) r.pages.push([cat, name]); };
  add('Accueil et affichage', 'Texte, néon, voile de nuit', lookHtml, 'Apparence');
  add('Accueil et affichage', 'Onglets du haut', tabsHtml, 'Écran d’accueil');
  add('Système', 'Messages, QR, logos, radar', qrHtml, 'Système');
  add('Système', 'Cloche : contenu et historique', clocheHtml, 'Système');
  add('Système', 'Journal des réglages', journalHtml, 'Système');
  add('Système', 'Code des réglages', lockHtml, 'Système');
  add('Système', 'Remise à zéro par partie', resetHtml, 'Système');
 });

 // ======================= Actions =======================
 const act0 = window.act;
 window.act = function (a, long) {
  if (typeof a !== 'string') return act0.apply(this, arguments);
  if (a === 'wxDetail' && long && on('radar820')) { radarOpen(); return; }
  if ((a === 'gear' || a === 'tab:settings') && locked()) { S.pin = ''; S.pinFor = a; pad(null, 'Code des réglages'); return; }
  if (/^theme:/.test(a) && on('apercu820') && !S.prevOk) { preview(a.slice(6)); return; }
  if (!a.startsWith('rg820:')) { noteDid(a); return act0.apply(this, arguments); }
  const [, op, x] = a.split(':'), rest = a.split(':').slice(2).join(':');
  const rr = () => safe(() => render());
  switch (op) {
   case 't': if (window.Try750) Try750.set(x, !on(x)); rr(); return;
   case 's': store.set(x, !store.get(x, false)); rr(); return;
   case 'tx': store.set('texte820', +x); rr(); return;
   case 'veil': store.set('voile820', +x); decorate(); rr(); return;
   case 'qr': store.set('qrMin820', +x); rr(); return;
   case 'toast': store.set('toastS820', +x); rr(); toast('Les messages restent ' + x + ' s.'); return;
   case 'logo': store.set('radLogo820', x); rr(); return;
   case 'bc': { const o = offCats(); store.set('clocheOff820', o.includes(x) ? o.filter(k => k !== x) : o.concat(x)); rr(); return; }
   case 'bhclear': set0.call(store, 'brfHist820', []); rr(); return;
   case 'undo': { const J = store.get('journal820', []) || [], j = J[+x]; if (!j) return; S.log = true; set0.call(store, j.k, j.old === undefined ? null : j.old); j.undone = true; set0.call(store, 'journal820', J); S.log = false; toast('Réglage remis comme avant. Certains changements demandent de relancer l’appli.'); rr(); return; }
   case 'tab': { if (x === 'home') return; const o = hidden(); store.set('tabsOff820', o.includes(x) ? o.filter(k => k !== x) : o.concat(x)); rr(); return; }
   case 'reset': if (S.confirm === x) { S.confirm = null; resetPart(x); } else { S.confirm = x; setTimeout(() => { if (S.confirm === x) { S.confirm = null; rr(); } }, 6000); rr(); } return;
   case 'resetundo': undoReset(); return;
   case 'radarx': radarClose(); return;
   case 'prevx': { const o = document.getElementById('prev820'); if (o) o.remove(); return; }
   case 'prevok': { const o = document.getElementById('prev820'); if (o) o.remove(); S.prevOk = true; try { act0.call(this, 'theme:' + rest); } finally { S.prevOk = false; } return; }
   case 'lockset': S.pin = ''; S.pinFor = 'set'; pad(null, 'Nouveau code (4 chiffres)'); return;
   case 'lockoff': store.set('lockSet820', ''); rr(); toast('Code retiré.'); return;
   case 'pinx': { const o = document.getElementById('pin820'); if (o) o.remove(); return; }
   case 'pin': {
    if (x === 'x') S.pin = S.pin.slice(0, -1); else if (x !== 'ok' && S.pin.length < 4) S.pin += x;
    const d = document.getElementById('pind820'); if (d) d.textContent = '●'.repeat(S.pin.length) + '○'.repeat(Math.max(0, 4 - S.pin.length));
    if (x === 'ok' || S.pin.length === 4) {
     if (S.pin.length < 4) return; const o = document.getElementById('pin820');
     if (S.pinFor === 'set') { store.set('lockSet820', S.pin); S.lockOk = Date.now(); if (o) o.remove(); toast('Code enregistré.'); rr(); return; }
     if (S.pin === pinSet()) { S.lockOk = Date.now(); if (o) o.remove(); act0.call(this, S.pinFor === 'tab:settings' ? 'tab:settings' : 'gear'); return; }
     S.pin = ''; if (d) d.textContent = '○○○○'; toast('Mauvais code.');
    }
    return;
   }
   case 'noop': return;
  }
  return act0.apply(this, arguments);
 };
 window.Reglages820 = { S, tempCol, catOf, BCATS, resetPart, undoReset, PARTS, preview, radarOpen, locked, textScale, decorate };
})();
