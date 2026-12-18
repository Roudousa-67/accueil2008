/* 8.38 : demandes Roudousa (avant validation, image à l'appui).
   1. Dock du bas : Accueil, Téléphone et Réglages enlevés (pas
      besoin). Il reste, sur une seule rangée : GPS · Musique ·
      Radio · Applis · CarPlay/AA · Ma voiture, icônes agrandies
      puisqu'il y a la place. Rien n'est perdu : Accueil reste
      l'onglet en haut, Réglages reste l'engrenage en haut à
      droite, Téléphone reste dans Applis. Le crayon ✎ / l'appui
      long modifient toujours les raccourcis (on peut les remettre
      à la main si on change d'avis).
   2. Widget musique : toucher le widget (pochette, titre, chanteur,
      fond — tout, sauf ⏮ ⏯ ⏭) ouvre l'appli d'où vient la
      musique en cours : la radio si c'est la radio de l'appli
      (page Radios), YouTube Music si c'est YouTube Music, Spotify
      si c'est Spotify, Deezer, etc. Le nom de la source est écrit
      en haut du widget avec ↗ pour montrer qu'on peut toucher.
      Sans musique en cours, un message le dit, rien ne s'ouvre
      au hasard. Ici dans l'aperçu, un message dit quelle appli
      s'ouvrirait sur l'autoradio.
   3. Accueil adapté au ROCO 1280×720 (vidéo 8.37 : bas coupé,
      onglets coupés à droite, widgets Mapbox/Waze énormes).
      Cause mesurée en 1280×720 exact : la grille faisait 696 px
      pour 633 px disponibles (hauteur intrinsèque des widgets,
      parents en rangées automatiques), lecteur + dock finissaient
      à 777 px. Ici : parents forcés en rangées flexibles bornées,
      en-tête entier resserré, widgets centraux moins hauts,
      rangée du bas fixe (--homeBottom838, 96 px) réservée au
      lecteur et au dock entiers, pochette et icônes du bas
      réduites. L'échelle globale (ecran837.js) tient la scène
      entière dans la zone libre, marges de sécurité comprises. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const SELF = 'fr.gtline.accueil2008';

 const st = document.createElement('style');
 st.id = 'accueil838css';
 st.textContent = [
  /* 1. Dock du bas à 6 raccourcis : icônes et écritures un peu
     plus grandes, la place libérée sert à mieux voir. */
  '#screen .dockbas837-btn>span:first-child{width:54px!important;height:54px!important}',
  '#screen .dockbas837-btn>span:first-child svg{width:29px!important;height:29px!important}',
  '#screen .dockbas837-btn>span:last-child{font-size:13.5px!important}',
  '#stage.r830-compact #screen .dockbas837-btn>span:first-child,#stage.r830-short #screen .dockbas837-btn>span:first-child{width:46px!important;height:46px!important}',
  '#stage.r830-compact #screen .dockbas837-btn>span:last-child,#stage.r830-short #screen .dockbas837-btn>span:last-child{font-size:12.5px!important}',
  /* 2. Widget musique touchable en entier : curseur main, et le nom
     de la source (YouTube Music, Spotify, Radio…) bien visible. */
  '#screen .source838{cursor:pointer!important}',
  '#screen .source838 [data-k="mApp"]{font-size:13.5px!important;font-weight:700!important;color:#fff!important;letter-spacing:.01em}',
  /* 3. Accueil borné : aucun parent ne peut dépasser la hauteur
     disponible, la grille prend exactement la place restante. */
  '#screen .fit838-ancestor{min-height:0!important;max-height:100%!important}',
  '#screen .fit838-root{height:100%!important;min-height:0!important;max-height:100%!important}',
  '#screen .fit838-inner{height:100%!important;min-height:0!important;max-height:100%!important;grid-template-rows:minmax(0,1fr)!important}',
  '#screen .fit838-inner-dock{height:100%!important;min-height:0!important;max-height:100%!important;grid-template-rows:minmax(0,1fr) 76px!important}',
  '#screen .fit838-layout{height:100%!important;min-height:0!important;max-height:100%!important;grid-template-rows:minmax(0,1fr)!important}',
  '#screen .fit838-layout-chrome{height:100%!important;min-height:0!important;max-height:100%!important;grid-template-rows:50px minmax(0,1fr) 76px!important}',
  '#screen #fgrid{height:100%!important;max-height:100%!important;min-height:0!important;gap:10px!important;grid-template-rows:repeat(5,minmax(0,1fr)) var(--homeBottom838,96px)!important}',
  '#screen #fgrid>[data-fitem]{min-height:0!important;max-height:100%!important}',
  '#screen #fgrid>[data-fitem]>div{min-height:0!important;max-height:100%!important;height:100%!important}',
  '#screen #fgrid .gpsbox,#screen #fgrid .gpsslot{height:100%!important;max-height:100%!important;min-height:0!important}',
  /* En-tête + bas resserrés sur écran d'autoradio (r830-fit838) :
     tout tient, rien ne déborde à droite ni en bas. */
  '#stage.r830-fit838 #screen{padding:6px 10px 6px!important}',
  '#stage.r830-fit838 #screen .fit838-root{gap:10px!important;grid-template-rows:50px minmax(0,1fr)!important}',
  '#stage.r830-fit838 #screen .fit838-layout-chrome{gap:10px!important}',
  '#stage.r830-fit838 #screen .hdr830{height:50px!important;min-height:50px!important;padding-bottom:5px!important;gap:5px!important}',
  '#stage.r830-native838 #screen .hdr830{padding-right:6px!important}',
  '#stage.r830-fit838 #screen .hdr830-hello{max-width:300px!important;font-size:21px!important}',
  '#stage.r830-fit838 #screen .hdr830 [data-k="avatar"]{width:44px!important;height:44px!important;min-width:44px!important}',
  '#stage.r830-fit838 .hdr830-tab{height:42px!important;min-height:42px!important;padding:0 7px!important;font-size:17px!important}',
  '#stage.r830-fit838 #screen [data-top811]{width:44px!important;min-width:44px!important;min-height:44px!important}',
  '#stage.r830-fit838 #screen [data-k2="sys"]{height:42px!important;padding:0 4px!important}',
  '#stage.r830-fit838 #screen [data-k2="sys"]>button{height:42px!important;min-height:42px!important}',
  '#stage.r830-fit838 #screen [data-bell816]{width:44px!important;height:44px!important;min-width:44px!important}',
  '#stage.r830-fit838 #screen .hdr830-gear{width:44px!important;height:44px!important;min-width:44px!important}',
  '#stage.r830-fit838 #screen .hdr830-clockbtn{min-height:44px!important;padding:1px 4px!important}',
  '#stage.r830-fit838 #screen .hdr830-clockbtn [data-k="clk2"]{font-size:22px!important}',
  '#stage.r830-fit838 #screen .hdr830-clockbtn [data-k="date2"]{font-size:12.5px!important}',
  '#paysage830:has(#stage.r830-fit838) #info830btn{top:12px!important;right:8px!important}',
  /* Widgets centraux un peu moins imposants, bas entier. */
  '#stage.r830-fit838 #screen .speed728{font-size:60px!important}',
  '#stage.r830-fit838 #screen .weatherTemp728 [data-k="wTemp"]{font-size:42px!important}',
  '#stage.r830-fit838 #screen .gpsbox button{min-height:40px!important;font-size:14.5px!important}',
  '#stage.r830-fit838 #screen .lecteur836,#stage.r830-fit838 #screen .media730{min-height:0!important;height:100%!important;max-height:100%!important;padding:7px 10px!important;gap:10px!important}',
  '#stage.r830-fit838 #screen .lecteur836>button[data-act="mArt"],#stage.r830-fit838 #screen .media730 .cover730 button[data-act="mArt"]{width:76px!important;height:76px!important;border-radius:13px!important}',
  '#stage.r830-fit838 #screen .lecteur836-meta [data-k="mTitle"],#stage.r830-fit838 #screen .media730 .title730{font-size:17px!important}',
  '#stage.r830-fit838 #screen .lecteur836-ctl button,#stage.r830-fit838 #screen .media730 .controls730 button{min-width:44px!important;min-height:44px!important}',
  '#stage.r830-fit838 #screen .dockbas837{height:100%!important;max-height:100%!important;padding:6px 36px 6px 6px!important}',
  '#stage.r830-fit838 #screen .dockbas837-btn{gap:3px!important}',
  '#stage.r830-fit838 #screen .dockbas837-btn>span:first-child{width:46px!important;height:46px!important}',
  '#stage.r830-fit838 #screen .dockbas837-btn>span:first-child svg{width:25px!important;height:25px!important}',
  '#stage.r830-fit838 #screen .dockbas837-btn>span:last-child{font-size:12.5px!important}',
  /* Écran très bas : rangée du bas encore plus compacte. */
  '#stage.r830-short #screen .lecteur836>button[data-act="mArt"],#stage.r830-short #screen .media730 .cover730 button[data-act="mArt"]{width:58px!important;height:58px!important}',
  '#stage.r830-short #screen .dockbas837-btn>span:first-child{width:38px!important;height:38px!important}',
  '#stage.r830-short #screen .dockbas837-btn>span:last-child{display:none!important}'
 ].join('\n');
 (document.head || document.documentElement).appendChild(st);

 /* ---------- 1. Dock du bas sans Accueil / Téléphone / Réglages ---------- */
 const DROP = ['d:home', 'd:phone', 'd:settings'];
 safe(() => {
  if (typeof store === 'undefined') return;
  if (!store.get('raccBas838', false)) {
   for (let i = 0; i < 3; i++) {
    const cur = store.get('arApps_' + i, null);
    if (Array.isArray(cur)) store.set('arApps_' + i, cur.filter(k => DROP.indexOf(k) < 0));
   }
   store.set('raccBas838', true);
   setTimeout(() => safe(() => { if (typeof render === 'function') render(); }), 60);
  }
 });

 /* ---------- 2. Widget musique -> appli source ---------- */
 /* Nom connu -> paquet Android, et l'inverse, pour ouvrir la bonne
    appli même si Android n'envoie que le nom (ou que le paquet). */
 const KNOWN = [
  [/youtube music|yt music/, 'YouTube Music', 'com.google.android.apps.youtube.music'],
  [/spotify/, 'Spotify', 'com.spotify.music'],
  [/deezer/, 'Deezer', 'deezer.android.app'],
  [/apple music|itunes/, 'Apple Music', 'com.apple.android.music'],
  [/amazon music|amazon mp3/, 'Amazon Music', 'com.amazon.mp3'],
  [/tidal/, 'TIDAL', 'com.aspiro.tidal'],
  [/soundcloud/, 'SoundCloud', 'com.soundcloud.android'],
  [/tunein/, 'TuneIn', 'tunein.player'],
  [/podcast/, 'Podcasts', 'com.google.android.apps.podcasts'],
  [/bluetooth/, 'Bluetooth', '']
 ];
 const PKG_NAME = {};
 KNOWN.forEach(([, n, p]) => { if (p) PKG_NAME[p] = n; });
 PKG_NAME['com.qf.radio'] = 'Radio';
 PKG_NAME['com.android.fmradio'] = 'Radio FM';

 function source() {
  const m = safe(() => (typeof media !== 'undefined' ? media : null), null);
  const AP = safe(() => window.Applis818, null);
  const au = AP && AP.AU;
  /* Radio (ou livre audio) de l'appli elle-même : la source, c'est
     la page Radios de l'appli, pas une appli extérieure. */
  if (au && au.item && (au.kind === 'radio' || au.kind === 'book') &&
      (!m || !m.pkg || m.pkg === SELF)) {
   return au.kind === 'radio'
    ? { kind: 'radio', name: 'Radio', sub: au.item.name || '' }
    : { kind: 'book', name: 'Livres audio', sub: au.item.name || '' };
  }
  if (!m || (!m.pkg && !m.app)) return null;
  if (m.pkg === SELF) {
   return /livre|book/i.test(m.app || '')
    ? { kind: 'book', name: 'Livres audio', sub: m.title || '' }
    : { kind: 'radio', name: 'Radio', sub: m.title || '' };
  }
  let name = String(m.app || '').replace(/^[^\p{L}\p{N}]+/u, '').trim();
  let pkg = String(m.pkg || '').trim();
  if (pkg && PKG_NAME[pkg] && (!name || /^musique$|^multimédia$/i.test(name))) name = PKG_NAME[pkg];
  if (!name && pkg) name = safe(() => (allApps().find(a => a.p === pkg) || {}).l, '') || '';
  if (name && (!pkg || pkg.indexOf('.') < 0)) {
   const hit = KNOWN.find(([re]) => re.test(name.toLowerCase()));
   if (hit) { name = hit[1]; pkg = hit[2] || pkg; }
  }
  if (!name) name = 'Musique';
  return { kind: 'app', name, pkg };
 }

 function openSource() {
  const s = source();
  if (!s) {
   safe(() => toast('Aucune musique en cours : lance Spotify, YouTube Music ou une radio, puis touche le widget pour ouvrir son appli.'));
   return;
  }
  if (s.kind === 'radio' || s.kind === 'book') {
   /* act0 = la chaîne d'actions d'origine (asub818 ouvre la page). */
   act0.call(window, s.kind === 'radio' ? 'asub818:radio' : 'asub818:livres', false);
   safe(() => toast((s.kind === 'radio' ? '📻 Radio' : '📖 Livres audio') + (s.sub ? ' · ' + s.sub : '')));
   return;
  }
  const launched = s.pkg && safe(() => launch745(s.pkg), false);
  if (launched) { safe(() => toast('Ouverture : ' + s.name)); return; }
  if (typeof A === 'undefined' || !A) {
   safe(() => toast('Ici, en aperçu : sur l’autoradio, toucher le widget ouvre ' + s.name + '.'));
  } else {
   safe(() => toast(s.name + ' introuvable sur l’autoradio.'));
  }
 }

 /* Pochette (mArt) et widget entier : même ouverture de la source.
    Appui long : rien (il sert à modifier l'Accueil). */
 const act0 = window.act;
 if (typeof act0 === 'function') window.act = function (a, long) {
  if (a === 'mArt') { if (!long) openSource(); return; }
  return act0.apply(this, arguments);
 };

 /* 3. Étiquette la chaîne de parents de la grille Accueil pour que
    le CSS ci-dessus borne chaque hauteur (cause du bas coupé :
    rangées automatiques à hauteur intrinsèque). */
 const tagHome838 = () => safe(() => {
  const grid = document.getElementById('fgrid');
  const screen = document.getElementById('screen');
  if (!grid || !screen || !screen.contains(grid)) return;
  let el = grid.parentElement;
  while (el && el !== screen) { el.classList.add('fit838-ancestor'); el = el.parentElement; }
  const root = screen.firstElementChild;
  if (root) root.classList.add('fit838-root');
  const layout = grid.parentElement;
  if (layout && layout !== screen) {
   const chrome = layout.querySelector(':scope > .hdr830');
   layout.classList.add(chrome ? 'fit838-layout-chrome' : 'fit838-layout');
   const inner = layout.parentElement;
   if (inner && inner !== screen && inner !== root) {
    const dock = inner.querySelector(':scope > .dock830');
    inner.classList.add(dock ? 'fit838-inner-dock' : 'fit838-inner');
   }
  }
 });

 /* Marque la carte du lecteur comme touchable en entier : tout le
    widget porte l'action mArt, les boutons ⏮ ⏯ ⏭ gardent la leur
    (l'action la plus proche du doigt gagne). Le nom de la source
    reçoit ↗ : on voit où le toucher va ouvrir. */
 const tick = () => safe(() => {
  tagHome838();
  const s = source();
  document.querySelectorAll('#screen button[data-act="mArt"]').forEach(btn => {
   let card = btn;
   while (card && card.id !== 'screen' &&
          !(card.querySelector && card.querySelector('[data-act="mPlay"]') &&
            card.querySelector('[data-k="mTitle"]'))) card = card.parentElement;
   if (!card || card.id === 'screen') return;
   if (!card.dataset.act) card.dataset.act = 'mArt';
   card.classList.add('source838');
   const label = s ? 'Ouvrir ' + s.name : 'Musique : aucune lecture en cours';
   if (card.getAttribute('title') !== label) card.setAttribute('title', label);
   if (btn.getAttribute('aria-label') !== label) btn.setAttribute('aria-label', label);
   const app = card.querySelector('[data-k="mApp"]');
   if (app && s) {
    const want = (s.kind === 'radio' ? '📻 Radio' : s.name) + ' ↗';
    if (app.textContent !== want) app.textContent = want;
   }
  });
 });
 if (window.MutationObserver) {
  const mo = new MutationObserver(tick);
  const start = () => { const el = document.getElementById('screen'); if (el) mo.observe(el, { childList: true, subtree: true }); tick(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
 }
 setInterval(tick, 800); setTimeout(tick, 250); setTimeout(tick, 1100);
 window.Accueil838 = { source, openSource, tick, tagHome838 };
})();
