/* Autre solution barre (8.47, paquet prêt, PAS poussé) — si Shizuku
   (plan C n°2, 8.46) ne suffit pas, trois autres voies, choix clair :
   1 · RECOMMANDÉ : compagnon séparé « Accueil 2008 Force Barre »
       (APK publiable, source + workflow dans le paquet) — bande opaque
       72 px au-dessus de la barre, rien décalé, Waze dans le cadre.
   2 · TEST RAPIDE RÉVERSIBLE : overscan ADB 0,-72,0,0 — tout
       l'affichage poussé de 72 px vers le haut, barre hors écran,
       retour 0,0,0,0. Tout est décalé : test à l'arrêt seulement.
   3 · DERNIER RECOURS : désactiver SystemUI par ADB
       (pm disable-user --user 0 com.android.systemui), réversible par
       pm enable — mais notifications/navigation/verrouillage peuvent
       partir avec, et la barre peut venir d'une appli fabricant.
   Règle inchangée : barre du haut seulement, Waze reste dans son
   cadre, jamais en plein écran grand, recadrage automatique actif.
   8.50 : barre Android maison/retour (en haut sur ce poste) —
   sans root d'abord (policy_control immersive.navigation, combiné
   à immersive.status existant, retour en une commande), root
   K706/UIS7862 seulement en dernier recours, guide exact sourcé
   XDA QF001 : boot.img du firmware EXACT patché Magisk 27 sur le
   poste, signé Unisoc, flash dd par ADB 9876 ; firmware inconnu
   ou boot d'un autre firmware = bootloop possible, sauvegarde
   update.zip + photos réglages/CAN avant. Rien n'est rooté ici.
   Ici : page Réglages › GPS et Waze, gros boutons, commandes exactes
   copiables, retours arrière, diagnostic, paquet 8.47 téléchargeable.
   Si le pont natif 8.47 existe (GpsDock.barre847*, via Shizuku
   autorisé), les boutons l'appellent ; sinon ils copient la commande
   ADB exacte, honnêtement. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const dire = (m) => safe(() => { if (typeof toast === 'function') toast(m); });
 const natif = () => safe(() => window.GpsDock || null, null);
 const parse = (brut) => safe(() => !brut ? null : (typeof brut === 'object' ? brut : JSON.parse(brut)), null);

 const PAQUET = 'assets/accueil2008-8.47-autre-solution.zip';
 const SHA = '7f538f2b7b66e35fce9cb29ef5a7d9f9de36236a72075b854ecf6e8a00d7640c';
 const PK_COMPAGNON = 'fr.gtline.forcebarre2008';
 const PK_SYSTEMUI = 'com.android.systemui';

 const CMD = {
  overscan72: 'adb shell wm overscan 0,-72,0,0',
  overscan48: 'adb shell wm overscan 0,-48,0,0',
  overscan96: 'adb shell wm overscan 0,-96,0,0',
  overscanRetour: 'adb shell wm overscan 0,0,0,0',
  overscanReset: 'adb shell wm overscan reset',
  verifierEcran: 'adb shell wm size',
  compagnonGrant: 'adb shell pm grant ' + PK_COMPAGNON + ' android.permission.WRITE_SECURE_SETTINGS',
  compagnonRetirer: 'adb shell pm uninstall ' + PK_COMPAGNON,
  systemuiQui: 'adb shell pm list packages | grep -Ei "systemui|statusbar|topbar|navbar"',
  systemuiChemin: 'adb shell pm path ' + PK_SYSTEMUI,
  systemuiEtat: 'adb shell dumpsys package ' + PK_SYSTEMUI + ' | grep -E "enabled=|User 0:"',
  systemuiDesactiver: 'adb shell pm disable-user --user 0 ' + PK_SYSTEMUI,
  systemuiReactiver: 'adb shell pm enable --user 0 ' + PK_SYSTEMUI,
  redemarrer: 'adb reboot',
  policy: 'adb shell settings get global policy_control',
  fenetres: 'adb shell dumpsys window windows | grep -E "com.waze|StatusBar|SystemUI"',
  /* 8.50 barre maison/retour : cacher la navigation SANS root.
     Valeur combinée : immersive.status (barre du haut Waze/Accueil,
     déjà en place) + immersive.navigation (maison/retour), pour ne
     pas écraser l'un par l'autre. Retour : policy_control null. */
  policyLire: 'adb shell settings get global policy_control',
  navCacher: 'adb shell settings put global policy_control immersive.status=com.waze,fr.gtline.accueil2008:immersive.navigation=com.waze,fr.gtline.accueil2008',
  navRetour: 'adb shell settings put global policy_control null',
  versionPoste: 'adb shell getprop ro.build.display.id; adb shell getprop ro.build.version.release; adb shell getprop ro.product.model'
 };

 const choix = () => safe(() => store.get('barre847choix', 'compagnon'), 'compagnon');
 const etatNatif = () => parse(safe(() => {
  const n = natif();
  return n && n.barre847Etat ? n.barre847Etat() : null;
 }, null));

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

 const recadrer = () => safe(() => {
  if (window.Waze844) { Waze844.forcer('autre solution 8.47', true); Waze844.rafale('autre solution 8.47'); }
 });

 /* Garde SystemUI : premier toucher = armer 20 s, deuxième = agir.
    La réactivation, elle, reste toujours en un seul toucher. */
 let armeJusqua = 0;
 const arme = () => Date.now() < armeJusqua;

 const diagnosticTexte = () => {
  const en = etatNatif();
  const e = safe(() => window.Waze844 ? Waze844.etat() : null, null);
  const fmt = (b) => !b ? 'inconnus'
   : (Array.isArray(b) ? b.join(',') : [b.left, b.top, b.right, b.bottom].join(','));
  const r = safe(() => window.Waze844 ? Waze844.cible() : null, null);
  return [
   'Autre solution barre 8.47 — ' + new Date().toLocaleString('fr-FR'),
   'Règle : barre du haut seulement, Waze reste dans le cadre, jamais plein écran grand',
   'Choix retenu : ' + choix() + ' (ordre conseillé : 1 compagnon Force Barre, 2 overscan réversible, 3 SystemUI dernier recours)',
   '1 · Compagnon : ' + PK_COMPAGNON + ' · APK publiable (source + workflow dans le paquet) · bande opaque 72 px · activation Accessibilité une fois',
   '2 · Overscan : ' + CMD.overscan72 + ' · retour ' + CMD.overscanRetour,
   '3 · SystemUI : vérifier ' + CMD.systemuiQui + ' · désactiver ' + CMD.systemuiDesactiver + ' · RETOUR ' + CMD.systemuiReactiver,
   en ? 'Pont natif 8.47 : overscan ' + (en.overscan == null ? '?' : en.overscan)
     + ' · SystemUI ' + (en.systemUiActive ? 'actif' : 'désactivé/inconnu')
     + ' · compagnon ' + (en.compagnonInstalle ? 'installé ✓' : 'pas installé')
     + ' · Shizuku ' + (en.shizukuPret ? 'prêt ✓' : 'pas prêt')
     + (en.derniereErreur ? ' · erreur : ' + en.derniereErreur : '')
    : 'Pont natif 8.47 : absent ici (aperçu ou APK 8.46) — paquet prêt, pas poussé ; les boutons copient les commandes ADB exactes',
   e ? 'État relu ici : service accessibilité ' + (e.serviceActive ? 'activé ✓' : 'pas activé')
     + ' · bande 72 px ' + (e.overlay ? 'posée ✓' : 'pas posée')
     + ' · devant ' + (e.foregroundPackage || 'inconnu')
     + ' · policy_control ' + (e.policy || '(vide)') : 'État : inconnu ici (aperçu)',
   'Fenêtre Waze (bounds réels) : ' + fmt(e && e.bounds) + ' · cadre cible : ' + fmt(r),
   'Barre maison/retour 8.50 sans root : lire ' + CMD.policyLire + ' · cacher navigation (combiné haut+navigation) ' + CMD.navCacher + ' · RETOUR ' + CMD.navRetour,
   'Root K706 (dernier recours, rien fait ici) : firmware QF001 exact inconnu = STOP ; boot.img du update.zip du même firmware, Magisk 27 patché sur le poste, boot signé Unisoc, dd vers /dev/block/by-name/boot via ADB :9876 ; risques bootloop/brick, sauvegarde update.zip exact + photos réglages/CAN/MCU avant',
   'Paquet 8.47 : ' + PAQUET + ' · sha256 ' + SHA + ' · PAS poussé / pas publié'
  ].join('\n');
 };

 const overscan = (px) => {
  const n = natif();
  const res = parse(safe(() => n && n.barre847Overscan ? n.barre847Overscan(px) : null, null));
  if (res) {
   recadrer();
   dire(res.ok
    ? 'Overscan -' + px + ' appliqué : affichage poussé vers le haut, barre hors écran. Waze recadré dans le cadre. Retour arrière : bouton « Overscan retour ».'
    : 'Overscan refusé' + (res.erreur ? ' (' + res.erreur + ')' : '') + ' : Shizuku doit être démarré et autorisé, sinon commande ADB copiable ci-dessous.');
   setTimeout(() => safe(() => render()), 900);
   return true;
  }
  copier(CMD['overscan' + px],
   'Commande overscan -' + px + ' copiée (test à l’arrêt, tout sera décalé de ' + px + ' px). Retour arrière : ' + CMD.overscanRetour);
  return true;
 };

 const actions = (a) => {
  if (a.indexOf('barre847:choix:') === 0) {
   const c = a.slice('barre847:choix:'.length);
   safe(() => store.set('barre847choix', c));
   dire(c === 'compagnon'
    ? 'Choix 1 retenu (recommandé) : compagnon Force Barre — bande 72 px, rien décalé, Waze dans le cadre.'
    : c === 'overscan'
     ? 'Choix 2 retenu : overscan réversible — test rapide à l’arrêt, tout décalé, retour en une commande.'
     : 'Choix 3 retenu : SystemUI désactivé par ADB — dernier recours, PC gardé branché, retour copié avant.');
   safe(() => render());
   return true;
  }
  if (a === 'barre847:compagnon:install') {
   const ok = safe(() => !!(window.ForceBarre846 && (ForceBarre846.installer(), true)), false);
   if (!ok) dire('Paquet compagnon : télécharge le paquet 8.47 ci-dessous, la source complète et la publication y sont.');
   return true;
  }
  if (a === 'barre847:compagnon:test') {
   safe(() => { if (window.ForceBarre846) ForceBarre846.testerBande(); });
   return true;
  }
  if (a === 'barre847:compagnon:page') {
   safe(() => { tab = 'settings'; openSet('GPS et navigation', window.ForceBarre846 ? ForceBarre846.NOM : '🧱 Plan B — compagnon Force Barre (si 8.45 échoue)'); });
   safe(() => render());
   return true;
  }
  if (a === 'barre847:overscan:72') return overscan(72);
  if (a === 'barre847:overscan:48') return overscan(48);
  if (a === 'barre847:overscan:96') return overscan(96);
  if (a === 'barre847:overscan:retour') {
   const n = natif();
   const res = parse(safe(() => n && n.barre847OverscanReset ? n.barre847OverscanReset() : null, null));
   if (res && res.ok) { recadrer(); dire('Overscan remis à zéro : affichage normal, Waze recadré dans le cadre.'); }
   else copier(CMD.overscanRetour, 'Commande de retour copiée : overscan remis à zéro, affichage normal.');
   return true;
  }
  if (a === 'barre847:systemui:desactiver') {
   if (!arme()) {
    armeJusqua = Date.now() + 20000;
    dire('Dernier recours : SystemUI dessine aussi notifications, navigation et verrouillage. Garde le PC branché, copie d’abord le retour. Retouche ce bouton dans les 20 s pour confirmer.');
    safe(() => render());
    setTimeout(() => safe(() => render()), 20500);
    return true;
   }
   armeJusqua = 0;
   const n = natif();
   const res = parse(safe(() => n && n.barre847SystemUiDesactiver ? n.barre847SystemUiDesactiver() : null, null));
   if (res) {
    recadrer();
    dire(res.ok
     ? 'SystemUI désactivé : si la barre est toujours là, elle vient d’une autre application du fabricant — réactive tout de suite avec le bouton retour et photographie le diagnostic.'
     : 'Désactivation refusée' + (res.erreur ? ' (' + res.erreur + ')' : '') + ' : package protégé ou Shizuku pas prêt. Rien n’est cassé.');
    setTimeout(() => safe(() => render()), 1200);
   } else {
    copier(CMD.systemuiDesactiver,
     'Commande copiée : désactive SystemUI (réversible). Retour, à garder sous la main : ' + CMD.systemuiReactiver + ' — ne redémarre pas le poste avant d’avoir vérifié le retour.');
   }
   safe(() => render());
   return true;
  }
  if (a === 'barre847:systemui:reactiver') {
   armeJusqua = 0;
   const n = natif();
   const res = parse(safe(() => n && n.barre847SystemUiReactiver ? n.barre847SystemUiReactiver() : null, null));
   if (res && res.ok) dire('SystemUI réactivé : la barre du haut revient (redémarre le poste seulement si elle ne revient pas tout de suite).');
   else copier(CMD.systemuiReactiver, 'Commande de retour copiée : SystemUI réactivé, la barre revient (redémarrage seulement si besoin).');
   safe(() => render());
   return true;
  }
  if (a === 'barre847:paquet') {
   safe(() => {
    const lien = document.createElement('a');
    lien.href = PAQUET;
    lien.download = 'accueil2008-8.47-autre-solution.zip';
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
   });
   dire('Paquet 8.47 téléchargé (choix clair, commandes, intégration native, compagnon publiable, sha256 ' + SHA.slice(0, 12) + '…). Il n’est pas poussé : rien n’est publié tant que tu ne le dis pas.');
   return true;
  }
  if (a === 'barre847:diag') { copier(diagnosticTexte(), 'Diagnostic 8.47 copié : choix, commandes des 3 voies, retours, état relu, Waze vs cadre.'); return true; }
  const copies = {
   'barre847:cmd:overscan72': [CMD.overscan72, 'Commande copiée : overscan -72, barre hors écran, tout décalé (test à l’arrêt).'],
   'barre847:cmd:overscanretour': [CMD.overscanRetour, 'Commande de retour copiée : overscan remis à zéro.'],
   'barre847:cmd:overscanreset': [CMD.overscanReset, 'Commande copiée : variante reset de l’overscan (selon firmware).'],
   'barre847:cmd:ecran': [CMD.verifierEcran, 'Commande copiée : taille d’écran vue par le système.'],
   'barre847:cmd:grant': [CMD.compagnonGrant, 'Commande copiée : après ce pm grant unique, le compagnon écrit lui-même le réglage barre du haut.'],
   'barre847:cmd:retirer': [CMD.compagnonRetirer, 'Commande copiée : désinstalle le compagnon, la bande disparaît.'],
   'barre847:cmd:qui': [CMD.systemuiQui, 'Commande copiée : liste qui peut dessiner la barre (SystemUI ou application fabricant). Photographie le résultat.'],
   'barre847:cmd:etat': [CMD.systemuiEtat, 'Commande copiée : état activé/désactivé de SystemUI.'],
   'barre847:cmd:desactiver': [CMD.systemuiDesactiver, 'Commande copiée : désactive SystemUI (dernier recours, réversible par pm enable).'],
   'barre847:cmd:reactiver': [CMD.systemuiReactiver, 'Commande de retour copiée : SystemUI réactivé.'],
   'barre847:cmd:fenetres': [CMD.fenetres, 'Commande diagnostic copiée : fenêtres Waze, StatusBar et SystemUI vues par le système.'],
   'barre847:cmd:policylire': [CMD.policyLire, 'Commande copiée : lit policy_control actuel avant de toucher à la barre maison/retour. Photographie le résultat.'],
   'barre847:cmd:navcacher': [CMD.navCacher, 'Commande copiée : cache la barre maison/retour pour Waze et l’Accueil, en gardant la barre du haut cachée (valeur combinée). Glisser depuis le bord la remontre. Retour : policy_control null.'],
   'barre847:cmd:navretour': [CMD.navRetour, 'Commande de retour copiée : policy_control remis à zéro, barres Android normales.'],
   'barre847:cmd:versionposte': [CMD.versionPoste, 'Commande copiée : version exacte du poste (firmware, Android, modèle). Sans le firmware QF001 exact, aucun root : photographie aussi l’écran Informations système.']
  };
  if (copies[a]) { copier(copies[a][0], copies[a][1]); return true; }
  return false;
 };

 safe(() => {
  const act0 = window.act;
  if (typeof act0 === 'function' && !act0.__barre847) {
   const wrapped = function (a, long) {
    if (typeof a === 'string' && a.indexOf('barre847:') === 0) return actions(a);
    return act0.apply(this, arguments);
   };
   wrapped.__barre847 = true;
   window.act = wrapped;
  }
 });

 const page847 = (p) => {
  const en = etatNatif();
  const c = choix();
  const gros = (act, txt, fond) => '<button data-act="' + act + '" style="flex:1 1 230px;min-height:76px;border-radius:14px;background:' + fond + ';color:#fff;font-size:20px;font-weight:900;padding:12px;line-height:1.25">' + txt + '</button>';
  const marque = (k) => c === k ? ' ✓ retenu' : '';
  return '<div style="background:#1c1917;border:3px solid #f97316;border-radius:18px;padding:18px;margin:0 0 16px">'
   + '<div style="font-size:25px;font-weight:900;line-height:1.25">🛟 Autre solution barre — le choix, clair (8.47)</div>'
   + '<div style="font-size:16px;line-height:1.55;margin:8px 0 14px">Si Shizuku ne suffit pas, voici les trois autres voies, <b>dans l’ordre à essayer</b>. '
   + 'Dans les trois : <b>barre du haut seulement, Waze reste dans son cadre, jamais en plein écran grand</b>, recadrage automatique si ça bouge, et <b>retour arrière en un bouton</b>. '
   + (en ? 'Pont natif 8.47 présent : les boutons agissent via Shizuku autorisé.'
        : 'Ici en aperçu / APK 8.46 : les boutons copient les commandes ADB exactes ; le paquet 8.47 (prêt, <b>pas poussé</b>) branche ces boutons en natif via Shizuku.')
   + '</div>'
   + '<div style="display:flex;gap:12px;flex-wrap:wrap">'
   + gros('barre847:choix:compagnon', '1 · Compagnon Force Barre' + marque('compagnon') + '<br><span style="font-size:15px;font-weight:700">RECOMMANDÉ · APK publiable</span>', '#166534')
   + gros('barre847:choix:overscan', '2 · Overscan -72' + marque('overscan') + '<br><span style="font-size:15px;font-weight:700">test rapide · réversible</span>', '#b45309')
   + gros('barre847:choix:systemui', '3 · SystemUI désactivé' + marque('systemui') + '<br><span style="font-size:15px;font-weight:700">dernier recours · ADB</span>', '#991b1b')
   + '</div></div>'
   + setRow(p, '1 · RECOMMANDÉ — Compagnon « Accueil 2008 Force Barre » (APK publiable)',
      'Application séparée (' + PK_COMPAGNON + ') : dès que Waze est détecté, bande noire opaque de 72 px au-dessus de la barre du poste, Waze recadré dans le cadre, démarrage automatique, diagnostic en gros caractères. Rien n’est décalé, SystemUI n’est pas touché. Source complète + workflow de publication dans le paquet 8.47 : dès publication, le bouton ci-dessous installera l’APK directement ici ; pour l’instant il télécharge le paquet. Après installation, activation une seule fois dans Accessibilité (Android l’exige). Retrait : désactiver le service ou désinstaller.',
      chipBtn(p, 'barre847:compagnon:install', '⬇ Installer le compagnon Force Barre')
      + chipBtn(p, 'barre847:compagnon:test', '👀 Tester la bande 72 px')
      + chipBtn(p, 'barre847:compagnon:page', 'Ouvrir la page compagnon')
      + chipBtn(p, 'barre847:cmd:grant', 'Copier le pm grant')
      + chipBtn(p, 'barre847:cmd:retirer', 'Copier la désinstallation'))
   + setRow(p, '2 · Overscan réversible — bouton test -72 (à l’arrêt)',
      'Pousse tout l’affichage de 72 px vers le haut : la barre sort de l’écran. Mais tout est décalé (haut des applications aussi), plus de glissement notifications, et ça peut sauter au redémarrage. Test en 10 secondes : si le haut de Waze est coupé, retour immédiat, ce n’est pas la solution définitive. ' + CMD.overscan72 + ' · Retour complet : ' + CMD.overscanRetour,
      chipBtn(p, 'barre847:overscan:72', 'Overscan -72 (bouton)')
      + chipBtn(p, 'barre847:overscan:48', '-48 si trop coupé')
      + chipBtn(p, 'barre847:overscan:96', '-96 si barre visible')
      + chipBtn(p, 'barre847:overscan:retour', '↩ Overscan retour (0,0,0,0)')
      + chipBtn(p, 'barre847:cmd:overscan72', 'Copier la commande')
      + chipBtn(p, 'barre847:cmd:ecran', 'Copier vérifier écran'))
   + setRow(p, '3 · DERNIER RECOURS — Désactiver SystemUI par ADB (réversible)',
      'SystemUI dessine la barre du haut, mais aussi notifications, réglages rapides, navigation, verrouillage et volume selon le poste : tout peut partir avec. D’abord vérifier qui dessine la barre : ' + CMD.systemuiQui + ' — si c’est une application du fabricant, désactiver SystemUI ne fera pas partir la barre. À l’arrêt seulement, PC/ADB gardé branché, retour copié avant, ne pas redémarrer le poste avant d’avoir vérifié le retour. Désactiver : ' + CMD.systemuiDesactiver + ' · RETOUR : ' + CMD.systemuiReactiver + ' (redémarrage seulement si la barre ne revient pas). Le firmware peut refuser : message ADB explicite, rien de cassé.',
      chipBtn(p, 'barre847:cmd:qui', '1 · Copier vérifier qui dessine la barre')
      + chipBtn(p, 'barre847:systemui:reactiver', '2 · Copier / faire le retour (réactiver)')
      + chipBtn(p, 'barre847:systemui:desactiver', arme() ? '⚠ Confirmer : désactiver SystemUI' : '3 · Désactiver SystemUI (2 touchers)')
      + chipBtn(p, 'barre847:cmd:etat', 'Copier état SystemUI')
      + chipBtn(p, 'barre847:cmd:fenetres', 'Copier fenêtres'))
   + setRow(p, '🏠 Barre Android maison/retour (en haut) — sans root d’abord (8.50)',
      'Recommandé, réversible, aucun root : policy_control immersive.navigation cache la barre maison/retour. La commande ci-dessous est COMBINÉE (immersive.status pour le haut + immersive.navigation pour maison/retour, Waze et Accueil seulement) pour ne pas écraser le réglage du haut déjà en place. D’abord lire la valeur actuelle et la photographier. Glisser depuis le bord remontre la barre quelques secondes ; le retour complet est policy_control null. Honnêtement : si le firmware K706 ignore policy_control (déjà vu pour le haut), cette voie ne suffira pas et la bande overlay reste la solution — le diagnostic le montrera.',
      chipBtn(p, 'barre847:cmd:policylire', '1 · Copier lire policy_control')
      + chipBtn(p, 'barre847:cmd:navcacher', '2 · Copier cacher maison/retour (Waze+Accueil)')
      + chipBtn(p, 'barre847:cmd:navretour', '↩ Copier le retour (policy_control null)'))
   + setRow(p, '⚠ Root K706 UIS7862 Android 10 — dernier recours seulement, guide exact (8.50)',
      'Rien n’est rooté par l’application. Méthode documentée pour QF001/ROCO K706 (XDA, pas FYT) : 1) identifier le firmware QF001 EXACT (photo Informations système + commande version ci-dessous) — inconnu ou différent = STOP, un boot d’un autre firmware peut boucler au logo ; certains firmwares récents bloquent Magisk. 2) Sauvegarde avant : update.zip du même firmware gardé sur USB + PC, photos des réglages usine/CAN/MCU, applications et données copiées ; le retour se fait par réinstallation du update.zip (KEY2 à la masse + reset selon XDA) ou outil Unisoc .pac, jamais garanti. 3) Extraire boot.img du update.zip du même firmware, le patcher avec Magisk 27 officiel SUR le poste, signer le boot patché (clé Unisoc, outil XDA) ou prendre le boot signé correspondant exactement au firmware. 4) Installer Magisk 27 avant le flash, sans le lancer selon le guide XDA, puis adb connect IP:9876 et dd bs=1024 count=35840 vers /dev/block/by-name/boot, redémarrer, laisser Magisk finir, ne JAMAIS mettre à jour le boot dans Magisk. Risques : bootloop, brick, perte de garantie, réglages CAN perdus si reset, root perdu à chaque mise à jour firmware. À ne faire qu’à l’arrêt, poste alimenté, avec le firmware exact sous la main.',
      chipBtn(p, 'barre847:cmd:versionposte', 'Copier vérifier la version exacte du poste')
      + chipBtn(p, 'barre847:diag', 'Copier le diagnostic complet'))
   + setRow(p, 'Diagnostic autre solution / barre / cadre',
      'Copie tout : choix retenu, commandes des 3 voies et leurs retours, état relu (service, bande, policy), bounds réels de Waze contre le cadre, paquet et empreinte. Photographie cette page si ça coince.',
      chipBtn(p, 'barre847:diag', 'Copier le diagnostic 8.47'))
   + setRow(p, 'Paquet 8.47 — prêt, pas poussé',
      'Choix clair, commandes exactes, pont natif codé dans le paquet complet (boutons overscan/SystemUI via Shizuku autorisé, double confirmation SystemUI, état relu, tests), publication du compagnon et sa source complète. sha256 ' + SHA.slice(0, 16) + '… Rien n’est poussé ni publié tant que tu ne le dis pas.',
      chipBtn(p, 'barre847:paquet', 'Télécharger le paquet 8.47'));
 };

 const NOM = '🛟 Autre solution barre — choix clair (8.47)';
 safe(() => {
  if (typeof SETCATS === 'undefined' || typeof setRow !== 'function') return;
  const c = SETCATS.find(x => x[0] === 'GPS et navigation');
  if (c && !c[1].some(su => su[0] === NOM)) c[1].splice(3, 0, [NOM, page847]);
  if (window.Settings796 && Settings796.ORDER) {
   for (const groupe of Settings796.ORDER) for (const rub of groupe) {
    if (rub.label === 'GPS et Waze' && !rub.pages.some(x => x[1] === NOM))
     rub.pages.splice(3, 0, ['GPS et navigation', NOM, 'Autre solution barre (8.47)']);
   }
  }
  if (window.Settings720) Settings720.index = null;
 });

 const bInfo = document.getElementById('infoBarre847Open');
 if (bInfo) bInfo.addEventListener('click', () => {
  const info = document.getElementById('info830');
  if (info) info.classList.remove('on');
  safe(() => { tab = 'settings'; openSet('GPS et navigation', NOM); });
  safe(() => render());
 });

 window.Barre847 = { PAQUET, SHA, CMD, NOM, choix, diagnosticTexte, etatNatif };
})();
