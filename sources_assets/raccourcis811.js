/* 8.11 : raccourcis plus utiles, et Waze qui suit la barre de gauche.
   - Le cadre GPS se recale tout seul quand la barre de gauche se plie ou s'ouvre (et dès que le cadre bouge).
   - Raccourcis « action » : appeler un contact favori, ouvrir une page de l'appli, mode nuit, recherche.
     Jusqu'à 12 raccourcis, 6 par page, des points pour changer de page.
   - Appui long sur un raccourci : petit menu (dans le cadre, plein écran, déplacer, remplacer, retirer).
   - Recherche unique (loupe en haut) : applis, pages de l'appli, réglages, contacts.
   - Glisser le doigt depuis le bord gauche : la barre sort. Bouton « Revenir à … » vers la dernière appli ouverte. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const MAX = 12, PER = 6;
 const P = () => curP || palette();
 const key = () => 'arApps_' + profIdx();

 // ================= 1. Waze suit la barre de gauche =================
 let pushed = safe(() => (store.get('gbLastRect', null) || {}).r.join(','), '');
 function rectNow() { return safe(() => Frame710.rect(true), null); }
 function kick(why) {
  if (tab !== 'home' || document.hidden) return;
  if (safe(() => Frame710.embedded(), false)) { safe(() => Frame710.sync()); return; }
  if (!gbLive || gbMode() !== 'cadre') return;
  const r = rectNow(); if (!r) return;
  const k = r.join(','); if (k === pushed) return;
  pushed = k;
  const prev = store.get('gbLastRect', null);
  if (prev && prev.pk === gbPk() && Array.isArray(prev.r) && prev.r.join(',') === k) return;   // déjà recalé par l'ancien suivi
  safe(() => { if (window.Window723) Window723.retryAt = 0; });
  gbKey = '';
  let ok = false;
  try { const n = window.GpsDock; ok = !!(n && n.gpsResize && n.gpsResize(gbPk(), ...r)); } catch (e) { ok = false; }
  if (!ok) safe(() => gbLaunch(true, why || 'le cadre a bougé', true));
  // Évite que l'ancien suivi relance une 2e fois pour le même cadre.
  store.set('gbLastRect', { pk: gbPk(), r, t: Date.now() });
  safe(() => dlogAdd('cadre', `8.11 : cadre recalé (${why || 'cadre déplacé'}) [${k}] → ${ok ? 'redimensionné' : 'rouvert dans le cadre'}`));
 }
 function kickSoon(why) { [350, 1100, 2400].forEach(t => setTimeout(() => kick(why), t)); }
 // Surveillance : le cadre doit rester au même endroit deux fois de suite avant qu'on bouge Waze (pas pendant un glissement de page).
 let seen = '';
 setInterval(() => {
  if (tab !== 'home' || document.hidden || editing) { seen = ''; return; }
  const r = rectNow(); const k = r ? r.join(',') : '';
  if (k && k === seen && k !== pushed) kick('le cadre a changé de taille');
  seen = k;
 }, 1200);
 window.addEventListener('resize', () => kickSoon('taille de l\'écran'));

 function setFold(open) {
  store.set('dockFold807', !open);
  safe(() => Forme807 && render());
  safe(() => window.dispatchEvent(new Event('resize')));
  kickSoon(open ? 'barre de gauche ouverte' : 'barre de gauche repliée');
 }

 // ================= 2. Types de raccourcis =================
 const SVG = {
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3"/><path d="M7 8h5"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 17V9a4 4 0 0 1 4-4h6M18 7v8a4 4 0 0 1-4 4H8"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  game: '<rect x="2" y="7" width="20" height="11" rx="4"/><path d="M7 11v3M5.5 12.5h3M15 12h.01M18 13h.01"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  page: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  open: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  del: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  apps: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
 };
 const svg = (d, s = 26, c = 'currentColor') => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const ICON_FOR = { stations: 'fuel', pleins: 'fuel', conso: 'fuel', tickets: 'fuel', hist: 'route', charts: 'chart', stats: 'chart', mois: 'cal', eco: 'chart', plan: 'wrench', log: 'wrench', moteur: 'wrench', bilan: 'cal' };
 // Pages de l'appli (lues au moment voulu : d'autres fichiers ajoutent des onglets).
 function pages() {
  const L = [];
  safe(() => tripSubs.forEach(([id, l]) => L.push(['tsub:' + id, l, 'Trajets', ICON_FOR[id] || 'route'])));
  safe(() => svcSubs.forEach(([id, l]) => L.push(['ssub:' + id, l, 'Entretien', ICON_FOR[id] || 'wrench'])));
  if (safe(() => TABS.some(t => t[0] === 'games'), false)) L.push(['tab:games', 'Jeux', 'Jeux', 'game']);
  if (safe(() => TABS.some(t => t[0] === 'outils'), false)) L.push(['tab:outils', 'Applis', 'Applis', 'page']);   // 8.18
  if (window.Stats818) L.push(['tsub:stats818', 'Mes stats', 'Trajets', 'chart']);
  safe(() => (window.Applis818 ? Applis818.subs() : []).forEach(([id, l]) => L.push(['asub818:' + id, l, 'Applis', 'page'])));
  return L;
 }
 const favs = () => safe(() => Import805.favs(), []) || [];
 const nightOn = () => store.get('nightMode', '') === 'toujours';
 const ACTIONS = { nuit: ['Mode nuit', 'moon'], cherche: ['Rechercher', 'search'], soleil: ['Plein soleil', 'sun'] };   // 8.18 : plein soleil
 function iconBox(s, inner, bg, round) {
  return `<span class="fic" style="--ics:${s}px;background:${bg};${round ? 'border-radius:50%;' : ''}box-shadow:0 5px 12px #000a;color:#fff">${inner}</span>`;
 }
 function info(k) {
  if (k.indexOf('p:') === 0) { const a = k.slice(2), pg = pages().find(x => x[0] === a); return pg ? { kind: 'page', label: pg[1], sub: pg[2], icon: pg[3], act: a } : { kind: 'page', label: 'Page', sub: '', icon: 'page', act: a }; }
  if (k.indexOf('c:') === 0) { const tel = k.slice(2), c = favs().find(x => x.tel === tel); return { kind: 'contact', label: c ? c.name || c.nom || tel : tel, tel }; }
  if (k.indexOf('x:') === 0) { const a = ACTIONS[k.slice(2)] || ['?', 'page']; return { kind: 'action', label: k === 'x:nuit' && nightOn() ? 'Mode jour' : a[0], icon: a[1], act: k.slice(2) }; }
  return null;
 }
 const t0 = window.arTile;
 window.arTile = function (k, s, p) {
  const n = info(String(k || ''));
  if (!n) return t0.apply(this, arguments);
  if (n.kind === 'contact') {
   const badge = `<span style="position:absolute;right:-5px;bottom:-5px;width:${Math.round(s * .36)}px;height:${Math.round(s * .36)}px;border-radius:50%;background:#34C759;display:flex;align-items:center;justify-content:center;border:2px solid #16171B">${svg(SVG.phone, Math.round(s * .2), '#fff')}</span>`;
   return [`<span style="position:relative;display:inline-flex">${iconBox(s, `<b style="font-size:${Math.round(s * .4)}px">${esc(String(n.label).charAt(0).toUpperCase())}</b>`, '#2E6B4A', true)}${badge}</span>`, n.label];
  }
  const col = n.kind === 'action' ? '#3A3F57' : '#2B4C7E';
  return [iconBox(s, svg(SVG[n.icon] || SVG.page, Math.round(s * .5), '#fff'), col), n.label];
 };
 function runKey(k) {
  const n = info(k); if (!n) return false;
  if (n.kind === 'page') { act(n.act); return true; }
  if (n.kind === 'contact') { if (!(A && A.openUrl && A.openUrl('tel:' + n.tel))) toast('Appel impossible depuis l’autoradio : compose ' + n.tel + ' sur le téléphone.'); return true; }
  if (n.act === 'nuit') {
   if (nightOn()) store.set('nightMode', store.get('nuitAvant811', 'auto') || 'auto');
   else { store.set('nuitAvant811', store.get('nightMode', '') || 'auto'); store.set('nightMode', 'toujours'); }
   safe(() => lumApply()); render(); toast(nightOn() ? 'Mode nuit' : 'Mode jour (réglage d’avant remis)'); return true;
  }
  if (n.act === 'cherche') { openSearch(); return true; }
  if (n.act === 'soleil') { safe(() => window.Divers818 && Divers818.sun()); return true; }
  return true;
 }

 // ---- rangée du bas : 6 par page, jusqu'à 12 ----
 let pg = 0;
 const r0 = GBLOCKS.apps.r;
 GBLOCKS.apps.r = function (p, w, h) {
  if (!(w >= 3 && h <= 1.5)) return r0.apply(this, arguments);
  const L = arApps(), s = 64;
  const slots = L.map((k, i) => ({ k, i }));
  if (arEdit && L.length < MAX) slots.push({ plus: true });
  const n = Math.max(1, Math.ceil(slots.length / PER)); pg = Math.min(pg, n - 1);
  // 6 raccourcis ou moins : exactement l'affichage d'avant (barre compacte, bouton ✎…).
  if (n === 1) return r0.apply(this, arguments);
  const view = slots.slice(pg * PER, pg * PER + PER);
  const items = view.map(o => {
   if (o.plus) return `<button data-act="arapp:pick:new" style="display:flex;flex-direction:column;align-items:center;gap:8px;color:${p.txt};width:${s + 30}px"><span style="width:${s}px;height:${s}px;border-radius:22%;border:2px dashed ${p.txt}88;display:flex;align-items:center;justify-content:center;font-size:34px">+</span><span style="font-size:14px;font-weight:600">Ajouter</span></button>`;
   const [tile, nm] = window.arTile(o.k, s, p), i = o.i;
   return `<div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;width:${s + 30}px">
      <button data-act="${arEdit ? 'arapp:pick:' + i : 'arapp:open:' + i}" style="display:flex;flex-direction:column;align-items:center;gap:8px;color:${p.txt};${arEdit ? 'animation:fjig .28s infinite alternate' : ''}">${tile}<span style="font-size:14px;font-weight:600;max-width:${s + 30}px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(nm)}</span></button>
      ${arEdit ? `<button data-act="arapp:del:${i}" aria-label="Retirer" style="position:absolute;top:-8px;right:4px;width:28px;height:28px;border-radius:50%;background:#E53935;color:#fff;font-size:20px;font-weight:800;line-height:28px;box-shadow:0 2px 6px #0008">−</button>` : ''}</div>`;
  }).join('') + (n > 1 ? `<div style="width:${s + 30}px"></div>`.repeat(PER - view.length) : '');
  const dots = n > 1 ? `<div data-ar811dots style="position:absolute;top:0;left:50%;transform:translateX(-50%);display:flex;gap:2px">${Array.from({ length: n }, (_, j) => `<button data-act="ar811:pg:${j}" aria-label="Page ${j + 1} des raccourcis" style="width:30px;height:8px;display:flex;align-items:center;justify-content:center"><span style="display:block;width:${j === pg ? 14 : 5}px;height:4px;border-radius:2px;background:${j === pg ? p.acc : p.txt + '55'}"></span></button>`).join('')}</div>` : '';
  const arrow = n > 1 && !arEdit ? `<button data-act="ar811:pg:${(pg + 1) % n}" aria-label="Autres raccourcis" style="width:34px;align-self:stretch;display:flex;align-items:center;justify-content:center;color:${p.txt}aa">${svg(pg + 1 < n ? SVG.right : SVG.left, 22)}</button>` : '';
  const done = arEdit ? `<button data-act="arapp:done" style="position:absolute;top:8px;right:10px;height:34px;padding:0 14px;border-radius:17px;background:${p.acc};color:${p.onAcc};font-weight:700;font-size:14px">OK</button>` : '';
  const pen = arEdit || safe(() => window.Try750 && !Try750.on('bar754'), false) ? '' : `<button data-act="bar754:edit" aria-label="Modifier les applis" style="position:absolute;top:4px;right:6px;width:30px;height:30px;border-radius:50%;background:${p.card2};color:${p.txt};font-size:15px;display:flex;align-items:center;justify-content:center">✎</button>`;
  const html = `<div data-arapps data-ar811 style="${card(p, 'position:relative;padding:10px 16px;display:flex;justify-content:space-around;align-items:center;height:100%')}">${items}${arrow}${dots}${done}${pen}</div>`;
  // Même réduction que la barre compacte (7.20) : icônes 42 px, marges serrées.
  return safe(() => Compact720.compact(), false) ? html.replace(/--ics:64px/g, '--ics:42px').replace(/width:64px;height:64px/g, 'width:42px;height:42px').replace(/padding:10px 16px/g, 'padding:5px 12px').replace(/gap:8px/g, 'gap:4px').replace(/font-size:14px/g, 'font-size:12px') : html;
 };

 // ---- choix d'un raccourci : sections « Pages de l'appli », « Actions », « Contacts favoris » ----
 const pk0 = window.arPickHtml;
 window.arPickHtml = function (p) {
  const html = pk0.apply(this, arguments); if (!html) return html;
  const L = arApps();
  const cell = k => { const [tile, nm] = window.arTile(k, 58, p), on = L.includes(k);
   return `<button data-act="arapp:set:${esc(k)}" style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 4px;border-radius:14px;color:${p.txt};${on ? `background:${p.acc}22;box-shadow:inset 0 0 0 2px ${p.acc}` : ''}">${tile}<span style="font-size:13px;font-weight:600;max-width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(nm)}</span></button>`; };
  const grid = (t, keys) => keys.length ? `<div style="font-size:13px;opacity:.75;margin:14px 0 8px">${t}</div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px">${keys.map(cell).join('')}</div>` : '';
  const fl = favs().filter(c => c && c.tel).map(c => 'c:' + c.tel);
  const extra = grid('Actions', ['x:nuit', 'x:cherche', 'x:soleil']) + grid('Pages de l\'appli', pages().map(x => 'p:' + x[0]))
   + (fl.length ? grid('Appeler un contact favori', fl) : `<div style="font-size:13px;opacity:.6;margin:14px 0 0">Contacts favoris : ajoute-les dans Réglages → Transfert → Thème et contacts, ils apparaîtront ici.</div>`);
  const anchor = '<div style="font-size:13px;opacity:.75;margin:14px 0 8px">Tes applis installées</div>';
  const out = html.indexOf(anchor) >= 0 ? html.replace(anchor, extra + anchor) : html;
  return out.replace('>Ajouter une appli<', '>Ajouter un raccourci<');
 };

 // ================= 3. Appui long : menu =================
 let menu = null;
 function menuHtml(p) {
  if (menu == null) return '';
  const L = arApps(), k = L[menu]; if (!k) { menu = null; return ''; }
  const [, nm] = window.arTile(k, 40, p), isApp = k.indexOf('a:') === 0;
  const it = (a, ic, t, red) => `<button data-act="ar811:m:${a}" style="display:flex;align-items:center;gap:14px;width:100%;min-height:54px;padding:0 16px;border-radius:10px;text-align:left;font-size:17px;font-weight:600;color:${red ? '#FF6B61' : p.txt}">${svg(SVG[ic], 22)}${t}</button>`;
  return `<div data-noswipe style="position:absolute;inset:0;z-index:6000;background:#0008;display:flex;align-items:center;justify-content:center" data-act="ar811:m:close">
   <div data-noswipe data-act="arapp:noop" onclick="event.stopPropagation()" style="width:340px;padding:8px;border-radius:16px;font-family:Inter,system-ui,sans-serif;background:${p.light ? '#fff' : '#202127'};box-shadow:inset 0 0 0 1px #FFFFFF18,0 20px 50px #000b">
    <div style="padding:10px 16px;color:${p.mut};font-size:14px">${esc(nm)}</div>
    ${isApp ? it('cadre', 'open', 'Ouvrir dans le cadre GPS') + it('full', 'full', 'Plein écran') : it('run', 'full', 'Ouvrir')}
    ${menu > 0 ? it('left', 'left', 'Déplacer à gauche') : ''}${menu < L.length - 1 ? it('right', 'right', 'Déplacer à droite') : ''}
    ${it('swap', 'swap', 'Remplacer par…')}${it('edit', 'edit', 'Modifier tous les raccourcis')}${it('del', 'del', 'Retirer', true)}</div></div>`;
 }
 function menuAct(a) {
  const L = arApps().slice(), i = menu, k = L[i]; menu = null;
  if (a === 'close' || !k) { render(); return; }
  if (a === 'cadre') { const pk = k.slice(2); render(); act('gb:pick:' + pk); setTimeout(() => safe(() => gbLaunch(true, 'raccourci ouvert dans le cadre', true)), 600); return; }
  if (a === 'full') { render(); launch(k); return; }
  if (a === 'run') { render(); runKey(k); return; }
  if (a === 'left' || a === 'right') { const j = a === 'left' ? i - 1 : i + 1; if (j >= 0 && j < L.length) { [L[i], L[j]] = [L[j], L[i]]; store.set(key(), L); pg = Math.floor(j / PER); } render(); return; }
  if (a === 'swap') { arPick = i; render(); return; }
  if (a === 'edit') { arEdit = true; render(); return; }
  if (a === 'del') { L.splice(i, 1); store.set(key(), L); render(); toast('Raccourci retiré.'); return; }
 }
 function launch(k) { const pk = k.slice(2); if (A && A.launch) { if (!launch745(pk)) toast('Appli introuvable.'); } else toast('Aperçu : ouvrirait ' + pk); }

 // ================= 4. Recherche unique =================
 let srch = null, found = [];
 function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
 function allEntries() {
  const E = [];
  pages().forEach(([a, l, s, ic]) => E.push({ g: 'Pages de l’appli', t: l, s: s === l ? '' : s + ' › ' + l, ic, m: l + ' ' + s, run: () => act(a) }));
  safe(() => SETCATS.forEach(([cn, subs], ci) => subs.forEach(([sn], si) => E.push({ g: 'Réglages', t: sn, s: 'Réglages › ' + cn, m: sn + ' ' + cn, ic: 'gear', run: () => { setCat = ci; setSub = si; tab = 'settings'; render(); } }))));
  safe(() => allApps().forEach(a => E.push({ g: 'Applis', t: a.l, s: 'Appli installée', m: a.l, pk: a.p, run: () => launch('a:' + a.p) })));
  favs().filter(c => c && c.tel).forEach(c => E.push({ g: 'Contacts', t: c.name || c.nom || c.tel, s: 'Appeler · ' + c.tel, m: (c.name || c.nom || '') + ' appeler ' + c.tel, ic: 'phone', run: () => runKey('c:' + c.tel) }));
  E.push({ g: 'Pages de l’appli', t: nightOn() ? 'Mode jour' : 'Mode nuit', s: 'Action', m: 'mode nuit jour sombre', ic: 'moon', run: () => runKey('x:nuit') });
  E.push({ g: 'Pages de l’appli', t: 'Plein soleil', s: 'Action · contraste maximal', m: 'plein soleil contraste lumiere lisible', ic: 'sun', run: () => runKey('x:soleil') });
  return E;
 }
 function results(q) {
  const n = norm(q).trim(); if (!n) return [];
  const words = n.split(/\s+/);
  return allEntries().map(e => { const h = norm(e.m || e.t); if (!words.every(w => h.includes(w))) return null; return { e, sc: norm(e.t).startsWith(words[0]) ? 0 : norm(e.t).includes(words[0]) ? 1 : 2 }; })
   .filter(Boolean).sort((a, b) => a.sc - b.sc).slice(0, 24).map(x => x.e);
 }
 function listHtml(p) {
  if (!srch.q.trim()) return `<div style="color:${p.mut};font-size:15px;padding:18px 6px">Tape quelques lettres : une appli, une page (Stations, Pleins…), un réglage ou un contact.</div>`;
  found = results(srch.q);
  if (!found.length) return `<div style="color:${p.mut};font-size:15px;padding:18px 6px">Rien trouvé pour « ${esc(srch.q)} ».</div>`;
  let g = '';
  return found.map((e, i) => { const head = e.g !== g ? `<div style="grid-column:1/-1;color:${p.mut};font-size:12.5px;letter-spacing:.06em;margin:8px 4px 2px">${esc(e.g.toUpperCase())}</div>` : ''; g = e.g;
   const ico = e.pk ? window.arTile('a:' + e.pk, 34, p)[0] : `<span style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;flex:none">${svg(SVG[e.ic] || SVG.page, 22)}</span>`;
   return `${head}<button data-act="ar811:go:${i}" style="display:flex;align-items:center;gap:14px;min-height:58px;padding:8px 14px;border-radius:10px;background:${p.txt}0c;color:${p.txt};text-align:left">${ico}<span style="min-width:0"><span style="display:block;font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.t)}</span><span style="display:block;font-size:13px;color:${p.mut};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.s)}</span></span></button>`; }).join('');
 }
 function searchHtml(p) {
  if (!srch) return '';
  return `<div data-noswipe data-search811 style="position:absolute;inset:0;z-index:6100;background:${p.light ? '#f2f3f6f2' : '#0B0C0Fee'};display:flex;justify-content:center;padding-top:40px;font-family:Inter,system-ui,sans-serif">
   <div style="width:820px;display:flex;flex-direction:column;min-height:0">
    <div style="display:flex;gap:10px"><label style="flex:1;display:flex;align-items:center;gap:12px;height:58px;padding:0 18px;border-radius:14px;background:${p.light ? '#fff' : '#202127'};box-shadow:inset 0 0 0 1px ${p.txt}22;color:${p.txt}">${svg(SVG.search, 24)}
     <input data-q811 value="${esc(srch.q)}" placeholder="Applis, pages, réglages, contacts" autocomplete="off" style="flex:1;min-width:0;height:100%;background:none;border:0;outline:0;color:${p.txt};font-size:20px"></label>
     <button data-act="ar811:close" style="height:58px;padding:0 20px;border-radius:14px;background:${p.light ? '#fff' : '#202127'};color:${p.txt};font-weight:700;font-size:16px">Fermer</button></div>
    <div data-res811 style="display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;margin-top:14px;overflow:auto;max-height:540px;align-content:start">${listHtml(p)}</div></div></div>`;
 }
 function openSearch() { srch = { q: '' }; render(); setTimeout(() => safe(() => document.querySelector('[data-q811]').focus()), 60); }
 document.addEventListener('input', e => {
  if (!srch || !e.target || !e.target.matches || !e.target.matches('[data-q811]')) return;
  srch.q = e.target.value; const box = document.querySelector('[data-res811]'); if (box) box.innerHTML = listHtml(P());
 });

 // ================= 5. Bord gauche + « Revenir à … » =================
 // 5a. Dernière appli ouverte depuis l'accueil (hors appli du cadre GPS).
 const l0 = window.launch745;
 window.launch745 = function (pk) {
  const ok = l0.apply(this, arguments);
  if (ok && pk && String(pk).indexOf(',') < 0 && pk !== safe(() => gbPk(), '')) store.set('last811', { pk: String(pk), t: Date.now() });
  return ok;
 };
 function lastApp() { const l = store.get('last811', null); if (!l || !l.pk || Date.now() - l.t > 12 * 3600e3) return null; const a = safe(() => allApps().find(x => x.p === l.pk), null); return a ? { pk: l.pk, name: a.l } : null; }
 // 8.14 : seulement la loupe, juste après l'onglet « Jeux » (dans la rangée des onglets). Plus de « Revenir à » :
 // l'heure et la roue reprennent leur place d'avant.
 function topButtons() {
  const s = document.getElementById('screen'); if (!s) return;
  s.querySelectorAll('[data-top811]').forEach(e => e.remove());
  const tabs = [...s.querySelectorAll('[data-act^="tab:"]')]; if (!tabs.length) return;
  const last = tabs[tabs.length - 1], h = last.offsetHeight || 42;
  last.insertAdjacentHTML('afterend', `<button data-top811 data-act="ar811:search" aria-label="Rechercher" style="height:${h}px;width:${h + 8}px;display:flex;align-items:center;justify-content:center;flex:none;color:inherit;opacity:.85">${svg(SVG.search, 22)}</button>`);
  // jamais de débordement (Trajets a ses sous-onglets dans la barre du haut)
  if (s.scrollWidth > s.clientWidth + 1) { const e = s.querySelector('[data-top811]'); if (e) e.remove(); }
 }
 // 5b. Glisser depuis le bord gauche : la barre sort.
 let sw = null;
 document.addEventListener('pointerdown', e => {
  const s = document.getElementById('screen'); if (!s || srch || menu != null) return;
  const r = s.getBoundingClientRect(), k = r.width / (s.offsetWidth || r.width || 1);
  if (e.clientX - r.left <= 26 * k && store.get('dockFold807', true) !== false) sw = { x: e.clientX, y: e.clientY, k };
 }, true);
 document.addEventListener('pointermove', e => {
  if (!sw) return;
  const dx = e.clientX - sw.x, dy = Math.abs(e.clientY - sw.y);
  if (dy > 80 * sw.k) { sw = null; return; }
  if (dx > 60 * sw.k) { sw = null; setFold(true); safe(() => toast('Barre ouverte. La flèche à gauche la replie.')); }
 }, true);
 document.addEventListener('pointerup', () => { sw = null; }, true);
 document.addEventListener('pointercancel', () => { sw = null; }, true);

 // ================= Rendu et actions =================
 const rr = window.render;
 window.render = function () {
  const o = rr.apply(this, arguments);
  safe(topButtons);
  safe(() => {
   ['ar811Menu', 'ar811Search'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); });
   const p = P(), host = document.getElementById('stage') || document.body;
   const m = menuHtml(p); if (m) { const d = document.createElement('div'); d.id = 'ar811Menu'; d.innerHTML = m; host.appendChild(d); }
   const q = searchHtml(p); if (q) { const d = document.createElement('div'); d.id = 'ar811Search'; d.innerHTML = q; host.appendChild(d); }
  });
  return o;
 };
 const a0 = window.act;
 window.act = function (a, long) {
  if (a === 'fold807') {
   const was = store.get('dockFold807', true) !== false, o = a0.apply(this, arguments), now = store.get('dockFold807', true) !== false;
   if (was !== now) kickSoon(now ? 'barre de gauche repliée' : 'barre de gauche ouverte');
   return o;
  }
  if (typeof a === 'string' && a.indexOf('ar811:') === 0) {
   const r = a.slice(6);
   if (r.indexOf('pg:') === 0) { pg = +r.slice(3) || 0; render(); return; }
   if (r.indexOf('m:') === 0) { menuAct(r.slice(2)); return; }
   if (r === 'search') { openSearch(); return; }
   if (r === 'close') { srch = null; render(); return; }
   if (r.indexOf('go:') === 0) { const e = found[+r.slice(3)]; srch = null; render(); if (e) safe(() => e.run()); return; }
   if (r === 'back') { const l = lastApp(); if (l) launch('a:' + l.pk); return; }
   return;
  }
  if (typeof a === 'string' && a.indexOf('arapp:') === 0) {
   const parts = a.split(':'), k = parts[1], i = +parts[2], L = arApps().slice();
   if (k === 'open') {
    if (long) { menu = i; render(); return; }
    const it = L[i] || '';
    if (info(it)) { runKey(it); return; }
    return a0.apply(this, arguments);
   }
   if (k === 'set') {
    const val = a.slice('arapp:set:'.length);
    if (arPick === 'new') { if (L.length >= MAX) { toast('12 raccourcis au maximum : retires-en un d’abord.'); arPick = null; render(); return; } L.push(val); pg = Math.floor((L.length - 1) / PER); }
    else if (arPick != null) L[arPick] = val;
    store.set(key(), L.slice(0, MAX)); arPick = null; render(); return;
   }
   if (k === 'del') { L.splice(i, 1); store.set(key(), L); render(); return; }
  }
  return a0.apply(this, arguments);
 };
 window.Raccourcis811 = { info, runKey, results: q => results(q).map(e => e.g + ' | ' + e.t), kick, setFold, lastApp, page: () => pg, openSearch };
})();
