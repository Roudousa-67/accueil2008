/* 8.33 : Dashcam (Loisirs, à la place de Webcams).
   Avant en grand / arrière en petit (toucher la petite pour inverser),
   connexion Wi-Fi (nom et mot de passe rentrés une fois), vidéos de la
   carte SD par date (avant / arrière), lecteur très fluide au doigt
   (±10 s, pause, image par image, ralenti ×0,5 / ×0,25) et fiche
   montage : seconde exacte en très grand, recherche au doigt,
   Début ici / Fin ici, plaque entourée et lue en grand, Garder ce
   moment (export du morceau choisi, puis partage).
   Modèle inconnu : structure générique HTTP (adresse + liens vidéo /
   liste configurables) et champ RTSP gardé pour un pont natif.
   Aucune connexion réelle n'est promise : sans dashcam joignable à
   l'adresse réglée, les écrans le disent honnêtement. */
(() => {
 'use strict';
 const AP = window.Applis818; if (!AP || !AP.addApp) return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const e = s => (typeof escH === 'function' ? escH : esc)(s == null ? '' : s);
 if (window.Try750) Try750.register('dashcam833', 'Dashcam', 'Ta dashcam avant / arrière en Wi-Fi : direct, vidéos de la carte mémoire, lecteur au doigt et montage du moment important (plaque en grand).', '8.33');

 const V = { view: 'live', main: 'front', status: '', msg: '', files: null, busy: false,
  cur: null, src: '', start: null, end: null, plate: '', plateBox: null, draw: false,
  exporting: 0, clip: null, provider: null, scrubbing: false, wasPlaying: false };
 const cfg = () => Object.assign({ ssid: '', pass: '', host: '192.168.1.254', front: '', rear: '', list: '' },
  safe(() => store.get('dashcam833', {}), {}) || {});
 const saveCfg = c => safe(() => store.set('dashcam833', c));
 const srcLabel = () => V.provider && V.provider.label ? String(V.provider.label) : '';
 const inPage = () => safe(() => typeof tab !== 'undefined' && tab === 'outils' && AP.S.sub === 'dashcam', false);
 const redraw = () => { if (inPage()) safe(() => render()); };
 const fmt = s => { s = Math.max(0, +s || 0); const m = Math.floor(s / 60), x = s - m * 60;
  return m + ':' + String(Math.floor(x)).padStart(2, '0') + ',' + Math.floor((x % 1) * 10); };
 const fmtS = s => { s = Math.max(0, Math.round(+s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
 const camName = c => c === 'rear' ? 'Arrière' : c === 'front' ? 'Avant' : 'Caméra ?';

 // ---------- liens génériques (HTTP ; RTSP gardé, non lu par le navigateur) ----------
 function absUrl(u) {
  u = String(u || '').trim(); if (!u) return '';
  if (/^(https?|rtsp):\/\//i.test(u)) return u;
  const h = cfg().host.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
  return 'http://' + h + (u.startsWith('/') ? u : '/' + u);
 }
 const liveUrl = cam => V.provider ? safe(() => V.provider.liveUrl(cam), '') : absUrl(cam === 'rear' ? cfg().rear : cfg().front);
 const listUrl = () => absUrl(cfg().list || '/');

 // ---------- vidéos persistantes (le rendu ne les recrée pas) ----------
 let vid = null, pip = null;
 function mkVid() {
  const v = document.createElement('video');
  v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
  v.style.cssText = 'width:100%;height:100%;object-fit:contain;background:#000;display:block';
  return v;
 }
 function ensureVid() {
  if (vid) return vid;
  vid = mkVid();
  ['timeupdate', 'loadedmetadata', 'durationchange', 'play', 'pause', 'seeked'].forEach(ev =>
   vid.addEventListener(ev, () => paintTime()));
  vid.addEventListener('ended', () => { if (V.view === 'live') safe(() => vid.play()); paintTime(); });
  vid.addEventListener('error', () => { if (V.src) { V.msg = 'Vidéo illisible à cette adresse (modèle ou lien à vérifier).'; } });
  return vid;
 }
 function setSrc(url, opts) {
  const v = ensureVid(); opts = opts || {};
  v.loop = !!opts.loop; v.muted = !!opts.muted;
  if (V.src !== url) { V.src = url; if (url) { v.src = url; v.load(); } else { v.removeAttribute('src'); v.load(); } }
  if (url && opts.play) safe(() => { const p = v.play(); if (p && p.catch) p.catch(() => {}); });
  if (!opts.play && V.view !== 'live') safe(() => v.pause());
 }
 function mount() {
  if (!inPage()) return;
  const slot = document.querySelector('[data-dc833slot]');
  if (slot) { const v = ensureVid(); if (v.parentElement !== slot) slot.appendChild(v); }
  const pslot = document.querySelector('[data-dc833pip]');
  if (pslot) {
   if (!pip) { pip = mkVid(); pip.muted = true; pip.loop = true; }
   if (pip.parentElement !== pslot) pslot.appendChild(pip);
   const u = liveUrl(V.main === 'front' ? 'rear' : 'front');
   if (u && !/^rtsp:/i.test(u) && pip.dataset.u !== u) { pip.dataset.u = u; pip.src = u; pip.load(); }
   if (u && !/^rtsp:/i.test(u)) safe(() => { const p = pip.play(); if (p && p.catch) p.catch(() => {}); });
  }
  const sc = document.querySelector('[data-dc833scrub]');
  if (sc && !sc.dataset.bound) {
   sc.dataset.bound = '1';
   sc.addEventListener('pointerdown', () => { V.scrubbing = true; V.wasPlaying = vid && !vid.paused; });
   sc.addEventListener('input', () => { const d = vid && vid.duration; if (d && isFinite(d)) { vid.currentTime = (+sc.value / 1000) * d; paintTime(true); } });
   const end = () => { V.scrubbing = false; paintTime(); };
   sc.addEventListener('pointerup', end); sc.addEventListener('change', end);
  }
  const wrap = document.querySelector('[data-dc833wrap]');
  if (wrap && !wrap.dataset.bound) {
   wrap.dataset.bound = '1';
   let drag = null;
   const frac = ev => { const r = wrap.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height)) }; };
   wrap.addEventListener('pointerdown', ev => { if (V.draw) { drag = frac(ev); ev.preventDefault(); } });
   wrap.addEventListener('pointermove', ev => { if (drag) { const f = frac(ev);
    V.plateBox = { x: Math.min(drag.x, f.x), y: Math.min(drag.y, f.y), w: Math.abs(f.x - drag.x), h: Math.abs(f.y - drag.y) }; paintBox(); } });
   wrap.addEventListener('pointerup', () => { if (drag) { drag = null; V.draw = false; redraw(); } });
  }
  paintTime(); paintBox();
 }
 function paintBox() {
  const b = document.querySelector('[data-dc833box]'); if (!b) return;
  const x = V.plateBox;
  if (!x || x.w < .01) { b.style.display = 'none'; return; }
  b.style.display = 'block';
  b.style.left = (x.x * 100) + '%'; b.style.top = (x.y * 100) + '%';
  b.style.width = (x.w * 100) + '%'; b.style.height = (x.h * 100) + '%';
 }
 function paintTime(keepScrub) {
  if (!vid) return;
  const t = vid.currentTime || 0, d = isFinite(vid.duration) ? vid.duration : 0;
  document.querySelectorAll('[data-dc833time]').forEach(el => { el.textContent = fmtS(t) + ' / ' + fmtS(d); });
  document.querySelectorAll('[data-dc833big]').forEach(el => { el.textContent = fmt(t); });
  document.querySelectorAll('[data-dc833sec]').forEach(el => { el.textContent = 'seconde ' + Math.floor(t) + (d ? ' sur ' + Math.floor(d) : ''); });
  const sc = document.querySelector('[data-dc833scrub]');
  if (sc && d && !keepScrub && !V.scrubbing) sc.value = Math.round(t / d * 1000);
  document.querySelectorAll('[data-dc833play]').forEach(el => { el.textContent = vid.paused ? '▶ Lecture' : '⏸ Pause'; });
  const sel = document.querySelector('[data-dc833sel]');
  if (sel && d && V.start != null && V.end != null && V.end > V.start) {
   sel.style.display = 'block'; sel.style.left = (V.start / d * 100) + '%'; sel.style.width = ((V.end - V.start) / d * 100) + '%';
  } else if (sel) sel.style.display = 'none';
  const ex = document.querySelector('[data-dc833exp]');
  if (ex) ex.textContent = V.exporting ? '⏳ Je garde le moment… ' + Math.round(V.exporting * 100) + ' %' : '💾 Garder ce moment';
 }

 // ---------- connexion / liste carte SD ----------
 async function probe() {
  if (V.provider) { V.status = 'ok'; V.msg = ''; redraw(); return; }
  V.status = 'checking'; V.msg = ''; redraw();
  const u = 'http://' + cfg().host.trim().replace(/^https?:\/\//, '').replace(/\/$/, '') + '/';
  try {
   const ctl = window.AbortController ? new AbortController() : null;
   const to = ctl ? setTimeout(() => ctl.abort(), 4500) : 0;
   await fetch(u, { mode: 'no-cors', cache: 'no-store', signal: ctl ? ctl.signal : undefined });
   clearTimeout(to); V.status = 'ok';
   V.msg = 'La dashcam répond à ' + cfg().host + '. Si l’image ou la liste restent vides, les liens vidéo / liste du modèle sont à régler ci-dessous.';
  } catch (err) {
   V.status = 'ko';
   V.msg = 'Pas de réponse à ' + cfg().host + '. Vérifie que l’autoradio est bien connecté au Wi-Fi de la dashcam, puis réessaie. Sans le modèle exact, la connexion réelle n’est pas garantie.';
  }
  redraw();
 }
 const guessCam = n => /rear|arriere|arrière|_r\b|_b\b|back/i.test(n) ? 'rear' : /front|avant|_f\b|_a\b/i.test(n) ? 'front' : '';
 function parseDate(n) {
  let m = n.match(/(20\d{2})[-_]?(\d{2})[-_]?(\d{2})[-_ ]?(\d{2})[:_-]?(\d{2})[:_-]?(\d{2})/);
  if (m) return { day: m[3] + '/' + m[2] + '/' + m[1], time: m[4] + ':' + m[5] + ':' + m[6], key: m.slice(1).join('') };
  m = n.match(/(20\d{2})[-_]?(\d{2})[-_]?(\d{2})/);
  if (m) return { day: m[3] + '/' + m[2] + '/' + m[1], time: '', key: m.slice(1).join('') };
  return { day: 'Sans date', time: '', key: '' };
 }
 async function loadFiles() {
  V.busy = true; V.msg = ''; redraw();
  try {
   if (V.provider) { V.files = await V.provider.list(); }
   else {
    const r = await fetch(listUrl(), { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const txt = await r.text(); let items = null;
    try { const j = JSON.parse(txt); items = Array.isArray(j) ? j : (j.files || j.list || null); } catch (err) { /* HTML */ }
    if (items) V.files = items.map(x => typeof x === 'string' ? { name: x.split('/').pop(), url: absUrl(x) }
      : { name: x.name || String(x.url || x.path || '').split('/').pop(), url: absUrl(x.url || x.path || ''),
          size: x.size || 0, plate: x.plate || '', cam: x.cam || guessCam(x.name || '') });
    else {
     const out = [], re = /href\s*=\s*["']([^"']+\.(?:mp4|mov|ts|avi|mkv)(?:\?[^"']*)?)["']/gi; let m;
     while ((m = re.exec(txt))) { const u = new URL(m[1], listUrl()).href;
      out.push({ name: decodeURIComponent(u.split('/').pop().split('?')[0]), url: u }); }
     V.files = out;
    }
    V.files = (V.files || []).filter(f => f.url).map(f => Object.assign({ cam: guessCam(f.name) }, f));
   }
   V.files.sort((a, b) => String(parseDate(b.name).key).localeCompare(String(parseDate(a.name).key)));
   if (!V.files.length) V.msg = 'Aucune vidéo trouvée à cette adresse. Le lien de la liste dépend du modèle : règle-le dans Réglages Wi-Fi (ex. /DCIM/).';
  } catch (err) {
   V.files = [];
   V.msg = 'Liste de la carte impossible à lire (' + (err && err.message || err) + '). Autoradio bien sur le Wi-Fi de la dashcam ? Lien de liste du modèle à régler dans Réglages Wi-Fi.';
  }
  V.busy = false; redraw();
 }

 // ---------- actions fichiers ----------
 function download(url, name) {
  // Jamais de navigation hors de l’appli : blob = téléchargement direct,
  // lien dashcam = ouverture par Android (ou nouvel onglet en navigateur).
  if (!/^blob:/.test(url) && typeof A !== 'undefined' && A && A.openUrl && /^https?:/.test(url)) {
   if (A.openUrl(url) !== false) { safe(() => toast('⬇ Téléchargement lancé : ' + (name || 'vidéo'))); return; }
  }
  const a = document.createElement('a'); a.href = url; a.download = name || ''; a.rel = 'noopener';
  if (!/^blob:/.test(url)) a.target = '_blank';
  document.body.appendChild(a); a.click(); a.remove();
  safe(() => toast('⬇ Téléchargement lancé : ' + (name || 'vidéo')));
 }
 async function shareFile(f) {
  try {
   if (navigator.share && /^https?:/.test(f.url)) { await navigator.share({ title: f.name, url: f.url }); return; }
  } catch (err) { if (err && err.name === 'AbortError') return; }
  if (typeof A !== 'undefined' && A && A.openUrl && /^https?:/.test(f.url)) { A.openUrl(f.url); return; }
  download(f.url, f.name);
 }
 function openFile(f, view) {
  V.cur = f; V.view = view; V.start = null; V.end = null; V.clip = null; V.exporting = 0;
  V.plate = f.plate || ''; V.plateBox = f.plateBox || null; V.draw = false;
  setSrc(f.url, { play: true }); if (vid) vid.playbackRate = 1;
  redraw(); setTimeout(mount, 30);
 }
 async function exportClip() {
  const v = ensureVid();
  if (V.start == null || V.end == null || V.end <= V.start) { safe(() => toast('Marque d’abord Début ici puis Fin ici.')); return; }
  if (!v.captureStream || typeof MediaRecorder === 'undefined') {
   safe(() => toast('Export du morceau impossible sur cet appareil : je télécharge la vidéo entière (moment de ' + fmt(V.start) + ' à ' + fmt(V.end) + ').'));
   if (V.cur) download(V.cur.url, V.cur.name); return;
  }
  const mime = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(m => safe(() => MediaRecorder.isTypeSupported(m), false)) || '';
  let stream = null;
  try { stream = v.captureStream(); } catch (err) { stream = null; }
  if (!stream) {
   safe(() => toast('Export du morceau bloqué par le lecteur : je télécharge la vidéo entière (moment de ' + fmt(V.start) + ' à ' + fmt(V.end) + ').'));
   if (V.cur) download(V.cur.url, V.cur.name); return;
  }
  const chunks = [], rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  rec.ondataavailable = ev => { if (ev.data && ev.data.size) chunks.push(ev.data); };
  const done = new Promise(res => { rec.onstop = res; });
  v.pause(); v.playbackRate = 1; v.currentTime = V.start;
  await new Promise(res => { const f = () => { v.removeEventListener('seeked', f); res(); }; v.addEventListener('seeked', f); setTimeout(res, 1200); });
  V.exporting = .01; redraw();
  await new Promise(res => setTimeout(res, 90)); mount();
  rec.start(250); safe(() => { const p = v.play(); if (p && p.catch) p.catch(() => {}); });
  const t0 = Date.now();
  await new Promise(res => { const iv = setInterval(() => {
   if (v.paused && !v.ended) safe(() => { const p = v.play(); if (p && p.catch) p.catch(() => {}); });
   V.exporting = Math.max(.01, Math.min(1, (v.currentTime - V.start) / (V.end - V.start))); paintTime();
   if (v.currentTime >= V.end || v.ended || !V.exporting || Date.now() - t0 > (V.end - V.start + 6) * 1000) { clearInterval(iv); res(); } }, 120); });
  v.pause(); safe(() => rec.stop()); await done;
  const ext = /mp4/.test(mime) ? 'mp4' : 'webm';
  const name = 'dashcam-' + fmtS(V.start).replace(':', 'm') + '-' + fmtS(V.end).replace(':', 'm') + '.' + ext;
  const blob = new Blob(chunks, { type: mime || 'video/webm' });
  V.clip = { url: URL.createObjectURL(blob), name, blob };
  V.exporting = 0; download(V.clip.url, name); redraw(); setTimeout(mount, 30);
 }
 async function shareClip() {
  if (!V.clip) return;
  try {
   const file = new File([V.clip.blob], V.clip.name, { type: V.clip.blob.type });
   if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Moment dashcam' }); return; }
  } catch (err) { if (err && err.name === 'AbortError') return; }
  download(V.clip.url, V.clip.name);
 }

 // ---------- écrans ----------
 const btn = (p, act, label, main, style) =>
  `<button data-act="${act}" style="min-height:54px;padding:6px 16px;border-radius:14px;font-size:18px;font-weight:800;${main ? `background:${p.acc};color:${p.onAcc}` : `background:${p.card2};color:${p.txt}`};${style || ''}">${label}</button>`;
 const statusChip = p => {
  const map = { ok: ['#123d2a', '#5DCAA5', '✓ Connectée en Wi-Fi'], ko: ['#3d1712', '#F08070', '✕ Non connectée'],
   checking: [p.card2, p.txt, '⏳ Connexion…'] };
  const s = srcLabel() && V.status === 'ok' ? ['#3d2f08', '#F5C542', srcLabel()] : map[V.status] || [p.card2, p.mut, '○ À tester'];
  return `<span style="flex:none;padding:8px 14px;border-radius:999px;background:${s[0]};color:${s[1]};font-size:16px;font-weight:800">${s[2]}</span>`;
 };
 const head = (p, title, back) => `<div style="display:flex;align-items:center;gap:10px;flex:none;min-width:0">
  ${back ? btn(p, back, '‹ ' + back.split('|')[1], false, 'min-height:48px;font-size:16px') : ''}
  <b style="font-size:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${title}</b>
  <span style="flex:1"></span>${statusChip(p)}</div>`;
 const warn = p => `<div style="flex:none;background:#3d2f08;color:#F5C542;border-radius:12px;padding:7px 14px;font-size:15px;font-weight:700">⚠️ Pendant le transfert, l’autoradio est sur le Wi-Fi de la dashcam, donc sans Internet : mieux à l’arrêt.</div>`;
 const msgBox = p => V.msg ? `<div style="flex:none;background:${p.card};color:${p.txt};border-radius:12px;padding:10px 14px;font-size:15.5px;line-height:1.4">${e(V.msg)}</div>` : '';

 function livePage(p) {
  const url = liveUrl(V.main), other = V.main === 'front' ? 'rear' : 'front';
  setSrc(/^rtsp:/i.test(url) ? '' : url, { loop: true, muted: true, play: !!url && !/^rtsp:/i.test(url) });
  const empty = !url || /^rtsp:/i.test(url);
  return `${head(p, '🎥 Dashcam — ' + camName(V.main) + ' en grand', '')}${msgBox(p)}
  <div style="display:grid;grid-template-columns:minmax(0,1.25fr) 360px;gap:10px;flex:none">
   <div data-dc833wrap style="position:relative;height:212px;border-radius:16px;overflow:hidden;background:#000;border:3px solid ${V.main === 'front' ? '#2fbf71' : '#3b82f6'}">
    <div data-dc833slot style="position:absolute;inset:0"></div>
    ${empty ? `<div style="position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;text-align:center;padding:20px;color:#fff">
      <div style="font-size:44px">🎥</div><b style="font-size:20px">${/^rtsp:/i.test(url) ? 'Lien RTSP gardé' : 'Pas encore d’image'}</b>
      <span style="font-size:15.5px;color:#c9c9d1;max-width:520px">${/^rtsp:/i.test(url)
        ? 'Le navigateur ne lit pas le RTSP : ce lien servira au pont natif. En attendant, un lien vidéo HTTP du modèle peut s’afficher ici.'
        : 'Rentre le nom et le mot de passe du Wi-Fi de ta dashcam une seule fois, connecte l’autoradio à ce Wi-Fi, puis touche Tester. La vraie connexion dépend du modèle.'}</span></div>` : ''}
    <span style="position:absolute;left:12px;bottom:10px;background:#000a;color:#fff;padding:5px 12px;border-radius:999px;font-size:17px;font-weight:800">Caméra ${camName(V.main).toLowerCase()}</span>
    ${srcLabel() ? `<span style="position:absolute;left:12px;top:10px;background:#b91c1c;color:#fff;padding:5px 12px;border-radius:999px;font-size:15px;font-weight:900">${e(srcLabel())}</span>` : ''}
   </div>
   <div style="display:flex;flex-direction:column;gap:10px;min-width:0">
    <button data-act="dc833:swap" aria-label="Inverser avant et arrière" style="position:relative;height:98px;border-radius:16px;overflow:hidden;background:#000;border:3px solid ${other === 'front' ? '#2fbf71' : '#3b82f6'};padding:0">
     <span data-dc833pip style="position:absolute;inset:0;display:block"></span>
     <span style="position:absolute;left:10px;bottom:8px;background:#000a;color:#fff;padding:4px 10px;border-radius:999px;font-size:15px;font-weight:800;white-space:nowrap">${camName(other)} — toucher pour inverser</span>
    </button>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
     ${btn(p, 'dc833:cam:front', 'Avant', V.main === 'front', 'min-height:46px')}${btn(p, 'dc833:cam:rear', 'Arrière', V.main === 'rear', 'min-height:46px')}
    </div>
    ${btn(p, 'dc833:probe', '📶 Tester la connexion', false, 'min-height:46px;font-size:16.5px')}
   </div>
  </div>
  <div style="display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:10px;flex:none">
   ${btn(p, 'dc833:view:sd', '🗂️ Vidéos de la carte', true, 'min-height:52px;font-size:19px')}
   ${btn(p, 'dc833:view:sd', '⬇ Télécharger', false, 'min-height:52px;font-size:18px')}
   ${btn(p, 'dc833:view:wifi', '⚙ Réglages Wi-Fi', false, 'min-height:52px;font-size:18px')}
  </div>`;
 }

 function wifiPage(p) {
  const c = cfg(), inp = `height:37px;padding:0 14px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:17px;min-width:0;width:100%`;
  const fld = (id, label, val, ph, type) => `<label style="display:flex;flex-direction:column;gap:5px;font-size:14.5px;color:${p.mut};font-weight:700">${label}
   <input id="${id}" type="${type || 'text'}" value="${e(val)}" placeholder="${e(ph)}" style="${inp}"></label>`;
  return `${head(p, '⚙ Réglages Wi-Fi dashcam', 'dc833:view:live|Dashcam')}${warn(p)}${msgBox(p)}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px 14px;flex:none">
   ${fld('dc833ssid', 'Nom du Wi-Fi de la dashcam (rentré une fois)', c.ssid, 'Ex. Dashcam-XXXX')}
   ${fld('dc833pass', 'Mot de passe du Wi-Fi (rentré une fois)', c.pass, 'Mot de passe', 'password')}
   ${fld('dc833host', 'Adresse de la dashcam sur son Wi-Fi', c.host, '192.168.1.254')}
   ${fld('dc833list', 'Lien de la liste de la carte SD (selon modèle)', c.list, '/DCIM/')}
   ${fld('dc833front', 'Lien vidéo avant — HTTP ou RTSP (selon modèle)', c.front, 'http://… ou rtsp://…')}
   ${fld('dc833rear', 'Lien vidéo arrière — HTTP ou RTSP (selon modèle)', c.rear, 'http://… ou rtsp://…')}
  </div>
  <div style="font-size:14px;color:${p.mut};line-height:1.35;flex:none">1. Enregistre (une seule fois). 2. Connecte l’autoradio au Wi-Fi de la dashcam (réglages Wi-Fi Android). 3. Touche Tester. Sans le modèle exact, les liens restent à confirmer : aucune connexion réelle promise.</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:none">
   ${btn(p, 'dc833:save', '💾 Enregistrer', true, 'min-height:46px;font-size:18px')}
   ${btn(p, 'dc833:probe', '📶 Tester la connexion', false, 'min-height:46px;font-size:18px')}
  </div>`;
 }

 function sdPage(p) {
  if (V.files === null && !V.busy) setTimeout(loadFiles, 0);
  const groups = {};
  (V.files || []).forEach((f, i) => { const d = parseDate(f.name); (groups[d.day] = groups[d.day] || []).push([f, i, d]); });
  const size = n => n ? ' · ' + (n > 1048576 ? Math.round(n / 104857.6) / 10 + ' Mo' : Math.round(n / 1024) + ' Ko') : '';
  const row = ([f, i, d]) => `<div style="display:flex;align-items:center;gap:10px;background:${p.card};border-radius:14px;padding:8px 12px">
   <span style="font-size:30px;flex:none">${f.cam === 'rear' ? '🔵' : '🟢'}</span>
   <span style="flex:1;min-width:0"><b style="font-size:17.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(f.name)}</b>
   <span style="font-size:14.5px;color:${p.mut}">${camName(f.cam)}${d.time ? ' · ' + d.time : ''}${size(f.size)}${f.label ? ' · ' + e(f.label) : ''}</span></span>
   ${btn(p, 'dc833:play:' + i, '▶ Regarder', true, 'min-height:46px;font-size:16.5px')}
   ${btn(p, 'dc833:montage:' + i, '✂️ Montage', false, 'min-height:46px;font-size:16.5px')}
   ${btn(p, 'dc833:dl:' + i, '⬇', false, 'min-height:46px;min-width:56px')}
   ${btn(p, 'dc833:share:' + i, 'Partager', false, 'min-height:46px;font-size:16.5px')}</div>`;
  return `${head(p, '🗂️ Vidéos de la carte SD', 'dc833:view:live|Dashcam')}${warn(p)}${msgBox(p)}
  <div style="display:flex;gap:10px;flex:none;align-items:center">
   <span style="flex:1;font-size:16px;color:${p.mut}">${V.busy ? 'Lecture de la carte…' : (V.files || []).length + ' vidéo(s) — 🟢 avant · 🔵 arrière, par date'}</span>
   ${btn(p, 'dc833:reload', '↻ Relire la carte', false, 'min-height:48px;font-size:16px')}
   ${btn(p, 'dc833:view:wifi', '⚙ Réglages Wi-Fi', false, 'min-height:48px;font-size:16px')}
  </div>
  ${Object.keys(groups).map(day => `<div style="flex:none"><div style="font-size:18px;font-weight:900;margin:2px 0 7px">📅 ${e(day)}</div>
   <div style="display:flex;flex-direction:column;gap:8px">${groups[day].map(row).join('')}</div></div>`).join('')}`;
 }

 const scrubHtml = p => `<div style="position:relative;flex:none;padding:6px 2px 2px">
  <div style="position:relative;height:16px;border-radius:8px;background:${p.card2}">
   <div data-dc833sel style="display:none;position:absolute;top:0;height:16px;border-radius:8px;background:#2fbf71"></div>
  </div>
  <input data-dc833scrub type="range" min="0" max="1000" value="0" aria-label="Glisser au doigt pour chercher le moment"
   style="position:absolute;left:0;right:0;top:-8px;width:100%;height:44px;opacity:0;touch-action:none">
 </div>`;
 const videoBox = (p, h) => `<div data-dc833wrap style="position:relative;height:${h}px;max-width:760px;margin:0 auto;width:100%;border-radius:16px;overflow:hidden;background:#000;flex:none">
  <div data-dc833slot style="position:absolute;inset:0"></div>
  <div data-dc833box style="display:none;position:absolute;border:4px solid #F5C542;border-radius:8px;box-shadow:0 0 0 2px #0008;pointer-events:none">
   <span style="position:absolute;left:-4px;top:-30px;background:#F5C542;color:#111;padding:2px 10px;border-radius:8px;font-size:15px;font-weight:900;white-space:nowrap">PLAQUE ${e(V.plate || '')}</span></div>
  ${V.cur && V.cur.label ? `<span style="position:absolute;left:12px;top:10px;background:#b91c1c;color:#fff;padding:5px 12px;border-radius:999px;font-size:15px;font-weight:900">${e(V.cur.label)}</span>` : ''}
  ${V.draw ? '<span style="position:absolute;left:50%;top:12px;transform:translateX(-50%);background:#F5C542;color:#111;padding:7px 16px;border-radius:999px;font-size:16.5px;font-weight:900;white-space:nowrap">Glisse ton doigt autour de la plaque</span>' : ''}
 </div>`;
 const rates = p => [1, .5, .25].map(r =>
  btn(p, 'dc833:rate:' + r, '×' + String(r).replace('.', ','), vid && vid.playbackRate === r, 'min-height:54px;min-width:74px')).join('');

 function playPage(p) {
  const f = V.cur || {};
  return `${head(p, '▶ ' + (f.name || 'Vidéo') + ' — ' + camName(f.cam), 'dc833:view:sd|Vidéos')}${msgBox(p)}
  ${videoBox(p, 168)}
  <div style="display:flex;align-items:center;gap:12px;flex:none">
   <b data-dc833time style="font-size:24px;font-variant-numeric:tabular-nums">0:00 / 0:00</b>
   <span style="flex:1;font-size:15.5px;color:${p.mut}">Glisse ton doigt sur la barre pour avancer ou reculer, tout doucement.</span>
   ${btn(p, 'dc833:tomontage', '✂️ Fiche montage', true, 'min-height:52px')}
  </div>
  ${scrubHtml(p)}
  <div style="display:flex;gap:9px;flex:none;flex-wrap:nowrap">
   ${btn(p, 'dc833:seek:-10', '⏪ −10 s', false, 'flex:1')}
   ${btn(p, 'dc833:frame:-1', '−1 image', false, 'flex:1')}
   <button data-act="dc833:toggle" data-dc833play style="flex:1.2;min-height:54px;border-radius:14px;font-size:19px;font-weight:900;background:${p.acc};color:${p.onAcc}">▶ Lecture</button>
   ${btn(p, 'dc833:frame:1', '+1 image', false, 'flex:1')}
   ${btn(p, 'dc833:seek:10', '+10 s ⏩', false, 'flex:1')}
   ${rates(p)}
  </div>`;
 }

 function montagePage(p) {
  const f = V.cur || {}, ok = V.start != null && V.end != null && V.end > V.start;
  const chipT = (label, val) => `<span style="flex:1;text-align:center;background:${p.card2};border-radius:12px;padding:5px 6px;font-size:15.5px;font-weight:800">${label} : ${val == null ? '—' : fmt(val)}</span>`;
  return `${head(p, '✂️ Fiche montage — ' + camName(f.cam) + (f.label ? ' · ' + e(f.label) : ''), 'dc833:view:sd|Vidéos')}${msgBox(p)}
  <div style="display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);gap:12px;flex:none">
   ${videoBox(p, 150)}
   <div style="display:flex;flex-direction:column;gap:8px;min-width:0">
    <div style="background:${p.card};border-radius:14px;padding:8px 14px;text-align:center">
     <div data-dc833big style="font-size:27px;font-weight:900;line-height:1.05;font-variant-numeric:tabular-nums">0:00,0</div>
     <div data-dc833sec style="font-size:16px;color:${p.mut};font-weight:700">seconde 0</div>
    </div>
    <div style="background:#111;border:3px solid #F5C542;border-radius:14px;padding:7px 10px;text-align:center">
     <div style="font-size:13px;color:#F5C542;font-weight:900;letter-spacing:1px">PLAQUE LUE</div>
     <div style="font-size:22px;font-weight:900;color:#fff;letter-spacing:2px;line-height:1.15">${e(V.plate || '— — —')}</div>
    </div>
    <div style="display:flex;gap:8px">
     <input id="dc833plate" value="${e(V.plate)}" placeholder="Plaque (corriger)" style="flex:1;min-width:0;height:38px;padding:0 12px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:16px">
     ${btn(p, 'dc833:plate', 'OK', false, 'min-height:38px')}
     ${btn(p, 'dc833:draw', V.draw ? '✋ Glisse…' : '⬚ Entourer', V.draw, 'min-height:38px;font-size:15px')}
    </div>
   </div>
  </div>
  <div style="display:flex;align-items:center;gap:10px;flex:none">
   <span style="font-size:14.5px;color:${p.mut};flex:1.4">Glisse ton doigt sur la barre pour trouver le moment (l’accident…).</span>
   ${chipT('Début', V.start)}${chipT('Fin', V.end)}
   <span style="flex:1;text-align:center;background:${ok ? '#123d2a' : p.card2};color:${ok ? '#5DCAA5' : p.mut};border-radius:12px;padding:5px 6px;font-size:15.5px;font-weight:800">Morceau : ${ok ? fmt(V.end - V.start) : '—'}</span>
  </div>
  ${scrubHtml(p)}
  <div style="display:flex;gap:9px;flex:none;flex-wrap:nowrap">
   ${btn(p, 'dc833:frame:-1', '−1 image', false, 'flex:1')}
   <button data-act="dc833:toggle" data-dc833play style="flex:1;min-height:46px;border-radius:14px;font-size:18px;font-weight:900;background:${p.card2};color:${p.txt}">▶ Lecture</button>
   ${btn(p, 'dc833:frame:1', '+1 image', false, 'flex:1')}
   ${btn(p, 'dc833:start', '⏺ Début ici', V.start != null, 'flex:1.1;min-height:46px')}
   ${btn(p, 'dc833:end', '⏹ Fin ici', V.end != null, 'flex:1.1;min-height:46px')}
   <button data-act="dc833:export" data-dc833exp style="flex:1.5;min-height:46px;border-radius:14px;font-size:19px;font-weight:900;background:${ok ? '#2fbf71' : p.card2};color:${ok ? '#06281a' : p.mut}">💾 Garder ce moment</button>
   ${V.clip ? btn(p, 'dc833:shareclip', 'Partager', true, 'flex:1;min-height:46px') : ''}
  </div>
  ${V.clip ? `<div style="font-size:14px;color:#5DCAA5;flex:none">✓ Morceau prêt : ${e(V.clip.name)} — touche Partager pour l’envoyer.</div>` : ''}`;
 }

 function page(p) {
  const body = V.view === 'wifi' ? wifiPage(p) : V.view === 'sd' ? sdPage(p)
   : V.view === 'play' && V.cur ? playPage(p) : V.view === 'montage' && V.cur ? montagePage(p) : livePage(p);
  setTimeout(mount, 30);
  return `<div style="display:flex;flex-direction:column;gap:9px;min-height:0">${body}</div>`;
 }
 AP.addApp('dashcam', '🎥', 'Dashcam', 'dashcam833',
  () => V.status === 'ok' ? '✓ Connectée — avant / arrière, carte SD' : 'Avant / arrière, Wi-Fi, vidéos de la carte', page);

 // ---------- actions ----------
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a !== 'string' || !a.startsWith('dc833:')) return act0.apply(this, arguments);
  const parts = a.split(':'), op = parts[1], x = parts.slice(2).join(':');
  const val = id => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
  if (op === 'view') { const v = x.split('|')[0];
   if ((v === 'play' || v === 'montage') && safe(() => moving(), false)) { safe(() => toast('⏸ À l’arrêt pour regarder et monter les vidéos.')); return; }
   V.view = v; if (v === 'live') V.msg = V.status === 'ko' ? V.msg : '';
   if (v !== 'play' && v !== 'montage' && vid && V.view !== 'live') safe(() => vid.pause());
   redraw(); setTimeout(mount, 30); return; }
  if (op === 'swap') { V.main = V.main === 'front' ? 'rear' : 'front'; redraw(); setTimeout(mount, 30); return; }
  if (op === 'cam') { V.main = x; redraw(); setTimeout(mount, 30); return; }
  if (op === 'save') { saveCfg({ ssid: val('dc833ssid'), pass: val('dc833pass'), host: val('dc833host') || '192.168.1.254',
    list: val('dc833list'), front: val('dc833front'), rear: val('dc833rear') });
   V.msg = '✓ Enregistré. Connecte maintenant l’autoradio au Wi-Fi « ' + (val('dc833ssid') || 'de la dashcam') + ' », puis touche Tester.';
   redraw(); return; }
  if (op === 'probe') { if (document.getElementById('dc833host')) act('dc833:save'); probe(); return; }
  if (op === 'reload') { V.files = null; loadFiles(); return; }
  if (op === 'play' || op === 'montage') { const f = (V.files || [])[+x]; if (!f) return;
   if (safe(() => moving(), false)) { safe(() => toast('⏸ À l’arrêt pour regarder et monter les vidéos.')); return; }
   openFile(f, op === 'play' ? 'play' : 'montage'); return; }
  if (op === 'tomontage') { if (V.cur) { V.view = 'montage'; redraw(); setTimeout(mount, 30); } return; }
  if (op === 'dl') { const f = (V.files || [])[+x]; if (f) download(f.url, f.name); return; }
  if (op === 'share') { const f = (V.files || [])[+x]; if (f) shareFile(f); return; }
  const v = ensureVid();
  if (op === 'toggle') { if (v.paused) safe(() => v.play()); else v.pause(); setTimeout(paintTime, 60); return; }
  if (op === 'seek') { v.currentTime = Math.max(0, Math.min(isFinite(v.duration) ? v.duration : 1e9, v.currentTime + (+x || 0))); paintTime(); return; }
  if (op === 'frame') { v.pause(); v.currentTime = Math.max(0, v.currentTime + (+x || 0) / 30); setTimeout(paintTime, 60); return; }
  if (op === 'rate') { v.playbackRate = +x || 1; redraw(); setTimeout(mount, 30); return; }
  if (op === 'start') { V.start = v.currentTime; if (V.end != null && V.end <= V.start) V.end = null; redraw(); setTimeout(mount, 30); return; }
  if (op === 'end') { V.end = v.currentTime; if (V.start != null && V.end <= V.start) { safe(() => toast('La fin doit être après le début.')); V.end = null; } redraw(); setTimeout(mount, 30); return; }
  if (op === 'plate') { V.plate = val('dc833plate').toUpperCase(); redraw(); setTimeout(mount, 30); return; }
  if (op === 'draw') { V.draw = !V.draw; redraw(); setTimeout(mount, 30); return; }
  if (op === 'export') { if (!V.exporting) exportClip(); return; }
  if (op === 'shareclip') { shareClip(); return; }
  return act0.apply(this, arguments);
 };
 // Retour : d’abord les écrans internes de la Dashcam, puis Loisirs.
 const bk0 = window.onBackKey;
 window.onBackKey = function () {
  if (inPage() && V.view !== 'live') { V.view = (V.view === 'play' || V.view === 'montage') ? 'sd' : 'live';
   if (vid) safe(() => vid.pause()); redraw(); setTimeout(mount, 30); return; }
  return bk0 && bk0.apply(this, arguments);
 };
 window.Dashcam833 = { V, page, probe, loadFiles, openFile, exportClip, cfg,
  setSource: provider => { V.provider = provider; if (provider) V.status = 'ok'; } };
})();
