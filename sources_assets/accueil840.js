/* 8.40 : 1) Diagnostic barre Waze complet, facile en photo et à envoyer.
   Chemin exact : Paramètres › Apparence › Cadran Waze et barre du haut ›
   « Diagnostic barre Waze (photo / envoi) ». L'écran résumé est en très
   gros caractères, lisible sur une photo prise au téléphone : état
   policy_control relu sur le poste, dernière écriture réussie/refusée
   avec la raison, barre visible ou non + hauteur + insets, cadran
   ouvert ou non, versions application et poste, verdict = cause
   probable. Gros boutons : Envoyer sur GitHub, Envoyer par mail,
   Copier, Actualiser. Rien n'est envoyé tout seul, aucun mot de passe,
   aucune position. Honnête : l'efficacité de policy_control sur le
   firmware ROCO K706 n'est pas garantie avant ton test sur l'autoradio ;
   si le poste l'ignore, ce diagnostic le montre et la réserve de
   secours de 72 px garde l'écran entier.
   2) Lancement rapide sans bug : ce module ne fait rien de lourd au
   démarrage (le diagnostic ne se collecte qu'à l'ouverture), il mesure
   le temps jusqu'à l'Accueil visible et l'état des modules différés
   (perf837), et les modules non essentiels de l'Accueil (démo dashcam,
   propositions Route, TV de test, PiP) sont différés après le premier
   affichage dans index.html. Aucune fonction retirée : toucher une de
   ces pages charge le module en priorité (perf837). */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

 /* ---------- Mesure du démarrage (légère, aucun blocage) ---------- */
 const boot = { t0: safe(() => performance.now(), Date.now()), accueilMs: null, chargeMs: null };
 safe(() => {
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav) boot.chargeMs = Math.round(nav.domContentLoadedEventEnd || nav.responseEnd || 0) || null;
 });
 const guetterAccueil = () => {
  const s = document.getElementById('screen');
  if (s && s.innerHTML.trim().length > 200) {
   boot.accueilMs = Math.round(safe(() => performance.now(), Date.now()));
   return;
  }
  if (safe(() => performance.now(), Date.now()) < 30000) setTimeout(guetterAccueil, 120);
 };
 setTimeout(guetterAccueil, 0);
 const demarrage = () => {
  const perf = safe(() => window.Perf837 && Perf837.info(), null);
  return {
   accueilMs: boot.accueilMs,
   modulesDifferes: perf ? (perf.loaded + '/' + perf.total + (perf.doneAt ? ' chargés en arrière-plan' : ' en cours en arrière-plan')) : 'non mesuré ici',
   premierAffichageMs: perf && perf.firstPaintAt ? Math.round(perf.firstPaintAt) : null
  };
 };

 /* ---------- Dernière écriture policy_control : réussie/refusée + raison ----------
    On enveloppe le pont natif pour garder le résultat exact de la
    dernière tentative (avant/après/erreur), sans changer son comportement. */
 const derniereEcriture = () => safe(() => typeof store !== 'undefined' ? store.get('diag840Ecriture', null) : null, null);
 const noterEcriture = (activer, res) => safe(() => {
  const note = {
   at: Date.now(), activer: !!activer,
   ok: !!(res && res.ok),
   avant: res && typeof res.avant === 'string' ? res.avant : (res && typeof res.before === 'string' ? res.before : ''),
   apres: res && typeof res.apres === 'string' ? res.apres : (res && typeof res.after === 'string' ? res.after : ''),
   erreur: res && (res.erreur || res.error) ? String(res.erreur || res.error) : (res ? '' : 'pont natif absent ici (navigateur) : écriture impossible à tester ici')
  };
  if (typeof store !== 'undefined') store.set('diag840Ecriture', note);
  return note;
 });
 safe(() => {
  if (window.GpsDock && GpsDock.policyWaze839 && !GpsDock.policyWaze839.__840) {
   const orig = GpsDock.policyWaze839;
   const wrapped = function (activer) {
    const brut = orig.apply(this, arguments);
    const res = safe(() => brut ? (typeof brut === 'object' ? brut : JSON.parse(brut)) : null, null);
    noterEcriture(activer, res);
    return brut;
   };
   wrapped.__840 = true;
   GpsDock.policyWaze839 = wrapped;
  }
 });

 /* ---------- Collecte (seulement à l'ouverture du diagnostic) ---------- */
 const natifDiag = () => safe(() => window.Ecran837 && Ecran837.diag(), null)
  || safe(() => {
   const brut = safe(() => window.GpsDock && GpsDock.diagnostic835 ? GpsDock.diagnostic835() : null, null)
    ?? safe(() => window.Android && Android.diagnostic835 ? Android.diagnostic835() : null, null);
   if (!brut) return null;
   return typeof brut === 'object' ? brut : safe(() => JSON.parse(brut), null);
  }, null);
 const ouiNon = (v) => v === true ? 'OUI' : v === false ? 'NON' : 'non détectable ici';
 const val = (v, def) => (v === undefined || v === null || v === '') ? (def || 'non détectable ici') : String(v);

 function collecter() {
  const d = natifDiag() || {};
  const etat = safe(() => window.Ecran837 && Ecran837.etatPolicy839(), null)
   || { connu: false, actif: false, valeur: '' };
  const ecran = safe(() => window.__ecran837, null) || {};
  const cadran = safe(() => window.Ecran837 && Ecran837.cadranOuvert(), null);
  const ecriture = derniereEcriture();
  const dem = demarrage();
  const barreVisible = d.statusBarVisible ?? d.systemBarsVisible ?? null;
  const ins = d.insets && typeof d.insets === 'object' ? d.insets : {};
  const inset = (flat, nested) => {
   const v = d[flat] ?? ins[nested];
   return (v === undefined || v === null || v === '') ? '?' : v + ' px';
  };
  /* Verdict : cause probable, déduite des faits relus, jamais supposée. */
  let verdict, niveau;
  if (!etat.connu && !Object.keys(d).length) {
   verdict = 'Ici en aperçu, le poste ne peut pas répondre : ouvre ce même écran sur l’autoradio après avoir ouvert Waze dans le cadran, puis photographie-le ou envoie-le.';
   niveau = 'info';
  } else if (d.barre841Overlay === true) {
   verdict = 'Cache forcé 8.41 posé : la bande d’accessibilité couvre la barre du poste avec l’en-tête de l’application, plein écran entier même si policy_control est ignoré. Rien à faire.';
   niveau = 'ok';
  } else if (etat.actif && barreVisible === true && d.barre841ServiceActive !== true) {
   verdict = 'policy_control est actif mais la barre reste visible (firmware K706 qui l’ignore, photo 8.40) : active le cache forcé 8.41 dans Paramètres › GPS et Waze (ou Apparence) › 🧱 Barre du haut forcée (première page) › gros bouton rouge « Activer barre », une seule fois, la bande couvrira la barre.';
   niveau = 'todo';
  } else if (etat.actif && barreVisible === false) {
   verdict = 'Ça marche : policy_control est actif et la barre du haut est cachée. Rien à faire.';
   niveau = 'ok';
  } else if (etat.actif && barreVisible === true) {
   verdict = 'policy_control est bien écrit et relu actif, mais la barre reste visible : le firmware du poste (K706) ignore probablement policy_control pour la fenêtre Waze intégrée. La réserve de secours garde l’écran entier ; envoie ce diagnostic, on cherchera une autre voie.';
   niveau = 'bad';
  } else if (!etat.actif && ecriture && !ecriture.ok) {
   verdict = 'L’écriture directe a été refusée par le poste' + (ecriture.erreur ? ' (' + ecriture.erreur + ')' : '') + ' : il faut l’activation unique par ADB (commande copiée par le bouton Activer, PC branché, débogage activé, à l’arrêt), ou le poste bloque ce réglage.';
   niveau = 'todo';
  } else if (!etat.actif) {
   verdict = 'policy_control n’est pas encore actif sur ce poste : touche « Activer » dans Paramètres › Apparence › Cadran Waze et barre du haut, puis rouvre Waze et reviens ici.';
   niveau = 'todo';
  } else {
   verdict = 'policy_control actif, visibilité de la barre non détectable à cet instant : ouvre Waze dans le cadran, puis touche Actualiser ici.';
   niveau = 'info';
  }
  const lignes = [
   ['Version application', val(safe(() => typeof APP_VERSION !== 'undefined' ? APP_VERSION : null, null), '8.40 (aperçu)')],
   ['Poste', val([d.brand, d.model].filter(Boolean).join(' ') || null)],
   ['Android / ROM', val([d.androidVersion ? 'Android ' + d.androidVersion : null, d.sdkInt ? 'API ' + d.sdkInt : null, d.rom || d.buildDisplay].filter(Boolean).join(' · ') || null)],
   ['policy_control relu', etat.connu ? (etat.actif ? 'ACTIF ✓' : 'pas actif') + (etat.valeur ? ' — ' + etat.valeur : ' — (vide)') : 'non détectable ici'],
   ['Dernière écriture', ecriture
     ? (ecriture.ok ? 'RÉUSSIE ✓' : 'REFUSÉE ✗') + ' (' + (ecriture.activer ? 'activation' : 'retrait') + ', ' + new Date(ecriture.at).toLocaleString('fr-FR') + ')'
       + (ecriture.erreur ? ' — raison : ' + ecriture.erreur : '')
       + (ecriture.apres ? ' — après : ' + ecriture.apres : '')
     : 'aucune tentative enregistrée (touche Activer, puis reviens ici)'],
   ['Barre du haut visible', ouiNon(barreVisible) + (d.statusBarHeightPx ? ' — hauteur ' + d.statusBarHeightPx + ' px' : '')],
   ['Insets (marges système)', 'haut ' + inset('insetTopPx', 'top') + ' · bas ' + inset('insetBottomPx', 'bottom') + ' · gauche ' + inset('insetLeftPx', 'left') + ' · droite ' + inset('insetRightPx', 'right')],
   ['Cadran Waze ouvert', ouiNon(cadran === null ? ecran.cadran : cadran)],
   ['Cache forcé 8.41 (accessibilité)', typeof d.barre841Overlay === 'undefined'
     ? 'non détectable ici (8.41 pas encore sur ce poste)'
     : 'service activé ' + ouiNon(d.barre841ServiceActive === true)
       + ' · connecté ' + ouiNon(d.barre841ServiceConnected === true)
       + ' · bande posée ' + ouiNon(d.barre841Overlay === true)
       + (d.barre841OverlayHeight ? ' (' + d.barre841OverlayHeight + ' px)' : '')
       + (d.barre841OverlayError ? ' · erreur : ' + d.barre841OverlayError : '')
       + (d.barre841ForegroundPackage ? ' · application devant : ' + d.barre841ForegroundPackage : '')],
   ['Appli compagnon Masque', (() => { const n = safe(() => window.Display743Native, null);
     return (!n || typeof n.hasCompanion !== 'function') ? 'non détectable ici'
       : safe(() => !!n.hasCompanion(), false) ? 'INSTALLÉE ✓ (cycle premier plan possible)'
       : 'PAS INSTALLÉE — GPS et Waze › Cacher Waze hors de l’accueil › Télécharger et installer'; })()],
   ['Écran / fenêtre', val((d.windowWidthPx && d.windowHeightPx) ? d.windowWidthPx + ' × ' + d.windowHeightPx + ' px' : safe(() => innerWidth + ' × ' + innerHeight + ' px', null))],
   ['Démarrage mesuré', (dem.accueilMs != null ? 'Accueil visible en ' + dem.accueilMs + ' ms' : 'Accueil : mesure en cours')
     + ' · modules non essentiels différés : ' + dem.modulesDifferes]
  ];
  const texte = [
   'DIAGNOSTIC BARRE WAZE 8.40 — Accueil 2008 GT',
   'Chemin : Paramètres › GPS et Waze (ou Apparence) › 🧱 Barre du haut forcée › gros bouton vert Diagnostic barre Waze',
   'Aucune donnée personnelle : pas de mot de passe, pas de position.',
   '',
   'VERDICT (cause probable) : ' + verdict,
   '',
   ...lignes.map(([k, v]) => k + ' : ' + v),
   '',
   'Honnête : l’efficacité de policy_control sur le firmware ROCO K706 n’est pas garantie avant le test sur l’autoradio.'
  ].join('\n');
  return { verdict, niveau, lignes, texte };
 }

 /* ---------- Écran résumé lisible en photo ---------- */
 let ov = null, rapport = '';
 const COULEURS = { ok: '#166534', todo: '#b45309', bad: '#b91c1c', info: '#1f6fd1' };
 function dessiner() {
  const r = collecter();
  rapport = r.texte;
  if (!ov) return;
  const corps = ov.querySelector('[data-diag840-corps]');
  corps.innerHTML =
   '<div style="background:' + COULEURS[r.niveau] + ';border-radius:16px;padding:18px 20px;font-size:23px;font-weight:800;line-height:1.4">'
   + '🩺 ' + esc(r.verdict) + '</div>'
   + '<div style="margin-top:14px;display:flex;flex-direction:column;gap:0">'
   + r.lignes.map(([k, v]) =>
      '<div style="display:flex;gap:14px;align-items:baseline;padding:11px 4px;border-bottom:1px solid rgba(255,255,255,.14)">'
      + '<div style="flex:0 0 34%;font-size:17px;color:#9a9ba3;font-weight:700">' + esc(k) + '</div>'
      + '<div style="flex:1;min-width:0;font-size:21px;font-weight:700;line-height:1.35;word-break:break-word">' + esc(v) + '</div></div>').join('')
   + '</div>'
   + '<p style="font-size:16px;line-height:1.5;color:#d7d7de;margin:14px 0 0">📸 <b>Photo :</b> photographie tout cet écran, le verdict et les lignes suffisent. '
   + 'Ou envoie-le avec les gros boutons ci-dessous. Rien n’est envoyé tout seul.</p>';
 }
 function ouvrir() {
  if (!ov) {
   ov = document.createElement('div');
   ov.id = 'diag840';
   ov.setAttribute('role', 'dialog');
   ov.setAttribute('aria-label', 'Diagnostic barre Waze');
   ov.style.cssText = 'position:fixed;inset:0;z-index:100004;display:none;background:rgba(0,0,0,.85);font-family:Inter,system-ui,sans-serif;color:#f2f2f4';
   ov.innerHTML =
    '<div style="position:absolute;inset:max(10px,env(safe-area-inset-top)) 10px calc(10px + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px))) 10px;max-width:900px;margin:0 auto;background:#101116;border:2px solid rgba(255,255,255,.25);border-radius:20px;padding:20px;overflow-y:auto;-webkit-overflow-scrolling:touch">'
    + '<button type="button" data-diag840="fermer" aria-label="Fermer" style="position:absolute;top:12px;right:12px;width:56px;height:56px;border-radius:14px;background:#1e2027;color:#fff;font-size:26px;font-weight:800">✕</button>'
    + '<h1 style="font-size:29px;margin:0 66px 4px 0;line-height:1.2">🩺 Diagnostic barre Waze</h1>'
    + '<p style="font-size:16.5px;color:#9a9ba3;margin:0 0 14px">Paramètres › GPS et Waze (ou Apparence) › 🧱 Barre du haut forcée › Diagnostic barre Waze</p>'
    + '<div data-diag840-corps></div>'
    + '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px">'
    + '<button type="button" data-diag840="github" style="flex:1 1 220px;min-height:68px;border-radius:14px;background:#166534;color:#fff;font-size:20px;font-weight:800;padding:12px">🐙 Envoyer sur GitHub</button>'
    + '<button type="button" data-diag840="mail" style="flex:1 1 220px;min-height:68px;border-radius:14px;background:#b45309;color:#fff;font-size:20px;font-weight:800;padding:12px">✉️ Envoyer par mail</button>'
    + '<button type="button" data-diag840="copier" style="flex:1 1 220px;min-height:68px;border-radius:14px;background:#1f6fd1;color:#fff;font-size:20px;font-weight:800;padding:12px">📋 Copier</button>'
    + '<button type="button" data-diag840="actualiser" style="flex:1 1 220px;min-height:68px;border-radius:14px;background:#334155;color:#fff;font-size:20px;font-weight:800;padding:12px">🔄 Actualiser</button>'
    + '</div>'
    + '<p data-diag840-msg style="font-size:16.5px;line-height:1.5;color:#fbbf24;min-height:26px;margin:12px 0 0"></p>'
    + '</div>';
   document.body.appendChild(ov);
   const msg = (t) => { const e = ov.querySelector('[data-diag840-msg]'); if (e) e.textContent = t; };
   ov.addEventListener('click', async (ev) => {
    const b = ev.target.closest && ev.target.closest('[data-diag840]');
    if (!b) return;
    const a = b.getAttribute('data-diag840');
    if (a === 'fermer') { ov.style.display = 'none'; return; }
    if (a === 'actualiser') { dessiner(); msg('Mesures relues sur le poste à l’instant.'); return; }
    if (a === 'copier') {
     const ok = await safe(async () => { await navigator.clipboard.writeText(rapport); return true; }, false);
     msg(ok ? '✅ Diagnostic copié : colle-le dans ton message.' : 'Copie impossible ici : photographie cet écran, tout y est.');
     return;
    }
    if (a === 'github') {
     let corps = rapport;
     const base = 'https://github.com/Roudousa-67/accueil2008/issues/new?title='
       + encodeURIComponent('Diagnostic barre Waze 8.40 — policy_control') + '&body=';
     while (base.length + encodeURIComponent(corps).length > 7000 && corps.length > 500) corps = corps.slice(0, Math.floor(corps.length * 0.85));
     const w = safe(() => window.open(base + encodeURIComponent(corps), '_blank'), null);
     msg(w ? 'GitHub s’ouvre avec le diagnostic rempli : touche le bouton vert pour valider.' : 'GitHub n’a pas pu s’ouvrir ici : utilise Copier ou la photo.');
     return;
    }
    if (a === 'mail') {
     let corps = rapport;
     const sujet = encodeURIComponent('Diagnostic barre Waze 8.40 — Accueil 2008 GT');
     while (encodeURIComponent(corps).length > 6000 && corps.length > 500) corps = corps.slice(0, Math.floor(corps.length * 0.85));
     const ok = safe(() => { location.href = 'mailto:?subject=' + sujet + '&body=' + encodeURIComponent(corps); return true; }, false);
     msg(ok ? 'Ton mail s’ouvre avec le diagnostic rempli : envoie-le-toi, puis transfère-le-moi.' : 'Mail impossible ici : utilise Copier ou la photo.');
    }
   });
  }
  ov.style.display = 'block';
  dessiner();
 }

 /* ---------- Entrée dans les Paramètres + action ---------- */
 safe(() => {
  const act0 = window.act;
  if (typeof act0 === 'function' && !act0.__840) {
   const wrapped = function (a, long) {
    if (a === 'diag840:open') { ouvrir(); return true; }
    return act0.apply(this, arguments);
   };
   wrapped.__840 = true;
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
   + setRow(p, 'Diagnostic barre Waze (photo / envoi)',
      'Si la barre du haut reste avec Waze : cet écran en très gros caractères dit tout — policy_control relu, dernière écriture réussie ou refusée avec la raison, barre visible et sa hauteur, insets, cadran ouvert, versions, et le verdict (cause probable). Photographie-le, ou envoie-le en un toucher sur GitHub ou par mail. Chemin : Paramètres › GPS et Waze (ou Apparence) › 🧱 Barre du haut forcée › Diagnostic barre Waze.',
      chipBtn(p, 'diag840:open', '🩺 Diagnostic barre Waze', true))
   + setRow(p, 'Lancement rapide (mesuré)',
      'L’Accueil s’affiche d’abord ; les modules non essentiels (Télé, Jeux, Stations, démo dashcam, propositions Route…) se chargent ensuite en arrière-plan, et toucher une de ces pages les charge en priorité. Mesure de ce démarrage : '
      + (() => { const d = demarrage(); return (d.accueilMs != null ? 'Accueil visible en ' + d.accueilMs + ' ms' : 'mesure en cours') + ' · modules différés ' + d.modulesDifferes + '.'; })(),
      chipBtn(p, 'diag840:open', 'Voir la mesure'))];
 });

 window.Diag840 = { ouvrir, collecter, demarrage, noterEcriture };
 if (safe(() => location.hash.indexOf('diagnostic-waze') >= 0, false)) setTimeout(ouvrir, 600);
})();
