/* 8.57 : trois améliorations gardées (21, 25, 17).
   La fonction 1 (carte Trajet en cours sur l'Accueil, ajoutée en
   8.56) est RETIRÉE complètement à la demande de Roudousa
   (2026-12-21 : « N'ajoute pas le un je le veux pas ») : plus de
   carte, plus de capture de destination, et la destination
   éventuellement retenue par la 8.56 (dest856) est effacée.
   La fonction 5 (alerte prix) n'est toujours PAS incluse.
   21 · Reprendre tout TV : une rangée Direct / Film / Série en haut de
        la Télé, reprise au bon endroit. Réutilise le stockage tv822
        existant : positions « res » de tvPrefs822_<liste> (films et
        épisodes) et dernière chaîne tvSimple830.lastK ; le dernier
        élément commencé de chaque type est en plus retenu dans le
        même objet de préférences (recent856), donc par liste IPTV.
        Design IPTV validé inchangé sinon (chaînes remplacent pays).
   25 · Recherche réglages + récents : 1 lettre suffit (la recherche
        existante Settings720/Settings796 démarre dès le premier
        caractère), les derniers réglages utilisés (pages ouvertes ou
        modifiées, gardés en localStorage setRecents856) sont montrés
        en premier : sous la recherche quand elle est vide, et en tête
        des résultats quand ils correspondent à la recherche.
   17 · Santé du poste dans Paramètres › Système et aide : stockage,
        mémoire, Shizuku, barre du haut / overscan, rapport exportable
        sans aucun secret (liste blanche de champs techniques, aucun
        mot de passe, aucune clé, aucune position, aucune adresse).
        Pont natif absent ou donnée absente : « inconnu » écrit, rien
        n'est supposé. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (typeof store === 'undefined') return;
 /* Retrait fonction 1 (8.57) : effacer la destination que la 8.56
    avait pu retenir, ne plus jamais en retenir. */
 safe(() => store.set('dest856', null));
 const e = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
 const pal = () => safe(() => curP, null) || safe(() => palette(), null)
  || { card: '#1c2331', card2: '#242e42', txt: '#f2f4f8', mut: '#9aa7bd', acc: '#3b82f6', onAcc: '#fff', light: false, r: 16 };
 const norm = s => String(s || '').replace(/[’‘]/g, "'").normalize('NFD')
  .replace(/[̀-ͯ]/g, '').toLowerCase().trim();
 const dire = m => safe(() => { if (typeof toast === 'function') toast(m); });
 const fr1 = n => (Math.round(n * 10) / 10).toString().replace('.', ',');
 const empreinte = txt => { let h = 0; for (let i = 0; i < txt.length; i++) h = (h * 31 + txt.charCodeAt(i)) | 0; return txt.length + ':' + h; };
 const copier = (txt, okMsg) => safe(() => {
  if (navigator.clipboard && navigator.clipboard.writeText) {
   navigator.clipboard.writeText(txt).then(() => dire(okMsg), () => dire(txt));
  } else {
   const ta = document.createElement('textarea');
   ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0';
   document.body.appendChild(ta); ta.select();
   document.execCommand('copy'); ta.remove(); dire(okMsg);
  }
 }, null);

 /* ==================================================================
    21 · Reprendre tout TV (Direct / Film / Série)
    ================================================================== */
 const tvPrefsKey = () => {
  const l = safe(() => window.Tv822 && Tv822.curList(), null);
  return l && l.id ? 'tvPrefs822_' + l.id : null;
 };
 const snapIt = it => it && ({ k: it.k, t: it.t, id: it.id, name: it.name, logo: it.logo || '',
  cat: it.cat, ext: it.ext || '', url: it.url || '', epg: it.epg || '', plot: it.plot || '' });
 function tvRecent() {
  const P = safe(() => window.Tv822 && Tv822.P(), null);
  return P && P.recent856 && typeof P.recent856 === 'object' ? P.recent856 : {};
 }
 function retenirTv(it, ep, s) {
  const key = tvPrefsKey(); if (!key || !it || !it.t) return;
  const P = safe(() => Tv822.P(), null); if (!P) return;
  P.recent856 = P.recent856 && typeof P.recent856 === 'object' ? P.recent856 : {};
  P.recent856[it.t] = { it: snapIt(it),
   ep: ep ? { id: ep.id, n: ep.n, ext: ep.ext, url: ep.url, title: ep.title } : null,
   s: s || null, at: Date.now() };
  safe(() => store.set(key, P));
 }
 let tvPlayCapture = false;
 function capturerTv() {
  if (tvPlayCapture || !window.Tv822 || typeof Tv822.play !== 'function') return;
  const p0 = Tv822.play;
  if (p0.__amel856) { tvPlayCapture = true; return; }
  const p = function (it, ep, s) { safe(() => retenirTv(it, ep, s)); return p0.apply(this, arguments); };
  p.__amel856 = true; Tv822.play = p; tvPlayCapture = true;
 }
 const fmtDur = s => { s = Math.max(0, Math.round(s || 0));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
 /* Dernier élément de chaque type : recent856 d'abord, sinon les
    positions « res » existantes (film/série), sinon la dernière
    chaîne tvSimple830.lastK retrouvée dans la liste chargée. */
 function tvReprises() {
  const P = safe(() => window.Tv822 && Tv822.P(), null); if (!P) return {};
  const rec = tvRecent(), out = {};
  ['live', 'vod', 'series'].forEach(t => { if (rec[t] && rec[t].it) out[t] = rec[t]; });
  const res = Object.entries(P.res || {}).filter(([, r]) => r && r.it && r.n)
   .sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  res.forEach(([k, r]) => {
   const t = r.ep || r.it.t === 'series' ? 'series' : r.it.t;
   if ((t === 'vod' || t === 'series') && !out[t])
    out[t] = { it: r.it, ep: r.ep || null, s: r.s || null, at: r.at || 0 };
   if (out[t] && out[t].it && (out[t].it.k === r.it.k || k.startsWith(out[t].it.k + ':')))
    out[t].pos = r;
  });
  if (!out.live) {
   const lastK = safe(() => (store.get('tvSimple830', {}) || {}).lastK, '');
   const it = lastK && safe(() => (Tv822.D.items.live || []).find(x => x.k === lastK), null);
   if (it) out.live = { it: snapIt(it), ep: null, s: null, at: 0 };
  }
  return out;
 }
 function tvRowHtml(p) {
  const R = tvReprises();
  if (!R.live && !R.vod && !R.series) return '';
  const card = (t, icone, nom) => {
   const r = R[t];
   if (!r) return `<span style="flex:1;min-width:0;background:${p.card};border-radius:14px;padding:8px 12px;opacity:.55"><span style="display:block;font-size:12px;font-weight:800;letter-spacing:.05em;color:${p.mut}">${icone} ${nom}</span><b style="display:block;font-size:16px;margin-top:2px">Rien pour l’instant</b><span style="display:block;font-size:12.5px;color:${p.mut}">Dès que tu regardes, ça arrive ici</span></span>`;
   const pos = r.pos;
   const sub = t === 'live' ? '● Reprendre la chaîne'
    : pos && pos.t ? '⏯ Reprendre à ' + fmtDur(pos.t) + (pos.d ? ' sur ' + fmtDur(pos.d) : '')
      + (r.ep ? ' · S' + (r.s || 1) + ' E' + r.ep.n : '')
    : r.ep ? '⏯ Saison ' + (r.s || 1) + ' · Épisode ' + r.ep.n : '⏯ Reprendre';
   const pct = pos && pos.d ? Math.min(100, pos.t / pos.d * 100) : 0;
   return `<button data-act="amel856:tv:${t}" style="flex:1;min-width:0;position:relative;overflow:hidden;background:${p.card};border-radius:14px;padding:8px 12px;text-align:left;color:${p.txt}">
    <span style="display:block;font-size:12px;font-weight:800;letter-spacing:.05em;color:${p.acc}">${icone} ${nom} · REPRENDRE</span>
    <b style="display:block;font-size:17px;line-height:1.2;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(r.it.name)}</b>
    <span style="display:block;font-size:13px;color:${p.mut};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${sub}</span>
    ${pct ? `<span style="position:absolute;left:0;bottom:0;height:5px;width:${pct}%;background:${p.acc}"></span>` : ''}</button>`;
  };
  return `<div data-amel856-tv="1" style="flex:none;margin-bottom:10px">
   <div style="display:flex;gap:10px">${card('live', '📺', 'DIRECT')}${card('vod', '🎬', 'FILM')}${card('series', '🍿', 'SÉRIE')}</div></div>`;
 }
 function paintTvRow() {
  capturerTv();
  if (!window.Tv822) return;
  const scr = document.getElementById('screen'); if (!scr) return;
  const sec = safe(() => Tv822.V.sec, '');
  const surTv = safe(() => typeof tab !== 'undefined' && tab === 'tv', false)
   && ['live', 'vod', 'series', 'fav', 'home'].includes(sec)
   && !safe(() => Tv822.V.edit || Tv822.V.full || Tv822.V.ser, false);
  const old = scr.querySelector('[data-amel856-tv]');
  if (!surTv) { if (old) old.remove(); return; }
  const html = tvRowHtml(pal());
  if (!html) { if (old) old.remove(); return; }
  if (old && old.dataset.html === empreinte(html)) return;
  /* En haut du corps de la page Télé, sous la barre Direct/Films/… :
     le reste du design IPTV validé ne bouge pas. */
  const bar = scr.querySelector('[data-nav830="tv"]');
  const corps = bar && bar.parentElement && bar.parentElement.children[1];
  const cible = corps && corps.firstElementChild ? corps.firstElementChild : corps;
  if (!cible) return;
  if (old) old.remove();
  cible.insertAdjacentHTML('afterbegin', html);
  const el = scr.querySelector('[data-amel856-tv]');
  if (el) el.dataset.html = empreinte(html);
 }
 function reprendreTv(t) {
  const r = tvReprises()[t]; if (!r || !window.Tv822) return;
  safe(() => { if (typeof act === 'function') act('tv822:sec:' + t); });
  safe(() => Tv822.play(r.it, r.ep, r.s));
 }

 /* ==================================================================
    25 · Recherche réglages + derniers réglages utilisés
    ================================================================== */
 const SET_KEY = 'setRecents856';
 const setRecents = () => {
  const l = safe(() => store.get(SET_KEY, []), []);
  return Array.isArray(l) ? l.filter(x => x && x.cat && x.sub) : [];
 };
 function retenirReglage() {
  safe(() => {
   if (typeof SETCATS === 'undefined' || typeof tab === 'undefined' || tab !== 'settings') return;
   const c = SETCATS[setCat]; if (!c || !c[1][setSub]) return;
   const entree = { cat: c[0], sub: c[1][setSub][0],
    part: safe(() => window.Settings796 && Settings796.S.part, null) || null, at: Date.now() };
   const l = setRecents().filter(x => !(norm(x.cat) === norm(entree.cat) && norm(x.sub) === norm(entree.sub)));
   l.unshift(entree);
   store.set(SET_KEY, l.slice(0, 8));
  });
 }
 function ouvrirReglage(i) {
  const r = setRecents()[i]; if (!r || typeof SETCATS === 'undefined') return;
  const ci = SETCATS.findIndex(c => norm(c[0]) === norm(r.cat));
  const si = ci < 0 ? -1 : SETCATS[ci][1].findIndex(s => norm(s[0]) === norm(r.sub));
  if (ci < 0 || si < 0) {
   store.set(SET_KEY, setRecents().filter((_, j) => j !== i));
   dire('Ce réglage n’existe plus à cet endroit'); safe(() => render()); return;
  }
  safe(() => {
   setCat = ci; setSub = si; tab = 'settings';
   if (window.Settings796) { Settings796.S.part = r.part || null; Settings796.S.list = false; }
   if (window.Settings720) { Settings720.query = ''; Settings720.filter = ''; }
   render();
  });
 }
 const recentsHtml = (p, liste, titre) => liste.length
  ? `<div data-amel856-recents="1" style="flex:none;margin:0 0 14px">
     <div style="font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:${p.mut};margin:0 4px 8px">⏱ ${titre}</div>
     <div style="background:${p.card2};border-radius:14px;overflow:hidden">${liste.map(({ r, i }) =>
      `<button data-act="amel856:set:${i}" style="display:block;width:100%;text-align:left;padding:11px 16px;color:${p.txt};border-top:1px solid ${p.mut}22">
       <span style="display:block;font-size:16.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(r.sub)}</span>
       <span style="display:block;font-size:12.5px;color:${p.acc};margin-top:1px">${e(r.cat)}${r.part ? ' › ' + e(r.part) : ''}</span></button>`).join('')}</div></div>`
  : '';
 function paintSettingsRecents() {
  if (safe(() => typeof tab === 'undefined' || tab !== 'settings', true)) return;
  const scr = document.getElementById('screen'); if (!scr) return;
  const p = pal();
  const q = safe(() => window.Settings720 && Settings720.query, '') || '';
  const mots = norm(q).split(/\s+/).filter(Boolean);
  const tous = setRecents().map((r, i) => ({ r, i }));
  const old = scr.querySelector('[data-amel856-recents]');
  if (mots.length >= 1) {
   /* 1 lettre suffit : les résultats existants s'affichent déjà dès
      le premier caractère ; les récents qui correspondent passent
      en premier, en tête des résultats. */
   const match = tous.filter(({ r }) => mots.every(w =>
    norm(r.cat + ' ' + r.sub + ' ' + (r.part || '')).includes(w))).slice(0, 4);
   const corps = scr.querySelector('[data-settings-scroll="body"] [data-part797]')
     || scr.querySelector('[data-settings-scroll="body"]');
   if (!corps || !match.length) { if (old) old.remove(); return; }
   const html = recentsHtml(p, match, 'Derniers réglages utilisés');
   if (old && old.dataset.html === empreinte(html)) return;
   if (old) old.remove();
   corps.insertAdjacentHTML('afterbegin', html);
   const el = scr.querySelector('[data-amel856-recents]');
   if (el) el.dataset.html = empreinte(html);
   return;
  }
  /* Recherche vide : les récents sous le champ de recherche, à gauche. */
  const boite = scr.querySelector('[data-search804]');
  if (!boite || !tous.length) { if (old) old.remove(); return; }
  const html = recentsHtml(p, tous.slice(0, 4), 'Derniers réglages utilisés');
  if (old && old.dataset.html === empreinte(html)) return;
  if (old) old.remove();
  boite.insertAdjacentHTML('afterend', html);
  const el = scr.querySelector('[data-amel856-recents]');
  if (el) el.dataset.html = empreinte(html);
 }

 /* ==================================================================
    17 · Santé du poste (Paramètres › Système et aide)
    ================================================================== */
 const parse = (s, d) => safe(() => (typeof s === 'string' ? JSON.parse(s) : s), d);
 const diagNatif = () => parse(safe(() => window.Ecran837 && Ecran837.diag
   ? Ecran837.diag()
   : window.GpsDock && GpsDock.diagnostic835 ? GpsDock.diagnostic835() : null, null), null);
 const etatPont = nom => parse(safe(() => window.GpsDock && GpsDock[nom] ? GpsDock[nom]() : null, null), null);
 const champ = (o, re) => {
  if (!o || typeof o !== 'object') return null;
  for (const k of Object.keys(o)) if (re.test(k) && o[k] != null && o[k] !== '') return o[k];
  return null;
 };
 const octets = n => {
  n = Number(n); if (!Number.isFinite(n) || n < 0) return null;
  if (n >= 1073741824) return fr1(n / 1073741824) + ' Go';
  if (n >= 1048576) return fr1(n / 1048576) + ' Mo';
  if (n >= 1024) return fr1(n / 1024) + ' Ko';
  return Math.round(n) + ' o';
 };
 let stockageWeb = null, stockageDemande = false;
 function majStockageWeb() {
  if (stockageDemande || !navigator.storage || !navigator.storage.estimate) return;
  stockageDemande = true;
  navigator.storage.estimate().then(est => {
   stockageWeb = est || null;
   safe(() => { if (typeof tab !== 'undefined' && tab === 'settings') render(); });
  }).catch(() => { stockageWeb = null; });
 }
 const tailleLocale = () => safe(() => {
  let n = 0;
  for (let i = 0; i < localStorage.length; i++) {
   const k = localStorage.key(i);
   n += (k ? k.length : 0) + (localStorage.getItem(k) || '').length;
  }
  return n * 2;   // UTF-16 en mémoire
 }, null);
 function sante() {
  const d = diagNatif();
  const shiz = etatPont('shizuku846Etat');
  const b847 = etatPont('barre847Etat');
  const pont = !!(window.GpsDock || window.Android);
  const apps = safe(() => (typeof allApps === 'function' ? allApps() : null), null);
  const shizInstalle = apps && apps.length
    ? apps.some(a => a && a.p === 'moe.shizuku.privileged.api') : null;
  const zone = safe(() => window.Ecran837 && Ecran837.zoneLibre(), null);
  const inconnu = 'inconnu';
  /* Stockage : champs natifs s'ils existent un jour, sinon estimation
     WebView de l'application + taille des réglages locaux. Le total
     du poste n'est pas inventé. */
  const stLibre = champ(d, /storage.*(free|avail|libre)|free.*(storage|space|disk)|disk.*free/i);
  const stTotal = champ(d, /storage.*(total|size)|total.*(storage|space|disk)|disk.*total/i);
  majStockageWeb();
  const stockage = stTotal != null
    ? { val: (stLibre != null ? octets(stLibre) + ' libres' : octets(stTotal) + ' au total'),
        sub: 'poste' + (stLibre != null && stTotal ? ' · ' + octets(stTotal) + ' au total' : ''),
        etat: stLibre != null && stTotal && stLibre / stTotal < 0.08 ? 'attention' : 'ok' }
    : stockageWeb && stockageWeb.quota
    ? { val: octets(stockageWeb.usage || 0) + ' utilisés',
        sub: 'application (WebView) · quota ' + octets(stockageWeb.quota)
          + ' · réglages locaux ' + (octets(tailleLocale()) || inconnu)
          + ' · total du poste inconnu',
        etat: stockageWeb.usage / stockageWeb.quota > 0.85 ? 'attention' : 'ok' }
    : { val: inconnu, sub: pont ? 'le pont natif ne donne pas le stockage du poste'
        : 'pont natif absent ici', etat: 'inconnu' };
  /* Mémoire : champs natifs, sinon tas JS du WebView et RAM
     approximative du navigateur si elle est exposée. */
  const memLibre = champ(d, /(mem|ram).*(free|avail|libre)|free.*(mem|ram)/i);
  const memTotal = champ(d, /(mem|ram).*(total|size)|total.*(mem|ram)/i);
  const tas = safe(() => performance.memory, null);
  const ramNav = safe(() => navigator.deviceMemory, null);
  const memoire = memTotal != null
    ? { val: (memLibre != null ? octets(memLibre) + ' libres' : octets(memTotal)),
        sub: 'poste' + (memLibre != null ? ' · ' + octets(memTotal) + ' au total' : ''),
        etat: memLibre != null && memTotal && memLibre / memTotal < 0.1 ? 'attention' : 'ok' }
    : tas && tas.usedJSHeapSize
    ? { val: octets(tas.usedJSHeapSize) + ' utilisés',
        sub: 'application (tas JS WebView)'
          + (tas.jsHeapSizeLimit ? ' · limite ' + octets(tas.jsHeapSizeLimit) : '')
          + (ramNav ? ' · RAM du poste ≈ ' + ramNav + ' Go (navigateur)' : ' · RAM du poste inconnue'),
        etat: tas.jsHeapSizeLimit && tas.usedJSHeapSize / tas.jsHeapSizeLimit > 0.85 ? 'attention' : 'ok' }
    : { val: inconnu, sub: pont ? 'le pont natif ne donne pas la mémoire du poste'
        : 'pont natif absent ici', etat: 'inconnu' };
  const shizuku = shiz
    ? { val: shiz.serviceDemarre ? (shiz.autorise ? 'démarré et autorisé ✓' : 'démarré, pas encore autorisé')
          : 'pas démarré',
        sub: 'installé : ' + (shizInstalle === null ? inconnu : shizInstalle ? 'oui' : 'non')
          + (shiz.derniereErreur ? ' · erreur : ' + String(shiz.derniereErreur).slice(0, 80) : ''),
        etat: shiz.serviceDemarre && shiz.autorise ? 'ok' : 'attention' }
    : shizInstalle === null
    ? { val: inconnu, sub: pont ? 'état Shizuku non relu par le pont' : 'pont natif absent ici', etat: 'inconnu' }
    : { val: shizInstalle ? 'installé, état inconnu' : 'pas installé',
        sub: b847 && b847.shizukuPret != null ? 'prêt : ' + (b847.shizukuPret ? 'oui' : 'non')
          : 'démarrage et autorisation inconnus ici',
        etat: shizInstalle ? 'inconnu' : 'attention' };
  const barreVisible = d ? (d.statusBarVisible ?? d.systemBarsVisible ?? null) : null;
  const barreH = d && d.statusBarHeightPx ? d.statusBarHeightPx + ' px' : null;
  const overscan = b847 && b847.overscan != null ? String(b847.overscan) : null;
  const barre = {
   val: barreVisible === true ? 'barre du haut visible'
     : barreVisible === false ? 'barre du haut cachée ✓' : inconnu,
   sub: [barreH ? 'hauteur ' + barreH : null,
     d && d.barre841Overlay === true ? 'bande forcée posée' : null,
     d && d.policyControl839 ? 'policy_control relu' : null,
     'overscan : ' + (overscan !== null ? overscan : inconnu),
     'solution choisie : ' + store.get('barre847choix', 'compagnon'),
     zone && zone.ins ? 'réserve haut ' + Math.round(zone.ins.top) + ' px' : null]
     .filter(Boolean).join(' · ') || (pont ? 'état non relu' : 'pont natif absent ici'),
   etat: barreVisible === true ? 'attention' : barreVisible === false ? 'ok' : 'inconnu' };
  const ecran = {
   val: d && (d.resolutionPx || (d.widthPx && d.heightPx))
     ? (d.resolutionPx || d.widthPx + ' × ' + d.heightPx + ' px')
     : safe(() => screen.width + ' × ' + screen.height + ' px', inconnu),
   sub: [d && d.model ? String(d.model) : null,
     d && d.androidVersion ? 'Android ' + d.androidVersion : null,
     d && d.sdkInt ? 'API ' + d.sdkInt : null,
     d && d.density ? 'densité ' + d.density : null,
     'fenêtre ' + safe(() => innerWidth + ' × ' + innerHeight, inconnu)]
     .filter(Boolean).join(' · '),
   etat: d ? 'ok' : 'inconnu' };
  const appli = {
   val: 'version ' + safe(() => APP_VERSION, inconnu),
   sub: 'pont natif : ' + (pont ? 'présent' : 'absent ici')
     + ' · cadre GPS : ' + (safe(() => typeof gbLive !== 'undefined' && gbLive, false) ? 'ouvert' : 'fermé ou inconnu')
     + ' · réglages locaux ' + (octets(tailleLocale()) || inconnu),
   etat: pont ? 'ok' : 'inconnu' };
  return { stockage, memoire, shizuku, barre, ecran, appli, pont, diag: !!d };
 }
 /* Rapport exportable : liste blanche technique uniquement. Aucun
    secret, aucune clé, aucun mot de passe, aucune position, aucune
    adresse, aucun identifiant d'appareil. */
 function rapportSante() {
  const s = sante();
  const ligne = (nom, x) => nom + ' : ' + x.val + (x.sub ? ' (' + x.sub + ')' : '');
  return [
   'Santé du poste — Accueil 2008 GT ' + safe(() => APP_VERSION, ''),
   'Rapport du ' + new Date().toLocaleString('fr-FR'),
   'Aucun secret dans ce rapport : pas de mot de passe, pas de clé, pas de position, pas d’adresse.',
   '',
   ligne('Stockage', s.stockage),
   ligne('Mémoire', s.memoire),
   ligne('Shizuku', s.shizuku),
   ligne('Barre du haut / overscan', s.barre),
   ligne('Écran et poste', s.ecran),
   ligne('Application', s.appli),
   'Pont natif : ' + (s.pont ? 'présent' : 'absent ici')
     + ' · diagnostic natif : ' + (s.diag ? 'relu' : 'inconnu ici')
  ].join('\n');
 }
 let rapportAffiche = false;
 function santePage(p) {
  const s = sante();
  const pastille = etat => `<span style="flex:none;width:14px;height:14px;border-radius:50%;background:${etat === 'ok' ? '#34C759' : etat === 'attention' ? '#FF9500' : '#8E8E93'}"></span>`;
  const carte = (icone, nom, x) => `<div style="background:${p.card2};border-radius:18px;padding:16px 18px;min-height:118px">
   <div style="display:flex;align-items:center;gap:9px">${pastille(x.etat)}<span style="font-size:22px">${icone}</span><b style="font-size:17px">${nom}</b></div>
   <div style="font-size:24px;font-weight:800;line-height:1.2;margin-top:9px">${e(x.val)}</div>
   <div style="font-size:13.5px;color:${p.mut};line-height:1.45;margin-top:4px">${e(x.sub)}</div></div>`;
  const btn = (a, t, main) => `<button data-act="${a}" style="min-height:52px;padding:0 20px;border-radius:14px;font-size:16.5px;font-weight:800;background:${main ? p.acc : p.card2};color:${main ? p.onAcc || '#fff' : p.txt}">${t}</button>`;
  return `<div style="font-size:15px;color:${p.mut};line-height:1.5;margin-bottom:14px">L’état réel du poste, relu ici même. Quand une donnée n’est pas donnée par le poste, c’est écrit <b>inconnu</b> : rien n’est supposé. Le rapport ne contient aucun secret.</div>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
   ${carte('💾', 'Stockage', s.stockage)}${carte('🧠', 'Mémoire', s.memoire)}
   ${carte('⚡', 'Shizuku', s.shizuku)}${carte('🧱', 'Barre du haut / overscan', s.barre)}
   ${carte('🖥️', 'Écran et poste', s.ecran)}${carte('🚗', 'Application', s.appli)}
  </div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
   ${btn('amel856:sante-refresh', '↻ Relire l’état', true)}
   ${btn('amel856:sante-copy', '📋 Copier le rapport')}
   ${btn('amel856:sante-show', rapportAffiche ? 'Masquer le rapport' : '👁 Afficher le rapport')}
  </div>
  ${rapportAffiche ? `<textarea readonly style="width:100%;box-sizing:border-box;height:220px;margin-top:14px;padding:14px;border-radius:14px;border:1px solid ${p.mut}55;background:${p.card2};color:${p.txt};font:13.5px/1.55 monospace">${e(rapportSante())}</textarea>` : ''}`;
 }
 let santeEnregistree = false;
 function enregistrerSante() {
  if (santeEnregistree || typeof SETCATS === 'undefined') return;
  const cat = SETCATS.find(c => norm(c[0]) === 'systeme')
    || SETCATS[SETCATS.length - 1];
  if (!cat) return;
  if (!cat[1].some(s => norm(s[0]) === 'sante du poste'))
   cat[1].push(['Santé du poste', santePage]);
  /* Rangée dans « Système et aide » (reglages842) : sans ça, la page
     tomberait dans « Autres réglages ». */
  safe(() => {
   const rub = window.Settings796 && Settings796.ORDER.flat()
     .find(r => norm(r.label) === 'systeme et aide');
   if (rub && !rub.pages.some(([c, s]) => norm(s) === 'sante du poste')) {
    const i = rub.pages.findIndex(([, s]) => /rapport de diagnostic|stockage/i.test(s));
    rub.pages.splice(i < 0 ? rub.pages.length : i + 1, 0, [cat[0], 'Santé du poste']);
   }
  });
  if (window.Settings720) Settings720.index = null;
  santeEnregistree = true;
 }

 /* ==================================================================
    Actions, rendu, surveillance légère
    ================================================================== */
 const act0 = window.act;
 if (typeof act0 === 'function') {
  window.act = function (a, long) {
   if (typeof a === 'string' && a.startsWith('amel856:')) {
    const [, op, x] = a.split(':');
    if (op === 'tv') { reprendreTv(x); return; }
    if (op === 'set') { ouvrirReglage(+x); retenirReglage(); return; }
    if (op === 'sante-refresh') { stockageDemande = false; safe(() => render()); return; }
    if (op === 'sante-copy') { copier(rapportSante(), 'Rapport Santé du poste copié (sans aucun secret)'); return; }
    if (op === 'sante-show') { rapportAffiche = !rapportAffiche; safe(() => render()); return; }
    return;
   }
   const avant = safe(() => typeof tab !== 'undefined' ? tab : '', '');
   const out = act0.apply(this, arguments);
   /* Dernier réglage utilisé : page de réglages ouverte, ou réglage
      touché dans les Paramètres. Pas la simple entrée dans les
      Paramètres, pas la recherche, pas la navigation. */
   safe(() => {
    if (typeof a !== 'string') return;
    const ouvre = /^(set804:(open|hit|cat|profile)|scat:|search720:open:)/.test(a);
    const touche = avant === 'settings'
      && !/^(tab:|gear|search720:|set804:back|retour830|nav830:)/.test(a);
    if (ouvre || touche) retenirReglage();
   });
   return out;
  };
 }
 document.addEventListener('change', ev => {
  safe(() => {
   if (ev.target && ev.target.dataset && ev.target.dataset.set
     && typeof tab !== 'undefined' && tab === 'settings') retenirReglage();
  });
 });
 const r0 = window.render;
 if (typeof r0 === 'function') {
  window.render = function () {
   const out = r0.apply(this, arguments);
   safe(() => paintTvRow());
   safe(() => paintSettingsRecents());
   return out;
  };
 }
 enregistrerSante();
 capturerTv();
 setInterval(() => {
  safe(() => enregistrerSante());
  safe(() => capturerTv());
 }, 10000);
 window.Ameliorations856 = { tvReprises, setRecents, sante, rapportSante,
  version: '8.57' };
})();
