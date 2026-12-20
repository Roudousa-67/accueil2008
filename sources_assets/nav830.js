/* 8.30 : nouveau rangement. 5 onglets (Accueil, Route, Voiture, Loisirs, Outils).
   Chaque onglet montre de grandes tuiles : les mini-applis. Une mini-appli s'ouvre en plein écran avec la même barre
   partout : « ‹ Onglet », son nom, ses sous-onglets. Retoucher l'onglet ou la touche retour ramène aux tuiles.
   Les pages existantes ne changent pas : on les range, on ne les réécrit pas. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const e = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
 if (typeof TABS === 'undefined') return;
 const G = [['route', 'Route'], ['car', 'Voiture'], ['fun', 'Loisirs'], ['tools', 'Outils']];
 const GN = Object.fromEntries(G);
 const AP = () => window.Applis818;
 const asub = () => safe(() => AP().S.sub, 'home');
 const ts = () => safe(() => tripSub, '');
 const enabled = k => safe(() => AP().subs().some(x => x[0] === k), false);
 const inApp = k => typeof tab !== 'undefined' && tab === 'outils' && asub() === k;
 const T = (...k) => typeof tab !== 'undefined' && k.includes(tab);
 const tripOther = ['pleins', 'stations', 'voyages'];
 // [clé, onglet, icône, nom, sous-titre, sous-onglets [[nom, action(s), actif()]], visible()]
 const A = [
  ['stations', 'route', '⛽', 'Stations', 'Prix autour de toi, carte toujours affichée', [['Stations', 'tsub:stations', () => T('trips') && ts() === 'stations']]],
  ['autour', 'route', '📍', 'Autour de moi', 'Cherche un lieu : carte géante, filtres, meilleur résultat', [['Autour de moi', 'asub818:autour', () => inApp('autour') || inApp('activites')]], () => enabled('autour') || enabled('activites')],
  ['tram', 'route', '🚊', 'Tram et bus', 'Lignes, arrêts, prochains passages', [['Tram et bus', 'asub818:lignes', () => inApp('lignes')]], () => enabled('lignes')],
  ['voyages', 'route', '🧳', 'Voyages', 'Prix de péage, pauses, mes voyages', [['Prix de péage', 'asub818:depart', () => inApp('depart')], ['Mes voyages', 'tsub:voyages', () => T('trips') && ts() === 'voyages']]],
  ['entretien', 'car', '🔧', 'Entretien', 'Plan constructeur, carnet, moteur', 'svc'],
  ['trajets', 'car', '📒', 'Trajets', 'Historique, stats, budget, éco', 'trips'],
  ['pleins', 'car', '⛽', 'Pleins', 'Conso, graphiques, tickets', [['Pleins', 'tsub:pleins', () => T('trips') && ts() === 'pleins']]],
  ['papiers', 'car', '🪪', 'Papiers', 'Papiers, garanties, documents, revente', [['Papiers', 'asub818:papiers', () => inApp('papiers')], ['Garanties', 'asub818:garanties', () => inApp('garanties')], ['Documents', 'asub818:docs', () => inApp('docs')], ['Revente', 'asub818:revente', () => inApp('revente')]]],
  ['notice', 'car', '📘', 'Notice de la 2008', 'Le manuel en PDF', [['Notice', 'asub818:notice', () => inApp('notice')]], () => enabled('notice')],
  ['schema', 'car', '🚗', 'Schéma de la voiture', 'Historique par partie', [['Schéma', 'asub818:schema', () => inApp('schema')]], () => enabled('schema')],
  ['tv', 'fun', '📺', 'Télé', 'Ton IPTV : direct, films, séries', [['Télé', 'tab:tv', () => T('tv')]], () => TABS0.some(t => t[0] === 'tv')],
  ['radio', 'fun', '📻', 'Radios', 'France et Turquie seulement, favoris', [['Radios', 'asub818:radio', () => inApp('radio')]], () => enabled('radio')],
  ['jeux', 'fun', '🎮', 'Jeux', 'Quiz, plaques, blind test, téléphones', [['Jeux', 'tab:games', () => T('games')]], () => TABS0.some(t => t[0] === 'games')],
  ['dashcam', 'fun', '🎥', 'Dashcam', 'Avant / arrière, Wi-Fi, vidéos de la carte', [['Dashcam', 'asub818:dashcam', () => inApp('dashcam')]], () => enabled('dashcam')],
  ['notes', 'tools', '📝', 'Notes', 'Écrites ici ou sur le téléphone', [['Notes', 'asub818:notes', () => inApp('notes')]], () => enabled('notes')],
  ['courses', 'tools', '🛒', 'Liste de courses', '', [['Courses', 'asub818:courses', () => inApp('courses')]], () => enabled('courses')],
  ['wifi', 'tools', '📶', 'Wi-Fi passagers', 'Un QR à scanner', [['Wi-Fi', 'asub818:wifi', () => inApp('wifi')]], () => enabled('wifi')],
  ['debit', 'tools', '📡', 'Test de débit 4G', 'En 10 secondes', [['Test 4G', 'asub818:debit', () => inApp('debit')]], () => enabled('debit')],
  ['trains', 'tools', '🚆', 'Prochains trains', 'Ta gare favorite', [['Trains', 'asub818:trains', () => inApp('trains')]], () => enabled('trains')],
  ['vol', 'tools', '✈️', 'Suivi d’un vol', 'Aller chercher quelqu’un', [['Vol', 'asub818:vol', () => inApp('vol')]], () => enabled('vol')]
 ];
 const TABS0 = TABS.slice();
 // Applis ajoutées plus tard par d'autres fichiers : rangées toutes seules dans Outils.
 const known = () => new Set(A.flatMap(a => subsOf(a).map(s => String(s[1]).replace(/^asub818:/, ''))));
 function extra() { const K = known(); return safe(() => AP().subs(), []).filter(([k]) => !K.has(k) && !['tv', 'activites', 'livres', 'webcams', 'sorties'].includes(k)).map(([k, n]) => ['x_' + k, 'tools', '🧩', n, '', [[n, 'asub818:' + k, () => inApp(k)]]]); }
 function subsOf(a) {
  if (a[5] === 'svc') return safe(() => svcSubs.map(([k, l]) => [l, 'ssub:' + k, () => T('service') && svcSub === k]), [['Entretien', 'tab:service', () => T('service')]]);
  if (a[5] === 'trips') return safe(() => tripSubs.filter(([k]) => !tripOther.includes(k)).map(([k, l]) => [l, 'tsub:' + k, () => (T('trips') && ts() === k) || (k === 'eco' && T('eco'))]), [['Trajets', 'tsub:hist', () => T('trips')]]);
  return a[5];
 }
 const all = () => A.filter(a => !a[6] || safe(a[6], true)).concat(extra());
 /* 8.48 (demande Roudousa, points 1 et 2 sur la capture Voiture) :
    les tuiles « Notice de la 2008 » et « Schéma de la voiture » sont
    enlevées de la page Voiture seulement. Leurs définitions restent
    dans A : fonctions, données et accès par la recherche inchangés,
    et extra() ne les recrée pas en doublon dans Outils. */
 const sansTuileVoiture = new Set(['notice', 'schema']);
 const appsOf = g => all().filter(a => a[1] === g && !(g === 'car' && sansTuileVoiture.has(a[0])));
 // la mini-appli affichée, devinée d'après l'écran (marche aussi quand on arrive par la recherche ou un raccourci)
 function current() {
  if (typeof tab === 'undefined' || tab === 'home' || GN[tab]) return null;
  if (T('trips', 'eco', 'tracks')) { const k = ts(); return all().find(a => a[0] === (k === 'stations' ? 'stations' : k === 'pleins' ? 'pleins' : k === 'voyages' ? 'voyages' : 'trajets')) || null; }
  return all().find(a => subsOf(a).some(s => safe(s[2], false))) || null;
 }
 const groupOf = () => { if (typeof tab === 'undefined') return 'home'; if (tab === 'home' || GN[tab]) return tab; const c = current(); return c ? c[1] : tab === 'outils' ? 'tools' : 'home'; };
 const run = s => String(s).split('|').forEach(x => act(x));
 function open(k) { const a = all().find(x => x[0] === k); if (!a) return; const s = subsOf(a); if (s.length) run(s[0][1]); }
 function bar(p) {
  const a = current(); if (!a) return '';
  const S = subsOf(a), g = a[1];
  const chip = (s, on) => `<button data-act="nav830:sub:${e(a[0])}:${S.indexOf(s)}" style="height:44px;padding:0 14px;border-radius:12px;font-size:15px;font-weight:700;white-space:nowrap;flex:none;background:${on ? p.acc : p.card2};color:${on ? p.onAcc || '#fff' : p.txt}">${e(s[0])}</button>`;
  /* Télé : une seule ligne droite tout en haut (demande de Roudousa) —
     ‹ Loisirs · 📺 Télé · Direct · Favoris · Films · Séries · Rechercher · ⚙
     côte à côte, pour ne pas perdre d'espace en hauteur. La rangée qui était
     en dessous dans la page Télé est supprimée (tv822.js ne la rend plus) ;
     l'espace gagné va au lecteur et aux listes. Boutons toujours grands,
     lisibles et touchables, aucun débordement : ils se partagent la largeur. */
  if (a[0] === 'tv' && safe(() => !!window.Tv822 && Tv822.lists().length, false)) {
   const sec = safe(() => Tv822.V.sec, 'live');
   const gearOn = ['gear', 'hidden', 'lists', 'home'].includes(sec) || safe(() => !!Tv822.V.edit, false);
   const tb = (act, label, on, flex) => `<button data-act="${act}" style="flex:${flex || 1};min-width:0;height:58px;padding:4px 6px;border-radius:14px;font-size:21px;font-weight:900;background:${on ? p.acc : p.card2};color:${on ? '#fff' : p.txt};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${label}</button>`;
   return `<div class="nav830-bar tvtop830" data-nav830="tv" style="display:flex;align-items:center;gap:8px;flex:none;min-width:0">
   <button data-act="nav830:grp:${g}" style="height:58px;padding:0 14px;border-radius:14px;font-size:17px;font-weight:800;flex:none;background:${p.card2};color:${p.txt};white-space:nowrap">‹ ${e(GN[g])}</button>
   <b class="nav830-title" style="font-size:22px;white-space:nowrap;margin:0 4px 0 2px;flex:none">${a[2]} ${e(a[3])}</b>${tb('tv822:sec:live', '📺 Direct', sec === 'live')}${tb('tv822:sec:fav', '★ Favoris', sec === 'fav')}${tb('tv822:sec:vod', '🎬 Films', sec === 'vod')}${tb('tv822:sec:series', '🍿 Séries', sec === 'series')}${tb('tv822:sec:search', '🔎 Rechercher', sec === 'search', 1.15)}${tb('tv822:sec:gear', '<svg data-tv853-gear="1" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" style="display:block;margin:auto" fill="currentColor"><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(0 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(45 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(90 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(135 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(180 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(225 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(270 12 12)"/><rect x="10.7" y="1.8" width="2.6" height="4.2" rx=".7" transform="rotate(315 12 12)"/><circle cx="12" cy="12" r="6.4"/><circle cx="12" cy="12" r="2.7" fill="#202938"/></svg>', gearOn, .5)}</div>`;
  }
  /* Dashcam (8.35, demande Roudousa : « remonte encore les informations
     en haut pour pas laisser de vide ») : une seule ligne collée sous
     l'en-tête — ‹ Loisirs · titre · état de connexion · Vidéos de la
     carte · Télécharger en petit · ⏏ Déconnexion · ⚙ Paramètres. La page Dashcam ne
     rend plus sa propre rangée du haut : la caméra commence juste sous
     cette ligne et prend toute la hauteur jusqu'en bas. */
  if (a[0] === 'dashcam') {
   const V = safe(() => window.Dashcam833.V, null) || {};
   const live = !V.view || V.view === 'live';
   const chip = { ok: ['#123d2a', '#5DCAA5', '✓ Connectée en Wi-Fi'], ko: ['#3d1712', '#F08070', '✕ Non connectée'],
    checking: [p.card2, p.txt, '⏳ Connexion…'], off: ['#12304d', '#7dd3fc', '⏏ Déconnectée'] }[V.status] || [p.card2, p.mut, '○ À tester'];
   const db = (act, label, main, style) => `<button data-act="${act}" style="flex:none;border-radius:13px;font-weight:800;white-space:nowrap;${main ? `background:${p.acc};color:${p.onAcc}` : `background:${p.card2};color:${p.txt}`};${style}">${label}</button>`;
   /* 8.35 : ⏏ Déconnexion bien visible en rouge (libérer Bluetooth/4G des
      interférences du Wi-Fi dashcam) + ⚙ Paramètres en grand (roue dentée),
      toujours visibles dans la ligne du haut, sur tous les écrans Dashcam.
      Déconnectée : le bouton devient « Se reconnecter » en vert. */
   const disco = V.status === 'off'
    ? `<button data-act="dc833:reconnect" style="flex:none;height:52px;padding:0 16px;border-radius:13px;background:#2fbf71;color:#06281a;font-size:17.5px;font-weight:900;white-space:nowrap">📶 Se reconnecter</button>`
    : `<button data-act="dc833:disconnect" style="flex:none;height:52px;padding:0 16px;border-radius:13px;background:#b91c1c;color:#fff;font-size:17.5px;font-weight:900;white-space:nowrap">⏏ Déconnexion</button>`;
   const gear = `<button data-act="dc833:view:wifi" aria-label="Paramètres Dashcam" style="flex:none;height:52px;padding:0 16px;border-radius:13px;background:${V.view === 'wifi' ? p.acc : p.card2};color:${V.view === 'wifi' ? p.onAcc : p.txt};font-size:17.5px;font-weight:900;white-space:nowrap">⚙ Paramètres</button>`;
   return `<div class="nav830-bar dctop835" data-nav830="dashcam" style="display:flex;align-items:center;gap:8px;flex:none;min-width:0;height:52px">
   <button data-act="nav830:grp:${g}" style="height:52px;padding:0 14px;border-radius:13px;font-size:16px;font-weight:800;flex:none;background:${p.card2};color:${p.txt};white-space:nowrap">‹ ${e(GN[g])}</button>
   <b class="nav830-title" style="font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto">🎥 Dashcam${live ? ' — ' + (V.main === 'rear' ? 'Arrière' : 'Avant') + ' en grand' : ''}</b>
   <button data-act="dc833:wifipop" style="flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;padding:7px 13px;border-radius:999px;background:${chip[0]};color:${chip[1]};font-size:15.5px;font-weight:800;white-space:nowrap">${chip[2]}</button>
   <span style="flex:1;min-width:0"></span>${live
    ? db('dc833:view:sd', '🗂️ Vidéos de la carte', true, 'height:52px;padding:0 16px;font-size:18.5px')
    + db('dc833:view:sd', '⬇ Télécharger', false, 'height:40px;padding:0 11px;font-size:14.5px') : ''}${disco}${gear}</div>`;
  }
  return `<div class="nav830-bar" data-nav830="${e(a[0])}" style="display:flex;align-items:center;gap:8px;flex:none;min-width:0;overflow-x:auto;scrollbar-width:none">
   <button data-act="nav830:grp:${g}" style="height:46px;padding:0 14px;border-radius:12px;font-size:16px;font-weight:800;flex:none;background:${p.card2};color:${p.txt}">‹ ${e(GN[g])}</button>
   <b class="nav830-title" style="font-size:20px;white-space:nowrap;margin:0 8px 0 4px;flex:none">${a[2]} ${e(a[3])}</b>${S.length > 1 ? S.map(s => chip(s, safe(s[2], false))).join('') : ''}</div>${a[0] === 'stations' ? '<style>.j733>.j733-toolbar,.j733 .j733-actions{display:none!important}</style>' : ''}`;
 }
 function page(p) {
  const g = tab, L = appsOf(g);
  /* 8.50 (choix Roudousa) : Route = affichage 4 « Stations héros »
     définitif, Voiture = affichage 2 « Voiture héros » définitif
     (affichages850.js). Les tuiles ouvrent les vraies pages. */
  if (g === 'route' && window.Affichages850) return pageFrame(p, Affichages850.routePage(p));
  if (g === 'car' && window.Affichages850 && Affichages850.voiturePage) return pageFrame(p, Affichages850.voiturePage(p));
  const tile = a => `<button class="nav830-tile" data-act="nav830:open:${e(a[0])}" style="background:${p.card};border-radius:${Math.max(12, p.r || 16)}px;padding:18px 18px 16px;text-align:left;color:${p.txt};min-height:150px;display:flex;flex-direction:column;justify-content:space-between;min-width:0"><span class="nav830-tile-ic" style="font-size:42px;line-height:1">${a[2]}</span><span style="min-width:0"><b class="nav830-tile-name" style="display:block;font-size:21px;line-height:1.2">${e(a[3])}</b><span class="nav830-tile-sub" style="display:block;color:${p.mut};font-size:14px;line-height:1.3;margin-top:3px">${e(a[4] || '')}</span></span></button>`;
  const player = safe(() => AP().playerBar(p), '');
  /* 8.34 : Loisirs tient sur UNE seule ligne en haut — Télé, Radios, Jeux
     et Dashcam alignées, même hauteur, même sur écran étroit (avant, le
     passage en 3 colonnes faisait tomber Dashcam seule en dessous et
     perdait toute une rangée d'espace). La classe nav830-tiles-fun force
     les 4 colonnes dans le CSS de l'index, par-dessus la règle étroite. */
  const fun = g === 'fun';
  return pageFrame(p, `<div class="scroll nav830-scroll" style="overflow:auto;min-height:0;padding:2px 2px 16px">${fun ? player : ''}<div class="nav830-tiles${fun ? ' nav830-tiles-fun' : ''}" data-nav830-group="${e(g)}" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;align-items:start">${L.map(tile).join('')}</div></div>`);
 }
 // Onglets : on remplace la liste (les anciens onglets restent ouvrables par leurs actions)
 TABS.splice(0, TABS.length, ['home', 'Accueil'], ...G);
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string') {
   if (a.startsWith('nav830:')) {
    const [, op, x, y] = a.split(':');
    if (op === 'open') { open(x); return; }
    if (op === 'grp') { tab = x; render(); return; }
    if (op === 'sub') { const ap = all().find(z => z[0] === x), s = ap && subsOf(ap)[+y]; if (s) run(s[1]); return; }
    return;
   }
   if (a === 'tab:outils') { tab = 'tools'; render(); return; }   // anciens raccourcis vers « Applis »
  }
  return act0.apply(this, arguments);
 };
 const bk0 = window.onBackKey;
 window.onBackKey = function () {
  if (safe(() => document.querySelector('#drawer.on,#settings.on'), null)) return bk0 && bk0.apply(this, arguments);
  const c = current();
  if (c && c[0] === 'tv' && safe(() => Tv822.V.full, false)) { act('tv822:fullx'); return; }
  if (c && c[0] === 'tv' && safe(() => Tv822.V.sec !== 'home' && !!Tv822.lists().length, false)) { act('tv822:sec:home'); return; }
  if (c) { tab = c[1]; render(); return; }
  return bk0 && bk0.apply(this, arguments);
 };
 window.Nav830 = { G, A, all, appsOf, sansTuileVoiture, current, groupOf, bar, page, open, has: t => !!GN[t], subsOf };
})();
