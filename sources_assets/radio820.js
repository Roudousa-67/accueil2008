/* 8.20 : radios.
   294 titre en cours (Radio France, clé gratuite) · 295 radio de la région · 416 radios du monde sur une carte ·
   488 glisser sur la musique pour changer de radio · 490 radio trafic 107.7 · 491 partager une radio (QR) ·
   493 même volume pour toutes les radios (niveau retenu par radio) · 494 radios qui ressemblent ·
   512 le passager choisit la radio depuis son téléphone · 538 taille des logos · 550 logo de la radio dans la musique. */
(() => {
 'use strict';
 const AP = window.Applis818; if (!AP || !AP.play) return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const LIST = [
  ['titre820', 'Titre en cours à la radio', 'Sur FIP, France Inter et les autres radios de Radio France : le morceau qui passe (clé gratuite Radio France).'],
  ['region820', 'Radio de la région', 'Quand tu changes de région, l’appli propose la radio locale (ici Alsace, ici Lorraine…).'],
  ['carte820', 'Radios sur une carte', 'Une carte : touche la France ou la Turquie, écoute ses radios.'],
  ['glisse820', 'Glisser pour changer de radio', 'Glisse sur la carte Musique de l’accueil pour passer à la radio favorite suivante.'],
  ['trafic820', 'Radio trafic 107.7', 'Sur l’autoroute, un appui pour écouter la radio d’info trafic.'],
  ['partage820', 'Partager une radio', 'Le QR d’une radio : un passager l’écoute sur son téléphone.'],
  ['volume820', 'Même volume pour toutes les radios', 'Chaque radio garde son niveau (dans l’appli, pas le volume du poste).'],
  ['pareil820', 'Radios qui ressemblent', 'Sous la radio en cours, 5 radios du même genre.'],
  ['passradio820', 'Le passager choisit la radio', 'Sur son téléphone (onglet Radio de la page des jeux), le passager lance une radio sur l’autoradio.'],
  ['logobar820', 'Logo de la radio dans la musique', 'Le logo et le nom de la radio de l’appli à la place de la pochette.']
 ];
 if (window.Try750) LIST.forEach(([id, l, d]) => Try750.register(id, l, d, '8.20'));
 const on = id => !window.Try750 || Try750.on(id);
 const e = s => esc(s);
 const AU = AP.AU, R = AP.R;
 const radioOn = () => AU.kind === 'radio' && AU.item && AP.playing();
 const chip = (p, a, t, sel) => `<button data-act="${a}" style="flex:none;min-height:46px;padding:0 14px;border-radius:23px;font-size:15.5px;font-weight:700;white-space:nowrap;background:${sel ? p.acc : p.card2};color:${sel ? p.onAcc || '#fff' : p.txt}">${t}</button>`;
 const card = (p, x) => `background:${p.card};border-radius:16px;padding:12px 14px;min-width:0;${x || ''}`;
 const okStream = s => /^https:\/\//.test(s.url_resolved || '') && AP.OKCODEC.test(s.codec || '') && !s.hls;
 const redraw = () => safe(() => AP.redraw());

 // ======================= 493. Niveau par radio =======================
 const VOL = () => store.get('radVol820', {}) || {};
 function applyVol() { if (!on('volume820') || !AU.el || AU.kind !== 'radio' || !AU.item) return; const v = VOL()[AU.item.url]; AU.el.volume = v != null ? Math.max(0.2, Math.min(1, v)) : 0.85; }
 safe(() => { const iv = setInterval(() => { if (AU.el) { AU.el.addEventListener('playing', applyVol); clearInterval(iv); } }, 1000); });
 function volStep(d) { if (!AU.item) return; const o = VOL(), v = Math.max(0.2, Math.min(1, Math.round(((o[AU.item.url] != null ? o[AU.item.url] : 0.85) + d) * 100) / 100)); o[AU.item.url] = v; store.set('radVol820', o); applyVol(); }

 // ======================= 294. Titre en cours (API Radio France) =======================
 const RFENUM = { fip: 'FIP', franceinter: 'FRANCEINTER', franceinfo: 'FRANCEINFO', franceculture: 'FRANCECULTURE', francemusique: 'FRANCEMUSIQUE', mouv: 'MOUV', fiprock: 'FIP_ROCK', fipjazz: 'FIP_JAZZ', fipgroove: 'FIP_GROOVE', fipelectro: 'FIP_ELECTRO' };
 const NOW = { url: '', t: '', at: 0, busy: false };
 const rfSlug = u => { const m = String(u || '').match(/radiofrance\.fr\/([a-z]+)-(?:midfi|hifi|lofi)/); return m && RFENUM[m[1]] ? m[1] : ''; };
 // 8.31 : titre en cours pour toutes les radios (pas seulement Radio France).
 // 1) API Radio France si la clé est là ; 2) titre glissé dans le flux (ICY, comme les autoradios) ;
 // 3) page d'état du serveur Icecast (status-json.xsl) ou Shoutcast (currentsong).
 const clean = t => String(t || '').replace(/\0+$/, '').replace(/\s+/g, ' ').trim().replace(/^[-–—\s]+|[-–—\s]+$/g, '').slice(0, 120);
 const junk = (t, it) => !t || /^(-|unknown|n\/?a|untitled|sans titre)$/i.test(t) || (it && t.toLowerCase() === String(it.name || '').toLowerCase());
 function decode(bytes) { try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (e) { return new TextDecoder('iso-8859-1').decode(bytes); } }
 function icyParse(txt) { const m = String(txt).match(/StreamTitle='((?:[^']|'(?!;))*)';/); return m ? m[1] : ''; }
 async function icyTitle(url) {   // lit seulement le début du flux (≈ 16 à 40 Ko) puis coupe
  const c = new AbortController(), to = setTimeout(() => c.abort(), 9000);
  try {
   const r = await fetch(url, { headers: { 'Icy-MetaData': '1' }, signal: c.signal, cache: 'no-store' });
   const mi = +(r.headers.get('icy-metaint') || 0); if (!r.ok || !mi || !r.body || mi > 131072) return '';
   const rd = r.body.getReader(); let buf = new Uint8Array(0), need = mi + 1;
   while (buf.length < need) {
    const { value, done } = await rd.read(); if (done) return '';
    const n = new Uint8Array(buf.length + value.length); n.set(buf); n.set(value, buf.length); buf = n;
    if (buf.length > mi && need === mi + 1) { const L = buf[mi] * 16; if (!L) return ''; need = mi + 1 + L; }
   }
   return clean(icyParse(decode(buf.subarray(mi + 1, need))));
  } catch (e) { return ''; } finally { clearTimeout(to); try { c.abort(); } catch (e) {} }
 }
 async function getAny(url) {   // fetch, sinon le module natif (pas de CORS)
  try { const c = new AbortController(), t = setTimeout(() => c.abort(), 7000); const r = await fetch(url, { signal: c.signal, cache: 'no-store' }); clearTimeout(t); if (r.ok) return await r.text(); } catch (e) {}
  const r = await http(url, 8000); return r && r.ok ? String(r.b || '') : '';
 }
 async function serverTitle(url) {
  let u; try { u = new URL(url); } catch (e) { return ''; }
  const base = u.protocol + '//' + u.host, mount = u.pathname.replace(/\/+$/, '');
  const j = await getAny(base + '/status-json.xsl').then(t => t && t.trim()[0] === '{' ? JSON.parse(t) : null).catch(() => null);
  if (j && j.icestats) {
   let src = j.icestats.source; src = Array.isArray(src) ? src : src ? [src] : [];
   const hit = src.find(x => String(x.listenurl || '').replace(/\/+$/, '').endsWith(mount)) || (src.length === 1 ? src[0] : null);
   const t = hit && (hit.title || [hit.artist, hit.title].filter(Boolean).join(' - ')); if (t) return clean(t);
  }
  if (/^\/(;|stream|$)/.test(mount + '/')) { const t = await getAny(base + '/currentsong?sid=1'); if (t && t.length < 300 && !/</.test(t)) return clean(t); }
  return '';
 }
 const NOWFAIL = {};   // radios sans titre : on réessaie moins souvent
 async function nowPlaying() {
  if (!on('titre820') || !radioOn() || NOW.busy) return;
  const it = AU.item, url = it.url, slug = rfSlug(url), key = store.get('rfKey820', '');
  if (NOW.url === url && Date.now() - NOW.at < (NOW.t ? 25000 : NOWFAIL[url] > 2 ? 180000 : 40000)) return;
  NOW.busy = true; let t = '';
  try {
   if (slug && key) {
    const q = `{ live(station: ${RFENUM[slug]}) { song { track { title mainArtists } } show { episode { title } } } }`;
    const j = await getJSON('https://openapi.radiofrance.fr/v1/graphql?x-token=' + encodeURIComponent(key) + '&query=' + encodeURIComponent(q), 12000);
    const L = j && j.data && j.data.live, tr = L && L.song && L.song.track, ep = L && L.show && L.show.episode;
    t = tr ? [tr.title, (tr.mainArtists || []).join(', ')].filter(Boolean).join(' — ') : ep && ep.title ? ep.title : '';
   }
   if (!t) t = await icyTitle(url);
   if (junk(t, it)) t = await serverTitle(url);
   if (junk(t, it)) t = '';
  } catch (err) { t = ''; }
  NOWFAIL[url] = t ? 0 : (NOWFAIL[url] || 0) + 1;
  if (AU.item && AU.item.url === url) { const ch = t !== NOW.t || NOW.url !== url; NOW.t = t; NOW.url = url; NOW.at = Date.now(); if (ch) { redraw(); paintBar(); safe(() => window.Radio825 && Radio825.show()); } }
  NOW.busy = false;
 }
 setInterval(nowPlaying, 10000);
 { const p0 = AP.play; AP.play = function (kind) { const r = p0.apply(this, arguments); if (kind === 'radio') { NOW.t = ''; NOW.url = ''; NOW.at = 0; setTimeout(nowPlaying, 2500); } return r; }; }

 // ======================= 295. Radio de la région =======================
 // Département (adresse du GPS) → nom de la radio locale de Radio France (« ici », ex-France Bleu).
 const LOCAL = { 'bas-rhin': 'Alsace', 'haut-rhin': 'Alsace', 'moselle': 'Lorraine', 'meurthe-et-moselle': 'Sud Lorraine', 'vosges': 'Sud Lorraine', 'meuse': 'Sud Lorraine', 'doubs': 'Besançon', 'territoire de belfort': 'Belfort-Montbéliard', 'haute-saône': 'Besançon', 'marne': 'Champagne-Ardenne', 'ardennes': 'Champagne-Ardenne', 'aube': 'Champagne-Ardenne', 'haute-marne': 'Champagne-Ardenne', 'côte-d’or': 'Bourgogne', "côte-d'or": 'Bourgogne', 'nord': 'Nord', 'pas-de-calais': 'Nord', 'paris': 'Paris', 'rhône': 'Isère', 'isère': 'Isère', 'bouches-du-rhône': 'Provence', 'var': 'Provence', 'alpes-maritimes': 'Azur', 'gironde': 'Gironde', 'haute-garonne': 'Occitanie', 'hérault': 'Hérault', 'loire-atlantique': 'Loire Océan', 'ille-et-vilaine': 'Armorique', 'finistère': 'Breizh Izel', 'savoie': 'Pays de Savoie', 'haute-savoie': 'Pays de Savoie' };
 const RG = { dept: '', res: null, busy: false, offered: '' };
 const dept = () => String(safe(() => geo47.dept, '') || '').trim();
 async function regionFind() {
  const d = dept(); if (!d || RG.busy) return; RG.busy = true; RG.dept = d;
  const name = LOCAL[d.toLowerCase()] || d;
  try {
   let L = [];
   for (const q of ['ici ' + name, 'France Bleu ' + name, name]) { const j = await AP.rbGet('/json/stations/search?limit=12&hidebroken=true&order=clickcount&reverse=true&countrycode=FR&name=' + encodeURIComponent(q)); L = (Array.isArray(j) ? j : []).filter(okStream); if (L.length) break; }
   RG.res = L.slice(0, 4).map(AP.station);
  } catch (err) { RG.res = []; }
  RG.busy = false; redraw();
 }
 setInterval(() => safe(() => { if (on('region820') && dept() && dept() !== RG.dept) regionFind(); }), 30000);

 // ======================= 490. Radio trafic 107.7 =======================
 const TF = { res: null, busy: false };
 async function trafficFind() {
  if (TF.busy) return; TF.busy = true; redraw();
  const out = [];
  for (const q of ['107.7', 'Radio Vinci Autoroutes', 'Autoroute Info', 'Sanef']) {
   try { const j = await AP.rbGet('/json/stations/search?limit=10&hidebroken=true&order=clickcount&reverse=true&countrycode=FR&name=' + encodeURIComponent(q)); (Array.isArray(j) ? j : []).filter(okStream).filter(s => /107[.,]7|vinci|autoroute|sanef|aprr/i.test(s.name || '')).forEach(s => { const r = AP.station(s); if (!out.some(x => x.url === r.url)) out.push(r); }); } catch (err) { /* suivant */ }
  }
  TF.res = out.slice(0, 6); TF.busy = false; redraw();
 }
 const onMotorway = () => safe(() => { const H = Highway738.state; return !!(H && H.next && Date.now() - (H.at || 0) < 120000); }, false);

 // ======================= 494. Radios qui ressemblent =======================
 const SIM = { url: '', res: null };
 async function similar() {
  if (!AU.item || SIM.url === AU.item.url) return; SIM.url = AU.item.url; SIM.res = null;
  const tag = String(AU.item.tags || '').replace(/[\u{1F1E6}-\u{1F1FF}]/gu, '').split(/[,\s]+/).map(x => x.trim()).filter(x => x.length > 2 && !/^radio$/i.test(x))[0];
  if (!tag) { SIM.res = []; return; }
  try { SIM.res = []; for (const cc of ['FR', 'TR']) { const j = await AP.rbGet('/json/stations/search?limit=20&hidebroken=true&order=clickcount&reverse=true&countrycode=' + cc + '&tag=' + encodeURIComponent(tag.toLowerCase())); SIM.res = SIM.res.concat((Array.isArray(j) ? j : []).filter(okStream).map(AP.station).filter(r => r.url !== AU.item.url && r.name && !SIM.res.some(z => z.url === r.url))); if (SIM.res.length >= 5) break; } SIM.res = SIM.res.slice(0, 5); SIM.tag = tag; }
  catch (err) { SIM.res = []; }
  redraw();
 }

 // ======================= 491. QR d'une radio =======================
 function shareQR(r) {
  const old = document.getElementById('rq820'); if (old) old.remove(); if (!r) return;
  const svg = safe(() => { const q = qrcode(0, 'M'); q.addData(r.url); q.make(); return q.createSvgTag({ cellSize: 7, margin: 0 }); }, '');
  const o = document.createElement('div'); o.id = 'rq820'; o.style.cssText = 'position:absolute;inset:0;z-index:80;background:#05080bf0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:#fff;text-align:center;padding:20px';
  o.innerHTML = `<div style="font-size:26px;font-weight:800">📻 ${e(r.name)}</div><div style="background:#fff;padding:16px;border-radius:16px">${svg}</div><div style="font-size:17px;max-width:620px">Le passager scanne : la radio s’ouvre dans le navigateur de son téléphone, avec ses écouteurs.</div><button data-act="rd820:qrx" style="height:56px;padding:0 26px;border-radius:14px;background:#ffffff22;color:#fff;font-size:18px;font-weight:700">Fermer</button>`;
  (document.getElementById('screen') || document.body).appendChild(o);
 }

 // ======================= 416. Carte des radios du monde =======================
 const WORLD = [['FR', 'France', 46.6, 2.4], ['TR', 'Turquie', 39, 35.2]];   // 8.33 : France et Turquie seulement
 let wmap = null;
 function mapHtml(p) { return `<div style="font-size:15px;color:${p.mut};margin:10px 0 8px">Touche un pays : ses radios les plus écoutées s’affichent dans l’annuaire.</div><div id="wmap820" style="height:440px;border-radius:16px;overflow:hidden;background:#aad3df"></div>`; }
 function mapMount() {
  const el = document.getElementById('wmap820'); if (!el) return; if (typeof L === 'undefined') { (typeof L !== 'undefined' ? Promise.resolve() : (window.Perf725 ? Perf725.script('assets/lib/leaflet.js') : Promise.reject())).then(mapMount, () => {}); return; }
  if (wmap && wmap.getContainer() === el) return; if (wmap) safe(() => wmap.remove());
  wmap = L.map(el, { zoomControl: true, attributionControl: true, worldCopyJump: true }).setView([30, 10], 2);
  if (window.Maps738) safe(() => Maps738.tiles(wmap, { traffic: false })); else L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(wmap);
  WORLD.forEach(([cc, n, la, lo]) => L.marker([la, lo], { icon: L.divIcon({ className: '', html: `<div style="transform:translate(-50%,-50%);background:#e0312bee;color:#fff;border-radius:16px;padding:6px 10px;font:700 14px Inter,sans-serif;white-space:nowrap;box-shadow:0 2px 6px #0006">${e(n)}</div>`, iconSize: [0, 0] }) }).addTo(wmap).on('click', () => act('rd820:cc:' + cc)));
 }

 // ======================= Ajouts dans la page Radios =======================
 function extraHtml(p) {
  const parts = [];
  if (AU.kind === 'radio' && AU.item) {
   const v = VOL()[AU.item.url], pct = Math.round((v != null ? v : 0.85) * 100);
   parts.push(`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:-4px 0 12px">${on('titre820') ? `<span style="${card(p, 'flex:1;min-width:240px;font-size:15.5px')}">🎵 ${NOW.t && NOW.url === AU.item.url ? e(NOW.t) : NOW.url === AU.item.url && !NOW.busy ? (rfSlug(AU.item.url) && !store.get('rfKey820', '') ? 'Titre inconnu : pour Radio France, ajoute ta clé ci-dessous.' : 'Cette radio n’envoie pas le titre en cours.') : 'Titre en cours : recherche…'}</span>` : ''}
    ${on('volume820') ? `<span style="display:flex;align-items:center;gap:6px">${chip(p, 'rd820:vol:-', '🔉 −')}<b style="min-width:54px;text-align:center">${pct} %</b>${chip(p, 'rd820:vol:+', '🔊 +')}</span>` : ''}${on('partage820') ? chip(p, 'rd820:qr', '📱 Partager (QR)') : ''}</div>`);
   if (on('pareil820')) { if (SIM.url !== AU.item.url) setTimeout(similar, 0); if (SIM.res && SIM.res.length) parts.push(`<div style="font-size:17px;font-weight:800;margin:4px 0 8px">Radios qui ressemblent${SIM.tag ? ' (' + e(SIM.tag) + ')' : ''}</div><div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:6px">${SIM.res.map((r, i) => `<button data-act="rd820:sim:${i}" style="${card(p, 'flex:none;display:flex;align-items:center;gap:10px;color:' + p.txt)}">${AP.logo(r, 36)}<b style="max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(r.name)}</b></button>`).join('')}</div>`); }
  }
  const quick = [];
  if (on('region820') && (RG.res || []).length) quick.push(...RG.res.slice(0, 2).map((r, i) => chip(p, 'rd820:reg:' + i, '📍 ' + e(r.name), AU.item && AU.item.url === r.url)));
  if (on('trafic820')) quick.push(chip(p, 'rd820:traffic', '🚧 Radio trafic 107.7', false));
  if (on('carte820')) quick.push(chip(p, 'rd820:map', R.view === 'map820' ? '✕ Fermer la carte' : '🗺️ Carte France / Turquie', R.view === 'map820'));
  if (quick.length) parts.push(`<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:6px">${quick.join('')}</div>`);
  if (TF.res && on('trafic820')) parts.push(`<div style="${card(p, 'margin-bottom:10px')}"><b>Radios trafic trouvées</b> <span style="color:${p.mut};font-size:14px">(choisis celle de ton réseau : Sanef à l’est et au nord, APRR, Vinci…)</span><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${TF.busy ? 'Recherche…' : TF.res.length ? TF.res.map((r, i) => chip(p, 'rd820:tf:' + i, '▶ ' + e(r.name))).join('') : 'Aucun flux trouvé dans l’annuaire. Le 107.7 reste sur la radio FM du poste.'}</div></div>`);
  return parts.join('');
 }
 function keyRow(p) {
  if (!on('titre820')) return '';
  const k = store.get('rfKey820', '');
  return `<div style="${card(p, 'margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap')}"><span style="flex:1;min-width:240px;font-size:14.5px">🎵 Titre en cours sur Radio France : clé gratuite sur developers.radiofrance.fr ${k ? '(enregistrée ✓)' : ''}</span><input id="rfk820" placeholder="Clé Radio France" style="height:46px;padding:0 12px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:16px;width:240px">${chip(p, 'rd820:key', 'Enregistrer', true)}</div>`;
 }
 const r0 = window.render;
 window.render = function () {
  const o = r0.apply(this, arguments);
  safe(() => {
   if (typeof tab === 'undefined' || tab !== 'outils' || AP.S.sub !== 'radio') return;
   const sc = document.querySelector('#screen .scroll'); if (!sc || sc.querySelector('[data-r820]')) return;
   const p = curP || palette(), box = document.createElement('div'); box.setAttribute('data-r820', ''); box.innerHTML = extraHtml(p);
   const bar = sc.querySelector('[data-act="au818:stop"]'), anchor = bar ? bar.closest('div[style*="border-radius:16px"]') : null;
   if (anchor && anchor.parentElement) anchor.insertAdjacentElement('afterend', box); else sc.insertAdjacentElement('afterbegin', box);
   if (R.view === 'map820') setTimeout(mapMount, 0); else { sc.insertAdjacentHTML('beforeend', keyRow(p)); wmap = null; }
  });
  safe(paintBar);
  return o;
 };

 // ======================= 538. Taille des logos (applis818 lit radLogo820) =======================
 // ======================= 550. Logo et nom de la radio dans la carte Musique =======================
 function radioSub(it) { return NOW.t && NOW.url === it.url ? '🎵 ' + NOW.t : String(it.sub || it.tags || '📻 En direct').split(',')[0]; }
 function paintBar() {
  if (!on('logobar820') || !radioOn()) return;
  const other = safe(() => media && media.playing && media.pkg && media.pkg !== 'fr.gtline.accueil2008', false); if (other) return;
  const it = AU.item;
  document.querySelectorAll('#screen [data-img="mArt"]').forEach(el => { if (it.logo) { if (el.getAttribute('src') !== it.logo) el.src = it.logo; el.style.display = 'block'; el.style.objectFit = 'contain'; el.style.background = '#fff'; } });
  document.querySelectorAll('#screen [data-k="mTitle"]').forEach(el => { if (el.textContent !== it.name) el.textContent = it.name; });
  const sub = radioSub(it);
  document.querySelectorAll('#screen [data-k="mArtist"]').forEach(el => { if (el.textContent !== sub) el.textContent = sub; });
  document.querySelectorAll('#screen [data-k="mApp"]').forEach(el => { if (el.textContent !== '📻 Radio') el.textContent = '📻 Radio'; });
 }
 setInterval(() => safe(paintBar), 2000);

 // ======================= 488. Glisser sur la carte Musique =======================
 let sx = null, sy = 0, sEl = null;
 const musicCard = t => { let n = t && t.nodeType === 1 ? t : t && t.parentElement; while (n && n.id !== 'screen') { if (n.querySelector && n.querySelector('[data-k="mTitle"]') && n.querySelector('[data-act="mPlay"]')) return n; n = n.parentElement; } return null; };
 document.addEventListener('touchstart', ev => { if (!on('glisse820')) return; const t = ev.touches && ev.touches[0]; sEl = t ? musicCard(ev.target) : null; if (sEl) { sx = t.clientX; sy = t.clientY; } else sx = null; }, { passive: true });
 document.addEventListener('touchend', ev => {
  if (sx == null || !sEl) return; const t = ev.changedTouches && ev.changedTouches[0]; if (!t) return;
  const dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) < 90 || Math.abs(dy) > 60) return;
  const F = AP.favs(); if (!F.length) { toast('Ajoute des radios favorites (Applis › Radios) pour glisser de l’une à l’autre.'); return; }
  const other = safe(() => media && media.playing && media.pkg && media.pkg !== 'fr.gtline.accueil2008', false); if (other && !radioOn()) return;   // Spotify, etc. : le glissé ne fait rien
  const i = AU.item ? F.findIndex(r => r.url === AU.item.url) : -1, j = ((i < 0 ? (dx < 0 ? -1 : 0) : i) + (dx < 0 ? 1 : -1) + F.length) % F.length;
  AP.play('radio', F[j], F[j].url); toast('📻 ' + F[j].name); setTimeout(paintBar, 300);
 }, { passive: true });

 // ======================= 512. Le passager choisit la radio =======================
 if (window.Jeux800Phone) {
  const m0 = Jeux800Phone.onMessage;
  Jeux800Phone.onMessage = function (d, name) {
   safe(() => {
    if (!d || !d.radio || !on('passradio820')) return;
    const r = d.radio, url = String(r.url || ''); if (!/^https:\/\//.test(url)) return;
    const it = { name: String(r.name || 'Radio').replace(/[<>]/g, '').slice(0, 60), url, logo: /^https:\/\//.test(r.logo || '') ? String(r.logo) : '', tags: String(r.tags || '').replace(/[<>]/g, '').slice(0, 60), kbps: +r.kbps || 128 };
    const locked = !!store.get('remoteLock805', false) || store.get('remote805', true) === false;
    if (locked) { toast('🔒 ' + name + ' voudrait écouter ' + it.name + ' (télécommande verrouillée)'); return; }
    AP.play('radio', it, it.url); toast('📻 ' + name + ' a lancé ' + it.name); setTimeout(paintBar, 300);
   });
   return m0.apply(this, arguments);
  };
 }

 // ======================= Cloche : radio de la région, radio trafic =======================
 if (typeof window.brfRows === 'function') {
  const b0 = window.brfRows;
  window.brfRows = function () {
   const out = b0.apply(this, arguments);
   safe(() => { if (on('region820') && (RG.res || []).length && !(AU.item && RG.res.some(r => r.url === AU.item.url))) out.push({ k: 'reg' + RG.dept, tone: 'info', ic: '📻', t: 'Radio locale : ' + RG.res[0].name, s: 'Tu roules dans : ' + RG.dept, b: [['rd820:reg:0', '▶ Écouter']] }); });
   safe(() => { if (on('trafic820') && onMotorway()) out.push({ k: 'traf', tone: 'info', ic: '🚧', t: 'Radio trafic 107.7', s: 'Infos trafic de l’autoroute', b: [['rd820:traffic', '▶ Écouter']] }); });
   return out;
  };
 }

 // ======================= Actions =======================
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a !== 'string' || !a.startsWith('rd820:')) return act0.apply(this, arguments);
  const [, op, x] = a.split(':');
  const goRadio = () => { tab = 'outils'; AP.S.sub = 'radio'; };
  if (op === 'vol') { volStep(x === '+' ? 0.05 : -0.05); render(); return; }
  if (op === 'qr') { shareQR(AU.item); return; }
  if (op === 'qrx') { shareQR(null); return; }
  if (op === 'sim') { const r = SIM.res && SIM.res[+x]; if (r) AP.play('radio', r, r.url); return; }
  if (op === 'reg') { const r = RG.res && RG.res[+x]; if (r) { AP.play('radio', r, r.url); toast('📻 ' + r.name); } return; }
  if (op === 'traffic') { goRadio(); if (TF.res && TF.res.length === 1) AP.play('radio', TF.res[0], TF.res[0].url); else if (!TF.res) trafficFind(); render(); return; }
  if (op === 'tf') { const r = TF.res && TF.res[+x]; if (r) AP.play('radio', r, r.url); return; }
  if (op === 'map') { goRadio(); R.view = R.view === 'map820' ? 'annu' : 'map820'; render(); return; }
  if (op === 'cc') { R.view = 'annu'; R.cc = x; R.q = ''; R.g = ''; AP.radioSearch(true); return; }
  if (op === 'key') { const el = document.getElementById('rfk820'); store.set('rfKey820', el ? String(el.value || '').trim() : ''); NOW.at = 0; toast('Clé Radio France enregistrée.'); render(); setTimeout(nowPlaying, 100); return; }
  return act0.apply(this, arguments);
 };
 window.Radio820 = { radioSub, icyTitle, serverTitle, icyParse, mapHtml, mapMount, LOCAL, RG, regionFind, TF, trafficFind, SIM, similar, NOW, nowPlaying, rfSlug, VOL, volStep, applyVol, paintBar, shareQR, WORLD };
})();
