/* 8.13 : sur l'accueil, la barre de gauche s'ouvre PAR-DESSUS l'écran au lieu de le pousser.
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
  if (!on() || folded() || !W) { slot.removeAttribute('data-dessus813'); return; }
  slot.setAttribute('data-dessus813', '1');
  slot.style.cssText += `;position:relative;left:-6px;width:${W}px;min-width:${W}px;z-index:55;visibility:visible`;   // reste dans la colonne de 0 px et déborde par-dessus
  safe(() => Forme807.handle());     // la languette se recale sur le bord de la barre
  safe(() => { const sl = s.querySelector('.dockSlot732.verticalSlot732'); if (sl) sl.style.visibility = 'visible'; });
 }
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); safe(place); return o; };
 const css = document.createElement('style');
 css.textContent = `[data-dessus813]{background:#0B0C0Fcc;border-radius:16px;box-shadow:8px 0 24px #0009;backdrop-filter:blur(6px)}`;
 document.head.appendChild(css);
 setTimeout(() => safe(render), 0);
 window.Barre813 = { on, width: () => W };
})();
