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
      s'ouvrirait sur l'autoradio. */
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
  '#screen .source838 [data-k="mApp"]{font-size:13.5px!important;font-weight:700!important;color:#fff!important;letter-spacing:.01em}'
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

 /* Marque la carte du lecteur comme touchable en entier : tout le
    widget porte l'action mArt, les boutons ⏮ ⏯ ⏭ gardent la leur
    (l'action la plus proche du doigt gagne). Le nom de la source
    reçoit ↗ : on voit où le toucher va ouvrir. */
 const tick = () => safe(() => {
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
 window.Accueil838 = { source, openSource, tick };
})();
