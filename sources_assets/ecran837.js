/* 8.37 : adaptation exacte à l'écran réel + cadran Waze (diagnostic réel
   reçu le 2026-12-17 : ROCO K706, Android 10 API 29, écran 1280×720,
   densité 1 / 160 dpi, fenêtre 1280×720, insets 0, immersif appliqué et
   barres cachées au diagnostic, barre du haut 72 px, navigation 154 px).
   Constat Roudousa : la barre du haut s'affiche parce que Waze est ouvert
   dans le petit cadran intégré. C'est exact : la fenêtre Waze du cadran
   n'est pas en immersif, Android remontre donc sa barre système par-dessus
   l'application. Aucune API publique ne permet à notre application de
   mettre la fenêtre d'une AUTRE application (Waze) en immersif, ni de la
   fermer/réduire de force sans permission système : le bypass honnête est
   donc, dans l'ordre : 1) ré-appliquer l'immersif à NOTRE fenêtre dès que
   le cadran s'ouvre/se ferme (si le poste l'accepte, la barre disparaît) ;
   2) sinon réserver exactement la hauteur réelle de la barre (72 px sur
   ce poste, lue dans le diagnostic natif) UNIQUEMENT quand le cadran GPS
   est ouvert, en réduisant la hauteur de la scène d'autant : rien n'est
   superposé, rien n'est coupé en bas (l'ancien mécanisme gbbar descendait
   l'écran de 40 px sans réduire sa hauteur, d'où le bas coupé, et une
   migration l'avait en plus désactivé) ; 3) options manuelles dans
   Paramètres › Apparence : Waze en plein écran séparé, carte interne sans
   cadran (sans barre), fermer le cadran, réserve auto/toujours/jamais.
   Sans cadran : 1280×720 densité 1 = échelle 1, scène 1280×720 exacte,
   aucune réserve, rien de coupé.
   8.38 (vidéo réelle 8.37) : ce n'était pas vrai sur l'Accueil — en
   1280×720 exact, la grille mesurait 696 px pour 633 px disponibles,
   le lecteur et le dock finissaient à 777 px, coupés de 57 px, et
   plein835 annulait la réserve du haut. Correction : marges de
   sécurité haut/bas/gauche/droite toujours réservées, échelle limitée
   par la hauteur (scène logique 720 px de haut, entière visible,
   jamais rognée), plafond sur la fenêtre native du diagnostic si la
   WebView annonce une taille plus grande que le poste, et Accueil
   resserré (accueil838.js : widgets centraux moins hauts, rangée du
   bas fixe lecteur + dock entiers, en-tête entier). */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };

 const st = document.createElement('style');
 st.id = 'ecran837css';
 st.textContent = [
  'html,body{background:#000!important}',
  /* Ancien mécanisme gbbar neutralisé : il descendait #screen sans réduire
     sa hauteur (bas coupé). La réserve 8.37 se fait sur la scène entière. */
  '#screen.gbbar{top:0!important}',
  '#stage.r830-bars #screen{padding-top:8px!important;padding-bottom:6px!important}',
  '#stage.r830-bars .ov{padding-top:10px!important}',
  '#screen .hdr830>*:nth-child(1){overflow:hidden!important}',
  '#screen .hdr830 [data-k="avatar"]{flex:none!important;overflow:hidden!important;position:relative!important;z-index:1!important}',
  '#screen .hdr830-hello{flex:1 1 auto!important;min-width:0!important;margin-left:12px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
  '#stage.r830-narrow .hdr830-hello{max-width:150px!important}',
  '#stage.r830-short #screen .media730,#stage.r830-short #screen .lecteur836{min-height:0!important;padding:6px 12px!important}',
  '#stage.r830-short #screen .lecteur836>button[data-act="mArt"],#stage.r830-short #screen .media730 .cover730 button[data-act="mArt"]{width:64px!important;height:64px!important}',
  '#stage.r830-compact #screen .dockbas837-btn>span:first-child,#stage.r830-short #screen .dockbas837-btn>span:first-child{width:40px!important;height:40px!important}',
  '#stage.r830-short #screen .dock830{padding-bottom:2px!important}',
  '#screen>*{min-height:0!important;max-height:100%!important}'
 ].join('\n');
 (document.head || document.documentElement).appendChild(st);

 const envInsets = () => safe(() => {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.appendChild(d);
  const cs = getComputedStyle(d);
  const r = { top: parseFloat(cs.paddingTop) || 0, right: parseFloat(cs.paddingRight) || 0, bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0 };
  d.remove();
  return r;
 }, { top: 0, right: 0, bottom: 0, left: 0 });

 /* Diagnostic natif mis en cache : l'appel construit un gros JSON côté
    natif, inutile de le refaire plusieurs fois par seconde (démarrage
    plus léger sur le K706). Rafraîchi au plus toutes les 4 s. */
 let diagCache = null, diagAt = 0;
 const natifDiag = (force) => {
  if (!force && diagCache && Date.now() - diagAt < 4000) return diagCache;
  const d = safe(() => {
   const brut = safe(() => window.GpsDock && GpsDock.diagnostic835 ? GpsDock.diagnostic835() : null, null)
     ?? safe(() => window.Android && Android.diagnostic835 ? Android.diagnostic835() : null, null);
   if (!brut) return null;
   if (typeof brut === 'object') return brut;
   return safe(() => JSON.parse(brut), null);
  }, null);
  if (d) { diagCache = d; diagAt = Date.now(); }
  return d || diagCache;
 };

 const surAutoradio = () => safe(() =>
  !!(window.Android || window.GpsDock) || /Android[^)]*;\s*wv\)/.test(navigator.userAgent || ''), false);

 /* Cadran GPS ouvert ? Signaux réels, du plus sûr au moins sûr :
    - gbLive + mode 'cadre' (fenêtre Waze lancée dans le cadre, v47) ;
    - intégration native affichée (Frame710 / gpsEmbed + cadre visible) ;
    - diagnostic natif : barres visibles malgré l'immersif, ou fenêtre
      sans focus / multi-fenêtre pendant que l'accueil est visible. */
 const cadranOuvert = (diag) => safe(() => {
  const mode = safe(() => typeof store !== 'undefined' ? store.get('cadran837', 'auto') : 'auto', 'auto');
  if (mode === 'toujours') return true;
  if (mode === 'jamais') return false;
  if (safe(() => typeof gbLive !== 'undefined' && gbLive && typeof gbMode === 'function' && gbMode() === 'cadre', false)) return true;
  if (safe(() => typeof gpsEmbed === 'function' && gpsEmbed() && document.querySelector('#screen .gpsbox, #screen .gpsslot'), false)) return true;
  if (diag && (diag.systemBarsVisible === true || diag.statusBarVisible === true)) return true;
  if (diag && diag.cadranProbable837 === true) return true;
  return false;
 }, false);

 const zoneLibre = () => {
  const stage0 = document.getElementById('stage');
  const wrap = stage0 && stage0.parentElement && stage0.parentElement.id === 'paysage830'
   ? stage0.parentElement : null;
  let W = (wrap && wrap.clientWidth) || window.innerWidth;
  let H = (wrap && wrap.clientHeight) || window.innerHeight;
  /* Zoom WebView : si la zone réellement visible est plus petite dans
     les deux sens, c'est elle qui compte, pas la taille annoncée. */
  const vv = window.visualViewport;
  if (vv && vv.width > 0 && vv.height > 0 &&
      vv.width < W * 0.98 && vv.height < H * 0.98) {
   W = Math.min(W, vv.width); H = Math.min(H, vv.height);
  }
  const portrait = safe(() => window.matchMedia('(orientation: portrait)').matches, false);
  const natif = surAutoradio();
  let ins = (portrait && !natif) ? { top: 0, right: 0, bottom: 0, left: 0 } : envInsets();
  const diag = natif ? natifDiag() : null;
  const dpr = window.devicePixelRatio || 1;
  const cadran = natif && cadranOuvert(diag);
  /* Plafond fenêtre native : si le poste dit 1280×720 mais que la
     WebView annonce plus grand (échelle/densité incohérentes), on
     cadre sur la vraie fenêtre — la scène entière reste visible. */
  if (diag && diag.windowWidthPx > 0 && diag.windowHeightPx > 0) {
   const dens = Number(diag.density) > 0 ? Number(diag.density) : dpr;
   const capW = diag.windowWidthPx / dens, capH = diag.windowHeightPx / dens;
   if (capW >= 320 && capH >= 240) { W = Math.min(W, capW); H = Math.min(H, capH); }
  }
  if (diag) {
   const px = (v) => (typeof v === 'number' && v > 0) ? v / dpr : 0;
   ins.top = Math.max(ins.top, px(diag.insetTopPx ?? (diag.insets && diag.insets.top)));
   ins.bottom = Math.max(ins.bottom, px(diag.insetBottomPx ?? (diag.insets && diag.insets.bottom)));
   ins.left = Math.max(ins.left, px(diag.insetLeftPx ?? (diag.insets && diag.insets.left)));
   ins.right = Math.max(ins.right, px(diag.insetRightPx ?? (diag.insets && diag.insets.right)));
   if (cadran) {
    /* Barre forcée par la fenêtre Waze du cadran : réserve exacte de sa
       hauteur réelle (72 px sur le K706), seulement cadran ouvert.
       Bas : la hauteur de navigation déclarée (154 px) ne correspond pas
       à la fine barre visible sur la photo ; on ne réserve en bas que
       l'inset réel s'il existe, sinon rien (la scène réduite en haut
       fait déjà tenir lecteur et dock entiers). */
    const barreHaut = px(diag.statusBarHeightPx) || 72;
    ins.top = Math.max(ins.top, barreHaut);
    if (diag.navigationBarVisible === true && !(diag.insetBottomPx > 0))
     ins.bottom = Math.max(ins.bottom, Math.min(px(diag.navigationBarHeightPx) || 0, 48));
   }
  } else if (cadran) {
   ins.top = Math.max(ins.top, 72);
  }
  ins.top = Math.min(ins.top, H * 0.16);
  ins.bottom = Math.min(ins.bottom, H * 0.16);
  ins.left = Math.min(ins.left, W * 0.08);
  ins.right = Math.min(ins.right, W * 0.08);
  /* 8.38 : marges de sécurité toujours réservées, même barres cachées —
     rien ne touche les bords physiques du poste, le bas reste entier. */
  ins.top = Math.max(ins.top, 6);
  ins.bottom = Math.max(ins.bottom, 8);
  ins.left = Math.max(ins.left, 6);
  ins.right = Math.max(ins.right, 6);
  return { W, H, ins, libreW: Math.max(320, W - ins.left - ins.right), libreH: Math.max(240, H - ins.top - ins.bottom), natif, cadran,
   barresVisibles: diag ? (diag.systemBarsVisible ?? diag.statusBarVisible ?? null) : null };
 };

 let lastKey = '', renderTimer = null, lastCadran = null;
 const appliquer = () => safe(() => {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const z = zoneLibre();
  /* Échelle 8.38 limitée par la largeur ET la hauteur de la zone libre :
     scène logique de 720 px de haut sur écran d'autoradio, entière
     visible sans rognage. ROCO 1280×720 sans cadran : zone 1268×704,
     s ≈ 0,978, scène ≈ 1296×720. Cadran Waze ouvert (72 px réservés) :
     zone 1268×640, s ≈ 0,889, scène ≈ 1426×720 — tout rétrécit
     ensemble, lecteur et dock restent entiers, rien n'est écrasé. */
  let s = Math.max(0.72, Math.min(1.35, z.libreW / 1280));
  const targetH = z.libreH >= 560 ? 720 : 540;
  if (z.libreH / s < targetH) s = Math.max(0.5, z.libreH / targetH);
  if (z.libreW / s > 2100) s = z.libreW / 2100;
  const LW = Math.round(z.libreW / s), LH = Math.round(z.libreH / s);
  const fit838 = !!z.cadran || LH <= 730 || z.libreH <= 760 || s < 1.01;
  window.__scale830 = s;
  window.__logical830 = { w: LW, h: LH, s };
  window.__ecran837 = { W: z.W, H: z.H, insets: z.ins, libreW: z.libreW, libreH: z.libreH, LW, LH, s, natif: z.natif, cadran: z.cadran, barresVisibles: z.barresVisibles, fit838 };
  stage.style.width = LW + 'px';
  stage.style.height = LH + 'px';
  stage.style.left = (z.ins.left + Math.max(0, (z.libreW - LW * s) / 2)) + 'px';
  stage.style.top = (z.ins.top + Math.max(0, (z.libreH - LH * s) / 2)) + 'px';
  stage.style.transformOrigin = '0 0';
  stage.style.transform = 'scale(' + s + ')';
  stage.classList.toggle('r830-compact', LH < 650 || LW < 1120);
  stage.classList.toggle('r830-short', LH < 560);
  stage.classList.toggle('r830-narrow', LW < 1040);
  stage.classList.toggle('r830-large', LW >= 1400);
  stage.classList.toggle('r830-bars', z.ins.top > 6 || z.ins.bottom > 8);
  stage.classList.toggle('r830-cadran837', !!z.cadran);
  stage.classList.toggle('r830-fit838', fit838);
  stage.classList.toggle('r830-native838', !!z.natif);
  stage.style.setProperty('--lw830', LW + 'px');
  stage.style.setProperty('--lh830', LH + 'px');
  stage.style.setProperty('--homeBottom838', (LH < 560 ? 76 : fit838 ? 96 : 104) + 'px');
  window.__plein835 = { W: z.W, H: z.H, LW, LH, sx: s, sy: s,
   left: z.ins.left + Math.max(0, (z.libreW - LW * s) / 2),
   top: z.ins.top + Math.max(0, (z.libreH - LH * s) / 2) };
  document.documentElement.style.setProperty('--insetTop837', z.ins.top + 'px');
  document.documentElement.style.setProperty('--insetBottom837', z.ins.bottom + 'px');
  /* Cadran ouvert/fermé : ré-appliquer l'immersif à notre fenêtre (bypass
     tenté pour de vrai) et re-rendre pour que le cadre Waze suive. */
  if (lastCadran !== null && z.cadran !== lastCadran) {
   safe(() => { if (window.Android && Android.setImmersive) Android.setImmersive(true); });
   safe(() => { if (window.GpsDock && GpsDock.gpsImmersive) GpsDock.gpsImmersive(); });
   clearTimeout(renderTimer);
   renderTimer = setTimeout(() => safe(() => { if (typeof render === 'function') render(); }), 200);
  }
  lastCadran = z.cadran;
  const key = [LW < 1040, LW >= 1400, LH < 560, LH < 650, z.ins.top > 6, z.cadran, fit838, Math.round(LW / 80), Math.round(LH / 40)].join('|');
  if (lastKey && key !== lastKey) {
   clearTimeout(renderTimer);
   renderTimer = setTimeout(() => safe(() => { if (typeof render === 'function') render(); }), 160);
  }
  lastKey = key;
 }, null);

 const fitAvant = window.fit;
 if (typeof fitAvant === 'function' && !fitAvant.__ecran837) {
  const wrapped = function () { const r = fitAvant.apply(this, arguments); appliquer(); return r; };
  wrapped.__ecran837 = true;
  window.fit = wrapped;
 }
 let raf = 0;
 const bientot = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; appliquer(); }); };
 window.addEventListener('resize', bientot);
 window.addEventListener('orientationchange', () => { setTimeout(appliquer, 120); setTimeout(appliquer, 400); });
 window.addEventListener('focus', () => setTimeout(appliquer, 150));
 window.addEventListener('pageshow', () => setTimeout(appliquer, 150));
 document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(appliquer, 150); });
 if (window.visualViewport) window.visualViewport.addEventListener('resize', bientot);
 /* Le cadran peut s'ouvrir sans redimensionner notre fenêtre : surveillance
    légère (signaux JS d'abord, diagnostic natif en cache 4 s). */
 let lastZone = '';
 setInterval(() => {
  const z = zoneLibre();
  const k = [z.W, z.H, Math.round(z.ins.top), Math.round(z.ins.bottom), z.cadran, z.barresVisibles].join('|');
  if (k !== lastZone) { lastZone = k; appliquer(); }
 }, 900);

 /* --- Options cadran Waze (Paramètres › Apparence) --- */
 const dire = (m) => safe(() => { if (typeof toast === 'function') toast(m); });
 const actions837 = (a) => {
  if (a === 'cadran837:mode') {
   const cur = safe(() => store.get('cadran837', 'auto'), 'auto');
   const next = cur === 'auto' ? 'toujours' : cur === 'toujours' ? 'jamais' : 'auto';
   safe(() => store.set('cadran837', next));
   dire(next === 'auto' ? 'Réserve barre du haut : automatique (cadran Waze ouvert seulement)'
     : next === 'toujours' ? 'Réserve barre du haut : toujours (72 px sur ton poste)'
     : 'Réserve barre du haut : jamais (plein écran, la barre peut recouvrir le haut)');
   appliquer(); safe(() => render());
   return true;
  }
  if (a === 'cadran837:plein') { /* Waze en plein écran séparé */
   safe(() => { if (typeof gbFull === 'function') gbFull(); else if (typeof launch745 === 'function') launch745('com.waze'); });
   return true;
  }
  if (a === 'cadran837:carte') { /* Carte interne, sans cadran, sans barre */
   safe(() => { if (typeof act === 'function' && safe(() => gpsEmbed(), false)) act('gps:frame'); });
   safe(() => { if (window.GpsDock && GpsDock.gpsVisible) GpsDock.gpsVisible(false); });
   safe(() => { if (window.Android && Android.setImmersive) Android.setImmersive(true); });
   dire('Carte de l’application dans le cadre, sans Waze : plus de barre forcée');
   appliquer(); safe(() => render());
   return true;
  }
  if (a === 'cadran837:fermer') { /* Fermer/réduire le cadran */
   const natifOk = safe(() => !!(window.GpsDock && GpsDock.fermerCadran837 && GpsDock.fermerCadran837()), false);
   safe(() => { if (window.GpsDock && GpsDock.gpsVisible) GpsDock.gpsVisible(false); });
   if (!natifOk && safe(() => typeof gbKill === 'function', false)) safe(() => gbKill());
   dire(natifOk ? 'Cadran Waze fermé' : 'Android ne laisse pas fermer Waze de force sans permission système : liste des applis ouverte (Waze → Forcer l’arrêt), ou touche « Carte interne »');
   appliquer();
   return true;
  }
  return false;
 };
 safe(() => {
  const act0 = window.act;
  if (typeof act0 === 'function' && !act0.__ecran837) {
   const wrapped = function (a, long) { if (typeof a === 'string' && a.indexOf('cadran837:') === 0) return actions837(a); return act0.apply(this, arguments); };
   wrapped.__ecran837 = true;
   window.act = wrapped;
  }
 });
 safe(() => {
  if (typeof SETCATS === 'undefined' || typeof setRow !== 'function') return;
  const c = SETCATS.find(x => x[1].some(su => su[0] === 'Apparence'));
  if (!c) return;
  const i = c[1].findIndex(su => su[0] === 'Apparence');
  const f0 = c[1][i][1];
  c[1][i] = [c[1][i][0], p => f0(p)
   + (typeof secT === 'function' ? secT(p, 'Cadran Waze et barre du haut') : '')
   + setRow(p, 'Barre du haut quand Waze est dans le cadran',
      'La fenêtre Waze du cadran n’est pas en plein écran : Android remontre sa barre (72 px sur ton poste) par-dessus l’application. Aucune application ne peut mettre la fenêtre de Waze en immersif ni la fermer de force sans permission système. Donc : l’application ré-applique son plein écran dès que le cadran s’ouvre, et si la barre reste, elle réserve exactement sa hauteur, seulement cadran ouvert, en réduisant toute la scène à l’échelle de la place restante : rien de superposé, rien de coupé en bas. Sans cadran, la scène tient entière dans ton 1280×720 avec une petite marge de sécurité en haut et en bas.',
      chipBtn(p, 'cadran837:mode', safe(() => ({ auto: 'Auto', toujours: 'Toujours', jamais: 'Jamais' })[store.get('cadran837', 'auto')] || 'Auto', 'Auto')))
   + setRow(p, 'Waze en plein écran séparé', 'Waze prend tout l’écran, hors du cadran. Retour à l’accueil : le cadran peut revenir.', chipBtn(p, 'cadran837:plein', 'Ouvrir Waze en grand'))
   + setRow(p, 'Carte interne sans cadran', 'Le cadre montre la carte de l’application, Waze n’est plus intégré : plus de barre forcée, plein écran complet.', chipBtn(p, 'cadran837:carte', 'Carte interne'))
   + setRow(p, 'Fermer le cadran Waze', 'Essaie la fermeture native ; si Android refuse (permission système), ouvre la liste des applis pour forcer l’arrêt de Waze.', chipBtn(p, 'cadran837:fermer', 'Fermer le cadran'))];
 });

 appliquer();
 setTimeout(appliquer, 400);
 setTimeout(appliquer, 1400);
 window.Ecran837 = { appliquer, zoneLibre, cadranOuvert: () => cadranOuvert(natifDiag()), diag: () => natifDiag(true) };
})();
