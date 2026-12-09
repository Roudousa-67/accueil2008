/* 8.13 : sur l'accueil, le cadre GPS ne bouge plus quand la barre de gauche s'ouvre ou se replie.
   8.14 : la barre ne cache plus rien : elle pousse les widgets de gauche (voiture, musique…), seul le cadre
   Waze garde sa place et sa taille (celle de la barre repliée).
   Pourquoi : Android 10 (firmware QF) ne déplace pas une fenêtre Waze déjà ouverte (pas de droit
   système pour redimensionner, et une relance garde l'ancienne place). Si le cadre bouge quand la barre
   s'ouvre ou se replie, Waze reste à l'ancienne place et laisse une bande vide (photo du 9/12).
   Ici le cadre GPS garde toujours la même place et la même taille : Waze le remplit à chaque fois.
   Les autres onglets (Trajets, Entretien…) gardent l'ancien comportement (la barre pousse le contenu). */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const folded = () => store.get('dockFold807', true) !== false;
 const on = () => tab === 'home' && store.get('barreDessus813', true) !== false;
 let W = 0;
 const cf0 = window.chromeFrame;
 window.chromeFrame = function () {
  const html = cf0.apply(this, arguments);
  if (!on() || folded() || html.indexOf('verticalSlot732') < 0) return html;
  const m = html.match(/grid-template-columns:(\d+)px minmax\(0,1fr\);gap:12px/);
  if (!m) return html;
  W = +m[1];
  // Même grille que barre repliée : le cadre GPS ne change ni de place ni de taille.
  return html.replace(m[0], 'grid-template-columns:0px minmax(0,1fr);gap:0;margin-left:6px;position:relative');
 };
 function place() {
  const s = document.getElementById('screen'); if (!s) return;
  const slot = s.querySelector('.dockSlot732.verticalSlot732'); if (!slot) return;
  if (!on() || folded() || !W) { slot.removeAttribute('data-dessus813'); resizeIfChanged(false); return; }
  slot.setAttribute('data-dessus813', '1');
  slot.style.cssText += `;position:relative;left:-6px;width:${W}px;min-width:${W}px;z-index:55;visibility:visible`;   // reste dans la colonne de 0 px et déborde par-dessus
  pushLeft(s);
  safe(() => Forme807.handle());     // la languette se recale sur le bord de la barre
  safe(() => { const sl = s.querySelector('.dockSlot732.verticalSlot732'); if (sl) sl.style.visibility = 'visible'; });
 }
 // 8.14 : les blocs collés au bord gauche (sauf le cadre GPS) se décalent et rétrécissent de la largeur de la barre.
 let pushed = false;
 function pushLeft(s) {
  const slot = s.querySelector('[data-dessus813]'); if (!slot) return;
  // la grille de 12 colonnes de l'accueil : celle qui contient le cadre GPS (ou, sans GPS, la 1re trouvée)
  const gb = s.querySelector('.gpsbox');
  let grid = null;
  for (let e = gb; e && e !== s; e = e.parentElement) if (/repeat\(12/.test(e.style.gridTemplateColumns || '')) { grid = e; break; }
  if (!grid) grid = [...s.querySelectorAll('div')].find(e => /repeat\(12/.test(e.style.gridTemplateColumns || ''));
  const cells = grid ? [...grid.children] : [];
  const shift = Math.max(0, W - 6);
  cells.forEach(c => {
   if (String(c.style.gridColumnStart || '').trim() !== '1') return;   // seulement les blocs collés au bord gauche
   if (c.querySelector('.gpsbox') || c.classList.contains('gpsbox')) return;    // Waze ne bouge jamais
   c.style.marginLeft = shift + 'px';
   c.setAttribute('data-pousse814', '1');
  });
  resizeIfChanged(true);
 }
 function resizeIfChanged(v) {
  if (v === pushed) return; pushed = v;
  // le dessin de la voiture et de la route se recalcule à la nouvelle largeur
  setTimeout(() => safe(() => window.dispatchEvent(new Event('resize'))), 30);
 }
 // 8.14 : écran noir qui cache Waze en quittant l'accueil, plus fiable. Si Waze est revenu à l'écran par un autre
 // chemin que le cadre (bouton GPS de l'autoradio, retour d'une autre appli…), l'ancien masque (7.66) croyait Waze
 // encore caché et ne recachait plus rien : Waze restait par-dessus Trajets et Réglages.
 let prevTab = tab, homeSince = 0, before = false;
 function forceMask(why) {
  const n = window.Display743Native; if (!n) return;
  if (store.get('hideNav746', true) === false || safe(() => gbMode(), '') === 'plein') return;
  let r = safe(() => n.hideViaCompanion(), '{"ok":false}'), ok = safe(() => JSON.parse(r).ok === true, false);
  if (!ok) r += ' ; ' + safe(() => typeof n.hideNav === 'function' ? n.hideNav() : n.front(), '');
  safe(() => window.GpsDock && GpsDock.gpsVisible(false));
  safe(() => dlogAdd('cadre', '8.14 : masque redemandé (' + why + ') : ' + r));
 }
 function watchMask() {
  const now = Date.now();
  // état de l'ancien masque AVANT ce départ (il vient peut-être de se déclencher lui-même dans ce rendu)
  if (prevTab === 'home' && tab !== 'home' && homeSince && now - homeSince > 2000 && before) forceMask('page ' + tab);
  if (tab === 'home' && !document.hidden) { if (!homeSince) homeSince = now; }
  if (tab !== 'home') homeSince = 0;
  prevTab = tab;
 }
 document.addEventListener('visibilitychange', () => { if (document.hidden) homeSince = 0; });
 const r0 = window.render;
 window.render = function () { before = safe(() => V746.hidden(), false); const o = r0.apply(this, arguments); safe(place); safe(watchMask); return o; };
 const css = document.createElement('style');
 css.textContent = `[data-pousse814]{transition:margin-left .18s ease}`;
 document.head.appendChild(css);
 setTimeout(() => safe(render), 0);
 window.Barre813 = { on, width: () => W };
})();
