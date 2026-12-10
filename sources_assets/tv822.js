/* 8.22 : onglet « TV », une vraie appli IPTV.
   Plusieurs listes (compte Xtream : serveur + identifiant + mot de passe, ou lien M3U), à ajouter, modifier, supprimer.
   Direct, Films et Séries (saisons, épisodes), catégories à choisir, cacher et ranger, chaînes à cacher, favoris à ranger,
   recherche, reprise des films et épisodes là où tu t'étais arrêté.
   Le lecteur est celui de la 8.20 (Iptv820) : image coupée en roulant (son seul), petite fenêtre, format, qualité. */
(() => {
 'use strict';
 const IP = window.Iptv820; if (!IP) return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('tv822', 'Onglet TV (IPTV)', 'Un onglet TV en haut : tes listes IPTV (Xtream ou M3U), direct, films, séries, favoris. Image seulement à l’arrêt.', '8.22');
 const on = () => !window.Try750 || Try750.on('tv822');
 if (on() && typeof TABS !== 'undefined' && !TABS.some(t => t[0] === 'tv')) { const i = TABS.findIndex(t => t[0] === 'outils'); TABS.splice(i < 0 ? TABS.length : i + 1, 0, ['tv', 'TV']); }
 const e = s => esc(s);
 const enc = encodeURIComponent;
 const box = (p, x) => `background:${p.card};border-radius:14px;min-width:0;${x || ''}`;
 const btn = (p, a, t, main, x) => `<button data-act="${a}" style="min-height:48px;padding:0 16px;border-radius:12px;font-size:16px;font-weight:700;white-space:nowrap;${main ? `background:${p.acc};color:${p.onAcc || '#fff'}` : `background:${p.card2};color:${p.txt}`};${x || ''}">${t}</button>`;
 const mini = (p, a, t, x) => `<button data-act="${a}" style="flex:none;width:40px;height:40px;border-radius:10px;background:${p.card2};color:${p.txt};font-size:17px;font-weight:700;${x || ''}">${t}</button>`;
 const inp = p => `height:50px;padding:0 14px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:17px;min-width:0;width:100%`;
 const val = id => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
 const TYPES = [['live', '📺 Direct'], ['vod', '🎬 Films'], ['series', '🍿 Séries']];

 // ======================= Listes =======================
 const lists = () => store.get('tvLists822', []) || [];
 const activeId = () => { const L = lists(), a = store.get('tvActive822', ''); return L.some(l => l.id === a) ? a : (L[0] || {}).id || ''; };
 const curList = () => lists().find(l => l.id === activeId()) || null;
 safe(() => { if (lists().length) return; const c = IP.conf(); if (c.m3u || c.srv) store.set('tvLists822', [{ id: 'l1', name: 'Ma liste', type: c.mode === 'xtream' ? 'xtream' : 'm3u', srv: c.srv, user: c.user, pass: c.pass, m3u: c.m3u, epg: c.epg }]); });
 const prefsKey = () => 'tvPrefs822_' + activeId();
 const P0 = () => ({ hid: { live: [], vod: [], series: [] }, ord: { live: [], vod: [], series: [] }, hideCh: [], fav: { live: [], vod: [], series: [] }, res: {} });
 const P = () => { const o = Object.assign(P0(), store.get(prefsKey(), {}) || {}); ['hid', 'ord', 'fav'].forEach(k => { o[k] = Object.assign(P0()[k], o[k] || {}); }); return o; };
 const saveP = o => store.set(prefsKey(), o);

 // ======================= Chargement =======================
 const D = { id: null, busy: {}, err: {}, acct: null, acctErr: '', cats: {}, items: {}, ep: {}, epBusy: false };
 const reset = () => { D.id = activeId(); D.busy = {}; D.err = {}; D.acct = null; D.acctErr = ''; D.cats = {}; D.items = {}; D.ep = {}; };
 const base = l => String(l.srv || '').trim().replace(/\/+$/, '').replace(/\/player_api\.php.*$/, '');
 const api = (l, action, extra) => base(l) + '/player_api.php?username=' + enc(l.user) + '&password=' + enc(l.pass) + (action ? '&action=' + action : '') + (extra || '');
 async function getJ(u) { try { return await getJSON(u, 120000); } catch (err) { const r = await fetch(u); if (!r.ok) throw err; return r.json(); } }
 async function getT(u) { try { const r = await fetch(u); if (r.ok) return await r.text(); } catch (err) { /* CORS : module natif */ } const r = await http(u, 120000); if (!r || !r.ok) throw new Error('injoignable'); return String(r.b || ''); }
 const redraw = () => { if (typeof tab !== 'undefined' && tab === 'tv') safe(() => render()); };
 const ACTIONS = { live: ['get_live_categories', 'get_live_streams'], vod: ['get_vod_categories', 'get_vod_streams'], series: ['get_series_categories', 'get_series'] };
 const SE = /\bS(\d{1,2})\s*E(\d{1,3})\b/i;
 function fromM3U(txt) {
  const all = IP.parseM3U(txt), out = { live: [], vod: [], series: [] }, cats = { live: new Map(), vod: new Map(), series: new Map() }, ep = {};
  all.forEach((c, i) => {
   const t = /\/series\//i.test(c.url) || SE.test(c.name) ? 'series' : /\/movie\//i.test(c.url) || /\.(mp4|mkv|avi|mov)(\?|$)/i.test(c.url) ? 'vod' : 'live';
   const g = c.grp || 'Sans catégorie'; cats[t].set(g, g);
   if (t !== 'series') { out[t].push({ k: t + ':' + i, t, id: String(i), name: c.name, logo: c.logo, cat: g, url: c.url, epg: c.id }); return; }
   const m = c.name.match(SE), sn = c.name.replace(SE, '').replace(/[\s\-–:|]+$/, '').trim() || c.name, k = 'series:' + sn;
   if (!ep[k]) { ep[k] = { seasons: {} }; out.series.push({ k, t, id: sn, name: sn, logo: c.logo, cat: g }); }
   const s = m ? +m[1] : 1; (ep[k].seasons[s] = ep[k].seasons[s] || []).push({ id: 'm' + i, n: m ? +m[2] : ep[k].seasons[s].length + 1, title: c.name, url: c.url });
  });
  Object.values(ep).forEach(x => Object.values(x.seasons).forEach(L => L.sort((a, b) => a.n - b.n)));
  return { out, cats: Object.fromEntries(Object.entries(cats).map(([t, m]) => [t, [...m.keys()].map(g => ({ id: g, name: g }))])), ep };
 }
 async function load(t, force) {
  const l = curList(); if (!l) return; if (D.id !== l.id) reset();
  if (D.busy[t] || (!force && D.items[t])) return;
  D.busy[t] = true; D.err[t] = ''; redraw();
  try {
   if (l.type === 'xtream') {
    if (!l.srv || !l.user) throw new Error('Serveur et identifiant à remplir.');
    const [c, s] = await Promise.all(ACTIONS[t].map(a => getJ(api(l, a))));
    D.cats[t] = (Array.isArray(c) ? c : []).map(x => ({ id: String(x.category_id), name: String(x.category_name || 'Sans nom') }));
    D.items[t] = (Array.isArray(s) ? s : []).map(x => t === 'series'
     ? { k: 'series:' + x.series_id, t, id: String(x.series_id), name: String(x.name || ''), logo: x.cover || '', cat: String(x.category_id), rating: x.rating || '', plot: x.plot || '' }
     : { k: t + ':' + x.stream_id, t, id: String(x.stream_id), name: String(x.name || ''), logo: x.stream_icon || '', cat: String(x.category_id), ext: x.container_extension || '', rating: x.rating || '', epg: x.epg_channel_id || '' });
    if (!D.items[t].length && !D.cats[t].length) D.err[t] = 'Rien dans cette partie de ton abonnement.';
   } else {
    if (!l.m3u) throw new Error('Lien M3U à remplir.');
    const r = fromM3U(await getT(l.m3u)); ['live', 'vod', 'series'].forEach(k => { D.items[k] = r.out[k]; D.cats[k] = r.cats[k]; }); Object.assign(D.ep, r.ep);
    if (!r.out.live.length && !r.out.vod.length && !r.out.series.length) D.err[t] = 'La liste est vide ou illisible.';
   }
  } catch (err) { D.items[t] = D.items[t] || null; D.err[t] = (err && /remplir/.test(err.message)) ? err.message : 'Liste injoignable : vérifie le serveur, l’identifiant, le mot de passe ou la 4G.'; }
  D.busy[t] = false; redraw();
 }
 async function account(l) {
  D.acct = null; D.acctErr = ''; redraw();
  try { const j = await getJ(api(l, '')); const u = j && j.user_info; if (!u) throw new Error(); if (String(u.auth) === '0') throw new Error('auth');
   D.acct = { status: u.status, exp: u.exp_date ? new Date(+u.exp_date * 1000) : null, max: u.max_connections, act: u.active_cons, trial: String(u.is_trial) === '1' };
  } catch (err) { D.acctErr = err && err.message === 'auth' ? 'Identifiant ou mot de passe refusé.' : 'Serveur injoignable (adresse, port ou 4G ?).'; }
  redraw();
 }
 async function episodes(it) {
  const l = curList(); if (!l || D.ep[it.k] || l.type !== 'xtream') return; D.epBusy = true; redraw();
  try { const j = await getJ(api(l, 'get_series_info', '&series_id=' + enc(it.id))), E = (j && j.episodes) || {}, seasons = {};
   Object.entries(E).forEach(([s, L]) => { seasons[+s] = (L || []).map(x => ({ id: String(x.id), n: +x.episode_num || 0, title: String(x.title || ''), ext: x.container_extension || 'mp4', dur: x.info && (x.info.duration || '') })).sort((a, b) => a.n - b.n); });
   D.ep[it.k] = { seasons, plot: j && j.info && j.info.plot || it.plot || '' };
  } catch (err) { D.ep[it.k] = { seasons: {}, err: 'Épisodes injoignables.' }; }
  D.epBusy = false; redraw();
 }
 function urlOf(it, ep) {
  const l = curList(); if (!l) return ''; if (it.url) return it.url; if (ep && ep.url) return ep.url;
  const b = base(l) + '/', up = enc(l.user) + '/' + enc(l.pass) + '/';
  if (ep) return b + 'series/' + up + ep.id + '.' + (ep.ext || 'mp4');
  if (it.t === 'vod') return b + 'movie/' + up + it.id + '.' + (it.ext || 'mp4');
  return b + 'live/' + up + it.id + '.m3u8';
 }

 // ======================= Vue =======================
 const V = { sec: 'live', cat: '', edit: false, n: 120, q: '', ser: null, season: null, form: null, del: null, showHidden: false, pw: false };
 function catsOf(t) {
  const p = P(), C = D.cats[t] || [], ord = p.ord[t] || [];
  return C.slice().sort((a, b) => { const i = ord.indexOf(a.id), j = ord.indexOf(b.id); return (i < 0 ? 1e6 : i) - (j < 0 ? 1e6 : j); });
 }
 const visCats = t => { const h = P().hid[t] || []; return catsOf(t).filter(c => !h.includes(c.id)); };
 function itemsOf(t) {
  const p = P(), hc = new Set(p.hideCh), hcat = new Set(p.hid[t] || []); let L = (D.items[t] || []).filter(x => !hcat.has(x.cat));
  if (V.showHidden) return (D.items[t] || []).filter(x => hc.has(x.k));
  L = L.filter(x => !hc.has(x.k)); if (V.cat) L = L.filter(x => x.cat === V.cat); return L;
 }
 const isFav = it => (P().fav[it.t] || []).some(f => f.k === it.k);
 const snap = it => ({ k: it.k, t: it.t, id: it.id, name: it.name, logo: it.logo, cat: it.cat, ext: it.ext, url: it.url, epg: it.epg, plot: it.plot });
 function tile(p, it, i, list) {
  const poster = it.t !== 'live', img = it.logo && /^https?:/.test(it.logo) ? `<img src="${e(it.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'" style="width:100%;height:100%;object-fit:${poster ? 'cover' : 'contain'}">` : `<span style="font-size:${poster ? 40 : 28}px">${poster ? (it.t === 'vod' ? '🎬' : '🍿') : '📺'}</span>`;
  const playing = IP.T.cur && IP.T.cur.k822 === it.k, res = P().res[it.k];
  return `<div style="${box(p, `position:relative;display:flex;${poster ? 'flex-direction:column' : 'align-items:center;gap:10px;padding:8px'};overflow:hidden;${playing ? 'outline:3px solid ' + p.acc : ''}`)}">
   <button data-act="tv822:open:${list}:${i}" style="display:flex;${poster ? 'flex-direction:column' : 'align-items:center;gap:10px;flex:1;min-width:0'};text-align:left;color:${p.txt}">
    <span style="${poster ? 'aspect-ratio:2/3;width:100%' : 'width:56px;height:42px;flex:none'};display:flex;align-items:center;justify-content:center;background:#0006;border-radius:${poster ? '0' : '8px'};overflow:hidden">${img}</span>
    <span style="${poster ? 'padding:6px 8px' : 'min-width:0'}"><b style="display:block;font-size:${poster ? 13.5 : 15}px;line-height:1.25;${poster ? 'height:34px;overflow:hidden' : 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis'}">${e(it.name)}</b>${it.rating && poster ? `<span style="font-size:12px;color:${p.mut}">★ ${e(it.rating)}</span>` : ''}</span></button>
   ${res && res.d ? `<div style="position:absolute;left:0;right:0;${poster ? 'top:calc(150% * 0 + 0px)' : 'bottom:0'};height:4px;background:#0008"><div style="height:100%;width:${Math.min(100, res.t / res.d * 100)}%;background:${p.acc}"></div></div>` : ''}
   <div style="position:absolute;top:4px;right:4px;display:flex;gap:4px">${V.edit && list !== 'fav' ? mini(p, 'tv822:hide:' + list + ':' + i, V.showHidden ? '↩' : '✕', 'width:34px;height:34px;background:#000b;color:#fff') : ''}${mini(p, 'tv822:fav:' + list + ':' + i, isFav(it) ? '★' : '☆', `width:34px;height:34px;background:#000b;color:${isFav(it) ? '#FFD24A' : '#fff'}`)}</div></div>`;
 }
 const LIST = {};   // listes affichées (pour retrouver l'élément touché)
 function gridHtml(p, t, L, key) {
  LIST[key] = L; const n = Math.min(L.length, V.n), poster = t !== 'live';
  return `<div style="display:grid;grid-template-columns:repeat(${poster ? 6 : 3},minmax(0,1fr));gap:10px">${L.slice(0, n).map((it, i) => tile(p, it, i, key)).join('')}</div>${L.length > n ? `<div style="margin-top:10px">${btn(p, 'tv822:more', 'Afficher plus (' + (L.length - n) + ' de plus)')}</div>` : ''}`;
 }
 function playerHtml(p) {
  const c = IP.T.cur; if (!c || IP.T.from !== 'tv') return '';
  const vod = c.kind && c.kind !== 'live', conf = IP.conf();
  return `<div style="display:grid;grid-template-columns:${V.big ? 'minmax(0,2.4fr) minmax(0,1fr)' : '440px minmax(0,1fr)'};gap:12px;margin-bottom:10px;flex:none"><div style="position:relative;border-radius:14px;overflow:hidden;background:#000;height:${V.big ? 'min(58vh,470px)' : '248px'}"><div id="tvslot820" style="position:absolute;inset:0"></div>
   <div id="tvveil820" style="position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#000;color:#fff;text-align:center;padding:20px"><div style="font-size:42px">🔇🖼️</div><b style="font-size:20px">Image coupée en roulant</b><span style="font-size:15px;opacity:.8">Le son continue. L’image revient à l’arrêt.</span></div>
   ${IP.T.perr ? `<div style="position:absolute;left:0;right:0;bottom:0;padding:10px;background:#000c;color:#F0B070">${e(IP.T.perr)}</div>` : ''}</div>
   <div class="scroll" style="${box(p, 'padding:10px 12px;display:flex;flex-direction:column;gap:8px;overflow:auto;max-height:' + (V.big ? 'min(58vh,470px)' : '248px'))}"><b style="font-size:18px">${e(c.name)}</b>${c.sub822 ? `<span style="color:${p.mut};font-size:14px">${e(c.sub822)}</span>` : ''}
   ${vod ? `<div data-tvtime822 style="font-size:15px;color:${p.mut}">—</div><div style="display:flex;gap:6px;flex-wrap:wrap">${[['-30', '⏪ 30 s'], ['-10', '−10 s'], ['pp', '⏯'], ['10', '+10 s'], ['30', '30 s ⏩']].map(([k, l]) => btn(p, 'tv822:seek:' + k, l, k === 'pp', 'min-height:44px;padding:0 10px;font-size:15px')).join('')}</div>${c.next822 ? btn(p, 'tv822:next', '⏭ Épisode suivant', true) : ''}` : ''}
   <div style="display:flex;gap:6px;flex-wrap:wrap">${[['contain', 'Ajustée'], ['cover', 'Remplie'], ['fill', 'Étirée']].map(([k, l]) => chipBtn(p, 'tv820:fit:' + k, l, conf.fit === k)).join('')}</div>
   <div style="display:flex;gap:6px;flex-wrap:wrap">${btn(p, 'tv822:big', V.big ? '↙ Réduire' : '⛶ Agrandir')}${btn(p, 'tv820:pip', '🗗 Petite fenêtre')}${btn(p, 'tv820:stop', '■ Arrêter')}</div></div></div>`;
 }
 const fmt = s => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
 setInterval(() => safe(() => {
  const c = IP.T.cur, v = IP.video(); if (!c || !c.k822 || !v || c.kind === 'live') return;
  const el = document.querySelector('#screen [data-tvtime822]'); if (el) el.textContent = fmt(v.currentTime) + ' / ' + (isFinite(v.duration) ? fmt(v.duration) : '—');
  if (v.currentTime > 20 && isFinite(v.duration)) { const p = P(), done = v.duration - v.currentTime < 120; if (done) delete p.res[c.k822]; else p.res[c.k822] = { t: Math.round(v.currentTime), d: Math.round(v.duration), at: Date.now() }; const ks = Object.keys(p.res); if (ks.length > 200) delete p.res[ks[0]]; saveP(p); }
 }), 5000);
 function catsCol(p, t) {
  const C = V.edit ? catsOf(t) : visCats(t), hid = P().hid[t] || [], count = new Map(); (D.items[t] || []).forEach(x => count.set(x.cat, (count.get(x.cat) || 0) + 1));
  const row = (c, i) => { const h = hid.includes(c.id), sel = V.cat === c.id;
   return `<div style="display:flex;align-items:center;gap:4px;${h ? 'opacity:.45' : ''}"><button data-act="tv822:cat:${enc(c.id)}" style="flex:1;min-width:0;text-align:left;padding:10px 12px;border-radius:10px;font-size:15px;font-weight:${sel ? 800 : 600};background:${sel ? p.acc : 'transparent'};color:${sel ? p.onAcc || '#fff' : p.txt};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(c.name)} <span style="opacity:.6;font-weight:400">${count.get(c.id) || 0}</span></button>${V.edit ? mini(p, 'tv822:cup:' + i, '↑') + mini(p, 'tv822:cdn:' + i, '↓') + mini(p, 'tv822:chid:' + enc(c.id), h ? '👁' : '🚫') : ''}</div>`; };
  return `<button data-act="tv822:cat:" style="width:100%;text-align:left;padding:10px 12px;border-radius:10px;font-size:15px;font-weight:800;background:${!V.cat && !V.showHidden ? p.acc : 'transparent'};color:${!V.cat && !V.showHidden ? p.onAcc || '#fff' : p.txt}">Toutes</button>${C.map(row).join('')}${V.edit ? `<button data-act="tv822:shown" style="width:100%;text-align:left;padding:10px 12px;border-radius:10px;font-size:15px;font-weight:700;background:${V.showHidden ? p.acc : 'transparent'};color:${V.showHidden ? p.onAcc || '#fff' : p.mut}">🚫 Éléments cachés (${P().hideCh.filter(k => k.startsWith(t + ':')).length})</button>` : ''}`;
 }
 function secHtml(p, t) {
  if (!D.items[t] && !D.busy[t] && !D.err[t]) setTimeout(() => load(t), 0);
  if (D.busy[t]) return `<div style="${box(p, 'padding:20px;font-size:17px')}">Chargement de ${t === 'live' ? 'tes chaînes' : t === 'vod' ? 'tes films' : 'tes séries'}… (une grosse liste peut prendre 30 secondes)</div>`;
  if (D.err[t] && !(D.items[t] || []).length) return `<div style="${box(p, 'padding:20px;color:#F0B070;font-size:16px')}">${e(D.err[t])}<div style="margin-top:12px;display:flex;gap:8px">${btn(p, 'tv822:reload', '↻ Réessayer', true)}${btn(p, 'tv822:sec:lists', '⚙ Mes listes')}</div></div>`;
  if (t === 'series' && V.ser) return seriesHtml(p);
  const L = itemsOf(t);
  return `<div style="display:grid;grid-template-columns:260px minmax(0,1fr);gap:12px;min-height:0;flex:1"><div class="scroll" style="${box(p, 'padding:8px;overflow:auto;min-height:0')}">${catsCol(p, t)}</div>
   <div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px"><div style="display:flex;justify-content:space-between;align-items:center;margin:0 0 8px"><b style="font-size:17px">${V.showHidden ? 'Éléments cachés' : V.cat ? e((catsOf(t).find(c => c.id === V.cat) || {}).name || '') : 'Tout'} · ${L.length}</b>${V.edit ? `<span style="color:${p.acc};font-size:14px">Mode rangement : ↑ ↓ pour ranger, 🚫 pour cacher une catégorie, ✕ pour cacher un élément.</span>` : ''}</div>
   ${L.length ? gridHtml(p, t, L, t) : `<div style="color:${p.mut}">Rien ici.</div>`}</div></div>`;
 }
 function seriesHtml(p) {
  const it = V.ser, E = D.ep[it.k]; if (!E && !D.epBusy) setTimeout(() => episodes(it), 0);
  const S = E ? Object.keys(E.seasons).map(Number).sort((a, b) => a - b) : [], s = V.season != null && S.includes(V.season) ? V.season : S[0], L = E && s != null ? E.seasons[s] : [];
  LIST.ep = L.map(x => Object.assign({}, x, { _s: s }));
  return `<div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px"><div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:12px">${btn(p, 'tv822:serx', '‹ Retour')}${it.logo ? `<img src="${e(it.logo)}" alt="" referrerpolicy="no-referrer" style="width:110px;border-radius:10px">` : ''}<div style="flex:1;min-width:0"><b style="font-size:24px">${e(it.name)}</b><div style="color:${p.mut};font-size:14.5px;margin-top:6px;max-height:84px;overflow:hidden">${e((E && E.plot) || it.plot || '')}</div><div style="margin-top:8px">${mini(p, 'tv822:favser', isFav(it) ? '★' : '☆', `width:auto;padding:0 12px;color:${isFav(it) ? '#FFD24A' : p.txt}`)}</div></div></div>
   ${D.epBusy ? 'Chargement des épisodes…' : E && E.err ? `<div style="color:#F0B070">${e(E.err)}</div>` : `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${S.map(x => chipBtn(p, 'tv822:season:' + x, 'Saison ' + x, x === s)).join('')}</div>
   <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${L.map((x, i) => { const k = it.k + ':' + x.id, r = P().res[k], pl = IP.T.cur && IP.T.cur.k822 === k; return `<button data-act="tv822:ep:${i}" style="${box(p, 'display:flex;gap:10px;align-items:center;padding:12px;text-align:left;color:' + p.txt + ';' + (pl ? 'outline:3px solid ' + p.acc : ''))}"><b style="font-size:18px;width:44px">E${x.n}</b><span style="flex:1;min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(x.title)}</b><span style="font-size:13px;color:${p.mut}">${e(x.dur || '')}${r ? ' · reprise à ' + fmt(r.t) : ''}</span></span>▶</button>`; }).join('') || 'Aucun épisode.'}</div>`}</div>`;
 }
 function favHtml(p) {
  const F = P().fav, any = TYPES.some(([t]) => (F[t] || []).length);
  if (!any) return `<div style="${box(p, 'padding:20px;color:' + p.mut)}">Touche ☆ sur une chaîne, un film ou une série pour l’ajouter ici.</div>`;
  return `<div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px">${TYPES.map(([t, l]) => { const L = F[t] || []; if (!L.length) return ''; LIST['f' + t] = L;
   return `<b style="font-size:19px;display:block;margin:6px 0 8px">${l} · ${L.length}</b><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:14px">${L.map((it, i) => `<div style="${box(p, 'display:flex;align-items:center;gap:8px;padding:8px')}"><button data-act="tv822:open:f${t}:${i}" style="flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;color:${p.txt}">${it.logo ? `<img src="${e(it.logo)}" alt="" referrerpolicy="no-referrer" loading="lazy" style="width:48px;height:48px;object-fit:contain;border-radius:8px;background:#0006" onerror="this.style.visibility='hidden'">` : '<span style="font-size:26px">' + (t === 'live' ? '📺' : t === 'vod' ? '🎬' : '🍿') + '</span>'}<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(it.name)}</b></button>${mini(p, 'tv822:fup:' + t + ':' + i, '↑')}${mini(p, 'tv822:fdn:' + t + ':' + i, '↓')}${mini(p, 'tv822:fdel:' + t + ':' + i, '✕')}</div>`).join('')}</div>`; }).join('')}</div>`;
 }
 function searchHtml(p) {
  const q = V.q.toLowerCase(); let body = '';
  if (q.length >= 2) {
   TYPES.forEach(([t]) => { if (!D.items[t] && !D.busy[t]) setTimeout(() => load(t), 0); });
   const hc = new Set(P().hideCh);
   body = TYPES.map(([t, l]) => { const L = (D.items[t] || []).filter(x => !hc.has(x.k) && x.name.toLowerCase().includes(q)).slice(0, 60); return D.busy[t] ? `<div style="color:${p.mut};margin:8px 0">${l} : chargement…</div>` : L.length ? `<b style="font-size:18px;display:block;margin:10px 0 8px">${l} · ${L.length}${L.length === 60 ? '+' : ''}</b>${gridHtml(p, t, L, 's' + t)}` : ''; }).join('') || `<div style="color:${p.mut}">Aucun résultat.</div>`;
  }
  return `<div style="display:flex;gap:10px;margin-bottom:10px"><input id="tvq822" value="${e(V.q)}" placeholder="Chercher une chaîne, un film, une série" style="${inp(p)};flex:1">${btn(p, 'tv822:find', '🔎 Chercher', true)}</div><div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px">${body}</div>`;
 }
 function listsHtml(p) {
  const L = lists(), f = V.form;
  if (f) return `<div class="scroll" style="overflow:auto;min-height:0"><div style="${box(p, 'padding:16px;display:flex;flex-direction:column;gap:10px;max-width:820px')}"><b style="font-size:21px">${f.id ? 'Modifier la liste' : 'Ajouter une liste'}</b>
   <input id="tvn822" value="${e(f.name || '')}" placeholder="Nom (ex. : Mon IPTV)" style="${inp(p)}">
   <div style="display:flex;gap:8px">${chipBtn(p, 'tv822:ftype:xtream', 'Compte Xtream (serveur + identifiant)', f.type === 'xtream')}${chipBtn(p, 'tv822:ftype:m3u', 'Lien M3U', f.type === 'm3u')}</div>
   ${f.type === 'xtream' ? `<input id="tvs822" value="${e(f.srv || '')}" placeholder="Adresse du serveur, ex. : http://exemple.com:8080" inputmode="url" style="${inp(p)}"><div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px"><input id="tvu822" value="${e(f.user || '')}" placeholder="Identifiant" autocomplete="off" style="${inp(p)}"><input id="tvp822" type="${V.pw ? 'text' : 'password'}" value="${e(f.pass || '')}" placeholder="Mot de passe" autocomplete="off" style="${inp(p)}">${mini(p, 'tv822:pw', V.pw ? '🙈' : '👁', 'width:50px;height:50px')}</div>` : `<input id="tvm822" value="${e(f.m3u || '')}" placeholder="Lien de la liste : http(s)://…/get.php?…  ou  …/liste.m3u" inputmode="url" style="${inp(p)}">`}
   <input id="tve822" value="${e(f.epg || '')}" placeholder="Guide des programmes XMLTV (facultatif)" inputmode="url" style="${inp(p)}">
   <div style="display:flex;gap:8px;flex-wrap:wrap">${btn(p, 'tv822:fsave', '✓ Enregistrer', true)}${f.type === 'xtream' ? btn(p, 'tv822:ftest', '🔌 Tester la connexion') : ''}${btn(p, 'tv822:fx', 'Annuler')}</div>
   ${D.acct ? `<div style="color:#5BC07A;font-size:16px">✓ Connexion OK · compte ${e(D.acct.status || '')}${D.acct.trial ? ' (essai)' : ''}${D.acct.exp ? ' · expire le ' + D.acct.exp.toLocaleDateString('fr-FR') : ''}${D.acct.max ? ' · ' + e(D.acct.act || 0) + '/' + e(D.acct.max) + ' écran(s) utilisé(s)' : ''}</div>` : D.acctErr ? `<div style="color:#F0B070">${e(D.acctErr)}</div>` : ''}
   <div style="font-size:13px;color:${p.mut}">Les identifiants restent sur l’autoradio (pas envoyés ailleurs qu’à ton serveur IPTV). Utilise un abonnement légal : l’appli lit seulement ce que ton fournisseur te donne.</div></div></div>`;
  return `<div class="scroll" style="overflow:auto;min-height:0"><div style="display:flex;flex-direction:column;gap:10px;max-width:900px">${L.map(l => `<div style="${box(p, 'display:flex;align-items:center;gap:12px;padding:12px;' + (l.id === activeId() ? 'outline:3px solid ' + p.acc : ''))}"><span style="font-size:30px">${l.type === 'xtream' ? '🔐' : '📃'}</span><span style="flex:1;min-width:0"><b style="font-size:18px">${e(l.name || 'Sans nom')}</b><div style="font-size:13.5px;color:${p.mut};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l.type === 'xtream' ? 'Xtream · ' + e(base(l)) + ' · ' + e(l.user || '') : 'M3U · ' + e(l.m3u || '')}</div></span>
   ${l.id === activeId() ? `<b style="color:${p.acc}">Active</b>` : btn(p, 'tv822:use:' + l.id, 'Utiliser', true)}${btn(p, 'tv822:edit:' + l.id, '✏️ Modifier')}${btn(p, 'tv822:del:' + l.id, V.del === l.id ? 'Confirmer ?' : '🗑', false, V.del === l.id ? 'background:#e0312b;color:#fff' : '')}</div>`).join('')}
   ${btn(p, 'tv822:add', '➕ Ajouter une liste', true, 'align-self:flex-start')}</div></div>`;
 }
 window.pageTv822 = function (p) {
  if (D.id !== activeId()) reset();
  const L = lists(), c = curList();
  if (!L.length && !V.form) V.form = { type: 'xtream' };
  if (!L.length || V.sec === 'lists' || V.form) setTimeout(() => {}, 0);
  setTimeout(() => safe(() => IP.mount()), 0);
  const secs = [['live', '📺 Direct'], ['vod', '🎬 Films'], ['series', '🍿 Séries'], ['fav', '★ Favoris'], ['search', '🔎 Recherche'], ['lists', '⚙ Mes listes']];
  const sec = !L.length ? 'lists' : V.sec;
  const top = `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">${secs.map(([k, l]) => chipBtn(p, 'tv822:sec:' + k, l, sec === k)).join('')}<span style="flex:1"></span>${L.length > 1 ? `<select data-tv822="list" style="height:44px;border-radius:10px;background:${p.card2};color:${p.txt};border:1px solid #8899aa55;padding:0 10px;font-size:15px">${L.map(l => `<option value="${e(l.id)}" ${l.id === activeId() ? 'selected' : ''}>${e(l.name || 'Liste')}</option>`).join('')}</select>` : c ? `<span style="color:${p.mut};font-size:14px">${e(c.name || '')}</span>` : ''}${['live', 'vod', 'series'].includes(sec) ? chipBtn(p, 'tv822:edit0', V.edit ? '✓ Fini' : '✏️ Ranger', V.edit) + chipBtn(p, 'tv822:reload', '↻') : ''}</div>`;
  const body = sec === 'lists' ? listsHtml(p) : sec === 'fav' ? favHtml(p) : sec === 'search' ? searchHtml(p) : secHtml(p, sec);
  return pageFrame(p, `${top}${playerHtml(p)}<div style="display:flex;flex-direction:column;min-height:0;flex:1">${body}</div><div style="font-size:12px;color:${p.mut};margin-top:6px">L’image se coupe dès que la voiture roule (le son continue). Films et séries : MP4 lus partout ; MKV selon le format du fichier.</div>`);
 };
 document.addEventListener('change', ev => { if (ev.target && ev.target.dataset && ev.target.dataset.tv822 === 'list') { store.set('tvActive822', ev.target.value); reset(); V.cat = ''; V.ser = null; render(); } });
 document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target && ev.target.id === 'tvq822') { ev.preventDefault(); act('tv822:find'); } });

 // ======================= Lecture =======================
 function play(it, ep, s) {
  const k = ep ? it.k + ':' + ep.id : it.k, u = urlOf(it, ep); if (!u) return;
  if (safe(() => moving(), false)) toast('🔇 En roulant : le son seul. L’image vient à l’arrêt.');
  let next = null; if (ep && LIST.ep) { const i = LIST.ep.findIndex(x => x.id === ep.id); next = LIST.ep[i + 1] || null; }
  const ch = { name: ep ? it.name + ' · S' + s + ' E' + ep.n : it.name, url: u, logo: it.logo, id: it.epg || '', k822: k, kind: ep ? 'ep' : it.t, sub822: ep ? ep.title : it.t === 'vod' && it.rating ? '★ ' + it.rating : '', next822: next ? 1 : 0 };
  IP.T.from = 'tv'; V.nextEp = next ? { it, ep: next, s } : null;
  const r = P().res[k];
  IP.play(ch).then(() => { safe(() => { const v = IP.video(); if (r && r.t > 30 && v) { const go = () => { try { v.currentTime = r.t; toast('Reprise à ' + fmt(r.t)); } catch (err) { /* rien */ } }; if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true }); } }); render(); });
 }
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'asub818:tv' && on()) { tab = 'tv'; render(); return; }
  if (typeof a !== 'string' || !a.startsWith('tv822:')) return act0.apply(this, arguments);
  const [, op, x, y] = a.split(':'), rest = a.split(':').slice(2).join(':'), p = P(), R = () => render();
  switch (op) {
   case 'sec': V.sec = x; V.cat = ''; V.ser = null; V.showHidden = false; V.n = 120; if (x !== 'lists') V.form = null; R(); return;
   case 'cat': V.cat = decodeURIComponent(rest); V.showHidden = false; V.n = 120; R(); return;
   case 'more': V.n += 120; R(); return;
   case 'big': V.big = !V.big; R(); return;
   case 'edit0': V.edit = !V.edit; V.showHidden = false; R(); return;
   case 'shown': V.showHidden = !V.showHidden; V.cat = ''; R(); return;
   case 'reload': load(V.sec, true); return;
   case 'cup': case 'cdn': { const t = V.sec, C = catsOf(t).map(c => c.id), i = +x, j = op === 'cup' ? i - 1 : i + 1; if (j < 0 || j >= C.length) return; [C[i], C[j]] = [C[j], C[i]]; p.ord[t] = C; saveP(p); R(); return; }
   case 'chid': { const t = V.sec, id = decodeURIComponent(rest), h = p.hid[t] || []; p.hid[t] = h.includes(id) ? h.filter(z => z !== id) : h.concat(id); if (V.cat === id) V.cat = ''; saveP(p); R(); return; }
   case 'hide': { const it = (LIST[x] || [])[+y]; if (!it) return; p.hideCh = p.hideCh.includes(it.k) ? p.hideCh.filter(z => z !== it.k) : p.hideCh.concat(it.k); saveP(p); R(); return; }
   case 'fav': { const it = (LIST[x] || [])[+y]; if (!it) return; const F = p.fav[it.t] || []; p.fav[it.t] = F.some(f => f.k === it.k) ? F.filter(f => f.k !== it.k) : F.concat([snap(it)]).slice(0, 300); saveP(p); R(); return; }
   case 'favser': { const it = V.ser; if (!it) return; const F = p.fav.series || []; p.fav.series = F.some(f => f.k === it.k) ? F.filter(f => f.k !== it.k) : F.concat([snap(it)]); saveP(p); R(); return; }
   case 'fup': case 'fdn': { const L = p.fav[x] || [], i = +y, j = op === 'fup' ? i - 1 : i + 1; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; saveP(p); R(); return; }
   case 'fdel': { (p.fav[x] || []).splice(+y, 1); saveP(p); R(); return; }
   case 'open': { const it = (LIST[x] || [])[+y]; if (!it) return; if (it.t === 'series') { V.sec = 'series'; V.ser = it; V.season = null; R(); return; } play(it); return; }
   case 'serx': V.ser = null; R(); return;
   case 'season': V.season = +x; R(); return;
   case 'ep': { const ep = (LIST.ep || [])[+x]; if (ep && V.ser) play(V.ser, ep, ep._s); return; }
   case 'next': { const n = V.nextEp; if (n) play(n.it, n.ep, n.s); return; }
   case 'seek': { const v = IP.video(); if (!v) return; if (x === 'pp') { if (v.paused) v.play().catch(() => {}); else v.pause(); } else safe(() => { v.currentTime = Math.max(0, v.currentTime + +rest); }); return; }
   case 'find': V.q = val('tvq822'); R(); return;
   case 'use': store.set('tvActive822', x); reset(); V.cat = ''; V.ser = null; V.sec = 'live'; R(); return;
   case 'add': V.form = { type: 'xtream' }; D.acct = null; D.acctErr = ''; R(); return;
   case 'edit': { const l = lists().find(z => z.id === x); if (l) { V.form = Object.assign({}, l); D.acct = null; D.acctErr = ''; } R(); return; }
   case 'fx': V.form = null; R(); return;
   case 'pw': V.pw = !V.pw; keep(); R(); return;
   case 'ftype': keep(); V.form.type = x; R(); return;
   case 'ftest': keep(); account(V.form); return;
   case 'fsave': {
    keep(); const f = V.form; if (!f) return;
    if (f.type === 'xtream' && (!f.srv || !f.user || !f.pass)) { toast('Remplis le serveur, l’identifiant et le mot de passe.'); return; }
    if (f.type === 'xtream' && !/^https?:\/\//i.test(f.srv)) f.srv = 'http://' + f.srv;
    if (f.type === 'm3u' && !/^https?:\/\//i.test(f.m3u || '')) { toast('Le lien M3U doit commencer par http:// ou https://'); return; }
    const L = lists(); if (!f.id) { f.id = 'l' + Date.now().toString(36); L.push(f); } else { const i = L.findIndex(z => z.id === f.id); if (i >= 0) L[i] = f; }
    f.name = f.name || (f.type === 'xtream' ? 'Mon IPTV' : 'Ma liste M3U');
    store.set('tvLists822', L); store.set('tvActive822', f.id); V.form = null; reset(); V.sec = 'live'; R(); toast('Liste enregistrée : chargement des chaînes…'); return;
   }
   case 'del': {
    if (V.del !== x) { V.del = x; setTimeout(() => { if (V.del === x) { V.del = null; R(); } }, 5000); R(); return; }
    V.del = null; store.set('tvLists822', lists().filter(z => z.id !== x)); safe(() => localStorage.removeItem('a08_tvPrefs822_' + x)); if (store.get('tvActive822', '') === x) store.set('tvActive822', ''); reset(); R(); toast('Liste supprimée.'); return;
   }
  }
  return act0.apply(this, arguments);
 };
 function keep() { const f = V.form; if (!f) return; const g = (id, k) => { if (document.getElementById(id)) f[k] = val(id); }; g('tvn822', 'name'); g('tvs822', 'srv'); g('tvu822', 'user'); g('tvp822', 'pass'); g('tvm822', 'm3u'); g('tve822', 'epg'); }
 window.Tv822 = { V, D, P, lists, curList, load, fromM3U, urlOf, api, account, episodes, itemsOf, catsOf, play };
})();
