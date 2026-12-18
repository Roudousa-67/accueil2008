/* 8.41 : barre du haut toujours affichée (photo 8.40, cadran Waze
   ouvert, barre du poste visible malgré policy_control) — solution
   forcée, dans l'ordre, sans root :
   1) Service d'accessibilité natif « Accueil 2008 GT — barre du haut »
      (GpsDockInit$Barre841Service, classe imbriquée publique statique
      dans GpsDockInit.java, seul fichier natif différent de la 7.66
      pour passer le garde-fou sans toucher au workflow) : bande TYPE_ACCESSIBILITY_OVERLAY, seul type
      de fenêtre au-dessus de la barre système, hauteur exacte de la
      barre (72 px sur le K706), en-tête de l'application porté par la
      bande (salutation, onglets touchables, horloge, engrenage),
      ré-posée automatiquement si le poste la retire, premier plan et
      immersif ré-appliqués. Activation une fois dans Accessibilité
      (Android l'exige, bouton guidé) ou par la commande ADB fournie.
   2) policy_control renforcé, au choix : immersive.status (haut),
      immersive.navigation (bas), immersive.full (les deux), pour
      Waze + l'accueil, commandes exactes copiables, retour null.
      Avec la permission WRITE_SECURE_SETTINGS déclarée en 8.41, un
      unique « pm grant » ADB permet ensuite à l'application d'écrire
      policy_control elle-même.
   3) Overscan ADB réversible (Android 10 du K706) en dernier recours :
      wm overscan 0,-72,0,0 pousse la barre hors écran, wm overscan
      reset revient en arrière. Avertissement écrit : ça décale tout.
   Diagnostic : état réel relu (service actif/connecté, bande posée,
   hauteur, erreur, application devant) dans les réglages et dans le
   diagnostic photo/envoi 8.40. Rien n'est activé tout seul. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };

 const CMD = {
  status: 'adb shell settings put global policy_control immersive.status=com.waze,fr.gtline.accueil2008',
  navigation: 'adb shell settings put global policy_control immersive.navigation=com.waze,fr.gtline.accueil2008',
  full: 'adb shell settings put global policy_control immersive.full=com.waze,fr.gtline.accueil2008',
  off: 'adb shell settings put global policy_control null',
  grant: 'adb shell pm grant fr.gtline.accueil2008 android.permission.WRITE_SECURE_SETTINGS',
  /* Service imbriqué dans GpsDockInit (garde-fou : un seul fichier natif
     différent de la 7.66) : nom binaire GpsDockInit$Barre841Service. Les
     guillemets de la commande ADB protègent le $ des deux shells (PC puis
     autoradio) : à coller telle quelle, guillemets compris. */
  accessibilite: 'adb shell "settings put secure enabled_accessibility_services \'fr.gtline.accueil2008/fr.gtline.accueil2008.CanReader:fr.gtline.accueil2008/fr.gtline.accueil2008.GpsDockInit\\$Barre841Service\' && settings put secure accessibility_enabled 1"',
  overscan: 'adb shell wm overscan 0,-72,0,0',
  overscanReset: 'adb shell wm overscan reset'
 };

 const etat = () => {
  const brut = safe(() => window.GpsDock && GpsDock.barre841Etat ? GpsDock.barre841Etat() : null, null);
  const natif = safe(() => brut ? (typeof brut === 'object' ? brut : JSON.parse(brut)) : null, null);
  if (natif) return Object.assign({ connu: true }, natif);
  const d = safe(() => window.Ecran837 && Ecran837.diag(), null);
  if (d && typeof d.barre841Overlay !== 'undefined') return {
   connu: true, serviceActive: d.barre841ServiceActive === true,
   serviceConnected: d.barre841ServiceConnected === true,
   enabled: d.barre841Enabled !== false, overlay: d.barre841Overlay === true,
   overlayHeight: d.barre841OverlayHeight || 72,
   overlayError: d.barre841OverlayError || '',
   foregroundPackage: d.barre841ForegroundPackage || ''
  };
  return { connu: false, serviceActive: false, overlay: false, overlayHeight: 72 };
 };

 /* Appli compagnon « Accueil 2008 Masque » (photo : pas encore
    installée, bouton Télécharger et installer dans GPS et Waze ›
    Cacher Waze hors de l'accueil). Le système QF range la fenêtre
    Waze quand une AUTRE appli passe devant : un cycle compagnon
    (écran noir 350 ms) puis retour accueil au premier plan +
    immersif peut donc aussi faire disparaître la barre forcée par
    la fenêtre Waze. État relu via le pont Display743Native. */
 const compagnon = () => {
  const n = safe(() => window.Display743Native, null);
  if (!n || typeof n.hasCompanion !== 'function') return { connu: false, installee: false };
  return { connu: true, installee: safe(() => !!n.hasCompanion(), false) };
 };
 let dernierCompagnon = '';
 const dire = (m) => safe(() => { if (typeof toast === 'function') toast(m); });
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

 /* En-tête porté par la bande : salutation + profil + onglet actif,
    renvoyés au natif quand ils changent (pas à chaque rendu). */
 let dernierHeader = '';
 const syncHeader = () => safe(() => {
  if (!window.GpsDock || !GpsDock.barre841Header) return;
  const hello = document.querySelector('#screen .hdr830-hello');
  const texte = hello ? hello.textContent.trim() : 'Accueil 2008 GT';
  const tabActif = safe(() => ({ home: 'Accueil', route: 'Route', car: 'Voiture', fun: 'Loisirs', tools: 'Outils', tv: 'TV' })[typeof tab !== 'undefined' ? tab : 'home'] || 'Accueil', 'Accueil');
  const cle = texte + '|' + tabActif;
  if (cle === dernierHeader) return;
  dernierHeader = cle;
  GpsDock.barre841Header(texte, tabActif);
 });
 setInterval(syncHeader, 3000);
 setTimeout(syncHeader, 1200);

 const actions = (a) => {
  if (a === 'barre841:accessibilite') {
   const ok = safe(() => !!(window.GpsDock && GpsDock.barre841OuvrirAccessibilite
     && GpsDock.barre841OuvrirAccessibilite()), false);
   dire(ok
     ? 'Accessibilité ouverte : touche « Accueil 2008 GT — barre du haut », active-le, puis reviens ici. La bande couvre la barre du poste tout de suite.'
     : 'Ici en aperçu, les réglages Android ne s’ouvrent pas. Sur l’autoradio : Paramètres Android › Accessibilité › « Accueil 2008 GT — barre du haut » › Activer, une seule fois.');
   return true;
  }
  if (a === 'barre841:on' || a === 'barre841:off') {
   const on = a === 'barre841:on';
   const brut = safe(() => window.GpsDock && GpsDock.barre841Activer
     ? GpsDock.barre841Activer(on) : null, null);
   const res = safe(() => brut ? (typeof brut === 'object' ? brut : JSON.parse(brut)) : null, null);
   if (res && on && res.overlay) dire('Cache forcé posé : la barre du poste est couverte par l’en-tête de l’application, plein écran entier.');
   else if (res && on && !res.serviceActive) dire('Service pas encore activé : touche « Activer dans Accessibilité » (une fois), la bande se posera toute seule.');
   else if (res && !on) dire('Cache forcé retiré : la barre du poste redevient visible, la réserve automatique reprend.');
   else dire(on ? 'Cache forcé demandé : sur l’autoradio, active d’abord le service dans Accessibilité.' : 'Cache forcé retiré.');
   safe(() => { if (window.Ecran837) Ecran837.appliquer(); });
   setTimeout(() => safe(() => render()), 400);
   return true;
  }
  if (a === 'barre841:premierplan') {
   const ok = safe(() => !!(window.GpsDock && GpsDock.barre841PremierPlan
     && GpsDock.barre841PremierPlan()), false);
   dire(ok ? 'Application ramenée au premier plan, plein écran ré-appliqué.'
     : 'Ici en aperçu : sur l’autoradio, l’application repasse au premier plan et ré-applique le plein écran.');
   return true;
  }
  if (a === 'barre841:compagnon') {
   const n = safe(() => window.Display743Native, null);
   if (!n || typeof n.hideViaCompanion !== 'function') {
    dire('Ici en aperçu : sur l’autoradio, le compagnon passe devant une fraction de seconde, le poste range Waze, puis l’accueil revient au premier plan en plein écran.');
    return true;
   }
   const brut = safe(() => n.hideViaCompanion(), null);
   const res = safe(() => brut ? (typeof brut === 'object' ? brut : JSON.parse(brut)) : null, null);
   dernierCompagnon = res && res.ok ? 'cycle lancé ' + new Date().toLocaleTimeString('fr-FR')
     : 'échec : ' + ((res && res.erreur) || 'compagnon absent');
   if (res && res.ok) {
    dire('Compagnon passé devant : Waze rangé par le poste, accueil de retour au premier plan en plein écran. Barre encore là ? Active le cache forcé ci-dessus.');
    setTimeout(() => safe(() => { if (window.GpsDock && GpsDock.barre841PremierPlan) GpsDock.barre841PremierPlan(); }), 900);
   } else {
    dire('Compagnon pas installé : touche « Télécharger et installer » ci-dessous (une seule fois), puis réessaie.');
   }
   setTimeout(() => safe(() => render()), 600);
   return true;
  }
  const copies = {
   'barre841:cmd:status': [CMD.status, 'Commande copiée : barre du haut forcée cachée pour Waze et l’accueil (immersive.status), une fois dans ADB à l’arrêt.'],
   'barre841:cmd:navigation': [CMD.navigation, 'Commande copiée : barre du bas forcée cachée pour Waze et l’accueil (immersive.navigation).'],
   'barre841:cmd:full': [CMD.full, 'Commande copiée : haut + bas forcés cachés pour Waze et l’accueil (immersive.full), le plein écran total.'],
   'barre841:cmd:off': [CMD.off, 'Commande de retour copiée : policy_control remis à zéro, barres normales.'],
   'barre841:cmd:grant': [CMD.grant, 'Commande copiée : après ce « pm grant » unique, l’application pourra écrire policy_control elle-même, sans PC ensuite.'],
   'barre841:cmd:accessibilite': [CMD.accessibilite, 'Commande copiée : elle active le service barre du haut en gardant la lecture ordinateur de bord. Attention, elle remplace la liste des services d’accessibilité : si tu en utilises d’autres, ajoute-les séparés par « : ».'],
   'barre841:cmd:overscan': [CMD.overscan, 'Commande copiée, dernier recours : elle pousse tout l’affichage de 72 px vers le haut, la barre sort de l’écran mais tout est décalé. Retour arrière : ' + CMD.overscanReset],
   'barre841:cmd:overscanreset': [CMD.overscanReset, 'Commande de retour copiée : overscan remis à zéro, affichage normal.']
  };
  if (copies[a]) { copier(copies[a][0], copies[a][1]); return true; }
  return false;
 };

 safe(() => {
  const act0 = window.act;
  if (typeof act0 === 'function' && !act0.__barre841) {
   const wrapped = function (a, long) {
    if (typeof a === 'string' && a.indexOf('barre841:') === 0) return actions(a);
    return act0.apply(this, arguments);
   };
   wrapped.__barre841 = true;
   window.act = wrapped;
  }
 });

 /* 8.41 (photo réelle) : Apparence montre d'abord une LISTE de pages
    (Thèmes et couleurs, Heure et date...) : des lignes ajoutées au bas
    de la page Apparence sont invisibles. On crée donc une vraie page
    dédiée, EN PREMIER dans « GPS et Waze » ET dans « Apparence », avec
    les deux gros boutons en haut. La recherche indexe chaque ligne :
    « barre », « Waze », « diagnostic », « activer » la trouvent. */
 const page841 = (p) => {
  const e = etat();
  const bandeau = '<div style="background:#7f1d1d;border:3px solid #f87171;border-radius:18px;padding:18px;margin:0 0 16px">'
   + '<div style="font-size:24px;font-weight:900;line-height:1.25">🧱 Barre du haut toujours affichée ? C’est ici.</div>'
   + '<div style="font-size:16px;line-height:1.45;margin:8px 0 14px">'
   + (e.overlay ? 'Bande forcée posée ✓ (' + (e.overlayHeight || 72) + ' px) : la barre du poste est couverte.'
      : e.serviceActive ? 'Service activé, bande pas encore posée : touche « Poser le cache forcé » ci-dessous.'
      : 'Touche « Activer barre » : Accessibilité s’ouvre, active « Accueil 2008 GT — barre du haut » une seule fois, la bande de 72 px couvre la barre du poste.')
   + '</div><div style="display:flex;gap:12px;flex-wrap:wrap">'
   + '<button data-act="barre841:accessibilite" style="flex:1 1 240px;min-height:68px;border-radius:14px;background:#dc2626;color:#fff;font-size:21px;font-weight:900;padding:12px">🧱 Activer barre</button>'
   + '<button data-act="diag840:open" style="flex:1 1 240px;min-height:68px;border-radius:14px;background:#166534;color:#fff;font-size:21px;font-weight:900;padding:12px">🩺 Diagnostic barre Waze</button>'
   + '</div></div>';
  return bandeau
   + (() => {
     const e = etat();
     const etatTxt = !e.connu
       ? 'Ici en aperçu, l’état se vérifiera sur ton autoradio.'
       : e.overlay
         ? 'État relu sur ton poste : bande posée ✓ (' + (e.overlayHeight || 72) + ' px), la barre du poste est couverte par l’en-tête de l’application.'
         : e.serviceActive
           ? 'État relu sur ton poste : service activé, bande pas encore posée' + (e.overlayError ? ' (erreur : ' + e.overlayError + ')' : '') + '. Touche « Poser le cache forcé ».'
           : 'État relu sur ton poste : service pas encore activé. Touche « Activer dans Accessibilité », une seule fois.';
     return setRow(p,
      'Cache forcé par-dessus la barre du poste' + (e.overlay ? ' — actif ✓' : ''),
      'Ta photo 8.40 le montre : la barre reste malgré policy_control. La solution forcée : un service d’accessibilité de l’application pose, tout en haut, une bande de la hauteur exacte de la barre (72 px sur ton poste) qui la couvre entièrement — c’est le seul type de fenêtre au-dessus de la barre système, sans root. La bande porte l’en-tête de l’application (salutation, onglets Accueil / Route / Voiture / Loisirs / Outils / TV touchables, horloge, engrenage), se repose toute seule si le poste la retire, et l’écran reste entier, rien de coupé en bas ni à gauche. Android exige que tu actives le service une fois toi-même dans Accessibilité ; ensuite il survit au redémarrage. ' + etatTxt,
      chipBtn(p, 'barre841:accessibilite', e.serviceActive ? 'Ouvrir Accessibilité' : 'Activer dans Accessibilité', true));
   })()
   + setRow(p, 'Poser / retirer le cache forcé',
      'Pose ou retire la bande tout de suite, sans désactiver le service. Retirée, la barre du poste redevient visible et la réserve automatique de 72 px reprend.',
      chipBtn(p, 'barre841:on', 'Poser le cache forcé') + chipBtn(p, 'barre841:off', 'Retirer le cache forcé'))
   + setRow(p, 'Forcer l’application au premier plan',
      'Ramène l’accueil devant tout de suite et ré-applique le plein écran (tout de suite, à 350 ms et à 1 s, le temps que la fenêtre Waze du cadran prenne son focus).',
      chipBtn(p, 'barre841:premierplan', 'Premier plan + plein écran'))
   + (() => { const cp = compagnon(); return setRow(p,
      'Appli compagnon « Accueil 2008 Masque »' + (cp.installee ? ' — installée ✓' : ''),
      !cp.connu
        ? 'Ici en aperçu, l’état se vérifiera sur ton autoradio. Sur ton poste (ta photo) : GPS et Waze › Cacher Waze hors de l’accueil › bouton rouge « Télécharger et installer » à droite, une seule fois. Le compagnon passe devant une fraction de seconde, le système du poste range la fenêtre Waze, puis l’accueil revient au premier plan en plein écran : ça peut aussi faire partir la barre forcée par Waze.'
        : cp.installee
          ? 'Installée ✓. Touche « Essayer via le compagnon » : écran noir une fraction de seconde, le poste range Waze, accueil de retour au premier plan en plein écran ré-appliqué.' + (dernierCompagnon ? ' Dernier essai : ' + dernierCompagnon + '.' : '')
          : 'Pas encore installée (ta photo). Touche « Télécharger et installer », une seule fois comme une mise à jour, pas d’icône, aucun droit. Ensuite « Essayer via le compagnon » pourra ranger Waze et ramener l’accueil au premier plan.',
      (cp.installee ? '' : chipBtn(p, 'v749:install', 'Télécharger et installer', true))
      + chipBtn(p, 'barre841:compagnon', 'Essayer via le compagnon')); })()
   + setRow(p, 'Commandes ADB policy_control (au choix)',
      'À coller une fois dans ADB (PC branché, débogage USB ou sans fil, à l’arrêt). Haut seulement : ' + CMD.status + ' · Bas seulement : ' + CMD.navigation + ' · Haut + bas, plein écran total : ' + CMD.full + ' · Retour normal : ' + CMD.off + ' · Et pour que l’application écrive ensuite ce réglage toute seule : ' + CMD.grant,
      chipBtn(p, 'barre841:cmd:full', 'Copier haut + bas (full)')
      + chipBtn(p, 'barre841:cmd:status', 'Copier haut (status)')
      + chipBtn(p, 'barre841:cmd:navigation', 'Copier bas (navigation)')
      + chipBtn(p, 'barre841:cmd:grant', 'Copier le pm grant')
      + chipBtn(p, 'barre841:cmd:off', 'Copier le retour (null)'))
   + setRow(p, 'Activer le service par ADB (alternative)',
      'Si les réglages Accessibilité du poste sont pénibles : ' + CMD.accessibilite + ' — elle garde la lecture ordinateur de bord active, guillemets compris (ils protègent le $ du nom du service imbriqué). Attention : elle remplace la liste des services d’accessibilité, ajoute les tiens séparés par « : » si tu en utilises d’autres.',
      chipBtn(p, 'barre841:cmd:accessibilite', 'Copier l’activation ADB'))
   + setRow(p, 'Overscan ADB (dernier recours, réversible)',
      'Android 10 de ton poste seulement : ' + CMD.overscan + ' pousse tout l’affichage de 72 px vers le haut, la barre sort de l’écran — mais tout est décalé, le haut des applications aussi. À n’utiliser que si le cache forcé et policy_control échouent. Retour arrière immédiat : ' + CMD.overscanReset,
      chipBtn(p, 'barre841:cmd:overscan', 'Copier l’overscan')
      + chipBtn(p, 'barre841:cmd:overscanreset', 'Copier le retour overscan'));
 };
 safe(() => {
  if (typeof SETCATS === 'undefined' || typeof setRow !== 'function') return;
  const NOM = '🧱 Barre du haut forcée';
  const ajouter = (catNom) => {
   const c = SETCATS.find(x => x[0] === catNom);
   if (c && !c[1].some(su => su[0] === NOM)) c[1].unshift([NOM, page841]);
  };
  ajouter('GPS et navigation');   /* rubrique « GPS et Waze » à gauche */
  ajouter('Accueil et affichage'); /* rubrique « Apparence » à gauche */
  if (window.Settings796 && Settings796.ORDER) {
   for (const groupe of Settings796.ORDER) for (const rub of groupe) {
    if (rub.label === 'GPS et Waze' && !rub.pages.some(x => x[1] === NOM))
     rub.pages.unshift(['GPS et navigation', NOM]);
    if (rub.label === 'Apparence' && !rub.pages.some(x => x[1] === NOM))
     rub.pages.unshift(['Accueil et affichage', NOM]);
   }
  }
  if (window.Settings720) Settings720.index = null; /* recherche à jour */
 });

 window.Barre841 = { etat, CMD, actions, compagnon };
})();
