/* 8.42 : regroupements des Réglages validés par Roudousa (18 rubriques -> 12,
   propositions P1 à P18 de l'audit). Affichage seulement : aucune fonction,
   aucun réglage et aucune donnée ne sont supprimés. Les pages fusionnées
   (Confort de lecture, Météo devant toi, Guide du coin, Cartes hors ligne)
   voient leurs lignes déplacées dans leur page famille, puis la page vide
   est retirée de la liste ; la recherche retrouve chaque ligne à son nouvel
   endroit (l'index est reconstruit). Doublons d'affichage retirés : la page
   « Barre du haut forcée » n'existe plus qu'une fois (GPS et Waze), les
   blocs barre/cadran/diagnostic quittent Thèmes et couleurs, l'installation
   du compagnon Masque n'est plus que dans « Cacher Waze hors de l'accueil »,
   « Images et vidéos en roulant » n'est plus qu'une fois. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (typeof SETCATS === 'undefined' || !window.Settings796 || typeof setRow !== 'function') return;
 const ORDER = Settings796.ORDER;
 const norm = s => String(s || '').replace(/[’‘]/g, "'").trim();
 const key = (c, s) => norm(c) + '|' + norm(s);

 // ---------- inventaire avant (pour la page d'audit et les tests) ----------
 const avant = {
  rubriques: ORDER.flat().map(r => r.label),
  pagesAffichees: ORDER.flat().reduce((n, r) => n + r.pages.length, 0),
  pagesSetcats: SETCATS.reduce((n, [, subs]) => n + subs.length, 0)
 };

 const A = 'Accueil et affichage', N = 'GPS et navigation', W = 'Widgets', T = 'Système';
 const THEMES = [A, 'Apparence'], BARRE = [N, '🧱 Barre du haut forcée'],
  RAPPORT = [T, 'Rapport de diagnostic'], TEXTE = [A, 'Texte, néon, voile de nuit'],
  CONFORT = [A, 'Confort de lecture'], SOLEIL = [A, 'Plein soleil, animations, unités'],
  LUM = [A, 'Nuit, luminosité, pause'], ALERTES = [N, 'Alertes de la route'],
  QR = [T, 'Messages, QR, logos, radar'], METEO = ['Météo', 'Affichage et vigilance'],
  DEVANT = ['Météo', 'Météo devant toi'], BUDGET = ['Carburant et tickets', 'Budget de la voiture'],
  VUE = [W, 'Vue voiture et route'], GUIDE = [W, 'Guide du coin'], CARTES = [W, 'Cartes hors ligne'],
  LOISIRS = [T, 'Dashcam, Télé et radios'];

 const findPage = ([cat, sub]) => {
  const c = SETCATS.find(x => norm(x[0]) === norm(cat)); if (!c) return null;
  const i = c[1].findIndex(s => norm(s[0]) === norm(sub)); return i < 0 ? null : { c, i };
 };
 const baseFn = new Map();
 const capture = ref => { const f = findPage(ref); if (f && !baseFn.has(key(...ref))) baseFn.set(key(...ref), f.c[1][f.i][1]); return f; };

 // ---------- lignes déplacées (P1, P2, P3, P6, P8, P9, P10, P12, P17) ----------
 const MOVES = [
  { from: THEMES, to: BARRE, section: 'Plein écran et cadran Waze',
    titles: /^(Cacher les barres Android|Ouvrir les réglages plein écran|Masquer la barre dès|Copier la commande d.activation|Retirer le masquage forcé|Réserve de secours|Waze en plein écran séparé|Carte interne sans cadran|Fermer le cadran Waze)/ },
  { from: THEMES, to: RAPPORT, section: 'Diagnostic et dépannage',
    titles: /^(Diagnostic autoradio|Diagnostic barre Waze|Lancement rapide|Style de l.appli)/ },
  { from: CONFORT, to: TEXTE, section: 'Confort de lecture (hors Accueil)', titles: /^Taille du texte$/ },
  { from: TEXTE, to: LUM, section: 'Nuit', titles: /^Voile de nuit/ },
  { from: SOLEIL, to: LUM, section: 'Jour', titles: /^Plein soleil/ },
  { from: SOLEIL, to: BUDGET, section: 'Consommation', titles: /^Unité de consommation/ },
  { from: LUM, to: ALERTES, section: 'Pause', titles: /Pause fatigue/ },
  { from: QR, to: METEO, section: 'Pluie', titles: /^Radar de pluie/ },
  { from: DEVANT, to: METEO, section: 'Météo devant toi', titles: /./ },
  { from: GUIDE, to: VUE, section: '', titles: /./, prefix: 'Guide du coin — ' },
  { from: CARTES, to: VUE, section: '', titles: /./, prefix: 'Cartes hors ligne — ' }
 ];
 // Lignes retirées de l'affichage car doublon (la fonction reste à l'autre endroit).
 const STRIPS = [
  { from: BARRE, titles: /Appli compagnon/ },              // P5 : installation dans Cacher Waze seulement
  { from: LOISIRS, titles: /^Images et vidéos en roulant/ } // P4 : la page elle-même est dans la même rubrique
 ];
 // Technique pliée en « Avancé » fermé (P15), rouverte si la recherche la vise.
 const FOLDS = [
  { page: [T, 'Mises à jour'], titles: /github|dépôt/i },
  { page: [N, 'Autour de moi et Google'], titles: /^(Clé Google Places|Limite pour ne jamais payer)/ },
  { page: [N, 'Bouchons en direct'], titles: /tomtom|clé/i }
 ];
 const EMPTY_SECTIONS = ['PLEIN ÉCRAN', 'CADRAN WAZE ET BARRE DU HAUT'];

 const parse = html => { const tp = document.createElement('template'); tp.innerHTML = String(html || ''); return tp; };
 const rowTitle = r => { const f = r.firstElementChild, b = f && f.firstElementChild; return ((b || f || r).textContent || '').replace(/\s+/g, ' ').trim(); };
 const movedCount = { rows: 0 };
 function extractRows(ref, titles, p, prefix) {
  const fn = baseFn.get(key(...ref)); if (!fn) return '';
  const tp = parse(safe(() => fn(p), ''));
  const rows = [...tp.content.querySelectorAll('[data-setting-row]')].filter(r => titles.test(rowTitle(r)));
  movedCount.rows += rows.length;
  return rows.map(r => {
   if (prefix && !rowTitle(r).startsWith(prefix.replace(/ — $/, ''))) {
    const t = r.firstElementChild && r.firstElementChild.firstElementChild;
    if (t) t.textContent = prefix + t.textContent.trim();
   }
   return r.outerHTML;
  }).join('');
 }
 function stripRows(html, regexes) {
  const tp = parse(html);
  tp.content.querySelectorAll('[data-setting-row]').forEach(r => { if (regexes.some(x => x.test(rowTitle(r)))) r.remove(); });
  tp.content.querySelectorAll('div').forEach(d => { if (!d.children.length && EMPTY_SECTIONS.includes(d.textContent.trim())) d.remove(); });
  return tp.innerHTML;
 }
 function foldRows(html, p, titles) {
  const tp = parse(html);
  const rows = [...tp.content.querySelectorAll('[data-setting-row]')].filter(r => titles.test(rowTitle(r)));
  if (!rows.length) return html;
  const det = document.createElement('details');
  det.setAttribute('data-rg842-fold', '');
  det.style.cssText = 'margin:14px 0 4px';
  det.innerHTML = `<summary style="font-size:15px;font-weight:700;color:${p.mut};padding:10px 2px;cursor:pointer">Avancé (technique, une seule fois)</summary>`;
  rows[0].parentNode.insertBefore(det, rows[0]);
  rows.forEach(r => det.appendChild(r));
  return tp.innerHTML;
 }

 // Capturer toutes les fonctions d'origine avant de les envelopper.
 [...MOVES.flatMap(m => [m.from, m.to]), ...STRIPS.map(s => s.from), ...FOLDS.map(f => f.page)].forEach(capture);
 const touched = new Map();
 const touch = ref => { const k = key(...ref); if (!touched.has(k)) touched.set(k, { ref, strip: [], append: [], fold: null }); return touched.get(k); };
 MOVES.forEach(m => { touch(m.from).strip.push(m.titles); touch(m.to).append.push(m); });
 STRIPS.forEach(s => touch(s.from).strip.push(s.titles));
 FOLDS.forEach(f => { touch(f.page).fold = f.titles; });
 // Renvoi compagnon dans la page Barre (P5) : un bouton, pas une 2e installation.
 touch(BARRE).append.push({ custom: p => setRow(p, 'Appli compagnon « Accueil 2008 Masque »',
  'Son installation et son essai sont dans « Cacher Waze hors de l’accueil », une seule fois.',
  chipBtn(p, 'rg842:open:' + encodeURIComponent(N) + ':' + encodeURIComponent("Cacher Waze hors de l'accueil"), 'Ouvrir Cacher Waze')) });
 touched.forEach(({ ref, strip, append, fold }) => {
  const f = findPage(ref), base = baseFn.get(key(...ref));
  if (!f || !base) return;
  f.c[1][f.i] = [f.c[1][f.i][0], p => {
   let html = safe(() => base(p), '');
   if (strip.length) html = stripRows(html, strip);
   append.forEach(m => {
    if (m.custom) { html += m.custom(p); return; }
    const rows = extractRows(m.from, m.titles, p, m.prefix);
    if (rows) html += (m.section && typeof secT === 'function' ? secT(p, m.section) : '') + rows;
   });
   if (fold) html = foldRows(html, p, fold);
   return html;
  }];
 });

 // ---------- nouvelles pages d'aiguillage (P9 sons, P11 téléphone) ----------
 const openBtn = (p, cat, sub, label) => chipBtn(p, 'rg842:open:' + encodeURIComponent(cat) + ':' + encodeURIComponent(sub), label);
 function sonsPage(p) {
  return setRow(p, 'Tout ce qui peut sonner ou s’afficher, au même endroit',
    'Chaque son se règle dans sa page ; ces boutons y mènent directement, sans doublon de réglage.', '')
   + setRow(p, 'Vitesse : son, marge et rappel', 'Dans Alerte de vitesse.', openBtn(p, N, 'Alerte de vitesse', 'Ouvrir'))
   + setRow(p, 'Zones de danger : volume et sons', 'Dans Zones de danger.', openBtn(p, N, 'Zones de danger', 'Ouvrir'))
   + setRow(p, 'Alertes de la route et pause fatigue', 'ZFE, tunnel, aires, pause.', openBtn(p, N, 'Alertes de la route', 'Ouvrir'))
   + setRow(p, 'Vigilance météo et tonnerre', 'Dans Météo › Affichage et vigilance.', openBtn(p, 'Météo', 'Affichage et vigilance', 'Ouvrir'))
   + setRow(p, 'Cloche : catégories des notifications', 'Dans Notifications et démarrage.', openBtn(p, T, 'Cloche : contenu et historique', 'Ouvrir'));
 }
 function telPage(p) {
  return setRow(p, 'Téléphone et passagers, au même endroit',
    'Envois depuis le téléphone, QR, télécommande et guide des passagers : chaque réglage reste dans sa page, ces boutons y mènent directement.', '')
   + setRow(p, 'Envoyer depuis le téléphone', 'Tickets, thème, contacts et fichiers.', openBtn(p, 'Carburant et tickets', 'Transfert depuis le téléphone', 'Ouvrir'))
   + setRow(p, 'Durée du QR et des messages', 'Dans Messages, QR et logos.', openBtn(p, T, 'Messages, QR, logos, radar', 'Ouvrir'))
   + setRow(p, 'Télécommande des passagers', 'Dans Musique, télé et radios.', openBtn(p, W, 'Télécommande des passagers', 'Ouvrir'))
   + setRow(p, 'Guide du coin sur leurs téléphones', 'Dans Widget route › Lieux, guide et cartes hors ligne (ou tape « guide du coin » dans la recherche).', '')
   + setRow(p, 'Importer un itinéraire GPX', 'Dans GPS et Waze › Vue conducteur.', openBtn(p, N, 'Vue conducteur', 'Ouvrir'))
   + setRow(p, 'Sauvegarde depuis le téléphone', 'Dans Système et aide › Sauvegarde.', openBtn(p, T, 'Sauvegarde', 'Ouvrir'));
 }
 const addPage = (cat, name, fn) => { const c = SETCATS.find(x => norm(x[0]) === norm(cat));
  if (c && !c[1].some(s => norm(s[0]) === norm(name))) c[1].push([name, fn]); };
 addPage(N, 'Sons des alertes', sonsPage);
 addPage(T, 'Téléphone et passagers', telPage);

 // ---------- pages fusionnées retirées de la liste (lignes déplacées) ----------
 const REMOVED = [[A, '🧱 Barre du haut forcée'], CONFORT, DEVANT, GUIDE, CARTES, [T, 'Inventaire des réglages']];
 REMOVED.forEach(ref => { const f = findPage(ref); if (f) f.c[1].splice(f.i, 1); });

 // ---------- Widget route : 7 pages -> 3 (P8) ----------
 safe(() => {
  const k = Object.keys(Settings796.SPLIT).find(x => norm(x) === norm(W + '|Vue voiture et route'));
  if (!k) return;
  const old = Settings796.SPLIT[k], byName = n => (old.find(x => x[0] === n) || [n, []])[1];
  Settings796.SPLIT[k] = [
   ['Vue, taille et paysage', []],
   ['Décor détaillé', byName('Villes et bâtiments').concat(byName('Routes, trafic et panneaux'))],
   ['Lieux, guide et cartes hors ligne', byName('Lieux à visiter').concat([/^Guide du coin/, /^Cartes hors ligne/])]
  ];
 });

 // ---------- noms de pages clarifiés (P1, P2, P3, P10) ----------
 // Renommage réel dans le catalogue : liste, titre et recherche disent le
 // nouveau nom ; les anciens liens internes (openSet) sont traduits.
 const RENAMES = [
  [A, 'Barre du haut', 'Icônes 4G, Bluetooth, Wi-Fi'],
  [N, '🧱 Barre du haut forcée', 'Barre du haut et plein écran'],
  [A, 'Texte, néon, voile de nuit', 'Texte, néon et lecture'],
  [A, 'Plein soleil, animations, unités', 'Animations des pages'],
  [T, 'Messages, QR, logos, radar', 'Messages, QR et logos']
 ];
 RENAMES.forEach(([cat, from, to]) => {
  const f = findPage([cat, from]); if (f) f.c[1][f.i] = [to, f.c[1][f.i][1]];
  ORDER.flat().forEach(r => r.pages.forEach(x => {
   if (norm(x[0]) === norm(cat) && norm(x[1]) === norm(from)) x[1] = to;
  }));
 });
 safe(() => Settings796.HIDE.push([A + '|Icônes 4G, Bluetooth, Wi-Fi', /^Changer de profil/]));
 safe(() => {
  const os0 = window.openSet; if (typeof os0 !== 'function') return;
  window.openSet = function (cat, sub) {
   const r = RENAMES.find(([c, from]) => norm(c) === norm(cat) && norm(from) === norm(sub));
   return os0.call(this, cat, r ? r[2] : sub);
  };
 });

 // ---------- la grande liste : 18 rubriques -> 12 (P18) ----------
 const oldRub = {};
 ORDER.flat().forEach(r => { oldRub[norm(r.label)] = r; });
 const pagesOf = label => (oldRub[norm(label)] ? oldRub[norm(label)].pages.map(x => x.slice()) : []);
 const without = (pages, names) => pages.filter(([, s]) => !names.some(n => norm(n) === norm(s)));
 const only = (pages, names) => pages.filter(([, s]) => names.some(n => norm(n) === norm(s)));
 const rename = (pages, sub, display) => pages.map(x => norm(x[1]) === norm(sub) ? [x[0], x[1], display] : x);
 const rub = (label, fromLabel, pages) => { const o = oldRub[norm(fromLabel)] || {};
  return { label, ic: o.ic || 'dot', col: o.col || 'gray', pages }; };

 const gps = pagesOf('GPS et Waze'), meteo = pagesOf('Météo');
 const systeme = pagesOf('Système'), aide = pagesOf('Aide et dépannage');
 const auditPages = aide.filter(([, s]) => /Audit des réglages/.test(s));
 const douze = [
  rub('Écran d’accueil', 'Écran d’accueil',
   pagesOf('Écran d’accueil')),
  rub('Apparence et lecture', 'Apparence',
   without(pagesOf('Apparence'), ['Barre du haut et plein écran', 'Images et vidéos en roulant', 'Confort de lecture'])),
  rub('Luminosité et nuit', 'Luminosité et nuit', pagesOf('Luminosité et nuit')),
  rub('Widget route', 'Widget route',
   [[W, 'Vue voiture et route', 'Vue, taille et paysage'],
    [W, 'Vue voiture et route', 'Décor détaillé'],
    [W, 'Vue voiture et route', 'Lieux, guide et cartes hors ligne']]),
  rub('Musique, télé et radios', 'Musique',
   pagesOf('Musique').concat(pagesOf('Télé, radios et Dashcam'), [[A, 'Images et vidéos en roulant']])),
  rub('GPS et Waze', 'GPS et Waze',
   without(gps, ['Adresses', 'Parkings', 'Autour de moi et Google'])),
  rub('Route et alertes', 'Vitesse et zones de danger',
   pagesOf('Vitesse et zones de danger').concat(pagesOf('Alertes de la route'), pagesOf('Panneaux'),
    [[N, 'Sons des alertes']])),
  rub('Ma voiture et entretien', 'Ma voiture',
   pagesOf('Ma voiture').concat(pagesOf('Entretien'))),
  rub('Trajets, carburant et budget', 'Trajets',
   pagesOf('Trajets').concat(without(pagesOf('Carburant et tickets'), ['Transfert depuis le téléphone']))),
  rub('Météo et lieux', 'Météo',
   without(meteo, ['Météo devant toi']).concat(only(gps, ['Adresses', 'Parkings', 'Autour de moi et Google']))),
  rub('Notifications et démarrage', 'Notifications et démarrage',
   pagesOf('Notifications et démarrage')
    .concat(only(pagesOf('Carburant et tickets'), ['Transfert depuis le téléphone']),
     [[T, 'Téléphone et passagers']])),
  rub('Système et aide', 'Système',
   without(systeme.concat(aide.filter(([, s]) => !/Audit des réglages/.test(s))), ['Inventaire des réglages'])
    .concat(auditPages))
 ];
 // Filet de sécurité : toute page existante non rangée va dans Système et aide,
 // jamais dans un « Autres réglages » surprise, jamais perdue.
 const placed = new Set();
 douze.forEach(r => r.pages.forEach(([c, s]) => placed.add(key(c, s))));
 const safety = [];
 SETCATS.forEach(([cn, subs]) => subs.forEach(([sn]) => {
  if (key(cn, sn) === key(T, 'Profils')) return;
  if (!placed.has(key(cn, sn))) { safety.push(cn + ' › ' + sn); douze[11].pages.push([cn, sn]); }
 }));
 ORDER.splice(0, ORDER.length, douze.slice(0, 4), douze.slice(4, 8), douze.slice(8, 12));
 if (window.Settings720) Settings720.index = null;

 const apres = {
  rubriques: douze.map(r => r.label),
  pagesAffichees: douze.reduce((n, r) => n + r.pages.length, 0),
  pagesParRubrique: douze.map(r => r.label + ' (' + r.pages.length + ')'),
  retirees: REMOVED.map(([c, s]) => c + ' › ' + s),
  safety
 };

 // ---------- titres de page renommés + Avancé rouvert par la recherche ----------
 const TITLES = { 'Barre du haut': 'Icônes 4G, Bluetooth, Wi-Fi',
  '🧱 Barre du haut forcée': 'Barre du haut et plein écran',
  'Texte, néon, voile de nuit': 'Texte, néon et lecture',
  'Plein soleil, animations, unités': 'Animations des pages',
  'Messages, QR, logos, radar': 'Messages, QR et logos' };
 const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
 const r0 = window.render;
 window.render = function () {
  const o = r0.apply(this, arguments);
  safe(() => {
   if (typeof tab === 'undefined' || tab !== 'settings') return;
   const t = document.querySelector('#screen [data-ipad798] div[style*="34px"]');
   if (t && TITLES[t.textContent.trim()]) t.textContent = TITLES[t.textContent.trim()];
   const inp = document.getElementById('settingsSearch720'), q = plain(inp && inp.value).split(/\s+/).filter(Boolean);
   if (q.length) document.querySelectorAll('#screen details[data-rg842-fold]').forEach(d => {
    if (q.every(w => plain(d.textContent).includes(w))) d.open = true;
   });
  });
  return o;
 };
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string' && a.startsWith('rg842:open:')) {
   const [, , c, s] = a.split(':');
   safe(() => openSet(decodeURIComponent(c), decodeURIComponent(s)));
   return;
  }
  return act0.apply(this, arguments);
 };
 window.Reglages842 = { avant, apres, movedRows: () => movedCount.rows };
})();
