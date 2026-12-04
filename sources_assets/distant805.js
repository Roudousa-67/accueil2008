/* 8.05 (3/3) : télécommande musique des passagers, cartes 3D hors ligne (mode OpenStreetMap), import par QR
   (thème, fond d'écran, contacts favoris) et contacts favoris sur l'icône téléphone. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const NV = () => window.Nouveau805;
 const N = () => window.Extra805Native || null;
 const nj = (f, d) => safe(() => JSON.parse(f()), d);
 const P = () => safe(() => curP, null) || palette();
 const acts = {};
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string') { const m = a.match(/^([a-z]+805):(.*)$/); if (m && acts[m[1]]) { safe(() => acts[m[1]](m[2])); return; } }
  return act0.apply(this, arguments);
 };
 const after = [];
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); after.forEach(f => safe(f)); return o; };
 const post = o => safe(() => window.CarPost805 && CarPost805(o), false);

 // ======================= Télécommande musique des passagers =======================
 const R = { last: {}, lastAny: 0, sent: '', sentAt: 0 };
 const rOn = () => store.get('remote805', true) !== false;
 const locked = () => !!store.get('remoteLock805', false);
 const cap = () => Math.max(20, Math.min(100, Number(store.get('remoteCap805', 70)) || 70));
 const LABEL = { next: 'chanson suivante', prev: 'chanson précédente', toggle: 'lecture / pause', 'vol+': 'plus fort', 'vol-': 'moins fort' };
 function state() { const m = safe(() => media, null); return { type: 'now', title: m && m.title || '', artist: m && m.artist || '', playing: !!(m && m.playing), locked: locked() || !rOn() }; }
 function pushState(force) {
  const s = state(), key = JSON.stringify(s);
  if (!force && (key === R.sent || Date.now() - R.sentAt < 4000)) return;
  if (post(s)) { R.sent = key; R.sentAt = Date.now(); }
 }
 setInterval(() => safe(() => { if (Date.now() - R.lastAny < 4 * 3600000 || safe(() => window.Voyage805 && Voyage805.phoneTopic(), '')) pushState(false); }), 5000);
 function remote(d, name) {
  const cmd = String(d.cmd || ''); if (!LABEL[cmd] && cmd !== 'hello') return;
  R.lastAny = Date.now();
  if (cmd === 'hello') { pushState(true); return; }
  if (!rOn() || locked()) { pushState(true); safe(() => toast('🔒 ' + name + ' voudrait : ' + LABEL[cmd] + ' (télécommande verrouillée)')); return; }
  if (Date.now() - (R.last[name] || 0) < 1200) return; R.last[name] = Date.now();
  if (cmd === 'next' || cmd === 'prev') safe(() => A.media(cmd));
  else if (cmd === 'toggle') { const pl = safe(() => media.playing, false); safe(() => A.media(pl ? 'pause' : 'play')); safe(() => { if (media) media.playing = !pl; }); }
  else { const n = N(); const r = n && n.volume ? nj(() => n.volume(cmd === 'vol+' ? 1 : -1, cap()), null) : null;
   if (!r) { safe(() => toast('Volume à distance : Pas disponible : pour garder l’écran noir de Waze, le module Android reste celui de la 7.66.')); return; }
   if (cmd === 'vol+' && r.vol >= r.cap) { safe(() => toast('🎛 ' + name + ' : volume au maximum autorisé (' + cap() + ' %)')); pushState(true); return; } }
  safe(() => toast('🎛 ' + name + ' : ' + LABEL[cmd]));
  setTimeout(() => pushState(true), 1500);
 }
 if (window.Jeux800Phone) { const om = Jeux800Phone.onMessage; Jeux800Phone.onMessage = function (d, name) { if (d && d.cmd) { safe(() => remote(d, name)); return; } return om.apply(this, arguments); }; }
 acts.rem805 = a => {
  if (a === 'lock') { store.set('remoteLock805', !locked()); toast(locked() ? '🔒 Télécommande des passagers verrouillée' : '🔓 Télécommande des passagers ouverte'); pushState(true); render(); return; }
  if (a === 'on') { store.set('remote805', !rOn()); pushState(true); render(); return; }
  if (a.startsWith('cap:')) { store.set('remoteCap805', +a.slice(4)); render(); return; }
  if (a === 'qr') { safe(() => { tab = 'games'; Games751.G.sub = 'phone'; }); render(); }
 };
 after.push(() => {   // 🔒 à côté des boutons de musique, seulement quand des téléphones sont reliés
  if (typeof tab === 'undefined' || tab !== 'home' || !rOn()) return;
  if (!(Date.now() - R.lastAny < 4 * 3600000 || safe(() => Voyage805.phoneTopic(), ''))) return;
  const nx = document.querySelector('#screen button[data-act="mNext"]'); if (!nx || nx.parentNode.querySelector('[data-lock805r]')) return;
  const s = nx.getBoundingClientRect().width || 46;
  nx.insertAdjacentHTML('afterend', `<button data-lock805r data-act="rem805:lock" aria-label="Verrouiller la télécommande des passagers" style="width:${Math.round(s * .78)}px;height:${Math.round(s * .78)}px;border-radius:50%;background:${locked() ? '#FF453A' : '#0006'};color:#fff;font-size:${Math.round(s * .36)}px;display:flex;align-items:center;justify-content:center;border:1px solid #fff3;flex:none">${locked() ? '🔒' : '🔓'}</button>`);
 });
 safe(() => NV().addPage('Widgets', 'Télécommande des passagers', p => setRow(p, 'Télécommande des passagers', 'Sur la page des jeux (Jeux › Sur les téléphones), l’onglet « Télécommande » permet de passer la chanson, mettre en pause et régler le volume.', togBtn(p, 'rem805:on', rOn()))
  + setRow(p, 'Volume maximum pour les passagers', 'Ils ne peuvent pas monter au-dessus.', [50, 60, 70, 80, 100].map(v => chipBtn(p, 'rem805:cap:' + v, v + ' %', cap() === v)).join(''))
  + setRow(p, 'Verrouiller tout de suite', 'Aussi avec le 🔒 à côté des boutons de musique de l’accueil.', togBtn(p, 'rem805:lock', locked()))
  + setRow(p, 'QR pour les téléphones', '', chipBtn(p, 'rem805:qr', 'Ouvrir', true))));

 // ======================= Cartes 3D hors ligne (OpenStreetMap / OpenFreeMap) =======================
 // Mapbox interdit de garder ses cartes : hors ligne seulement en mode OpenStreetMap (MapLibre).
 const DB = 'a08maps805', ST = 'tiles';
 let dbp = null;
 const db = () => dbp || (dbp = new Promise((res, rej) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }));
 const tx = (mode, f) => db().then(d => new Promise((res, rej) => { const t = d.transaction(ST, mode), s = t.objectStore(ST); const out = f(s); t.oncomplete = () => res(out && 'result' in out ? out.result : out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }));
 const idbGet = k => tx('readonly', s => s.get(k)).catch(() => null);
 const idbPut = (k, v) => tx('readwrite', s => { s.put(v, k); }).catch(() => null);
 const meta = () => Object.assign({ n: 0, bytes: 0, auto: true, region: '', done: 0, total: 0, at: 0 }, store.get('maps805', {}));
 const setMeta = m => store.set('maps805', m);
 const OFM = /^https:\/\/tiles\.openfreemap\.org\//;
 const L = { patched: false, run: null };
 async function handler(params, abort) {
  const url = 'https://' + params.url.replace(/^o805:\/\//, '');
  const hit = await idbGet(url);
  let buf = hit && hit.b;
  if (!buf) {
   const r = await fetch(url, { signal: abort && abort.signal });
   if (!r.ok) throw new Error('HTTP ' + r.status);
   buf = await r.arrayBuffer();
   const m = meta(); if (m.auto && m.bytes < 600 * 1048576) { idbPut(url, { b: buf, t: Date.now() }); m.n++; m.bytes += buf.byteLength; setMeta(m); }
  }
  if (params.type === 'json') return { data: JSON.parse(new TextDecoder().decode(buf)) };
  if (params.type === 'string') return { data: new TextDecoder().decode(buf) };
  return { data: buf };
 }
 function patch() {
  const ml = window.maplibregl; if (!ml || ml.__o805) return;
  ml.__o805 = true; L.patched = true;
  safe(() => ml.addProtocol('o805', handler));
  const M0 = ml.Map;
  ml.Map = class extends M0 { constructor(o) { const tr = o && o.transformRequest; super(Object.assign({}, o, { transformRequest: (url, type) => { const r = tr ? tr(url, type) : null; const u = r && r.url || url; return OFM.test(u) && store.get('mapsOn805', true) !== false ? Object.assign({}, r || {}, { url: 'o805://' + u.slice(8) }) : r || { url }; } })); } };
 }
 if (window.Perf725 && Perf725.script) { const s0 = Perf725.script; Perf725.script = function (u) { const r = s0.apply(this, arguments); return /maplibre/.test(String(u)) && r && r.then ? r.then(x => { safe(patch); return x; }) : r; }; }
 setInterval(() => safe(patch), 3000); safe(patch);
 // Tuiles d'une zone (z 6 à 14 ; la vue 3D agrandit le niveau 14).
 const lon2x = (lo, z) => Math.floor((lo + 180) / 360 * 2 ** z);
 const lat2y = (la, z) => { const r = la * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z); };
 function zone(kind) {
  if (kind === 'alsace') return { s: 47.42, n: 49.08, w: 6.84, e: 8.24, label: 'toute l’Alsace' };
  const h = safe(() => Voyage805.home(), null) || safe(() => ({ lat: loc.lat, lon: loc.lon }), null) || { lat: 48.58, lon: 7.75 };
  const dl = 30 / 111, dn = 30 / (111 * Math.cos(h.lat * Math.PI / 180));
  return { s: h.lat - dl, n: h.lat + dl, w: h.lon - dn, e: h.lon + dn, label: '30 km autour de chez toi' };
 }
 function tileList(z0, z1, b) { const out = []; for (let z = z0; z <= z1; z++) { const x0 = lon2x(b.w, z), x1 = lon2x(b.e, z), y0 = lat2y(b.n, z), y1 = lat2y(b.s, z); for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) out.push([z, x, y]); } return out; }
 const estimate = kind => { const n = tileList(6, 14, zone(kind)).length; return { n, mo: Math.round(n * 38 / 1024) }; };
 const wifi = () => { const n = N(); if (!n || !n.net) return null; const r = nj(() => n.net(), null); return r && r.ok ? r.wifi : null; };
 async function getBuf(url) { const hit = await idbGet(url); if (hit) return { buf: hit.b, cached: true }; const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); const b = await r.arrayBuffer(); await idbPut(url, { b, t: Date.now(), keep: 1 }); return { buf: b, cached: false }; }
 async function download(kind) {
  if (L.run) return;
  const w = wifi(); if (w === false) { toast('Pas en Wi-Fi : le téléchargement des cartes attend le Wi-Fi (pour ne pas vider ta 4G).'); return; }
  const run = L.run = { kind, done: 0, total: 0, err: 0, stop: false, started: Date.now() }; render();
  try {
   const style = JSON.parse(new TextDecoder().decode((await getBuf('https://tiles.openfreemap.org/styles/liberty')).buf));
   const extra = [];
   if (style.sprite) { const sp = Array.isArray(style.sprite) ? style.sprite.map(x => x.url) : [style.sprite]; sp.forEach(u => ['.json', '.png', '@2x.json', '@2x.png'].forEach(x => extra.push(u + x))); }
   const fonts = new Set(); (style.layers || []).forEach(l => { const f = l.layout && l.layout['text-font']; if (Array.isArray(f) && f.every(x => typeof x === 'string')) fonts.add(f.join(',')); });
   if (style.glyphs) fonts.forEach(f => ['0-255', '256-511', '8192-8447'].forEach(r => extra.push(style.glyphs.replace('{fontstack}', encodeURIComponent(f)).replace('{range}', r))));
   const vec = Object.values(style.sources || {}).find(s => s.type === 'vector' && s.url && OFM.test(s.url)); if (!vec) throw new Error('source introuvable');
   const tj = JSON.parse(new TextDecoder().decode((await getBuf(vec.url)).buf)), tpl = tj.tiles && tj.tiles[0]; if (!tpl) throw new Error('modèle de tuiles introuvable');
   const tiles = tileList(6, Math.min(14, tj.maxzoom || 14), zone(kind)).map(([z, x, y]) => tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y));
   const all = extra.concat(tiles); run.total = all.length; let i = 0, bytes = 0;
   const worker = async () => { while (!run.stop && i < all.length) { const u = all[i++]; try { const r = await getBuf(u); if (!r.cached) { bytes += r.buf.byteLength; await new Promise(z => setTimeout(z, 40)); } } catch (e) { run.err++; } run.done++; if (run.done % 50 === 0) { if (wifi() === false) { run.stop = true; run.why = 'Wi-Fi perdu'; } if (tab === 'settings') render(); } } };
   await Promise.all([worker(), worker(), worker(), worker()]);
   const m = meta(); m.region = kind; m.done = run.done; m.total = run.total; m.at = Date.now(); m.bytes += bytes; m.n += run.done; setMeta(m);
   toast(run.stop ? 'Téléchargement des cartes arrêté (' + (run.why || 'à ta demande') + '). Relance-le pour continuer.' : '🗺 Cartes hors ligne prêtes : ' + zone(kind).label + '.');
  } catch (e) { toast('Cartes hors ligne : ' + String(e && e.message || e).slice(0, 100)); }
  finally { L.run = null; render(); }
 }
 async function clearMaps() { await tx('readwrite', s => { s.clear(); }).catch(() => null); const m = meta(); Object.assign(m, { n: 0, bytes: 0, region: '', done: 0, total: 0 }); setMeta(m); toast('Cartes hors ligne effacées.'); render(); }
 acts.map805 = a => {
  if (a === 'alsace' || a === 'autour') { download(a); return; }
  if (a === 'stop') { if (L.run) { L.run.stop = true; L.run.why = 'à ta demande'; } return; }
  if (a === 'clear') { clearMaps(); return; }
  if (a === 'auto') { const m = meta(); m.auto = !m.auto; setMeta(m); render(); return; }
  if (a === 'on') { store.set('mapsOn805', store.get('mapsOn805', true) === false); toast('Prend effet au prochain affichage de la vue 3D.'); render(); }
 };
 const mo = b => b >= 1073741824 ? (b / 1073741824).toFixed(1).replace('.', ',') + ' Go' : Math.round(b / 1048576) + ' Mo';
 safe(() => NV().addPage('Widgets', 'Cartes hors ligne', p => {
  const m = meta(), mb = safe(() => View3D793.engineWanted(), '') === 'mapbox', r = L.run, ea = estimate('alsace'), ez = estimate('autour'), w = wifi();
  return (mb ? setRow(p, '⚠ Vue 3D en mode Mapbox', 'Mapbox interdit de garder ses cartes. Le hors ligne marche seulement en mode OpenStreetMap (Widget route › Vue et taille).', '') : '')
   + setRow(p, 'Cartes 3D hors ligne', 'La vue 3D s’affiche même dans les zones sans réseau, avec les cartes gardées sur l’autoradio.', togBtn(p, 'map805:on', store.get('mapsOn805', true) !== false))
   + setRow(p, 'Garder les cartes déjà vues', 'Chaque coin où tu passes reste en mémoire (600 Mo au plus).', togBtn(p, 'map805:auto', m.auto))
   + setRow(p, 'Sur l’autoradio', m.n ? `${m.n.toLocaleString('fr-FR')} morceaux de carte · ${mo(m.bytes)}${m.region ? ' · ' + zone(m.region).label + (m.done < m.total ? ' (incomplet)' : '') : ''}` : 'Rien pour l’instant.', m.n ? chipBtn(p, 'map805:clear', 'Effacer') : '')
   + (r ? setRow(p, 'Téléchargement en cours', `${r.done.toLocaleString('fr-FR')} / ${r.total.toLocaleString('fr-FR')}${r.err ? ' · ' + r.err + ' erreurs' : ''}`, chipBtn(p, 'map805:stop', 'Arrêter'))
    : setRow(p, 'Télécharger (en Wi-Fi seulement)', (w === false ? '⚠ Pas en Wi-Fi en ce moment. ' : w === null ? 'Le poste ne dit pas s’il est en Wi-Fi : vérifie avant de lancer. ' : '') + `30 km autour de chez toi : environ ${ez.mo} Mo. Toute l’Alsace : environ ${ea.mo} Mo. Les cartes viennent d’OpenFreeMap (OpenStreetMap).`, chipBtn(p, 'map805:autour', '30 km autour', true) + chipBtn(p, 'map805:alsace', 'Toute l’Alsace')))
   + setRow(p, 'Ta 4G ce mois-ci', 'Réglages › Système › Stockage et nettoyage.', '');
 }));

 // ======================= Import par QR : thème, fond d'écran, contacts favoris =======================
 const favs = () => store.get('favContacts805', []);
 function handle(b) {
  if (!b || b.app !== 'accueil2008' || b.type !== 'theme805') return false;
  const done = [];
  if (b.acc && /^#[0-9a-fA-F]{6}$/.test(b.acc)) { safe(() => act('acc:' + b.acc)); done.push('couleur'); }
  if (b.wall && /^data:image\/(jpeg|png|webp);base64,/.test(b.wall)) { safe(() => fetch(b.wall).then(r => r.blob()).then(bl => importWallPhoto(bl))); done.push('fond d’écran'); }
  if (Array.isArray(b.contacts) && b.contacts.length) { const l = b.contacts.map(c => ({ name: String(c.name || '').slice(0, 40), tel: String(c.tel || '').replace(/[^\d+]/g, '').slice(0, 20) })).filter(c => c.name && c.tel.length >= 4).slice(0, 8); if (l.length) { store.set('favContacts805', l); done.push(l.length + ' contact' + (l.length > 1 ? 's' : '')); } }
  safe(() => Transfer738.close());
  toast(done.length ? '📱 Reçu du téléphone : ' + done.join(', ') + '.' : 'Rien à importer dans ce fichier.');
  setTimeout(() => safe(render), 800); return true;
 }
 window.Import805 = { handle, handleFile: () => false, favs };
 acts.imp805 = a => {
  if (a === 'qr') { safe(() => Transfer738.open('theme')); setTimeout(() => safe(() => { const h = document.querySelector('[data-transfer738] h2'); if (h) h.textContent = 'Thème, fond et contacts depuis le téléphone'; }), 0); return; }
  if (a.startsWith('del:')) { const l = favs(); l.splice(+a.slice(4), 1); store.set('favContacts805', l); render(); return; }
  if (a.startsWith('call:')) { const c = favs()[+a.slice(5)]; closeFav(); if (c && !(A && A.openUrl('tel:' + c.tel))) toast('Appel impossible depuis l’autoradio : compose ' + c.tel + ' sur le téléphone.'); return; }
  if (a === 'phone') { closeFav(); launch0(PHONE_ITEM); return; }
  if (a === 'close') closeFav();
 };
 safe(() => NV().addPage('Accueil et affichage', 'Importer thème et contacts', p => { const l = favs();
  return setRow(p, 'Importer depuis le téléphone', 'Scanne le QR : sur ton téléphone, choisis une couleur, une photo de fond et tes contacts favoris, puis envoie. Ça passe par la 4G, pas besoin de câble.', chipBtn(p, 'imp805:qr', 'Afficher le QR', true))
   + setRow(p, 'Contacts favoris', l.length ? 'Ils apparaissent quand tu touches l’icône Téléphone de l’accueil.' : 'Aucun pour l’instant.', '')
   + l.map((c, i) => setRow(p, '📞 ' + esc(c.name), esc(c.tel), chipBtn(p, 'imp805:del:' + i, 'Retirer'))).join(''); }));
 // Icône Téléphone : les favoris d'abord, s'il y en a.
 let PHONE_ITEM = null;
 const launch0 = window.launchDock;
 if (typeof launch0 === 'function') window.launchDock = function (item) {
  if (item && item.id === 'phone' && favs().length && !document.querySelector('[data-fav805]')) { PHONE_ITEM = item; openFav(); return; }
  return launch0.apply(this, arguments);
 };
 function closeFav() { document.querySelectorAll('[data-fav805]').forEach(e => e.remove()); }
 function openFav() {
  const p = P(), s = document.getElementById('screen'); if (!s) return;
  s.insertAdjacentHTML('beforeend', `<div data-fav805 data-act="imp805:close" style="position:absolute;inset:0;z-index:4100;background:#0009;display:flex;align-items:center;justify-content:center"><div style="width:520px;background:${hex7(p.card)};color:${p.txt};border-radius:22px;padding:20px;font-family:Inter,sans-serif"><div style="font-size:22px;font-weight:800;margin-bottom:10px">📞 Appeler</div>${favs().map((c, i) => `<button data-act="imp805:call:${i}" style="display:flex;width:100%;align-items:center;gap:14px;padding:12px;border-radius:14px;background:${p.card2};color:inherit;margin-bottom:8px;text-align:left"><div style="width:44px;height:44px;border-radius:50%;background:${p.acc};color:${p.onAcc};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px">${esc(c.name[0].toUpperCase())}</div><div><div style="font-size:18px;font-weight:700">${esc(c.name)}</div><div style="font-size:13px;color:${p.mut}">${esc(c.tel)}</div></div></button>`).join('')}<div style="display:flex;gap:10px;margin-top:6px">${chipBtn(p, 'imp805:phone', 'Ouvrir le téléphone')}${chipBtn(p, 'imp805:close', 'Fermer')}</div></div></div>`);
 }

 window.Distant805 = { R, remote, state, pushState, patch, handler, zone, tileList, estimate, download, clearMaps, meta, L, handle, openFav };
})();
