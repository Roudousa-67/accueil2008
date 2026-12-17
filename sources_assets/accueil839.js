/* 8.39 : demandes Roudousa (avant validation, image à l'appui).
   1. Icônes du haut cliquables vers les paramètres concernés :
      - Wi-Fi -> directement la page Wi-Fi (réglages Wi-Fi Android
        sur l'autoradio ; ici en aperçu, la page Wi-Fi s'affiche
        avec le gros bouton qui l'ouvre) ;
      - Partage Wi-Fi (icône à côté du Wi-Fi, comme les autres,
        sans étiquette) -> directement la page Partage / point
        d'accès, avec aussi le Wi-Fi des passagers en QR ;
      - Bluetooth -> directement la page Bluetooth ;
      - 4G -> un petit test de débit en bas de l'écran, vraiment
        petit : entrée (⬇ réception) et sortie (⬆ envoi) en
        Mbit/s, mesurées pour de vrai (même serveur que le test
        de débit d'Outils, résultat partagé avec lui), ping en
        plus, bouton Retester et ✕ pour fermer.
   2. Tout optimisé pour cliquer juste, au bon moment, au bon
      endroit. Suite (demande Roudousa) : les icônes sont remises
      comme avant — petites, dans la pastille d'origine, sans
      grandes cases, sans étiquettes en dessous, sans traits de
      séparation — mais faciles à cliquer : chaque icône a une
      zone tactile invisible élargie tout autour (bien au-dessus
      et en dessous, et plus large que l'icône), collée à celle
      des voisines sans zone morte entre elles : le doigt peut
      se poser un peu à côté, c'est la bonne icône qui s'ouvre,
      précisément.
      Retour visuel immédiat dès que le doigt se pose (l'icône
      visée s'éclaire), petite vibration quand l'appareil le
      permet, anti-double-toucher (un double appui n'ouvre pas
      deux fois), et l'appui long ouvre la même page que l'appui
      court (jamais un autre menu par surprise). Onglets,
      engrenage, cloche, avatar et heure du haut restent à
      48 px de haut minimum. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const onAutoradio = () => safe(() => typeof A !== 'undefined' && !!A, false);

 const st = document.createElement('style');
 st.id = 'accueil839css';
 st.textContent = [
  /* 2. Zones tactiles : réaction immédiate, pas de zoom/double-tap. */
  '#screen button,#screen [data-act]{touch-action:manipulation}',
  /* La pastille réseau : comme avant, petites icônes sans cases
     ni étiquettes. La zone tactile de chaque icône, elle, est
     élargie en invisible tout autour (::after, bien au-dessus
     et en dessous) : le doigt peut se poser un peu à côté de
     l'icône, sans zone morte entre les icônes. */
  '#screen [data-k2="sys"]{position:relative!important;height:44px!important;padding:0 6px!important;gap:0!important;border-radius:12px!important;overflow:visible!important;flex:none!important}',
  '#screen [data-k2="sys"]>button::after{content:"";position:absolute;inset:-14px 0}',
  '#screen [data-k2="sys"]>button:first-child::after{left:-8px}',
  '#screen [data-k2="sys"]>button:last-child::after{right:-8px}',
  '#screen [data-k2="sys"]>button{height:44px!important;min-height:44px!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;border:0!important;border-radius:10px!important;position:relative!important;background:transparent!important}',
  '#screen [data-k2="sys"] [data-act="sys:mobile"]{align-items:flex-end!important;padding:0 5px 8px!important}',
  '#screen [data-k2="sys"] [data-act="sys:bt"]{width:36px!important;min-width:36px!important}',
  '#screen [data-k2="sys"] [data-act="sys:wifi"]{width:38px!important;min-width:38px!important}',
  '#screen [data-k2="sys"] [data-act="sys:hotspot"]{width:38px!important;min-width:38px!important}',
  '#screen [data-k2="sys"] [data-act="sys:mobile"] svg{width:26px!important;height:24px!important}',
  '#screen [data-k2="sys"] [data-act="sys:bt"] svg{width:23px!important;height:23px!important}',
  '#screen [data-k2="sys"] [data-act="sys:wifi"] svg,#screen [data-k2="sys"] [data-act="sys:hotspot"] svg{width:25px!important;height:25px!important;flex:none!important}',
  /* Retour immédiat dès que le doigt se pose : seule l'icône
     visée s'éclaire, en petit arrondi, pas de grande case. */
  '#screen [data-k2="sys"]>button:active,#screen [data-k2="sys"]>button.pr830{background:rgba(255,255,255,.20)!important;filter:brightness(1.3)}',
  '#screen [data-k2="sys"]>button:focus-visible{outline:3px solid #fff;outline-offset:-3px}',
  /* Écrans étroits : icônes un peu plus serrées, zone invisible
     toujours aussi large autour. */
  '#stage.r830-narrow #screen [data-k2="sys"] [data-act="sys:bt"]{width:32px!important;min-width:32px!important}',
  '#stage.r830-narrow #screen [data-k2="sys"] [data-act="sys:wifi"],#stage.r830-narrow #screen [data-k2="sys"] [data-act="sys:hotspot"]{width:34px!important;min-width:34px!important}',
  /* Le reste du haut : 48 px minimum partout, on ne clique pas à côté. */
  '#stage .hdr830-tab{min-height:48px!important}',
  '#stage.r830-compact .hdr830-tab{min-height:44px!important}',
  '#screen .hdr830-gear{width:48px!important;height:48px!important;min-width:48px!important}',
  '#stage.r830-compact #screen .hdr830-gear{width:46px!important;height:46px!important;min-width:46px!important}',
  '#screen [data-bell816]{width:48px!important;height:48px!important;min-width:48px!important}',
  '#screen .hdr830 [data-k="avatar"]{width:48px!important;height:48px!important;min-width:48px!important}',
  '#screen .hdr830-clockbtn{min-height:48px!important;padding:2px 6px!important;border-radius:12px!important}',
  '#screen .hdr830-clockbtn:active,#screen .hdr830-gear:active,#stage .hdr830-tab:active{filter:brightness(1.3)}',
  /* Loupe de recherche : vraie zone de 48 px, facile à toucher. */
  '#screen [data-top811]{width:48px!important;min-width:48px!important;min-height:48px!important;flex:none!important;border-radius:12px!important}',
  '#screen [data-top811]:active{background:rgba(255,255,255,.22)!important}',
  '#stage.r830-compact #screen [data-top811]{width:44px!important;min-width:44px!important;min-height:44px!important}',
  /* 1. Page des paramètres concernés (aperçu ici) : grande, lisible,
     gros boutons, ✕ énorme, raccourcis Wi-Fi / Partage / Bluetooth
     en bas si on s'est trompé de case : un toucher et c'est corrigé. */
  '#sys839sheet{position:absolute;inset:0;z-index:2400;display:none;background:rgba(0,0,0,.62);font-family:Inter,system-ui,sans-serif;color:#f2f2f4}',
  '#sys839sheet.on{display:flex;align-items:center;justify-content:flex-end;padding:18px}',
  '#sys839sheet .card839{width:min(600px,94%);max-height:100%;overflow-y:auto;background:#14151a;border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:22px;box-shadow:0 18px 60px rgba(0,0,0,.6)}',
  '#sys839sheet .top839{display:flex;align-items:center;gap:14px}',
  '#sys839sheet .ic839{flex:none;width:64px;height:64px;border-radius:18px;background:#1e2027;display:flex;align-items:center;justify-content:center;font-size:34px}',
  '#sys839sheet h2{margin:0;font-size:30px;line-height:1.15;flex:1;min-width:0}',
  '#sys839sheet .x839{flex:none;width:56px;height:56px;border-radius:16px;background:#1e2027;color:#fff;font-size:24px;font-weight:800}',
  '#sys839sheet .desc839{font-size:17px;line-height:1.5;color:#c9c9d4;margin:16px 0 4px}',
  '#sys839sheet .big839{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:68px;margin-top:14px;padding:14px 20px;border-radius:16px;background:#1f6fd1;color:#fff;font-size:19px;font-weight:800;text-align:left}',
  '#sys839sheet .big839.alt839{background:#1e2027;color:#f2f2f4}',
  '#sys839sheet .big839:active{filter:brightness(1.25)}',
  '#sys839sheet .note839{font-size:14.5px;line-height:1.5;color:#9a9ba3;margin-top:14px}',
  '#sys839sheet .switch839{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:20px}',
  '#sys839sheet .switch839 button{min-height:60px;border-radius:14px;background:#1e2027;color:#f2f2f4;font-size:16.5px;font-weight:700;padding:8px 4px}',
  '#sys839sheet .switch839 button.on839{background:#e0312b;color:#fff}',
  '#sys839sheet .switch839 button:active{filter:brightness(1.3)}',
  /* 1. Petit test de débit 4G en bas : vraiment petit, une seule
     ligne, entrée et sortie bien visibles, par-dessus le bas sans
     cacher l'écran. */
  '#debit839{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:2350;display:none;align-items:center;gap:16px;max-width:96%;padding:8px 10px 8px 18px;background:rgba(16,17,22,.94);border:1px solid rgba(255,255,255,.18);border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.55);font-family:Inter,system-ui,sans-serif;color:#f2f2f4;white-space:nowrap}',
  '#debit839.on{display:flex}',
  '#debit839 .t839{font-size:15px;font-weight:800}',
  '#debit839 .v839{display:flex;align-items:baseline;gap:6px;font-size:14px;color:#c9c9d4}',
  '#debit839 .v839 b{font-size:23px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}',
  '#debit839 .down839 b{color:#3fb950}#debit839 .up839 b{color:#58a6ff}',
  '#debit839 .ph839{font-size:13.5px;color:#f0b070;min-width:0;overflow:hidden;text-overflow:ellipsis}',
  '#debit839 .go839{min-height:48px;padding:0 18px;border-radius:13px;background:#1f6fd1;color:#fff;font-size:16px;font-weight:800}',
  '#debit839 .x839{flex:none;width:48px;height:48px;border-radius:13px;background:#1e2027;color:#fff;font-size:20px;font-weight:800}',
  '#debit839 .go839:active,#debit839 .x839:active{filter:brightness(1.3)}',
  '#stage.r830-compact #debit839{gap:11px;padding-left:14px;bottom:8px}',
  '#stage.r830-compact #debit839 .v839 b{font-size:20px}',
  '#stage.r830-narrow #debit839 .t839{display:none}'
 ].join('\n');
 (document.head || document.documentElement).appendChild(st);

 /* ---------- Pastille du haut : icône Partage, sans étiquette ---------- */
 const HOTSPOT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M3.5 10.5a12 12 0 0 1 13 0"/><path d="M6.2 13.8a8 8 0 0 1 7.6 0"/><circle cx="10" cy="17.6" r="1.5" fill="currentColor" stroke="none"/>' +
  '<path d="M18.6 21.5v-7"/><path d="M15.4 17.4l3.2-3.2 3.2 3.2"/></svg>';
 const TITLES = {
  'sys:mobile': ['4G : petit test de débit en bas de l’écran', '4G, test de débit'],
  'sys:bt': ['Bluetooth : ouvrir directement la page Bluetooth', 'Bluetooth'],
  'sys:wifi': ['Wi-Fi : ouvrir directement la page Wi-Fi', 'Wi-Fi'],
  'sys:hotspot': ['Partage Wi-Fi : ouvrir directement la page du point d’accès', 'Partage Wi-Fi']
 };
 const tick = () => safe(() => {
  document.querySelectorAll('#screen [data-k2="sys"]').forEach(pill => {
   if (!pill.querySelector('[data-act="sys:hotspot"]')) {
    const b = document.createElement('button');
    b.setAttribute('data-act', 'sys:hotspot');
    b.innerHTML = HOTSPOT_SVG;
    pill.appendChild(b);
   }
   pill.querySelectorAll('button[data-act^="sys:"]').forEach(btn => {
    const a = btn.getAttribute('data-act');
    const t = TITLES[a];
    if (t) {
     if (btn.getAttribute('title') !== t[0]) btn.setAttribute('title', t[0]);
     if (btn.getAttribute('aria-label') !== t[1]) btn.setAttribute('aria-label', t[1]);
    }
    /* Comme avant : aucune étiquette sous les icônes. */
    btn.querySelectorAll('.lbl839').forEach(e => e.remove());
   });
  });
 });
 /* paint() réécrit la pastille chaque seconde : on repose l'icône
    Partage dans la même image, sans clignotement. */
 safe(() => {
  const p0 = window.paint;
  if (typeof p0 === 'function' && !p0.__839) {
   const wrapped = function () { const r = p0.apply(this, arguments); tick(); return r; };
   wrapped.__839 = true;
   window.paint = wrapped;
  }
 });
 if (window.MutationObserver) {
  const mo = new MutationObserver(tick);
  const start = () => { const el = document.getElementById('screen'); if (el) mo.observe(el, { childList: true, subtree: true }); tick(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
 }
 setInterval(tick, 900); setTimeout(tick, 250); setTimeout(tick, 1100);

 /* ---------- Pages Wi-Fi / Partage / Bluetooth ---------- */
 const PAGES = {
  wifi: {
   icon: '📶', title: 'Wi-Fi',
   desc: 'Les réseaux Wi-Fi de l’autoradio : choisir un réseau, taper le mot de passe, se connecter (box de la maison, Wi-Fi de la dashcam…).',
   big: 'Ouvrir la page Wi-Fi Android',
   actions: ['android.settings.WIFI_SETTINGS'], what: 'Wi-Fi'
  },
  hotspot: {
   icon: '📡', title: 'Partage Wi-Fi',
   desc: 'Le point d’accès de l’autoradio : activer le partage de la 4G, nom du réseau, mot de passe et appareils connectés.',
   big: 'Ouvrir la page Partage Wi-Fi Android',
   actions: ['android.settings.TETHER_SETTINGS', 'android.settings.WIFI_AP_SETTINGS', 'android.settings.WIRELESS_SETTINGS'],
   what: 'Point d’accès'
  },
  bt: {
   icon: '🔵', title: 'Bluetooth',
   desc: 'Les appareils Bluetooth de l’autoradio : téléphone (appels et musique), appairer un nouvel appareil, appareils déjà connus.',
   big: 'Ouvrir la page Bluetooth Android',
   actions: ['android.settings.BLUETOOTH_SETTINGS'], what: 'Bluetooth'
  }
 };
 let sheet = null, sheetKind = '';
 function ensureSheet() {
  if (sheet) return sheet;
  const stage = document.getElementById('stage');
  if (!stage) return null;
  sheet = document.createElement('div');
  sheet.id = 'sys839sheet';
  sheet.setAttribute('data-act', 'sys839:close');
  sheet.setAttribute('role', 'dialog');
  stage.appendChild(sheet);
  return sheet;
 }
 function openPage(kind) {
  const p = PAGES[kind];
  if (!p) return;
  /* Sur l'autoradio : directement la page Android concernée,
     sans écran intermédiaire. */
  if (onAutoradio()) {
   if (typeof fwOpen === 'function') { fwOpen(p.actions, p.what); return; }
   safe(() => { if (typeof sysOpen === 'function') sysOpen(kind === 'hotspot' ? 'wifi' : kind); });
   return;
  }
  /* Ici en aperçu : la page concernée s'affiche, avec le gros
     bouton qui ouvre la vraie page Android sur l'autoradio. */
  const el = ensureSheet();
  if (!el) return;
  sheetKind = kind;
  el.setAttribute('aria-label', p.title);
  el.innerHTML =
   '<div class="card839" data-act="sys839:noop">' +
    '<div class="top839"><span class="ic839">' + p.icon + '</span><h2>' + p.title + '</h2>' +
    '<button class="x839" data-act="sys839:close" aria-label="Fermer">✕</button></div>' +
    '<p class="desc839">' + p.desc + '</p>' +
    '<button class="big839" data-act="sys839:android:' + kind + '"><span>' + p.big + '</span><span>›</span></button>' +
    (kind === 'hotspot'
     ? '<button class="big839 alt839" data-act="sys839:passagers"><span>📶 Wi-Fi des passagers (QR à scanner)</span><span>›</span></button>'
     : '') +
    '<div class="note839">Ici en aperçu, Android ne peut pas s’ouvrir : sur l’autoradio, toucher l’icône ' +
     p.title + ' en haut ouvre cette page directement, sans passer par ici.</div>' +
    '<div class="switch839">' +
     [['wifi', '📶 Wi-Fi'], ['hotspot', '📡 Partage'], ['bt', '🔵 Bluetooth']]
      .map(([k, l]) => '<button data-act="sys839:page:' + k + '"' + (k === kind ? ' class="on839"' : '') + '>' + l + '</button>').join('') +
    '</div>' +
   '</div>';
  el.classList.add('on');
 }
 function closePage() { if (sheet) sheet.classList.remove('on'); sheetKind = ''; }

 /* ---------- Petit test de débit 4G en bas ---------- */
 const DB = { busy: false, phase: '', err: '', down: null, up: null, ping: null };
 let mini = null;
 const fmt = v => v == null || !isFinite(v) ? '—' : (Math.round(v * 10) / 10).toLocaleString('fr-FR');
 function lastResult() { return safe(() => (typeof store !== 'undefined' ? store.get('debit820', null) : null), null); }
 function ensureMini() {
  if (mini) return mini;
  const stage = document.getElementById('stage');
  if (!stage) return null;
  mini = document.createElement('div');
  mini.id = 'debit839';
  mini.setAttribute('data-act', 'sys839:noop');
  mini.setAttribute('role', 'status');
  mini.setAttribute('aria-label', 'Petit test de débit 4G');
  stage.appendChild(mini);
  return mini;
 }
 function drawMini() {
  const el = ensureMini();
  if (!el) return;
  const last = lastResult();
  const down = DB.down != null ? DB.down : (last ? last.down : null);
  const up = DB.up != null ? DB.up : (last ? last.up : null);
  const ping = DB.ping != null ? DB.ping : (last ? last.ping : null);
  el.innerHTML =
   '<span class="t839">📶 Débit 4G</span>' +
   '<span class="v839 down839">⬇ Entrée <b>' + fmt(down) + '</b> Mbit/s</span>' +
   '<span class="v839 up839">⬆ Sortie <b>' + fmt(up) + '</b> Mbit/s</span>' +
   '<span class="v839">⏱ <b>' + (ping == null ? '—' : Math.round(ping)) + '</b> ms</span>' +
   (DB.err ? '<span class="ph839">' + DB.err + '</span>'
    : DB.phase ? '<span class="ph839">' + DB.phase + '</span>' : '') +
   '<button class="go839" data-act="sys839:debit:go">' + (DB.busy ? 'Mesure…' : '▶ Retester') + '</button>' +
   '<button class="x839" data-act="sys839:debit:close" aria-label="Fermer le test de débit">✕</button>';
 }
 async function runDebit() {
  if (DB.busy) return;
  DB.busy = true; DB.err = ''; DB.down = null; DB.up = null; DB.ping = null;
  DB.phase = 'Ping…'; drawMini();
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 25000) : 0;
  const opt = ctrl ? { cache: 'no-store', signal: ctrl.signal } : { cache: 'no-store' };
  try {
   const t0 = performance.now();
   await fetch('https://speed.cloudflare.com/__down?bytes=0', opt);
   DB.ping = performance.now() - t0;
   /* Entrée (réception), affichée en direct pendant la mesure. */
   DB.phase = '⬇ Entrée…'; drawMini();
   const t1 = performance.now();
   const r = await fetch('https://speed.cloudflare.com/__down?bytes=6000000', opt);
   let bytes = 0, lastDraw = 0;
   if (r.body && r.body.getReader) {
    const reader = r.body.getReader();
    for (;;) {
     const { done, value } = await reader.read();
     if (done) break;
     bytes += value ? value.byteLength : 0;
     const now = performance.now();
     if (now - lastDraw > 200) {
      lastDraw = now;
      DB.down = bytes * 8 / ((now - t1) / 1000) / 1e6;
      drawMini();
     }
    }
   } else {
    const b = await r.arrayBuffer();
    bytes = b.byteLength;
   }
   DB.down = bytes * 8 / ((performance.now() - t1) / 1000) / 1e6;
   /* Sortie (envoi). */
   DB.phase = '⬆ Sortie…'; drawMini();
   const blob = new Uint8Array(1500000);
   const t2 = performance.now();
   await fetch('https://speed.cloudflare.com/__up', Object.assign({ method: 'POST', body: blob }, opt));
   DB.up = blob.length * 8 / ((performance.now() - t2) / 1000) / 1e6;
   DB.phase = '';
   /* Même résultat que le test d'Outils : les deux se partagent. */
   safe(() => {
    if (typeof store === 'undefined') return;
    store.set('debit820', { down: DB.down, up: DB.up, ping: DB.ping, at: Date.now() });
    const h = store.get('debitH820', []);
    h.unshift({ d: Math.round(DB.down * 10) / 10, u: Math.round(DB.up * 10) / 10, p: Math.round(DB.ping), at: Date.now() });
    store.set('debitH820', h.slice(0, 20));
   });
   safe(() => { if (window.Divers818 && Divers818.addData) Divers818.addData(bytes + blob.length, 'Test de débit'); });
  } catch (err) {
   DB.phase = '';
   DB.err = 'Test impossible (pas de connexion au serveur de test).';
  }
  if (timer) clearTimeout(timer);
  DB.busy = false;
  drawMini();
 }
 function openDebit() {
  const el = ensureMini();
  if (!el) return;
  el.classList.add('on');
  drawMini();
  runDebit(); /* les chiffres arrivent tout seuls, entrée puis sortie */
 }
 function closeDebit() { if (mini) mini.classList.remove('on'); }

 /* ---------- Toucher juste : anti-double, vibration, appui long
    = même page que l'appui court ---------- */
 let lastFire = {};
 const fireSys = a => {
  const now = Date.now();
  if (now - (lastFire[a] || 0) < 450) return; /* double-toucher : une seule ouverture */
  lastFire[a] = now;
  safe(() => { if (navigator.vibrate) navigator.vibrate(12); });
  if (a === 'sys:mobile') openDebit();
  else openPage(a.slice(4));
 };
 const act0 = window.act;
 if (typeof act0 === 'function') window.act = function (a, long) {
  if (typeof a === 'string') {
   if (a === 'sys:mobile' || a === 'sys:bt' || a === 'sys:wifi' || a === 'sys:hotspot') {
    fireSys(a);
    return;
   }
   if (a === 'sys839:noop') return;
   if (a === 'sys839:close') { closePage(); return; }
   if (a.indexOf('sys839:page:') === 0) { openPage(a.slice('sys839:page:'.length)); return; }
   if (a.indexOf('sys839:android:') === 0) {
    const p = PAGES[a.slice('sys839:android:'.length)];
    if (p) safe(() => toast('Ici, en aperçu : sur l’autoradio, la page ' + p.title + ' Android s’ouvre directement.'));
    return;
   }
   if (a === 'sys839:passagers') { closePage(); act0.call(this, 'asub818:wifi', false); return; }
   if (a === 'sys839:debit:go') { runDebit(); return; }
   if (a === 'sys839:debit:close') { closeDebit(); return; }
  }
  return act0.apply(this, arguments);
 };

 window.Accueil839 = { tick, openPage, closePage, openDebit, closeDebit, runDebit, DB };
})();
