/* 8.20 : télévision par ton abonnement IPTV (liste M3U ou compte Xtream).
   402 lecteur · 403 programme TV (guide XMLTV de ton IPTV) · 397 widget « Ce soir à la télé » · 505 espace enfants ·
   523 qualité automatique selon la 4G · 551 format de l'image.
   Code de la route, article R412-6-2 : aucun écran vidéo visible du conducteur quand la voiture roule.
   L'image est donc coupée dès que la voiture roule (le son continue) et revient à l'arrêt. */
(() => {
 'use strict';
 const AP = window.Applis818; if (!AP || !AP.addApp) return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const LIST = [
  ['tv820', 'Télévision (IPTV) à l’arrêt', 'Ton abonnement IPTV (lien M3U ou compte Xtream) : chaînes, favoris, recherche. Image coupée en roulant (loi), le son continue.'],
  ['epg820', 'Programme TV', 'Maintenant et ce soir sur tes chaînes favorites, d’après le guide fourni par ton IPTV.'],
  ['kids820', 'Espace enfants', 'Les chaînes jeunesse de ton IPTV dans un écran simple, à l’arrêt.']
 ];
 if (window.Try750) LIST.forEach(([id, l, d]) => Try750.register(id, l, d, '8.20'));
 const on = id => !window.Try750 || Try750.on(id);
 const e = s => esc(s);
 const card = (p, x) => `background:${p.card};border-radius:16px;padding:14px 16px;min-width:0;${x || ''}`;
 const inp = p => `height:48px;padding:0 14px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:17px;min-width:0`;
 const bigBtn = (p, a, t, main, x) => `<button data-act="${a}" style="min-height:52px;padding:0 18px;border-radius:14px;font-size:17px;font-weight:700;${main ? `background:${p.acc};color:${p.onAcc}` : `background:${p.card2};color:${p.txt}`};${x || ''}">${t}</button>`;
 const chip = (p, a, t, sel) => `<button data-act="${a}" style="flex:none;min-height:44px;padding:0 14px;border-radius:22px;font-size:15px;font-weight:700;white-space:nowrap;background:${sel ? p.acc : p.card2};color:${sel ? p.onAcc || '#fff' : p.txt}">${t}</button>`;
 const val = id => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
 // En roulant, l'image est coupée et le son continue (article R412-6-2).
 const rolling = () => safe(() => moving(), false);
 const onTvPage = () => typeof tab !== 'undefined' && ((tab === 'outils' && AP.S.sub === 'tv') || tab === 'tv');
 const redraw = () => { if (typeof tab !== 'undefined' && tab === 'outils') safe(() => render()); };
 const KIDS = /enfant|kids|jeunesse|junior|cartoon|disney|gulli|nickelodeon|nick jr|tiji|boomerang|piwi|canal ?j|baby|teletoon|télétoon|toon|okoo|ludo/i;

 // ======================= Compte et liste des chaînes =======================
 const conf = () => Object.assign({ mode: 'm3u', m3u: '', srv: '', user: '', pass: '', epg: '', fit: 'contain', q: 'auto' }, store.get('iptv820', {}) || {});
 const favs = () => store.get('tvFav820', []) || [];
 const T = { ch: null, busy: false, err: '', grp: '', q: '', cur: null, view: 'all', setup: false, epg: null, epgBusy: false, kids: false };
 function m3uUrl(c) {
  if (c.mode === 'xtream' && c.srv && c.user) return c.srv.replace(/\/+$/, '') + '/get.php?username=' + encodeURIComponent(c.user) + '&password=' + encodeURIComponent(c.pass) + '&type=m3u_plus&output=m3u8';
  return c.m3u;
 }
 function epgUrl(c) { if (c.epg) return c.epg; if (c.mode === 'xtream' && c.srv && c.user) return c.srv.replace(/\/+$/, '') + '/xmltv.php?username=' + encodeURIComponent(c.user) + '&password=' + encodeURIComponent(c.pass); const m = String(T.head || '').match(/(?:url-tvg|x-tvg-url)="([^"]+)"/); return m ? m[1].split(',')[0] : ''; }
 async function getText(url, timeout) {
  try { const c = new AbortController(), t = setTimeout(() => c.abort(), timeout || 40000); const r = await fetch(url, { signal: c.signal }); clearTimeout(t); if (r.ok) return await r.text(); } catch (err) { /* CORS ou réseau : le module natif essaie */ }
  const r = await http(url, timeout || 45000); if (!r || !r.ok) throw new Error('liste injoignable'); return String(r.b || '');
 }
 function parseM3U(txt) {
  const out = [], lines = String(txt).split(/\r?\n/); T.head = lines[0] || '';
  let cur = null;
  for (const l of lines) {
   if (l.startsWith('#EXTINF')) { const at = k => { const m = l.match(new RegExp(k + '="([^"]*)"')); return m ? m[1] : ''; }; cur = { name: (l.split(',').pop() || '').trim().slice(0, 80) || at('tvg-name'), id: at('tvg-id'), logo: at('tvg-logo'), grp: at('group-title') || 'Autres' }; }
   else if (cur && /^https?:\/\//.test(l.trim())) { cur.url = l.trim(); out.push(cur); cur = null; if (out.length >= 30000) break; }
  }
  return out;
 }
 async function loadList() {
  const c = conf(), u = m3uUrl(c); if (!u) { T.ch = []; return; }
  T.busy = true; T.err = ''; redraw();
  try { T.ch = parseM3U(await getText(u)); if (!T.ch.length) T.err = 'La liste est vide ou illisible. Vérifie le lien ou le compte.'; }
  catch (err) { T.ch = []; T.err = 'Liste injoignable (lien, compte ou 4G ?).'; }
  T.busy = false; redraw();
 }
 const groups = () => { const m = new Map(); (T.ch || []).forEach(x => m.set(x.grp, (m.get(x.grp) || 0) + 1)); return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])); };

 // ======================= Lecteur (hls.js en local) =======================
 let hls = null, hlsLib = null, vid = null;
 function loadHls() { if (window.Hls) return Promise.resolve(window.Hls); if (hlsLib) return hlsLib; hlsLib = new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'lib/hls.min.js'; s.onload = () => ok(window.Hls); s.onerror = () => ko(new Error('hls')); document.head.appendChild(s); }); return hlsLib; }
 function video() {
  if (vid) return vid; vid = document.createElement('video'); vid.setAttribute('playsinline', ''); vid.setAttribute('data-tv820', ''); vid.controls = false; vid.style.cssText = 'width:100%;height:100%;background:#000;display:block';
  vid.addEventListener('error', () => { T.perr = 'Lecture impossible (flux coupé, format non lu, ou 4G trop faible).'; redraw(); });
  vid.addEventListener('playing', () => { T.perr = ''; T.played = true; });
  return vid;
 }
 // Xtream : le flux « .ts » se lit en HLS en remplaçant l'extension (proposé par la plupart des serveurs).
 const hlsUrl = u => /\/live\/[^/]+\/[^/]+\/\d+\.ts(\?|$)/.test(u) ? u.replace(/\.ts(\?|$)/, '.m3u8$1') : u;
 async function play(ch) {
  stop(true); T.cur = ch; T.perr = ''; T.played = false; const v = video(), u = hlsUrl(ch.url);
  // Point 9  : si rien ne démarre en 12 s, gros message « Cette chaîne ne répond pas ».
  clearTimeout(T._watch830); T._watch830 = setTimeout(() => { if (T.cur === ch && !T.played && !T.perr) { T.perr = 'ne-repond-pas'; safe(() => render()); redraw(); } }, 12000);
  safe(() => { if (typeof media !== 'undefined' && media && media.playing && A) A.media('pause'); });
  safe(() => AP.AU.el && AP.AU.el.pause());
  try {
   if (/\.m3u8(\?|$)/i.test(u) || !v.canPlayType('application/vnd.apple.mpegurl')) {
    const H = await loadHls();
    if (H && H.isSupported() && /\.m3u8(\?|$)/i.test(u)) {
     hls = new H({ maxBufferLength: 30, backBufferLength: 30, capLevelToPlayerSize: true, startLevel: -1 });
     hls.on(H.Events.MANIFEST_PARSED, () => { applyQuality(); v.play().catch(() => {}); });
     let netErr = 0; hls.on(H.Events.ERROR, (ev, d) => { if (d && d.fatal) { if (d.type === 'networkError' && ++netErr <= 3) safe(() => hls.startLoad()); else if (d.type === 'mediaError' && !T.played) safe(() => hls.recoverMediaError()); else { T.perr = 'ne-repond-pas'; safe(() => render()); redraw(); } } });
     hls.loadSource(u); hls.attachMedia(v);
    } else { v.src = u; v.play().catch(err => { T.perr = 'Lecture refusée : ' + (err && err.message || err); redraw(); }); }
   } else { v.src = u; v.play().catch(() => {}); }
  } catch (err) { T.perr = 'Lecteur indisponible.'; }
  const L = store.get('tvLast820', []).filter(x => x.url !== ch.url); L.unshift(ch); store.set('tvLast820', L.slice(0, 8));
  redraw(); setTimeout(mount, 0);
 }
 function stop(keep) { if (hls) { safe(() => hls.destroy()); hls = null; } if (vid) { safe(() => { vid.pause(); vid.removeAttribute('src'); vid.load(); }); } T.cur = null; if (T.pip && !keep) { T.pip = false; safe(() => pipPaint(false)); } }
 // 523 : « Auto » laisse hls.js choisir selon le débit mesuré ; « Économie » plafonne à la plus petite qualité ≥ 360p.
 function applyQuality() {
  if (!hls) return; const q = conf().q, L = hls.levels || [];
  if (q === 'eco' && L.length) { const i = L.map((l, k) => [l.height || 0, k]).filter(x => x[0] >= 300).sort((a, b) => a[0] - b[0])[0]; hls.autoLevelCapping = i ? i[1] : 0; hls.currentLevel = -1; }
  else if (q === 'max' && L.length) { hls.autoLevelCapping = -1; hls.currentLevel = L.length - 1; }
  else { hls.autoLevelCapping = -1; hls.currentLevel = -1; }
 }
 function mount() {
  const slot = document.getElementById('tvslot820') || (T.pip && T.cur ? pipSlot() : null); if (!slot || !vid) return;
  if (vid.parentElement !== slot) slot.insertBefore(vid, slot.firstChild);
  vid.style.objectFit = conf().fit === 'fill' ? 'fill' : conf().fit === 'cover' ? 'cover' : 'contain';
  guard();
 }
 // La loi : en roulant, l'image disparaît (vidéo cachée, son conservé).
 function guard() {
  const slot = document.getElementById('tvslot820'), veil = document.getElementById('tvveil820'), r = rolling();
  if (vid) vid.style.visibility = r ? 'hidden' : 'visible';
  if (veil) veil.style.display = r && T.cur ? 'flex' : 'none';
  if (!slot && !(T.pip && T.cur) && vid && vid.parentElement) { vid.remove(); }   // hors de la page Télé et sans petite fenêtre : plus d'image
  if (vid2) vid2.style.visibility = r ? 'hidden' : 'visible';
  pipPaint(r);
 }
 // ======================= Petite fenêtre (8.21) =======================
 // La télé reste dans un coin pendant que tu utilises le reste de l'appli. En roulant : seulement le son,
 // la fenêtre devient une barre audio (chaîne, programme, ‹ › pour changer) ; l'image revient à l'arrêt.
 const PIPSZ = { xs: 260, s: 300, m: 400, l: 520 };   // xs « vraiment petit petit » : ajouté ici seulement (point 8, demande de Roudousa), pas dans l'APK 8.30
 const pipConf = () => Object.assign({ corner: 'br', size: 'm' }, store.get('tvPip821', {}) || {});
 function pipEl() {
  let o = document.getElementById('pip821'); if (o) return o;
  o = document.createElement('div'); o.id = 'pip821'; o.setAttribute('data-noswipe', '1');   // 8.30 : glisser la petite fenêtre ne change plus de page d'accueil
  o.innerHTML = `<div id="pipbox821" style="position:relative;background:#000;border-radius:14px;overflow:hidden;box-shadow:0 0 0 2px #ffffff55,0 10px 30px #000c"><div id="pipslot821" style="position:absolute;inset:0"></div><div id="pipveil821" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;gap:12px;padding:0 12px;background:#0b0f14;color:#fff"></div><div id="pipbar821" style="position:absolute;left:0;right:0;bottom:0;display:flex;gap:6px;align-items:center;padding:6px;background:linear-gradient(transparent,#000d);color:#fff"></div><div style="position:absolute;top:5px;left:50%;transform:translateX(-50%);width:60px;height:6px;border-radius:3px;background:#ffffffb0;box-shadow:0 1px 4px #000a;pointer-events:none"></div></div>`;
  (document.getElementById('stage') || document.body).appendChild(o); pipDrag(o); return o;
 }
 // 8.24 : la petite fenêtre se déplace au doigt, n'importe où (position gardée). La barre de gauche reste visible.
 const PIPMIN = { l: 76, t: 0 };
 function pipArea(o, w, h) { const st = o.parentElement || document.body, W = st.offsetWidth || innerWidth, H = st.offsetHeight || innerHeight, free = !!pipConf().free830, x0 = free ? 6 : PIPMIN.l, y0 = free ? 6 : PIPMIN.t; return { W, H, x0, y0, x1: Math.max(x0, W - w - 6), y1: Math.max(y0, H - h - 6) }; } // free830 (point 8 v4, ici seulement) : déplaçable partout, fenêtre toujours entièrement dans les bords
 function pipSet(fx, fy) { const c = pipConf(); c.x = Math.min(1, Math.max(0, fx)); c.y = Math.min(1, Math.max(0, fy)); store.set('tvPip821', c); const o = document.getElementById('pip821'); if (o) o.dataset.k = ''; pipPaint(rolling()); }
 function pipDrag(o) {
  let d = null; const ptrs = new Map(); let pinch = null;   // point 8 v4  : pincement à deux doigts pour agrandir/réduire
  o.addEventListener('pointerdown', ev => { if (ev.target.closest('button')) return; ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); safe(() => o.setPointerCapture(ev.pointerId));
   if (ptrs.size === 2 && window.Pip830 && Pip830.mode() === 'mini') { const a = [...ptrs.values()], st = o.parentElement, sc = st && st.offsetWidth ? st.getBoundingClientRect().width / st.offsetWidth : 1; pinch = { dist: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, w: o.offsetWidth, sc: sc || 1 }; d = null; T.drag = true; Pip830.resizeStart(); return; }
   const st = o.parentElement, sc = st && st.offsetWidth ? st.getBoundingClientRect().width / st.offsetWidth : 1; d = { x: ev.clientX, y: ev.clientY, l: o.offsetLeft, t: o.offsetTop, sc: sc || 1, moved: false, id: ev.pointerId }; });
  o.addEventListener('pointermove', ev => { if (ptrs.has(ev.pointerId)) ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
   if (pinch && ptrs.size >= 2) { const a = [...ptrs.values()], dist = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); Pip830.resizeTo(pinch.w * dist / pinch.dist); ev.preventDefault(); return; }
   if (!d) return; const dx = (ev.clientX - d.x) / d.sc, dy = (ev.clientY - d.y) / d.sc; if (!d.moved && Math.hypot(dx, dy) < 8) return; d.moved = true; T.drag = true;
   const A = pipArea(o, o.offsetWidth, o.offsetHeight), l = Math.min(A.x1, Math.max(A.x0, d.l + dx)), t = Math.min(A.y1, Math.max(A.y0, d.t + dy));
   o.style.left = l + 'px'; o.style.top = t + 'px'; o.style.right = 'auto'; o.style.bottom = 'auto'; o.style.opacity = '.85'; ev.preventDefault(); });
  const end = ev => { if (ev) ptrs.delete(ev.pointerId); if (pinch) { if (ptrs.size < 2) { pinch = null; d = null; T.drag = false; o.style.opacity = '1'; T.dragEnd = Date.now(); if (window.Pip830) Pip830.resizeEnd(); } return; } if (!d) return; const m = d.moved; d = null; T.drag = false; o.style.opacity = '1'; if (!m) { if (ev && ev.type === 'pointerup' && !rolling() && T.from === 'tv' && window.Tv822) { T.dragEnd = Date.now(); act('tv822:pipfull'); } return; } const A = pipArea(o, o.offsetWidth, o.offsetHeight); pipSet(A.x1 > A.x0 ? (o.offsetLeft - A.x0) / (A.x1 - A.x0) : 0, A.y1 > A.y0 ? (o.offsetTop - A.y0) / (A.y1 - A.y0) : 0); T.dragEnd = Date.now(); };
  o.addEventListener('click', ev => { if (Date.now() - (T.dragEnd || 0) < 400) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  o.addEventListener('pointerup', end); o.addEventListener('pointercancel', end);
 }
 const pipSlot = () => { pipEl(); return document.getElementById('pipslot821'); };
 const pb = (a, t, x) => `<button data-act="${a}" style="flex:none;height:44px;min-width:44px;padding:0 10px;border-radius:10px;background:#ffffff26;color:#fff;font-size:18px;font-weight:700;${x || ''}">${t}</button>`;
 function pipPaint(r) {
  const onTv = onTvPage(), show = !!(T.pip && T.cur && !onTv);
  let o = document.getElementById('pip821'); if (!show) { if (o) o.style.display = 'none'; return; }
  o = pipEl(); if (T.drag) return; const c = pipConf(), stW = (o.parentElement && o.parentElement.offsetWidth) || innerWidth, stH = (o.parentElement && o.parentElement.offsetHeight) || innerHeight, maxW = Math.max(180, Math.min(640, stW - 12, (stH - 12) * 16 / 9)), w = c.w ? Math.round(Math.min(maxW, Math.max(180, c.w))) : (PIPSZ[c.size] || 400), h = r ? 64 : Math.round(w * 9 / 16), m = 18;   // c.w : largeur libre 180→640 (point 8 v4, ici seulement)
  if (c.x != null && c.y != null) { const A = pipArea(o, w, h); o.style.cssText = `position:absolute;z-index:1500;width:${w}px;left:${Math.round(A.x0 + c.x * (A.x1 - A.x0))}px;top:${Math.round(A.y0 + c.y * (A.y1 - A.y0))}px;display:block;touch-action:none`; }
  else o.style.cssText = `position:absolute;z-index:1500;width:${w}px;${c.corner[0] === 't' ? 'top:' + (m + 60) : 'bottom:' + m}px;${c.corner[1] === 'l' ? 'left:' + (m + 70) : 'right:' + m}px;display:block;touch-action:none`;
  const box = document.getElementById('pipbox821'); box.style.height = h + 'px';
  const nn = (window.Tv822 && Tv822.nowOf ? Tv822.nowOf(T.cur) : null) || nowNext(T.cur)[0], key = [r, T.cur.url, nn && nn.t, c.corner, c.size, c.w || '', c.free830 ? 1 : 0].join('|');
  if (o.dataset.k === key) return; o.dataset.k = key;
  const veil = document.getElementById('pipveil821'), bar = document.getElementById('pipbar821');
  veil.style.display = r ? 'flex' : 'none'; bar.style.display = r ? 'none' : 'flex';
  const logo = T.cur.logo && /^https:/.test(T.cur.logo) ? `<img src="${e(T.cur.logo)}" alt="" style="width:40px;height:40px;object-fit:contain;flex:none" onerror="this.remove()">` : '<span style="font-size:26px">📺</span>';
  veil.innerHTML = `${pb('tv820:nx:-1', '‹')}${logo}<span style="flex:1;min-width:0"><b style="display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">🔊 ${e(T.cur.name)}</b><span style="font-size:12.5px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${nn ? e(nn.t) : 'Son seul en roulant · image à l’arrêt'}</span></span>${pb('tv820:nx:1', '›')}${pb('tv820:pipx', '✕')}`;
  bar.innerHTML = `${pb('tv820:nx:-1', '‹')}<span style="flex:1;min-width:0;line-height:1.2"><b style="display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(T.cur.name)}</b>${nn ? `<span style="display:block;font-size:12px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(nn.t)}</span>` : ''}</span>${pb('tv820:nx:1', '›')}${pb('tv820:corner', '⇲')}${pb('tv820:size', '⤢')}${pb('tv820:open', '⛶')}${pb('tv820:pipx', '✕')}`;
 }
 // Chaîne suivante / précédente : parmi les favorites (sinon les dernières regardées).
 function nextCh(d) {
  const L = favs().length ? favs() : store.get('tvLast820', []); if (!L.length || !T.cur) return;
  const i = L.findIndex(x => x.url === T.cur.url), ch = L[((i < 0 ? 0 : i + d) % L.length + L.length) % L.length]; if (ch && ch.url !== T.cur.url) play(ch);
 }
 // 2e chaîne en vignette dans le lecteur (sans le son) ; toucher la vignette échange les deux.
 let hls2 = null, vid2 = null;
 async function play2(ch) {
  stop2(); T.cur2 = ch; if (!vid2) { vid2 = document.createElement('video'); vid2.muted = true; vid2.setAttribute('playsinline', ''); vid2.style.cssText = 'width:100%;height:100%;background:#000;display:block;object-fit:cover'; }
  const u = hlsUrl(ch.url);
  try { const H = /\.m3u8(\?|$)/i.test(u) ? await loadHls() : null; if (H && H.isSupported()) { hls2 = new H({ maxBufferLength: 10, capLevelToPlayerSize: true, startLevel: 0 }); hls2.on(H.Events.MANIFEST_PARSED, () => { hls2.autoLevelCapping = 0; vid2.play().catch(() => {}); }); hls2.loadSource(u); hls2.attachMedia(vid2); } else { vid2.src = u; vid2.play().catch(() => {}); } } catch (err) { /* vignette muette : on ignore */ }
  redraw(); setTimeout(mount2, 0);
 }
 function stop2() { if (hls2) { safe(() => hls2.destroy()); hls2 = null; } if (vid2) safe(() => { vid2.pause(); vid2.removeAttribute('src'); vid2.load(); vid2.remove(); }); T.cur2 = null; }
 function mount2() { const s2 = document.getElementById('tvslot2821'); if (s2 && vid2 && vid2.parentElement !== s2) s2.appendChild(vid2); }
 setInterval(guard, 800);
 function quality() { if (!hls || !hls.levels || hls.currentLevel < 0) return ''; const l = hls.levels[hls.currentLevel]; return l && l.height ? l.height + 'p' : ''; }

 // ======================= 403. Guide des programmes (XMLTV) =======================
 // Seules les chaînes favorites sont gardées (12 h devant), pour tenir dans la mémoire du poste.
 const xd = s => { const m = String(s).match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?\s*([+-]\d{4})?/); if (!m) return 0; const tz = m[7] ? (m[7][0] === '-' ? -1 : 1) * (+m[7].slice(1, 3) * 60 + +m[7].slice(3)) : -new Date().getTimezoneOffset(); return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) - tz * 60000; };
 const unx = s => String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, '’').trim();
 function parseXmltv(xml, ids) {
  const want = new Set(ids.filter(Boolean)), from = Date.now() - 3 * 3600000, to = Date.now() + 14 * 3600000, out = {};
  const re = /<programme\b([^>]*)>([\s\S]*?)<\/programme>/g; let m, n = 0;
  while ((m = re.exec(xml)) && n < 400000) { n++; const a = m[1], ch = (a.match(/channel="([^"]*)"/) || [])[1]; if (!want.has(ch)) continue; const st = xd((a.match(/start="([^"]*)"/) || [])[1]), en = xd((a.match(/stop="([^"]*)"/) || [])[1]); if (!st || en < from || st > to) continue; const t = unx((m[2].match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1]); (out[ch] = out[ch] || []).push({ s: st, e: en, t: t.slice(0, 90), c: unx((m[2].match(/<category[^>]*>([\s\S]*?)<\/category>/) || [])[1]).slice(0, 30) }); }
  Object.values(out).forEach(L => L.sort((x, y) => x.s - y.s));
  return out;
 }
 async function loadEpg(force) {
  const F = favs(), u = epgUrl(conf()); if (!on('epg820') || !u || !F.length) return;
  const c = store.get('epg820', null); if (!force && c && Date.now() - c.at < 3 * 3600000) { T.epg = c.d; return; }
  if (T.epgBusy) return; T.epgBusy = true; redraw();
  try { const d = parseXmltv(await getText(u, 60000), F.map(x => x.id)); T.epg = d; store.set('epg820', { at: Date.now(), d }); T.epgErr = ''; }
  catch (err) { T.epgErr = 'Guide injoignable.'; }
  T.epgBusy = false; redraw(); safe(() => { if (tab === 'home') render(); });
 }
 const epgOf = ch => { const d = T.epg || (store.get('epg820', null) || {}).d || {}; return (ch && d[ch.id]) || []; };
 const nowNext = ch => { const L = epgOf(ch), t = Date.now(), i = L.findIndex(x => x.s <= t && x.e > t); return i < 0 ? [null, L.find(x => x.s > t) || null] : [L[i], L[i + 1] || null]; };
 const hm = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
 function tonight(n) {   // 3 programmes de ce soir (20 h 30 – 22 h 30) sur les favorites
  const a = new Date(); a.setHours(20, 30, 0, 0); const b = new Date(a); b.setHours(22, 30, 0, 0);
  const out = []; favs().forEach(ch => { const x = epgOf(ch).find(p => p.s >= a - 20 * 60000 && p.s < b); if (x) out.push({ ch, x }); });
  return out.sort((u, v) => u.x.s - v.x.s).slice(0, n || 3);
 }

 // ======================= Page Télé =======================
 function setupHtml(p) {
  const c = conf();
  return `<div style="${card(p, 'display:flex;flex-direction:column;gap:10px;max-width:760px')}"><b style="font-size:19px">Ton abonnement IPTV</b>
   <div style="display:flex;gap:8px">${chip(p, 'tv820:mode:m3u', 'Lien M3U', c.mode === 'm3u')}${chip(p, 'tv820:mode:xtream', 'Compte Xtream', c.mode === 'xtream')}</div>
   ${c.mode === 'm3u' ? `<input id="tvm820" value="${e(c.m3u)}" placeholder="Lien de la liste : https://…/liste.m3u" inputmode="url" style="${inp(p)}">` : `<input id="tvs820" value="${e(c.srv)}" placeholder="Serveur : http://exemple.com:8080" inputmode="url" style="${inp(p)}"><input id="tvu820" value="${e(c.user)}" placeholder="Identifiant" style="${inp(p)}"><input id="tvp820" type="password" value="${e(c.pass)}" placeholder="Mot de passe" style="${inp(p)}">`}
   <input id="tve820" value="${e(c.epg)}" placeholder="Guide des programmes XMLTV (facultatif, sinon celui de ton IPTV)" inputmode="url" style="${inp(p)}">
   <div style="display:flex;gap:10px;flex-wrap:wrap">${bigBtn(p, 'tv820:save', 'Enregistrer et charger', true)}${T.ch ? bigBtn(p, 'tv820:setup', 'Annuler') : ''}</div>
   <div style="font-size:13.5px;color:${p.mut}">Les identifiants restent sur l’autoradio. Utilise un abonnement légal : l’appli lit seulement la liste que tu fournis. L’image est coupée dès que la voiture roule (article R412-6-2 du code de la route) ; le son continue.</div></div>`;
 }
 function chTile(p, x, i, list) {
  const F = favs(), fav = F.some(f => f.url === x.url), nn = on('epg820') && fav ? nowNext(x)[0] : null, cur = T.cur && T.cur.url === x.url;
  return `<div style="${card(p, 'display:flex;align-items:center;gap:10px;padding:8px 10px;' + (cur ? 'outline:3px solid ' + p.acc : ''))}"><button data-act="tv820:play:${list}:${i}" style="flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;color:${p.txt}">${x.logo ? `<img src="${e(x.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" style="width:54px;height:40px;object-fit:contain;background:#ffffff14;border-radius:8px;flex:none" onerror="this.style.visibility='hidden'">` : '<span style="width:54px;text-align:center;font-size:26px;flex:none">📺</span>'}<span style="min-width:0"><b style="display:block;font-size:16.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(x.name)}</b><span style="font-size:13px;color:${p.mut};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${nn ? '▶ ' + e(nn.t) + ' · jusqu’à ' + hm(nn.e) : e(x.grp)}</span></span></button><button data-act="tv820:fav:${list}:${i}" style="width:44px;height:46px;flex:none;border-radius:12px;background:${p.card2};color:${p.txt};font-size:20px">${fav ? '★' : '☆'}</button></div>`;
 }
 const listOf = k => k === 'fav' ? favs() : k === 'last' ? store.get('tvLast820', []) : k === 'kids' ? (T.ch || []).filter(x => KIDS.test(x.grp + ' ' + x.name)).slice(0, 120) : filtered();
 const filtered = () => { const q = T.q.toLowerCase(); return (T.ch || []).filter(x => (!T.grp || x.grp === T.grp) && (!q || x.name.toLowerCase().includes(q))).slice(0, 120); };
 function playerHtml(p) {
  if (!T.cur) return '';
  const c = conf(), nn = nowNext(T.cur);
  return `<div style="position:relative;border-radius:16px;overflow:hidden;background:#000;aspect-ratio:16/9;max-height:52vh;margin-bottom:10px"><div id="tvslot820" style="position:absolute;inset:0"></div>
   ${T.cur2 ? `<div style="position:absolute;top:12px;right:12px;width:30%;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#000;box-shadow:0 0 0 2px #fff,0 6px 18px #000a;z-index:2"><div id="tvslot2821" style="position:absolute;inset:0"></div><div style="position:absolute;left:0;right:0;bottom:0;padding:3px 6px;background:#000a;color:#fff;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(T.cur2.name)} · muet</div><button data-act="tv820:swap" aria-label="Échanger" style="position:absolute;inset:0;z-index:2"></button></div>` : ''}
   <div id="tvveil820" style="position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#000;color:#fff;text-align:center;padding:20px"><div style="font-size:46px">🔇🖼️</div><b style="font-size:22px">Image coupée en roulant</b><span style="font-size:16px;opacity:.8">Le son continue. L’image revient à l’arrêt (code de la route, R412-6-2).</span></div>
   ${T.perr ? `<div style="position:absolute;left:0;right:0;bottom:0;padding:10px;background:#000c;color:#F0B070">${e(T.perr)}</div>` : ''}</div>
   <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><b style="font-size:18px;flex:1;min-width:200px">${e(T.cur.name)}${nn[0] ? ` <span style="font-weight:400;color:${p.mut};font-size:15px">· ${e(nn[0].t)}${nn[1] ? ' · ensuite ' + hm(nn[1].s) + ' ' + e(nn[1].t) : ''}</span>` : ''}</b>
   ${[['contain', 'Ajustée'], ['cover', 'Remplie'], ['fill', 'Étirée']].map(([k, l]) => chip(p, 'tv820:fit:' + k, l, c.fit === k)).join('')}${[['auto', 'Qualité auto' + (quality() ? ' (' + quality() + ')' : '')], ['eco', 'Économie'], ['max', 'Max']].map(([k, l]) => chip(p, 'tv820:q:' + k, l, c.q === k)).join('')}${chip(p, 'tv820:pip', '🗗 Petite fenêtre')}${T.cur2 ? chip(p, 'tv820:swap', '⇄ Échanger') + chip(p, 'tv820:twox', '✕ 2e chaîne') : chip(p, 'tv820:two', '➕ 2e chaîne', T.pick2)}${chip(p, 'tv820:stop', '■ Arrêter')}</div>${T.pick2 ? `<div style="font-size:15px;color:${p.acc};margin:-4px 0 10px">Touche la chaîne à mettre en vignette (sans le son, touche la vignette pour l’échanger).</div>` : ''}`;
 }
 function tvPage(p) {
  const c = conf(); if (T.setup || !m3uUrl(c)) return setupHtml(p);
  if (!T.ch && !T.busy) setTimeout(loadList, 0);
  if (on('epg820') && !T.epg && !T.epgBusy) setTimeout(loadEpg, 0);
  setTimeout(mount, 0);
  if (T.kids && on('kids820')) return kidsHtml(p);
  const F = favs(), G = groups();
  const top = `<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px">${chip(p, 'tv820:view:fav', '★ Favorites (' + F.length + ')', T.view === 'fav')}${chip(p, 'tv820:view:all', '📺 Toutes', T.view === 'all')}${on('epg820') ? chip(p, 'tv820:view:epg', '🗓 Programme', T.view === 'epg') : ''}${on('kids820') ? chip(p, 'tv820:kids', '🧸 Espace enfants', false) : ''}${chip(p, 'tv820:setup', '⚙️ Abonnement', false)}</div>`;
  let body;
  if (T.busy) body = `<div style="padding:16px;color:${p.mut}">Chargement de la liste des chaînes…</div>`;
  else if (T.err) body = `<div style="${card(p, 'color:#F0B070')}">${e(T.err)}</div>`;
  else if (T.view === 'fav') body = F.length ? `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${F.map((x, i) => chTile(p, x, i, 'fav')).join('')}</div>` : `<div style="${card(p, 'color:' + p.mut)}">Aucune favorite : touche ☆ dans « Toutes ».</div>`;
  else if (T.view === 'epg') body = epgHtml(p);
  else body = `<div style="display:flex;gap:10px;margin:6px 0 8px"><input id="tvq820" value="${e(T.q)}" placeholder="Chercher une chaîne" style="${inp(p)};flex:1">${bigBtn(p, 'tv820:find', '🔎', true)}</div>
   <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:6px">${chip(p, 'tv820:grp:', 'Tous les groupes', !T.grp)}${G.slice(0, 80).map(([g, n], i) => chip(p, 'tv820:grp:' + i, e(g) + ' (' + n + ')', T.grp === g)).join('')}</div>
   <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${filtered().map((x, i) => chTile(p, x, i, 'all')).join('')}</div>${filtered().length >= 120 ? `<div style="color:${p.mut};font-size:14px;margin-top:8px">120 premières chaînes : précise la recherche ou le groupe.</div>` : ''}`;
  return playerHtml(p) + top + body + `<div style="font-size:13px;color:${p.mut};margin-top:12px">Une chaîne en HD consomme 1 à 3 Go par heure de 4G. « Économie » limite la qualité.</div>`;
 }
 function epgHtml(p) {
  const F = favs(); if (!F.length) return `<div style="${card(p, 'color:' + p.mut)}">Ajoute des chaînes favorites (☆) : le programme se charge pour elles.</div>`;
  if (T.epgBusy) return `<div style="padding:16px;color:${p.mut}">Lecture du guide des programmes…</div>`;
  const tn = tonight(6);
  return `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><b style="font-size:19px">Ce soir</b>${chip(p, 'tv820:epg', '↻ Recharger le guide')}</div>
   ${tn.length ? tn.map(({ ch, x }) => `<div style="${card(p, 'display:flex;gap:12px;align-items:center;margin-bottom:8px')}"><b style="width:60px">${hm(x.s)}</b><span style="flex:1;min-width:0"><b>${e(x.t)}</b><div style="font-size:13.5px;color:${p.mut}">${e(ch.name)}${x.c ? ' · ' + e(x.c) : ''}</div></span></div>`).join('') : `<div style="color:${p.mut}">${e(T.epgErr || 'Rien trouvé pour ce soir dans le guide (identifiants « tvg-id » absents de la liste ?).')}</div>`}
   <b style="font-size:19px;display:block;margin:14px 0 8px">Maintenant</b>${F.map((ch, i) => { const [a, b] = nowNext(ch); return `<div style="${card(p, 'display:flex;gap:10px;align-items:center;margin-bottom:8px')}"><button data-act="tv820:play:fav:${i}" style="flex:1;min-width:0;text-align:left;color:${p.txt}"><b>${e(ch.name)}</b><div style="font-size:14px;color:${p.mut}">${a ? hm(a.s) + ' ' + e(a.t) : 'Programme inconnu'}${b ? ' · ensuite ' + hm(b.s) + ' ' + e(b.t) : ''}</div></button></div>`; }).join('')}`;
 }
 function kidsHtml(p) {
  const L = listOf('kids');
  return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">${bigBtn(p, 'tv820:kidsx', '‹ Retour')}<b style="font-size:24px">🧸 Espace enfants</b></div>${playerHtml(p)}
   ${L.length ? `<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px">${L.slice(0, 24).map((x, i) => `<button data-act="tv820:play:kids:${i}" style="${card(p, 'display:flex;flex-direction:column;align-items:center;gap:8px;min-height:140px;justify-content:center;color:' + p.txt)}">${x.logo ? `<img src="${e(x.logo)}" alt="" referrerpolicy="no-referrer" style="width:110px;height:70px;object-fit:contain" onerror="this.style.display='none'">` : '<span style="font-size:48px">📺</span>'}<b style="font-size:17px;text-align:center">${e(x.name)}</b></button>`).join('')}</div>` : `<div style="${card(p, 'color:' + p.mut)}">Aucune chaîne jeunesse reconnue dans ta liste (groupes « Enfants », « Kids », Gulli, Disney…).</div>`}
   <div style="font-size:14px;color:${p.mut};margin-top:10px">À l’arrêt seulement : l’image se coupe dès que la voiture roule.</div>`;
 }
 AP.addApp('tv', '📺', 'Télévision', 'tv820', () => T.cur ? '▶ ' + T.cur.name : conf().m3u || conf().srv ? favs().length + ' favorite' + (favs().length > 1 ? 's' : '') + ' · à l’arrêt' : 'Ton IPTV, à l’arrêt seulement', tvPage);
 // Quitter la page Télé arrête la vidéo (pas d'image ailleurs, pas de 4G pour rien).
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); safe(() => { const onTv = onTvPage();
  if (!onTv && T.cur2) stop2();
  if (T.cur && !onTv && !T.pip) stop(); else { mount(); if (onTv) mount2(); }
  pipPaint(rolling()); }); return o; };

 // ======================= 397. Widget « Ce soir à la télé » =======================
 if (typeof GBLOCKS !== 'undefined') GBLOCKS.tvsoir820 = { n: 'Ce soir à la télé', r: (p, w, h) => {
  const L = tonight(h >= 1.6 ? 3 : 1);
  return `<button data-act="asub818:tv" style="background:${p.card};border-radius:${p.r || 16}px;min-width:0;min-height:0;padding:10px 14px;display:flex;flex-direction:column;gap:4px;text-align:left;width:100%;height:100%;color:inherit"><b style="font-size:16px">📺 Ce soir à la télé</b>${L.length ? L.map(({ ch, x }) => `<div style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>${hm(x.s)}</b> ${e(x.t)} <span style="color:${p.mut}">· ${e(ch.name)}</span></div>`).join('') : `<div style="font-size:13px;color:${p.mut}">Ajoute des chaînes favorites dans Applis › Télévision.</div>`}</button>`;
 } };
 setInterval(() => safe(() => { if (on('epg820') && favs().length && !T.epgBusy) loadEpg(false); }), 30 * 60000);

 // ======================= Actions =======================
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a !== 'string' || !a.startsWith('tv820:')) return act0.apply(this, arguments);
  const [, op, x, y] = a.split(':'), c = conf();
  if (op === 'mode') { c.mode = x; store.set('iptv820', c); render(); return; }
  if (op === 'save') { const n = Object.assign({}, c); if (document.getElementById('tvm820')) n.m3u = val('tvm820'); if (document.getElementById('tvs820')) { n.srv = val('tvs820'); n.user = val('tvu820'); n.pass = val('tvp820'); } n.epg = val('tve820'); store.set('iptv820', n); T.setup = false; T.ch = null; T.epg = null; store.set('epg820', null); loadList(); return; }
  if (op === 'setup') { T.setup = !T.setup; render(); return; }
  if (op === 'view') { T.view = x; if (x === 'epg') loadEpg(false); render(); return; }
  if (op === 'kids') { T.kids = true; render(); return; }
  if (op === 'kidsx') { T.kids = false; render(); return; }
  if (op === 'find') { T.q = val('tvq820'); render(); return; }
  if (op === 'grp') { const G = groups(); T.grp = x === '' ? '' : (G[+x] || [''])[0]; render(); return; }
  if (op === 'fit') { c.fit = x; store.set('iptv820', c); render(); return; }
  if (op === 'q') { c.q = x; store.set('iptv820', c); applyQuality(); render(); return; }
  if (op === 'stop') { stop2(); stop(); render(); return; }
  if (op === 'pip') { if (!T.cur) return; T.pip = true; stop2(); if (tab === 'tv') tab = 'home'; else AP.S.sub = 'home'; render(); toast(T.from === 'tv' && window.Tv822 ? 'Petit écran : glisse-le où tu veux, touche l’image pour la remettre en grand.' : 'La télé reste dans un coin. ⛶ pour revenir en grand.'); return; }
  if (op === 'pipx') { T.pip = false; stop(); pipPaint(false); render(); return; }
  if (op === 'open') { if (T.from === 'tv') tab = 'tv'; else { tab = 'outils'; AP.S.sub = 'tv'; } render(); return; }
  if (op === 'nx') { nextCh(+x); return; }
  if (op === 'corner') { const pc = pipConf(), C = ['br', 'bl', 'tl', 'tr']; pc.corner = C[(C.indexOf(pc.corner) + 1) % 4]; delete pc.x; delete pc.y; const o = document.getElementById('pip821'); if (o) o.dataset.k = ''; store.set('tvPip821', pc); pipPaint(rolling()); return; }
  if (op === 'size') { const pc = pipConf(), Z = ['s', 'm', 'l']; pc.size = Z[(Z.indexOf(pc.size) + 1) % 3]; store.set('tvPip821', pc); pipPaint(rolling()); return; }
  if (op === 'two') { T.pick2 = !T.pick2; render(); return; }
  if (op === 'twox') { stop2(); render(); return; }
  if (op === 'swap') { if (!T.cur2) return; const a = T.cur, b = T.cur2; stop2(); play(b).then(() => a && play2(a)); return; }
  if (op === 'epg') { loadEpg(true); return; }
  const L = listOf(x), ch = L[+y]; if (!ch) return;
  if (op === 'play' && T.pick2) { T.pick2 = false; if (!T.cur || ch.url !== T.cur.url) play2(ch); else render(); return; }
  if (op === 'play') { if (rolling()) toast('🔇 En roulant, seul le son est diffusé ; l’image revient à l’arrêt.'); play(ch); return; }
  if (op === 'fav') { const F = favs(), has = F.some(f => f.url === ch.url); store.set('tvFav820', has ? F.filter(f => f.url !== ch.url) : F.concat([{ name: ch.name, url: ch.url, logo: ch.logo, id: ch.id, grp: ch.grp }]).slice(0, 60)); if (!has) store.set('epg820', null); T.epg = null; render(); return; }
  return act0.apply(this, arguments);
 };
 document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target && ev.target.id === 'tvq820') { ev.preventDefault(); act('tv820:find'); } });
 window.Iptv820 = { video: () => vid, mount, onTvPage, pipPaint, pipConf, pipSet, hm, nextCh, play2, stop2, T, conf, parseM3U, parseXmltv, xd, m3uUrl, epgUrl, hlsUrl, nowNext, tonight, play, stop, guard, KIDS, favs, loadList, loadEpg };
})();
