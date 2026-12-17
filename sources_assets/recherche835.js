/* 8.35 : recherche intelligente partout.
   Dès 1 lettre, propositions anticipées sous le champ (ex. « P » puis
   « PI » propose pizzeria, parking, pharmacie…), historique,
   favoris, catégories, lieux proches quand ils sont connus, fautes
   tolérées (accents, lettres inversées, 1 faute), toucher une
   proposition remplit le champ ET lance la recherche de la page.
   Branché sur toutes les recherches de l'application : Autour de
   moi, Stations, Tram et bus, Voyages, Télé, Paramètres, filtres
   (Autour, Entretien) et tout champ de recherche présent ou futur.
   Aucune donnée inventée : catégories et mots-clés réels de
   l'application, favoris/historique réels, lieux proches seulement
   s'ils sont déjà connus de la page. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
 const escH = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

 // ---------- dictionnaires par contexte (catégories réelles + mots utiles) ----------
 const LIEUX = ['pizzeria', 'pizza', 'kebab', 'restaurant', 'burger', 'tacos', 'sushi', 'boulangerie', 'supermarché',
  'pharmacie', 'parking', 'parkings relais', 'essence', 'station-service', 'recharge électrique', 'parc', 'aire de jeux',
  'toboggan', 'piscine', 'garage', 'pneus', 'vidange', 'contrôle technique', 'lavage auto', 'toilettes', 'distributeur',
  'banque', 'poste', 'hôpital', 'urgences', 'vétérinaire', 'cinéma', 'musée', 'château', 'hôtel', 'camping',
  'pique-nique', 'marché', 'vente à la ferme', 'halal', 'gratuit', 'ouvert dimanche', 'parc gratuit', 'mes lieux'];
 const STATIONS = ['TotalEnergies', 'Leclerc', 'Auchan', 'Carrefour', 'Intermarché', 'Super U', 'Esso', 'Shell', 'BP',
  'Avia', 'E10', 'SP95', 'SP98', 'gazole', 'diesel', 'E85', 'GPLc', 'AdBlue', 'CB 24h/24', 'la moins chère', 'la plus proche'];
 const TRAM = ['tram', 'bus', 'métro', 'arrêt', 'ligne', 'horaires', 'prochains passages', 'CTS', 'Strasbourg',
  'Homme de Fer', 'Gare Centrale', 'République', 'Baggersee', 'Illkirch', 'Kehl', 'parkings relais'];
 const VOYAGES = ['Paris', 'Marseille', 'Lyon', 'Nancy', 'Metz', 'Freiburg', 'Karlsruhe', 'Bâle', 'Luxembourg',
  'péage', 'autoroute', 'pause', 'aire de repos', 'carburant', 'télépéage', 'Fulli', 'itinéraire sans péage'];
 const TELE = ['TF1', 'France 2', 'France 3', 'France 5', 'M6', 'Arte', 'Canal+', 'beIN Sports', 'Eurosport',
  'RMC Sport', 'France info', 'BFMTV', 'CNews', 'direct', 'favoris', 'films', 'séries', 'sport', 'football', 'cinéma'];
 const PARAMS = ['dashcam', 'informations dashcam', 'envoyer sur GitHub', 'cloche', 'notifications', 'alertes', 'pense-bêtes',
  'vitesse', 'Waze', 'batterie', 'heure', 'musique', 'apparence', 'thème', 'fond d’écran', 'sauvegarde',
  'mise à jour', 'barre du haut', 'cacher les barres Android', 'diagnostic autoradio', 'entretien', 'vidange',
  'pression des pneus', 'autonomie', 'carburant', 'profils', 'luminosité', 'nuit', 'inventaire des réglages'];
 const FILTRES = ['toboggan', 'pneus', 'dimanche', 'halal', 'gratuit', 'parking', 'accessible fauteuil', 'toilettes',
  'CB acceptée', 'Wi-Fi', 'animaux acceptés', 'près d’un tram', 'table à langer', 'chaise bébé', 'vidange',
  'climatisation', 'batterie', 'diagnostic', 'carrosserie', 'pare-brise', 'dépannage 24h/24', 'freins', 'contrôle technique'];
 const ENTRETIEN = ['vidange', 'courroie de distribution', 'pneus', 'pression des pneus', 'freins', 'plaquettes',
  'disques', 'batterie', 'climatisation', 'filtre à air', 'filtre à huile', 'bougies', 'contrôle technique', 'révision'];
 const DICT = { autour: LIEUX, stations: STATIONS, tram: TRAM, voyages: VOYAGES, tele: TELE,
  parametres: PARAMS, filtres: FILTRES, entretien: ENTRETIEN, general: [...LIEUX, ...PARAMS] };

 function contextOf(inp) {
  const id = (inp.id || '') + ' ' + (inp.placeholder || '') + ' ' + (inp.getAttribute('aria-label') || '');
  if (/am830fsearch|filtre/i.test(id)) return 'filtres';
  if (/am830|que cherches/i.test(id)) return 'autour';
  if (/tb830|tram|bus/i.test(id)) return 'tram';
  if (/vy830|voyage|destination/i.test(id)) return 'voyages';
  if (/tvq|tv820|chaîne|chaine|film|série/i.test(id)) return 'tele';
  if (/settingsSearch|réglage|reglage/i.test(id)) return 'parametres';
  if (/ent830|échéance|echeance/i.test(id)) return 'entretien';
  const page = safe(() => document.querySelector('#screen').textContent.slice(0, 400), '');
  if (/Stations/.test(page)) return 'stations';
  if (/Tram et bus/.test(page)) return 'tram';
  if (/Voyages/.test(page)) return 'voyages';
  if (/Télé/.test(page)) return 'tele';
  if (/Réglages/.test(page)) return 'parametres';
  if (/Autour de moi/.test(page)) return 'autour';
  return 'general';
 }
 const isSearch = inp => inp && inp.tagName === 'INPUT'
  && !/password|date|time|number|email|tel|url|hidden|checkbox|radio|file|color|range/i.test(inp.type || '')
  && (inp.type === 'search' || /recherch|cherch|filtre|que cherches|chaîne|chaine|destination|arrêt|arret|station/i
      .test((inp.placeholder || '') + ' ' + (inp.id || '') + ' ' + (inp.getAttribute('aria-label') || '')));

 // ---------- sources réelles : catégories, favoris, historique, lieux proches ----------
 function sources(ctx) {
  const out = []; // {t: texte, kind: 'cat'|'fav'|'hist'|'near'|'word'}
  const add = (t, kind) => { t = String(t || '').trim(); if (t) out.push({ t, kind }); };
  (DICT[ctx] || DICT.general).forEach(t => add(t, 'word'));
  if (ctx === 'autour' || ctx === 'filtres') {
   safe(() => (window.Autour830.CATS || []).forEach(c => { add(c[2], 'cat');
    String(c[6] || '').split(/\s+/).forEach(w => { if (w.length > 2) add(w, 'cat'); }); }));
   safe(() => (window.Autour830.PLUS_GROUPS || []).forEach(([, items]) => items.forEach(([, l]) => add(String(l).replace(/^\S+\s/, ''), 'cat'))));
   safe(() => (store.get('lieux820', []) || []).forEach(m => add(m.name, 'fav')));
   safe(() => (store.get('am830recent', []) || []).forEach(q => add(q, 'hist')));
   safe(() => { const S = window.Autour830.S; (S.results || S.items || S.list || []).slice(0, 30)
    .forEach(x => add(x.name || x.n, 'near')); });
  }
  if (ctx === 'tele') {
   safe(() => { const P = window.Tv822.P(); Object.values(P.fav || {}).flat().forEach(f => add(f.name || f.n, 'fav')); });
   safe(() => (window.Tv822.itemsOf('live') || []).slice(0, 400).forEach(it => add(it.name, 'near')));
  }
  if (ctx === 'tram') safe(() => { const T = window.Tram830.T;
   (T.stops || T.arrets || []).slice(0, 300).forEach(s => add(s.n || s.name, 'near')); });
  if (ctx === 'voyages') safe(() => (window.Voyages830.saved() || []).forEach(v => add(v.name || v.dest || v.q, 'fav')));
  if (ctx === 'parametres') safe(() => SETCATS.forEach(([c, subs]) => { add(c, 'cat'); subs.forEach(s => add(s[0], 'cat')); }));
  // Historique propre à chaque recherche (enregistré quand une proposition est touchée).
  safe(() => ((store.get('rech835hist', {}) || {})[ctx] || []).forEach(q => add(q, 'hist')));
  return out;
 }
 function saveHist(ctx, q) {
  safe(() => { const H = store.get('rech835hist', {}) || {};
   H[ctx] = [q].concat((H[ctx] || []).filter(x => plain(x) !== plain(q))).slice(0, 8);
   store.set('rech835hist', H); });
 }
 // Fautes tolérées : accents ignorés, début de mot, inclusion, lettres
 // inversées ou 1 faute (distance d'édition ≤ 1, ≤ 2 si mot long).
 function editDist(a, b) {
  const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const cur = [i];
   for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
   prev = cur; }
  return prev[n];
 }
 function score(q, t) {
  const p = plain(t); if (!p) return -1;
  if (!q) return 50;
  if (p.startsWith(q)) return 100 - Math.min(10, (p.length - q.length) / 2);
  if (p.split(' ').some(w => w.startsWith(q))) return 85;
  if (p.includes(q)) return 70;
  const words = p.split(' ');
  if (words.some(w => editDist(q, w.slice(0, q.length)) <= (q.length >= 6 ? 2 : 1))) return 55; // faute tolérée
  let i = 0; for (const ch of p) if (ch === q[i]) i++; // lettres dans l'ordre
  return i === q.length ? 40 : -1;
 }
 const KIND = { hist: ['🕘', 'Historique'], fav: ['⭐', 'Favori'], near: ['📍', 'Près de toi'], cat: ['🏷️', 'Catégorie'], word: ['🔎', 'Proposition'] };
 function suggest(ctx, q) {
  const seen = new Set(), ranked = [];
  for (const s of sources(ctx)) {
   const k = plain(s.t); if (!k || seen.has(k)) continue; seen.add(k);
   const sc = score(plain(q), s.t); if (sc < 0) continue;
   const bonus = s.kind === 'hist' ? 14 : s.kind === 'fav' ? 12 : s.kind === 'word' ? 10 : s.kind === 'near' ? 8 : 0;
   ranked.push({ ...s, sc: sc + bonus });
  }
  return ranked.sort((a, b) => b.sc - a.sc || a.t.length - b.t.length).slice(0, 8);
 }

 // ---------- panneau de propositions ----------
 let panel = null, curInp = null, curCtx = 'general';
 function hide() { if (panel) { panel.remove(); panel = null; } curInp = null; }
 function place(inp) {
  const stage = document.getElementById('stage'); if (!stage || !panel) return;
  const sr = stage.getBoundingClientRect(), r = inp.getBoundingClientRect();
  const sx = (window.__plein835 && window.__plein835.sx) || (sr.width / (stage.offsetWidth || sr.width)) || 1;
  const sy = (window.__plein835 && window.__plein835.sy) || (sr.height / (stage.offsetHeight || sr.height)) || 1;
  const left = Math.max(4, (r.left - sr.left) / sx);
  panel.style.left = left + 'px';
  panel.style.top = ((r.bottom - sr.top) / sy + 6) + 'px';
  panel.style.width = Math.max(300, Math.min(r.width / sx, (stage.offsetWidth || 1280) - left - 8)) + 'px';
 }
 function show(inp) {
  if (!isSearch(inp)) { hide(); return; }
  curInp = inp; curCtx = contextOf(inp);
  const q = inp.value || '';
  const list = suggest(curCtx, q);
  if (!list.length) { hide(); return; }
  if (!panel) {
   panel = document.createElement('div');
   panel.id = 'rech835'; panel.setAttribute('data-rech835', '1');
   panel.style.cssText = 'position:absolute;z-index:9500;background:#101216f5;border:2px solid #ffffff33;border-radius:16px;'
    + 'box-shadow:0 18px 44px #000c;padding:8px;font-family:Inter,system-ui,sans-serif;color:#fff;max-height:62%;overflow-y:auto';
   (document.getElementById('stage') || document.body).appendChild(panel);
  }
  panel.innerHTML = '<div style="font-size:13px;font-weight:800;color:#9aa3b2;padding:4px 10px 6px">'
   + (q ? 'Propositions pour « ' + escH(q) + ' » — touche pour lancer' : 'Historique, favoris et catégories — touche pour lancer') + '</div>'
   + list.map(s => `<button type="button" data-rech835-q="${escH(s.t)}" style="display:flex;align-items:center;gap:12px;width:100%;min-height:54px;padding:8px 12px;border-radius:12px;text-align:left;background:#1b1e26;color:#fff;margin-bottom:6px">
     <span style="font-size:22px;flex:none">${KIND[s.kind][0]}</span>
     <span style="flex:1;min-width:0"><b style="display:block;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escH(s.t)}</b>
     <span style="display:block;font-size:13px;color:#9aa3b2">${KIND[s.kind][1]}</span></span>
     <span style="font-size:20px;color:#9aa3b2">›</span></button>`).join('');
  place(inp);
 }
 let launching = false;
 function launch(inp, q) {
  saveHist(curCtx, q);
  launching = true;
  inp.value = q;
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  inp.dispatchEvent(new Event('change', { bubbles: true }));
  hide();
  // Lancer la recherche de la page : Entrée, puis bouton 🔎 voisin s'il existe.
  inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  inp.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
  const wrap = inp.closest('div');
  const btn = wrap && [...wrap.querySelectorAll('button')].find(b => /🔎|cherch|recherch/i.test(b.textContent || ''));
  if (btn) setTimeout(() => safe(() => btn.click()), 60);
  safe(() => inp.blur());
  setTimeout(() => { launching = false; hide(); }, 120);
 }
 document.addEventListener('focusin', ev => { if (isSearch(ev.target)) setTimeout(() => show(ev.target), 30); }, true);
 document.addEventListener('input', ev => { if (!launching && isSearch(ev.target)) show(ev.target); }, true);
 let lastLaunch = 0;
 const onPick = ev => {
  const b = ev.target.closest && ev.target.closest('[data-rech835-q]');
  if (b && curInp) {
   ev.preventDefault(); ev.stopPropagation();
   if (Date.now() - lastLaunch < 600) return; // pointerdown + click = un seul lancement
   lastLaunch = Date.now();
   launch(curInp, b.getAttribute('data-rech835-q'));
   return true;
  }
  return false;
 };
 document.addEventListener('pointerdown', ev => {
  if (onPick(ev)) return;
  if (panel && !panel.contains(ev.target) && ev.target !== curInp) hide();
 }, true);
 document.addEventListener('click', ev => { onPick(ev); }, true);
 document.addEventListener('keydown', ev => { if (ev.key === 'Escape') hide(); }, true);
 window.addEventListener('resize', () => { if (panel && curInp) place(curInp); });
 window.Recherche835 = { suggest, contextOf, show, hide, launch, DICT };
})();
