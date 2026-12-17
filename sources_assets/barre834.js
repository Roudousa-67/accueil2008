/* 8.34 : cacher la barre du haut du système (heure, icônes) — plein écran
   immersif sans root, l'application remonte tout en haut et prend tout l'écran.
   Activé par défaut ; emplacement exact : Paramètres › Apparence › « Cacher les barres
   Android », interrupteur à effet immédiat, bouton juste en dessous,
   forcé dès le lancement et à chaque retour au premier plan, avec un
   bouton « Ouvrir les réglages plein écran » vers les réglages système.
   Le code natif Android (GpsDockInit) cache la barre du haut ET la barre
   de navigation, en mode immersif collant, et réapplique tout seul quand
   la fenêtre reprend le focus, au retour dans l'application et quand le
   système remontre ses barres. Ici, on garde le réglage synchronisé entre
   les deux ponts natifs et on redemande le plein écran au retour.
   Honnête : si la barre vient d'Android Auto projeté par le téléphone,
   l'application de l'autoradio ne peut pas toujours la cacher — c'est à
   vérifier sur l'autoradio. Dans un navigateur, rien ne peut cacher la
   barre du téléphone : ce fichier ne fait alors rien de visible.
   8.34 : juste sous l'option, « Diagnostic autoradio » (plan B si les
   barres restent) collecte les informations techniques du poste via le
   pont natif GpsDock.diagnostic835() / Android.diagnostic835() et
   prépare un rapport à envoyer sur GitHub d'un toucher confirmé. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const on = () => {
  const natif = safe(() => window.GpsDock && GpsDock.immersive834 ? !!GpsDock.immersive834() : null, null);
  if (natif !== null) return natif;
  const principal = safe(() => window.Android && Android.immersive ? !!Android.immersive() : null, null);
  if (principal !== null) return principal;
  // Sans pont natif (navigateur) : l'interrupteur garde quand même son état.
  const secours = safe(() => typeof store !== 'undefined' ? store.get('barresAndroid834', null) : null, null);
  return secours !== null && secours !== undefined ? !!secours : true; // activé par défaut
 };
 const apply = () => {
  if (!on()) return false;
  safe(() => window.GpsDock && GpsDock.gpsImmersive && GpsDock.gpsImmersive());
  safe(() => { if (typeof fit === 'function') setTimeout(() => safe(fit), 350); });
  return true;
 };
 const set = (v) => {
  safe(() => window.GpsDock && GpsDock.setImmersive834 && GpsDock.setImmersive834(!!v));
  safe(() => window.Android && Android.setImmersive && Android.setImmersive(!!v));
  if (v) setTimeout(apply, 60);
  return !!v;
 };
 // Le bouton Réglages existant bascule le pont principal ; on recopie
 // aussitôt le même choix dans le pont qui réapplique le plein écran,
 // pour que les deux restent d'accord (défaut : activé).
 const act0 = window.act;
 if (typeof act0 === 'function') {
  window.act = function (a, long) {
   if (a === 'barre834:settings') {
    // Réglages système plein écran / affichage de l'autoradio.
    const ouvert = safe(() => window.GpsDock && GpsDock.openFullscreenSettings834
      ? !!GpsDock.openFullscreenSettings834() : null, null);
    if (ouvert) return true;
    const viaPrincipal = safe(() => window.Android && Android.openSettings
      ? (Android.openSettings('display'), true) : null, null);
    if (viaPrincipal) return true;
    safe(() => { if (typeof toast === 'function') toast('Réglages système : ouvre les réglages Android de l\'autoradio, rubrique Affichage / Plein écran. Ici, dans le navigateur, il n\'y en a pas.'); });
    return true;
   }
   if (a === 'barre834:diag') { ouvrirDiagnostic(); return true; }
   if (a === 'toggleImmersive') {
    const avant = on();
    const androidAvant = safe(() => window.Android && Android.immersive ? !!Android.immersive() : null, null);
    const r = act0.apply(this, arguments);
    let apres = safe(() => window.Android && Android.immersive ? !!Android.immersive() : null, null);
    // Si le pont principal n'a pas bougé (ou est absent), le choix de
    // l'utilisateur est l'inverse de l'état d'avant.
    if (apres === null || apres === androidAvant) apres = !avant;
    safe(() => window.GpsDock && GpsDock.setImmersive834 && GpsDock.setImmersive834(apres));
    safe(() => { if (typeof store !== 'undefined') store.set('barresAndroid834', apres); });
    if (apres) { apply(); setTimeout(apply, 450); } // effet immédiat
    safe(() => { if (typeof render === 'function') render(); }); // interrupteur à jour tout de suite
    return r;
   }
   return act0.apply(this, arguments);
  };
 }
 // Retour dans l'application (Android Auto, autre appli, écran rallumé) :
 // on redemande le plein écran, le natif fait le reste.
 window.addEventListener('focus', () => setTimeout(apply, 120));
 window.addEventListener('pageshow', () => setTimeout(apply, 120));
 document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(apply, 120); });

 // ===== Diagnostic autoradio (plan B si les barres restent) =====
 // Collecte uniquement des informations techniques du poste, sans données
 // personnelles : aucun mot de passe, aucune position, aucun identifiant.
 // Côté natif Android, le pont GpsDockInit fournit le détail complet via
 // GpsDock.diagnostic835() : un JSON avec brand, manufacturer, model,
 // device, product, board, hardware, androidVersion, sdkInt, buildDisplay,
 // rom, résolution et densité réelles, insets, statusBarHeightPx,
 // navigationBarHeightPx, systemBarsVisible, immersiveRequested,
 // immersiveApplied, immersiveRefused, androidAuto (projeté / natif /
 // inconnu, avec le détail de la détection), fullscreenCapable et ses
 // capacités. Le même diagnostic est aussi exposé en
 // Android.diagnostic835() (alias posé ci-dessous vers GpsDock, sans
 // remplacer le pont principal Android qui sert au reste de l'appli).
 // Sans pont natif (navigateur), on rapporte honnêtement ce qui est
 // détectable ici et on écrit « non détectable ici » pour le reste.
 // Rien n'est envoyé automatiquement : Partager / Copier / GitHub seulement
 // après un toucher explicite de l'utilisateur. Aucun secret dans le code :
 // GitHub s'ouvre sur une issue pré-remplie qu'il valide lui-même.
 const aliasAndroidDiag = () => safe(() => {
  if (window.Android && window.GpsDock && GpsDock.diagnostic835 && !Android.diagnostic835)
   Android.diagnostic835 = () => GpsDock.diagnostic835();
  return !!(window.Android && Android.diagnostic835);
 }, false);
 aliasAndroidDiag();
 const natifDiag = () => {
  aliasAndroidDiag();
  const brut = safe(() => window.GpsDock && GpsDock.diagnostic835 ? GpsDock.diagnostic835() : null, null)
    ?? safe(() => window.Android && Android.diagnostic835 ? Android.diagnostic835() : null, null);
  if (!brut) return null;
  if (typeof brut === 'object') return brut;
  return safe(() => JSON.parse(brut), { brut: String(brut) });
 };
 const insets = () => safe(() => {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.appendChild(d);
  const cs = getComputedStyle(d);
  const r = { haut: cs.paddingTop, droite: cs.paddingRight, bas: cs.paddingBottom, gauche: cs.paddingLeft };
  d.remove(); return r;
 }, null);
 const mesureBarres = () => {
  const n = natifDiag() || {}; const ins = insets();
  const hautPx = n.insetTopPx ?? (n.insets && n.insets.top) ?? null;
  const basPx = n.insetBottomPx ?? (n.insets && n.insets.bottom) ?? null;
  return {
   haut: hautPx !== null && hautPx !== undefined ? hautPx + ' px (poste)' : (ins ? ins.haut + ' (navigateur)' : 'non détectable ici'),
   bas: basPx !== null && basPx !== undefined ? basPx + ' px (poste)' : (ins ? ins.bas + ' (navigateur)' : 'non détectable ici'),
   statusVisible: n.statusBarVisible, barsVisible: n.systemBarsVisible,
   immersiveRequested: n.immersiveRequested, immersiveApplied: n.immersiveApplied, immersiveRefused: n.immersiveRefused,
   fenetre: safe(() => innerWidth + ' × ' + innerHeight + ' px', 'non détectable ici')
  };
 };
 const verdictBarre = (m) => {
  if (!on()) return 'option « Cacher les barres Android » désactivée : la barre reste, c\'est normal.';
  if (m.statusVisible === true || m.barsVisible === true)
   return 'OUI, la barre du haut reste visible malgré le mode immersif demandé'
    + (m.immersiveRefused === true ? ' et le poste a refusé l\'immersif.' : ' : le poste force ses barres, ou la barre appartient à Android Auto projeté par le téléphone.');
  if (m.statusVisible === false && m.barsVisible === false)
   return 'non, les barres système sont cachées : le plein écran immersif fonctionne sur ce poste.';
  return 'non détectable ici (navigateur ou pont natif absent) : à mesurer sur l\'autoradio, où le pont natif donne la réponse exacte.';
 };
 /* 8.37 : la ROM du K706 déclare « Android 14 » alors que son API est 29
    (= Android 10). La vérité technique est le niveau API : on affiche la
    version déduite de l'API, et la version déclarée par la ROM à côté
    quand elle contredit l'API, sans inventer. */
 const versionAndroid835 = (n, mAndroid) => {
  const sdk = Number(n.sdkInt ?? n.apiLevel) || 0;
  const parApi = { 26: '8.0', 27: '8.1', 28: '9', 29: '10', 30: '11', 31: '12', 32: '12L', 33: '13', 34: '14', 35: '15' }[sdk];
  const declaree = n.androidVersion ? String(n.androidVersion) : (mAndroid ? mAndroid[1] : null);
  if (parApi && declaree && declaree.indexOf(parApi) !== 0)
   return parApi + ' (déduite du niveau API ' + sdk + ' ; la ROM déclare « ' + declaree + ' », incohérent)';
  if (parApi) return parApi + ' (niveau API ' + sdk + ')';
  return declaree ? declaree + (n.androidVersion ? '' : ' (lue dans le navigateur)') : 'non détectable ici';
 };
 const collecter = () => {
  const ua = safe(() => navigator.userAgent, '') || '';
  const mAndroid = ua.match(/Android\s+([\d.]+)/i);
  const mModele = ua.match(/Android[^;]*;\s*([^;)]+?)(?:\s+Build\/|\))/i);
  const n = natifDiag() || {};
  const oui = (v) => v === true ? 'oui' : v === false ? 'non' : 'non détectable ici';
  const val = (v, defaut) => (v === undefined || v === null || v === '') ? (defaut || 'non détectable ici') : String(v);
  const ins = insets();
  const nIns = (n.insets && typeof n.insets === 'object') ? n.insets : {};
  const px = (v) => (v === undefined || v === null || v === '') ? null : v + ' px';
  const insetNatif = (flat, nested) => px(n[flat] ?? nIns[nested]);
  const lignes = [
   'DIAGNOSTIC AUTORADIO — Accueil 2008 GT',
   'But : trouver comment enlever la barre du haut (heure…) si le plein écran immersif ne suffit pas.',
   'Aucune donnée personnelle : pas de mot de passe, pas de position, pas d\'identifiant personnel.',
   '',
   '— Poste —',
   'Marque : ' + val(n.brand),
   'Fabricant : ' + val(n.manufacturer),
   'Modèle : ' + val(n.model, mModele ? mModele[1].trim() + ' (lu dans le navigateur)' : null),
   'Appareil / produit : ' + val([n.device, n.product].filter(Boolean).join(' / ') || null),
   'Carte / matériel : ' + val([n.board, n.hardware].filter(Boolean).join(' / ') || null),
   'ROM / build : ' + val(n.rom || n.buildDisplay),
   'Empreinte ROM (fingerprint) : ' + val(n.fingerprint),
   '',
   '— Android —',
   'Version Android : ' + versionAndroid835(n, mAndroid),
   'Niveau API (SDK) : ' + val(n.sdkInt ?? n.apiLevel),
   'Version de l\'application : ' + val(n.appVersion),
   'Android Auto : ' + val(n.androidAuto, 'non détectable ici (projeté par le téléphone ou natif au poste : à confirmer)'),
   'Android Auto, détail de la détection : ' + val(n.androidAutoDetail),
   '',
   '— Écran —',
   'Résolution écran : ' + val(n.resolutionPx || ((n.widthPx && n.heightPx) ? n.widthPx + ' × ' + n.heightPx + ' px (réelle, fournie par le poste)' : null),
      safe(() => screen.width + ' × ' + screen.height + ' px (navigateur)', null)),
   'Zone utilisable : ' + safe(() => screen.availWidth + ' × ' + screen.availHeight + ' px', 'non détectable ici'),
   'Fenêtre application : ' + val(((n.windowWidthPx && n.windowHeightPx) ? n.windowWidthPx + ' × ' + n.windowHeightPx + ' px (fenêtre native)' : null),
      safe(() => innerWidth + ' × ' + innerHeight + ' px', null)),
   'Densité : ' + val((n.density !== undefined && n.density !== null)
      ? n.density + (n.densityDpi ? ' (' + n.densityDpi + ' dpi, fournie par le poste)' : ' (fournie par le poste)') : null,
      safe(() => String(devicePixelRatio) + ' (devicePixelRatio du navigateur)', null)),
   'Orientation : ' + val(n.orientation,
      safe(() => (screen.orientation && screen.orientation.type) || (innerWidth >= innerHeight ? 'paysage' : 'portrait'), null)),
   'Marges système (insets du poste) : ' + val(
      (insetNatif('insetTopPx', 'top') !== null)
        ? 'haut ' + insetNatif('insetTopPx', 'top') + ', bas ' + insetNatif('insetBottomPx', 'bottom')
          + ', gauche ' + insetNatif('insetLeftPx', 'left') + ', droite ' + insetNatif('insetRightPx', 'right') : null,
      ins ? ('haut ' + ins.haut + ', bas ' + ins.bas + ', gauche ' + ins.gauche + ', droite ' + ins.droite + ' (navigateur)') : null),
   'Hauteur barre du haut : ' + val(px(n.statusBarHeightPx), ins && ins.haut !== '0px' ? ins.haut + ' (marge haute)' : null),
   'Hauteur barre de navigation : ' + val(px(n.navigationBarHeightPx), ins && ins.bas !== '0px' ? ins.bas + ' (marge basse)' : null),
   'Barres système visibles : ' + oui(n.systemBarsVisible),
   'Barre du haut visible : ' + oui(n.statusBarVisible),
   'Barre de navigation visible : ' + oui(n.navigationBarVisible),
   '',
   '— Plein écran / barres —',
   'Option « Cacher les barres Android » : ' + (on() ? 'activée' : 'désactivée'),
   'Mode immersif demandé au poste : ' + oui(n.immersiveRequested),
   'Mode immersif appliqué : ' + oui(n.immersiveApplied),
   'Mode immersif refusé par le poste : ' + oui(n.immersiveRefused),
   'Erreur du mode immersif : ' + val(n.immersiveError, 'aucune rapportée'),
   'Mode immersif, détail : ' + val(n.immersiveDetail),
   'VERDICT AUTOMATIQUE — barre du haut visible malgré l\'immersif : ' + verdictBarre(mesureBarres()),
   'Plein écran possible (capacité) : ' + val(n.fullscreenCapable !== undefined ? oui(n.fullscreenCapable) : null,
      safe(() => document.fullscreenEnabled ? 'oui (navigateur)' : 'non (navigateur)', null)),
   'Capacités plein écran du poste : ' + val(n.fullscreenCapabilities),
   'Affichage actuel : ' + safe(() => document.fullscreenElement ? 'plein écran navigateur'
      : (matchMedia('(display-mode: fullscreen)').matches ? 'plein écran'
      : matchMedia('(display-mode: standalone)').matches ? 'application autonome' : 'fenêtre / navigateur'), 'non détectable ici'),
   '',
   '— Navigateur / WebView —',
   'User-Agent : ' + (ua || 'non détectable ici'),
   'Plateforme : ' + val(safe(() => navigator.platform, null)),
   'Langue : ' + val(safe(() => navigator.language, null)),
   'Points tactiles : ' + val(safe(() => navigator.maxTouchPoints, null)),
   'Pont natif autoradio présent : ' + ((safe(() => !!(window.GpsDock || window.Android), false)) ? 'oui' : 'non (navigateur)'),
   'Détail natif complet : ' + (Object.keys(n).length ? 'fourni par le poste' : 'non fourni ici — le rapport ci-dessus est ce qui est détectable dans le navigateur'),
  ];
  if (n.brut) lignes.push('', '— Détail brut du poste —', String(n.brut));
  return lignes.join('\n');
 };
 let rapportActuel = '';
 const ouvrirDiagnostic = () => {
  const avant = mesureBarres();
  rapportActuel = collecter()
   + '\n\n— Mesures avant / après demande de plein écran immersif —'
   + '\nAvant : marge haute ' + avant.haut + ', marge basse ' + avant.bas + ', fenêtre ' + avant.fenetre + '.'
   + (on() ? '\nAprès : mesure en cours (800 ms)…' : '\nAprès : non mesuré, option « Cacher les barres Android » désactivée, immersif non demandé.' + '\nVerdict : ' + verdictBarre(avant));
  // On redemande le plein écran si l'option est activée, puis on remesure :
  // si les marges restent, c'est le signe que le poste force ses barres.
  if (on()) { apply(); setTimeout(() => {
   const apres = mesureBarres();
   rapportActuel = collecter()
    + '\n\n— Mesures avant / après demande de plein écran immersif —'
    + '\nAvant : marge haute ' + avant.haut + ', marge basse ' + avant.bas + ', fenêtre ' + avant.fenetre + '.'
    + '\nAprès : marge haute ' + apres.haut + ', marge basse ' + apres.bas + ', fenêtre ' + apres.fenetre + '.'
    + '\nVerdict : ' + verdictBarre(apres);
   majRapport();
  }, 800); }
  let ov = document.getElementById('diag835');
  if (!ov) {
   ov = document.createElement('div');
   ov.id = 'diag835';
   ov.setAttribute('role', 'dialog');
   ov.setAttribute('aria-label', 'Diagnostic autoradio');
   ov.style.cssText = 'position:fixed;inset:0;z-index:100003;display:none;background:rgba(0,0,0,.78);font-family:Inter,system-ui,sans-serif;color:#f2f2f4';
   ov.innerHTML =
    '<div style="position:absolute;inset:max(10px,env(safe-area-inset-top)) 10px calc(10px + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px))) 10px;max-width:820px;margin:0 auto;background:#14151a;border:2px solid rgba(255,255,255,.2);border-radius:20px;padding:20px;overflow-y:auto;-webkit-overflow-scrolling:touch">'
    + '<button type="button" id="diag835x" aria-label="Fermer" style="position:absolute;top:12px;right:12px;width:52px;height:52px;border-radius:14px;background:#1e2027;color:#fff;font-size:24px">✕</button>'
    + '<h1 style="font-size:25px;margin:0 60px 8px 0">🩺 Diagnostic autoradio</h1>'
    + '<p style="font-size:16px;line-height:1.5;color:#d7d7de;margin:0 0 6px">Voici les informations techniques de ton poste. <b>Rien n\'est envoyé tout seul.</b> Le rapport est <b>collecté automatiquement</b>. Touche <b>Envoyer sur GitHub</b> : ton dépôt s\'ouvre avec le rapport <b>déjà rempli</b>, tu confirmes l\'envoi connecté à ton compte, et on regarde pour te dire s\'il y a une solution <b>sans root</b> depuis l\'application. Ou touche <b>Envoyer par mail</b> : ton mail s\'ouvre avec sujet et rapport remplis, envoie-le-toi puis transfère-le-moi. Partager et Copier restent là en secours.</p>'
    + '<p style="font-size:15px;line-height:1.5;color:#9fd3a8;margin:0 0 12px">🔒 Aucun mot de passe, aucune position, aucun identifiant personnel dans ce rapport.</p>'
    + '<pre id="diag835pre" style="white-space:pre-wrap;word-break:break-word;user-select:text;-webkit-user-select:text;background:#0b0c10;border:1px solid #2e3038;border-radius:14px;padding:14px;font-size:14.5px;line-height:1.55;color:#e8e9ee;margin:0"></pre>'
    + '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px">'
    + '<button type="button" id="diag835gh" style="flex:1 1 200px;min-height:60px;border-radius:14px;background:#166534;color:#fff;font-size:18px;font-weight:800;padding:12px">🐙 Envoyer sur GitHub (1 toucher)</button>'
    + '<button type="button" id="diag835mail" style="flex:1 1 200px;min-height:60px;border-radius:14px;background:#b45309;color:#fff;font-size:18px;font-weight:800;padding:12px">✉️ Envoyer par mail</button>'
    + '<button type="button" id="diag835share" style="flex:1 1 200px;min-height:60px;border-radius:14px;background:#1f6fd1;color:#fff;font-size:18px;font-weight:800;padding:12px">📤 Partager</button>'
    + '<button type="button" id="diag835copy" style="flex:1 1 200px;min-height:60px;border-radius:14px;background:#334155;color:#fff;font-size:18px;font-weight:800;padding:12px">📋 Copier le rapport</button>'
    + '<button type="button" id="diag835dl" style="flex:1 1 200px;min-height:60px;border-radius:14px;background:#1e2027;color:#fff;font-size:18px;font-weight:800;padding:12px">💾 Télécharger (.txt)</button>'
    + '</div>'
    + '<p id="diag835msg" style="font-size:15.5px;line-height:1.5;color:#fbbf24;min-height:24px;margin:12px 0 0"></p>'
    + '<p style="font-size:14.5px;line-height:1.5;color:#9a9ba3;margin:4px 0 0">Honnêtement : la collecte et le remplissage sont automatiques, l\'envoi demande ton toucher de confirmation sur GitHub, connecté à ton compte. C\'est voulu : aucun mot de passe ni jeton GitHub n\'est caché dans l\'application, donc personne ne peut envoyer à ta place.</p>'
    + '</div>';
   document.body.appendChild(ov);
   const msg = (t) => { const e = document.getElementById('diag835msg'); if (e) e.textContent = t; };
   document.getElementById('diag835x').onclick = () => { ov.style.display = 'none'; };
   document.getElementById('diag835copy').onclick = async () => {
    const ok = await safe(async () => { await navigator.clipboard.writeText(rapportActuel); return true; }, false);
    if (ok) { msg('✅ Rapport copié. Colle-le où tu veux pour nous l\'envoyer.'); return; }
    const pre = document.getElementById('diag835pre');
    safe(() => { const r = document.createRange(); r.selectNodeContents(pre); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); document.execCommand('copy'); });
    msg('Rapport sélectionné : touche Copier, ou utilise Partager.');
   };
   document.getElementById('diag835share').onclick = async () => {
    if (safe(() => !!navigator.share, false)) {
     const ok = await safe(async () => { await navigator.share({ title: 'Diagnostic autoradio — Accueil 2008 GT', text: rapportActuel }); return true; }, false);
     msg(ok ? '✅ Rapport partagé.' : 'Partage annulé : rien n\'a été envoyé.');
    } else {
     document.getElementById('diag835copy').click();
    }
   };
   document.getElementById('diag835gh').onclick = () => {
    // Issue pré-remplie sur le dépôt de Roudousa, seulement sur son toucher.
    // Corps tronqué pour rester sous la limite d'URL ; le rapport complet
    // reste copiable/partageable ci-dessus.
    let corps = rapportActuel;
    const base = 'https://github.com/Roudousa-67/accueil2008/issues/new?title='
      + encodeURIComponent('Diagnostic autoradio — barre du haut à enlever') + '&body=';
    while (base.length + encodeURIComponent(corps).length > 7000 && corps.length > 500) corps = corps.slice(0, Math.floor(corps.length * 0.85));
    if (corps.length < rapportActuel.length) corps += '\n\n(Rapport tronqué pour GitHub : le complet est dans Copier / Partager.)';
    const w = safe(() => window.open(base + encodeURIComponent(corps), '_blank'), null);
    msg(w ? 'GitHub s\'ouvre avec le rapport rempli : touche le bouton vert pour valider l\'envoi.'
          : 'GitHub n\'a pas pu s\'ouvrir ici : utilise Copier ou Partager, on le mettra sur GitHub pour toi.');
   };
   document.getElementById('diag835mail').onclick = () => {
    // Mail pré-rempli, sans destinataire inventé : Roudousa se l'envoie
    // puis le transfère. Corps tronqué pour la limite des liens mailto ;
    // le rapport complet reste dans Copier / Partager.
    let corps = rapportActuel;
    const sujet = encodeURIComponent('Diagnostic autoradio — barre du haut qui ne se cache pas');
    while (encodeURIComponent(corps).length > 6000 && corps.length > 500) corps = corps.slice(0, Math.floor(corps.length * 0.85));
    if (corps.length < rapportActuel.length) corps += '\n\n(Rapport tronqué pour le mail : le complet est dans Copier / Partager.)';
    const ok = safe(() => { location.href = 'mailto:?subject=' + sujet + '&body=' + encodeURIComponent(corps); return true; }, false);
    msg(ok ? 'Ton mail s\'ouvre avec le rapport rempli : envoie-le-toi, puis transfère-le-moi.'
           : 'Mail impossible ici : utilise Copier ou Partager.');
   };
   document.getElementById('diag835dl').onclick = () => {
    const ok = safe(() => {
     const a = document.createElement('a');
     a.href = URL.createObjectURL(new Blob([rapportActuel], { type: 'text/plain;charset=utf-8' }));
     a.download = 'diagnostic-autoradio.txt';
     document.body.appendChild(a); a.click(); a.remove();
     setTimeout(() => URL.revokeObjectURL(a.href), 4000);
     return true;
    }, false);
    msg(ok ? '✅ Fichier diagnostic-autoradio.txt téléchargé.' : 'Téléchargement impossible ici : utilise Copier ou Partager.');
   };
  }
  ov.style.display = 'block';
  majRapport();
 };
 const majRapport = () => { const pre = document.getElementById('diag835pre'); if (pre) pre.textContent = rapportActuel; };
 // Emplacement exact demandé : Paramètres › Apparence ›
 // « Cacher les barres Android » (en haut de la page Apparence),
 // interrupteur activer/désactiver à effet immédiat, et juste en
 // dessous le bouton « Ouvrir les réglages plein écran ».
 safe(() => {
  if (typeof SETCATS === 'undefined' || typeof setRow !== 'function') return;
  const c = SETCATS.find(x => x[1].some(su => su[0] === 'Apparence'));
  if (!c) return;
  const i = c[1].findIndex(su => su[0] === 'Apparence');
  const f0 = c[1][i][1];
  c[1][i] = [c[1][i][0], p =>
   (typeof secT === 'function' ? secT(p, 'Plein écran') : '')
   + setRow(p, 'Cacher les barres Android',
      'Activé par défaut : dès le lancement de l\'application et à chaque retour au premier plan, ça force le plein écran immersif sans root — barre du haut (heure…) et barre de navigation du bas cachées, application remontée tout en haut sur tout l\'écran. Effet immédiat. Glissement depuis le bord : les barres reviennent un instant puis se recachent. Si ton autoradio force quand même ses barres, ou si la barre vient d\'Android Auto projeté par le téléphone, l\'application ne peut pas toujours les cacher : à vérifier sur ton autoradio.',
      togBtn(p, 'toggleImmersive', on()))
   + setRow(p, 'Ouvrir les réglages plein écran',
      'Réglages système de l\'autoradio (affichage / plein écran), si le poste force ses barres.',
      chipBtn(p, 'barre834:settings', 'Ouvrir les réglages plein écran'))
   + setRow(p, 'Diagnostic autoradio',
      'Si cacher les barres ne marche pas sur ton poste : ce diagnostic récupère les informations techniques du poste (marque/modèle, version Android, écran, barres système, plein écran accepté ou refusé, Android Auto projeté ou natif si détectable) pour qu\'on regarde ensemble et qu\'on trouve une autre solution pour enlever la barre. Aucun mot de passe, aucune position, aucun identifiant personnel. Rien n\'est envoyé tout seul : tu vois le rapport, puis un toucher sur « Envoyer sur GitHub » ouvre ton dépôt avec le rapport déjà rempli, tu confirmes l\'envoi connecté à ton compte, et on regarde pour te dire s\'il y a une solution sans root depuis l\'application.',
      chipBtn(p, 'barre834:diag', 'Diagnostic autoradio'))
   + f0(p)];
 });
 apply();
 setTimeout(apply, 700);
 window.Barre834 = { apply, set, on, settings: () => window.act('barre834:settings'),
  diagnostic: ouvrirDiagnostic, rapport: () => collecter() };
 if (safe(() => location.hash.indexOf('diagnostic-autoradio') >= 0, false)) setTimeout(ouvrirDiagnostic, 600);
})();
