/* 8.09 : ménage des doublons (planche de tri du 9 décembre, points 1 à 16 ; le 17 « Moteur » reste, c'est une vraie page).
   Rien n'est perdu : chaque fonction utile reste accessible à un seul endroit. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const norm = s => String(s).replace(/[’‘]/g, "'").trim();
 const findPage = (cat, sub) => { const c = SETCATS.find(x => norm(x[0]) === norm(cat)); if (!c) return null; const i = c[1].findIndex(s => norm(s[0]) === norm(sub)); return i < 0 ? null : { c, i }; };
 const dropPage = (cat, sub) => { const f = findPage(cat, sub); if (f) f.c[1].splice(f.i, 1); return f; };
 const parse = html => { const d = document.createElement('div'); d.innerHTML = html; return d; };
 const rmBtn = (html, act) => String(html).split(new RegExp('<button data-act="' + act.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"[^>]*>[^<]*</button>')).join('');

 // 8.10 : les raccourcis du bas Radio, Réglages et Musique reviennent (retirés par erreur en 8.09).
 if (!store.get('restore810', false)) {
  for (let i = 0; i < 3; i++) {
   const L = store.get('arApps_' + i, null);
   if (Array.isArray(L)) { const add = ['d:radio', 'd:settings', 'd:music'].filter(k => !L.includes(k)); if (add.length) store.set('arApps_' + i, add.concat(L).slice(0, 6)); }
  }
  store.set('restore810', true);
 }
 // ---------- Migrations faites une seule fois ----------
 if (!store.get('menage809', false)) {
  for (let i = 0; i < 3; i++) {
   // 3 et 4. Accueil : vitesse et météo déjà dans la vue route, heure déjà en haut à droite.
   const c = store.get('home_v2_' + i, null);
   if (c && Array.isArray(c.pages)) { c.pages = c.pages.map(tidyPage); store.set('home_v2_' + i, c); }
  }
  store.set('menage809', true);
 }
 function tidyPage(items) {
  if (!Array.isArray(items)) return items;
  const one = (it, b) => it && it.t === 'w' && Array.isArray(it.b) && it.b.length === 1 && it.b[0] === b;
  const at = (b, x, y, w, h) => items.find(it => one(it, b) && it.x === x && it.y === y && it.w === w && it.h === h);
  // Page 1 d'origine : on enlève les 2 tuiles et on range la colonne de droite.
  const g = at('gpsbox', 0, 0, 6, 6), mu = at('music', 6, 0, 2, 6), rc = at('roadcar', 8, 0, 4, 2), sp = at('speedonly', 8, 2, 2, 2), we = at('weather', 10, 2, 2, 2), ad = at('address', 8, 4, 4, 1), fu = at('fuel', 8, 5, 4, 1);
  if (g && mu && rc && sp && we && ad && fu && items.length === 7) {
   Object.assign(rc, { x: 6, y: 0, w: 6, h: 2 }); Object.assign(mu, { x: 6, y: 2, w: 6, h: 2 });
   Object.assign(ad, { x: 6, y: 4, w: 6, h: 1 }); Object.assign(fu, { x: 6, y: 5, w: 6, h: 1 });
   return [g, mu, rc, ad, fu];
  }
  // Page 2 d'origine : la grande horloge part, le dernier parcours prend sa place.
  const tr = at('track', 0, 4, 3, 2), ck = at('clock', 3, 4, 3, 2);
  if (tr && ck) { tr.w = 6; return items.filter(it => it !== ck); }
  // Accueil modifié à la main : on retire seulement les tuiles en double.
  const road = items.some(it => it.t === 'w' && Array.isArray(it.b) && it.b.some(b => b === 'roadcar' || b === 'carfull'));
  return items.filter(it => !(one(it, 'clock') || (road && (one(it, 'speedonly') || one(it, 'weather')))));
 }

 // Accueil tout neuf (premier lancement, nouveau profil) : déjà rangé.
 if (typeof window.fMigrate === 'function') { const m0 = window.fMigrate; window.fMigrate = function () { const c = m0.apply(this, arguments); if (c && Array.isArray(c.pages)) c.pages = c.pages.map(tidyPage); return c; }; }

 // ---------- 2. Plus de page « toutes les applis » sur l'accueil (bouton Applis de la barre) ----------
 window.noAppsPage809 = true;

 // ---------- 5 à 8. Trajets ----------
 function fixSubs() {
  if (typeof tripSubs !== 'undefined') {
   const t = tripSubs.filter(x => x[0] !== 'tickets');                    // 7. Tickets : bouton dans Pleins
   t.forEach(x => { if (x[0] === 'bilan') x[1] = 'Budget'; });            // 8. un seul « Bilan »
   if (!t.some(x => x[0] === 'mois')) { const k = t.findIndex(x => x[0] === 'stats'); t.splice(k < 0 ? t.length : k + 1, 0, ['mois', 'Mois']); }
   if (t.length !== tripSubs.length || t.some((x, i) => x !== tripSubs[i])) tripSubs.splice(0, tripSubs.length, ...t);
  }
  if (typeof svcSubs !== 'undefined') { const k = svcSubs.findIndex(x => x[0] === 'bilan'); if (k >= 0) svcSubs.splice(k, 1); }
 }
 fixSubs();
 const FUELSUB = ['pleins', 'tickets', 'stations', 'conso'];
 const pt0 = window.pageTrips;
 window.pageTrips = function (p) {
  if (tripSub === 'mois' && typeof pageBilan === 'function') return pageBilan(p);   // 8. km par mois, venu d'Entretien
  let h = String(pt0.apply(this, arguments));
  h = rmBtn(h, 'transfer738:gpx');                                                    // 13. envoi depuis le téléphone : une seule page
  if (tripSub === 'hist') h = h.replace(/<div class="j733-kpis">(?:<div><small>[^<]*<\/small><b>[^<]*<\/b><\/div>)*<\/div>/, ''); // 5. chiffres dans Stats
  if (FUELSUB.includes(tripSub)) {                                                    // 6. Pleins : la barre des trajets ne garde que Période et Conducteur
   h = h.replace(/<button data-act="journey733:settings"[^>]*>[^<]*<\/button>/, '');   // seulement celui de la barre, celui des pleins reste
   if (!/<details class="j733-search" open/.test(h)) h = h.replace(/<details class="j733-search"[\s\S]*?<\/details>/, '');
  }
  if (tripSub === 'pleins') h = h.replace(/(<button data-act="tsub:conso"[^>]*>[^<]*<\/button>)/, '$1' + chipBtn(p, 'tsub:tickets', 'Tickets'));  // 7.
  return h;
 };
 const ps0 = window.pageService;
 window.pageService = function (p) {
  if (svcSub === 'bilan') { svcSub = 'plan'; tab = 'trips'; tripSub = 'mois'; return window.pageTrips(p); }   // bilan du mois automatique
  return ps0.apply(this, arguments);
 };

 // ---------- 9 et 10. Jeux ----------
 if (window.Games751) {
  const s0 = Games751.subs;
  Games751.subs = function () { const l = s0.apply(this, arguments), home = l.find(x => x[0] === 'gsub:home'); return home && home[2] ? [] : [['gsub:home', '‹ Tous les jeux', false]]; };
 }
 const pg0 = window.pageGames;
 if (typeof pg0 === 'function') window.pageGames = function () { return String(pg0.apply(this, arguments)).replace(/<button data-act="gsub:eco"[\s\S]*?<\/button>/, ''); };

 // ---------- 12 à 16. Réglages ----------
 safe(() => {
  // 12. Panneaux : une seule page, chaque panneau une fois (les durées sous leur panneau).
  const A = findPage('GPS et navigation', "Panneaux d'autoroute"), B = findPage('GPS et navigation', "Panneaux dans l'image");
  if (A && B) {
   const fA = A.c[1][A.i][1], fB = B.c[1][B.i][1];
   const title = r => norm((r.querySelector('div>div') || r).textContent);
   A.c[1][A.i] = [A.c[1][A.i][0], p => {
    const a = parse(fA(p)), b = parse(fB(p));
    const rowsA = [...a.querySelectorAll('[data-setting-row]')], rowsB = [...b.querySelectorAll('[data-setting-row]')];
    const move = (from, to, label) => { const r = rowsB.find(x => title(x).startsWith(norm(from))), t = rowsA.find(x => title(x).startsWith(norm(to))); if (!r || !t) return; const tt = r.querySelector('div>div'); if (tt) tt.textContent = label; r.style.paddingLeft = '22px'; t.after(r); };
    move('Panneau de la prochaine station', 'Panneaux de station avec le prix', 'Petit panneau à côté de la vitesse : durée');
    move('Grandes villes et distances', 'Panneau des grandes villes et distances', 'En grand en haut de l’image : durée');
    return a.innerHTML + b.innerHTML;
   }];
   dropPage('GPS et navigation', "Panneaux dans l'image");
  }
  // 13. Depuis le téléphone : thème et contacts rejoignent la page des tickets.
  const T = findPage('Carburant et tickets', 'Transfert depuis le téléphone'), I = findPage('Accueil et affichage', 'Importer thème et contacts');
  if (T && I) {
   const fT = T.c[1][T.i][1], fI = I.c[1][I.i][1];
   T.c[1][T.i] = [T.c[1][T.i][0], p => fT(p) + `<div style="font-size:20px;font-weight:700;margin:22px 0 10px">Thème et contacts</div>` + fI(p)];
   dropPage('Accueil et affichage', 'Importer thème et contacts');
  }
  // 14. Page provisoire de l'écran noir de Waze (réglé en 7.66).
  dropPage('Système', "Rechercher l'affichage");
  // 15. « Fonctions à tester » : seul le secours « Tout couper / Tout remettre » reste, dans l'aide.
  const N = findPage('Système', 'Nouveautés à tester'), H = findPage('Système', 'Aide et visites guidées');
  if (N && H) {
   const fN = N.c[1][N.i][1], fH = H.c[1][H.i][1];
   H.c[1][H.i] = [H.c[1][H.i][0], p => fH(p) + `<div style="margin-top:16px">${safe(() => parse(fN(p)).firstElementChild.outerHTML, '')}</div>`];
   dropPage('Système', 'Nouveautés à tester');
  }
  // 16. Menu usine du poste : rien à faire dans l'appli.
  if (typeof CARAPPS !== 'undefined') { const k = CARAPPS.findIndex(x => /test usine/i.test(x[0])); if (k >= 0) CARAPPS.splice(k, 1); }
 });
 const pset0 = window.pageSettings;
 window.pageSettings = function () {
  let h = String(pset0.apply(this, arguments));
  h = h.replace(/<button data-act="updCheck"[^>]*>Chercher une mise à jour<\/button>/, '');  // 11. « Vérifier maintenant » suffit
  return h.split('Tickets depuis le téléphone').join('Envoyer depuis le téléphone');
 };

 const r0 = window.render;
 window.render = function () { safe(fixSubs); return r0.apply(this, arguments); };
 // Micro de l'assistant : seulement dans les grandes vues route (sur la petite il tombait sous l'encadré « à découvrir »).
 setInterval(() => safe(() => document.querySelectorAll('#screen [data-roadbox] .asMic').forEach(m => { const h = m.parentElement.offsetHeight; m.style.display = h && h < 240 ? 'none' : 'flex'; })), 1000);
 window.Menage809 = { tidyPage };
 setTimeout(() => safe(render), 0);
})();
