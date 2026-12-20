/* 8.44 : Waze reste en grand + barre du haut toujours là (demande
   Roudousa : « injecte quelque chose dans le code pour qu'on n'ait plus
   cette barre du haut dès que Waze s'ouvre. Surtout que Waze doit se
   recadrer automatiquement dans le cadre. Parce que Waze reste en
   grand à chaque fois »).

   Cause trouvée du « reste en grand » : le suivi de fenêtre
   (Window723 / Frame710) ne redimensionnait Waze que si le cadre avait
   CHANGÉ par rapport à gbLastRect. Quand le poste restaurait Waze en
   plein écran (retour sur l'Accueil, réouverture), gbLastRect valait
   déjà le cadre : aucun resize n'était demandé, Waze restait grand.
   Correction 8.44, injection native + JS :
   1) Détection Waze native : le service d'accessibilité
      GpsDockInit$Barre841Service voit chaque changement de fenêtre ;
      dès que com.waze passe devant, il repose la bande 72 px
      AU-DESSUS de la barre du poste (TYPE_ACCESSIBILITY_OVERLAY, seul
      type au-dessus) et recadre la tâche Waze sur les bounds du cadre
      mémorisés (setTaskWindowingMode libre + resizeTask, vérifiés par
      relecture des bounds réels, relances à 0 / 400 / 1 200 ms).
   2) Recadrage JS forcé à chaque ouverture/retour : lancement du
      cadre, retour sur l'Accueil, focus, visibilité, et surveillance
      1,5 s — si les bounds réels de Waze dépassent le cadre de plus
      de 16 px, recadrage immédiat, gbLastRect périmé effacé d'abord.
   3) Activation automatique tentée au démarrage : si la permission
      WRITE_SECURE_SETTINGS a été accordée une fois (pm grant), l'app
      active elle-même le service d'accessibilité (en gardant
      CanReader) et écrit policy_control immersive.status (barre du haut seulement, Waze reste dans le cadre). Sinon, le
      bouton évident ci-dessous ouvre Accessibilité : Android exige
      ce toucher unique, aucune app ne peut s'activer seule sans ça.
   4) Premier plan : accueil ramené devant + immersif ré-appliqué.
   5) Diagnostic état service / bounds réels vs cadre, en gros, dans
      Réglages › GPS et Waze › première page.
   8.50 (Roudousa : « la part du haut s'affiche toujours dès que
   Waze est sur la page d'accueil ») : cause probable — Waze dans
   le cadre Accueil n'est PAS l'application devant (c'est l'Accueil),
   donc la détection « Waze devant » ne déclenchait ni bande ni
   recadrage. Renfort : détection du CADRE Accueil lui-même
   (onglet Accueil + .gpsbox visible + cadre mesuré, même si
   gbLive est faux ou si devant = Accueil/SystemUI), bande overlay
   posée EN PREMIER et immédiatement (avant le recadrage, rafale
   0/120/400/1 200/2 800 ms), surveillance 500 ms tant que le cadre
   Accueil est là, diagnostic cadre/bande/événements. Waze reste
   dans son cadre, jamais forcé en grand. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const dire = (m) => safe(() => { if (typeof toast === 'function') toast(m); });
 const natif = () => safe(() => window.GpsDock || null, null);
 const parse = (brut) => safe(() => !brut ? null : (typeof brut === 'object' ? brut : JSON.parse(brut)), null);

 const CMD = {
  grant: 'adb shell pm grant fr.gtline.accueil2008 android.permission.WRITE_SECURE_SETTINGS',
  accessibilite: 'adb shell "settings put secure enabled_accessibility_services \'fr.gtline.accueil2008/fr.gtline.accueil2008.CanReader:fr.gtline.accueil2008/fr.gtline.accueil2008.GpsDockInit\\$Barre841Service\' && settings put secure accessibility_enabled 1"',
  status: 'adb shell settings put global policy_control immersive.status=com.waze,fr.gtline.accueil2008',
  off: 'adb shell settings put global policy_control null'
 };

 const pkWaze = () => safe(() => (typeof gbPk === 'function' && gbPk()) || 'com.waze', 'com.waze');
 const autoOn = () => safe(() => store.get('waze844auto', true) !== false, true);

 /* Bounds du cadre à l'écran, en pixels physiques (même mesure que
    Frame710 : origine WebView + échelle réelle). */
 const cible = () => safe(() => {
  if (window.Frame710 && Frame710.rect) return Frame710.rect(true);
  if (typeof gbRect === 'function') return gbRect(true);
  return null;
 }, null);

 const etat = () => {
  const n = natif();
  const e = parse(safe(() => n && n.waze844Etat ? n.waze844Etat(pkWaze()) : null, null));
  if (e) return Object.assign({ connu: true }, e);
  const b = safe(() => window.Barre841 ? Barre841.etat() : null, null);
  if (b && b.connu) return Object.assign({ connu: true, bounds: null, mode: null }, b);
  return { connu: false, serviceActive: false, serviceConnected: false, overlay: false,
   overlayHeight: 72, bounds: null, mode: null, policy: '', foregroundPackage: '' };
 };

 /* 8.50 : Waze est-il sur la page d'accueil, dans son cadre ?
    Signaux : onglet Accueil, .gpsbox présente et visible, cadre
    mesurable. gbLive/mode et l'application devant sont des indices,
    pas des conditions : quand Waze est dans le cadre, devant =
    Accueil (ou SystemUI), pas com.waze — c'est le bug corrigé. */
 const cadreAccueil = (avecEtat) => safe(() => {
  const surAccueil = typeof tab !== 'undefined' && tab === 'home';
  const box = document.querySelector('#screen .gpsbox, #screen .gpsslot');
  let boxVisible = false;
  if (box) {
   const r = box.getBoundingClientRect();
   const cs = window.getComputedStyle ? getComputedStyle(box) : null;
   boxVisible = r.width >= 60 && r.height >= 60
    && (!cs || (cs.display !== 'none' && cs.visibility !== 'hidden'));
  }
  const r = cible();
  const e = avecEtat === false ? {} : etat();
  const devant = e.foregroundPackage || '';
  const wazeDevant = devant === pkWaze();
  const accueilDevant = devant === 'fr.gtline.accueil2008'
   || devant === 'com.android.systemui' || devant === '';
  return {
   oui: !!(surAccueil && boxVisible && r),
   surAccueil, boxVisible, cadre: r,
   gbLive: safe(() => typeof gbLive !== 'undefined' && !!gbLive, false),
   mode: safe(() => typeof gbMode === 'function' ? gbMode() : '', ''),
   devant, wazeDevant, accueilDevant,
   bounds: e.bounds || null, overlay: !!e.overlay,
   serviceActive: !!e.serviceActive
  };
 }, { oui: false, cadre: null, devant: '' });

 let dernierePose = null;  /* dernière demande de bande {raison, t} */
 /* Bande overlay IMMÉDIATE : posée avant tout recadrage. Pont 8.50
    waze850Bande si présent (re-pose au premier plan côté natif),
    sinon barre841Activer (broadcast retirer+poser). */
 const poseBande = (raison) => {
  const n = natif();
  if (!n) return false;
  dernierePose = { raison: raison || '', t: Date.now() };
  const ok850 = safe(() => !!(n.waze850Bande && n.waze850Bande(raison || 'cadre accueil')), false);
  if (!ok850) safe(() => { if (n.barre841Activer) n.barre841Activer(true); });
  safe(() => { if (n.gpsImmersive) n.gpsImmersive(); });
  safe(() => { if (window.Android && Android.setImmersive) Android.setImmersive(true); });
  return true;
 };

 let dernier = null;       /* dernier recadrage {raison, ok, avant, apres, erreur, t} */
 let dernierForce = 0;
 let activationDemandee = false;

 const fmtBounds = (b) => !b ? 'inconnus'
  : (Array.isArray(b) ? b.join(',') : [b.left, b.top, b.right, b.bottom].join(','))
    + ' (' + ((Array.isArray(b) ? b[2] - b[0] : b.right - b.left)) + '×'
    + ((Array.isArray(b) ? b[3] - b[1] : b.bottom - b.top)) + ')';

 const ecart = (bounds, r) => {
  if (!bounds || !r) return 9999;
  const b = Array.isArray(bounds) ? bounds : [bounds.left, bounds.top, bounds.right, bounds.bottom];
  return Math.max(Math.abs(b[0] - r[0]), Math.abs(b[1] - r[1]),
   Math.abs(b[2] - r[2]), Math.abs(b[3] - r[3]));
 };

 /* Recadrage forcé : on efface d'abord gbLastRect (le cache périmé qui
    empêchait tout resize quand Waze revenait en grand), puis natif
    waze844Recadrer (mode libre + resizeTask + relecture), repli
    gpsResize, bande reposée, immersif ré-appliqué. */
 const forcer = (raison, manuel) => {
  if (!manuel && !autoOn()) return null;
  const r = cible();
  if (!r) { if (manuel) dire('Cadre Waze introuvable : reviens sur l’Accueil, le cadre doit être visible.'); return null; }
  const now = Date.now();
  if (!manuel && now - dernierForce < 700) return dernier;
  dernierForce = now;
  poseBande(raison || 'recadrage');   /* 8.50 : bande d'abord, tout de suite */
  safe(() => store.set('gbLastRect', null));
  const n = natif();
  let res = parse(safe(() => n && n.waze844Recadrer
   ? n.waze844Recadrer(pkWaze(), r[0], r[1], r[2], r[3]) : null, null));
  if (!res) {
   const ok = safe(() => !!(n && n.gpsResize && n.gpsResize(pkWaze(), r[0], r[1], r[2], r[3])), false);
   res = { ok, avant: null, apres: ok ? r : null, mode: null,
    erreur: n ? 'pont 8.44 absent (ancien APK)' : 'aperçu navigateur' };
  }
  if (res.ok) safe(() => store.set('gbLastRect', { pk: pkWaze(), r, t: now }));
  dernier = { raison: raison || '', ok: !!res.ok, avant: res.avant || null,
   apres: res.apres || null, mode: res.mode, erreur: res.erreur || '', cible: r, t: now };
  if (manuel) dire(res.ok
   ? 'Waze recadré dans le cadre ✓ ' + fmtBounds(r) + ' — barre du haut couverte par la bande.'
   : 'Recadrage refusé par le poste' + (res.erreur ? ' (' + res.erreur + ')' : '')
     + ' : active le service ci-dessous, puis réessaie. Diagnostic en bas de cette page.');
  return dernier;
 };

 const rafale = (raison) => {
  poseBande(raison);                  /* immédiate, avant le recadrage */
  forcer(raison);
  [120, 400, 1200, 2800].forEach((ms) => setTimeout(() => {
   poseBande(raison + ' +' + ms + 'ms');
   forcer(raison + ' +' + ms + 'ms');
  }, ms));
 };

 /* Activation auto tentée : service + policy si la permission a été
    accordée une fois ; sinon on guide, une seule fois par session. */
 const activerAuto = () => {
  const n = natif();
  if (!n) return;
  const res = parse(safe(() => n.waze844Activer ? n.waze844Activer(true) : null, null));
  safe(() => { if (n.barre841Activer) n.barre841Activer(true); });
  const e = etat();
  if (e.connu && !e.serviceActive && !activationDemandee
      && safe(() => typeof gbMode === 'function' && gbMode() === 'cadre', false)) {
   activationDemandee = true;
   dire('Barre du haut Waze : une activation unique reste à faire — Réglages › GPS et Waze › « Waze plein cadre » › gros bouton rouge Activer.');
  }
  return res;
 };

 const copier = (txt, okMsg) => {
  safe(() => {
   if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => dire(okMsg), () => dire(txt));
   } else {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove(); dire(okMsg);
   }
  }, null);
 };

 const diagnosticTexte = () => {
  const e = etat(), r = cible(), ca = cadreAccueil();
  return [
   'Diagnostic Waze 8.50 (barre du haut, cadre Accueil) — ' + new Date().toLocaleString('fr-FR'),
   'Waze sur la page d’accueil (cadre détecté) : ' + (ca.oui ? 'OUI ✓' : 'non')
    + ' · onglet Accueil ' + (ca.surAccueil ? 'oui' : 'non')
    + ' · cadre visible ' + (ca.boxVisible ? 'oui' : 'non')
    + ' · gbLive ' + (ca.gbLive ? 'oui' : 'non') + ' · mode ' + (ca.mode || '(auto)'),
   'Devant : ' + (ca.devant || 'inconnu')
    + (ca.oui && ca.accueilDevant && !ca.wazeDevant
      ? ' — normal dans le cadre : c’est l’Accueil devant, pas Waze (détection 8.50 par le cadre)' : ''),
   dernierePose ? 'Dernière demande de bande : ' + dernierePose.raison
    + ' à ' + new Date(dernierePose.t).toLocaleTimeString('fr-FR') : 'Demande de bande : aucune cette session',
   e.dernierEvenement850 ? 'Dernier événement natif 8.50 : ' + e.dernierEvenement850 : 'Événement natif 8.50 : aucun (ancien APK ou aperçu)',
   e.bandeReposeeAt ? 'Bande reposée (natif) : ' + new Date(e.bandeReposeeAt).toLocaleString('fr-FR')
    + (e.poseCount ? ' · ' + e.poseCount + ' pose(s)' : '') : 'Bande reposée (natif) : inconnue ici',
   'Service accessibilité : ' + (e.connu ? (e.serviceActive ? 'activé ✓' : 'PAS activé') : 'inconnu ici (aperçu)'),
   'Service connecté : ' + (e.serviceConnected ? 'oui ✓' : 'non'),
   'Bande au-dessus de la barre : ' + (e.overlay ? 'posée ✓ (' + (e.overlayHeight || 72) + ' px)' : 'pas posée')
     + (e.overlayError ? ' — erreur : ' + e.overlayError : ''),
   'Application devant : ' + (e.foregroundPackage || 'inconnue'),
   'policy_control : ' + (e.policy || '(vide)'),
   'Fenêtre Waze (bounds réels) : ' + fmtBounds(e.bounds) + ' · mode ' + (e.mode == null ? '?' : e.mode),
   'Cadre cible : ' + fmtBounds(r),
   'Écart Waze / cadre : ' + (e.bounds && r ? ecart(e.bounds, r) + ' px' : 'inconnu'),
   'Recadrage auto : ' + (autoOn() ? 'activé' : 'coupé'),
   dernier ? 'Dernier recadrage : ' + (dernier.ok ? 'OK ✓' : 'refusé')
     + ' (' + dernier.raison + ') avant ' + fmtBounds(dernier.avant)
     + ' après ' + fmtBounds(dernier.apres)
     + (dernier.erreur ? ' — ' + dernier.erreur : '') : 'Dernier recadrage : aucun cette session'
  ].join('\n');
 };

 const actions = (a) => {
  if (a === 'waze844:activer') {
   activerAuto();
   const e = etat();
   if (e.serviceActive) { dire('Service déjà activé ✓ : bande posée, Waze recadré à chaque ouverture.'); rafale('activation'); }
   else {
    const ok = safe(() => !!(natif() && natif().barre841OuvrirAccessibilite
     && natif().barre841OuvrirAccessibilite()), false);
    dire(ok
     ? 'Accessibilité ouverte : touche « Accueil 2008 GT — barre du haut », active-le, puis reviens ici. Ensuite tout est automatique, même après redémarrage.'
     : 'Ici en aperçu, les réglages Android ne s’ouvrent pas. Sur l’autoradio, ce bouton ouvre Accessibilité : active « Accueil 2008 GT — barre du haut » une seule fois.');
   }
   setTimeout(() => safe(() => render()), 600);
   return true;
  }
  if (a === 'waze844:recadrer') { forcer('bouton manuel', true); rafale('bouton manuel'); setTimeout(() => safe(() => render()), 900); return true; }
  if (a === 'waze844:premierplan') {
   const ok = safe(() => !!(natif() && natif().barre841PremierPlan && natif().barre841PremierPlan()), false);
   rafale('premier plan');
   dire(ok ? 'Accueil ramené au premier plan, plein écran ré-appliqué, Waze recadré.'
    : 'Ici en aperçu : sur l’autoradio, l’accueil repasse devant et Waze se recadre.');
   return true;
  }
  if (a === 'waze844:auto') {
   safe(() => store.set('waze844auto', !autoOn()));
   dire(autoOn() ? 'Recadrage automatique activé : Waze rentre dans le cadre à chaque ouverture et chaque retour.'
    : 'Recadrage automatique coupé (bouton manuel toujours là).');
   if (autoOn()) rafale('auto réactivé');
   safe(() => render());
   return true;
  }
  if (a === 'waze844:diag') { copier(diagnosticTexte(), 'Diagnostic copié : colle-le dans un message, on voit service, bounds réels et cadre.'); return true; }
  if (a === 'waze844:cmd:grant') { copier(CMD.grant, 'Commande copiée : après ce pm grant unique, l’application active elle-même le service et le plein écran, sans PC ensuite.'); return true; }
  if (a === 'waze844:cmd:accessibilite') { copier(CMD.accessibilite, 'Commande copiée : active le service barre du haut en gardant la lecture ordinateur de bord, guillemets compris.'); return true; }
  if (a === 'waze844:cmd:status') { copier(CMD.status, 'Commande copiée : barre du haut cachée seulement (immersive.status), Waze reste dans le cadre.'); return true; }
  if (a === 'waze844:cmd:off') { copier(CMD.off, 'Commande de retour copiée : policy_control remis à zéro.'); return true; }
  return false;
 };

 safe(() => {
  const act0 = window.act;
  if (typeof act0 === 'function' && !act0.__waze844) {
   const wrapped = function (a, long) {
    if (typeof a === 'string' && a.indexOf('waze844:') === 0) return actions(a);
    const r = act0.apply(this, arguments);
    if (a === 'tab:home' || a === 'nav730:home' || a === 'dock:gps'
        || a === 'nav830:grp:home') { poseBande('retour Accueil'); setTimeout(() => rafale('retour Accueil'), 60); }
    return r;
   };
   wrapped.__waze844 = true;
   window.act = wrapped;
  }
 });

 /* Ouverture du cadre : recadrage en rafale le temps que Waze prenne
    sa fenêtre (il s'ouvre d'abord en grand, puis rentre). */
 safe(() => {
  const launch0 = window.gbLaunch;
  if (typeof launch0 === 'function' && !launch0.__waze844) {
   const wrapped = function () {
    poseBande('ouverture Waze');
    const r = launch0.apply(this, arguments);
    setTimeout(() => rafale('ouverture Waze'), 120);
    return r;
   };
   wrapped.__waze844 = true;
   window.gbLaunch = wrapped;
  }
 });

 document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { poseBande('retour visible'); setTimeout(() => { activerAuto(); rafale('retour visible'); }, 60); }
 });
 window.addEventListener('focus', () => { poseBande('focus'); setTimeout(() => rafale('focus'), 60); });
 window.addEventListener('pageshow', () => { poseBande('pageshow'); setTimeout(() => rafale('pageshow'), 60); });
 window.addEventListener('resize', () => { if (cadreAccueil().oui) rafale('écran bougé, cadre Accueil'); });

 /* Surveillance 8.50, toutes les 500 ms : dès que Waze est dans le
    cadre Accueil (détection par le cadre, pas par « Waze devant »),
    bande absente = repose immédiate, Waze hors cadre = recadrage.
    Service pas activé : activation auto tentée (throttlée), sinon
    le diagnostic le dit — Android exige le toucher unique. */
 let derniereActivation = 0;
 setInterval(() => {
  if (!natif() || document.hidden || !autoOn()) return;
  const ca = cadreAccueil(false);
  if (!ca.oui) return;
  const e = etat();
  if (!e.serviceActive) {
   if (Date.now() - derniereActivation > 30000) {
    derniereActivation = Date.now();
    activerAuto();
   }
   return;
  }
  if (!e.overlay) poseBande('surveillance cadre Accueil : bande absente');
  if (e.bounds && ca.cadre && ecart(e.bounds, ca.cadre) > 16) {
   forcer('surveillance cadre Accueil : Waze hors cadre');
  }
 }, 500);

 /* Page évidente, EN PREMIER dans GPS et Waze. */
 const page844 = (p) => {
  const e = etat(), r = cible(), ca = cadreAccueil();
  const gros = (act, txt, fond) => '<button data-act="' + act + '" style="flex:1 1 230px;min-height:72px;border-radius:14px;background:' + fond + ';color:#fff;font-size:21px;font-weight:900;padding:12px">' + txt + '</button>';
  const etatLigne = !e.connu
   ? 'Ici en aperçu, l’état réel se vérifiera sur ton autoradio. Sur le poste, cette page dit tout, en gros.'
   : 'Service : ' + (e.serviceActive ? 'activé ✓' : 'PAS activé — touche le bouton rouge, une seule fois')
     + ' · Bande : ' + (e.overlay ? 'posée ✓ (' + (e.overlayHeight || 72) + ' px, barre couverte)' : 'pas posée')
     + (e.overlayError ? ' · Erreur bande : ' + e.overlayError : '')
     + '<br>Fenêtre Waze : ' + fmtBounds(e.bounds) + ' · mode ' + (e.mode == null ? '?' : e.mode)
     + '<br>Cadre cible : ' + fmtBounds(r)
     + (e.bounds && r ? ' · Écart : ' + ecart(e.bounds, r) + ' px' + (ecart(e.bounds, r) > 16 ? ' — Waze en grand, recadrage auto en cours' : ' — dans le cadre ✓') : '')
     + '<br>Application devant : ' + (e.foregroundPackage || 'inconnue')
     + ' · policy_control : ' + (e.policy || '(vide)')
     + '<br>Waze dans le cadre Accueil : ' + (ca.oui ? 'détecté ✓ (bande posée immédiatement, surveillance 500 ms)' : 'pas détecté ici — reviens sur l’Accueil avec le cadre Waze visible')
     + (e.dernierEvenement850 ? '<br>Dernier événement natif : ' + e.dernierEvenement850 : '');
  return '<div style="background:#7f1d1d;border:3px solid #f87171;border-radius:18px;padding:18px;margin:0 0 16px">'
   + '<div style="font-size:25px;font-weight:900;line-height:1.25">🧭 Barre du haut dès que Waze est sur l’Accueil — 8.50.</div>'
   + '<div style="font-size:16px;line-height:1.5;margin:8px 0 14px">' + etatLigne + '</div>'
   + '<div style="display:flex;gap:12px;flex-wrap:wrap">'
   + gros('waze844:activer', e.serviceActive ? '✓ Service activé' : '1 · Activer (une fois)', '#dc2626')
   + gros('waze844:recadrer', '2 · Recadrer Waze maintenant', '#1d4ed8')
   + gros('diag840:open', '🩺 Diagnostic photo', '#166534')
   + '</div></div>'
   + setRow(p, 'Recadrage automatique dans le cadre',
      'À chaque ouverture de Waze et à chaque retour sur l’Accueil, la fenêtre Waze est forcée dans le cadre (mode libre + redimensionnement natif, bounds relus pour vérifier), et la bande de 72 px reste au-dessus de la barre du poste. Cause du bug corrigée : avant, si le cadre n’avait pas changé, aucun redimensionnement n’était demandé et Waze restait en grand.',
      chipBtn(p, 'waze844:auto', autoOn() ? 'Activé ✓' : 'Coupé', autoOn()))
   + setRow(p, 'Forcer l’accueil au premier plan',
      'Ramène l’accueil devant, ré-applique le plein écran et recadre Waze dans la foulée.',
      chipBtn(p, 'waze844:premierplan', 'Premier plan + recadrage'))
   + setRow(p, 'Diagnostic état service / bounds',
      'Copie le diagnostic complet : service activé ou non, bande posée, bounds réels de Waze, cadre cible, écart, dernier recadrage et son erreur éventuelle. Photographie aussi cette page si ça coince.',
      chipBtn(p, 'waze844:diag', 'Copier le diagnostic'))
   + setRow(p, 'Activation automatique (une commande, une fois)',
      'Android interdit à une application de s’activer seule dans Accessibilité. Deux voies : le bouton rouge ci-dessus (un toucher, une fois), ou cette commande ADB unique qui accorde la permission — ensuite l’application active elle-même le service et le plein écran, même après redémarrage : ' + CMD.grant,
      chipBtn(p, 'waze844:cmd:grant', 'Copier le pm grant')
      + chipBtn(p, 'waze844:cmd:accessibilite', 'Copier l’activation ADB'))
   + setRow(p, 'Plein écran forcé policy_control',
      'En plus de la bande : le système force l’immersif haut + bas pour Waze dès qu’il s’ouvre. ' + CMD.full + ' · Retour normal : ' + CMD.off,
      chipBtn(p, 'waze844:cmd:status', 'Copier barre du haut')
      + chipBtn(p, 'waze844:cmd:off', 'Copier le retour'));
 };

 safe(() => {
  if (typeof SETCATS === 'undefined' || typeof setRow !== 'function') return;
  const NOM = '🧭 Waze plein cadre — barre cachée (8.50)';
  const c = SETCATS.find(x => x[0] === 'GPS et navigation');
  if (c && !c[1].some(su => su[0] === NOM)) c[1].unshift([NOM, page844]);
  if (window.Settings796 && Settings796.ORDER) {
   for (const groupe of Settings796.ORDER) for (const rub of groupe) {
    if (rub.label === 'GPS et Waze' && !rub.pages.some(x => x[1] === NOM))
     rub.pages.unshift(['GPS et navigation', NOM, 'Waze plein cadre — barre cachée']);
   }
  }
  if (window.Settings720) Settings720.index = null;
 });

 const bInfo = document.getElementById('infoWaze844Open') || document.getElementById('infoWaze850Open');
 if (bInfo) bInfo.addEventListener('click', () => {
  const info = document.getElementById('info830');
  if (info) info.classList.remove('on');
  safe(() => { tab = 'settings'; openSet('GPS et navigation', '🧭 Waze plein cadre — barre cachée (8.50)'); });
  safe(() => render());
 });
 setTimeout(() => { activerAuto(); rafale('démarrage'); }, 1500);
 window.Waze844 = { etat, cible, cadreAccueil, poseBande, forcer, rafale, activerAuto, diagnosticTexte, CMD,
  get dernier() { return dernier; } };
})();
