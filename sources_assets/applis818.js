/* 8.18 : onglet « Applis » : les petites applications dans l'application.
   Papiers de la voiture (35), radios Internet (37), livres audio (38), préparer un grand départ (39),
   Wi-Fi des passagers en QR (49), toilettes (98), distributeurs (100) et points de vue (101) autour de moi.
   Tout passe par la 4G de l'autoradio ; rien n'est envoyé ailleurs que vers les services cités. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const LIST = [
  ['applis818', 'Onglet « Applis »', 'Un onglet à côté de Jeux : papiers, radios, livres audio, grand départ, Wi-Fi des passagers, autour de moi.'],
  ['papiers818', 'Papiers de la voiture', 'Carte grise, assurance, contrôle technique… avec photo, date d’échéance et rappel dans la cloche.'],
  ['radio818', 'Radios Internet', 'Radio France et des milliers de radios en direct par la 4G.'],
  ['livres818', 'Livres audio', 'Livres libres de droits (LibriVox) lus en ligne, reprise là où tu t’es arrêté.'],
  ['depart818', 'Préparer un grand départ', 'Distance, durée, pauses toutes les 2 h, stations près des pauses, péages estimés.'],
  ['wifi818', 'Wi-Fi des passagers', 'Un QR à scanner pour se connecter au point d’accès sans taper le mot de passe.'],
  ['autour818', 'Autour de moi', 'Toilettes, distributeurs de billets et points de vue les plus proches.']
 ];
 if (window.Try750) LIST.forEach(([id, l, d]) => Try750.register(id, l, d, '8.18'));
 const on = id => !window.Try750 || Try750.on(id);
 const e = s => (typeof escH === 'function' ? escH : esc)(s);
 const SELF = 'fr.gtline.accueil2008';
 const n1 = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR');
 const dur = m => { m = Math.round(m); const h = Math.floor(m / 60); return h ? h + ' h ' + String(m % 60).padStart(2, '0') : m + ' min'; };
 const card = (p, x) => `background:${p.card};border-radius:16px;padding:14px 16px;${x || ''}`;
 const inp = p => `height:48px;padding:0 14px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:17px;min-width:0`;
 const bigBtn = (p, a, t, main, x) => `<button data-act="${a}" style="min-height:52px;padding:0 18px;border-radius:14px;font-size:17px;font-weight:700;${main ? `background:${p.acc};color:${p.onAcc}` : `background:${p.card2};color:${p.txt}`};${x || ''}">${t}</button>`;
 const val = id => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
 const here = () => (typeof loc !== 'undefined' && loc && loc.lat) ? loc : null;
 const S = { sub: 'home' };
 if (on('applis818') && typeof TABS !== 'undefined' && !TABS.some(t => t[0] === 'outils')) {
  const i = TABS.findIndex(t => t[0] === 'games'); TABS.splice(i < 0 ? TABS.length : i + 1, 0, ['outils', 'Applis']);
 }

 // ======================= 35. Papiers de la voiture =======================
 const DOCS = [['cg', 'Carte grise', '🪪'], ['assu', 'Assurance', '🛡️'], ['ct', 'Contrôle technique', '🔧'], ['permis', 'Permis de conduire', '🚘'], ['carb', 'Carte carburant', '⛽'], ['autre', 'Autre papier', '📄']];
 const papers = () => store.get('papiers818', []) || [];
 const P = { edit: null, unlocked: false, pick: null };
 const days = d => d ? Math.ceil((new Date(d + 'T12:00:00') - Date.now()) / 864e5) : null;
 const pinOk = () => !store.get('papiersPin818', '') || P.unlocked;
 const thumbs = new Map();
 function photoUrl(name) {
  if (!name) return '';
  if (!thumbs.has(name)) thumbs.set(name, safe(() => Transfer738.dataUrl(name), '') || '');
  if (thumbs.size > 30) thumbs.delete(thumbs.keys().next().value);
  return thumbs.get(name);
 }
 const images = () => safe(() => Transfer738.list(), []).filter(f => /\.(jpe?g|png|webp)$/i.test(f.name)).sort((a, b) => b.time - a.time).slice(0, 12);
 function papersPage(p) {
  if (!pinOk()) return `<div style="${card(p, 'max-width:460px;margin:30px auto;text-align:center')}"><div style="font-size:46px">🔒</div><div style="font-size:22px;font-weight:800;margin:6px 0 12px">Papiers protégés</div>
   <input id="pin818" type="password" inputmode="numeric" maxlength="8" placeholder="Code" style="${inp(p)};width:200px;text-align:center;font-size:24px;letter-spacing:.3em"><div style="margin-top:12px">${bigBtn(p, 'ap818:pin', 'Ouvrir', true)}</div></div>`;
  const L = papers();
  if (P.edit) return paperForm(p);
  const row = x => { const d = days(x.date), T = DOCS.find(t => t[0] === x.type) || DOCS[5], col = d == null ? p.mut : d < 0 ? '#E0312B' : d <= 30 ? '#F0A030' : '#5BC07A';
   const ph = photoUrl(x.photo);
   return `<button data-act="ap818:open:${e(x.id)}" style="display:flex;gap:14px;align-items:center;width:100%;min-height:86px;padding:10px 14px;border-radius:16px;background:${p.card};color:${p.txt};text-align:left;margin-bottom:10px">
    ${ph ? `<img src="${ph}" alt="" style="width:96px;height:64px;object-fit:cover;border-radius:10px;flex:none">` : `<span style="width:96px;height:64px;border-radius:10px;background:${p.card2};display:grid;place-items:center;font-size:30px;flex:none">${T[2]}</span>`}
    <span style="flex:1;min-width:0"><b style="font-size:19px;display:block">${e(x.label || T[1])}</b><span style="font-size:15px;color:${p.mut}">${x.num ? 'N° ' + e(x.num) + ' · ' : ''}${x.date ? 'Échéance ' + new Date(x.date + 'T12:00:00').toLocaleDateString('fr-FR') : 'Sans échéance'}</span></span>
    ${d != null ? `<span style="flex:none;font-size:16px;font-weight:800;color:${col}">${d < 0 ? 'Expiré' : d === 0 ? 'Aujourd’hui' : 'J−' + d}</span>` : ''}</button>`; };
  return `<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px;flex-wrap:wrap"><div style="font-size:15px;color:${p.mut};flex:1;min-width:240px">Les dates arrivent dans la cloche 30 jours avant. Les photos viennent du téléphone (QR).</div>${bigBtn(p, 'ap818:new', '＋ Ajouter un papier', true)}${bigBtn(p, 'ap818:pinset', store.get('papiersPin818', '') ? '🔒 Changer le code' : '🔒 Mettre un code')}</div>
   ${L.length ? L.slice().sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999')).map(row).join('') : `<div style="${card(p, 'text-align:center;padding:30px;font-size:18px;color:' + p.mut)}">Aucun papier enregistré.<br><span style="font-size:15px">Commence par l’assurance et le contrôle technique : ce sont ceux qui ont une date.</span></div>`}
   ${P.pin ? `<div style="${card(p, 'margin-top:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap')}"><span style="font-size:16px;flex:1">Nouveau code (vide = aucun code)</span><input id="pinnew818" type="password" inputmode="numeric" maxlength="8" style="${inp(p)};width:160px">${bigBtn(p, 'ap818:pinsave', 'Enregistrer', true)}</div>` : ''}`;
 }
 function paperForm(p) {
  const x = P.edit, imgs = images();
  return `<div style="${card(p)}"><div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><div style="font-size:22px;font-weight:800;flex:1">${x.id ? 'Modifier' : 'Nouveau papier'}</div>${x.id ? bigBtn(p, 'ap818:del', '🗑 Supprimer') : ''}${bigBtn(p, 'ap818:cancel', 'Annuler')}</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${DOCS.map(([k, l, i]) => chipBtn(p, 'ap818:type:' + k, i + ' ' + l, x.type === k)).join('')}</div>
   <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">
    <label style="font-size:13px;color:${p.mut}">Nom affiché<input id="pl818" value="${e(x.label || '')}" placeholder="${e((DOCS.find(t => t[0] === x.type) || DOCS[5])[1])}" style="${inp(p)};width:100%;margin-top:4px"></label>
    <label style="font-size:13px;color:${p.mut}">Numéro (contrat, immatriculation…)<input id="pn818" value="${e(x.num || '')}" style="${inp(p)};width:100%;margin-top:4px"></label>
    <label style="font-size:13px;color:${p.mut}">Date d’échéance<input id="pd818" type="date" value="${e(x.date || '')}" style="${inp(p)};width:100%;margin-top:4px"></label></div>
   <label style="display:block;font-size:13px;color:${p.mut};margin-top:10px">Note (téléphone de l’assistance, agence…)<input id="pt818" value="${e(x.note || '')}" style="${inp(p)};width:100%;margin-top:4px"></label>
   <div style="font-size:16px;font-weight:700;margin:14px 0 8px">Photo</div>
   <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">${imgs.map(f => `<button data-act="ap818:ph:${encodeURIComponent(f.name)}" style="padding:0;border-radius:10px;overflow:hidden;outline:${x.photo === f.name ? '4px solid ' + p.acc : 'none'}"><img src="${photoUrl(f.name)}" alt="" style="display:block;width:110px;height:74px;object-fit:cover"></button>`).join('')}
    ${bigBtn(p, 'ap818:recv', '📱 Envoyer une photo du téléphone')}</div>
   <div style="margin-top:16px">${bigBtn(p, 'ap818:save', 'Enregistrer', true)}</div></div>`;
 }
 function paperView(p, x) {
  const ph = photoUrl(x.photo), T = DOCS.find(t => t[0] === x.type) || DOCS[5];
  return `<div style="position:absolute;inset:0;background:#000d;z-index:60;display:flex;align-items:center;justify-content:center;padding:20px" data-act="ap818:close">
   <div style="${card(p, 'max-width:1000px;width:100%;max-height:100%;overflow:auto')}" onclick="event.stopPropagation()"><div style="display:flex;align-items:center;gap:10px"><div style="font-size:24px;font-weight:800;flex:1">${T[2]} ${e(x.label || T[1])}</div>${bigBtn(p, 'ap818:edit:' + e(x.id), 'Modifier')}${bigBtn(p, 'ap818:close', '✕ Fermer')}</div>
   <div style="font-size:17px;color:${p.mut};margin:6px 0 10px">${x.num ? 'N° ' + e(x.num) : ''}${x.date ? ' · échéance ' + new Date(x.date + 'T12:00:00').toLocaleDateString('fr-FR') : ''}${x.note ? '<br>' + e(x.note) : ''}</div>
   ${ph ? `<img src="${ph}" alt="" style="display:block;max-width:100%;max-height:470px;margin:auto;border-radius:12px">` : `<div style="text-align:center;padding:30px;color:${p.mut}">Pas de photo.</div>`}</div></div>`;
 }
 // Rappels dans la cloche (et « Le point au démarrage »).
 if (typeof window.brfRows === 'function') {
  const b0 = window.brfRows;
  window.brfRows = function () {
   const out = b0.apply(this, arguments);
   if (on('papiers818')) safe(() => papers().forEach(x => { const d = days(x.date); if (d == null || d > 30) return; const T = DOCS.find(t => t[0] === x.type) || DOCS[5];
    out.push({ k: 'pap' + x.id + x.date, tone: d < 0 ? 'bad' : d <= 7 ? 'warn' : 'n', ic: T[2], t: (x.label || T[1]) + (d < 0 ? ' : expiré' : d === 0 ? ' : expire aujourd’hui' : ' : expire dans ' + d + ' j'), s: 'Applis › Papiers', b: [['tab:outils', 'Voir']] }); }));
   return out;
  };
 }

 // ======================= 37 / 38. Lecteur audio commun =======================
 const RF = [['FIP', 'fip'], ['France Inter', 'franceinter'], ['franceinfo', 'franceinfo'], ['France Culture', 'franceculture'], ['France Musique', 'francemusique'], ['Mouv’', 'mouv'], ['FIP Rock', 'fiprock'], ['FIP Jazz', 'fipjazz'], ['FIP Groove', 'fipgroove'], ['FIP Électro', 'fipelectro']]
  .map(([n, k]) => ({ name: n, url: 'https://icecast.radiofrance.fr/' + k + '-midfi.mp3', tags: 'Radio France', kbps: 128 }));
 const AU = { el: null, kind: '', item: null, err: '', since: 0 };
 function audio() {
  if (AU.el) return AU.el;
  const a = document.createElement('audio'); a.preload = 'none'; a.setAttribute('data-audio818', '');
  a.addEventListener('error', () => { AU.err = 'Lecture impossible (flux coupé ou pas de 4G).'; redraw(); });
  a.addEventListener('playing', () => { AU.err = ''; AU.since = Date.now(); redraw(); });
  a.addEventListener('pause', () => { countAudio(); redraw(); });
  a.addEventListener('ended', () => { if (AU.kind === 'book') bookNext(); });
  a.addEventListener('timeupdate', () => { if (AU.kind === 'book' && AU.item && (a.currentTime | 0) % 10 === 0) savePos(); });
  document.body.appendChild(a); AU.el = a; return a;
 }
 function countAudio() {   // pour le compteur 4G (estimation au débit du flux)
  if (!AU.since) return; const s = (Date.now() - AU.since) / 1000; AU.since = 0;
  safe(() => window.Divers818 && Divers818.addData(s * ((AU.item && AU.item.kbps) || 64) * 125, AU.kind === 'radio' ? 'Radio' : 'Livres audio'));
 }
 function stopAll() { if (AU.el) { countAudio(); AU.el.pause(); AU.el.removeAttribute('src'); AU.el.load(); } AU.kind = ''; AU.item = null; }
 function play(kind, item, url, at) {
  // la musique d'une autre appli est mise en pause pour ne pas jouer deux sons à la fois
  safe(() => { if (typeof media !== 'undefined' && media && media.playing && media.pkg !== SELF && A) A.media('pause'); });
  const a = audio(); countAudio(); AU.kind = kind; AU.item = item; AU.err = '';
  a.src = url; if (at) a.addEventListener('loadedmetadata', function f() { a.removeEventListener('loadedmetadata', f); safe(() => { a.currentTime = at; }); });
  a.play().catch(err => { AU.err = 'Lecture refusée : ' + (err && err.message || err); redraw(); });
  if (kind === 'radio') { const h = store.get('radioLast818', []).filter(r => r.url !== item.url); h.unshift(item); store.set('radioLast818', h.slice(0, 8)); }
  redraw();
 }
 const playing = () => AU.el && !AU.el.paused && AU.el.src;
 function playerBar(p) {
  if (!AU.item) return '';
  const a = AU.el, t = a && isFinite(a.duration) ? `${clock(a.currentTime)} / ${clock(a.duration)}` : (playing() ? 'En direct' : 'En pause');
  return `<div style="display:flex;align-items:center;gap:12px;background:${p.acc}22;border:1px solid ${p.acc}66;border-radius:16px;padding:8px 12px;margin-bottom:12px">
   ${AU.kind === 'radio' ? logo(AU.item, 44) : '<span style="font-size:28px">📖</span>'}<span style="flex:1;min-width:0"><b style="font-size:18px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(AU.item.name)}</b><span style="font-size:14px;color:${AU.err ? '#F08070' : p.mut}">${e(AU.err || (AU.item.sub ? AU.item.sub + ' · ' : '') + t)}</span></span>
   ${AU.kind === 'book' ? bigBtn(p, 'au818:back', '−30 s') : ''}${bigBtn(p, 'au818:toggle', playing() ? '⏸ Pause' : '▶ Lecture', true)}${bigBtn(p, 'au818:stop', '■ Arrêter')}</div>`;
 }
 const clock = s => { s = Math.max(0, s | 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };

 // ---------- 37 (+ 8.19). Radios : annuaire facile, logos, ajout à la main ----------
 const RB = ['de1.api.radio-browser.info', 'nl1.api.radio-browser.info', 'at1.api.radio-browser.info'];
 const COUNTRIES = [['', '🌍', 'Monde'], ['FR', '🇫🇷', 'France'], ['MA', '🇲🇦', 'Maroc'], ['DZ', '🇩🇿', 'Algérie'], ['TN', '🇹🇳', 'Tunisie'], ['BE', '🇧🇪', 'Belgique'], ['CH', '🇨🇭', 'Suisse'], ['DE', '🇩🇪', 'Allemagne'], ['ES', '🇪🇸', 'Espagne'], ['IT', '🇮🇹', 'Italie'], ['PT', '🇵🇹', 'Portugal'], ['GB', '🇬🇧', 'Royaume-Uni'], ['US', '🇺🇸', 'États-Unis'], ['TR', '🇹🇷', 'Turquie'], ['SN', '🇸🇳', 'Sénégal'], ['CI', '🇨🇮', 'Côte d’Ivoire'], ['CA', '🇨🇦', 'Canada'], ['NL', '🇳🇱', 'Pays-Bas']];
 const GENRES = [['', 'Tous', 0], ['pop', 'Pop', 0], ['hip-hop', 'Rap', 0], ['rnb', 'RnB', 1], ['rock', 'Rock', 0], ['dance', 'Dance', 0], ['electronic', 'Électro', 0], ['jazz', 'Jazz', 0], ['classical', 'Classique', 0], ['news', 'Infos', 0], ['talk', 'Débats', 0], ['oldies', 'Oldies', 0], ['80s', 'Années 80', 1], ['reggae', 'Reggae', 0], ['arabic', 'Arabe', 0], ['rai', 'Raï', 1], ['chaabi', 'Chaâbi', 1], ['african', 'Afrique', 0], ['latin', 'Latino', 0], ['sport', 'Sport', 0], ['kids', 'Enfants', 0]];
 const OKCODEC = /^(MP3|AAC|AAC\+|OGG|OPUS)$/i;
 const R = { q: '', cc: 'FR', g: '', res: null, busy: false, off: 0, more: false, view: '', hidden: 0, add: { n: '', u: '', l: '' }, msg: '' };
 const favs = () => store.get('radioFav818', []);
 function rbGet(path) {   // 3 serveurs de l'annuaire, le premier qui répond
  let i = 0; const next = () => getJSON('https://' + RB[i] + path).catch(err => { if (++i < RB.length) return next(); throw err; });
  return next();
 }
 function station(s) {
  const fav = String(s.favicon || '');
  return { name: String(s.name || '').trim().replace(/\s+/g, ' ').slice(0, 60), url: s.url_resolved || s.url, logo: /^https:\/\//.test(fav) ? fav : '',
   tags: [s.countrycode ? (COUNTRIES.find(c => c[0] === s.countrycode) || [0, '', s.countrycode])[1] || s.countrycode : '', (s.tags || '').split(',').filter(Boolean).slice(0, 2).join(', ')].filter(Boolean).join(' '), kbps: +s.bitrate || 128, codec: s.codec || '' };
 }
 async function radioSearch(reset) {
  if (reset) { R.off = 0; R.res = null; }
  R.busy = true; R.view = 'annu'; redraw();
  const g = GENRES.find(x => x[0] === R.g) || GENRES[0];
  const qs = ['limit=60', 'offset=' + R.off, 'hidebroken=true', 'order=clickcount', 'reverse=true'];
  if (R.cc) qs.push('countrycode=' + R.cc);
  if (g[0]) qs.push('tag=' + encodeURIComponent(g[0]), 'tagExact=' + (g[2] ? 'true' : 'false'));
  if (R.q) qs.push('name=' + encodeURIComponent(R.q));
  try {
   const j = await rbGet('/json/stations/search?' + qs.join('&')), raw = Array.isArray(j) ? j : [];
   const ok = raw.filter(s => /^https:\/\//.test(s.url_resolved || '') && OKCODEC.test(s.codec || '') && !s.hls);
   const seen = new Set((R.res || []).map(r => r.url)), add = ok.map(station).filter(r => r.name && !seen.has(r.url) && seen.add(r.url));
   R.res = (R.res || []).concat(add); R.hidden = (reset ? 0 : R.hidden) + raw.length - ok.length; R.more = raw.length === 60; R.off += 60;
  } catch (err) { if (!R.res) R.res = []; toast('Annuaire des radios injoignable (4G ?)'); }
  R.busy = false; redraw();
 }
 function hue(t) { let h = 0; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
 function logo(r, n) {
  n = Math.round(n * ({ s: 0.75, m: 1, l: 1.4 }[store.get('radLogo820', 'm')] || 1));   // 8.20 (538) : taille des logos
  const ini = String(r.name || '?').replace(/^(radio|la|le)\s+/i, '').split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
  const box = `width:${n}px;height:${n}px;flex:none;border-radius:${Math.round(n / 5)}px;`;
  const fb = `<span style="${box}display:${r.logo ? 'none' : 'flex'};align-items:center;justify-content:center;background:hsl(${hue(r.name)},55%,38%);color:#fff;font-weight:800;font-size:${Math.round(n * .36)}px">${e(ini)}</span>`;
  return r.logo ? `<img src="${e(r.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" style="${box}object-fit:contain;background:#fff" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">${fb}` : fb;
 }
 function radioPage(p) {
  const F = favs(), isFav = u => F.some(f => f.url === u), last = store.get('radioLast818', []);
  if (!R.view) R.view = F.length ? 'mine' : 'annu';
  if (R.view === 'annu' && !R.res && !R.busy) setTimeout(() => radioSearch(true), 0);
  const tile = (r, i, list, extra) => `<div style="${card(p, 'display:flex;align-items:center;gap:12px;padding:10px 12px')}"><button data-act="rd818:play:${list}:${i}" style="flex:1;min-width:0;display:flex;align-items:center;gap:12px;text-align:left;color:${p.txt};min-height:56px">${logo(r, 52)}<span style="min-width:0"><b style="font-size:18px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${AU.item && AU.item.url === r.url ? '🔊 ' : ''}${e(r.name)}</b><span style="font-size:14px;color:${p.mut};display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(r.tags || '')}</span></span></button>${extra || ''}<button data-act="rd818:fav:${list}:${i}" aria-label="Favori" style="width:48px;height:48px;flex:none;border-radius:50%;background:${p.card2};font-size:22px;color:${isFav(r.url) ? '#F5C542' : p.mut}">${isFav(r.url) ? '★' : '☆'}</button></div>`;
  const grid = (L, k, ex) => `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${L.map((r, i) => tile(r, i, k, ex && ex(i))).join('')}</div>`;
  const h = t => `<div style="font-size:19px;font-weight:800;margin:14px 0 8px">${t}</div>`;
  const chip = (a, t, sel) => `<button data-act="${a}" style="flex:none;min-height:46px;padding:0 16px;border-radius:23px;font-size:16px;font-weight:700;white-space:nowrap;background:${sel ? p.acc : p.card2};color:${sel ? p.onAcc || '#fff' : p.txt}">${t}</button>`;
  const row = x => `<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none">${x}</div>`;
  const tabs = row([['mine', '★ Mes radios'], ['annu', '🔎 Annuaire'], ['add', '＋ Ajouter une radio']].map(([k, t]) => chip('rd818:view:' + k, t, R.view === k)).join(''));
  let body = '';
  if (R.view === 'mine') {
   const ex = i => `<button data-act="rd818:top:fav:${i}" aria-label="Monter" style="width:40px;height:48px;flex:none;border-radius:12px;background:${p.card2};color:${p.mut};font-size:18px">↑</button><button data-act="rd818:del:fav:${i}" aria-label="Retirer" style="width:40px;height:48px;flex:none;border-radius:12px;background:${p.card2};color:${p.mut};font-size:18px">✕</button>`;
   body = (F.length ? h('★ Mes favoris (' + F.length + ')') + grid(F, 'fav', ex) : `<div style="${card(p, 'margin-top:12px;color:' + p.mut)}">Aucune radio favorite : touche ☆ dans l’annuaire ou ajoute une radio à la main.</div>`)
    + (last.length ? h('Écoutées récemment') + grid(last.slice(0, 6), 'last') : '') + h('Radio France') + grid(RF, 'rf');
  } else if (R.view === 'annu') {
   body = `<div style="display:flex;gap:10px;margin-top:10px"><input id="rq818" value="${e(R.q)}" placeholder="Nom d’une radio (facultatif) : Skyrock, Nostalgie, Medi 1…" style="${inp(p)};flex:1">${bigBtn(p, 'rd818:search', '🔎 Chercher', true)}${R.q ? bigBtn(p, 'rd818:clear', '✕') : ''}</div>
    <div style="margin-top:10px">${row(COUNTRIES.map((c, i) => chip('rd818:cc:' + i, c[1] + ' ' + c[2], R.cc === c[0])).join(''))}</div>
    <div style="margin-top:4px">${row(GENRES.map((g, i) => chip('rd818:g:' + i, g[1], R.g === g[0])).join(''))}</div>
    ${R.res ? h((R.res.length ? R.res.length + ' radio' + (R.res.length > 1 ? 's' : '') : 'Aucune radio') + ' · les plus écoutées d’abord') : ''}
    ${R.res && R.res.length ? grid(R.res, 'res') : ''}
    ${R.busy ? `<div style="padding:16px;color:${p.mut}">Recherche dans l’annuaire…</div>` : R.more ? `<div style="text-align:center;margin-top:12px">${bigBtn(p, 'rd818:more', 'Plus de radios')}</div>` : ''}
    ${R.hidden ? `<div style="font-size:13px;color:${p.mut};margin-top:8px">${R.hidden} radio${R.hidden > 1 ? 's' : ''} écartée${R.hidden > 1 ? 's' : ''} (flux non sécurisé ou format que l’autoradio ne lit pas). Tu peux les ajouter à la main si tu as leur lien.</div>` : ''}`;
  } else if (R.view === 'map820' && window.Radio820) {
   body = Radio820.mapHtml(p);
  } else {
   const A0 = R.add;
   body = `<div style="${card(p, 'margin-top:12px;display:flex;flex-direction:column;gap:10px')}">
    <div style="font-size:15px;color:${p.mut}">Colle le lien du flux de la radio (souvent sur son site, rubrique « écouter » ou « flux »). MP3, AAC ou OGG ; les liens .m3u et .pls sont acceptés.</div>
    <input id="ra818n" value="${e(A0.n)}" placeholder="Nom : Skyrock Klassiks" style="${inp(p)}">
    <input id="ra818u" value="${e(A0.u)}" placeholder="Lien du flux : https://…" inputmode="url" style="${inp(p)}">
    <input id="ra818l" value="${e(A0.l)}" placeholder="Lien du logo (facultatif) : https://….png" inputmode="url" style="${inp(p)}">
    <div style="display:flex;gap:10px;flex-wrap:wrap">${bigBtn(p, 'rd818:try', '▶ Essayer')}${bigBtn(p, 'rd818:add', '★ Ajouter à mes radios', true)}</div>
    ${R.msg ? `<div style="font-size:15px;color:${/^✓/.test(R.msg) ? '#7be495' : '#F0B070'}">${e(R.msg)}</div>` : ''}</div>`;
  }
  return `${playerBar(p)}${tabs}${body}
   <div style="font-size:13px;color:${p.mut};margin-top:12px">Une radio consomme environ 55 Mo par heure de 4G (comptés dans Réglages › Système › Données 4G). Annuaire et logos : radio-browser.info.</div>`;
 }
 const radioList = k => k === 'rf' ? RF : k === 'fav' ? favs() : k === 'res' ? (R.res || []) : k === 'last' ? store.get('radioLast818', []) : [];
 async function resolveStream(u) {   // un .m3u / .pls donne le vrai lien du flux
  if (!/\.(m3u|pls)(\?|$)/i.test(u)) return u;
  try { const r = await http(u, 8000); const m = String(r && r.b || '').match(/(?:^|\n)\s*(?:File\d+=)?(https?:\/\/[^\s]+)/i); return m ? m[1] : u; } catch (err) { return u; }
 }
 function addForm() { if (document.getElementById('ra818u')) R.add = { n: val('ra818n'), u: val('ra818u'), l: val('ra818l') }; }
 async function addCheck() {
  addForm(); const A0 = R.add;
  if (!/^https?:\/\/\S+$/i.test(A0.u)) { R.msg = 'Le lien doit commencer par https://'; redraw(); return null; }
  if (A0.l && !/^https:\/\/\S+$/i.test(A0.l)) { R.msg = 'Le lien du logo doit commencer par https://'; redraw(); return null; }
  const url = await resolveStream(A0.u);
  return { name: (A0.n || url.replace(/^https?:\/\//, '').split(/[/?]/)[0]).slice(0, 60), url, logo: A0.l || '', tags: 'Ajoutée à la main', kbps: 128 };
 }
 document.addEventListener('input', ev => { const id = ev.target && ev.target.id; if (id === 'rq818') R.q = val('rq818'); else if (/^ra818[nul]$/.test(id || '')) addForm(); });

 // ---------- 38. Livres audio (LibriVox, domaine public, via archive.org) ----------
 const B = { q: '', res: null, busy: false, book: null, files: null };
 async function bookSearch(q) {
  B.q = q; B.busy = true; B.res = null; B.book = null; redraw();
  const qq = 'collection:librivoxaudio AND language:(French OR fre)' + (q ? ' AND (title:(' + q + ') OR creator:(' + q + '))' : '');
  const u = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(qq) + '&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=runtime&sort[]=downloads+desc&rows=30&output=json';
  try { const j = await getJSON(u); B.res = safe(() => j.response.docs, []).map(d => ({ id: d.identifier, title: String(d.title || ''), author: Array.isArray(d.creator) ? d.creator[0] : String(d.creator || '') })); }
  catch (err) { B.res = []; toast('Recherche de livres impossible (4G ?)'); }
  B.busy = false; redraw();
 }
 async function bookOpen(b) {
  B.book = b; B.files = null; redraw();
  try { const j = await getJSON('https://archive.org/metadata/' + encodeURIComponent(b.id) + '/files');
   const F = (j.result || []).filter(f => /\.mp3$/i.test(f.name) && !/_128kb|_vbr|_256kb/i.test(f.name) && (f.source === 'derivative' || f.source === 'original'));
   const pick = F.filter(f => /_64kb\.mp3$/i.test(f.name)); B.files = (pick.length ? pick : F).sort((x, y) => x.name.localeCompare(y.name, 'fr', { numeric: true })).map(f => ({ name: f.name, title: String(f.title || f.name.replace(/_64kb\.mp3$/i, '').replace(/_/g, ' ')), len: +f.length || 0 }));
  } catch (err) { B.files = []; toast('Chapitres introuvables.'); }
  redraw();
 }
 const posKey = 'livrePos818';
 function savePos() { if (!AU.item || AU.kind !== 'book' || !AU.el) return; const o = store.get(posKey, {}); o[AU.item.book] = { file: AU.item.file, i: AU.item.i, t: Math.floor(AU.el.currentTime), title: AU.item.bookTitle, at: Date.now() }; store.set(posKey, o); }
 function bookPlay(i, at) {
  const f = B.files && B.files[i]; if (!f) return;
  play('book', { name: B.book.title, sub: f.title, book: B.book.id, bookTitle: B.book.title, author: B.book.author, file: f.name, i, kbps: 64, files: B.files }, 'https://archive.org/download/' + encodeURIComponent(B.book.id) + '/' + encodeURIComponent(f.name), at);
 }
 function bookNext() { savePos(); const it = AU.item; if (!it) return; B.book = { id: it.book, title: it.bookTitle, author: it.author }; B.files = it.files; if (it.i + 1 < (it.files || []).length) bookPlay(it.i + 1, 0); else { toast('Fin du livre.'); stopAll(); redraw(); } }
 function booksPage(p) {
  const pos = store.get(posKey, {}), cont = Object.entries(pos).sort((a, b) => b[1].at - a[1].at).slice(0, 4);
  let body = '';
  if (B.book) {
   const ps = pos[B.book.id];
   body = `<div style="${card(p)}"><div style="display:flex;align-items:center;gap:10px"><div style="flex:1;min-width:0"><div style="font-size:22px;font-weight:800">${e(B.book.title)}</div><div style="font-size:16px;color:${p.mut}">${e(B.book.author || '')}</div></div>${ps ? bigBtn(p, 'bk818:resume', '▶ Reprendre (chap. ' + (ps.i + 1) + ')', true) : ''}${bigBtn(p, 'bk818:back', '‹ Retour')}</div>
    ${B.files == null ? `<div style="padding:14px;color:${p.mut}">Chargement des chapitres…</div>` : `<div style="margin-top:10px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${B.files.map((f, i) => `<button data-act="bk818:ch:${i}" style="min-height:52px;padding:6px 12px;border-radius:12px;background:${AU.item && AU.item.file === f.name ? p.acc : p.card2};color:${AU.item && AU.item.file === f.name ? p.onAcc : p.txt};text-align:left;font-size:16px">${i + 1}. ${e(f.title)}</button>`).join('')}</div>`}</div>`;
  } else {
   body = `<div style="display:flex;gap:10px"><input id="bq818" value="${e(B.q)}" placeholder="Titre ou auteur : Verne, Maupassant, Les Misérables…" style="${inp(p)};flex:1">${bigBtn(p, 'bk818:search', '🔎 Chercher', true)}</div>
    ${cont.length ? `<div style="font-size:19px;font-weight:800;margin:14px 0 8px">Continuer</div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${cont.map(([id, o]) => `<button data-act="bk818:cont:${encodeURIComponent(id)}" style="${card(p, 'text-align:left;color:' + p.txt)}"><b style="font-size:18px">${e(o.title || id)}</b><div style="font-size:14px;color:${p.mut}">Chapitre ${o.i + 1} · ${clock(o.t)}</div></button>`).join('')}</div>` : ''}
    ${B.busy ? `<div style="padding:14px;color:${p.mut}">Recherche…</div>` : B.res ? `<div style="font-size:19px;font-weight:800;margin:14px 0 8px">Livres (${B.res.length})</div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${B.res.map((b, i) => `<button data-act="bk818:open:${i}" style="${card(p, 'text-align:left;color:' + p.txt + ';min-height:80px')}"><b style="font-size:17px">${e(b.title)}</b><div style="font-size:14px;color:${p.mut}">${e(b.author)}</div></button>`).join('')}</div>` : `<div style="${card(p, 'margin-top:12px;color:' + p.mut + ';font-size:16px')}">Livres lus par des bénévoles (LibriVox), libres de droits, en français. Touche « Chercher » sans rien taper pour voir les plus écoutés.</div>`}`;
  }
  return playerBar(p) + body + `<div style="font-size:13px;color:${p.mut};margin-top:12px">Lecture en ligne (environ 30 Mo par heure). Les fichiers audio ne peuvent pas être envoyés depuis le téléphone : le transfert n’accepte que photos, PDF et GPX.</div>`;
 }

 // ======================= 39. Préparer un grand départ =======================
 const D = { q: '', cands: null, to: null, r: null, busy: '', stops: null };
 async function geocode(q) {
  D.q = q; D.busy = 'Recherche de l’adresse…'; D.cands = null; redraw();
  try { const j = await getJSON('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=fr&q=' + encodeURIComponent(q)); D.cands = (j || []).map(x => ({ name: String(x.display_name || '').split(',').slice(0, 3).join(','), lat: +x.lat, lon: +x.lon })); }
  catch (err) { D.cands = []; toast('Adresse introuvable (4G ?)'); }
  D.busy = ''; redraw();
 }
 async function route(to) {
  const me = here(); if (!me) { toast('Position GPS inconnue pour l’instant.'); return; }
  D.to = to; D.cands = null; D.r = null; D.stops = null; D.busy = 'Calcul de l’itinéraire…'; redraw();
  const base = 'https://router.project-osrm.org/route/v1/driving/' + me.lon.toFixed(5) + ',' + me.lat.toFixed(5) + ';' + to.lon.toFixed(5) + ',' + to.lat.toFixed(5) + '?overview=full&geometries=geojson&steps=true';
  try {
   const j = await getJSON(base, 30000), r = j.routes && j.routes[0]; if (!r) throw new Error('aucun itinéraire');
   let motorway = 0; (r.legs || []).forEach(l => (l.steps || []).forEach(s => { if (/^A\s?\d/.test(s.ref || '') || /^A\d/.test(s.name || '')) motorway += s.distance; }));
   const pts = r.geometry.coordinates;
   D.r = { km: r.distance / 1000, min: r.duration / 60, motorway: motorway / 1000, pts, noToll: null };
   D.busy = ''; redraw();
   safe(() => getJSON(base.replace('&steps=true', '') + '&exclude=toll', 30000).then(k => { const x = k.routes && k.routes[0]; if (x && D.r) { D.r.noToll = { km: x.distance / 1000, min: x.duration / 60 }; redraw(); } }).catch(() => {}));
   pauses();
  } catch (err) { D.busy = ''; toast('Itinéraire impossible : ' + (err.message || err)); redraw(); }
 }
 function pointAt(frac) {   // point de l'itinéraire à une fraction de la distance
  const P = D.r.pts; let tot = 0; const seg = [];
  for (let i = 1; i < P.length; i++) { const d = hav(P[i - 1][1], P[i - 1][0], P[i][1], P[i][0]); seg.push(d); tot += d; }
  let goal = tot * frac; for (let i = 0; i < seg.length; i++) { if (goal <= seg[i]) return { lat: P[i + 1][1], lon: P[i + 1][0] }; goal -= seg[i]; }
  return { lat: P[P.length - 1][1], lon: P[P.length - 1][0] };
 }
 async function pauses() {
  const every = +store.get('pause818', 120), n = Math.floor(D.r.min / every); if (n < 1) { D.stops = []; redraw(); return; }
  D.stops = []; for (let k = 1; k <= Math.min(n, 8); k++) { const pt = pointAt(k * every / D.r.min); D.stops.push(Object.assign(pt, { at: k * every, fuel: null, wc: null })); }
  redraw();
  const q = '[out:json][timeout:25];(' + D.stops.map(s => `node[amenity=fuel](around:5000,${s.lat.toFixed(4)},${s.lon.toFixed(4)});node[amenity=toilets](around:5000,${s.lat.toFixed(4)},${s.lon.toFixed(4)});`).join('') + ');out body 200;';
  try {
   const j = await getJSON('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q), 30000), el = j.elements || [];
   D.stops.forEach(s => {
    const near = t => el.filter(x => x.tags && x.tags.amenity === t).map(x => ({ name: x.tags.brand || x.tags.name || (t === 'fuel' ? 'Station' : 'Toilettes'), lat: x.lat, lon: x.lon, d: hav(s.lat, s.lon, x.lat, x.lon) })).filter(x => x.d < 5).sort((a, b) => a.d - b.d);
    s.fuel = near('fuel').slice(0, 2); s.wc = near('toilets').length;
   });
  } catch (err) { D.stops.forEach(s => { s.fuel = []; }); }
  redraw();
 }
 function departPage(p) {
  const rows = [];
  if (D.r) {
   const cons = +safe(() => Trajets817.kpis(Journeys733.rows().slice(0, 50)).cons, 0) || 6.5, price = +safe(() => fuelPrice(), 0) || 1.85;
   const litres = D.r.km * cons / 100, toll = D.r.motorway * 0.095;
   const kpi = (a, b, s) => `<div style="${card(p)}"><div style="font-size:14px;color:${p.mut};font-weight:600">${a}</div><div style="font-size:28px;font-weight:800">${b}</div>${s ? `<div style="font-size:13px;color:${p.mut}">${s}</div>` : ''}</div>`;
   rows.push(`<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:12px">${kpi('Distance', n1(D.r.km) + ' km')}${kpi('Durée sans pause', dur(D.r.min), 'Avec les pauses : ' + dur(D.r.min + (D.stops || []).length * 15))}${kpi('Carburant', n1(litres) + ' L', '≈ ' + Math.round(litres * price) + ' € à ' + price.toFixed(2).replace('.', ',') + ' €/L')}${kpi('Péages (estimation)', D.r.motorway > 5 ? '≈ ' + Math.round(toll) + ' €' : '—', D.r.motorway > 5 ? n1(D.r.motorway) + ' km d’autoroute × 0,095 €/km' : 'Pas d’autoroute')}</div>`);
   if (D.r.noToll) rows.push(`<div style="font-size:15px;color:${p.mut};margin-top:8px">Sans péage : ${n1(D.r.noToll.km)} km, ${dur(D.r.noToll.min)} (${D.r.noToll.min - D.r.min >= 0 ? '+' : ''}${dur(Math.abs(D.r.noToll.min - D.r.min))}).</div>`);
   rows.push(`<div style="font-size:19px;font-weight:800;margin:14px 0 8px">Pauses conseillées (toutes les ${dur(+store.get('pause818', 120))})</div>`);
   rows.push(D.stops && D.stops.length ? D.stops.map((s, i) => `<div style="${card(p, 'display:flex;align-items:center;gap:12px;margin-bottom:8px')}"><span style="font-size:24px">☕</span><span style="flex:1;min-width:0"><b style="font-size:17px">Pause ${i + 1} · après ${dur(s.at)} de route</b><div style="font-size:14px;color:${p.mut}">${s.fuel == null ? 'Recherche des stations…' : s.fuel.length ? '⛽ ' + s.fuel.map(f => e(f.name) + ' (' + n1(f.d) + ' km)').join(', ') : 'Pas de station repérée à moins de 5 km'}${s.wc ? ' · 🚻 ' + s.wc + ' toilettes' : ''}</div></span>${bigBtn(p, 'dp818:go:' + i, 'Waze')}</div>`).join('') : `<div style="color:${p.mut}">Moins de ${dur(+store.get('pause818', 120))} de route : pas de pause obligatoire.</div>`);
   rows.push(`<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">${bigBtn(p, 'dp818:waze', '🧭 Lancer l’itinéraire dans Waze', true)}${[90, 120, 150].map(m => chipBtn(p, 'dp818:every:' + m, 'Pause toutes les ' + dur(m), +store.get('pause818', 120) === m)).join('')}</div>`);
  }
  return `<div style="display:flex;gap:10px"><input id="dq818" value="${e(D.q)}" placeholder="Où pars-tu ? Ville, adresse…" style="${inp(p)};flex:1">${bigBtn(p, 'dp818:find', '🔎 Préparer', true)}</div>
   ${D.busy ? `<div style="padding:14px;color:${p.mut}">${D.busy}</div>` : ''}
   ${D.cands ? (D.cands.length ? D.cands.map((c, i) => `<button data-act="dp818:to:${i}" style="${card(p, 'display:block;width:100%;text-align:left;margin-top:8px;color:' + p.txt + ';font-size:17px')}">📍 ${e(c.name)}</button>`).join('') : `<div style="padding:10px;color:${p.mut}">Aucune adresse trouvée.</div>`) : ''}
   ${D.to && D.r ? `<div style="font-size:22px;font-weight:800;margin-top:12px">→ ${e(D.to.name)}</div>` : ''}${rows.join('')}
   <div style="font-size:13px;color:${p.mut};margin-top:12px">Itinéraire OSRM (OpenStreetMap), sans le trafic : Waze reste la référence le jour J. Péages : estimation moyenne, les tarifs réels varient selon la société d’autoroute.</div>`;
 }

 // ======================= 49. Wi-Fi des passagers =======================
 function wifiPage(p) {
  const w = store.get('wifi818', { ssid: '', pass: '', sec: 'WPA' });
  const esc2 = s => String(s).replace(/([\\;,:"])/g, '\\$1');
  let qr = ''; if (w.ssid) try { const q = qrcode(0, 'M'); q.addData(`WIFI:T:${w.sec === 'nopass' ? 'nopass' : w.sec};S:${esc2(w.ssid)};${w.sec === 'nopass' ? '' : 'P:' + esc2(w.pass) + ';'};`); q.make(); qr = q.createSvgTag({ cellSize: 6, margin: 3, scalable: true }).replace('<svg ', '<svg style="display:block;width:340px;height:340px" '); } catch (err) { qr = ''; }
  return `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px;align-items:start">
   <div style="${card(p)}"><div style="font-size:22px;font-weight:800;margin-bottom:10px">Point d’accès de l’autoradio</div>
    <label style="display:block;font-size:13px;color:${p.mut}">Nom du réseau (SSID)<input id="ws818" value="${e(w.ssid)}" style="${inp(p)};width:100%;margin-top:4px"></label>
    <label style="display:block;font-size:13px;color:${p.mut};margin-top:10px">Mot de passe<input id="wp818" value="${e(w.pass)}" style="${inp(p)};width:100%;margin-top:4px"></label>
    <div style="display:flex;gap:8px;margin-top:10px">${[['WPA', 'WPA/WPA2'], ['WEP', 'WEP'], ['nopass', 'Sans mot de passe']].map(([k, l]) => chipBtn(p, 'wf818:sec:' + k, l, w.sec === k)).join('')}</div>
    <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">${bigBtn(p, 'wf818:save', 'Enregistrer', true)}${bigBtn(p, 'wf818:hotspot', 'Réglages du point d’accès')}</div>
    <div style="font-size:14px;color:${p.mut};margin-top:12px;line-height:1.5">Le nom et le mot de passe se lisent dans Android › Réseau › Point d’accès. Les passagers scannent le QR avec l’appareil photo : le téléphone se connecte tout seul.</div></div>
   <div style="text-align:center">${qr ? `<div style="background:#fff;padding:14px;border-radius:18px">${qr}</div><div style="font-size:18px;font-weight:700;margin-top:8px">📶 ${e(w.ssid)}</div>` : `<div style="${card(p, 'width:340px;height:340px;display:grid;place-items:center;color:' + p.mut)}">Le QR apparaît ici.</div>`}</div></div>`;
 }

 // ======================= 98 / 100 / 101 (+ 8.20 : 96, 97, 183, 278-293, 473-482). Autour de moi =======================
 // [icône, nom, requêtes Overpass séparées par « ; », rayon en m, interrupteur, filtre horaire]
 // filtre horaire : 'now' = seulement ouvert maintenant (ou horaires inconnus en fin de liste), 'late' = ouvert à 22 h 30.
 const KINDS = {
  wc: ['🚻', 'Toilettes', 'nwr[amenity=toilets]', 5000, 'autour818'],
  atm: ['🏧', 'Distributeurs', 'nwr[amenity=atm];nwr[amenity=bank][atm=yes]', 4000, 'autour818'],
  view: ['🏞️', 'Points de vue', 'nwr[tourism=viewpoint]', 20000, 'autour818'],
  aire: ['🅿️', 'Aires d’autoroute', 'nwr[highway=services];nwr[highway=rest_area]', 40000, 'aires820'],
  eat: ['🍽️', 'Manger (ouvert)', 'nwr[amenity=restaurant];nwr[amenity=fast_food]', 3000, 'manger820', 'now'],
  late: ['🌙', 'Manger tard', 'nwr[amenity=restaurant];nwr[amenity=fast_food]', 8000, 'tard820', 'late'],
  shops: ['🥖', 'Commerces ouverts', 'nwr[shop=bakery];nwr[shop=supermarket];nwr[shop=convenience];nwr[amenity=pharmacy]', 3000, 'commerces820', 'now'],
  pharma: ['💊', 'Pharmacies', 'nwr[amenity=pharmacy]', 8000, 'pharma820'],
  picnic: ['🧺', 'Pique-nique', 'nwr[leisure=picnic_table];nwr[tourism=picnic_site]', 8000, 'piquenique820'],
  play: ['🛝', 'Aires de jeux', 'nwr[leisure=playground]', 5000, 'jeuxenfants820'],
  water: ['🚰', 'Eau potable', 'nwr[amenity=drinking_water]', 4000, 'eau820'],
  dump: ['♻️', 'Déchetteries', 'nwr[amenity=recycling][recycling_type=centre]', 25000, 'dechets820'],
  post: ['📮', 'Poste et relais', 'nwr[amenity=post_office];nwr[amenity=parcel_locker];nwr[post_office=post_partner]', 6000, 'poste820'],
  swim: ['🏖️', 'Baignade', 'nwr[leisure=bathing_place];nwr[natural=beach]', 30000, 'baignade820'],
  market: ['🧺', 'Marchés', 'nwr[amenity=marketplace]', 20000, 'marches820'],
  pool: ['🏊', 'Piscines', 'nwr[leisure=sports_centre][sport=swimming];nwr[leisure=water_park];nwr[leisure=swimming_pool][access=yes]', 20000, 'piscines820'],
  farm: ['🧀', 'Vente à la ferme', 'nwr[shop=farm];nwr[shop=wine][produce]', 20000, 'ferme820'],
  pr: ['🚊', 'Parkings relais', 'nwr[amenity=parking][park_ride][park_ride!=no]', 20000, 'relais820'],
  bike: ['🚲', 'Vélos, trottinettes', 'nwr[amenity=bicycle_rental];nwr[amenity=kick-scooter_rental]', 2000, 'velos820']
 };
 const N = { kind: 'wc', res: null, busy: false, at: 0, mine: false };
 // ---- Horaires OpenStreetMap (opening_hours) : jours, plages, « off », 24/7, jours fériés ignorés ----
 const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
 function ohRules(s) {
  s = String(s || '').trim(); if (!s) return null;
  if (/^24\/7$/.test(s)) return 'always';
  const out = [];
  for (let part of s.split(/;|\|\|/)) {
   part = part.trim().replace(/\bPH\s*(off|closed)?,?\s*/g, '').trim(); if (!part) continue;
   let m = part.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)+)\s*(.*)$/), days, rest;
   if (m) { days = new Set(); m[1].split(',').map(x => x.trim()).filter(Boolean).forEach(r => { const [a, b] = r.split('-').map(x => DAYS.indexOf(x.trim())); if (a < 0) return; if (b == null || b < 0) days.add(a); else for (let i = a; ; i = (i + 1) % 7) { days.add(i); if (i === b) break; } }); rest = m[2]; }
   else if (/^\d/.test(part)) { days = new Set([0, 1, 2, 3, 4, 5, 6]); rest = part; } else continue;
   rest = rest.trim();
   if (/^(off|closed)$/i.test(rest)) { out.push({ days, off: true }); continue; }
   const spans = []; rest.split(',').forEach(r => { const q = r.trim().match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\+?$/); if (q) spans.push([+q[1] * 60 + +q[2], +q[3] * 60 + +q[4]]); });
   if (spans.length) out.push({ days, spans });
  }
  return out.length ? out : null;
 }
 // { open: true|false|null, until: 'hh:mm' } — null = horaires inconnus ou illisibles.
 function ohState(s, when) {
  const R0 = ohRules(s); if (!R0) return { open: null };
  if (R0 === 'always') return { open: true, until: '24 h/24' };
  const d = when || new Date(), wd = d.getDay(), mn = d.getHours() * 60 + d.getMinutes(), pv = (wd + 6) % 7;
  const rulesFor = w => { let r = null; R0.forEach(x => { if (x.days.has(w)) r = x; }); return r; };   // la dernière règle gagne
  const hm = v => String(Math.floor(v / 60) % 24).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
  const today = rulesFor(wd), yest = rulesFor(pv);
  if (yest && yest.spans) for (const [a, b] of yest.spans) if (b < a && mn < b) return { open: true, until: hm(b) };   // ouvert depuis hier soir
  if (!today) return { open: false };
  if (today.off) return { open: false };
  for (const [a, b] of today.spans) { const end = b <= a ? b + 1440 : b; if (mn >= a && mn < end) return { open: true, until: hm(b) }; }
  const nx = today.spans.map(x => x[0]).filter(a => a > mn).sort((x, y) => x - y)[0];
  return { open: false, next: nx != null ? hm(nx) : '' };
 }
 window.OH820 = { rules: ohRules, state: ohState };
 const lateAt = () => { const d = new Date(); d.setHours(22, 30, 0, 0); return d; };
 // 97 : la prochaine sortie si l'autoroute la connaît (panneaux), sinon ma position.
 function centre(kind) {
  const me = here(); if (!me) return null;
  if (kind === 'eat') { const H = safe(() => Highway738.state, null), x = H && H.next && Date.now() - (H.at || 0) < 120000 ? H.next : null; if (x && x.lat && x.lon) return { lat: x.lat, lon: x.lon, label: 'à moins de 3 km de la sortie ' + (x.ref || x.name || '') }; }
  return { lat: me.lat, lon: me.lon };
 }
 async function nearby(kind) {
  const me = here(); N.kind = kind; N.mine = false; if (!me) { N.res = []; toast('Position GPS inconnue pour l’instant.'); redraw(); return; }
  N.busy = true; N.res = null; redraw();
  const K = KINDS[kind], c = centre(kind) || me; N.label = c.label || '';
  const q = '[out:json][timeout:25];(' + K[2].split(';').map(s => `${s}(around:${K[3]},${c.lat.toFixed(4)},${c.lon.toFixed(4)});`).join('') + ');out center tags 80;';
  try { const j = await getJSON('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q), 30000);
   N.res = (j.elements || []).map(x => { const t = x.tags || {}, la = x.lat != null ? x.lat : x.center && x.center.lat, lo = x.lon != null ? x.lon : x.center && x.center.lon; if (la == null) return null;
    const st = ohState(t.opening_hours, K[5] === 'late' ? lateAt() : null);
    const serv = kind === 'aire' ? [t.toilets === 'yes' ? '🚻' : '', t.shower === 'yes' ? '🚿' : '', /yes/.test(t.restaurant || t.food || '') ? '🍽️' : '', t.playground === 'yes' ? '🛝' : '', t.fuel === 'yes' || t.amenity === 'fuel' ? '⛽' : '', t.highway === 'services' ? 'aire de services' : 'aire de repos'].filter(Boolean).join(' ') : '';
    return { name: t.name || t.operator || t.brand || K[1].replace(/s$/, ''), lat: la, lon: lo, d: hav(me.lat, me.lon, la, lo), oh: t.opening_hours || '', open: st.open, until: st.until || '', next: st.next || '', kind,
     info: [serv, t.cuisine ? t.cuisine.replace(/;/g, ', ').replace(/_/g, ' ') : '', t.produce ? t.produce.replace(/;/g, ', ') : '', t.fee === 'no' ? 'gratuit' : t.fee === 'yes' ? 'payant' : '', t.wheelchair === 'yes' ? '♿' : '', t.changing_table === 'yes' ? 'table à langer' : '', t.ele ? t.ele + ' m' : '', t.capacity ? t.capacity + ' places' : '', t.network || '', t.description || ''].filter(Boolean).join(' · ').slice(0, 90) }; }).filter(Boolean);
   if (K[5]) { const o = N.res.filter(r => r.open === true), u = N.res.filter(r => r.open == null); N.res = o.sort((a, b) => a.d - b.d).concat(u.sort((a, b) => a.d - b.d)); N.hidden = N.res.length ? 0 : 0; }
   else N.res.sort((a, b) => a.d - b.d);
   N.res = N.res.slice(0, 30);
  } catch (err) { N.res = []; toast('Recherche impossible (4G ?)'); }
  N.busy = false; N.at = Date.now(); redraw();
 }
 // 183 : mes lieux favoris, avec « ouvert / fermé » et l'heure de fermeture (calculé sans Internet).
 const myPlaces = () => store.get('lieux820', []) || [];
 function ohLabel(p, x) {
  const s = ohState(x.oh); if (s.open == null) return `<span style="color:${p.mut}">horaires inconnus</span>`;
  return s.open ? `<b style="color:#5BC07A">ouvert</b>${s.until && s.until !== '24 h/24' ? ' jusqu’à ' + s.until : s.until ? ' 24 h/24' : ''}` : `<b style="color:#E0605A">fermé</b>${s.next ? ' · ouvre à ' + s.next : ''}`;
 }
 function aroundPage(p) {
  const ks = Object.entries(KINDS).filter(([, K]) => on(K[4]));
  if (!KINDS[N.kind] || !on(KINDS[N.kind][4])) N.kind = ks.length ? ks[0][0] : 'wc';
  if (!N.mine && N.res == null && !N.busy) setTimeout(() => nearby(N.kind), 0);
  const me = here(), brg = x => { if (!me) return ''; const y = Math.sin((x.lon - me.lon) * Math.PI / 180) * Math.cos(x.lat * Math.PI / 180), xx = Math.cos(me.lat * Math.PI / 180) * Math.sin(x.lat * Math.PI / 180) - Math.sin(me.lat * Math.PI / 180) * Math.cos(x.lat * Math.PI / 180) * Math.cos((x.lon - me.lon) * Math.PI / 180); return ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(((Math.atan2(y, xx) * 180 / Math.PI) + 360) % 360 / 45) % 8]; };
  const chip = (a, t, sel) => `<button data-act="${a}" style="flex:none;min-height:46px;padding:0 14px;border-radius:23px;font-size:15.5px;font-weight:700;white-space:nowrap;background:${sel ? p.acc : p.card2};color:${sel ? p.onAcc || '#fff' : p.txt}">${t}</button>`;
  const mine = myPlaces(), isMine = x => mine.some(m => Math.abs(m.lat - x.lat) < 1e-5 && Math.abs(m.lon - x.lon) < 1e-5);
  const chips = `<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none">${on('lieux820') ? chip('nb818:mine', '⭐ Mes lieux (' + mine.length + ')', N.mine) : ''}${ks.map(([k, K]) => chip('nb818:' + k, K[0] + ' ' + K[1], !N.mine && N.kind === k)).join('')}</div>`;
  const tile = (x, i, act) => `<div style="${card(p, 'display:flex;align-items:center;gap:12px;padding:10px 12px')}"><span style="flex:1;min-width:0"><b style="font-size:18px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(x.name)}</b><span style="font-size:14px;color:${p.mut}">${me ? n1(hav(me.lat, me.lon, x.lat, x.lon)) + ' km ' + brg(x) : ''}${x.oh || /^(eat|late|shops|pharma|post|market|pool|dump)$/.test(x.kind || '') ? ' · ' + ohLabel(p, x) : ''}${x.info ? ' · ' + e(x.info) : ''}</span></span>
   ${on('lieux820') ? `<button data-act="${act}:star:${i}" aria-label="Favori" style="width:46px;height:52px;flex:none;border-radius:12px;background:${p.card2};color:${p.txt};font-size:20px">${isMine(x) ? '★' : '☆'}</button>` : ''}${bigBtn(p, act + ':go:' + i, 'Waze', true)}</div>`;
  let body;
  if (N.mine) body = mine.length ? `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${mine.map((x, i) => tile(x, i, 'nb818:m')).join('')}</div>` : `<div style="${card(p, 'color:' + p.mut)}">Aucun lieu favori : touche ☆ à côté d’une boulangerie, d’une pharmacie, d’un garage… Ses horaires sont gardés et « ouvert / fermé » se calcule même sans 4G.</div>`;
  else body = N.busy ? `<div style="padding:16px;color:${p.mut};font-size:17px">Recherche ${N.label ? N.label : 'autour de toi'}…</div>` : (N.res || []).length ? `${N.label ? `<div style="font-size:15px;color:${p.mut};margin-bottom:8px">Restaurants ${e(N.label)}</div>` : ''}<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${N.res.map((x, i) => tile(x, i, 'nb818:r')).join('')}</div>` : `<div style="padding:16px;color:${p.mut};font-size:17px">${N.res ? 'Rien trouvé à proximité.' : ''}</div>`;
  const extra = !N.mine && N.kind === 'swim' ? `<div style="margin-top:10px">${bigBtn(p, 'nb818:eau', '💧 Qualité de l’eau (ministère de la Santé)')}</div>` : '';
  return `${chips}<div style="display:flex;justify-content:flex-end;margin:4px 0 10px">${N.mine ? '' : bigBtn(p, 'nb818:' + N.kind, '↻ Actualiser')}</div>${body}${extra}
   <div style="font-size:13px;color:${p.mut};margin-top:12px">Données OpenStreetMap : elles peuvent être incomplètes. Les horaires viennent des contributeurs : vérifie avant un long détour.</div>`;
 }

 // ======================= Page et navigation =======================
 const APPS = [['papiers', '🪪', 'Papiers de la voiture', 'papiers818', () => { const L = papers(), s = L.map(x => days(x.date)).filter(d => d != null && d <= 30).length; return L.length ? L.length + ' papier' + (L.length > 1 ? 's' : '') + (s ? ' · ' + s + ' à renouveler' : '') : 'Assurance, CT, carte grise…'; }],
  ['radio', '📻', 'Radios', 'radio818', () => AU.kind === 'radio' && AU.item ? '🔊 ' + AU.item.name : 'Annuaire du monde entier, logos, ajout à la main'],
  ['livres', '📖', 'Livres audio', 'livres818', () => AU.kind === 'book' && AU.item ? '🔊 ' + AU.item.name : 'Gratuits, reprise automatique'],
  ['depart', '🛣️', 'Prix de péage', 'depart818', () => D.r && D.to ? '→ ' + D.to.name.split(',')[0] : 'Pauses, carburant, péages'],
  ['wifi', '📶', 'Wi-Fi passagers', 'wifi818', () => store.get('wifi818', {}).ssid ? 'QR prêt' : 'Un QR à scanner'],
  ['autour', '📍', 'Autour de moi', 'autour818', () => 'Toilettes, commerces ouverts, aires, piscines, marchés…']];
 // 8.20 : les autres fichiers ajoutent leurs applis ici : [clé, icône, nom, interrupteur, sous-titre, page(p)].
 const EXTRA = [];
 const addApp = (k, ic, t, flag, sub, page) => { if (!APPS.some(a => a[0] === k)) { APPS.push([k, ic, t, flag, sub]); EXTRA.push([k, page]); } };
 const subs = () => APPS.filter(a => on(a[3])).map(a => [a[0], a[2]]);
 function redraw() { if (typeof tab !== 'undefined' && tab === 'outils') safe(() => render()); }
 let tick = 0;
 window.pageOutils818 = function (p) {
  if (!on('applis818')) return pageFrame(p, '<div style="padding:20px">L’onglet Applis est désactivé dans Nouveautés à tester.</div>');
  const A0 = APPS.filter(a => on(a[3]));
  let body;
  if (S.sub === 'papiers') body = papersPage(p) + (P.pick ? safe(() => paperView(p, papers().find(x => x.id === P.pick)), '') : '');
  else if (S.sub === 'radio') body = radioPage(p);
  else if (S.sub === 'livres') body = booksPage(p);
  else if (S.sub === 'depart') body = departPage(p);
  else if (S.sub === 'wifi') body = wifiPage(p);
  else if (S.sub === 'autour') body = aroundPage(p);
  else if (EXTRA.some(x => x[0] === S.sub) && on((APPS.find(a => a[0] === S.sub) || [])[3])) body = safe(() => EXTRA.find(x => x[0] === S.sub)[1](p), '<div style="padding:20px">Cette appli n’a pas pu s’ouvrir.</div>');
  else body = playerBar(p) + `<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px">${A0.map(([k, ic, t, , sub]) => `<button data-act="asub818:${k}" style="${box(p, 'padding:20px;text-align:left;display:flex;flex-direction:column;gap:6px;min-height:132px')};color:${p.txt}"><span style="font-size:44px">${ic}</span><b style="font-size:20px">${t}</b><span style="font-size:14px;color:${p.mut}">${e(safe(sub, ''))}</span></button>`).join('')}</div>`;
  const chips = [['home', 'Toutes']].concat((A0.length > 8 && S.sub !== 'home' ? A0.filter(a => a[0] === S.sub) : A0).map(a => [a[0], a[2]])).map(([k, l]) => chipBtn(p, 'asub818:' + k, l, S.sub === k)).join('');
  clearInterval(tick); if (AU.item && AU.kind === 'book') tick = setInterval(() => { const el = document.querySelector('[data-act="au818:toggle"]'); if (!el || tab !== 'outils') { clearInterval(tick); return; } const sp = el.parentElement.querySelector('span span:last-child'); if (sp && AU.el && isFinite(AU.el.duration)) sp.textContent = (AU.item.sub ? AU.item.sub + ' · ' : '') + clock(AU.el.currentTime) + ' / ' + clock(AU.el.duration); }, 1000);
  // 8.29 : plus de rangée de boutons (Toutes, Papiers…) : seulement les icônes. Retour aux icônes : retoucher « Applis » ou la touche retour.
  void chips;
  return pageFrame(p, `<div class="scroll" style="overflow:auto;padding:4px 2px;min-height:0;position:relative">${body}</div>`);
 };

 // ======================= Actions =======================
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'tab:outils' && typeof tab !== 'undefined' && tab === 'outils' && S.sub !== 'home') { S.sub = 'home'; render(); return; }   // 8.29 : retoucher « Applis » = retour aux icônes
  if (typeof a !== 'string' || !/^(asub818|ap818|au818|rd818|bk818|dp818|wf818|nb818):/.test(a)) return act0.apply(this, arguments);
  const [k, op, x, y] = a.split(':');
  if (k === 'asub818') { S.sub = op; tab = 'outils'; render(); return; }
  if (k === 'ap818') {
   const L = papers();
   if (op === 'pin') { const v = val('pin818'); if (v && v === store.get('papiersPin818', '')) P.unlocked = true; else toast('Code faux.'); }
   else if (op === 'pinset') P.pin = !P.pin;
   else if (op === 'pinsave') { store.set('papiersPin818', val('pinnew818')); P.pin = false; P.unlocked = true; toast(val('pinnew818') ? 'Code enregistré.' : 'Code retiré.'); }
   else if (op === 'new') P.edit = { type: 'assu' };
   else if (op === 'cancel') P.edit = null;
   else if (op === 'type' && P.edit) { keepForm(); P.edit.type = x; }
   else if (op === 'ph' && P.edit) { keepForm(); P.edit.photo = decodeURIComponent(x); }
   else if (op === 'recv') { keepForm(); safe(() => Transfer738.open('fichier')); return; }
   else if (op === 'save' && P.edit) { keepForm(); const it = Object.assign({ id: P.edit.id || 'p' + Date.now().toString(36) }, P.edit); store.set('papiers818', L.filter(z => z.id !== it.id).concat([it])); if (it.photo) safe(() => Transfer738.keep(it.photo, true)); P.edit = null; toast('Papier enregistré.'); }
   else if (op === 'del' && P.edit) { store.set('papiers818', L.filter(z => z.id !== P.edit.id)); P.edit = null; }
   else if (op === 'open') P.pick = x;
   else if (op === 'close') P.pick = null;
   else if (op === 'edit') { P.pick = null; P.edit = Object.assign({}, L.find(z => z.id === x)); }
   render(); return;
  }
  if (k === 'au818') {
   if (op === 'toggle' && AU.el) { if (AU.el.paused) AU.el.play().catch(() => {}); else { AU.el.pause(); savePos(); } }
   else if (op === 'stop') { savePos(); stopAll(); }
   else if (op === 'back' && AU.el) AU.el.currentTime = Math.max(0, AU.el.currentTime - 30);
   render(); return;
  }
  if (k === 'rd818') {
   if (op === 'view') { R.view = x; R.msg = ''; render(); return; }
   if (op === 'search') { R.q = val('rq818'); radioSearch(true); return; }
   if (op === 'clear') { R.q = ''; radioSearch(true); return; }
   if (op === 'more') { radioSearch(false); return; }
   if (op === 'cc') { const c = COUNTRIES[+x]; if (c) { R.cc = c[0]; R.q = val('rq818') || R.q; radioSearch(true); } return; }
   if (op === 'g') { const g = GENRES[+x]; if (g) { R.g = g[0]; R.q = val('rq818') || R.q; radioSearch(true); } return; }
   if (op === 'try' || op === 'add') {
    addCheck().then(r => {
     if (!r) return;
     if (op === 'try') { R.msg = /^http:/.test(r.url) ? 'Lien non sécurisé (http) : Android peut refuser de le lire.' : ''; play('radio', r, r.url); return; }
     const f = favs().filter(z => z.url !== r.url); f.unshift(r); store.set('radioFav818', f.slice(0, 48));
     R.add = { n: '', u: '', l: '' }; R.msg = '✓ « ' + r.name + ' » ajoutée à tes radios.'; render();
    }); return;
   }
   const L = radioList(x), r = L[+y]; if (!r) return;
   if (op === 'play') { if (AU.item && AU.item.url === r.url && playing()) { AU.el.pause(); render(); } else play('radio', r, r.url); return; }
   if (op === 'fav') { const f = favs(); store.set('radioFav818', f.some(z => z.url === r.url) ? f.filter(z => z.url !== r.url) : f.concat([r]).slice(-48)); render(); return; }
   if (op === 'del' && x === 'fav') { store.set('radioFav818', L.filter((z, i) => i !== +y)); render(); return; }
   if (op === 'top' && x === 'fav') { const f = L.slice(); f.splice(+y, 1); f.unshift(r); store.set('radioFav818', f); render(); return; }
  }
  if (k === 'bk818') {
   if (op === 'search') { bookSearch(val('bq818')); return; }
   if (op === 'open') { const b = B.res && B.res[+x]; if (b) bookOpen(b); return; }
   if (op === 'back') { B.book = null; render(); return; }
   if (op === 'ch') { bookPlay(+x, 0); return; }
   if (op === 'cont') { const id = decodeURIComponent(x), o = store.get(posKey, {})[id]; if (o) { bookOpen({ id, title: o.title, author: '' }).then(() => bookPlay(o.i, o.t)); } return; }
   if (op === 'resume') { const o = store.get(posKey, {})[B.book.id]; if (o && B.files) bookPlay(o.i, o.t); return; }
  }
  if (k === 'dp818') {
   if (op === 'find') { const q = val('dq818'); if (q) geocode(q); return; }
   if (op === 'to') { const c = D.cands && D.cands[+x]; if (c) route(c); return; }
   if (op === 'every') { store.set('pause818', +x); if (D.r) pauses(); else render(); return; }
   if (op === 'waze' && D.to) { openWaze(D.to.lat, D.to.lon); return; }
   if (op === 'go') { const s = D.stops && D.stops[+x], f = s && s.fuel && s.fuel[0]; if (s) openWaze(f ? f.lat : s.lat, f ? f.lon : s.lon); return; }
  }
  if (k === 'wf818') {
   const w = Object.assign({ ssid: '', pass: '', sec: 'WPA' }, store.get('wifi818', {}));
   if (document.getElementById('ws818')) { w.ssid = val('ws818'); w.pass = val('wp818'); }
   if (op === 'sec') w.sec = x;
   if (op === 'hotspot') { safe(() => act0.call(this, 'transfer738:hotspot')); return; }
   store.set('wifi818', w); if (op === 'save') toast('QR du Wi-Fi prêt.'); render(); return;
  }
  if (k === 'nb818') {
   if (op === 'go') { const r = N.res && N.res[+x]; if (r) openWaze(r.lat, r.lon); return; }
   if (op === 'mine') { N.mine = true; render(); return; }
   if (op === 'eau') { if (!(typeof A !== 'undefined' && A && A.openUrl && A.openUrl('https://baignades.sante.gouv.fr/'))) toast('Navigateur introuvable sur le poste.'); return; }
   if (op === 'r' || op === 'm') {
    const L = op === 'm' ? myPlaces() : (N.res || []), r = L[+y]; if (!r) return;
    if (x === 'go') { openWaze(r.lat, r.lon); return; }
    if (x === 'star') { const M = myPlaces(), i = M.findIndex(m => Math.abs(m.lat - r.lat) < 1e-5 && Math.abs(m.lon - r.lon) < 1e-5); if (i >= 0) M.splice(i, 1); else M.unshift({ name: r.name, lat: r.lat, lon: r.lon, oh: r.oh || '', kind: r.kind || '', info: r.info || '' }); store.set('lieux820', M.slice(0, 40)); render(); return; }
   }
   if (KINDS[op]) nearby(op); return;
  }
  return act0.apply(this, arguments);
 };
 function keepForm() { if (!P.edit || !document.getElementById('pl818')) return; P.edit.label = val('pl818'); P.edit.num = val('pn818'); P.edit.date = val('pd818'); P.edit.note = val('pt818'); }
 function openWaze(lat, lon) { const u = `https://waze.com/ul?ll=${lat},${lon}&navigate=yes`; if (!(typeof A !== 'undefined' && A && A.openUrl && A.openUrl(u))) toast('Waze introuvable'); }
 // Entrée de la recherche : Entrée = Chercher
 document.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || !ev.target || !ev.target.id) return; const m = { rq818: 'rd818:search', bq818: 'bk818:search', dq818: 'dp818:find', pin818: 'ap818:pin' }[ev.target.id]; if (m) { ev.preventDefault(); act(m); } });
 // Photo reçue pendant qu'on remplit un papier : elle est choisie toute seule.
 if (window.Transfer738 && Transfer738.onReceived) {
  const r0 = Transfer738.onReceived;
  Transfer738.onReceived = function (info) { const out = r0.apply(this, arguments); safe(() => { if (P.edit && info && /^(jpg|png)$/.test(info.type)) { P.edit.photo = String(info.name); Transfer738.close(); if (tab === 'outils') render(); } }); return out; };
 }
 // 8.29 : touche retour dans une appli = retour aux icônes.
 { const bk0 = window.onBackKey; window.onBackKey = function () { if (typeof tab !== 'undefined' && tab === 'outils' && S.sub !== 'home' && !safe(() => document.querySelector('#drawer.on,#settings.on'), null)) { S.sub = 'home'; render(); return; } return bk0 && bk0.apply(this, arguments); }; }
 window.Applis818 = { S, AU, R, COUNTRIES, GENRES, radioSearch, logo, B, D, N, P, subs, papers, stopAll, radios: RF, KINDS, nearby, addApp, play, playing, favs, rbGet, station, OKCODEC, openWaze, playerBar, myPlaces, redraw };
})();
