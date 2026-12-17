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
  exporting: 0, clip: null, provider: null, scrubbing: false, wasPlaying: false,
  wifiDismissed: false, wifiForce: false, wifiNets: null, wifiScanMsg: '', _open: false,
  sync: { state: '', done: 0, total: 0, msg: '', last: 0, purged: 0 }, lib: null, blobs: {}, _syncTried: false, _providerOff: null,
  info: null, infoBusy: false, infoMsg: '' };
 const cfg = () => Object.assign({ ssid: '', pass: '', host: '192.168.1.254', front: '', rear: '', list: '', retentionDays: 30, autoSync: true, plateAuto: true, videoInfos: true, autoDisconnect: false },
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
  if (!V.provider && V._providerOff) { V.provider = V._providerOff; V._providerOff = null; }
  if (V.provider) { V.status = 'ok'; V.msg = '✓ Reconnectée au Wi-Fi de la dashcam.'; V.wifiForce = false; V.wifiDismissed = true; V._syncTried = false; redraw(); maybeSync(); setTimeout(() => collectInfo(false), 80); return; }
  V.status = 'checking'; V.msg = ''; redraw();
  const u = 'http://' + cfg().host.trim().replace(/^https?:\/\//, '').replace(/\/$/, '') + '/';
  try {
   const ctl = window.AbortController ? new AbortController() : null;
   const to = ctl ? setTimeout(() => ctl.abort(), 4500) : 0;
   await fetch(u, { mode: 'no-cors', cache: 'no-store', signal: ctl ? ctl.signal : undefined });
   clearTimeout(to); V.status = 'ok'; V.wifiForce = false; V.wifiDismissed = true; setTimeout(maybeSync, 60); setTimeout(() => collectInfo(false), 120);
   V.msg = 'La dashcam répond à ' + cfg().host + '. Si l’image ou la liste restent vides, les liens vidéo / liste du modèle sont à régler ci-dessous.';
  } catch (err) {
   V.status = 'ko'; V.wifiDismissed = false;
   V.msg = 'Pas de réponse à ' + cfg().host + '. Vérifie que l’autoradio est bien connecté au Wi-Fi de la dashcam, puis réessaie. Sans le modèle exact, la connexion réelle n’est pas garantie.';
  }
  redraw();
 }
 // ---------- déconnexion dashcam (8.35) ----------
 // But : libérer l'autoradio du Wi-Fi de la dashcam pour que Bluetooth,
 // 4G et Internet reviennent à la normale, sans interférences. On tente
 // le pont natif (GpsDock.disconnectDashcam835) ; sans lui, Android
 // demande de choisir le réseau habituel dans ses réglages Wi-Fi —
 // aucune application ne peut changer de Wi-Fi en cachette, on le dit.
 function disconnectDashcam(auto) {
  const wasDemo = !!V.provider;
  if (V.provider) { V._providerOff = V.provider; V.provider = null; }
  const natif = safe(() => window.GpsDock && GpsDock.disconnectDashcam835 ? !!GpsDock.disconnectDashcam835() : null, null);
  V.status = 'off'; V.wifiForce = false; V.wifiDismissed = true; V._syncTried = false;
  safe(() => { if (vid) vid.pause(); if (pip) { pip.pause(); pip.removeAttribute('src'); pip.load(); pip.dataset.u = ''; } });
  V.msg = (auto ? '✓ Synchro terminée, dashcam déconnectée automatiquement. ' : '⏏ Dashcam déconnectée. ')
   + 'L’autoradio est libéré du Wi-Fi de la dashcam : Bluetooth, 4G et Internet reviennent à la normale, sans interférences.'
   + (natif ? ' Retour au réseau habituel demandé à Android.'
     : wasDemo ? ' (Android peut demander de confirmer le retour à ton réseau habituel.)'
     : ' Si Android ne revient pas tout seul à ton réseau habituel, choisis-le dans les réglages Wi-Fi qui s’ouvrent.');
  safe(() => toast('⏏ Dashcam déconnectée — Bluetooth et 4G libérés'));
  redraw();
  if (!natif && !wasDemo) setTimeout(openWifiSettings, 350);
 }
 function reconnectDashcam() {
  if (V._providerOff) { probe(); return; }
  V.status = ''; V.wifiDismissed = false; V.wifiForce = true; V.view = 'live'; V.msg = '';
  redraw(); setTimeout(scanWifi, 60);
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
          size: x.size || 0, plate: x.plate || '', cam: x.cam || guessCam(x.name || ''), gps: x.gps || null, driver: x.driver || '' });
    else {
     const out = [], re = /href\s*=\s*["']([^"']+\.(?:mp4|mov|ts|avi|mkv|gps|nmea|txt)(?:\?[^"']*)?)["']/gi; let m;
     while ((m = re.exec(txt))) { const u = new URL(m[1], listUrl()).href;
      out.push({ name: decodeURIComponent(u.split('/').pop().split('?')[0]), url: u }); }
     V.files = out;
    }
    V.files = (V.files || []).filter(f => f.url).map(f => Object.assign({ cam: guessCam(f.name) }, f));
   }
   await attachGpsFiles();
   V.files = (V.files || []).filter(f => !/\.(gps|nmea|txt)(\?|$)/i.test(f.name));
   recognizePlates(V.files);
   V.files.sort((a, b) => String(parseDate(b.name).key).localeCompare(String(parseDate(a.name).key)));
   if (!V.files.length) V.msg = 'Aucune vidéo trouvée à cette adresse. Le lien de la liste dépend du modèle : règle-le dans ⚙ Paramètres (ex. /DCIM/).';
  } catch (err) {
   V.files = [];
   V.msg = 'Liste de la carte impossible à lire (' + (err && err.message || err) + '). Autoradio bien sur le Wi-Fi de la dashcam ? Lien de liste du modèle à régler dans ⚙ Paramètres.';
  }
  V.busy = false; redraw();
 }

 // ---------- GPS, plaques, synchro auto, rétention (8.35) ----------
 // La dashcam n'est pas connectée en permanence (interférences antenne) :
 // à CHAQUE connexion réussie, les vidéos de la carte sont synchronisées
 // automatiquement dans l'autoradio, puis supprimées toutes seules après
 // 30 jours (réglage 30 / 60 jours). Plaques reconnues automatiquement
 // quand la dashcam / le pont natif les fournit. Position, vitesse,
 // accélérations, heure et conducteur : uniquement si les données GPS
 // existent vraiment dans les fichiers — sinon « non disponible », rien
 // n'est inventé.
 const baseName = n => String(n || '').replace(/\.[a-z0-9]+$/i, '').replace(/_(avant|arriere|arrière|front|rear)$/i, '');
 function parseNmea(txt) {
  const pts = [];
  String(txt || '').split(/\r?\n/).forEach(line => {
   const f = line.trim().split(',');
   if (!/^\$G[NP]RMC$/.test(f[0]) || f[2] !== 'A') return;
   const lat = parseFloat(f[3]), lon = parseFloat(f[5]);
   if (!isFinite(lat) || !isFinite(lon)) return;
   const la = Math.floor(lat / 100) + (lat % 100) / 60, lo = Math.floor(lon / 100) + (lon % 100) / 60;
   pts.push({ lat: f[4] === 'S' ? -la : la, lon: f[6] === 'W' ? -lo : lo,
    speedKmh: Math.round((parseFloat(f[7]) || 0) * 1.852),
    time: f[1] ? f[1].slice(0, 2) + ':' + f[1].slice(2, 4) + ':' + f[1].slice(4, 6) + ' UTC' : '',
    t: f[1] ? (+f[1].slice(0, 2)) * 3600 + (+f[1].slice(2, 4)) * 60 + (+f[1].slice(4, 6)) : 0 });
  });
  if (!pts.length) return null;
  let accel = null;
  for (let i = 1; i < pts.length; i++) { const dt = pts[i].t - pts[i - 1].t;
   if (dt > 0 && dt < 30) { const a = (pts[i].speedKmh - pts[i - 1].speedKmh) / 3.6 / dt;
    if (accel === null || Math.abs(a) > Math.abs(accel)) accel = Math.round(a * 10) / 10; } }
  const p0 = pts[0];
  return { lat: Math.round(p0.lat * 1e6) / 1e6, lon: Math.round(p0.lon * 1e6) / 1e6,
   speedKmh: Math.max(...pts.map(x => x.speedKmh)), accel, time: p0.time, points: pts.length };
 }
 async function attachGpsFiles() {
  const gpsFiles = (V.files || []).filter(f => /\.(gps|nmea|txt)(\?|$)/i.test(f.name));
  for (const g of gpsFiles) {
   try { const txt = await (await fetch(g.url, { cache: 'no-store' })).text();
    const gps = parseNmea(txt); if (!gps) continue;
    (V.files || []).forEach(f => { if (f !== g && baseName(f.name) === baseName(g.name) && !f.gps) f.gps = gps; });
   } catch (err) { /* fichier GPS illisible : on n'invente rien */ }
  }
 }
 function recognizePlates(files) {
  if (!cfg().plateAuto) return;
  (files || []).forEach(f => {
   if (f.plate) { f.plateAuto = true; return; }
   const via = safe(() => window.GpsDock && GpsDock.plate835 ? GpsDock.plate835(f.url) : null, null);
   if (via) { f.plate = String(via).toUpperCase(); f.plateAuto = true; }
  });
 }
 const libLoad = () => { if (!V.lib) V.lib = safe(() => store.get('dashcamLib835', []), []) || []; return V.lib; };
 const libSave = () => safe(() => store.set('dashcamLib835', libLoad().map(x => Object.assign({}, x, { url: /^blob:/.test(x.url || '') ? '' : x.url }))));
 const fileDayMs = f => { const d = parseDate(f.name).key;
  return d && d.length >= 8 ? new Date(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8)).getTime() : (f.syncedAt || Date.now()); };
 function purgeLib() {
  const days = cfg().retentionDays === 60 ? 60 : 30, limit = Date.now() - days * 864e5;
  const before = libLoad().length;
  V.lib = libLoad().filter(x => fileDayMs(x) >= limit);
  V.sync.purged = before - V.lib.length;
  if (V.sync.purged) libSave();
  return V.sync.purged;
 }
 async function syncNow(manual) {
  if (V.sync.state === 'running') return;
  if (V.status === 'off' && !V.provider) { V.sync.state = 'ko'; V.sync.msg = 'Dashcam déconnectée : touche « Se reconnecter » pour synchroniser.'; redraw(); return; }
  V.sync.state = 'running'; V.sync.done = 0; V.sync.total = 0; V.sync.msg = ''; redraw();
  try {
   if (!V.files) await loadFiles();
   const files = (V.files || []).filter(f => f.url);
   recognizePlates(files);
   const lib = libLoad(), known = new Set(lib.map(x => x.name + '|' + (x.size || 0)));
   const todo = files.filter(f => !known.has(f.name + '|' + (f.size || 0)));
   V.sync.total = todo.length; redraw();
   let failed = 0;
   for (const f of todo) {
    let stored = false;
    const via = safe(() => window.GpsDock && GpsDock.dashcamSync835
     ? GpsDock.dashcamSync835(JSON.stringify({ name: f.name, url: f.url, size: f.size || 0 })) : null, null);
    if (via) stored = true;
    else {
     try { const r = await fetch(f.url, { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status);
      const b = await r.blob(); V.blobs[f.name] = URL.createObjectURL(b); stored = true;
     } catch (err) { failed++; }
    }
    if (stored) lib.push({ name: f.name, url: V.blobs[f.name] || f.url, size: f.size || 0, cam: f.cam || guessCam(f.name),
     plate: f.plate || '', plateAuto: !!f.plateAuto, plateBox: f.plateBox || null, label: f.label || '',
     gps: f.gps || null, driver: f.driver || '', syncedAt: Date.now() });
    V.sync.done++; redraw();
   }
   libSave(); purgeLib();
   V.sync.last = Date.now(); V.sync.state = 'done';
   V.sync.msg = todo.length
    ? '✓ Synchronisé : ' + (todo.length - failed) + ' nouvelle(s) vidéo(s) copiée(s) dans l’autoradio'
      + (failed ? ', ' + failed + ' impossible(s) à copier (connexion coupée ?)' : '') + '.'
    : '✓ Déjà à jour : toutes les vidéos de la carte sont dans l’autoradio.';
   if (V.sync.purged) V.sync.msg += ' ' + V.sync.purged + ' ancienne(s) supprimée(s) automatiquement (plus de ' + (cfg().retentionDays === 60 ? 60 : 30) + ' jours).';
   if (cfg().autoDisconnect && V.status === 'ok') setTimeout(() => { if (V.status === 'ok') disconnectDashcam(true); }, 900);
  } catch (err) {
   V.sync.state = 'ko';
   V.sync.msg = 'Synchro impossible pour le moment (' + (err && err.message || err) + ') : elle repartira toute seule à la prochaine connexion.';
  }
  redraw();
 }
 function maybeSync() {
  if (!cfg().autoSync || V._syncTried || V.status === 'off') return;
  V._syncTried = true; purgeLib(); syncNow(false);
 }
 const syncLine = () => {
  const n = libLoad().length, days = cfg().retentionDays === 60 ? 60 : 30;
  if (V.sync.state === 'running') return '🔄 Synchronisation en cours… ' + V.sync.done + ' / ' + V.sync.total + ' vidéo(s)';
  return '🔄 Synchro automatique à chaque connexion : ' + n + ' vidéo(s) dans l’autoradio · suppression auto après ' + days + ' jours'
   + (V.sync.msg ? ' — ' + V.sync.msg : '');
 };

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

 
 // ---------- pop-up Wi-Fi dashcam (8.35) ----------
 // À l'ouverture de la Dashcam, si elle n'est pas connectée, un pop-up
 // propose de se connecter directement en Wi-Fi : recherche des réseaux
 // proches (pont natif GpsDock.wifiDashcam835 si l'autoradio l'autorise),
 // bouton « Se connecter au Wi-Fi de la dashcam » qui ouvre les réglages
 // Wi-Fi Android, étapes simples, puis Tester. Honnête : Android ne laisse
 // pas une application se connecter toute seule à un Wi-Fi sans la
 // confirmation de l'utilisateur, et sans le modèle exact de la dashcam
 // les liens vidéo/liste restent à confirmer.
 const likelyDash = ssid => /dash|cam|dvr|70mai|viofo|nextbase|thinkware|blackvue|ddpai|garmin|carcam|car[-_ ]?dvr|roadcam/i.test(String(ssid || ''));
 function scanWifi() {
  const brut = safe(() => window.GpsDock && GpsDock.wifiDashcam835 ? GpsDock.wifiDashcam835() : null, null);
  if (!brut) {
   V.wifiNets = null;
   V.wifiScanMsg = 'Recherche des Wi-Fi proches impossible ici (navigateur, ou autoradio qui ne l’autorise pas) : touche « Se connecter au Wi-Fi de la dashcam », choisis le réseau de ta dashcam dans la liste Android.';
   redraw(); return;
  }
  const j = typeof brut === 'object' ? brut : safe(() => JSON.parse(brut), null);
  if (!j) { V.wifiNets = null; V.wifiScanMsg = 'Recherche Wi-Fi illisible sur ce poste : ouvre les réglages Wi-Fi Android et choisis le réseau de ta dashcam.'; redraw(); return; }
  const nets = (Array.isArray(j.networks) ? j.networks : [])
   .filter(n => n && n.ssid)
   .map(n => ({ ssid: String(n.ssid), level: +n.level || 0, secured: !!n.secured,
     likely: n.likely !== undefined ? !!n.likely : likelyDash(n.ssid),
     current: !!n.current || (j.currentSsid && String(j.currentSsid) === String(n.ssid)) }))
   .sort((a, b) => (b.likely - a.likely) || (b.level - a.level));
  V.wifiNets = nets;
  V.wifiScanMsg = j.error ? String(j.error)
   : nets.length ? (nets.some(n => n.likely)
      ? 'Réseau(x) qui ressemble(nt) à une dashcam en premier. Touche le tien, puis connecte-toi dans Android.'
      : 'Aucun nom de dashcam reconnu : voici les Wi-Fi proches, choisis celui de ta dashcam.')
   : 'Aucun Wi-Fi proche trouvé pour le moment. Allume la dashcam (Wi-Fi activé), puis touche « Rechercher à nouveau ».';
  redraw();
 }
 function openWifiSettings() {
  const ok = safe(() => window.GpsDock && GpsDock.openWifiSettings835 ? !!GpsDock.openWifiSettings835() : null, null);
  if (ok) return true;
  const via = safe(() => {
   if (typeof A !== 'undefined' && A && A.openAction) return A.openAction('android.settings.WIFI_SETTINGS') !== false;
   if (typeof sysOpen === 'function') { sysOpen('wifi'); return true; }
   if (window.Android && Android.openSettings) { Android.openSettings('wifi'); return true; }
   return null;
  }, null);
  if (via) return true;
  safe(() => { if (typeof toast === 'function') toast('Ouvre les réglages Wi-Fi Android de l’autoradio et connecte-toi au Wi-Fi de ta dashcam. Ici, dans le navigateur, il n’y en a pas.'); });
  return false;
 }
 const wifiPopVisible = () => V.view === 'live' && (V.wifiForce || (V.status !== 'ok' && !V.wifiDismissed));
 function wifiPop(p) {
  if (!wifiPopVisible()) return '';
  const c = cfg();
  const nets = V.wifiNets;
  const netRow = n => `<button data-act="dc833:wifinet:${encodeURIComponent(n.ssid)}" style="display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:8px 14px;border-radius:14px;text-align:left;background:${n.likely ? '#123d2a' : p.card2};color:${p.txt};border:2px solid ${n.likely ? '#2fbf71' : 'transparent'}">
    <span style="font-size:24px;flex:none">${n.likely ? '🎥' : '📶'}</span>
    <span style="flex:1;min-width:0"><b style="font-size:18px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(n.ssid)}</b>
    <span style="font-size:14px;color:${p.mut}">${n.current ? 'Réseau actuel de l’autoradio · ' : ''}${n.likely ? 'Ressemble à une dashcam · ' : ''}${n.secured ? 'Mot de passe demandé' : 'Sans mot de passe'}${n.level ? ' · signal ' + n.level + ' dBm' : ''}</span></span>
    <span style="flex:none;font-weight:900;font-size:16px">Choisir ›</span></button>`;
  return `<div data-dc835pop role="dialog" aria-label="Se connecter au Wi-Fi de la dashcam" style="position:absolute;inset:0;z-index:80;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:14px">
   <div style="width:min(760px,100%);max-height:100%;overflow-y:auto;background:${p.card};color:${p.txt};border:2px solid ${p.acc};border-radius:20px;padding:18px 20px;display:flex;flex-direction:column;gap:12px">
    <div style="display:flex;align-items:center;gap:12px">
     <span style="font-size:40px;flex:none">📶</span>
     <div style="flex:1;min-width:0"><b style="font-size:25px;display:block;line-height:1.15">Connecte-toi au Wi-Fi de ta dashcam</b>
     <span style="font-size:16px;color:${p.mut}">La dashcam n’est pas encore connectée${c.ssid ? ' (réseau enregistré : « ' + e(c.ssid) + ' »)' : ''}. Sans son Wi-Fi, pas d’image ni de vidéos de la carte.</span></div>
     <button data-act="dc833:wificlose" aria-label="Fermer" style="flex:none;width:52px;height:52px;border-radius:14px;background:${p.card2};color:${p.txt};font-size:24px;font-weight:900">✕</button>
    </div>
    <div style="font-size:16.5px;line-height:1.45;background:${p.card2};border-radius:14px;padding:10px 14px">
     <b>1.</b> Allume la dashcam et active son Wi-Fi.<br>
     <b>2.</b> Touche le gros bouton ci-dessous, choisis le Wi-Fi de ta dashcam dans Android${c.pass ? ' (mot de passe déjà enregistré ici)' : ' et rentre son mot de passe'} : l’autoradio perdra Internet pendant ce temps, c’est normal, mieux à l’arrêt.<br>
     <b>3.</b> Reviens ici et touche <b>Tester la connexion</b>.
    </div>
    ${V.wifiScanMsg ? `<div style="font-size:15.5px;line-height:1.4;color:${p.mut}">${e(V.wifiScanMsg)}</div>` : ''}
    ${nets && nets.length ? `<div style="display:flex;flex-direction:column;gap:8px;max-height:220px;overflow-y:auto">${nets.slice(0, 8).map(netRow).join('')}</div>` : ''}
    <button data-act="dc833:wifiopen" style="min-height:64px;border-radius:16px;background:${p.acc};color:${p.onAcc};font-size:21px;font-weight:900;padding:10px 16px">📶 Se connecter au Wi-Fi de la dashcam</button>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
     ${btn(p, 'dc833:wifiscan', '🔎 Rechercher les Wi-Fi proches', false, 'flex:1;min-height:52px;font-size:16.5px')}
     ${btn(p, 'dc833:probe', '✓ Tester la connexion', false, 'flex:1;min-height:52px;font-size:16.5px')}
     ${btn(p, 'dc833:wificlose', 'Plus tard', false, 'min-height:52px;font-size:16.5px')}
    </div>
    <div style="font-size:14px;line-height:1.4;color:${p.mut}">Honnêtement : Android demande toujours ta confirmation pour changer de Wi-Fi, l’application ne peut pas s’y connecter toute seule en cachette. Et sans le modèle exact de ta dashcam, les liens vidéo et de la carte restent à confirmer dans « ⚙ Paramètres ».</div>
   </div>
  </div>`;
 }

 // ---------- écrans ----------
 const btn = (p, act, label, main, style) =>
  `<button data-act="${act}" style="min-height:54px;padding:6px 16px;border-radius:14px;font-size:18px;font-weight:800;${main ? `background:${p.acc};color:${p.onAcc}` : `background:${p.card2};color:${p.txt}`};${style || ''}">${label}</button>`;
 const statusChip = p => {
  const map = { ok: ['#123d2a', '#5DCAA5', '✓ Connectée en Wi-Fi'], ko: ['#3d1712', '#F08070', '✕ Non connectée'],
   checking: [p.card2, p.txt, '⏳ Connexion…'], off: ['#12304d', '#7dd3fc', '⏏ Déconnectée — réseau normal'] };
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
  /* 8.35 (demande Roudousa, photo autoradio, puis « remonte encore les
     informations en haut pour pas laisser de vide ») : titre, état de
     connexion, « Vidéos de la carte », « Télécharger » en petit, Wi-Fi
     et Réglages sont dans LA ligne du haut (nav830.js), collée sous
     l'en-tête. Ici, plus aucune rangée au-dessus de la caméra : elle
     commence juste sous cette ligne et prend TOUTE la hauteur jusqu'en
     bas. Le message d'état passe en surimpression en haut de l'image,
     il ne pousse plus la caméra vers le bas. */
  return `<div style="display:grid;grid-template-columns:minmax(0,1fr) 312px;gap:8px;flex:1;min-height:0">
   <div data-dc833wrap style="position:relative;height:100%;min-height:0;border-radius:16px;overflow:hidden;background:#000;border:3px solid ${V.main === 'front' ? '#2fbf71' : '#3b82f6'}">
    <div data-dc833slot style="position:absolute;inset:0"></div>
    ${V.status === 'off' ? `<div style="position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;text-align:center;padding:20px;color:#fff">
      <div style="font-size:44px">⏏</div><b style="font-size:23px">Dashcam déconnectée</b>
      <span style="font-size:16px;color:#c9c9d1;max-width:560px;line-height:1.4">Bluetooth, 4G et Internet sont libérés : plus d’interférences. Les vidéos déjà synchronisées restent dans l’autoradio.</span>
      <button data-act="dc833:reconnect" style="min-height:60px;padding:8px 26px;border-radius:16px;background:${p.acc};color:${p.onAcc};font-size:20px;font-weight:900">📶 Se reconnecter à la dashcam</button></div>`
    : empty ? `<div style="position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;text-align:center;padding:20px;color:#fff">
      <div style="font-size:44px">🎥</div><b style="font-size:20px">${/^rtsp:/i.test(url) ? 'Lien RTSP gardé' : 'Pas encore d’image'}</b>
      <span style="font-size:15.5px;color:#c9c9d1;max-width:520px">${/^rtsp:/i.test(url)
        ? 'Le navigateur ne lit pas le RTSP : ce lien servira au pont natif. En attendant, un lien vidéo HTTP du modèle peut s’afficher ici.'
        : 'Connecte l’autoradio au Wi-Fi de ta dashcam (pop-up à l’ouverture), puis touche Tester. La vraie connexion dépend du modèle.'}</span></div>` : ''}
    ${V.msg && V.status !== 'off' ? `<div style="position:absolute;left:10px;right:10px;top:10px;background:rgba(10,12,16,.88);color:#fff;border-radius:12px;padding:8px 14px;font-size:15px;line-height:1.35;font-weight:600">${e(V.msg)}</div>` : ''}
    <span style="position:absolute;left:12px;bottom:10px;background:#000a;color:#fff;padding:5px 12px;border-radius:999px;font-size:17px;font-weight:800">Caméra ${camName(V.main).toLowerCase()}</span>
    ${srcLabel() ? `<span style="position:absolute;left:12px;${V.msg ? 'bottom:52px' : 'top:10px'};background:#b91c1c;color:#fff;padding:5px 12px;border-radius:999px;font-size:15px;font-weight:900">${e(srcLabel())}</span>` : ''}
   </div>
   <div style="display:flex;flex-direction:column;gap:10px;min-width:0;min-height:0">
    <button data-act="dc833:swap" aria-label="Inverser avant et arrière" style="position:relative;flex:1;min-height:0;border-radius:16px;overflow:hidden;background:#000;border:3px solid ${other === 'front' ? '#2fbf71' : '#3b82f6'};padding:0">
     <span data-dc833pip style="position:absolute;inset:0;display:block"></span>
     <span style="position:absolute;left:10px;bottom:8px;background:#000a;color:#fff;padding:4px 10px;border-radius:999px;font-size:15px;font-weight:800;white-space:nowrap">${camName(other)} — toucher pour inverser</span>
    </button>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:none">
     ${btn(p, 'dc833:cam:front', 'Avant', V.main === 'front', 'min-height:46px')}${btn(p, 'dc833:cam:rear', 'Arrière', V.main === 'rear', 'min-height:46px')}
    </div>
    ${V.status === 'off'
      ? `<button data-act="dc833:reconnect" style="min-height:54px;border-radius:14px;background:#2fbf71;color:#06281a;font-size:18px;font-weight:900;flex:none">📶 Se reconnecter</button>`
      : `<button data-act="dc833:disconnect" style="min-height:54px;border-radius:14px;background:#b91c1c;color:#fff;font-size:18px;font-weight:900;flex:none">⏏ Déconnexion</button>`}
    ${btn(p, 'dc833:probe', '📶 Tester la connexion', false, 'min-height:46px;font-size:16.5px;flex:none')}
   </div>
  </div>${wifiPop(p)}`;
 }

 // ---------- Informations dashcam (8.35) ----------
 // Fiche dans ⚙ Paramètres : tout ce que la dashcam donne à la connexion
 // (pont natif GpsDock.dashcamInfo835 / Android.dashcamInfo835 si présent,
 // réponses HTTP de la dashcam, métadonnées des vidéos, carte mémoire).
 // Chaque champ absent s'écrit honnêtement « non disponible » : rien
 // n'est inventé. Le mot de passe Wi-Fi n'est JAMAIS inclus, ni dans la
 // fiche ni dans l'envoi GitHub / Partager / Copier.
 const ND = 'non disponible';
 const fmtBytes = n => { n = +n || 0; if (!n) return ''; const u = ['o', 'Ko', 'Mo', 'Go', 'To']; let i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; } return (Math.round(n * 10) / 10).toString().replace('.', ',') + ' ' + u[i]; };
 const pick = (o, keys) => { if (!o || typeof o !== 'object') return '';
  for (const k of keys) { const v = o[k]; if (v != null && String(v).trim() && String(v) !== 'undefined') return String(v).trim(); } return ''; };
 function infoRows() {
  const d = V.info || {}, c = cfg();
  const R = [
   ['Marque', d.brand], ['Modèle', d.model],
   ['Caméra avant', d.front], ['Caméra arrière', d.rear],
   ['Résolution / pixels', d.resolution], ['Images par seconde (fps)', d.fps],
   ['Codec / format vidéo', d.codec], ['GPS', d.gps],
   ['Carte mémoire (capacité / espace)', d.storage], ['Firmware / version', d.firmware],
   ['Adresse de la dashcam', d.address || c.host], ['Nom du Wi-Fi (SSID)', d.ssid || c.ssid],
   ['État de connexion', d.status], ['Réponse de la dashcam (serveur HTTP)', d.server],
   ['Vidéos vues sur la carte', d.files], ['Liens réglés (avant / arrière / liste)', d.links],
   ['Source des informations', d.source], ['Récupéré le', d.at]
  ];
  return R.map(([k, v]) => [k, v && String(v).trim() ? String(v).trim() : ND]);
 }
 function infoReport() {
  const lines = infoRows().map(([k, v]) => '- ' + k + ' : ' + v);
  return 'Informations dashcam — Accueil 2008 GT\n\n' + lines.join('\n')
   + '\n\nBut : identifier la dashcam pour brancher la vraie connexion (liens vidéo avant/arrière, liste de la carte, GPS, plaques).'
   + '\nMot de passe Wi-Fi volontairement absent. Les champs « non disponible » sont ceux que la dashcam n\'a pas donnés.';
 }
 async function collectInfo(manual) {
  if (V.infoBusy) return;
  V.infoBusy = true; if (manual) V.infoMsg = 'Récupération des informations de la dashcam…'; redraw();
  const c = cfg(), d = { at: new Date().toLocaleString('fr-FR'), source: [] };
  const merge = (o, src) => { if (!o || typeof o !== 'object') return;
   d.brand = d.brand || pick(o, ['brand', 'marque', 'manufacturer', 'vendor']);
   d.model = d.model || pick(o, ['model', 'modele', 'modèle', 'device', 'name', 'product']);
   d.front = d.front || pick(o, ['front', 'frontCamera', 'cameraFront', 'avant']);
   d.rear = d.rear || pick(o, ['rear', 'rearCamera', 'cameraRear', 'arriere', 'arrière']);
   d.resolution = d.resolution || pick(o, ['resolution', 'résolution', 'pixels', 'videoSize', 'size']);
   d.fps = d.fps || pick(o, ['fps', 'frameRate', 'framerate', 'imagesParSeconde']);
   d.codec = d.codec || pick(o, ['codec', 'format', 'videoCodec', 'encoding']);
   d.gps = d.gps || pick(o, ['gps', 'hasGps', 'gpsPresent']);
   d.storage = d.storage || pick(o, ['storage', 'sdCard', 'carteMemoire', 'carteMémoire', 'capacity', 'freeSpace']);
   d.firmware = d.firmware || pick(o, ['firmware', 'version', 'fw', 'software']);
   d.address = d.address || pick(o, ['address', 'adresse', 'host', 'ip']);
   d.ssid = d.ssid || pick(o, ['ssid', 'wifiName', 'network']);
   if (src) d.source.push(src);
  };
  // 1) Pont natif autoradio, s'il existe (le plus complet sur le poste).
  merge(safe(() => { const b = window.GpsDock && GpsDock.dashcamInfo835 ? GpsDock.dashcamInfo835()
    : window.Android && Android.dashcamInfo835 ? Android.dashcamInfo835() : null;
   return b && typeof b === 'object' ? b : b ? JSON.parse(b) : null; }, null), 'pont natif autoradio');
  // 2) Fournisseur en cours (démo ici : étiquetée, aucune marque inventée).
  if (V.provider) { merge(safe(() => V.provider.info ? V.provider.info() : null, null), 'fournisseur vidéo');
   d.source.push(srcLabel() || 'vidéos fournies à l’application'); }
  // 3) Réponses HTTP de la dashcam elle-même (page d'accueil + liste carte).
  if (!V.provider && V.status !== 'off') {
   const urls = [...new Set(['http://' + c.host.trim().replace(/^https?:\/\//, '').replace(/\/$/, '') + '/', listUrl()])];
   for (const u of urls) {
    try {
     const ctl = window.AbortController ? new AbortController() : null;
     const to = ctl ? setTimeout(() => ctl.abort(), 3500) : 0;
     const r = await fetch(u, { cache: 'no-store', signal: ctl ? ctl.signal : undefined });
     clearTimeout(to);
     d.server = d.server || ('HTTP ' + r.status + (r.headers.get('server') ? ' · ' + r.headers.get('server') : '')
      + (r.headers.get('content-type') ? ' · ' + r.headers.get('content-type').split(';')[0] : ''));
     const txt = (await r.text()).slice(0, 60000);
     const j = safe(() => JSON.parse(txt), null);
     if (j) merge(Array.isArray(j) ? {} : j, 'réponse JSON de la dashcam');
     const title = (txt.match(/<title[^>]*>([^<]{2,80})<\/title>/i) || [])[1];
     if (title && !d.model) d.model = title.trim() + ' (titre de sa page web)';
     d.source.push('réponse HTTP de ' + u.replace(/^https?:\/\//, ''));
    } catch (err) { d.source.push('pas de réponse lisible de ' + u.replace(/^https?:\/\//, '') + ' (' + (err && err.message || err) + ')'); }
   }
  }
  // 4) Métadonnées vidéo réellement lues (résolution avant / arrière).
  const dims = v => v && v.videoWidth ? v.videoWidth + ' × ' + v.videoHeight + ' pixels' : '';
  const mainDims = dims(vid), pipDims = dims(pip);
  if (mainDims) { if (V.main === 'rear') d.rear = d.rear || mainDims; else d.front = d.front || mainDims; }
  if (pipDims) { if (V.main === 'rear') d.front = d.front || pipDims; else d.rear = d.rear || pipDims; }
  d.resolution = d.resolution || mainDims || pipDims;
  // 5) Carte mémoire vue par l'application (vidéos listées, formats, GPS).
  const F = V.files || [];
  if (F.length) {
   const nf = F.filter(f => f.cam === 'front').length, nr = F.filter(f => f.cam === 'rear').length;
   const tot = F.reduce((s, f) => s + (+f.size || 0), 0);
   const exts = [...new Set(F.map(f => (String(f.name).match(/\.([a-z0-9]+)$/i) || [])[1]).filter(Boolean))].join(', ');
   d.files = F.length + ' vidéo(s)' + (nf || nr ? ' (' + nf + ' avant, ' + nr + ' arrière)' : '') + (tot ? ' · ' + fmtBytes(tot) + ' au total' : '');
   d.codec = d.codec || (exts ? 'fichiers .' + exts.replace(/, /g, ', .') + ' (codec exact non lu)' : '');
   d.gps = d.gps || (F.some(f => f.gps) ? 'oui, données GPS dans les fichiers' : '');
   d.storage = d.storage || (tot ? 'capacité totale ' + ND + ' · vidéos vues : ' + fmtBytes(tot) : '');
  }
  d.status = { ok: '✓ Connectée', ko: '✕ Non connectée', checking: '⏳ Connexion…', off: '⏏ Déconnectée' }[V.status] || '○ À tester';
  d.links = 'avant ' + (c.front ? 'réglé' : ND) + ' · arrière ' + (c.rear ? 'réglé' : ND) + ' · liste ' + (c.list || '/ (par défaut)');
  d.source = [...new Set(d.source)].join(' ; ') || ND;
  V.info = d; V.infoBusy = false;
  V.infoMsg = '✓ Informations récupérées. Les champs « non disponible » sont ceux que ta dashcam ne donne pas (souvent marque, modèle et firmware sans le pont natif) — envoie-les sur GitHub, ça aidera Muse à brancher la vraie connexion.';
  redraw();
 }
 function infoCard(p) {
  if (!V.info && !V.infoBusy) setTimeout(() => collectInfo(false), 60);
  const rows = infoRows().map(([k, v]) => `<div style="display:flex;gap:10px;align-items:baseline;padding:5px 0;border-bottom:1px solid #ffffff14">
   <span style="flex:0 0 42%;font-size:14.5px;color:#9aa3b2;font-weight:700">${e(k)}</span>
   <span style="flex:1;min-width:0;font-size:15.5px;color:${v === ND ? '#8f96a5' : '#fff'};font-weight:${v === ND ? '400' : '700'};overflow-wrap:anywhere">${e(v)}</span></div>`).join('');
  return `<div style="flex:none;background:#101216;border:1px solid #ffffff1f;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
   <b style="font-size:18px;color:#fff">🧾 Informations dashcam</b>
   <span style="font-size:14.5px;color:#b9bec9;line-height:1.4">Tout ce que ta dashcam donne à la connexion : marque, modèle, caméras avant/arrière, résolution, fps, codec, GPS, carte mémoire, firmware, adresse. Ce qu’elle ne donne pas s’écrit <b style="color:#fff">« non disponible »</b>, rien n’est inventé. Le <b style="color:#fff">mot de passe Wi-Fi n’est jamais inclus</b>.</span>
   ${V.infoMsg ? `<span style="font-size:14.5px;color:#7be495;line-height:1.4">${e(V.infoMsg)}</span>` : ''}
   <button data-act="dc833:infogh" style="min-height:60px;border-radius:14px;background:#166534;color:#fff;font-size:19px;font-weight:900;padding:10px 14px">🐙 Envoyer direct sur GitHub</button>
   <span style="font-size:13.5px;color:#8f96a5;line-height:1.35">Un toucher : ton dépôt GitHub <b>Roudousa-67/accueil2008</b> s’ouvre avec ces informations <b>déjà remplies</b>, tu confirmes l’envoi connecté à ton compte (aucun mot de passe ni jeton caché dans l’application). Muse s’en servira pour brancher la vraie connexion de ta dashcam.</span>
   <div>${rows}</div>
   <div style="display:flex;gap:9px;flex-wrap:wrap">
    ${btn(p, 'dc833:info', V.infoBusy ? '⏳ Récupération…' : '🔄 Récupérer les informations', false, 'min-height:52px;font-size:16.5px;flex:1')}
    ${btn(p, 'dc833:infoshare', '📤 Partager', false, 'min-height:52px;font-size:16.5px')}
    ${btn(p, 'dc833:infocopy', '📋 Copier', false, 'min-height:52px;font-size:16.5px')}
   </div></div>`;
 }
 async function infoSend(kind) {
  if (!V.info) await collectInfo(false);
  const txt = infoReport();
  if (kind === 'gh') {
   const title = 'Informations dashcam (diagnostic 8.35)';
   let body = txt; if (body.length > 5500) body = body.slice(0, 5500) + '\n\n(Tronqué pour GitHub : le complet est dans Copier / Partager.)';
   const url = 'https://github.com/Roudousa-67/accueil2008/issues/new?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
   let opened = false;
   try { opened = !!window.open(url, '_blank'); } catch (err) { opened = false; }
   if (!opened && typeof A !== 'undefined' && A && A.openUrl) opened = A.openUrl(url) !== false;
   V.infoMsg = opened ? '🐙 GitHub s’ouvre avec les informations remplies : touche le bouton vert pour valider l’envoi.'
    : 'GitHub n’a pas pu s’ouvrir ici : utilise Copier ou Partager, on le mettra sur GitHub pour toi.';
   redraw(); return;
  }
  if (kind === 'share') {
   try { if (navigator.share) { await navigator.share({ title: 'Informations dashcam', text: txt }); return; } }
   catch (err) { if (err && err.name === 'AbortError') return; }
  }
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch (err) { ok = false; }
  V.infoMsg = ok ? '📋 Informations copiées : colle-les où tu veux (GitHub, message…).'
   : 'Copie impossible ici : touche « Envoyer direct sur GitHub » ou Partager.';
  safe(() => toast(V.infoMsg)); redraw();
 }

 function wifiPage(p) {
  const c = cfg(), inp = `height:37px;padding:0 14px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:17px;min-width:0;width:100%`;
  const fld = (id, label, val, ph, type) => `<label style="display:flex;flex-direction:column;gap:5px;font-size:14.5px;color:${p.mut};font-weight:700">${label}
   <input id="${id}" type="${type || 'text'}" value="${e(val)}" placeholder="${e(ph)}" style="${inp}"></label>`;
  return `${head(p, '⚙ Paramètres Dashcam', 'dc833:view:live|Dashcam')}${warn(p)}${msgBox(p)}${infoCard(p)}
  <div style="flex:none;background:#101216;border:1px solid #ffffff1f;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:8px">
   <b style="font-size:17px;color:#fff">⏏ Déconnexion — éviter les interférences</b>
   <span style="font-size:14.5px;color:#b9bec9;line-height:1.4">Quand l’autoradio est connecté au Wi-Fi de la dashcam, ça peut interférer avec le <b style="color:#fff">Bluetooth et la 4G</b>. Touche <b style="color:#fff">Déconnexion</b> : l’autoradio quitte le Wi-Fi de la dashcam et revient à ton réseau normal. Tu te reconnectes seulement quand tu veux synchroniser les vidéos.</span>
   <div style="display:flex;gap:9px;flex-wrap:wrap">
    ${V.status === 'off'
      ? `<button data-act="dc833:reconnect" style="flex:1;min-height:56px;border-radius:14px;background:#2fbf71;color:#06281a;font-size:19px;font-weight:900">📶 Se reconnecter à la dashcam</button>`
      : `<button data-act="dc833:disconnect" style="flex:1;min-height:56px;border-radius:14px;background:#b91c1c;color:#fff;font-size:19px;font-weight:900">⏏ Déconnexion de la dashcam</button>`}
    ${btn(p, 'dc833:wifiopen', '📶 Réglages Wi-Fi Android', false, 'min-height:56px;font-size:16.5px')}
   </div>
   <div style="display:flex;gap:9px;flex-wrap:wrap;align-items:center">
    ${btn(p, 'dc833:autodisco', c.autoDisconnect ? '✓ Déconnexion auto après synchro : activée' : 'Déconnexion auto après synchro : coupée', !!c.autoDisconnect, 'min-height:46px;font-size:16px')}
    <span style="font-size:13.5px;color:#8f96a5;line-height:1.35;flex:1;min-width:220px">Si activée : dès que la synchronisation est finie, la dashcam se déconnecte toute seule (si Android l’autorise, sinon il demandera de confirmer).</span>
   </div>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px 14px;flex:none">
   ${fld('dc833ssid', 'Nom du Wi-Fi de la dashcam (rentré une fois)', c.ssid, 'Ex. Dashcam-XXXX')}
   ${fld('dc833pass', 'Mot de passe du Wi-Fi (rentré une fois)', c.pass, 'Mot de passe', 'password')}
   ${fld('dc833host', 'Adresse de la dashcam sur son Wi-Fi', c.host, '192.168.1.254')}
   ${fld('dc833list', 'Lien de la liste de la carte SD (selon modèle)', c.list, '/DCIM/')}
   ${fld('dc833front', 'Lien vidéo avant — HTTP ou RTSP (selon modèle)', c.front, 'http://… ou rtsp://…')}
   ${fld('dc833rear', 'Lien vidéo arrière — HTTP ou RTSP (selon modèle)', c.rear, 'http://… ou rtsp://…')}
  </div>
  <div style="font-size:14px;color:${p.mut};line-height:1.35;flex:none">1. Enregistre (une seule fois). 2. Connecte l’autoradio au Wi-Fi de la dashcam (réglages Wi-Fi Android). 3. Touche Tester. Sans le modèle exact, les liens restent à confirmer : aucune connexion réelle promise.</div>
  <div style="flex:none;background:#101216;border:1px solid #ffffff1f;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:8px">
   <b style="font-size:17px;color:#fff">🔄 Synchronisation automatique</b>
   <span style="font-size:14.5px;color:#b9bec9;line-height:1.4">La dashcam n’a pas besoin d’être connectée tout le temps : <b style="color:#fff">à chaque connexion, les vidéos de la carte mémoire sont copiées toutes seules dans l’autoradio</b>, plaques affichées automatiquement quand la dashcam ou le pont natif les reconnaît (reconnaissance d’image selon le modèle), puis <b style="color:#fff">supprimées toutes seules après ${c.retentionDays === 60 ? 60 : 30} jours</b>. ${e(syncLine())}</span>
   <div style="display:flex;gap:9px;flex-wrap:wrap;align-items:center">
    ${btn(p, 'dc833:autosync', c.autoSync ? '✓ Synchro auto : activée' : 'Synchro auto : coupée', !!c.autoSync, 'min-height:46px;font-size:16px')}
    ${btn(p, 'dc833:retention:30', 'Supprimer après 30 jours', c.retentionDays !== 60, 'min-height:46px;font-size:16px')}
    ${btn(p, 'dc833:retention:60', 'Supprimer après 60 jours', c.retentionDays === 60, 'min-height:46px;font-size:16px')}
    ${btn(p, 'dc833:sync', '🔄 Synchroniser maintenant', false, 'min-height:46px;font-size:16px')}
   </div>
   <span style="font-size:13.5px;color:#8f96a5;line-height:1.35">Ici dans le navigateur, la synchro garde les vidéos le temps de la session ; sur l’autoradio, elles sont copiées dans la mémoire du poste. Position, vitesse, accélérations et conducteur ne s’affichent que si les fichiers GPS de ta dashcam les contiennent — sinon la fiche écrit « non disponible ».</span>
  </div>
  <div style="flex:none;background:#101216;border:1px solid #ffffff1f;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:8px">
   <b style="font-size:17px;color:#fff">🚘 Plaques et informations vidéo</b>
   <div style="display:flex;gap:9px;flex-wrap:wrap">
    ${btn(p, 'dc833:plateauto', c.plateAuto ? '✓ Plaques automatiques : activées' : 'Plaques automatiques : coupées', !!c.plateAuto, 'min-height:46px;font-size:16px')}
    ${btn(p, 'dc833:videoinfos', c.videoInfos ? '✓ Infos vidéo (position, vitesse…) : affichées' : 'Infos vidéo : masquées', !!c.videoInfos, 'min-height:46px;font-size:16px')}
   </div>
   <span style="font-size:13.5px;color:#8f96a5;line-height:1.35">Plaques : affichées automatiquement quand la dashcam ou le pont natif les reconnaît (vraie reconnaissance d’image selon ton modèle). Infos vidéo : en touchant une vidéo, sa fiche montre position exacte, vitesse, accélérations, heure et qui a roulé — seulement si les données GPS existent.</span>
  </div>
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
  const inLib = f => libLoad().some(x => x.name === f.name);
  const row = ([f, i, d]) => `<div style="display:flex;align-items:center;gap:10px;background:#101216;border:1px solid #ffffff1f;border-radius:14px;padding:8px 12px">
   <span style="font-size:30px;flex:none">${f.cam === 'rear' ? '🔵' : '🟢'}</span>
   <button data-act="dc833:detail:${i}" aria-label="Fiche de la vidéo ${e(f.name)}" style="flex:1;min-width:0;text-align:left;background:none;color:#fff;padding:2px 0">
   <b style="font-size:17.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(f.name)}</b>
   <span style="font-size:14.5px;color:#b9bec9">${camName(f.cam)}${d.time ? ' · ' + d.time : ''}${size(f.size)}${inLib(f) ? ' · ✓ dans l’autoradio' : ''}${f.gps ? ' · 📍 GPS' : ''}${f.label ? ' · ' + e(f.label) : ''} — toucher pour la fiche</span></button>
   ${f.plate && cfg().plateAuto ? `<span style="flex:none;background:#111;border:2px solid #F5C542;color:#fff;border-radius:9px;padding:4px 10px;font-size:16px;font-weight:900;letter-spacing:1px" title="Plaque reconnue automatiquement">🚘 ${e(f.plate)}</span>` : ''}
   ${btn(p, 'dc833:play:' + i, '▶ Regarder', true, 'min-height:46px;font-size:16.5px')}
   ${btn(p, 'dc833:montage:' + i, '✂️ Montage', false, 'min-height:46px;font-size:16.5px')}
   ${btn(p, 'dc833:dl:' + i, '⬇', false, 'min-height:46px;min-width:56px')}
   ${btn(p, 'dc833:share:' + i, 'Partager', false, 'min-height:46px;font-size:16.5px')}</div>`;
  return `${head(p, '🗂️ Vidéos de la carte SD', 'dc833:view:live|Dashcam')}
  <div style="flex:none;background:#0b2e1f;color:#a7f3c9;border:1px solid #2fbf7155;border-radius:12px;padding:8px 14px;font-size:15.5px;font-weight:700;line-height:1.35">${e(syncLine())}</div>
  ${warn(p)}${msgBox(p)}
  <div style="display:flex;gap:10px;flex:none;align-items:center">
   <span style="flex:1;font-size:16px;color:${p.mut}">${V.busy ? 'Lecture de la carte…' : (V.files || []).length + ' vidéo(s) — 🟢 avant · 🔵 arrière, par date'}</span>
   ${btn(p, 'dc833:reload', '↻ Relire la carte', false, 'min-height:48px;font-size:16px')}
   ${btn(p, 'dc833:view:wifi', '⚙ Paramètres', false, 'min-height:48px;font-size:16px')}
  </div>
  ${Object.keys(groups).map(day => `<div style="flex:none"><div style="font-size:18px;font-weight:900;margin:2px 0 7px">📅 ${e(day)}</div>
   <div style="display:flex;flex-direction:column;gap:8px">${groups[day].map(row).join('')}</div></div>`).join('')}`;
 }

 function detailPage(p) {
  const f = V.cur || {}, d = parseDate(f.name), g = f.gps || null;
  const na = 'Non disponible — pas de données GPS dans ce fichier';
  const cell = (ic, label, val, sub) => `<div style="background:#101216;border:1px solid #ffffff1f;border-radius:14px;padding:10px 14px;min-width:0">
   <div style="font-size:13.5px;color:#F5C542;font-weight:900;letter-spacing:.6px">${ic} ${label}</div>
   <div style="font-size:${val && val.length > 26 ? 16 : 21}px;font-weight:900;color:#fff;line-height:1.25;margin-top:2px;word-break:break-word">${e(val || na)}</div>
   ${sub ? `<div style="font-size:14px;color:#b9bec9;line-height:1.3">${e(sub)}</div>` : ''}</div>`;
  const pos = g && g.lat != null ? g.lat + ', ' + g.lon : '';
  const geo = g && g.address ? g.address : pos ? 'Coordonnées GPS du fichier (adresse non fournie par la dashcam)' : '';
  const infos = cfg().videoInfos ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;align-content:start;overflow-y:auto;min-height:0;padding-right:2px">
    ${cell('📍', 'POSITION EXACTE', pos, g && g.points ? g.points + ' point(s) GPS dans le fichier' : '')}
    ${cell('🗺️', 'GÉOLOCALISATION', geo)}
    ${cell('🚗', 'VITESSE', g && g.speedKmh != null ? g.speedKmh + ' km/h' : '', g && g.speedKmh != null ? 'vitesse max du fichier GPS' : '')}
    ${cell('📈', 'ACCÉLÉRATIONS', g && g.accel != null ? (g.accel > 0 ? '+' : '') + String(g.accel).replace('.', ',') + ' m/s²' : '', g && g.accel != null ? 'plus forte variation du fichier GPS' : '')}
    ${cell('🕐', 'HEURE', (d.day !== 'Sans date' ? d.day + (d.time ? ' · ' + d.time : '') : '') || (g && g.time) || '', g && g.time ? 'heure GPS : ' + g.time : 'heure du nom de fichier')}
    ${cell('👤', 'QUI A ROULÉ', f.driver || (g && g.driver) || '', f.driver || (g && g.driver) ? 'profil conducteur du fichier' : 'Non disponible — le fichier ne dit pas qui conduisait')}
    <div style="grid-column:1/-1;background:#111;border:2px solid #F5C542;border-radius:14px;padding:10px 14px;text-align:center">
     <div style="font-size:13px;color:#F5C542;font-weight:900;letter-spacing:1px">🚘 PLAQUE RECONNUE AUTOMATIQUEMENT</div>
     <div style="font-size:26px;font-weight:900;color:#fff;letter-spacing:2px;line-height:1.2">${e(cfg().plateAuto ? (f.plate || '— non reconnue —') : '— coupées —')}</div>
     ${f.plate && cfg().plateAuto ? '' : '<div style="font-size:14px;color:#b9bec9">' + (cfg().plateAuto ? 'Touche Montage pour l’entourer au doigt et la lire en grand.' : 'Plaques automatiques coupées dans ⚙ Paramètres.') + '</div>'}
    </div>
      </div>` : `<div style="background:#101216;border:1px solid #ffffff1f;border-radius:14px;padding:12px 14px;color:#b9bec9;font-size:15.5px;line-height:1.4;align-self:start">Infos vidéo masquées dans <b style="color:#fff">⚙ Paramètres Dashcam</b>. Réactive « Infos vidéo » pour voir position, vitesse, accélérations, heure et qui a roulé.</div>`;
  return `${head(p, '🎬 Fiche vidéo — ' + camName(f.cam), 'dc833:view:sd|Vidéos')}
  <div style="display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:10px;flex:1;min-height:0">
   <div style="display:flex;flex-direction:column;gap:8px;min-height:0">
    ${videoBox(p, 150)}
    <div style="flex:none;font-size:15px;color:#b9bec9;line-height:1.3;word-break:break-all"><b style="color:#fff">${e(f.name || '')}</b>${f.label ? ' · ' + e(f.label) : ''}${libLoad().some(x => x.name === f.name) ? ' · ✓ synchronisée dans l’autoradio' : ''}</div>
    <div style="display:flex;gap:9px;flex:none">
     ${btn(p, 'dc833:playcur', '▶ Regarder', true, 'flex:1;min-height:50px')}
     ${btn(p, 'dc833:montagecur', '✂️ Montage', false, 'flex:1;min-height:50px')}
     ${btn(p, 'dc833:dlcur', '⬇ Télécharger', false, 'flex:1;min-height:50px;font-size:16px')}
     ${btn(p, 'dc833:sharecur', 'Partager', false, 'flex:1;min-height:50px;font-size:16px')}
    </div>
   </div>
   ${infos}
  </div>`;
 }

 const scrubHtml = p => `<div style="position:relative;flex:none;padding:6px 2px 2px">
  <div style="position:relative;height:16px;border-radius:8px;background:${p.card2}">
   <div data-dc833sel style="display:none;position:absolute;top:0;height:16px;border-radius:8px;background:#2fbf71"></div>
  </div>
  <input data-dc833scrub type="range" min="0" max="1000" value="0" aria-label="Glisser au doigt pour chercher le moment"
   style="position:absolute;left:0;right:0;top:-8px;width:100%;height:44px;opacity:0;touch-action:none">
 </div>`;
 const videoBox = (p, h) => `<div data-dc833wrap style="position:relative;flex:1;min-height:${h}px;width:100%;border-radius:16px;overflow:hidden;background:#000">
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
  <div style="display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);gap:12px;flex:1;min-height:0">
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
  // Ouverture de la Dashcam : si elle n'est pas connectée, le pop-up
  // Wi-Fi s'affiche (une fois par ouverture, « Plus tard » le referme).
  if (!V._open) {
   V._open = true; V.wifiDismissed = false; V._syncTried = false;
   if (V.status !== 'ok' && V.status !== 'off' && !V.provider) setTimeout(() => { if (inPage() && V.status !== 'ok' && V.status !== 'off') scanWifi(); }, 250);
   if (V.provider || V.status === 'ok') setTimeout(maybeSync, 350);
  }
  const body = V.view === 'wifi' ? wifiPage(p) : V.view === 'sd' ? sdPage(p)
   : V.view === 'detail' && V.cur ? detailPage(p)
   : V.view === 'play' && V.cur ? playPage(p) : V.view === 'montage' && V.cur ? montagePage(p) : livePage(p);
  setTimeout(mount, 30);
  const scrollable = V.view === 'sd' || V.view === 'wifi';
  return `<div data-dc835 style="position:relative;display:flex;flex-direction:column;gap:6px;min-height:0;height:100%;${scrollable ? 'overflow-y:auto' : 'overflow:hidden'}">${body}</div>`;
 }
 // Sortie de la page Dashcam : la prochaine ouverture réaffichera le pop-up.
 setInterval(() => { if (V._open && !inPage()) { V._open = false; V.wifiForce = false; } }, 600);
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
  if (op === 'wifipop') { V.wifiForce = true; V.wifiDismissed = false; redraw(); setTimeout(scanWifi, 60); return; }
  if (op === 'wificlose') { V.wifiForce = false; V.wifiDismissed = true; redraw(); return; }
  if (op === 'wifiscan') { V.wifiScanMsg = 'Recherche des Wi-Fi proches…'; redraw(); setTimeout(scanWifi, 60); return; }
  if (op === 'wifiopen') { openWifiSettings(); return; }
  if (op === 'wifinet') { const ssid = safe(() => decodeURIComponent(x), x);
   const c = cfg(); c.ssid = ssid; saveCfg(c);
   V.msg = 'Réseau « ' + ssid + ' » enregistré. Connecte-toi à ce Wi-Fi dans Android, reviens ici, puis touche Tester.';
   openWifiSettings(); redraw(); return; }
  if (op === 'swap') { V.main = V.main === 'front' ? 'rear' : 'front'; redraw(); setTimeout(mount, 30); return; }
  if (op === 'cam') { V.main = x; redraw(); setTimeout(mount, 30); return; }
  if (op === 'save') { saveCfg(Object.assign(cfg(), { ssid: val('dc833ssid'), pass: val('dc833pass'), host: val('dc833host') || '192.168.1.254',
    list: val('dc833list'), front: val('dc833front'), rear: val('dc833rear') }));
   V.msg = '✓ Enregistré. Connecte maintenant l’autoradio au Wi-Fi « ' + (val('dc833ssid') || 'de la dashcam') + ' », puis touche Tester.';
   redraw(); return; }
  if (op === 'probe') { if (document.getElementById('dc833host')) act('dc833:save'); probe(); return; }
  if (op === 'reload') { V.files = null; loadFiles(); return; }
  if (op === 'sync') { V._syncTried = true; syncNow(true); return; }
  if (op === 'retention') { const c = cfg(); c.retentionDays = +x === 60 ? 60 : 30; saveCfg(c); purgeLib();
   V.sync.msg = 'Suppression automatique après ' + c.retentionDays + ' jours'
    + (V.sync.purged ? ' — ' + V.sync.purged + ' ancienne(s) vidéo(s) supprimée(s) tout de suite.' : '.');
   redraw(); return; }
  if (op === 'autosync') { const c = cfg(); c.autoSync = !c.autoSync; saveCfg(c); redraw(); return; }
  if (op === 'disconnect') { disconnectDashcam(false); return; }
  if (op === 'reconnect') { reconnectDashcam(); return; }
  if (op === 'autodisco') { const c = cfg(); c.autoDisconnect = !c.autoDisconnect; saveCfg(c); redraw(); return; }
  if (op === 'info') { collectInfo(true); return; }
  if (op === 'infogh') { infoSend('gh'); return; }
  if (op === 'infoshare') { infoSend('share'); return; }
  if (op === 'infocopy') { infoSend('copy'); return; }
  if (op === 'plateauto') { const c = cfg(); c.plateAuto = !c.plateAuto; saveCfg(c); if (c.plateAuto) recognizePlates(V.files); redraw(); return; }
  if (op === 'videoinfos') { const c = cfg(); c.videoInfos = !c.videoInfos; saveCfg(c); redraw(); return; }
  if (op === 'detail') { const f = (V.files || [])[+x]; if (!f) return;
   V.cur = f; V.view = 'detail'; V.plate = f.plate || ''; V.plateBox = f.plateBox || null;
   setSrc(f.url, { play: false }); redraw(); setTimeout(mount, 30); return; }
  if (op === 'playcur' || op === 'montagecur') { if (!V.cur) return;
   if (safe(() => moving(), false)) { safe(() => toast('⏸ À l’arrêt pour regarder et monter les vidéos.')); return; }
   openFile(V.cur, op === 'playcur' ? 'play' : 'montage'); return; }
  if (op === 'dlcur') { if (V.cur) download(V.cur.url, V.cur.name); return; }
  if (op === 'sharecur') { if (V.cur) shareFile(V.cur); return; }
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
  if (inPage() && V.view !== 'live') { V.view = (V.view === 'play' || V.view === 'montage' || V.view === 'detail') ? 'sd' : 'live';
   if (vid) safe(() => vid.pause()); redraw(); setTimeout(mount, 30); return; }
  return bk0 && bk0.apply(this, arguments);
 };
 window.Dashcam833 = { V, page, probe, loadFiles, openFile, exportClip, cfg, scanWifi, openWifiSettings, wifiPopVisible,
  syncNow, maybeSync, purgeLib, libLoad, parseNmea, detailPage, syncLine, disconnectDashcam, reconnectDashcam,
  collectInfo, infoRows, infoReport, infoSend,
  setSource: provider => { V.provider = provider; if (provider) V.status = 'ok'; } };
})();
