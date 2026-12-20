/* 8.50 : IPTV ouverture instantanée.
   Coquille + dernière liste (catégories et premiers éléments par
   type, plafonnés pour le stockage) affichées tout de suite depuis
   le cache local, puis rafraîchissement progressif en arrière-plan :
   Direct d'abord, Films puis Séries en temps idle, logos en lazy
   (déjà dans tv822), programmes par lots de 3 (déjà dans tv822).
   L'écran n'est jamais bloqué par « Chargement… » quand un cache
   existe : l'indicateur discret en bas à droite suffit. Sans cache,
   comportement d'origine inchangé. Aucune donnée de compte dans le
   cache (ni serveur, ni identifiant, ni mot de passe). */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const CAP = { live: 2500, vod: 1200, series: 800 };
 const stats = { cacheMs: null, injectMs: null, refreshMs: {}, items: {} };
 let refreshing = {}, indicator = null, wrapped = false;

 const slim = (x) => ({ k: x.k, t: x.t, id: x.id, name: x.name, logo: x.logo || '', cat: x.cat, ext: x.ext || '', epg: x.epg || '', url: x.url || '' });
 function snapshot(D) {
  const out = { at: Date.now(), cats: {}, items: {} };
  ['live', 'vod', 'series'].forEach((t) => {
   out.cats[t] = (D.cats[t] || []).slice(0, 600);
   out.items[t] = (D.items[t] || []).slice(0, CAP[t]).map(slim);
  });
  return out;
 }
 function inject(D, cache) {
  if (!D || !cache) return false;
  let any = false;
  ['live', 'vod', 'series'].forEach((t) => {
   if (!D.items[t] && cache.items && cache.items[t] && cache.items[t].length) {
    D.items[t] = cache.items[t]; D.cats[t] = cache.cats[t] || []; any = true;
   }
  });
  return any;
 }
 const cacheKey = (TV) => 'tvCache850_' + safe(() => (TV.curList() || {}).id || 'defaut', 'defaut');
 function readCache(TV) {
  const t0 = safe(() => performance.now(), Date.now());
  const c = safe(() => store.get(cacheKey(TV), null), null);
  stats.cacheMs = Math.round(safe(() => performance.now(), Date.now()) - t0);
  return c;
 }
 function saveCache(TV) {
  safe(() => store.set(cacheKey(TV), snapshot(TV.D)));
 }
 function paintIndicator(on, txt) {
  if (!document.body) return;
  if (!indicator) {
   indicator = document.createElement('div');
   indicator.id = 'iptv850ind';
   indicator.style.cssText = 'position:fixed;right:18px;bottom:96px;z-index:9300;background:rgba(10,16,28,.82);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:8px 14px;font:650 14px Inter,system-ui,sans-serif;display:none;pointer-events:none';
   document.body.appendChild(indicator);
  }
  indicator.textContent = txt || '↻ Mise à jour de la liste…';
  indicator.style.display = on ? 'block' : 'none';
 }
 const idle = (fn, ms) => safe(() => (window.requestIdleCallback
  ? requestIdleCallback(fn, { timeout: ms || 3000 }) : setTimeout(fn, ms || 800)), setTimeout(fn, 800));

 function refresh(TV, t, force) {
  if (refreshing[t]) return refreshing[t];
  const t0 = safe(() => performance.now(), Date.now());
  paintIndicator(true, '↻ Mise à jour ' + ({ live: 'Direct', vod: 'Films', series: 'Séries' }[t] || '') + '…');
  refreshing[t] = Promise.resolve(safe(() => TV.load(t, !!force), null))
   .catch(() => {})
   .then(() => {
    stats.refreshMs[t] = Math.round(safe(() => performance.now(), Date.now()) - t0);
    stats.items[t] = (TV.D.items[t] || []).length;
    refreshing[t] = null;
    saveCache(TV);
    if (!Object.keys(refreshing).some((k) => refreshing[k])) paintIndicator(false);
    if (typeof tab !== 'undefined' && tab === 'tv') safe(() => render());
   });
  // Ne jamais bloquer l'écran sur le cache : le drapeau busy de
  // tv822 affiche « Chargement… » plein écran, on le retire dès
  // qu'un cache est affiché (le chargement continue derrière).
  if (TV.D.items[t] && TV.D.items[t].length) TV.D.busy[t] = false;
  return refreshing[t];
 }
 function progressive(TV) {
  refresh(TV, 'live', true).then(() => idle(() => {
   refresh(TV, 'vod', false).then(() => idle(() => refresh(TV, 'series', false), 2500));
  }, 2500));
 }

 function wrap(TV) {
  if (wrapped || !TV || !TV.D) return;
  wrapped = true;
  const t0 = safe(() => performance.now(), Date.now());
  const had = inject(TV.D, readCache(TV));
  stats.injectMs = Math.round(safe(() => performance.now(), Date.now()) - t0);
  // Pendant un rafraîchissement avec cache affiché, render() ne doit
  // pas retomber sur l'écran « Chargement… » de tv822.
  const r0 = window.render;
  if (typeof r0 === 'function') {
   window.render = function () {
    ['live', 'vod', 'series'].forEach((t) => {
     if (refreshing[t] && TV.D.items[t] && TV.D.items[t].length) TV.D.busy[t] = false;
    });
    return r0.apply(this, arguments);
   };
  }
  // Sauvegarde du cache quand un chargement interne se termine
  // (les appels internes de tv822 ne passent pas par Tv822.load).
  let wasBusy = {};
  setInterval(() => {
   ['live', 'vod', 'series'].forEach((t) => {
    if (wasBusy[t] && !TV.D.busy[t] && TV.D.items[t]) saveCache(TV);
    wasBusy[t] = !!TV.D.busy[t];
   });
  }, 1500);
  // Préchargement progressif en arrière-plan, après le démarrage :
  // à l'ouverture de la TV, la coquille et la liste sont déjà là.
  idle(() => progressive(TV), had ? 4000 : 1500);
 }

 // tv822 est chargé en différé (perf837) : attendre son arrivée.
 const timer = setInterval(() => {
  if (window.Tv822 && window.Tv822.D) { clearInterval(timer); wrap(window.Tv822); }
 }, 400);
 setTimeout(() => clearInterval(timer), 60000);

 window.IptvRapide850 = { stats, snapshot, inject, CAP, refresh: () => window.Tv822 && progressive(window.Tv822) };
})();
