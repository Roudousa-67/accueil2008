/* 8.25 : la radio de l'appli dans le lecteur de l'accueil (carte Musique), comme Spotify ou YouTube Music.
   Nom et logo de la radio, titre en cours (si connu) ; ⏮ ⏭ passent à la radio favorite précédente / suivante,
   ⏯ met en pause ou relance. Les touches multimédia (et les commandes au volant quand le poste les envoie
   à l'appli affichée) font la même chose. Si une autre appli de musique se met à jouer, la radio s'arrête. */
(() => {
 'use strict';
 const AP = window.Applis818; if (!AP || !AP.play) return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const SELF = 'fr.gtline.accueil2008';
 if (window.Try750) Try750.register('radiolect825', 'Radio dans le lecteur de l’accueil', 'La radio de l’appli s’affiche dans la carte Musique : ⏮ ⏭ changent de radio, ⏯ pause ; touches multimédia et commandes au volant (si le poste les envoie à l’appli).', '8.25');
 const on = () => !window.Try750 || Try750.on('radiolect825');
 const AU = AP.AU;
 const isRadio = () => AU.kind === 'radio' && !!AU.item;
 const playing = () => !!(AU.el && !AU.el.paused && AU.el.src);
 const mine = () => safe(() => !!(media && media.pkg === SELF), false);
 let ext = null;   // dernière info reçue d'Android (autre appli), gardée pour la rendre quand la radio s'arrête
 let started = 0;

 function sub() { const R = window.Radio820, n = R && R.NOW; return n && n.t && n.url === (AU.item || {}).url ? n.t : (AU.item.sub || AU.item.tags || '📻 En direct').toString().split(',')[0]; }
 function show() {
  if (!on()) return;
  if (isRadio()) {
   const it = AU.item, m = { title: it.name, artist: sub(), app: '📻 Radio', pkg: SELF, playing: playing(), pos: 0, dur: 0, art: it.logo && /^https?:/.test(it.logo) ? it.logo : '', mediaId: it.url };
   const cur = safe(() => media, null);
   if (!cur || cur.pkg !== SELF || cur.title !== m.title || cur.artist !== m.artist || cur.playing !== m.playing || cur.art !== m.art) { safe(() => { media = m; mediaPosAt = Date.now(); }); safe(() => paint()); }
  } else if (mine()) { safe(() => { media = ext && ext.playing !== undefined ? ext : null; }); safe(() => paint()); }
 }
 // Android envoie l'état des autres applis : tant que la radio est là, elle garde la carte.
 const om0 = window.onMedia;
 window.onMedia = function (m, access) {
  if (m && m.pkg !== SELF) ext = m;
  if (on() && isRadio()) {
   if (m && m.playing && m.pkg && m.pkg !== SELF && Date.now() - started > 4000) { safe(() => AU.el.pause()); safe(() => AP.stopAll()); safe(() => AP.redraw()); return om0 ? om0.apply(this, arguments) : undefined; }
   safe(() => { mediaAccess = access; }); show(); return;
  }
  return om0 ? om0.apply(this, arguments) : undefined;
 };
 // Radios à faire défiler : favorites, sinon dernières écoutées, sinon Radio France.
 function ring() { const F = AP.favs(); if (F.length > 1) return F; const L = store.get('radioLast818', []); return L.length > 1 ? L : AP.radios; }
 function step(d) {
  const L = ring(); if (!L.length) return;
  const i = AU.item ? L.findIndex(r => r.url === AU.item.url) : -1, j = ((i < 0 ? (d > 0 ? -1 : 0) : i) + d + L.length) % L.length;
  started = Date.now(); AP.play('radio', L[j], L[j].url); toast('📻 ' + L[j].name); setTimeout(show, 200); safe(() => window.Radio820 && Radio820.paintBar());
 }
 function toggle() { if (!AU.el) return; if (playing()) AU.el.pause(); else AU.el.play().catch(() => {}); setTimeout(show, 200); }
 const pl0 = AP.play;
 AP.play = function (kind) { if (kind === 'radio') started = Date.now(); const r = pl0.apply(this, arguments); setTimeout(show, 300); return r; };
 const act0 = window.act;
 window.act = function (a) {
  if (on() && isRadio() && (mine() || !safe(() => media && media.playing, false))) {
   if (a === 'mPrev') { step(-1); return; }
   if (a === 'mNext') { step(1); return; }
   if (a === 'mPlay') { toggle(); return; }
  }
  const r = act0.apply(this, arguments);
  if (typeof a === 'string' && a.startsWith('au818:')) setTimeout(show, 200);
  return r;
 };
 // Touches multimédia / commandes au volant (si Android les transmet à l'appli affichée).
 const KEYS = { MediaTrackNext: 1, MediaTrackPrevious: -1, MediaPlayPause: 0, MediaPlay: 0, MediaPause: 0, MediaStop: 's' };
 const CODES = { 176: 'MediaTrackNext', 177: 'MediaTrackPrevious', 179: 'MediaPlayPause', 178: 'MediaStop', 126: 'MediaPlay', 127: 'MediaPause', 87: 'MediaTrackNext', 88: 'MediaTrackPrevious', 85: 'MediaPlayPause', 86: 'MediaStop' };
 const K = { last: '', at: 0 };
 document.addEventListener('keydown', ev => {
  const k = KEYS[ev.key] !== undefined ? ev.key : CODES[ev.keyCode]; if (!k || !on() || !isRadio()) return;
  ev.preventDefault(); K.last = k; K.at = Date.now();
  const v = KEYS[k]; if (v === 1 || v === -1) step(v); else if (v === 's') { safe(() => AU.el.pause()); setTimeout(show, 200); } else if (k === 'MediaPause') { safe(() => AU.el.pause()); setTimeout(show, 200); } else if (k === 'MediaPlay') { safe(() => AU.el.play()); setTimeout(show, 200); } else toggle();
 }, true);
 // API Media Session du navigateur (sans effet si la WebView du poste ne la relie pas à Android).
 function session() {
  const ms = navigator.mediaSession; if (!ms || !isRadio()) return;
  safe(() => { ms.metadata = new MediaMetadata({ title: AU.item.name, artist: sub(), album: 'Radio', artwork: AU.item.logo ? [{ src: AU.item.logo, sizes: '256x256' }] : [] }); });
  safe(() => { ms.setActionHandler('nexttrack', () => step(1)); ms.setActionHandler('previoustrack', () => step(-1)); ms.setActionHandler('play', () => AU.el.play()); ms.setActionHandler('pause', () => AU.el.pause()); });
 }
 setInterval(() => safe(() => { show(); session(); }), 1500);
 window.Radio825 = { show, step, toggle, ring, K };
})();
