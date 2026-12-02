/* 7.95 : panneau de limitation seulement quand on dépasse.
   - Vitesse respectée (ou limite inconnue) : pas de panneau, compteur blanc normal.
   - Au-dessus de la limite (+ la marge réglée dans Alerte de vitesse, 3 km/h par défaut) : le compteur passe en
     rouge et clignote, et le panneau de la limitation apparaît (il clignote aussi) : c'est la vitesse à reprendre.
   Réglage : GPS et navigation › Alerte de vitesse › « Panneau de limitation » (Seulement si je dépasse / Toujours). */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('speed795', 'Panneau de limitation seulement si je dépasse', 'Compteur rouge qui clignote et panneau de la limitation seulement au-dessus de la limite.', '7.95');
 const on = () => (!window.Try750 || Try750.on('speed795')) && store.get('limitShow795', 'over') === 'over';
 const tol = () => safe(() => SPA.tol(), 3);
 const CSS = `html[data-spd795="ok"] #screen [data-show="limit"]{display:none!important}
 html[data-spd795="over"] #screen [data-show="limit"]{display:flex!important;animation:blink795 .9s ease-in-out infinite;box-shadow:0 0 0 4px #ff3b30,0 0 18px #ff3b30!important}
 html[data-spd795="over"] #screen [data-k="speed"]{color:#ff3b30!important;animation:blink795 .9s ease-in-out infinite;text-shadow:0 0 14px #ff3b3088}
 html[data-spd795="ok"] #screen [data-k="speed"]{color:#ffffff}
 @keyframes blink795{0%,100%{opacity:1}50%{opacity:.25}}`;
 const st = document.createElement('style'); st.id = 'css795'; st.textContent = CSS; document.head.appendChild(st);
 const S = { over: false, lim: 0, v: 0 };
 function check() {
  const root = document.documentElement;
  if (!on()) { if (root.dataset.spd795) delete root.dataset.spd795; S.over = false; return; }
  const s = safe(() => curSpeed(), null), v = s && Number.isFinite(s.v) ? s.v : 0, lim = typeof limit === 'number' && limit > 0 ? limit : 0;
  // Petite hystérésis : on sort de l'alerte 1 km/h sous le seuil, pour ne pas clignoter autour de la limite.
  const seuil = lim + tol(), over = lim > 0 && (S.over ? v > seuil - 1 : v > seuil);
  S.over = over; S.lim = lim; S.v = v;
  const want = over ? 'over' : 'ok'; if (root.dataset.spd795 !== want) root.dataset.spd795 = want;
  if (over) document.querySelectorAll('#screen [data-show="limit"] [data-k="limit"]').forEach(e => { if (e.textContent !== String(lim)) e.textContent = String(lim); });   // la vitesse à reprendre
 }
 setInterval(check, 300);
 const p0 = window.paint; window.paint = function () { const r = p0.apply(this, arguments); safe(check); return r; };

 // ---------- Réglage : GPS et navigation › Alerte de vitesse ----------
 function row(p) {
  const v = store.get('limitShow795', 'over');
  return setRow(p, 'Panneau de limitation', 'Seulement si je dépasse : pas de panneau tant que tu respectes la limite ; au-dessus, compteur rouge qui clignote et panneau de la limitation. Toujours : le panneau reste affiché.', chipBtn(p, 's795:over', 'Seulement si je dépasse', v === 'over') + chipBtn(p, 's795:always', 'Toujours', v === 'always'));
 }
 function install() {
  const c = SETCATS.find(x => x[0] === 'GPS et navigation'), i = c ? c[1].findIndex(s => s[0] === 'Alerte de vitesse') : -1; if (i < 0) return;
  const f0 = c[1][i][1]; if (f0.__s795) return;
  const f = p => row(p) + safe(() => f0(p), ''); f.__s795 = true; c[1][i] = ['Alerte de vitesse', f];
 }
 install();
 const act0 = window.act;
 window.act = function (a) {
  if (a === 's795:over' || a === 's795:always') { store.set('limitShow795', a.slice(5)); check(); render(); return; }
  const r = act0.apply(this, arguments);
  if (typeof a === 'string' && a.startsWith('try750:')) { safe(install); safe(check); }
  return r;
 };
 window.Speed795 = { S, check };
})();
