/* 8.07 : la forme, pas les couleurs.
   - Barre de raccourcis de gauche repliable : une languette avec une flèche sur le bord gauche ; repliée,
     l'accueil (et le GPS) prend toute la largeur ; ouverte, tout se décale vers la droite.
   - Formes régulières : 3 arrondis seulement (cartes 16, blocs 10, boutons 10), même carré pour toutes
     les icônes de raccourcis, traits fins et monochromes au lieu des icônes brillantes multicolores. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const folded = () => store.get('dockFold807', true) !== false;
 const isPro = () => safe(() => Design806.isPro(curP || palette()), false);
 // ---------- Barre repliable ----------
 const cf0 = window.chromeFrame;
 window.chromeFrame = function () {
  const html = cf0.apply(this, arguments);
  if (!folded() || html.indexOf('verticalSlot732') < 0) return html;
  // La première colonne (la barre) passe à 0 : le contenu prend sa place.
  return html.replace(/grid-template-columns:\d+px minmax\(0,1fr\);gap:12px/, 'grid-template-columns:0px minmax(0,1fr);gap:0;margin-left:6px');
 };
 const chevron = open => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${open ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}"/></svg>`;
 // 8.08 : la languette s'atténue après 10 s, mais reste toujours visible et
 // touchable sur le bord (jamais invisible : sur téléphone, pas de survol pour la révéler).
 const SHOW = 10000; let shownUntil = Date.now() + SHOW, hideTimer = 0;
 const visible = () => Date.now() < shownUntil;
 function reveal() { shownUntil = Date.now() + SHOW; }
 function style(b) {
  const v = visible();
  b.dataset.hidden808 = v ? '0' : '1';
  b.style.opacity = v ? '1' : '.45';
  b.style.width = '26px';
  b.style.height = '96px';
  b.style.background = v ? '#202127' : 'rgba(32,33,39,.72)';
  b.style.boxShadow = 'inset 0 0 0 1px #FFFFFF2E,4px 0 14px #0006';
 }
 function schedule() {
  clearTimeout(hideTimer);
  if (!visible()) return;
  hideTimer = setTimeout(() => { const b = document.querySelector('#screen [data-fold807]'); if (b) style(b); }, shownUntil - Date.now() + 20);
 }
 function handle() {
  const s = document.getElementById('screen'); if (!s) return;
  s.querySelectorAll('[data-fold807]').forEach(e => e.remove());
  const slot = s.querySelector('.dockSlot732.verticalSlot732'); if (!slot) return;
  const f = folded(), r = slot.getBoundingClientRect(), sr = s.getBoundingClientRect(), k = sr.width ? s.offsetWidth / sr.width : 1;
  const left = f ? 0 : Math.round((r.right - sr.left) * k) - 4;
  s.insertAdjacentHTML('beforeend', `<button data-fold807 data-act="fold807" aria-label="${f ? 'Ouvrir' : 'Fermer'} la barre de raccourcis" style="position:absolute;left:${left}px;top:50%;transform:translateY(-50%);z-index:60;border-radius:0 10px 10px 0;color:#E6E6EA;display:flex;align-items:center;justify-content:center;transition:opacity .4s ease">${chevron(!f)}</button>`);
  style(s.querySelector('[data-fold807]'));
  slot.style.visibility = f ? 'hidden' : ''; slot.querySelectorAll('button').forEach(b => { b.style.display = f ? 'none' : ''; });
  schedule();
 }
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); safe(handle); safe(() => document.body.classList.toggle('shape807', isPro())); return o; };
 const a0 = window.act;
 window.act = function (a) { if (a === 'fold807') { reveal(); store.set('dockFold807', !folded()); render(); safe(() => window.dispatchEvent(new Event('resize'))); return; } return a0.apply(this, arguments); };
 // ---------- Formes régulières (style Pro) ----------
 const p0 = window.palette;
 window.palette = function () { const p = p0.apply(this, arguments); if (safe(() => Design806.isPro(p), false)) { p.r = 16; p.rb = 10; } return p; };
 const css = document.createElement('style');
 css.textContent = `
 body.shape807 .dockSlot732>.dock730{border-radius:16px!important;padding:8px!important;box-shadow:inset 0 0 0 1px #FFFFFF12,0 10px 28px #00000059!important;border:0!important}
 body.shape807 .dockSlot732 .dockButton730{border-radius:10px!important}
 body.shape807 .dockSlot732 .dockButton730.active730{background:#FFFFFF14!important;box-shadow:inset 3px 0 0 var(--dockAccent730)!important}
 body.shape807 [data-act^="arapp:open"]>span:first-child{width:48px!important;height:48px!important;border-radius:10px!important;background:#202127!important;box-shadow:inset 0 0 0 1px #FFFFFF14!important}
 body.shape807 [data-act^="arapp:open"]>span:first-child svg{stroke:#E6E6EA;stroke-width:1.7;width:26px;height:26px}
 body.shape807 [data-act^="arapp:open"]>span+span{font-weight:500!important;color:#A2A3AC!important;letter-spacing:.01em}
 body.shape807 [data-act="mPrev"],body.shape807 [data-act="mNext"]{background:#202127!important;box-shadow:inset 0 0 0 1px #FFFFFF18!important;color:#F4F4F6!important}
 body.shape807 [data-act="mPlay"]{box-shadow:none!important}
 body.shape807 .dockSlot732{transition:opacity .2s}
 body.shape807 select{background:#202127!important;border:1px solid #FFFFFF1A!important;border-radius:10px!important;color:#F4F4F6!important}
 `;
 document.head.appendChild(css);
 setTimeout(() => safe(render), 0);
 window.Forme807 = { folded, handle, visible, hideNow: () => { shownUntil = 0; safe(handle); } };
})();
