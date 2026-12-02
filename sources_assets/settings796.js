/* 7.96 : Réglages rangés comme sur l'iPad. 7.97 : pages qui vont ensemble regroupées (25 lignes au lieu de 47), doublons retirés.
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
 // 7.97 : moins de lignes. Une ligne = une ou plusieurs pages qui vont ensemble, affichées l'une sous l'autre.
 // [nom affiché, icône, couleur, [[rubrique, page], …]]
 const G = (label, ic, col, pages) => ({ label, ic, col, pages });
 const ORDER = [
  [G('Ma voiture', 'car', 'blue', [['Véhicule', 'Apprendre ma voiture'], ['Véhicule', 'Données CAN'], ['Véhicule', 'Alertes'], ['Véhicule', 'Tension batterie']]),
   G("Applis de l'autoradio", 'grid', 'indigo', [['Véhicule', "Applis de l'autoradio"]]),
   G('Transfert depuis le téléphone', 'phone', 'green', [['Carburant et tickets', 'Transfert depuis le téléphone']])],
  [G('Alerte de vitesse', 'gauge', 'red', [['GPS et navigation', 'Alerte de vitesse']]),
   G('Zones de danger et alertes', 'warn', 'orange', [['GPS et navigation', 'Zones de danger'], ['GPS et navigation', 'Alertes de la route']]),
   G('Assistant vocal', 'mic', 'pink', [['GPS et navigation', 'Assistant vocal']])],
  [G('Apparence', 'image', 'teal', [['Accueil et affichage', 'Apparence']]),
   G('Écran, heure et luminosité', 'sun', 'blue', [['Accueil et affichage', 'Nuit, luminosité, pause'], ['Accueil et affichage', 'Heure et date'], ['Accueil et affichage', 'Barre du haut']]),
   G("Écran d'accueil", 'layout', 'indigo', [['Accueil et affichage', "Disposition de l'accueil"], ['Accueil et affichage', 'Barre de raccourcis'], ['Accueil et affichage', 'Toutes les applications']]),
   G('Widget route', 'car', 'blue', [['Widgets', 'Vue voiture et route']]),
   G('Musique', 'music', 'pink', [['Widgets', 'Multimédia'], ['Widgets', 'Pochette et mode concert']])],
  [G('GPS et Waze', 'nav', 'green', [['GPS et navigation', 'Cadre GPS et alignement'], ['GPS et navigation', "Cacher Waze hors de l'accueil"], ['GPS et navigation', 'Vue conducteur'], ['GPS et navigation', 'Adresses']]),
   G('Panneaux', 'sign', 'blue', [['GPS et navigation', "Panneaux d'autoroute"], ['GPS et navigation', "Panneaux dans l'image"]]),
   G('Bouchons en direct', 'traffic', 'orange', [['GPS et navigation', 'Bouchons en direct']])],
  [G('Carburant et stations', 'fuel', 'orange', [['Carburant et tickets', 'Carburant et stations']]),
   G('Trajets et péages', 'route', 'blue', [['Trajets', 'Enregistrement des trajets'], ['Trajets', 'Organisation et données'], ['Trajets', 'Péages (estimation)']]),
   G('Entretien', 'wrench', 'gray', [['Entretien', 'Rappels'], ['Entretien', 'Le point au démarrage']]),
   G('Météo', 'cloud', 'teal', [['Météo', 'Actualisation'], ['Météo', 'Affichage et vigilance'], ['Météo', 'Météo devant toi']])],
  [G('Autorisations', 'shield', 'blue', [['Système', 'Autorisations']]),
   G('Sauvegarde et stockage', 'backup', 'teal', [['Système', 'Sauvegarde'], ['Système', 'Stockage et nettoyage']]),
   G('Mises à jour', 'download', 'gray', [['Système', 'Mises à jour']]),
   G('Diagnostic', 'doc', 'gray', [['Système', 'Rapport de diagnostic'], ['Système', "Rechercher l'affichage"]]),
   G('Fonctions à tester', 'flask', 'purple', [['Système', 'Nouveautés à tester']])],
  [G('À propos et aide', 'info', 'gray', [['Système', 'À propos'], ['Système', 'Nouveautés'], ['Système', 'Aide et visites guidées']])]
 ];
 // Titres des parties dans une ligne qui regroupe plusieurs pages (sinon le nom de la page).
 const PART = { 'Véhicule|Alertes': 'Alertes du véhicule', 'Entretien|Rappels': "Rappels d'entretien", 'Météo|Actualisation': 'Actualisation', "GPS et navigation|Panneaux d'autoroute": 'Panneaux par-dessus l’écran', "GPS et navigation|Panneaux dans l'image": 'Panneaux dans le décor', "Système|Rechercher l'affichage": 'Rechercher l’affichage' };
 // Doublons et lignes sans réglage retirés : [rubrique|page, début du titre de la ligne]
 const HIDE = [['Véhicule|Alertes', /^Alerte vitesse au-delà/], ['Accueil et affichage|Barre du haut', /^Changer de profil/]];
 const PROFILE = ['Système', 'Profils'];
 const norm = s => String(s).replace(/[’‘]/g, "'").trim();
 const find = (cat, sub) => { const ci = SETCATS.findIndex(c => norm(c[0]) === norm(cat)); if (ci < 0) return null; const si = SETCATS[ci][1].findIndex(s => norm(s[0]) === norm(sub)); return si < 0 ? null : [ci, si]; };
 // Lignes réelles : seulement les pages qui existent ; toute page sans place prévue garde sa propre ligne à la fin.
 function groups() {
  const used = new Set(), out = [];
  const pr = find(...PROFILE); if (pr) used.add(pr.join(':'));
  ORDER.forEach(g => {
   const rows = g.map(r => { const ks = r.pages.map(([c, s]) => find(c, s)).filter(k => k && !used.has(k.join(':'))); if (!ks.length) return null; ks.forEach(k => used.add(k.join(':'))); return { label: r.label, ic: r.ic, col: C[r.col] || r.col, keys: ks, ci: ks[0][0], si: ks[0][1] }; }).filter(Boolean);
   if (rows.length) out.push(rows);
  });
  const rest = [];
  SETCATS.forEach(([cn, subs], ci) => subs.forEach(([sn], si) => { if (!used.has(ci + ':' + si)) rest.push({ label: subs.length > 1 ? sn : cn, ic: 'dot', col: C.gray, keys: [[ci, si]], ci, si }); }));
  if (rest.length) out.push(rest);
  return { profile: pr, groups: out };
 }
 const has = (r, ci, si) => r.keys.some(k => k[0] === ci && k[1] === si);
 const current = Gs => { for (const g of Gs.groups) for (const r of g) if (has(r, setCat, setSub)) return r; return null; };
 const partBody = (p, ci, si) => {
  const key = SETCATS[ci][0] + '|' + SETCATS[ci][1][si][0];
  let html = ''; try { html = SETCATS[ci][1][si][1](p); } catch (e) { html = `<div style="color:#FF6B6B">Erreur : ${esc(e.message)}</div>`; }
  const hide = HIDE.filter(h => norm(h[0]) === norm(key)); if (!hide.length) return html;
  const tp = document.createElement('template'); tp.innerHTML = html;
  tp.content.querySelectorAll('[data-setting-row]').forEach(r => { const t = (r.firstElementChild ? r.firstElementChild.textContent : r.textContent).trim(); if (hide.some(h => h[1].test(t))) r.remove(); });
  return tp.innerHTML;
 };
 function body(p, r) {
  if (!r) return partBody(p, setCat, setSub);
  if (r.keys.length === 1) return partBody(p, r.keys[0][0], r.keys[0][1]);
  return r.keys.map(([ci, si]) => { const key = SETCATS[ci][0] + '|' + SETCATS[ci][1][si][0]; const title = PART[Object.keys(PART).find(k => norm(k) === norm(key))] || SETCATS[ci][1][si][0];
   return `<div data-part797="${ci}:${si}" style="margin:6px 0 22px"><div style="font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--mut797);margin:4px 2px 6px">${esc(title)}</div>${partBody(p, ci, si)}</div>`; }).join('');
 }
 const icon = (k, col, size) => `<span style="flex:none;width:${size}px;height:${size}px;border-radius:${Math.round(size * .26)}px;background:${col};display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="${Math.round(size * .62)}" height="${Math.round(size * .62)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${I[k] || I.dot}</svg></span>`;
 const isSel = (ci, si) => ci === setCat && si === setSub;
 function row(p, r) {
  const sel = has(r, setCat, setSub);
  return `<button data-act="scat:${r.ci}:${r.si}" data-ipad796="${r.ci}:${r.si}" style="display:flex;align-items:center;gap:12px;width:100%;min-height:48px;padding:0 12px;text-align:left;font-size:15px;font-weight:500;${sel ? `background:${p.acc};color:${p.onAcc}` : `color:${p.txt}`}">${icon(r.ic, r.col, 30)}<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.label)}</span><span style="opacity:.45;font-size:20px;line-height:1">›</span></button>`;
 }
 const sep = p => `<div style="height:1px;margin-left:54px;background:${p.mut};opacity:.22"></div>`;
 function side(p, G) {
  let html = `<div style="font-size:26px;font-weight:700;padding:4px 6px 12px">Réglages</div>`;
  if (G.profile) {
   const [ci, si] = G.profile, sel = isSel(ci, si), name = safe(() => profiles()[profIdx()], '') || 'Profil';
   html += `<button data-act="scat:${ci}:${si}" data-ipad796="${ci}:${si}" style="display:flex;align-items:center;gap:14px;width:100%;padding:12px;border-radius:14px;margin-bottom:18px;text-align:left;background:${sel ? p.acc : p.card2};color:${sel ? p.onAcc : p.txt}"><span style="flex:none;width:52px;height:52px;border-radius:50%;background:${sel ? p.onAcc : p.acc};color:${sel ? p.acc : p.onAcc};display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700">${esc(String(name).charAt(0).toUpperCase())}</span><span style="flex:1;min-width:0"><span style="display:block;font-size:18px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(name)}</span><span style="display:block;font-size:13px;opacity:.7">Profils et conducteurs</span></span><span style="opacity:.45;font-size:20px">›</span></button>`;
  }
  html += G.groups.map(g => `<div style="background:${p.card2};border-radius:14px;overflow:hidden;margin-bottom:18px;flex:none">${g.map(r => row(p, r)).join(sep(p))}</div>`).join('');
  return html;
 }
 const pageSettings0 = window.pageSettings;
 window.pageSettings = function (p) {
  if (window.Settings720 && Settings720.active()) return pageSettings0(p);
  // 7.97 : une rubrique introuvable (setCat = -1) figeait tout l'écran ; on revient à la première page.
  if (!(setCat >= 0 && setCat < SETCATS.length)) { setCat = 0; setSub = 0; }
  if (!(setSub >= 0 && setSub < SETCATS[setCat][1].length)) setSub = 0;
  const G = groups(), cur = current(G), title = G.profile && isSel(...G.profile) ? 'Profils' : cur ? cur.label : safe(() => SETCATS[setCat][1][setSub][0], '');
  const html = `<div style="--mut797:${p.mut}">${body(p, cur)}</div>`;
  return pageFrame(p, `${window.Settings720 ? Settings720.toolbar(p) : ''}<div style="display:grid;grid-template-columns:min(340px,34%) minmax(0,1fr);gap:12px;flex:1;min-height:0">
    <div class="scroll" data-settings-scroll="side" style="${card(p, 'padding:12px 10px;display:flex;flex-direction:column')}">${side(p, G)}</div>
    <div style="${card(p, 'padding:14px 18px;display:flex;flex-direction:column;min-height:0')}"><div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin-bottom:10px"><span></span><div style="font-size:19px;font-weight:700;text-align:center">${esc(title)}</div><div style="justify-self:end">${chipBtn(p, 'tab:home', 'Fermer')}</div></div><div class="scroll" data-settings-scroll="body" style="flex:1;min-height:0;padding-right:6px">${html}</div></div></div>`);
 };
 // La ligne choisie reste visible dans la colonne de gauche.
 let shown = '';
 const reveal = () => safe(() => {
  const G = groups(), r = current(G), b = r && document.querySelector(`#screen [data-ipad796="${r.ci}:${r.si}"]`), s = b && b.closest('[data-settings-scroll="side"]'); if (!b || !s) return;
  const t = b.getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop;
  if (t < s.scrollTop || t + b.offsetHeight > s.scrollTop + s.clientHeight) s.scrollTop = Math.max(0, t - 80);
 });
 const r0 = window.render;
 window.render = function () {
  const o = r0.apply(this, arguments);
  if (typeof tab !== 'undefined' && tab === 'settings') safe(() => {   // bouton d'aide : nom de la ligne, pas de la page du dessous
   const r = current(groups()); if (!r || r.keys.length < 2) return;
   document.querySelectorAll('#screen [data-settings-scroll="body"] button').forEach(b => { if (/ : explications$/.test(b.textContent.trim()) && b.childElementCount === 0) b.textContent = 'ⓘ ' + r.label + ' : explications'; });
  });
  if (typeof tab !== 'undefined' && tab === 'settings') { const k = setCat + ':' + setSub; if (k !== shown) { shown = k; reveal(); setTimeout(reveal, 0); setTimeout(reveal, 120); } } else shown = '';
  return o;
 };
 window.Settings796 = { groups, current, ORDER, HIDE };
})();
