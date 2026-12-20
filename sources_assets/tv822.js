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
 const P0 = () => ({ hid: { live: [], vod: [], series: [] }, ord: { live: [], vod: [], series: [] }, hideCh: [], fav: { live: [], vod: [], series: [] }, res: {}, cord: { live: {}, vod: {}, series: {} } });
 const P = () => { const o = Object.assign(P0(), store.get(prefsKey(), {}) || {}); ['hid', 'ord', 'fav', 'cord'].forEach(k => { o[k] = Object.assign(P0()[k], o[k] || {}); }); return o; };
 const saveP = o => store.set(prefsKey(), o);

 // ======================= Chargement =======================
 const D = { id: null, busy: {}, err: {}, acct: null, acctErr: '', cats: {}, items: {}, ep: {}, epBusy: false };
 const reset = () => { safe(() => { Object.keys(EP).forEach(k => delete EP[k]); XM.d = null; }); D.id = activeId(); D.busy = {}; D.err = {}; D.acct = null; D.acctErr = ''; D.cats = {}; D.items = {}; D.ep = {}; };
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
   const m = c.name.match(SE);
   // « Ma Série S01 E02 Le titre » : la série est avant S01 E02, le titre après.
   const sn = (m ? c.name.slice(0, m.index) : c.name).replace(/[\s\-–:|]+$/, '').trim() || c.name, k = 'series:' + sn;
   const epTitle = m ? c.name.slice(m.index + m[0].length).replace(/^[\s\-–:|]+/, '').trim() : '';
   if (!ep[k]) { ep[k] = { seasons: {} }; out.series.push({ k, t, id: sn, name: sn, logo: c.logo, cat: g }); }
   const s = m ? +m[1] : 1; (ep[k].seasons[s] = ep[k].seasons[s] || []).push({ id: 'm' + i, n: m ? +m[2] : ep[k].seasons[s].length + 1, title: epTitle || c.name, url: c.url });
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

 // ======================= Programme TV (8.24) =======================
 // Pour chaque chaîne : l'émission en cours (avec sa barre d'avancement) et la suivante ; dans le lecteur, la suite de la soirée.
 // Compte Xtream : le guide court du serveur (get_short_epg), chaîne par chaîne, seulement pour les chaînes affichées.
 // Lien M3U ou guide XMLTV donné : le guide complet, lu une fois (gardé 3 h).
 const EP = {}, EQ = [], EQS = new Set(); let eRun = 0, lastP = null;
 const XM = { at: 0, d: null, busy: null, url: '' };
 const b64 = x => { x = String(x || ''); if (!/^[A-Za-z0-9+/]+={0,2}$/.test(x) || x.length % 4) return x; try { return decodeURIComponent(escape(atob(x))); } catch (err) { try { return atob(x); } catch (e2) { return x; } } };
 function xmlUrl(l) { if (!l) return ''; if (l.epg) return l.epg; if (l.type === 'm3u') { const k = parseLink(l.m3u || ''); return k ? k.srv + '/xmltv.php?username=' + enc(k.user) + '&password=' + enc(k.pass) : ''; } return ''; }
 const epgMode = () => { const l = curList(); return !l ? '' : xmlUrl(l) ? 'xml' : l.type === 'xtream' ? 'short' : ''; };
 async function loadXml() {
  const l = curList(), u = xmlUrl(l); if (!u) return null;
  if (XM.d && XM.url === u && Date.now() - XM.at < 3 * 3600000) return XM.d;
  if (XM.busy) return XM.busy;
  XM.busy = (async () => { try { const ids = (D.items.live || []).map(x => x.epg).filter(Boolean); XM.d = IP.parseXmltv(await getT(u), ids); XM.at = Date.now(); XM.url = u; } catch (err) { XM.d = {}; XM.at = Date.now() - 2.5 * 3600000; XM.url = u; } XM.busy = null; return XM.d; })();
  return XM.busy;
 }
 async function epgFetch(it) {
  const l = curList(), m = epgMode(); if (!l || !m) return;
  let L = [];
  if (m === 'xml') { const d = await loadXml(); L = ((d || {})[it.epg] || []).map(x => ({ s: x.s, e: x.e, t: x.t, d: x.c || '' })); }
  else { try { const j = await getJ(api(l, 'get_short_epg', '&stream_id=' + enc(it.id) + '&limit=10')); L = ((j && j.epg_listings) || []).map(x => ({ s: +x.start_timestamp * 1000 || Date.parse(String(x.start || '').replace(' ', 'T')), e: +x.stop_timestamp * 1000 || Date.parse(String(x.end || x.stop || '').replace(' ', 'T')), t: b64(x.title).slice(0, 90), d: b64(x.description).slice(0, 300) })).filter(x => x.s && x.e && x.t).sort((a, b) => a.s - b.s); } catch (err) { L = null; } }
  EP[it.k] = { at: Date.now(), L: L || [], err: L === null };
  epgPaint(it.k);
 }
 function epgWant(it) { if (!it || it.t !== 'live' || EQS.has(it.k)) return; const c = EP[it.k]; if (c && Date.now() - c.at < (c.err ? 5 : 20) * 60000 && !(c.L.length && !nowNextL(c.L)[0] && !nowNextL(c.L)[1])) return; EQS.add(it.k); EQ.push(it); setTimeout(epgPump, 0); }
 function epgPump() { while (eRun < 3 && EQ.length) { const it = EQ.shift(); eRun++; epgFetch(it).catch(() => {}).then(() => { eRun--; EQS.delete(it.k); epgPump(); }); } }
 const nowNextL = L => { const t = Date.now(), i = L.findIndex(x => x.s <= t && x.e > t); return i < 0 ? [null, L.find(x => x.s > t) || null] : [L[i], L[i + 1] || null]; };
 const epgOf = it => (it && EP[it.k] && EP[it.k].L) || [];
 const pct = x => Math.max(0, Math.min(100, (Date.now() - x.s) / (x.e - x.s) * 100));
 function epgLine(it, p) {
  p = p || lastP; if (!p || !epgMode()) return ''; const c = EP[it.k]; if (!c) return `<span style="opacity:.5">Programme…</span>`;
  const [n, x] = nowNextL(c.L); if (!n && !x) return `<span style="opacity:.5">Pas de programme</span>`;
  return `${n ? `<span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${p.txt}"><b style="color:${p.acc}">Maintenant :</b> ${e(n.t)}</span><span style="display:block;height:3px;border-radius:2px;background:#ffffff22;margin:3px 0"><span style="display:block;height:100%;width:${pct(n)}%;background:${p.acc};border-radius:2px"></span></span>` : ''}${x ? `<span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Ensuite ${hm(x.s)} · ${e(x.t)}</span>` : ''}`;
 }
 function epgBlock(it, p) {
  p = p || lastP; if (!p || !it) return ''; const m = epgMode();
  if (!m) return `<div style="font-size:13.5px;color:${p.mut}">Pas de programme TV pour cette liste : ajoute le lien du guide (EPG) dans ⚙ Mes listes › Modifier.</div>`;
  const c = EP[it.k]; if (!c) { epgWant(it); return `<div style="font-size:14px;color:${p.mut}">Programme TV…</div>`; }
  const t = Date.now(), L = c.L.filter(x => x.e > t).slice(0, 6); if (!L.length) return `<div style="font-size:14px;color:${p.mut}">Pas de programme pour cette chaîne.</div>`;
  const n = L[0].s <= t ? L[0] : null;
  return `${n ? `<div style="${box(p, 'padding:10px 12px;background:' + p.card2)}"><span style="font-size:14px;font-weight:800;letter-spacing:.06em;color:${p.acc}">MAINTENANT · ${hm(n.s)} – ${hm(n.e)}</span><b style="display:block;font-size:22px;margin:2px 0 6px">${e(n.t)}</b><span style="display:block;height:5px;border-radius:3px;background:#ffffff22"><span style="display:block;height:100%;width:${pct(n)}%;background:${p.acc};border-radius:3px"></span></span><span style="display:block;font-size:12.5px;color:${p.mut};margin-top:4px">encore ${Math.max(1, Math.round((n.e - t) / 60000))} min</span>${n.d ? `<div style="font-size:13px;color:${p.mut};margin-top:4px;max-height:54px;overflow:hidden">${e(n.d)}</div>` : ''}</div>` : ''}
   <div style="display:flex;flex-direction:column;gap:2px;margin-top:6px">${L.slice(n ? 1 : 0).map((x, i) => `<div style="display:flex;gap:10px;font-size:${i ? 15 : 18}px;padding:4px 2px"><b style="flex:none;color:${i ? p.mut : p.txt}">${i ? hm(x.s) : 'Ensuite : ' + hm(x.s)}</b><span style="min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(x.t)}</span></div>`).join('')}</div>`;
 }
 function epgPaint(k) {
  const it = (D.items.live || []).find(x => x.k === k);
  document.querySelectorAll('#screen [data-epg822]').forEach(el => { if (el.dataset.epg822 === k && it) el.innerHTML = epgLine(it); });
  const cur = V.cur && V.cur.it; if (cur && cur.k === k) { const el = document.querySelector('#screen [data-epgcur822]'); if (el) el.innerHTML = epgBlock(cur); }
 }
 const hm = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
 setInterval(() => safe(() => { if (typeof tab === 'undefined' || tab !== 'tv') return; const seen = new Set(); document.querySelectorAll('#screen [data-epg822]').forEach(el => seen.add(el.dataset.epg822)); seen.forEach(k => { const it = (D.items.live || []).find(x => x.k === k); if (it) { epgPaint(k); epgWant(it); } }); }), 60000);

 // ======================= Vue (8.23 : plus claire) =======================
 const V = { full: false, ctl: 0, pt: 'live', pcat: '', sec: 'live', cat: '', catBy: {}, lastType: 'live', edit: false, n: 120, q: '', ser: null, season: null, form: null, del: null, pw: false, cur: null, catOpen: false };
 // Mode simple IPTV validé (points 1 à 9), codé : ouverture directe
 // sur le dernier onglet / la dernière catégorie / la dernière chaîne, pas d'Accueil TV obligatoire.
 const SIMPLE_SECS = ['live', 'fav', 'vod', 'series', 'search'];
 function persistSimple() { safe(() => { const o = store.get('tvSimple830', {}) || {}; o.sec = SIMPLE_SECS.includes(V.sec) ? V.sec : (o.sec || 'live'); o.cat = V.cat; o.catBy = V.catBy; o.lastType = V.lastType; if (V.cur && V.cur.it && V.cur.it.t === 'live') o.lastK = V.cur.it.k; store.set('tvSimple830', o); }); }
 function restoreSimple() { if (V._restored) return; V._restored = true; const o = safe(() => store.get('tvSimple830', {}), {}) || {}; if (SIMPLE_SECS.includes(o.sec)) V.sec = o.sec; V.catBy = o.catBy || {}; V.cat = o.cat || V.catBy[V.sec] || ''; V.lastType = o.lastType || 'live'; V.lastK = o.lastK || ''; }
 const WORD = { live: ['chaîne', 'chaînes'], vod: ['film', 'films'], series: ['série', 'séries'] };
 const ICON = { live: '📺', vod: '🎬', series: '🍿' };
 const NAME = { live: 'Direct', vod: 'Films', series: 'Séries' };
 const nb = (n, t) => n + ' ' + WORD[t][n > 1 ? 1 : 0];
 // Drapeaux des pays : reconnus par les deux premières lettres du pays dans le nom
 // de la catégorie ou de la chaîne (« FR | France », « [TR] … », « DE - … »), ou par
 // le nom du pays (France, Türkiye, Deutschland…). Inconnu : 🌐, rien d'inventé.
 const ISO830 = new Set(('AD AE AF AL AM AO AR AT AU AZ BA BE BG BH BJ BO BR BY CA CH CI CL CM CN CO CR CU CY CZ DE DK DO DZ EC EE EG ES ET FI FR GB GE GH GR HR HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KR KW KZ LB LK LT LU LV LY MA MD ME MK ML MM MN MR MT MX MY NG NL NO NP NZ OM PA PE PH PK PL PT QA RO RS RU SA SE SG SI SK SN SO SY TH TN TR TW UA US UZ VE VN XK ZA').split(' '));
 const COUNTRY830 = { france: 'FR', turquie: 'TR', türkiye: 'TR', turkiye: 'TR', turkey: 'TR', allemagne: 'DE', deutschland: 'DE', germany: 'DE', espagne: 'ES', españa: 'ES', espana: 'ES', spain: 'ES', italie: 'IT', italia: 'IT', italy: 'IT', 'royaume-uni': 'GB', 'united kingdom': 'GB', angleterre: 'GB', england: 'GB', 'pays-bas': 'NL', nederland: 'NL', netherlands: 'NL', belgique: 'BE', belgie: 'BE', belgium: 'BE', portugal: 'PT', pologne: 'PL', polska: 'PL', poland: 'PL', suisse: 'CH', schweiz: 'CH', autriche: 'AT', österreich: 'AT', maroc: 'MA', algérie: 'DZ', algerie: 'DZ', tunisie: 'TN', sénégal: 'SN', senegal: 'SN', "côte d'ivoire": 'CI', cameroun: 'CM', grèce: 'GR', grece: 'GR', croatie: 'HR', serbie: 'RS', roumanie: 'RO', bulgarie: 'BG', hongrie: 'HU', slovaquie: 'SK', slovénie: 'SI', slovenie: 'SI', danemark: 'DK', suède: 'SE', suede: 'SE', norvège: 'NO', norvege: 'NO', finlande: 'FI', irlande: 'IE', islande: 'IS', luxembourg: 'LU', malte: 'MT', chypre: 'CY', albanie: 'AL', kosovo: 'XK', ukraine: 'UA', russie: 'RU', géorgie: 'GE', georgie: 'GE', arménie: 'AM', armenie: 'AM', azerbaïdjan: 'AZ', kazakhstan: 'KZ', qatar: 'QA', émirats: 'AE', emirats: 'AE', arabie: 'SA', egypte: 'EG', égypte: 'EG', liban: 'LB', jordanie: 'JO', irak: 'IQ', iran: 'IR', pakistan: 'PK', inde: 'IN', chine: 'CN', japon: 'JP', corée: 'KR', coree: 'KR', 'états-unis': 'US', 'etats-unis': 'US', usa: 'US', canada: 'CA', mexique: 'MX', brésil: 'BR', bresil: 'BR', argentine: 'AR', chili: 'CL', pérou: 'PE', perou: 'PE', colombie: 'CO' };
 const flagEmoji = cc => cc === 'XK' ? '🇽🇰' : String.fromCodePoint(...[...cc].map(c => 0x1F1E6 + c.charCodeAt(0) - 65));
 function countryOf(name) {
  const s = String(name || '').replace(/^[\s★☆▶●|•·\-–—_]+/, '');
  let m = s.match(/^[\[(]?\s*([A-Za-z]{2})\s*[\])]?\s*(?:[|:\-–—/·•]\s*|\s+)/);
  if (m && ISO830.has(m[1].toUpperCase())) return m[1].toUpperCase();
  m = s.match(/\b([A-Z]{2})\s*[|:]/);
  if (m && ISO830.has(m[1])) return m[1];
  const low = ' ' + s.toLowerCase() + ' ';
  for (const k in COUNTRY830) if (low.includes(' ' + k) || low.includes('|' + k) || low.includes(' ' + k + ' ')) return COUNTRY830[k];
  return '';
 }
 const flagOf = name => { const cc = countryOf(name); return cc ? flagEmoji(cc) : ''; };
 // Nom affiché sans le code répété (« FR | France » → « France », le code reste en badge)
 function cleanCat(name) {
  const s = String(name || '');
  if (!countryOf(s)) return s;
  const out = s.replace(/^[\s★☆▶●|•·\-–—_]*[\[(]?\s*[A-Za-z]{2}\s*[\])]?\s*[|:\-–—/·•]\s*/, '').trim();
  return out || s;
 }
 const flagBadge = (name, big) => { const cc = countryOf(name); return cc
  ? `<span style="flex:none;display:inline-flex;align-items:center;gap:5px"><span style="font-size:${big ? 30 : 24}px;line-height:1">${flagEmoji(cc)}</span><span style="font-size:12px;font-weight:900;letter-spacing:.05em;background:#0006;color:#fff;border-radius:6px;padding:2px 6px">${cc}</span></span>`
  : `<span style="flex:none;font-size:${big ? 26 : 22}px;line-height:1">🌐</span>`; };
 function catsOf(t) {
  const p = P(), C = D.cats[t] || [], ord = p.ord[t] || [];
  return C.slice().sort((a, b) => { const i = ord.indexOf(a.id), j = ord.indexOf(b.id); return (i < 0 ? 1e6 : i) - (j < 0 ? 1e6 : j); });
 }
 const visCats = t => { const h = P().hid[t] || []; return catsOf(t).filter(c => !h.includes(c.id)); };
 function itemsOf(t) {
  const p = P(), hc = new Set(p.hideCh), hcat = new Set(p.hid[t] || []); let L = (D.items[t] || []).filter(x => !hcat.has(x.cat));
  L = L.filter(x => !hc.has(x.k)); if (V.cat && V.cat !== '__fav') L = L.filter(x => x.cat === V.cat); return sortItems(t, L, !V.cat || V.cat === '__fav');
 }
 // 8.30 : ordre choisi dans ⚙ Personnaliser (catégories puis chaînes de chaque catégorie)
 function sortItems(t, L, byCat) {
  const co = P().cord[t] || {}; if (!byCat && !Object.keys(co).length) return L;
  const cr = new Map(catsOf(t).map((c, i) => [c.id, i])), ix = {}; Object.keys(co).forEach(c => { ix[c] = new Map((co[c] || []).map((k, i) => [k, i])); });
  const rank = x => { const m = ix[x.cat], i = m ? m.get(x.k) : undefined; return i === undefined ? 1e6 : i; };
  return L.map((x, i) => [x, i]).sort((a, b) => (byCat ? (cr.has(a[0].cat) ? cr.get(a[0].cat) : 1e6) - (cr.has(b[0].cat) ? cr.get(b[0].cat) : 1e6) : 0) || rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(z => z[0]);
 }
 const catItems = (t, cid) => { const hc = new Set(P().hideCh); return sortItems(t, (D.items[t] || []).filter(x => x.cat === cid && !hc.has(x.k)), false); };
 const isFav = it => (P().fav[it.t] || []).some(f => f.k === it.k);
 const snap = it => ({ k: it.k, t: it.t, id: it.id, name: it.name, logo: it.logo, cat: it.cat, ext: it.ext, url: it.url, epg: it.epg, plot: it.plot });
 const pill = (p, a, t, x) => `<button data-act="${a}" style="flex:none;height:36px;padding:0 12px;border-radius:18px;font-size:14px;font-weight:700;background:${p.card2};color:${p.txt};${x || ''}">${t}</button>`;
 // Logo de la chaîne / affiche du film quand la liste en donne un ; sinon, badge
 // propre avec les initiales (jamais une case vide, jamais un faux logo).
 const initialsOf = name => String(name || '?').replace(/^[\[(]?\s*[A-Z]{2}\s*[\])]?\s*[|:\-–—]\s*/, '').split(/[\s\-–—|]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
 const hueOf = name => { let h = 0; for (const c of String(name || '')) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
 const logoBadge = (it, poster) => `<span style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:linear-gradient(145deg,hsl(${hueOf(it.name)} 65% 42%),hsl(${(hueOf(it.name) + 50) % 360} 70% 26%));color:#fff"><b style="font-size:${poster ? 34 : 24}px;letter-spacing:.04em;line-height:1">${e(initialsOf(it.name))}</b>${poster ? '' : `<span style="font-size:11px;font-weight:800;opacity:.85">${e(countryOf(it.name) || '')}</span>`}</span>`;
 const imgOf = (it, poster) => `<span style="position:relative;width:100%;height:100%;display:block;overflow:hidden">${logoBadge(it, poster)}${it.logo && /^(https?:|data:image\/)/.test(it.logo) ? `<img src="${e(it.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:${poster ? 'cover' : 'contain'};background:${poster ? 'transparent' : '#fff'}">` : ''}</span>`;
 function tile(p, it, i, list) {
  const poster = it.t !== 'live', playing = IP.T.cur && IP.T.cur.k822 === it.k, res = P().res[it.k], fav = isFav(it);
  const star = `<button data-act="tv822:fav:${list}:${i}" aria-label="Favori" style="position:absolute;top:4px;right:4px;width:52px;height:52px;border-radius:26px;font-size:27px;background:${fav ? '#000a' : 'transparent'};color:${fav ? '#FFD24A' : p.mut};${poster ? 'background:#000a;color:' + (fav ? '#FFD24A' : '#fff') : ''}">${fav ? '★' : '☆'}</button>`;
  const edit = V.edit && list !== 'fav', hide = edit ? `<button data-act="tv822:hide:${list}:${i}" style="position:absolute;${poster ? 'left:4px;top:4px' : 'right:6px;top:50%;transform:translateY(-50%)'};height:32px;padding:0 10px;border-radius:16px;font-size:13px;font-weight:800;background:#e0312b;color:#fff">✕ Masquer</button>` : '';
  return `<div style="${box(p, `position:relative;overflow:hidden;${playing ? 'outline:3px solid ' + p.acc : ''}`)}">
   <button data-act="tv822:open:${list}:${i}" style="width:100%;display:flex;${poster ? 'flex-direction:column' : 'align-items:center;gap:10px;padding:8px ' + (edit ? 118 : 44) + 'px 8px 8px'};text-align:left;color:${p.txt}">
    <span style="${poster ? 'aspect-ratio:2/3;width:100%' : 'width:88px;height:62px;flex:none;border-radius:10px'};display:flex;align-items:center;justify-content:center;background:${poster ? '#0006' : '#fff'};overflow:hidden">${imgOf(it, poster)}</span>
    <span style="${poster ? 'padding:6px 8px' : 'min-width:0;flex:1'}"><b style="display:block;font-size:${poster ? 18 : 20}px;line-height:1.25;${poster ? 'min-height:45px;overflow:hidden' : 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis'}">${e(it.name)}</b>${!poster && epgMode() ? (epgWant(it), `<span data-epg822="${e(it.k)}" style="display:block;font-size:15px;color:${p.mut};line-height:1.35;margin-top:2px">${epgLine(it, p)}</span>`) : ''}${playing && poster ? `<span style="font-size:12px;color:${p.acc};font-weight:800">▶ En cours</span>` : it.rating && poster ? `<span style="font-size:12px;color:${p.mut}">★ ${e(it.rating)}</span>` : ''}</span></button>
   ${res && res.d ? `<div style="position:absolute;left:0;right:0;bottom:0;height:5px;background:#0008"><div style="height:100%;width:${Math.min(100, res.t / res.d * 100)}%;background:${p.acc}"></div></div>` : ''}${edit ? '' : star}${hide}</div>`;
 }
 const LIST = {};   // listes affichées (pour retrouver l'élément touché)
 function gridHtml(p, t, L, key) {
  LIST[key] = L; const n = Math.min(L.length, V.n), poster = t !== 'live';
  return `<div style="display:grid;grid-template-columns:repeat(${poster ? 4 : 2},minmax(0,1fr));gap:12px">${L.slice(0, n).map((it, i) => tile(p, it, i, key)).join('')}</div>${L.length > n ? `<div style="margin-top:10px">${btn(p, 'tv822:more', 'Afficher plus (' + (L.length - n) + ' de plus)')}</div>` : ''}`;
 }
 function errHtml(p) {
  if (!IP.T.perr || !IP.T.cur) return '';
  const vod = IP.T.cur.kind && IP.T.cur.kind !== 'live';
  return `<div data-tverr830="1" style="position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#0b0f14f2;color:#fff;text-align:center;padding:24px">
   <b style="font-size:clamp(26px,4vw,42px);line-height:1.15">⚠ ${vod ? 'Cette vidéo ne répond pas' : 'Cette chaîne ne répond pas'}</b>
   <span style="font-size:19px;color:#c7d2e0;max-width:640px">${e(IP.T.cur.name)} — ça peut venir de la 4G ou du serveur de ta liste.</span>
   <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:6px">
    <button data-act="tv822:retry" style="min-height:64px;padding:0 30px;border-radius:16px;background:${p.acc};color:#fff;font-size:23px;font-weight:900">↻ Réessayer</button>
    ${vod ? '' : `<button data-act="tv822:nextch" style="min-height:64px;padding:0 30px;border-radius:16px;background:#1c2331;color:#fff;border:2px solid #3a465c;font-size:23px;font-weight:900">Chaîne suivante ›</button>`}
   </div></div>`;
 }
 function playerHtml(p) {
  const c = IP.T.cur; if (!c || IP.T.from !== 'tv') return '';
  const vod = c.kind && c.kind !== 'live', conf = IP.conf(), h = V.big ? 'min(66vh,580px)' : 'min(55vh,500px)';
  return `<div style="display:grid;grid-template-columns:${V.big ? 'minmax(0,2.4fr) minmax(0,1fr)' : '440px minmax(0,1fr)'};gap:12px;margin-bottom:10px;flex:none"><div style="position:relative;border-radius:14px;overflow:hidden;background:#000;height:${h}"><div id="tvslot820" style="position:absolute;inset:0"></div><div data-act="tv822:full" aria-label="Plein écran" style="position:absolute;inset:0;z-index:1"></div>
   <div id="tvveil820" style="position:absolute;inset:0;z-index:2;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#000;color:#fff;text-align:center;padding:20px"><div style="font-size:42px">🔇🖼️</div><b style="font-size:20px">Image coupée en roulant</b><span style="font-size:15px;opacity:.8">Le son continue. L’image revient à l’arrêt.</span></div>
   ${errHtml(p)}</div>
   <div class="scroll" style="${box(p, 'padding:10px 12px;display:flex;flex-direction:column;gap:8px;overflow:auto;max-height:' + h)}"><span style="font-size:12px;font-weight:800;letter-spacing:.06em;color:${p.acc}">${vod ? '▶ EN LECTURE' : '● EN DIRECT'}</span><b style="font-size:27px;line-height:1.2">${e(c.name)}</b>${c.sub822 ? `<span style="color:${p.mut};font-size:14px">${e(c.sub822)}</span>` : ''}
   <div style="display:flex;gap:6px;flex-wrap:wrap">${c.next822 ? btn(p, 'tv822:next', '⏭ Épisode suivant', true, 'min-height:44px') : ''}${btn(p, 'tv822:big', V.big ? '↙ Réduire' : '⛶ Agrandir', false, 'min-height:44px')}${btn(p, 'tv822:full', '⛶ Plein écran', false, 'min-height:44px')}${btn(p, 'tv820:pip', '🗗 Petit écran', false, 'min-height:44px')}${btn(p, 'tv820:stop', '■ Arrêter', false, 'min-height:44px')}</div>
   ${vod ? `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${[['-30', '⏪ 30 s'], ['-10', '−10 s'], ['pp', '⏸ Pause'], ['10', '+10 s'], ['30', '30 s ⏩']].map(([k, l]) => btn(p, 'tv822:seek:' + k, l, k === 'pp', 'min-height:44px;padding:0 10px;font-size:15px')).join('')}<span data-tvtime822 style="font-size:15px;color:${p.mut};margin-left:4px"></span></div>` : V.cur && V.cur.it ? `<div data-epgcur822>${epgBlock(V.cur.it, p)}</div>` : ''}
   <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span style="font-size:13px;color:${p.mut}">Image :</span>${[['contain', 'Entière'], ['cover', 'Plein écran'], ['fill', 'Étirée']].map(([k, l]) => chipBtn(p, 'tv820:fit:' + k, l, conf.fit === k, 'height:36px;font-size:13px')).join('')}</div></div></div>`;
 }
 const fmt = s => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
 setInterval(() => safe(() => {
  const c = IP.T.cur, v = IP.video(); if (!c || !c.k822 || !v || c.kind === 'live') return;
  const el = document.querySelector('#screen [data-tvtime822]'); if (el) el.textContent = fmt(v.currentTime) + ' / ' + (isFinite(v.duration) ? fmt(v.duration) : '—');
  if (v.currentTime > 20 && isFinite(v.duration)) { const p = P(), done = v.duration - v.currentTime < 120, w = V.cur && V.cur.k === c.k822 ? V.cur : null; if (done) delete p.res[c.k822]; else p.res[c.k822] = { t: Math.round(v.currentTime), d: Math.round(v.duration), at: Date.now(), n: c.name, it: w && w.it, ep: w && w.ep, s: w && w.s }; const ks = Object.keys(p.res); if (ks.length > 200) delete p.res[ks[0]]; saveP(p); }
 }), 5000);
 function catsCol(p, t) {
  const C = visCats(t), all = catsOf(t).map(c => c.id), count = new Map(); (D.items[t] || []).forEach(x => count.set(x.cat, (count.get(x.cat) || 0) + 1));
  const rowBtn = (a, sel, label, n, fav) => `<button data-act="${a}" style="flex:1;min-width:0;min-height:50px;text-align:left;padding:8px 14px;border-radius:14px;font-size:18px;font-weight:800;background:${sel ? p.acc : fav ? '#8a6d00' : p.card2};color:${sel || fav ? '#fff' : p.txt};display:flex;align-items:center;gap:6px"><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${label}${sel ? ' ✓' : ''}</span><span style="opacity:.75;font-weight:600;font-size:15px">${n}</span></button>`;
  const row = c => { const i = all.indexOf(c.id);
   return `<div style="display:flex;align-items:center;gap:4px;margin-bottom:6px">${rowBtn('tv822:cat:' + enc(c.id), V.cat === c.id, (flagOf(c.name) ? flagOf(c.name) + ' ' : '') + e(cleanCat(c.name)), count.get(c.id) || 0)}${V.edit ? mini(p, 'tv822:cup:' + i, '▲', 'width:34px;height:34px') + mini(p, 'tv822:cdn:' + i, '▼', 'width:34px;height:34px') + pill(p, 'tv822:chid:' + enc(c.id), 'Masquer', 'width:86px;padding:0') : ''}</div>`; };
  const nf = (P().fav.live || []).length;
  return `${V.edit ? colHead(p, t) : ''}<div style="display:flex;margin-bottom:6px">${rowBtn('tv822:sec:fav', false, '★ Favoris', nf || '', true)}</div><div style="display:flex;margin-bottom:6px">${rowBtn('tv822:cat:', !V.cat, t === 'live' ? 'Toutes les chaînes' : 'Tout voir', itemsAll(t).length)}</div>${C.map(row).join('')}`;
 }
 // 8.29 : en Direct, la colonne de gauche peut montrer les chaînes en liste (switch Catégories / Chaînes)
 const itemsAll = t => { const p = P(), hc = new Set(p.hideCh), hcat = new Set(p.hid[t] || []); return (D.items[t] || []).filter(x => !hcat.has(x.cat) && !hc.has(x.k)); };
 const colMode = t => t === 'live' && !V.edit ? (store.get('tvCol829', 'chans') === 'cats' ? 'cats' : 'chans') : 'cats';
 function colHead(p, t) {
  if (t !== 'live' || V.edit) return `<div style="font-size:12px;font-weight:800;letter-spacing:.08em;color:${p.mut};padding:6px 12px 4px">CATÉGORIES</div>`;
  const m = colMode(t), sw = (k, l) => `<button data-act="tv822:col:${k}" style="flex:1;height:40px;border-radius:10px;font-size:15px;font-weight:800;background:${m === k ? p.acc : 'transparent'};color:${m === k ? p.onAcc || '#fff' : p.txt}">${l}</button>`;
  return `<div data-col829="${m}" style="display:flex;gap:4px;padding:3px;margin:2px 2px 6px;border-radius:12px;background:${p.card2}">${sw('cats', '🗂 Catégories')}${sw('chans', '📺 Chaînes')}</div>`;
 }
 function chansCol(p, t, simple, override) {
  const L = override || itemsOf(t); LIST[t] = L; const n = Math.min(L.length, V.n), C = visCats(t);
  const pick = `<select data-tv822="cat" aria-label="Catégorie" style="width:100%;height:44px;border-radius:10px;background:${p.card2};color:${p.txt};border:1px solid #8899aa55;padding:0 10px;font-size:15px;margin-bottom:6px"><option value="">Toutes les catégories (${itemsAll(t).length})</option>${C.map(c => `<option value="${e(c.id)}" ${V.cat === c.id ? 'selected' : ''}>${e(c.name)}</option>`).join('')}</select>`;
  const row = (it, i) => { const pl = IP.T.cur && IP.T.cur.k822 === it.k, fav = isFav(it);
   return `<div style="display:flex;align-items:center;gap:2px;border-radius:14px;margin-bottom:6px;background:${pl ? p.acc : p.card2};${pl ? 'outline:3px solid #fff' : ''}"><button data-act="tv822:open:${t}:${i}" style="flex:1;min-width:0;min-height:76px;display:flex;align-items:center;gap:12px;padding:8px;text-align:left;color:${pl ? '#fff' : p.txt}"><span style="width:88px;height:62px;flex:none;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden">${imgOf(it, false)}</span><span style="min-width:0;flex:1"><b style="display:block;font-size:20px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${pl ? '▶ ' : ''}${flagOf(it.name) ? flagOf(it.name) + ' ' : ''}${e(it.name)}</b>${epgMode() ? (epgWant(it), `<span data-epg822="${e(it.k)}" style="display:block;font-size:15px;color:${pl ? '#dbe7f5' : p.mut};line-height:1.35;margin-top:2px">${epgLine(it, p)}</span>`) : ''}</span></button><button data-act="tv822:fav:${t}:${i}" aria-label="Favori" style="flex:none;width:58px;height:58px;border-radius:29px;background:${fav ? '#000a' : 'transparent'};color:${fav ? '#FFD24A' : pl ? '#fff' : p.mut};font-size:30px">${fav ? '★' : '☆'}</button></div>`; };
  return `${simple ? '' : colHead(p, t) + pick}${L.slice(0, n).map(row).join('') || `<div style="padding:12px;color:${p.mut}">Rien dans cette catégorie.</div>`}${L.length > n ? `<div style="padding:6px">${btn(p, 'tv822:more', 'Afficher plus (' + (L.length - n) + ')', false, 'width:100%')}</div>` : ''}`;
 }
 // Grand écran à droite (pays à gauche), programme TV en dessous
 function bigPlayer(p) {
  const c = IP.T.cur;
  if (!c || IP.T.from !== 'tv') return `<div style="${box(p, 'padding:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;min-height:min(54vh,520px)')}"><span style="font-size:64px">📺</span><b style="font-size:28px">${V.catOpen ? 'Touche une chaîne à gauche' : 'Choisis un pays à gauche'}</b><span style="color:${p.mut};font-size:15px">${V.catOpen ? 'Elle s’affiche ici en grand, avec le programme TV juste en dessous. « ‹ Pays » en haut à gauche pour revenir aux pays.' : '★ Favoris est toujours en premier. Touche un pays : le panneau glisse vers la gauche et toutes ses chaînes s’ouvrent, avec leur logo. Touche ensuite une chaîne : elle s’affiche ici en grand.'}</span></div>`;
  const vod = c.kind && c.kind !== 'live', conf = IP.conf();
  return `<div style="position:relative;border-radius:14px;overflow:hidden;background:#000;height:min(54vh,540px);flex:none"><div id="tvslot820" style="position:absolute;inset:0"></div><div data-act="tv822:full" aria-label="Plein écran" style="position:absolute;inset:0;z-index:1"></div>
   <div id="tvveil820" style="position:absolute;inset:0;z-index:2;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#000;color:#fff;text-align:center;padding:20px"><div style="font-size:42px">🔇🖼️</div><b style="font-size:20px">Image coupée en roulant</b><span style="font-size:15px;opacity:.8">Le son continue. L’image revient à l’arrêt.</span></div>
   ${errHtml(p)}</div>
   <div style="${box(p, 'padding:8px 12px;margin-top:8px')}"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px"><span style="font-size:14px;font-weight:800;letter-spacing:.06em;color:${p.acc}">${vod ? '▶ EN LECTURE' : '● EN DIRECT'}</span><b style="font-size:28px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(c.name)}</b>${btn(p, 'tv822:full', '⛶ Plein écran', true, 'min-height:42px;padding:0 12px')}${btn(p, 'tv820:pip', '🗗 Petit écran', false, 'min-height:42px;padding:0 12px')}${btn(p, 'tv820:stop', '■ Arrêter', false, 'min-height:42px;padding:0 12px')}${chipBtn(p, 'tv820:fit:' + (conf.fit === 'cover' ? 'contain' : 'cover'), conf.fit === 'cover' ? 'Image entière' : 'Plein écran', false, 'height:42px;font-size:13px')}</div>${vod ? `<span style="color:${p.mut}">Film ou épisode en cours : pas de programme.</span>` : V.cur && V.cur.it ? `<div data-epgcur822>${epgBlock(V.cur.it, p)}</div>` : ''}</div>`;
 }
 // Réglage « Masqués » : tout masquer ou remettre d'ici, sans passer par la liste
 function hiddenHtml(p) {
  const t = V.pt || 'live'; if (!D.items[t] && !D.busy[t] && !D.err[t]) setTimeout(() => load(t), 0);
  const pr = P(), C = catsOf(t), h = pr.hid[t] || [], count = new Map(); (D.items[t] || []).forEach(x => count.set(x.cat, (count.get(x.cat) || 0) + 1));
  if (!V.pcat || !C.some(c => c.id === V.pcat)) V.pcat = (C.find(c => !h.includes(c.id)) || C[0] || {}).id || '';
  const types = `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">${TYPES.map(([k, l]) => chipBtn(p, 'tv822:pt:' + k, l, t === k)).join('')}<span style="font-size:14px;color:${p.mut};margin-left:6px">Enlève de la liste les pays dont tu n’as pas besoin : « Masquée » les cache tout de suite, rien n’est supprimé, « Visible » les remet. ▲ ▼ pour ranger dans ton ordre (★ Favoris reste toujours en premier).</span></div>`;
  if (D.busy[t]) return types + `<div style="${box(p, 'padding:18px')}">⏳ Chargement…</div>`;
  const catRow = (c, i) => { const x = h.includes(c.id), sel = c.id === V.pcat;
   return `<div style="flex:none;display:flex;align-items:center;gap:4px;padding:3px;border-radius:10px;${sel ? 'background:' + p.acc + '33;box-shadow:inset 3px 0 0 ' + p.acc : ''}"><button data-act="tv822:pcat:${enc(c.id)}" style="flex:1;min-width:0;text-align:left;padding:8px 8px;color:${p.txt};font-size:15px;font-weight:${sel ? 800 : 600};${x ? 'opacity:.55;text-decoration:line-through' : ''}"><span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${flagOf(c.name) ? flagOf(c.name) + ' ' : ''}${e(cleanCat(c.name))} <span style="opacity:.6;font-weight:500">${count.get(c.id) || 0}</span></span></button>${mini(p, 'tv822:pc:' + t + ':' + i + ':u', '▲', 'width:38px;height:38px')}${mini(p, 'tv822:pc:' + t + ':' + i + ':d', '▼', 'width:38px;height:38px')}<button data-act="tv822:hcat:${t}:${enc(c.id)}" style="flex:none;width:92px;height:38px;border-radius:10px;font-size:13px;font-weight:800;background:${x ? '#e0312b' : '#2E9E5B'};color:#fff">${x ? 'Masquée' : 'Visible'}</button></div>`; };
  const L = V.pcat ? catItems(t, V.pcat) : [], n = Math.min(L.length, V.n); LIST.perso = L;
  const itRow = (it, i) => `<div style="display:flex;align-items:center;gap:6px;padding:5px 6px;border-radius:10px;background:${p.card2}"><b style="width:30px;text-align:right;color:${p.mut};flex:none">${i + 1}</b><span style="width:46px;height:34px;flex:none;border-radius:6px;background:#0006;display:flex;align-items:center;justify-content:center;overflow:hidden">${imgOf(it, false)}</span><b style="flex:1;min-width:0;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(it.name)}</b>${mini(p, 'tv822:pi:top:' + i, '⤒', 'width:42px;height:42px')}${mini(p, 'tv822:pi:u:' + i, '▲', 'width:42px;height:42px')}${mini(p, 'tv822:pi:d:' + i, '▼', 'width:42px;height:42px')}<button data-act="tv822:prm:${i}" style="flex:none;height:42px;padding:0 12px;border-radius:10px;font-size:14px;font-weight:800;background:#e0312b;color:#fff">✕ Retirer</button></div>`;
  const all = D.items[t] || [], gone = pr.hideCh.filter(k => k.startsWith(t + ':'));
  const goneHtml = gone.length ? `<div style="${box(p, 'padding:10px 12px;margin-top:10px')}"><b style="font-size:16px">${WORD[t][1][0].toUpperCase() + WORD[t][1].slice(1)} retirées · ${gone.length}</b>${gone.slice(0, 200).map(k => { const it = all.find(x => x.k === k); return `<div style="display:flex;align-items:center;gap:8px;padding:4px 0"><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">🚫 ${e(it ? it.name : k)}</span>${pill(p, 'tv822:unhide:' + enc(k), '↩ Remettre', 'background:#2E9E5B;color:#fff')}</div>`; }).join('')}</div>` : '';
  const pc = C.find(c => c.id === V.pcat);
  return `${types}<div style="display:grid;grid-template-columns:400px minmax(0,1fr);gap:14px;min-height:0;flex:1">
   <div class="scroll" style="${box(p, 'padding:8px;overflow:auto;min-height:0;display:flex;flex-direction:column;gap:2px')}"><b style="flex:none;font-size:13px;letter-spacing:.06em;color:${p.mut};padding:4px 6px">🌍 PAYS ET CATÉGORIES · ▲ ▼ pour ranger · Visible / Masquée</b>${C.map(catRow).join('') || `<div style="padding:10px;color:${p.mut}">Aucune catégorie.</div>`}</div>
   <div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px"><div style="display:flex;align-items:baseline;gap:10px;margin:2px 0 8px"><b style="font-size:20px">${pc ? (flagOf(pc.name) ? flagOf(pc.name) + ' ' : '') + e(cleanCat(pc.name)) : ''}</b><span style="color:${p.mut}">${nb(L.length, t)} · ⤒ en haut · ▲ ▼ ordre · ✕ retirer</span><span style="flex:1"></span>${L.length && (pr.cord[t] || {})[V.pcat] ? pill(p, 'tv822:preset', '↺ Ordre d’origine') : ''}</div>
   <div style="display:flex;flex-direction:column;gap:6px">${L.slice(0, n).map(itRow).join('')}</div>${L.length > n ? `<div style="margin-top:8px">${btn(p, 'tv822:more', 'Afficher plus (' + (L.length - n) + ')')}</div>` : ''}${goneHtml}</div></div>`;
 }
 function stateBox(p, t) {
  if (D.busy[t]) return `<div style="${box(p, 'padding:24px;font-size:18px;display:flex;gap:14px;align-items:center')}"><span style="font-size:30px">⏳</span><span>Chargement de tes ${WORD[t][1]}…<div style="font-size:14px;color:${p.mut}">Une grosse liste peut prendre jusqu’à 30 secondes.</div></span></div>`;
  if (D.err[t] && !(D.items[t] || []).length) return `<div style="${box(p, 'padding:22px;font-size:16px')}"><b style="font-size:19px;color:#F0B070">⚠ Impossible de charger tes ${WORD[t][1]}</b><div style="margin-top:6px">${e(D.err[t])}</div><div style="margin-top:14px;display:flex;gap:8px">${btn(p, 'tv822:reload', '↻ Réessayer', true)}${btn(p, 'tv822:sec:lists', '⚙ Vérifier ma liste')}</div></div>`;
  return '';
 }
 // Films et Séries, en haut : Derniers regardés ET Favoris (demande de
 // Roudousa), pour retrouver facilement et appuyer dessus pour reprendre.
 function recentFavHtml(p, t) {
  const R = Object.entries(P().res).filter(([, r]) => r && r.it && r.n && (t === 'series' ? (r.ep || r.it.t === 'series') : r.it.t === t)).sort((a, b) => b[1].at - a[1].at).slice(0, 4);
  const F = (P().fav[t] || []).slice(0, 4);
  LIST.res = R.map(([k, r]) => Object.assign({ k }, r));
  LIST['fv' + t] = F;
  const card = (act, it, sub, pctv, star) => `<button data-act="${act}" style="${box(p, 'position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;padding:8px;text-align:left;color:' + p.txt)}"><span style="width:56px;height:80px;flex:none;border-radius:8px;overflow:hidden;background:#0006;display:block">${imgOf(it, true)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:19px;line-height:1.25;max-height:48px;overflow:hidden">${star ? '<span style="color:#FFD24A">★ </span>' : ''}${e(it.name)}</b><span style="display:block;font-size:15px;color:${p.acc};font-weight:700;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${sub}</span></span><span style="flex:none;width:52px;height:52px;border-radius:26px;background:${p.acc};color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px">▶</span>${pctv ? `<span style="position:absolute;left:0;bottom:0;height:6px;width:${Math.min(100, pctv)}%;background:${p.acc}"></span>` : ''}</button>`;
  const sect = (title, cards, empty) => `<b style="font-size:22px;display:block;margin:4px 0 8px">${title}</b>${cards.length ? `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px">${cards.join('')}</div>` : `<div style="color:${p.mut};font-size:15.5px;margin-bottom:14px">${empty}</div>`}`;
  const recent = R.map(([, r], i) => card('tv822:resume:' + i, r.it, `⏯ Reprendre à ${fmt(r.t)} sur ${fmt(r.d)}${r.ep ? ' · S' + (r.s || 1) + ' E' + r.ep.n : ''}`, r.d ? r.t / r.d * 100 : 0));
  const favs = F.map((it, i) => card('tv822:open:fv' + t + ':' + i, it, t === 'series' ? 'Ouvrir les saisons et épisodes' : 'Regarder', 0, true));
  return sect('⏯ Derniers regardés', recent, t === 'series' ? 'Rien pour l’instant : dès que tu regardes un épisode, il arrive ici pour reprendre facilement.' : 'Rien pour l’instant : dès que tu regardes un film, il arrive ici pour reprendre facilement.')
   + sect('★ Favoris', favs, 'Pas encore de favori : touche l’étoile ☆ sur ' + (t === 'series' ? 'une série' : 'un film') + ', il arrive ici.');
 }
 // Direct, comme une vraie appli IPTV (demande de Roudousa) : à gauche tous les pays / catégories rangés, le lecteur à droite
 // (★ Favoris toujours en premier en haut, drapeau + code du pays). Toucher un
 // pays : le panneau slide vers la gauche et ouvre directement toutes ses
 // chaînes, logo à côté de chacune. « ‹ Pays » slide en retour. Le paramètre
 // « ⚙ Masquer / ranger » enlève les pays inutiles de la liste (masqués, pas
 // supprimés, réaffichables) et change leur ordre.
 function liveCountriesHtml(p) {
  const C = visCats('live'), count = new Map(); (D.items.live || []).forEach(x => count.set(x.cat, (count.get(x.cat) || 0) + 1));
  const nf = (P().fav.live || []).length;
  const row = (a, sel, inner, n, fav) => `<button data-act="${a}" style="flex:none;width:100%;min-height:54px;text-align:left;padding:6px 12px;border-radius:14px;font-size:20px;font-weight:800;background:${sel ? p.acc : fav ? '#8a6d00' : p.card2};color:${sel || fav ? '#fff' : p.txt};display:flex;align-items:center;gap:10px">${inner}<span style="opacity:.75;font-weight:600;font-size:15px">${n}</span><span aria-hidden="true" style="flex:none;font-size:24px;opacity:.85">›</span></button>`;
  const label = t => `<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</span>`;
  return `<div style="flex:none;display:flex;align-items:center;gap:8px;padding:2px 4px 8px"><b style="flex:1;min-width:0;font-size:15px;letter-spacing:.05em;color:${p.mut};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">🌍 PAYS ET CATÉGORIES</b><button data-act="tv822:countries" style="flex:none;min-height:44px;padding:0 14px;border-radius:12px;background:${p.card2};color:${p.txt};font-size:15px;font-weight:800">⚙ Masquer / ranger</button></div>
   <div class="scroll" style="overflow:auto;min-height:0;flex:1;padding-right:2px;display:flex;flex-direction:column;gap:6px">${row('tv822:cat:__fav', V.cat === '__fav', `<span style="flex:none;font-size:28px;line-height:1;color:#FFD24A">★</span>${label('Favoris')}`, nf || '', true)}${C.map(c => row('tv822:cat:' + enc(c.id), V.cat === c.id, `${flagBadge(c.name, true)}${label(e(cleanCat(c.name)))}`, count.get(c.id) || 0)).join('') || `<div style="padding:12px;color:${p.mut}">Aucun pays visible. Touche « ⚙ Masquer / ranger » pour en remettre.</div>`}${row('tv822:cat:', V.catOpen && !V.cat, `<span style="flex:none;font-size:26px;line-height:1">📺</span>${label('Toutes les chaînes')}`, itemsAll('live').length)}</div>`;
 }
 function liveChansHtml(p) {
  const fav = V.cat === '__fav', c = catsOf('live').find(x => x.id === V.cat);
  const name = fav ? '★ Favoris' : V.cat ? (c ? c.name : V.cat) : 'Toutes les chaînes';
  const L = fav ? (P().fav.live || []) : null, n = fav ? L.length : itemsOf('live').length;
  return `<div style="flex:none;display:flex;align-items:center;gap:8px;padding:2px 4px 8px"><button data-act="tv822:catback" aria-label="Retour aux pays" style="flex:none;min-height:48px;padding:0 16px;border-radius:12px;background:${p.acc};color:#fff;font-size:18px;font-weight:900">‹ Pays</button>${fav ? `<span style="flex:none;font-size:28px;line-height:1;color:#FFD24A">★</span>` : flagBadge(name, true)}<b style="flex:1;min-width:0;font-size:21px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(fav ? 'Favoris' : cleanCat(name))} <span style="font-size:15px;font-weight:600;color:${p.mut}">· ${nb(n, 'live')}</span></b></div>
   <div class="scroll" style="overflow:auto;min-height:0;flex:1;padding:2px 2px 0 0">${fav && !L.length ? `<div style="padding:14px;color:${p.mut};font-size:17px;line-height:1.45">Pas encore de chaîne favorite.<br>Dans un pays, touche l’étoile ☆ d’une chaîne : elle arrive ici, toujours en premier.</div>` : chansCol(p, 'live', true, L)}</div>`;
 }
 function liveHtml(p) {
  // Ouverture directe sur la dernière chaîne (point 2), une seule fois par ouverture de l'appli.
  if (!V._auto && !IP.T.cur && V.lastK && (D.items.live || []).length) { V._auto = true; const it = (D.items.live || []).find(x => x.k === V.lastK); if (it) setTimeout(() => { if (!IP.T.cur) play(it); }, 0); }
  const open = !!V.catOpen, slide = V._slide;
  // Le panneau de gauche contient les deux écrans côte à côte ; on part de
  // l'ancien écran puis on slide vers le nouveau (vers la gauche en ouvrant
  // un pays, vers la droite en revenant aux pays). L'horodatage garde le
  // mouvement continu même si la page se redessine pendant le slide.
  const DUR = 480, el = slide ? Math.min(1, (Date.now() - (V._slideAt || 0)) / DUR) : 1;
  if (el >= 1) V._slide = '';
  const ease = 1 - Math.pow(1 - el, 3), a = slide === 'open' ? 0 : slide === 'back' ? -50 : (open ? -50 : 0), b = open ? -50 : 0;
  const from = (a + (b - a) * ease).toFixed(2) + '%', to = b + '%', left = Math.max(0, Math.round(DUR * (1 - el)));
  if (slide && el < 1) setTimeout(() => { const n = document.querySelector('#screen [data-tvslide830]'); if (n) n.style.transform = `translateX(${to})`; }, 40);
  // 8.53 : une seule colonne à gauche. Toucher un pays replie/remplace
  // le choix des pays par ses chaînes, au même endroit ; le lecteur reste
  // en grand au milieu/droite. Le panneau hors champ est non touchable.
  return `<div data-tv853="${open ? 'chaines' : 'pays'}" style="display:grid;grid-template-columns:minmax(340px,40%) minmax(0,1fr);gap:12px;min-height:0;flex:1">
   <div style="${box(p, 'padding:8px;min-height:0;overflow:hidden;contain:layout paint')}"><div data-tvslide830="1" style="display:flex;width:200%;height:100%;min-height:0;box-sizing:border-box;transform:translateX(${from});transition:transform ${left}ms cubic-bezier(.25,.9,.3,1);will-change:transform">
    <div data-tv853-panel="pays" aria-hidden="${open}" style="width:50%;flex:none;min-height:0;box-sizing:border-box;display:flex;flex-direction:column;padding-right:8px;${open ? 'pointer-events:none;' : ''}">${liveCountriesHtml(p)}</div>
    <div data-tv853-panel="chaines" aria-hidden="${!open}" style="width:50%;flex:none;min-height:0;box-sizing:border-box;display:flex;flex-direction:column;${open ? '' : 'pointer-events:none;'}">${liveChansHtml(p)}</div>
   </div></div>
   <div class="scroll" data-tv853-player="1" style="overflow:auto;min-height:0;padding-bottom:20px">${bigPlayer(p)}</div></div>`;
 }
 function secHtml(p, t) {
  if (!D.items[t] && !D.busy[t] && !D.err[t]) setTimeout(() => load(t), 0);
  const st = stateBox(p, t); if (st) return st;
  if (t === 'series' && V.ser) return seriesHtml(p);
  const L = itemsOf(t), title = V.cat ? e(cleanCat((catsOf(t).find(c => c.id === V.cat) || {}).name || '')) : (t === 'vod' ? 'Tous les films' : 'Toutes les séries');
  const banner = V.edit ? `<div style="${box(p, 'padding:10px 14px;margin-bottom:10px;display:flex;gap:12px;align-items:center;box-shadow:inset 0 0 0 2px ' + p.acc)}"><span style="font-size:26px">✏️</span><span style="flex:1;font-size:14.5px;line-height:1.35"><b style="font-size:16px">Mode Organiser</b> — ▲ ▼ changent l’ordre des catégories. « Masquer » enlève une catégorie ou une ${WORD[t][0]} tout de suite (rien n’est supprimé : tout se remet dans ⚙ Personnaliser).</span>${btn(p, 'tv822:sec:hidden', '⚙ Personnaliser')}${btn(p, 'tv822:edit0', '✓ Terminé', true)}</div>` : '';
  if (t === 'live' && !V.edit) return liveHtml(p);
  return `${banner}<div style="display:grid;grid-template-columns:${V.edit ? 380 : 300}px minmax(0,1fr);gap:14px;min-height:0;flex:1"><div class="scroll" style="${box(p, 'padding:8px;overflow:auto;min-height:0')}">${catsCol(p, t)}</div>
   <div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px">${t !== 'live' && !V.edit && !V.cat ? recentFavHtml(p, t) : ''}<div style="display:flex;align-items:baseline;gap:10px;margin:2px 0 10px"><b style="font-size:24px">${title}</b><span style="color:${p.mut};font-size:16px">${nb(L.length, t)}</span><span style="flex:1"></span>${V.edit ? '' : `<span style="font-size:14px;color:${p.mut}">Touche pour regarder · ☆ favori</span>`}</div>
   ${L.length ? gridHtml(p, t, L, t) : `<div style="${box(p, 'padding:22px;color:' + p.mut + ';font-size:18px')}">Rien dans cette catégorie pour l’instant.</div>`}</div></div>`;
 }
 function seriesHtml(p) {
  const it = V.ser, E = D.ep[it.k]; if (!E && !D.epBusy) setTimeout(() => episodes(it), 0);
  const S = E ? Object.keys(E.seasons).map(Number).sort((a, b) => a - b) : [], s = V.season != null && S.includes(V.season) ? V.season : S[0], L = E && s != null ? E.seasons[s] : [];
  LIST.ep = L.map(x => Object.assign({}, x, { _s: s }));
  const total = S.reduce((a, x) => a + (E.seasons[x] || []).length, 0);
  // Reprendre : le dernier épisode commencé de cette série, en très gros.
  const R = Object.entries(P().res).filter(([k, r]) => r && r.ep && k.startsWith(it.k + ':')).sort((a, b) => b[1].at - a[1].at);
  LIST.res = R.map(([k, r]) => Object.assign({ k }, r));
  const resume = R.length ? `<button data-act="tv822:resume:0" style="width:100%;position:relative;overflow:hidden;display:flex;align-items:center;gap:16px;padding:16px 20px;margin-bottom:14px;border-radius:18px;background:${p.acc};color:#fff;text-align:left"><span style="flex:none;width:68px;height:68px;border-radius:34px;background:#0006;display:flex;align-items:center;justify-content:center;font-size:30px">▶</span><span style="flex:1;min-width:0"><b style="display:block;font-size:30px;line-height:1.1">⏯ Reprendre · Saison ${R[0][1].s || 1} · Épisode ${R[0][1].ep.n}</b><span style="display:block;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:4px">${e(R[0][1].ep.title || it.name)} · à ${fmt(R[0][1].t)} sur ${fmt(R[0][1].d)}</span></span><span style="position:absolute;left:0;bottom:0;height:7px;width:${Math.min(100, R[0][1].t / R[0][1].d * 100)}%;background:#fff"></span></button>` : '';
  return `<div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px"><div style="display:flex;gap:16px;align-items:flex-start;margin-bottom:12px">${btn(p, 'tv822:serx', '‹ Toutes les séries')}${it.logo ? `<span style="width:104px;aspect-ratio:2/3;flex:none;border-radius:10px;overflow:hidden;background:#0006;display:block">${imgOf(it, true)}</span>` : ''}<div style="flex:1;min-width:0"><b style="font-size:30px;line-height:1.15">${e(it.name)}</b><div style="color:${p.mut};font-size:16px;margin-top:4px">${S.length ? S.length + ' saison' + (S.length > 1 ? 's' : '') + ' · ' + total + ' épisode' + (total > 1 ? 's' : '') : 'Chargement des saisons…'}</div><div style="color:${p.mut};font-size:14.5px;margin-top:6px;max-height:66px;overflow:hidden">${e((E && E.plot) || it.plot || '')}</div><div style="margin-top:8px">${btn(p, 'tv822:favser', isFav(it) ? '★ Dans mes favoris' : '☆ Ajouter aux favoris', false, isFav(it) ? 'color:#FFD24A' : '')}</div></div></div>
   ${resume}
   ${D.epBusy ? `<div style="${box(p, 'padding:18px')}">⏳ Chargement des saisons et épisodes…</div>` : E && E.err ? `<div style="color:#F0B070">${e(E.err)}</div>` : `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px"><b style="font-size:17px;color:${p.mut}">Saisons :</b>${S.map(x => chipBtn(p, 'tv822:season:' + x, 'Saison ' + x, x === s, 'min-height:52px;padding:0 20px;font-size:18px')).join('')}</div>
   <b style="font-size:20px;display:block;margin-bottom:8px">Saison ${s} · ${L.length} épisode${L.length > 1 ? 's' : ''}</b>
   <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${L.map((x, i) => { const k = it.k + ':' + x.id, r = P().res[k], pl = IP.T.cur && IP.T.cur.k822 === k; return `<button data-act="tv822:ep:${i}" style="${box(p, 'position:relative;overflow:hidden;display:flex;gap:12px;align-items:center;padding:12px;text-align:left;color:' + p.txt + ';' + (pl ? 'outline:3px solid ' + p.acc : ''))}"><span style="flex:none;width:56px;height:56px;border-radius:28px;background:${pl ? p.acc : p.card2};display:flex;align-items:center;justify-content:center;font-size:22px">▶</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14px;color:${p.mut}">Saison ${s} · Épisode ${x.n}</b><b style="display:block;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(x.title)}</b><span style="font-size:14px;font-weight:${r ? 800 : 400};color:${r ? p.acc : p.mut}">${r ? '⏯ Reprendre à ' + fmt(r.t) + (x.dur ? ' · ' + e(x.dur) : '') : e(x.dur || 'Touche pour regarder')}</span></span>${r && r.d ? `<span style="position:absolute;left:0;bottom:0;height:5px;width:${Math.min(100, r.t / r.d * 100)}%;background:${p.acc}"></span>` : ''}</button>`; }).join('') || 'Aucun épisode.'}</div>`}</div>`;
 }
 function favHtml(p) {
  const F = P().fav, any = TYPES.some(([t]) => (F[t] || []).length);
  if (!any) return `<div style="${box(p, 'padding:24px;font-size:17px')}"><b style="font-size:20px">Pas encore de favoris</b><div style="color:${p.mut};margin-top:6px">Dans Direct, Films ou Séries, touche l’étoile ☆ d’une chaîne, d’un film ou d’une série : elle arrive ici.</div></div>`;
  return `<div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px"><div style="font-size:13px;color:${p.mut};margin-bottom:6px">Touche pour regarder · ▲ ▼ pour changer l’ordre · « Retirer » pour l’enlever des favoris</div>${TYPES.map(([t, l]) => { const L = F[t] || []; if (!L.length) return ''; LIST['f' + t] = L;
   return `<b style="font-size:24px;display:block;margin:6px 0 10px">${l} · ${L.length}</b><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:16px">${L.map((it, i) => { const pl = IP.T.cur && IP.T.cur.k822 === it.k; return `<div style="${box(p, 'display:flex;align-items:center;gap:6px;padding:10px;' + (pl ? 'background:' + p.acc + ';outline:3px solid #fff' : ''))}"><span style="flex:none;font-size:30px;color:#FFD24A">★</span><button data-act="tv822:open:f${t}:${i}" style="flex:1;min-width:0;min-height:72px;display:flex;align-items:center;gap:12px;text-align:left;color:${pl ? '#fff' : p.txt}"><span style="width:84px;height:60px;flex:none;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden">${imgOf(it, false)}</span><span style="min-width:0"><b style="display:block;font-size:21px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${pl ? '▶ ' : ''}${e(it.name)}</b>${t === 'live' && epgMode() ? (epgWant(it), `<span data-epg822="${e(it.k)}" style="display:block;font-size:15px;color:${pl ? '#dbe7f5' : p.mut}">${epgLine(it, p)}</span>`) : ''}</span></button>${mini(p, 'tv822:fup:' + t + ':' + i, '▲', 'width:48px;height:48px')}${mini(p, 'tv822:fdn:' + t + ':' + i, '▼', 'width:48px;height:48px')}${pill(p, 'tv822:fdel:' + t + ':' + i, 'Retirer', 'height:48px;font-size:15px')}</div>`; }).join('')}</div>`; }).join('')}</div>`;
 }
 function searchHtml(p) {
  const q = V.q.toLowerCase(); let body = '';
  if (q.length >= 2) {
   TYPES.forEach(([t]) => { if (!D.items[t] && !D.busy[t]) setTimeout(() => load(t), 0); });
   const hc = new Set(P().hideCh);
   body = TYPES.map(([t, l]) => { const L = (D.items[t] || []).filter(x => !hc.has(x.k) && x.name.toLowerCase().includes(q)).slice(0, 60); return D.busy[t] ? `<div style="color:${p.mut};margin:8px 0">${l} : chargement…</div>` : L.length ? `<b style="font-size:24px;display:block;margin:12px 0 10px">${l} · ${L.length}${L.length === 60 ? '+' : ''}</b>${gridHtml(p, t, L, 's' + t)}` : ''; }).join('') || `<div style="${box(p, 'padding:18px;color:' + p.mut)}">Aucun résultat pour « ${e(V.q)} ».</div>`;
  } else body = `<div style="color:${p.mut};font-size:15px">Tape au moins 2 lettres : la recherche se fait dans tes chaînes, tes films et tes séries en même temps.</div>`;
  return `<div style="display:flex;gap:10px;margin-bottom:12px"><div style="position:relative;flex:1;min-width:0"><input id="tvq822" value="${e(V.q)}" placeholder="🔎 Nom d’une chaîne, d’un film ou d’une série" style="${inp(p)};height:72px;font-size:23px;border-radius:16px;padding:0 76px 0 20px;width:100%"><button data-act="tv822:mic" aria-label="Dicter la recherche" title="Dicter (ou micro du clavier)" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);width:54px;height:54px;border-radius:27px;background:${p.card};color:${p.txt};font-size:27px">🎙️</button></div><button data-act="tv822:find" style="min-height:72px;padding:0 30px;border-radius:16px;background:${p.acc};color:#fff;font-size:22px;font-weight:900">Chercher</button></div><div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px">${body}</div>`;
 }
 // Lien complet collé (…/get.php?username=…&password=…) : on en tire serveur, identifiant et mot de passe.
 function parseLink(s) { try { const u = new URL(/^https?:\/\//i.test(s) ? s : 'http://' + s), us = u.searchParams.get('username'), pw = u.searchParams.get('password'); return us && pw ? { srv: u.origin, user: us, pass: pw } : null; } catch (err) { return null; } }
 function formHtml(p) {
  const f = V.form, L = lists(), first = !L.length;
  const lab = (t, hint, field) => `<label style="display:flex;flex-direction:column;gap:6px;min-width:0"><b style="font-size:15px">${t}</b>${field}${hint ? `<span style="font-size:13px;color:${p.mut}">${hint}</span>` : ''}</label>`;
  const typeCard = (k, ic, t, d) => `<button data-act="tv822:ftype:${k}" style="${box(p, 'flex:1;display:flex;gap:12px;align-items:flex-start;padding:14px;text-align:left;color:' + p.txt + ';' + (f.type === k ? 'box-shadow:inset 0 0 0 3px ' + p.acc : 'box-shadow:inset 0 0 0 1px ' + (p.line || '#ffffff22')))}"><span style="font-size:30px">${ic}</span><span><b style="font-size:17px;display:block">${f.type === k ? '● ' : '○ '}${t}</b><span style="font-size:13.5px;color:${p.mut}">${d}</span></span></button>`;
  const step = (n, t) => `<div style="display:flex;gap:10px;align-items:center;margin-top:4px"><span style="width:30px;height:30px;border-radius:15px;background:${p.acc};color:${p.onAcc || '#fff'};display:flex;align-items:center;justify-content:center;font-weight:800">${n}</span><b style="font-size:18px">${t}</b></div>`;
  return `<div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px"><div style="display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:14px;align-items:start">
   <div id="tvform822" style="${box(p, 'padding:16px;display:flex;flex-direction:column;gap:12px')}"><b style="font-size:22px">${first ? '👋 Ajoute ta liste IPTV pour commencer' : f.id ? '✏️ Modifier la liste' : '➕ Ajouter une liste'}</b>
   ${step(1, 'Ce que ton fournisseur t’a donné')}
   <div style="display:flex;gap:10px">${typeCard('xtream', '🔐', 'Un identifiant et un mot de passe', 'Une adresse de serveur, un « username » et un « password » (compte Xtream Codes). Le plus courant.')}${typeCard('m3u', '📃', 'Un seul lien', 'Un lien qui finit par .m3u / .m3u8 ou qui contient « get.php ».')}</div>
   ${step(2, 'Tes informations')}
   ${f.type === 'xtream' ? `${lab('Adresse du serveur', 'Ex. : http://monserveur.com:8080 — tu peux aussi coller ici le lien complet reçu, je trouve le reste tout seul.', `<input id="tvs822" value="${e(f.srv || '')}" placeholder="http://…:8080" inputmode="url" style="${inp(p)}">`)}
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${lab('Identifiant (username)', '', `<input id="tvu822" value="${e(f.user || '')}" placeholder="Identifiant" autocomplete="off" style="${inp(p)}">`)}${lab('Mot de passe (password)', '', `<div style="display:flex;gap:6px"><input id="tvp822" type="${V.pw ? 'text' : 'password'}" value="${e(f.pass || '')}" placeholder="Mot de passe" autocomplete="off" style="${inp(p)}">${mini(p, 'tv822:pw', V.pw ? '🙈' : '👁', 'width:50px;height:50px')}</div>`)}</div>`
   : lab('Lien de la liste', 'Commence par http:// ou https://', `<input id="tvm822" value="${e(f.m3u || '')}" placeholder="http://…/get.php?…  ou  …/liste.m3u" inputmode="url" style="${inp(p)}">`)}
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${lab('Nom de la liste', 'Pour la reconnaître si tu en as plusieurs.', `<input id="tvn822" value="${e(f.name || '')}" placeholder="Ex. : Mon IPTV" style="${inp(p)}">`)}${lab('Guide des programmes (facultatif)', 'Lien EPG / XMLTV, si ton fournisseur en donne un.', `<input id="tve822" value="${e(f.epg || '')}" placeholder="Laisse vide si tu n’en as pas" inputmode="url" style="${inp(p)}">`)}</div>
   ${step(3, 'Vérifier et enregistrer')}
   <div style="display:flex;gap:8px;flex-wrap:wrap">${f.type === 'xtream' ? btn(p, 'tv822:ftest', '🔌 Tester la connexion') : ''}${btn(p, 'tv822:fsave', '✓ Enregistrer et voir mes chaînes', true)}${first ? '' : btn(p, 'tv822:fx', 'Annuler')}</div>
   ${D.acct ? `<div style="${box(p, 'padding:12px;background:#2E9E5B22;color:#5BC07A;font-size:16px')}"><b>✓ Ça marche !</b> Compte ${e(D.acct.status || '')}${D.acct.trial ? ' (essai)' : ''}${D.acct.exp ? ' · valable jusqu’au ' + D.acct.exp.toLocaleDateString('fr-FR') : ''}${D.acct.max ? ' · ' + e(D.acct.act || 0) + ' écran(s) utilisé(s) sur ' + e(D.acct.max) : ''}</div>` : D.acctErr ? `<div style="${box(p, 'padding:12px;background:#F0B07022;color:#F0B070')}"><b>✗ ${e(D.acctErr)}</b></div>` : ''}</div>
   <div style="${box(p, 'padding:16px;display:flex;flex-direction:column;gap:10px;font-size:14.5px;line-height:1.4')}"><b style="font-size:17px">💡 Où trouver ces infos ?</b><span>Dans le mail ou le message reçu quand tu as pris ton abonnement IPTV. On y trouve souvent :</span><span><b>Host / URL / Server</b> → Adresse du serveur<br><b>Username</b> → Identifiant<br><b>Password</b> → Mot de passe<br><b>Lien M3U</b> → choisis « Un seul lien »</span><span style="color:${p.mut};font-size:13px">Tes identifiants restent sur l’autoradio : ils ne partent que vers ton serveur IPTV. L’appli lit seulement ce que ton fournisseur te donne.</span></div></div></div>`;
 }
 function listsHtml(p) {
  const L = lists(); if (V.form) return formHtml(p);
  return `<div class="scroll" style="overflow:auto;min-height:0"><div style="display:flex;flex-direction:column;gap:10px;max-width:980px"><div style="font-size:14px;color:${p.mut}">La liste <b style="color:${p.acc}">utilisée</b> est celle dont tu vois les chaînes. Tu peux en avoir plusieurs et passer de l’une à l’autre.</div>${L.map(l => { const a = l.id === activeId(); return `<div style="${box(p, 'display:flex;align-items:center;gap:12px;padding:12px;' + (a ? 'box-shadow:inset 0 0 0 3px ' + p.acc : ''))}"><span style="font-size:30px">${l.type === 'xtream' ? '🔐' : '📃'}</span><span style="flex:1;min-width:0"><b style="font-size:18px">${e(l.name || 'Sans nom')}</b>${a ? ` <span style="font-size:12px;font-weight:800;padding:2px 8px;border-radius:10px;background:${p.acc};color:${p.onAcc || '#fff'}">UTILISÉE</span>` : ''}<div style="font-size:13.5px;color:${p.mut};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l.type === 'xtream' ? 'Identifiant ' + e(l.user || '') + ' · ' + e(base(l)) : 'Lien · ' + e(l.m3u || '')}</div></span>
   ${a ? '' : btn(p, 'tv822:use:' + l.id, 'Utiliser cette liste', true)}${btn(p, 'tv822:edit:' + l.id, '✏️ Modifier')}${btn(p, 'tv822:del:' + l.id, V.del === l.id ? 'Appuie encore pour supprimer' : '🗑 Supprimer', false, V.del === l.id ? 'background:#e0312b;color:#fff' : '')}</div>`; }).join('')}
   ${btn(p, 'tv822:add', '➕ Ajouter une autre liste', true, 'align-self:flex-start')}</div></div>`;
 }
 function gearHtml(p) {
  const l = curList();
  const icon = (paths, bg) => `<span aria-hidden="true" style="flex:none;width:76px;height:76px;border-radius:24px;background:${bg};display:flex;align-items:center;justify-content:center;box-shadow:inset 0 2px 0 #ffffff55,0 8px 18px #0005"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths}</svg></span>`;
  const card = (a, ic, t, d, ex) => `<button data-tv853-setting="${t}" data-act="${a}" style="${box(p, 'display:flex;align-items:center;gap:18px;padding:20px;min-height:132px;text-align:left;color:' + p.txt + ';border-radius:26px')}">${ic}<span style="flex:1;min-width:0"><b style="font-size:28px;display:block;line-height:1.1">${t}</b><span style="display:block;color:${p.mut};font-size:17px;line-height:1.35;margin-top:5px">${d}</span><span style="display:block;font-size:15px;font-weight:800;margin-top:7px;opacity:.9">${ex}</span></span><span aria-hidden="true" style="flex:none;width:42px;height:42px;border-radius:50%;background:#ffffff18;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:900">›</span></button>`;
  return `<div class="scroll" data-tv853-settings="1" style="overflow:auto;min-height:0;padding-bottom:20px">
   <div style="display:flex;align-items:center;gap:16px;margin:2px 0 6px"><span style="width:64px;height:64px;border-radius:20px;background:linear-gradient(145deg,#5e5ce6,#bf5af2);display:flex;align-items:center;justify-content:center;color:#fff">${gear_svg.replace('width=\"30\" height=\"30\"','width=\"40\" height=\"40\"')}</span><span><b style="font-size:34px;display:block;line-height:1.05">Paramètres de la Télé</b><span style="color:${p.mut};font-size:17px">Touche une grande carte. Rien n’est supprimé.</span></span></div>
   <div style="color:${p.mut};font-size:16px;margin:8px 0 16px">${l ? 'Liste utilisée : <b style="color:' + p.txt + '">' + e(l.name || '') + '</b> · ' : ''}Tu peux revenir en arrière quand tu veux.</div>
   <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px">
    ${card('tv822:sec:hidden', icon('<circle cx="12" cy="12" r="8"/><path d="M3.5 12h17M12 4c2.4 2.2 3.6 5 3.6 8S14.4 17.8 12 20c-2.4-2.2-3.6-5-3.6-8S9.6 6.2 12 4z"/>', 'linear-gradient(145deg,#0a84ff,#30d158)'), 'Masquer / ranger', 'Choisis les pays que tu veux voir et mets-les dans ton ordre.', 'Exemple : garder France et Turquie en premier')}
    ${card('tv822:sec:lists', icon('<path d="M7 4h13M7 12h13M7 20h13"/><circle cx="3.5" cy="4" r="1" fill="#fff"/><circle cx="3.5" cy="12" r="1" fill="#fff"/><circle cx="3.5" cy="20" r="1" fill="#fff"/>', 'linear-gradient(145deg,#ff9f0a,#ff453a)'), 'Mes listes', 'Ajoute, modifie ou change ta liste de chaînes.', 'Exemple : passer d’une liste à une autre')}
    ${card('tv822:refresh', icon('<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3v5h-5"/>', 'linear-gradient(145deg,#30d158,#64d2ff)'), 'Actualiser', 'Recharge les nouvelles chaînes, films et séries.', 'À faire si une chaîne a disparu')}
    ${card('tv822:organize', icon('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>', 'linear-gradient(145deg,#bf5af2,#ff375f)'), 'Personnaliser', 'Range les catégories et les chaînes comme tu aimes.', 'Exemple : mettre tes chaînes préférées devant')}
   </div>
   <button data-act="tv822:sec:home" style="margin-top:14px;min-height:58px;padding:0 20px;border-radius:18px;background:${p.card2};color:${p.txt};font-size:18px;font-weight:900">🏠 Accueil TV complet</button>
  </div>`;
 }
 function homeHtml(p) {
  const l = curList(); if (l && !D.items.live && !D.busy.live && !D.err.live) setTimeout(() => load('live'), 0);
  const F = P().fav, nf = TYPES.reduce((s, [t]) => s + (F[t] || []).length, 0);
  const big = t => { const n = (D.items[t] || []).length, d = D.busy[t] ? '⏳ Chargement…' : D.items[t] ? nb(n, t) : D.err[t] ? '⚠ Erreur — touche pour réessayer' : 'Touche pour ouvrir';
   return `<button data-act="tv822:sec:${t}" style="${box(p, 'display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;padding:18px 20px;min-height:150px;text-align:left;color:' + p.txt)}"><span style="font-size:50px;line-height:1">${ICON[t]}</span><span><b style="font-size:26px;display:block">${NAME[t]}</b><span style="color:${p.mut};font-size:15px">${d}</span></span></button>`; };
  const small = (a, ic, t, d) => `<button data-act="${a}" style="${box(p, 'display:flex;align-items:center;gap:12px;padding:14px 16px;text-align:left;color:' + p.txt)}"><span style="font-size:30px">${ic}</span><span style="min-width:0"><b style="font-size:18px;display:block">${t}</b><span style="color:${p.mut};font-size:13.5px">${d}</span></span></button>`;
  const R = Object.entries(P().res).filter(([, r]) => r && r.it && r.n).sort((a, b) => b[1].at - a[1].at).slice(0, 6); LIST.res = R.map(([k, r]) => Object.assign({ k }, r));
  const resume = R.length ? `<b style="font-size:18px;display:block;margin:14px 0 8px">⏯ Reprendre</b><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${R.map(([, r], i) => `<button data-act="tv822:resume:${i}" style="${box(p, 'position:relative;display:flex;align-items:center;gap:10px;padding:10px;text-align:left;color:' + p.txt + ';overflow:hidden')}"><span style="width:44px;height:44px;flex:none;border-radius:22px;background:${p.acc};color:${p.onAcc || '#fff'};display:flex;align-items:center;justify-content:center">▶</span><span style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(r.n)}</b><span style="font-size:13px;color:${p.mut}">à ${fmt(r.t)} sur ${fmt(r.d)}</span></span><span style="position:absolute;left:0;bottom:0;height:4px;width:${Math.min(100, r.t / r.d * 100)}%;background:${p.acc}"></span></button>`).join('')}</div>` : '';
  return `<div class="scroll" style="overflow:auto;min-height:0;padding-bottom:20px"><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">${big('live')}${big('vod')}${big('series')}</div>
   <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:12px">${small('tv822:sec:fav', '★', 'Mes favoris', nf ? nf + ' enregistré' + (nf > 1 ? 's' : '') : 'Aucun pour l’instant')}${small('tv822:sec:search', '🔎', 'Rechercher', 'Chaînes, films et séries')}${small('tv822:sec:lists', '<svg data-tv853-gear="1" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" style="display:block;margin:auto" fill="currentColor"><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(0 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(45 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(90 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(135 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(180 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(225 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(270 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(315 12 12)"/><circle cx="12" cy="12" r="6.4"/><circle cx="12" cy="12" r="2.7" fill="#202938"/></svg>', 'Mes listes IPTV', lists().length + ' liste' + (lists().length > 1 ? 's' : '') + ' · ajouter, modifier')}</div>${resume}</div>`;
 }
  // 8.30 : plein écran (toucher l'image). Toucher encore : les boutons apparaissent 4 s.
 function fullHtml(p) {
  const c = IP.T.cur, show = V.ctl && Date.now() - V.ctl < 4000, vod = c.kind && c.kind !== 'live';
  if (show) setTimeout(() => { if (V.full && V.ctl && Date.now() - V.ctl >= 4000 && typeof tab !== 'undefined' && tab === 'tv') safe(() => render()); }, 4100);
  const b = (a, t, x) => `<button data-act="${a}" style="height:56px;padding:0 18px;border-radius:14px;background:rgba(8,12,18,.48);border:2px solid rgba(255,255,255,.65);box-shadow:0 2px 10px rgba(0,0,0,.45);text-shadow:0 1px 3px #000;color:#fff;font-size:18px;font-weight:800;white-space:nowrap;${x || ''}">${t}</button>`;
  const nn = V.cur && V.cur.it ? nowNextL(epgOf(V.cur.it))[0] : null;
  return pageFrame(p, `<div style="position:relative;flex:1;min-height:0;background:#000;overflow:hidden;border-radius:${Math.max(8, (p.r || 16) - 4)}px"><div id="tvslot820" style="position:absolute;inset:0"></div><div data-act="tv822:ctl" style="position:absolute;inset:0;z-index:1"></div>
   <div id="tvveil820" style="position:absolute;inset:0;z-index:2;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#000;color:#fff;text-align:center;padding:20px"><div style="font-size:52px">🔇🖼️</div><b style="font-size:24px">Image coupée en roulant</b><span style="font-size:17px;opacity:.8">Le son continue. L’image revient à l’arrêt.</span><div style="display:flex;gap:10px;margin-top:10px">${b('tv822:fullx', '↙ Quitter le plein écran')}${b('tv820:pip', '🗗 Petit écran')}</div></div>
   ${errHtml(p)}
   <div style="position:absolute;left:0;right:0;top:0;z-index:3;padding:14px 18px;display:${show ? 'flex' : 'none'};align-items:center;gap:12px;background:linear-gradient(#000c,transparent);color:#fff"><b style="font-size:22px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${vod ? '▶' : '●'} ${e(c.name)}${nn ? ` <span style="font-weight:600;opacity:.8;font-size:17px">· ${e(nn.t)}</span>` : ''}</b></div>
   <div style="position:absolute;left:0;right:0;bottom:0;z-index:3;padding:16px 18px;display:${show ? 'flex' : 'none'};align-items:center;gap:10px;flex-wrap:wrap;background:linear-gradient(transparent,#000d)">${b('tv822:fullx', '↙ Quitter le plein écran')}${b('tv820:pip', '🗗 Petit écran (accueil)')}${vod ? b('tv822:seek:-30', '⏪ 30 s') + b('tv822:seek:pp', '⏸') + b('tv822:seek:30', '30 s ⏩') : b('tv820:nx:-1', '‹ Chaîne') + b('tv820:nx:1', 'Chaîne ›')}<span style="flex:1"></span>${b('tv820:stop', '■ Arrêter', 'background:#e0312b')}</div></div>`);
 }
 window.pageTv822 = function (p) {
  lastP = p;
  if (V.full && IP.T.cur && IP.T.from === 'tv') { setTimeout(() => safe(() => IP.mount()), 0); return fullHtml(p); }
  V.full = false;
  if (D.id !== activeId()) reset();
  const L = lists(), c = curList();
  if (!L.length && !V.form) V.form = { type: 'xtream' };
  setTimeout(() => safe(() => IP.mount()), 0);
  const sec = !L.length ? 'lists' : V.sec;
  const listPick = L.length > 1 ? `<select data-tv822="list" aria-label="Liste utilisée" style="height:44px;border-radius:10px;background:${p.card2};color:${p.txt};border:1px solid #8899aa55;padding:0 10px;font-size:15px">${L.map(l => `<option value="${e(l.id)}" ${l.id === activeId() ? 'selected' : ''}>📃 ${e(l.name || 'Liste')}</option>`).join('')}</select>` : c ? `<span style="color:${p.mut};font-size:14px">📃 ${e(c.name || '')}</span>` : '';
  restoreSimple();
  const gearOn = ['gear', 'hidden', 'lists', 'home'].includes(sec) || V.edit;
  const navBtn = (a, label, on, flex) => `<button data-act="${a}" style="flex:${flex || 1};min-width:0;min-height:64px;padding:6px 8px;border-radius:16px;font-size:22px;font-weight:900;background:${on ? p.acc : p.card2};color:${on ? '#fff' : p.txt};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${label}</button>`;
  /* Direct / Favoris / Films / Séries / Rechercher / ⚙ sont remontés tout en
     haut, à côté du titre 📺 Télé, en une seule ligne droite (nav830.js) :
     plus de rangée en dessous, l'espace gagné va au lecteur et aux listes.
     Repli seulement si la barre du haut n'existe pas. */
  const nav = !L.length || window.Nav830 ? '' : `<div style="display:flex;gap:10px;align-items:stretch;margin-bottom:12px">${navBtn('tv822:sec:live', '📺 Direct', sec === 'live')}${navBtn('tv822:sec:fav', '★ Favoris', sec === 'fav')}${navBtn('tv822:sec:vod', '🎬 Films', sec === 'vod')}${navBtn('tv822:sec:series', '🍿 Séries', sec === 'series')}${navBtn('tv822:sec:search', '🔎 Rechercher', sec === 'search', .9)}${navBtn('tv822:sec:gear', '<svg data-tv853-gear="1" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" style="display:block;margin:auto" fill="currentColor"><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(0 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(45 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(90 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(135 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(180 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(225 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(270 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(315 12 12)"/><circle cx="12" cy="12" r="6.4"/><circle cx="12" cy="12" r="2.7" fill="#202938"/></svg>', gearOn, .45)}</div>`;
  const body = sec === 'lists' ? listsHtml(p) : sec === 'home' ? homeHtml(p) : sec === 'gear' ? gearHtml(p) : sec === 'fav' ? favHtml(p) : sec === 'search' ? searchHtml(p) : sec === 'hidden' ? hiddenHtml(p) : secHtml(p, sec);
  return pageFrame(p, `${nav}${sec === 'hidden' || sec === 'gear' || (sec === 'live' && !V.edit && !stateBox(p, sec)) || (['fav', 'search'].includes(sec)) || (['vod', 'series'].includes(sec) && !(IP.T.cur && IP.T.cur.kind && IP.T.cur.kind !== 'live')) ? '' : playerHtml(p)}<div style="display:flex;flex-direction:column;min-height:0;flex:1">${body}</div>${sec === 'home' ? `<div style="font-size:12.5px;color:${p.mut};margin-top:6px">${'🔇 En roulant, l’image se coupe et le son continue ; l’image revient à l’arrêt.'}</div>` : ''}`);
 };
 document.addEventListener('change', ev => { if (ev.target && ev.target.dataset && ev.target.dataset.tv822 === 'cat') { V.cat = ev.target.value; V.n = 120; render(); return; } if (ev.target && ev.target.dataset && ev.target.dataset.tv822 === 'list') { store.set('tvActive822', ev.target.value); reset(); V.cat = ''; V.ser = null; render(); } });
 document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target && ev.target.id === 'tvq822') { ev.preventDefault(); act('tv822:find'); } });
 document.addEventListener('input', ev => { if (ev.target && ev.target.id === 'tvq822') { V.q = ev.target.value; clearTimeout(V._qt); V._qt = setTimeout(() => { if (V.sec === 'search') { const pos = ev.target.selectionStart; render(); const el = document.getElementById('tvq822'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (err) {} } } }, 350); } });

 // ======================= Lecture =======================
 function play(it, ep, s) {
  const k = ep ? it.k + ':' + ep.id : it.k, u = urlOf(it, ep); if (!u) return;
  if (safe(() => moving(), false)) toast('🔇 En roulant : le son seul. L’image vient à l’arrêt.');
  let next = null; if (ep && LIST.ep) { const i = LIST.ep.findIndex(x => x.id === ep.id); next = LIST.ep[i + 1] || null; }
  const ch = { name: ep ? it.name + ' · S' + s + ' E' + ep.n : it.name, url: u, logo: it.logo, id: it.epg || '', k822: k, kind: ep ? 'ep' : it.t, sub822: ep ? ep.title : it.t === 'vod' && it.rating ? '★ ' + it.rating : '', next822: next ? 1 : 0 };
  IP.T.from = 'tv'; V.cur = { k, it: snap(it), ep: ep ? { id: ep.id, n: ep.n, ext: ep.ext, url: ep.url, title: ep.title } : null, s }; V.nextEp = next ? { it, ep: next, s } : null;
  const r = P().res[k]; if (it.t === 'live') { V.lastK = it.k; persistSimple(); }
  IP.play(ch).then(() => { safe(() => { const v = IP.video(); if (r && r.t > 30 && v) { const go = () => { try { v.currentTime = r.t; toast('Reprise à ' + fmt(r.t)); } catch (err) { /* rien */ } }; if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true }); } }); render(); });
 }
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'asub818:tv' && on()) { tab = 'tv'; render(); return; }
  if (a === 'tv820:pip' || a === 'tv820:stop') V.full = false;
  if (typeof a !== 'string' || !a.startsWith('tv822:')) return act0.apply(this, arguments);
  const [, op, x, y] = a.split(':'), rest = a.split(':').slice(2).join(':'), p = P(), R = () => render();
  switch (op) {
   case 'sec': { if (['live', 'vod', 'series'].includes(V.sec)) V.catBy[V.sec] = V.cat; V.sec = x; V.cat = V.catBy[x] || ''; if (['live', 'vod', 'series'].includes(x)) V.lastType = x; V.ser = null; V.n = 120; if (!['live', 'vod', 'series'].includes(x)) V.edit = false; if (x === 'live' && !V.edit) { V.catOpen = false; V._slide = ''; } if (x !== 'lists') V.form = null; persistSimple(); R(); return; }
   case 'organize': V.sec = 'live'; V.edit = true; V.ser = null; R(); return;
   case 'refresh': { const t = ['live', 'vod', 'series'].includes(V.sec) ? V.sec : (V.lastType || 'live'); toast('↻ Actualisation de ta liste…'); load(t, true); if (t !== 'live') load('live', true); return; }
   case 'retry': { const c = V.cur; if (c && c.it) play(c.it, c.ep, c.s); return; }
   case 'nextch': { if (window.TvVolant830) TvVolant830.next(); else { const L = itemsOf('live'), i = L.findIndex(z => IP.T.cur && z.k === IP.T.cur.k822); if (L.length) play(L[(i + 1 + L.length) % L.length]); } return; }
   case 'mic': { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { toast('🎙️ Utilise le micro de ton clavier dans le champ de recherche.'); const el = document.getElementById('tvq822'); if (el) el.focus(); return; } try { const r = new SR(); r.lang = 'fr-FR'; r.onresult = ev => { V.q = ev.results[0][0].transcript || ''; R(); }; r.onerror = () => toast('🎙️ Dictée indisponible : utilise le micro de ton clavier.'); r.start(); toast('🎙️ Parle : nom de la chaîne, du film ou de la série…'); } catch (err) { toast('🎙️ Utilise le micro de ton clavier dans le champ.'); } return; }
   case 'resume': { const r = (LIST.res || [])[+x]; if (r && r.it) play(r.it, r.ep, r.s); return; }
   case 'cat': V.cat = decodeURIComponent(rest); if (['live', 'vod', 'series'].includes(V.sec)) V.catBy[V.sec] = V.cat; V.n = 120; if (V.sec === 'live' && !V.edit) { V._slide = V.catOpen ? '' : 'open'; V._slideAt = Date.now(); V.catOpen = true; } persistSimple(); R(); return;
   case 'catback': V._slide = V.catOpen ? 'back' : ''; V._slideAt = Date.now(); V.catOpen = false; V.n = 120; R(); return;
   case 'countries': V.pt = 'live'; V.pcat = ''; V.sec = 'hidden'; V.edit = false; V.n = 120; R(); return;
   case 'more': V.n += 120; R(); return;
   case 'big': V.big = !V.big; R(); return;
   case 'edit0': V.edit = !V.edit; if (!V.edit && V.sec === 'live') { V.catOpen = false; V._slide = ''; } R(); return;
   case 'col': store.set('tvCol829', x === 'cats' ? 'cats' : 'chans'); V.n = 120; R(); return;
   case 'hcat': { const id = decodeURIComponent(a.split(':').slice(3).join(':')), h = p.hid[x] || []; p.hid[x] = h.includes(id) ? h.filter(z => z !== id) : h.concat(id); if (V.cat === id) V.cat = ''; saveP(p); R(); return; }
   case 'pt': V.pt = x; V.pcat = ''; V.n = 120; R(); return;
   case 'pcat': V.pcat = decodeURIComponent(rest); V.n = 120; R(); return;
   case 'pc': { const t = x, C = catsOf(t).map(c => c.id), [, , , i0, dir] = a.split(':'), i = +i0, j = dir === 'u' ? i - 1 : i + 1; if (j < 0 || j >= C.length) return; [C[i], C[j]] = [C[j], C[i]]; p.ord[t] = C; saveP(p); R(); return; }
   case 'pi': { const t = V.pt || 'live', K = catItems(t, V.pcat).map(z => z.k), i = +y, j = x === 'top' ? 0 : x === 'u' ? i - 1 : i + 1; if (i < 0 || i >= K.length || j < 0 || j >= K.length || i === j) return; const [k] = K.splice(i, 1); K.splice(j, 0, k); p.cord[t] = p.cord[t] || {}; p.cord[t][V.pcat] = K; saveP(p); R(); return; }
   case 'prm': { const it = (LIST.perso || [])[+x]; if (!it) return; if (!p.hideCh.includes(it.k)) p.hideCh = p.hideCh.concat(it.k); saveP(p); R(); toast('« ' + it.name + ' » retirée. Elle se remet en bas de cette page.'); return; }
   case 'preset': { const t = V.pt || 'live'; if (p.cord[t]) delete p.cord[t][V.pcat]; saveP(p); R(); return; }
   case 'full': if (!IP.T.cur) return; V.full = true; V.ctl = Date.now(); R(); return;
   case 'fullx': V.full = false; R(); return;
   case 'ctl': V.ctl = V.ctl && Date.now() - V.ctl < 4000 ? 0 : Date.now(); R(); return;
   case 'pipfull': tab = 'tv'; V.full = true; V.ctl = Date.now(); R(); return;
   case 'unhide': { const k = decodeURIComponent(rest); p.hideCh = p.hideCh.filter(z => z !== k); saveP(p); R(); return; }
   case 'reload': load(['live', 'vod', 'series'].includes(V.sec) ? V.sec : (V.lastType || 'live'), true); return;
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
   case 'use': store.set('tvActive822', x); reset(); V.cat = ''; V.catBy = {}; V.ser = null; V.sec = 'live'; V.catOpen = false; V._auto = false; V.lastK = ''; persistSimple(); R(); return;
   case 'add': V.form = { type: 'xtream' }; D.acct = null; D.acctErr = ''; R(); return;
   case 'edit': { const l = lists().find(z => z.id === x); if (l) { V.form = Object.assign({}, l); D.acct = null; D.acctErr = ''; } R(); return; }
   case 'fx': V.form = null; R(); return;
   case 'pw': V.pw = !V.pw; keep(); R(); return;
   case 'ftype': keep(); V.form.type = x; R(); return;
   case 'ftest': keep(); fixLink(); account(V.form); return;
   case 'fsave': {
    keep(); fixLink(); const f = V.form; if (!f) return;
    if (f.type === 'xtream' && (!f.srv || !f.user || !f.pass)) { toast('Remplis le serveur, l’identifiant et le mot de passe.'); return; }
    if (f.type === 'xtream' && !/^https?:\/\//i.test(f.srv)) f.srv = 'http://' + f.srv;
    if (f.type === 'm3u' && !/^https?:\/\//i.test(f.m3u || '')) { toast('Le lien M3U doit commencer par http:// ou https://'); return; }
    const L = lists(); if (!f.id) { f.id = 'l' + Date.now().toString(36); L.push(f); } else { const i = L.findIndex(z => z.id === f.id); if (i >= 0) L[i] = f; }
    f.name = f.name || (f.type === 'xtream' ? 'Mon IPTV' : 'Ma liste M3U');
    store.set('tvLists822', L); store.set('tvActive822', f.id); V.form = null; reset(); V.sec = 'live'; V.cat = ''; V.catOpen = false; R(); toast('Liste enregistrée : chargement des chaînes…'); return;
   }
   case 'del': {
    if (V.del !== x) { V.del = x; setTimeout(() => { if (V.del === x) { V.del = null; R(); } }, 5000); R(); return; }
    V.del = null; store.set('tvLists822', lists().filter(z => z.id !== x)); safe(() => localStorage.removeItem('a08_tvPrefs822_' + x)); if (store.get('tvActive822', '') === x) store.set('tvActive822', ''); reset(); R(); toast('Liste supprimée.'); return;
   }
  }
  return act0.apply(this, arguments);
 };
 function fixLink() { const f = V.form; if (!f) return; const src = f.type === 'xtream' ? f.srv : f.m3u, r = parseLink(src || ''); if (!r || (f.type === 'xtream' && f.user && f.pass && !/username=/.test(f.srv))) return; if (f.type === 'xtream') { Object.assign(f, r); toast('Lien reconnu : serveur, identifiant et mot de passe remplis.'); } }
 function keep() { const f = V.form; if (!f) return; const g = (id, k) => { if (document.getElementById(id)) f[k] = val(id); }; g('tvn822', 'name'); g('tvs822', 'srv'); g('tvu822', 'user'); g('tvp822', 'pass'); g('tvm822', 'm3u'); g('tve822', 'epg'); }
 window.Tv822 = { V, D, P, persistSimple, gearHtml, parseLink, EP, epgFetch, epgMode, b64, nowOf: ch => { const it = ch && V.cur && V.cur.it && V.cur.k === ch.k822 ? V.cur.it : null; return it ? nowNextL(epgOf(it))[0] : null; }, lists, curList, load, fromM3U, urlOf, api, account, episodes, itemsOf, catsOf, play, colMode, hiddenHtml, countryOf, flagOf, cleanCat, visCats };
})();
