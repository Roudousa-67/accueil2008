/* 8.37 : démarrage rapide sur le K706 (Android 10).
   Mesure : 152 scripts, ~3,6 Mo de JavaScript parsés avant le premier
   affichage. Les gros modules de pages qu'on n'ouvre pas au démarrage
   (Télé IPTV, Jeux, Stations, Autour de moi, Tram et bus, Voyages,
   Entretien, Dashcam : ~800 Ko) ne sont plus dans le chemin critique :
   index.html les déclare en data-perf837, l'Accueil s'affiche d'abord,
   puis ils se chargent un par un, dans leur ordre d'origine, pendant les
   temps morts. Aucune fonction perdue : si tu touches une de ces pages
   avant la fin du chargement, le chargement passe en priorité et ton
   toucher est rejoué dès que le module est prêt. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const t0 = safe(() => performance.now(), Date.now());
 const queue = Array.prototype.slice.call(document.querySelectorAll('script[data-perf837]'))
  .map(el => el.getAttribute('data-perf837')).filter(Boolean);
 const total = queue.length;
 let loaded = 0, loading = false, firstPaintAt = null, doneAt = null;
 const waiters = [];
 /* Préfixes d'actions des modules différés : toucher = chargement prioritaire. */
 const PREFIXES = ['tv822:', 'dc833:', 'dashcam', 'st830:', 'stations', 'am830:', 'autour', 'tb830:', 'tram', 'vy830:', 'voyage', 'ent830:', 'entretien', 'jeux', 'g:', 'cmp:', 'iptv'];
 const concerne = (a) => typeof a === 'string' && PREFIXES.some(p => a.indexOf(p) === 0);

 const loadOne = (src) => new Promise((resolve) => {
  const s = document.createElement('script');
  s.src = src;
  s.onload = () => resolve(true);
  s.onerror = () => resolve(false);
  document.body.appendChild(s);
 });
 const loadAll = () => {
  if (loading) return loading;
  loading = (async () => {
   while (queue.length) {
    const src = queue.shift();
    await loadOne(src); /* ordre d'origine préservé, un par un */
    loaded++;
   }
   doneAt = safe(() => performance.now(), Date.now());
   window.__perf837 = { total, loaded, firstPaintAt, doneAt, deferredMs: Math.round(doneAt - t0) };
   waiters.splice(0).forEach(fn => safe(fn));
   /* Les modules différés ajoutent réglages et pages : re-rendre une fois,
      seulement si on est encore sur l'Accueil ou les Paramètres. */
   safe(() => { if (typeof render === 'function' && (typeof tab === 'undefined' || tab === 'home' || tab === 'settings')) render(); });
   return true;
  })();
  return loading;
 };
 const whenReady = (fn) => { if (!queue.length && !loading) return safe(fn); waiters.push(fn); loadAll(); };

 safe(() => {
  const act0 = window.act;
  if (typeof act0 === 'function' && !act0.__perf837) {
   const wrapped = function (a, long) {
    if ((queue.length || loading) && concerne(a)) {
     safe(() => { if (typeof toast === 'function') toast('Chargement de la page…'); });
     whenReady(() => safe(() => window.act(a, long)));
     return;
    }
    return act0.apply(this, arguments);
   };
   wrapped.__perf837 = true;
   window.act = wrapped;
  }
 });

 /* Premier affichage d'abord, chargement différé ensuite en temps mort. */
 const start = () => {
  firstPaintAt = safe(() => performance.now(), Date.now());
  window.__perf837 = { total, loaded, firstPaintAt, doneAt: null };
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 350));
  idle(() => loadAll(), { timeout: 2500 });
 };
 if (document.readyState === 'complete') requestAnimationFrame(start);
 else window.addEventListener('load', () => requestAnimationFrame(start));
 /* Filet : même si load tarde (réseau), les modules arrivent. */
 setTimeout(() => { if (!loading) loadAll(); }, 6000);
 window.Perf837 = { loadAll, whenReady, pending: () => queue.slice(), info: () => window.__perf837 || null };
})();
