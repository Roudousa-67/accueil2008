/* OpenStreetMap (Overpass) robuste sur autoradio / 4G.
   Constat du 15/12/2026 (photo autoradio 8.31, recherche « glace » = 0 lieu
   en 4G, et stations sans enseigne) : les serveurs Overpass publics tombent
   ou saturent tour à tour (overpass-api.de en 502, miroirs en page d'erreur
   XML « base OSM absente »). L'ancien code essayait les miroirs l'un après
   l'autre avec le délai TOTAL de l'appelant pour chacun : le délai global
   coupait avant même d'atteindre les miroirs de secours.
   Ici : le délai de l'appelant est un BUDGET total partagé entre les
   miroirs (chacun reçoit sa part, bornée), une réponse non-JSON ou sans
   liste d'éléments est un échec immédiat qui passe au miroir suivant, et le
   miroir qui a répondu est gardé 15 min. Si tout échoue, l'erreur remonte :
   c'est à l'écran de proposer son repli (Nominatim, cache, Google). */
(() => {
 'use strict';
 const MAIN = 'https://overpass-api.de/api/interpreter';
 const MIRRORS = [MAIN,
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.nchc.org.tw/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter'];
 const M = { good: 0, at: 0, fails: 0, last: '', tries: [] };
 const g0 = window.getJSON;
 if (typeof g0 !== 'function') return;
 window.getJSON = async function (url, timeout) {
  if (typeof url !== 'string' || url.indexOf(MAIN) !== 0) return g0.apply(this, arguments);
  const rest = url.slice(MAIN.length);
  const budget = Math.max(8000, Math.min(60000, Number(timeout) || 30000));
  const deadline = Date.now() + budget;
  const start = Date.now() - M.at < 15 * 60000 ? M.good : 0;
  let err = null;
  M.tries = [];
  for (let k = 0; k < MIRRORS.length; k++) {
   const i = (start + k) % MIRRORS.length;
   const left = deadline - Date.now();
   if (left < 2500 && k > 0) break;
   // Part du budget restant pour ce miroir : un serveur qui pend ne mange
   // plus tout le délai, les secours sont vraiment essayés.
   const per = Math.max(3500, Math.min(16000, Math.floor(left / (MIRRORS.length - k))));
   const t0 = Date.now();
   try {
    const j = await g0.call(this, MIRRORS[i] + rest, per);
    if (!j || !Array.isArray(j.elements)) throw Error('réponse Overpass illisible');
    if (j.remark && /runtime error|too many|timeout|rate_limited/i.test(j.remark) && !j.elements.length) throw Error(j.remark);
    M.tries.push({ mirror: MIRRORS[i], ms: Date.now() - t0, ok: true });
    M.good = i; M.at = Date.now(); M.last = MIRRORS[i];
    return j;
   } catch (e) {
    err = e; M.fails++;
    M.tries.push({ mirror: MIRRORS[i], ms: Date.now() - t0, ok: false, err: String(e && e.message || e).slice(0, 90) });
   }
  }
  throw err || Error('OpenStreetMap indisponible');
 };
 window.Osm761 = { M, MIRRORS };
})();
