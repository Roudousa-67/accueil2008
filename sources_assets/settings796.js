/* 7.96 : Réglages rangés comme sur l'iPad. 7.97 : pages qui vont ensemble regroupées, doublons retirés.
   7.98 : façon Cockpit / iPad : plein écran, Retour et Accueil en haut, recherche à gauche, 9 rubriques ; à droite un
   grand titre, des parties en majuscules et les réglages dans des cartes arrondies.
   Colonne de gauche : ton profil en haut, puis des groupes de lignes, chacune avec son icône de couleur, sans
   sous-menus. À droite : la page choisie, titre centré. Les pages elles-mêmes ne changent pas : SETCATS reste
   tel quel (openSet('GPS et navigation', 'Alerte de vitesse') marche toujours), seul le rangement est nouveau.
   Une page absente de ORDER (ajoutée plus tard) va dans le dernier groupe : aucune ne peut disparaître. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const I = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  car: '<path d="M5 17h14M3 17v-4l2-5h14l2 5v4z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/>',
  gauge: '<path d="M12 14l4-4M3.5 18a10 10 0 1 1 17 0"/>',
  warn: '<path d="M12 3l10 18H2zM12 10v4M12 17.5h.01"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  topbar: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  dock: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15h18"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
  frame: '<path d="M3 9V5h4M17 5h4v4M21 15v4h-4M7 19H3v-4"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  pin: '<path d="M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  sign: '<path d="M12 3v18M5 5h12l3 3-3 3H5z"/>',
  nav: '<path d="M3 11l19-9-9 19-2-8z"/>',
  traffic: '<rect x="8" y="2" width="8" height="20" rx="3"/><circle cx="12" cy="7" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="17" r="1.3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 22 12a14 14 0 0 1-3 3.6M6.6 6.6A14 14 0 0 0 2 12s4 7 10 7a9 9 0 0 0 4.4-1.1"/>',
  wrench: '<path d="M15 4a5 5 0 0 0 5 7l-10 10-3-3L17 8a5 5 0 0 0-2-4z"/>',
  battery: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4"/>',
  fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8h2a2 2 0 0 1 2 2v6a2 2 0 0 0 4 0V8l-3-3"/>',
  route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
  euro: '<path d="M18 7a6 6 0 1 0 0 10M4 10h10M4 14h10"/>',
  cloud: '<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18z"/>',
  rain: '<path d="M7 15a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 7 4 4 0 0 1 18 15zM8 19l-1 2M12 19l-1 2M16 19l-1 2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  backup: '<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18M12 12v7M9 15l3-3 3 3"/>',
  storage: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  doc: '<path d="M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
  star: '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 10a1 1 0 0 0 1 2h12a1 1 0 0 0 1-2l-5-10V3"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 .5c0 2-2.5 2-2.5 4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  dot: '<circle cx="12" cy="12" r="4"/>'
 };
 const C = { blue: '#007AFF', green: '#34C759', orange: '#FF9500', red: '#FF3B30', pink: '#FF2D55', indigo: '#5856D6', purple: '#AF52DE', teal: '#30B0C7', gray: '#8E8E93', yellow: '#E0A800' };
 I.moon = '<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>';
 I.gear = '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>';
 // 8.04 : rangement refait. 16 rubriques claires à gauche. Une rubrique de plusieurs pages montre d'abord la liste
 // de ses pages (comme l'iPad), on en touche une, « ‹ Rubrique » pour revenir. Plus de mur de réglages qui défile.
 // La grosse page « Vue voiture et route » (36 réglages) est coupée en 5 pages. Recherche : chaque réglage, pas
 // seulement les pages ; on touche un résultat, la page s'ouvre sur le réglage, qui clignote.
 const G = (label, ic, col, pages) => ({ label, ic, col, pages });
 const A = 'Accueil et affichage', N = 'GPS et navigation', V = 'Véhicule', T = 'Système', W = 'Widgets', R = 'Vue voiture et route';
 // Pages coupées en morceaux : [nom, débuts des titres des réglages]. Le premier morceau garde tout le reste.
 const SPLIT = { [W + '|' + R]: [
  ['Vue et taille', []],
  ['Paysage et heure du jour', [/^Paysage/, /^Transition/, /^Jour, soir/, /^État du décor/, /^Données du décor/, /^Actualisation des données/, /^Actualiser les localités/, /^Arbres/, /^Roches/, /^Quais/, /^Maisons et jardins/]],
  ['Villes et bâtiments', [/^Bâtiments/, /^Façades/, /^Quartiers/, /^Architecture/, /^Centre de village/, /^Monuments/, /^Transports urbains/]],
  ['Routes, trafic et panneaux', [/^Panneaux des villes/, /^Trafic réel/, /^Panneau de limitation/, /^Panneau d.entrée/, /^Affichage des bouchons/, /^Ponts et tunnels/, /^Trains/, /^Balises/, /^Véhicule de service/]],
  ['Lieux à visiter', [/^Lieux à visiter/, /^Carte des lieux/, /^Catalogue/]]
 ] };
 const ORDER = [
  [G('Écran d’accueil', 'layout', 'blue', [[A, "Disposition de l'accueil"], [A, 'Barre de raccourcis'], [A, 'Barre du haut'], [A, 'Toutes les applications']]),
   G('Apparence', 'image', 'pink', [[A, 'Apparence'], [A, 'Heure et date'], [A, 'Importer thème et contacts']]),
   G('Luminosité et nuit', 'moon', 'indigo', [[A, 'Nuit, luminosité, pause']]),
   G('Widget route', 'layers', 'teal', SPLIT[W + '|' + R].map(([n]) => [W, R, n]).concat([[W, 'Guide du coin'], [W, 'Cartes hors ligne']])),
   G('Musique', 'music', 'red', [[W, 'Multimédia'], [W, 'Pochette en fond'], [W, 'Télécommande des passagers']])],
  [G('GPS et Waze', 'nav', 'green', [[N, 'Cadre GPS et alignement'], [N, "Cacher Waze hors de l'accueil"], [N, 'Vue conducteur'], [N, 'Adresses'], [N, 'Parkings']]),
   G('Vitesse et zones de danger', 'gauge', 'red', [[N, 'Alerte de vitesse'], [N, 'Zones de danger']]),
   G('Alertes de la route', 'warn', 'orange', [[N, 'Alertes de la route'], [N, 'Bouchons en direct']]),
   G('Panneaux', 'sign', 'blue', [[N, "Panneaux d'autoroute"], [N, "Panneaux dans l'image"]]),
   G('Assistant vocal', 'mic', 'purple', [[N, 'Assistant vocal']])],
  [G('Ma voiture', 'car', 'teal', [[V, 'Apprendre ma voiture'], [V, 'Données CAN'], [V, 'Alertes'], [V, 'Tension batterie'], [V, "Applis de l'autoradio"]]),
   G('Entretien', 'wrench', 'yellow', [['Entretien', 'Rappels'], ['Entretien', 'Alertes et pense-bêtes']]),
   G('Trajets', 'route', 'orange', [['Trajets', 'Enregistrement des trajets'], ['Trajets', 'Organisation et données'], ['Trajets', 'Péages (estimation)']]),
   G('Carburant et tickets', 'fuel', 'orange', [['Carburant et tickets', 'Carburant et stations'], ['Carburant et tickets', 'Transfert depuis le téléphone'], ['Carburant et tickets', 'Budget de la voiture']]),
   G('Météo', 'cloud', 'blue', [['Météo', 'Actualisation'], ['Météo', 'Affichage et vigilance'], ['Météo', 'Météo devant toi']])],
  [G('Système', 'gear', 'gray', [[T, 'Mises à jour'], [T, 'Sauvegarde'], [T, 'Stockage et nettoyage'], [T, 'Voiture prêtée'], [T, 'Autorisations']]),
   G('Aide et dépannage', 'help', 'gray', [[T, 'Aide et visites guidées'], [T, 'Nouveautés'], [T, 'Nouveautés à tester'], [T, 'Rapport de diagnostic'], [T, "Rechercher l'affichage"], [T, 'À propos']])]
 ];
 // Noms des pages (sinon le nom d'origine).
 const PART = { [A + '|Apparence']: 'Thèmes et couleurs', [A + '|Nuit, luminosité, pause']: 'Nuit, luminosité et pause', [W + '|Multimédia']: 'Appli de musique', [V + '|Alertes']: 'Alertes portes, coffre, ceinture', 'Entretien|Rappels': "Rappels d'entretien", [N + "|Panneaux d'autoroute"]: 'Panneaux par-dessus l’écran', [N + "|Panneaux dans l'image"]: 'Panneaux dans le décor', [T + '|Nouveautés à tester']: 'Fonctions à tester', [T + '|Nouveautés']: 'Nouveautés de chaque version', [T + "|Rechercher l'affichage"]: 'Rechercher l’affichage', 'Carburant et tickets|Transfert depuis le téléphone': 'Tickets depuis le téléphone' };
 // Petite phrase sous le nom quand la page n'a pas de lignes de réglage à citer.
 const DESC = { [A + '|Apparence']: 'Personnaliser mon écran, fond, couleurs, mes thèmes', [A + '|Toutes les applications']: 'Taille des icônes, grille de toutes les applis', 'Trajets|Organisation et données': 'Conducteurs, rapports et partage, effacer', [T + '|Rapport de diagnostic']: 'Vérifie tout le poste et prépare un rapport', [T + '|Nouveautés']: 'Ce qui a changé à chaque version', [T + '|Aide et visites guidées']: 'Revoir les visites guidées de chaque écran', [T + "|Rechercher l'affichage"]: 'Essais pour cacher Waze, à filmer' };
 // Doublons et lignes sans réglage retirés : [rubrique|page, début du titre de la ligne]
 const HIDE = [['Véhicule|Alertes', /^Alerte vitesse au-delà/], ['Accueil et affichage|Barre du haut', /^Changer de profil/]];
 const PROFILE = ['Système', 'Profils'];
 const norm = s => String(s).replace(/[’‘]/g, "'").trim();
 const low = s => norm(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
 const find = (cat, sub) => { const ci = SETCATS.findIndex(c => norm(c[0]) === norm(cat)); if (ci < 0) return null; const si = SETCATS[ci][1].findIndex(s => norm(s[0]) === norm(sub)); return si < 0 ? null : [ci, si]; };
 const pkey = (ci, si) => SETCATS[ci][0] + '|' + SETCATS[ci][1][si][0];
 const splitOf = (ci, si) => { const k = norm(pkey(ci, si)); const f = Object.keys(SPLIT).find(x => norm(x) === k); return f ? SPLIT[f] : null; };
 const rowTitle = r => (r.firstElementChild ? r.firstElementChild.textContent : r.textContent).replace(/\s+/g, ' ').trim();
 // Rubriques réelles : seulement les pages qui existent ; une page sans place prévue va dans une dernière rubrique.
 function groups() {
  const used = new Set(), out = [];
  const pr = find(...PROFILE); if (pr) used.add(pr.join(':'));
  let n = 0;
  ORDER.forEach(g => {
   const rows = g.map(r => {
    const ks = r.pages.map(([c, s, part]) => { const f = find(c, s); return f && { ci: f[0], si: f[1], part: part || null }; }).filter(k => k && !used.has(k.ci + ':' + k.si + ':' + (k.part || '')));
    if (!ks.length) return null; ks.forEach(k => { used.add(k.ci + ':' + k.si + ':' + (k.part || '')); used.add(k.ci + ':' + k.si); });
    return { id: n++, label: r.label, ic: r.ic, col: C[r.col] || r.col, keys: ks };
   }).filter(Boolean);
   if (rows.length) out.push(rows);
  });
  const rest = [];
  SETCATS.forEach(([cn, subs], ci) => subs.forEach(([sn], si) => { if (!used.has(ci + ':' + si)) rest.push({ ci, si, part: null }); }));
  if (rest.length) out.push([{ id: n++, label: 'Autres réglages', ic: 'dot', col: C.gray, keys: rest }]);
  return { profile: pr, groups: out };
 }
 // État : page choisie (setCat, setSub, morceau) et vue « liste des pages » ou « page ».
 const S = { part: null, list: false, mine: '', seen: '', flash: '' };
 const kOf = k => k.ci + ':' + k.si + ':' + (k.part || '');
 const curKey = () => setCat + ':' + setSub + ':' + (S.part || '');
 const allRows = Gs => Gs.groups.flat();
 const current = Gs => { const k = curKey(); for (const r of allRows(Gs)) if (r.keys.some(x => kOf(x) === k)) return r; for (const r of allRows(Gs)) if (r.keys.some(x => x.ci === setCat && x.si === setSub)) return r; return null; };
 const partTitle = k => k.part || PART[Object.keys(PART).find(x => norm(x) === norm(pkey(k.ci, k.si)))] || SETCATS[k.ci][1][k.si][0];
 // Contenu d'une page (ou d'un morceau de page), doublons retirés.
 function partBody(p, k) {
  const key = pkey(k.ci, k.si);
  let html = ''; try { html = SETCATS[k.ci][1][k.si][1](p); } catch (e) { return `<div style="color:#FF6B6B">Erreur : ${esc(e.message)}</div>`; }
  const hide = HIDE.filter(h => norm(h[0]) === norm(key)), sp = splitOf(k.ci, k.si);
  if (!hide.length && !sp) return html;
  const tp = document.createElement('template'); tp.innerHTML = html;
  const rows = [...tp.content.querySelectorAll('[data-setting-row]')];
  rows.forEach(r => { if (hide.some(h => h[1].test(rowTitle(r)))) r.remove(); });
  if (!sp) return tp.innerHTML;
  const live = rows.filter(r => r.parentNode);
  const which = r => { const t = rowTitle(r); const i = sp.findIndex(([, res], j) => j > 0 && res.some(x => x.test(t))); return sp[i > 0 ? i : 0][0]; };
  const want = k.part || sp[0][0];
  if (want === sp[0][0]) { live.forEach(r => { if (which(r) !== want) r.remove(); }); return tp.innerHTML; }
  return '<div>' + live.filter(r => which(r) === want).map(r => r.outerHTML).join('') + '</div>';
 }
 const countRows = (p, k) => { const t = document.createElement('template'); t.innerHTML = partBody(p, k); return t.content.querySelectorAll('[data-setting-row]').length; };
 // Sous le nom de chaque page : ses premiers réglages, pour savoir ce qu'il y a dedans sans l'ouvrir.
 function summary(p, k) {
  const d = DESC[Object.keys(DESC).find(x => norm(x) === norm(pkey(k.ci, k.si)))]; if (d && !k.part) return d;
  const t = document.createElement('template'); t.innerHTML = partBody(p, k);
  const names = [...t.content.querySelectorAll('[data-setting-row]')].map(r => { const f = r.firstElementChild; const b = f && (f.querySelector('b,strong,[style*="font-weight"]') || f.firstElementChild); return ((b || f || r).textContent || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean).map(s => s.length > 34 ? s.slice(0, 32) + '…' : s);
  return names.length ? names.slice(0, 3).join(' · ') + (names.length > 3 ? ' …' : '') : d || '';
 }
 const icon = (k, col, size) => `<span style="flex:none;width:${size}px;height:${size}px;border-radius:${Math.round(size * .26)}px;background:${col};display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="${Math.round(size * .62)}" height="${Math.round(size * .62)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${I[k] || I.dot}</svg></span>`;
 const isSel = (ci, si) => ci === setCat && si === setSub;
 const searchOn = () => !!(window.Settings720 && safe(() => Settings720.active(), false));
 function row(p, r, cur) {
  const sel = !searchOn() && cur === r;
  return `<button data-act="set804:cat:${r.id}" data-ipad796="${r.keys[0].ci}:${r.keys[0].si}" data-row804="${r.id}" style="display:flex;align-items:center;gap:12px;width:100%;min-height:48px;padding:0 12px;text-align:left;font-size:16px;font-weight:500;${sel ? (p.pro ? `background:#FFFFFF14;color:${p.txt};box-shadow:inset 3px 0 0 ${p.acc};font-weight:600` : `background:${p.acc};color:${p.onAcc}`) : `color:${p.txt}`}">${icon(r.ic, r.col, 30)}<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.label)}</span>${sel ? '' : '<span style="opacity:.35;font-size:20px;line-height:1">›</span>'}</button>`;
 }
 const sep = (p, m) => `<div style="height:1px;margin-left:${m || 54}px;background:${p.mut};opacity:.2"></div>`;
 let prevTab = 'home';
 function searchBox(p) {
  const q = safe(() => Settings720.query, '');
  return `<div data-search804 style="flex:none;position:relative;margin:0 0 14px"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="${p.mut}" stroke-width="2.4" stroke-linecap="round" style="position:absolute;left:12px;top:12px;pointer-events:none">${I.search}</svg><input id="settingsSearch720" type="text" enterkeyhint="search" aria-label="Rechercher un réglage" maxlength="160" autocomplete="off" placeholder="Rechercher un réglage" value="${esc(q)}" style="display:block;width:100%;box-sizing:border-box;height:44px;border-radius:12px;border:2px solid ${q ? p.acc : 'transparent'};padding:0 ${q ? 84 : 46}px 0 42px;font-size:17px;background:${p.card2};color:${p.txt};outline:none"><button type="button" data-act="search720:voice" aria-label="Dicter la recherche" title="Dicter" style="position:absolute;right:${q ? 44 : 6}px;top:5px;width:34px;height:34px;border-radius:50%;background:transparent;color:${p.mut};display:flex;align-items:center;justify-content:center;padding:0"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I.mic}</svg></button>${q ? `<button data-act="search720:clear" aria-label="Effacer la recherche" style="position:absolute;right:6px;top:6px;width:32px;height:32px;border-radius:50%;background:${p.mut};color:${p.card};font-size:16px;font-weight:700;line-height:32px;text-align:center;padding:0">✕</button>` : ''}</div>`;
 }
 function side(p, Gs, cur) {
  const link = `color:${p.acc};font-size:17px;font-weight:600;display:flex;align-items:center;gap:6px`;
  let html = `<div style="flex:none;min-height:34px;display:flex;align-items:center;gap:22px;padding:2px 6px 10px"><button data-act="tab:${prevTab}" style="${link}"><span style="font-size:24px;line-height:1;margin-right:6px">‹</span>Retour</button><button data-act="tab:home" style="${link}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>Accueil</button><span data-k="clk2" style="margin-left:auto;font-size:15px;color:${p.mut}"></span></div>`;
  html += `<div style="flex:none;font-size:32px;font-weight:700;padding:0 6px 10px">Réglages</div>`;
  html += searchBox(p);
  if (Gs.profile) {
   const [ci, si] = Gs.profile, sel = !searchOn() && isSel(ci, si), name = safe(() => profiles()[profIdx()], '') || 'Profil';
   html += `<button data-act="set804:profile" data-ipad796="${ci}:${si}" style="flex:none;display:flex;align-items:center;gap:14px;width:100%;padding:12px;border-radius:14px;margin-bottom:18px;text-align:left;background:${sel ? p.acc : p.card2};color:${sel ? p.onAcc : p.txt}"><span style="flex:none;width:56px;height:56px;border-radius:50%;background:${sel ? p.onAcc : p.acc};color:${sel ? p.acc : p.onAcc};display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700">${esc(String(name).charAt(0).toUpperCase())}</span><span style="flex:1;min-width:0"><span style="display:block;font-size:19px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(name)}</span><span style="display:block;font-size:13px;opacity:.7">Profils et conducteurs</span></span><span style="opacity:.35;font-size:20px">›</span></button>`;
  }
  html += Gs.groups.map(g => `<div style="flex:none;background:${p.card2};border-radius:14px;overflow:hidden;margin-bottom:18px">${g.map(r => row(p, r, cur)).join(sep(p))}</div>`).join('');
  return html;
 }
 // Liste des pages d'une rubrique, comme l'iPad.
 function listView(p, r) {
  const ks = r.keys.filter(k => !k.part || countRows(p, k) > 0);
  return `<div style="font-size:15px;color:${p.mut};margin:0 4px 12px">Touche une page pour l’ouvrir.</div><div data-list804 style="background:${p.card2};border-radius:14px;overflow:hidden">${ks.map(k => `<button data-act="set804:open:${k.ci}:${k.si}:${esc(k.part || '')}" style="display:flex;align-items:center;gap:14px;width:100%;min-height:66px;padding:10px 18px;text-align:left;color:${p.txt}"><span style="flex:1;min-width:0"><span style="display:block;font-size:18px;font-weight:600">${esc(partTitle(k))}</span><span style="display:block;font-size:13.5px;color:${p.mut};margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(summary(p, k))}</span></span><span style="opacity:.4;font-size:24px;line-height:1">›</span></button>`).join(sep(p, 18))}</div>`;
 }
 // Recherche : chaque réglage (titre et explication), puis les pages.
 let IDX = null, idxAt = 0;
 function index(p) {
  if (IDX && Date.now() - idxAt < 60000) return IDX;
  const Gs = groups(), out = [];
  const where = (ci, si, part) => { for (const r of allRows(Gs)) for (const k of r.keys) if (k.ci === ci && k.si === si && (!part || k.part === part)) return [r, k]; return null; };
  SETCATS.forEach(([, subs], ci) => subs.forEach((s, si) => {
   const sp = splitOf(ci, si), parts = sp ? sp.map(x => x[0]) : [null];
   parts.forEach(part => {
    const k = { ci, si, part }, w = where(ci, si, part), loc = w ? w[0].label + (w[0].keys.length > 1 ? ' › ' + partTitle(k) : '') : (Gs.profile && Gs.profile[0] === ci && Gs.profile[1] === si ? 'Profils' : partTitle(k));
    const t = document.createElement('template'); t.innerHTML = partBody(p, k);
    const rows = [...t.content.querySelectorAll('[data-setting-row]')];
    out.push({ kind: 'page', k, loc, name: partTitle(k), text: low(partTitle(k) + ' ' + loc + ' ' + (t.content.textContent || '')), test: norm(pkey(ci, si)) === norm(T + '|Nouveautés à tester') });
    rows.forEach((r, i) => { const f = r.firstElementChild, b = f && (f.querySelector('b,strong') || f.firstElementChild); const name = ((b || f || r).textContent || '').replace(/\s+/g, ' ').trim(), all = rowTitle(r); const desc = all.startsWith(name) ? all.slice(name.length).trim() : ''; if (name) out.push({ kind: 'row', k, i, loc, name, desc, text: low(name + ' ' + all + ' ' + loc), title: low(name), test: norm(pkey(ci, si)) === norm(T + '|Nouveautés à tester') }); });
   });
  }));
  IDX = out; idxAt = Date.now(); return out;
 }
 function results(p) {
  const words = low(safe(() => Settings720.query, '')).split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const q = words.join(' '), all = (t, w) => w.every(x => t.includes(x));
  // Titre qui commence par le mot, puis titre qui le contient, puis rubrique ou page, puis l'explication seulement.
  const rank = it => { const t = it.title || low(it.name); return t.startsWith(q) ? 0 : all(t, words) ? 1 : all(low(it.loc), words) ? 2 : 3; };
  const hits = index(p).filter(it => words.every(w => it.text.includes(w)));
  const rows = hits.filter(it => it.kind === 'row').sort((a, b) => (a.test - b.test) || rank(a) - rank(b)).slice(0, 60);
  const pages = hits.filter(it => it.kind === 'page' && rank(it) < 3 && !it.test).sort((a, b) => rank(a) - rank(b)).slice(0, 8);
  const n = rows.length + pages.length;
  if (!n) return `<div style="padding:30px 8px;font-size:18px;color:${p.mut}">Rien trouvé pour « ${esc(Settings720.query)} ». Essaie un autre mot (ex. : vitesse, Waze, heure, musique, batterie).</div>`;
  const item = it => `<button data-act="set804:hit:${it.k.ci}:${it.k.si}:${esc(it.k.part || '')}:${it.kind === 'row' ? it.i : -1}" style="display:block;width:100%;text-align:left;padding:12px 18px;color:${p.txt}"><span style="display:block;font-size:17px;font-weight:600">${esc(it.name)}</span>${it.desc ? `<span style="display:block;font-size:13.5px;color:${p.mut};margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.desc)}</span>` : ''}<span style="display:block;font-size:12.5px;color:${p.acc};margin-top:3px">${esc(it.loc)}</span></button>`;
  const box = (t, list) => list.length ? `<div style="font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:${p.mut};margin:6px 16px 8px">${t}</div><div style="background:${p.card2};border-radius:14px;overflow:hidden;margin-bottom:18px">${list.map(item).join(sep(p, 18))}</div>` : '';
  return `<div style="font-size:15px;color:${p.mut};margin:0 4px 12px">${n} résultat${n > 1 ? 's' : ''}</div>${box('Pages', pages)}${box('Réglages', rows)}`;
 }
 // Lignes de réglage regroupées dans des cartes arrondies, séparées par un trait fin (comme l'iPad).
 function cards(p) {
  const bodyEl = document.querySelector('#screen [data-settings-scroll="body"]'); if (!bodyEl) return;
  const parents = new Set(); bodyEl.querySelectorAll('[data-setting-row]').forEach(r => parents.add(r.parentElement));
  parents.forEach(par => {
   let run = [];
   const flush = () => {
    if (!run.length) return;
    const box = document.createElement('div'); box.setAttribute('data-card798', '');
    box.style.cssText = `display:block;width:100%;box-sizing:border-box;background:${p.card2};border-radius:14px;padding:0 16px;margin:0 0 14px`;
    if (run[0].parentElement.style.maxWidth) run[0].parentElement.style.maxWidth = 'none';   // toutes les cartes de la même largeur
    run[0].parentElement.insertBefore(box, run[0]);
    run.forEach((r, i) => { r.style.borderBottom = i < run.length - 1 ? `1px solid ${p.light ? '#0000001a' : '#ffffff1a'}` : '0'; r.style.padding = '12px 0'; box.appendChild(r); });
    run = [];
   };
   [...par.children].forEach(ch => { if (ch.hasAttribute('data-setting-row')) run.push(ch); else flush(); });
   flush();
  });
 }
 const pageSettings0 = window.pageSettings;
 window.pageSettings = function (p) {
  // 7.97 : une rubrique introuvable (setCat = -1) figeait tout l'écran ; on revient à la première page.
  if (!(setCat >= 0 && setCat < SETCATS.length)) { setCat = 0; setSub = 0; }
  if (!(setSub >= 0 && setSub < SETCATS[setCat][1].length)) setSub = 0;
  const sp = splitOf(setCat, setSub); if (!sp) S.part = null; else if (!sp.some(x => x[0] === S.part)) S.part = sp[0][0];
  // Page changée ailleurs (lien, bouton d'une autre page) : on montre la page elle-même, pas la liste.
  const key = curKey(); if (key !== S.seen && key !== S.mine) S.list = false; S.seen = key; S.mine = '';
  const Gs = groups(), cur = current(Gs), searching = searchOn(), isProfile = Gs.profile && isSel(...Gs.profile);
  const multi = cur && cur.keys.length > 1 && !isProfile, k = { ci: setCat, si: setSub, part: S.part }, showList = multi && S.list;
  const title = searching ? 'Recherche' : isProfile ? 'Profils' : showList ? cur.label : multi ? partTitle(k) : cur ? cur.label : partTitle(k);
  const back = !searching && multi && !showList ? `<button data-act="set804:back" style="flex:none;align-self:flex-start;display:flex;align-items:center;gap:4px;color:${p.acc};font-size:17px;font-weight:600;padding:16px 28px 0"><span style="font-size:26px;line-height:1">‹</span>${esc(cur.label)}</button>` : '';
  const inner = searching ? results(p) : showList ? listView(p, cur) : partBody(p, k);
  return `<div data-ipad798 style="position:absolute;top:0;right:0;bottom:0;left:0;display:grid;grid-template-columns:min(380px,32%) minmax(0,1fr);background:${p.bgCss || '#000'};color:${p.txt}">
    <div class="scroll" data-settings-scroll="side" style="display:flex;flex-direction:column;padding:16px 16px 20px;background:${hex7(p.card)};border-right:1px solid ${p.light ? '#0000001a' : '#ffffff14'}">${side(p, Gs, cur)}</div>
    <div style="display:flex;flex-direction:column;min-height:0;background:rgba(0,0,0,${p.light ? '.04' : '.3'})">${back}<div style="flex:none;font-size:34px;font-weight:700;padding:${back ? 4 : 22}px 28px 14px">${esc(title)}</div><div class="scroll" data-settings-scroll="body" style="flex:1;min-height:0;padding:0 28px 30px 28px"><div data-part797="${setCat}:${setSub}">${inner}</div></div></div></div>`;
 };
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string' && a.startsWith('set804:')) {
   const x = a.split(':'), Gs = groups();
   const go = (ci, si, part, list) => { setCat = ci; setSub = si; S.part = part || null; S.list = !!list; S.mine = curKey(); if (window.Settings720) { Settings720.query = ''; Settings720.filter = ''; } tab = 'settings'; };
   if (x[1] === 'cat') { const r = allRows(Gs).find(y => y.id === Number(x[2])); if (r) { const k = r.keys[0]; go(k.ci, k.si, k.part, r.keys.length > 1); } render(); return; }
   if (x[1] === 'profile') { if (Gs.profile) go(Gs.profile[0], Gs.profile[1], null, false); render(); return; }
   if (x[1] === 'open') { go(Number(x[2]), Number(x[3]), x[4] || null, false); render(); return; }
   if (x[1] === 'back') { S.list = true; S.mine = curKey(); render(); return; }
   if (x[1] === 'hit') { go(Number(x[2]), Number(x[3]), x[4] || null, false); S.flash = x[5]; render(); return; }
  }
  return act0.apply(this, arguments);
 };
 // La rubrique choisie reste visible à gauche ; un réglage trouvé par la recherche est montré et clignote.
 let shown = '';
 // Défilement mémorisé par page et par morceau (sinon la liste reprenait la position de la page).
 if (window.Settings720) Settings720.key = function () { return [setCat, setSub, S.part || '', S.list ? 'l' : 'p', this.query, this.filter].join('|'); };
 const reveal = () => safe(() => {
  const s = document.querySelector('#screen [data-settings-scroll="side"]'), b = s && s.querySelector(`[data-row804="${safe(() => current(groups()).id, -1)}"]`);
  if (b && s) { const t = b.getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop; if (t < s.scrollTop || t + b.offsetHeight > s.scrollTop + s.clientHeight) s.scrollTop = Math.max(0, t - 80); }
 });
 function flash() {
  const i = Number(S.flash); S.flash = ''; if (!(i >= 0)) return;
  const bd = document.querySelector('#screen [data-settings-scroll="body"]'), r = bd && bd.querySelectorAll('[data-setting-row]')[i]; if (!r) return;
  bd.scrollTop = Math.max(0, r.getBoundingClientRect().top - bd.getBoundingClientRect().top + bd.scrollTop - 60);
  const p = curP || palette(); r.setAttribute('data-flash804', ''); r.style.transition = 'background .4s'; r.style.background = hex7(p.acc) + '55'; r.style.borderRadius = '10px';
  setTimeout(() => { if (r.isConnected) r.style.background = ''; }, 2200);
 }
 let lastTab = '';
 const r0 = window.render;
 window.render = function () {
  if (typeof tab !== 'undefined' && tab === 'settings' && lastTab && lastTab !== 'settings') prevTab = lastTab;
  if (typeof tab !== 'undefined' && tab !== 'settings') { IDX = null; }
  const o = r0.apply(this, arguments);
  if (typeof tab !== 'undefined') lastTab = tab;
  if (typeof tab !== 'undefined' && tab === 'settings') {
   safe(() => cards(curP || palette()));
   if (searchOn() || S.list) document.querySelectorAll('#screen [data-ipad798] [data-settings-scroll="body"] button').forEach(b => { if (/ : explications$/.test(b.textContent.trim())) b.remove(); });
   const k = curKey() + (S.list ? ':l' : ''); if (k !== shown) { shown = k; reveal(); setTimeout(reveal, 0); setTimeout(reveal, 120); }
   if (S.flash !== '') { const f = S.flash; setTimeout(() => { S.flash = f; flash(); }, 60); S.flash = ''; }
  } else shown = '';
  return o;
 };
 window.Settings796 = { groups, current, ORDER, HIDE, SPLIT, S, index, results, partBody };
})();
