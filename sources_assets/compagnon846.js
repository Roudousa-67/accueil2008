/* Plan B si la 8.45 ne cache toujours pas la barre : application
   compagnon SÉPARÉE « Accueil 2008 Force Barre »
   (fr.gtline.forcebarre2008), créée en source complète + paquet de
   publication, PAS poussée / pas publiée.
   - Overlay d'accessibilité opaque 72 px au-dessus de la barre du poste
     (TYPE_ACCESSIBILITY_OVERLAY), posé dès que Waze est détecté devant
     ou visible dans le cadre, retiré quand Waze disparaît, reposé tout
     seul si le poste le retire (surveillance 1,5 s).
   - Recadrage/resize de la tâche Waze dans le cadre cible (mode libre +
     resizeTask, bounds relus, relances 0/400/1 200 ms), cadre exact
     mémorisable depuis l'accueil (extras cadreLeft/Top/Right/Bottom).
   - Démarrage automatique : service d'accessibilité relancé par Android
     + récepteur BOOT_COMPLETED (journal, notification, policy_control).
   - Diagnostic en gros caractères dans le compagnon, copiable/partageable.
   Ici : page d'installation dans Réglages › GPS et Waze, téléchargement
   du paquet (source + workflow de publication), test visuel de la bande
   72 px, commandes copiables. Quand le paquet sera publié, remplacer
   PAQUET par l'URL de l'APK de la release : le même bouton installera
   alors directement l'APK sur l'autoradio. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const dire = (m) => safe(() => { if (typeof toast === 'function') toast(m); });

 const PAQUET = 'assets/accueil2008-force-barre-compagnon.zip';
 const SHA = '20f53e91da06ef1ae62c1c84c525ff88b27446fbf3c646a31a98c00c98930602';
 const PK = 'fr.gtline.forcebarre2008';
 const CMD = {
  grant: 'adb shell pm grant ' + PK + ' android.permission.WRITE_SECURE_SETTINGS',
  status: 'adb shell settings put global policy_control immersive.status=com.waze,fr.gtline.accueil2008',
  off: 'adb shell settings put global policy_control null',
  desinstaller: 'adb shell pm uninstall ' + PK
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
  const e = safe(() => window.Waze844 ? Waze844.etat() : null, null);
  return [
   'Plan B compagnon Force Barre — ' + new Date().toLocaleString('fr-FR'),
   'Application séparée : Accueil 2008 Force Barre (' + PK + ', v1.0)',
   'État : source complète + paquet de publication prêts, PAS poussé / pas publié',
   'Paquet : ' + PAQUET + ' · sha256 ' + SHA,
   'Bande : overlay accessibilité opaque 72 px au-dessus de la barre du poste',
   'Détection : Waze devant ou fenêtre com.waze visible dans le cadre',
   'Recadrage : mode libre + resizeTask sur le cadre cible, bounds relus, relances 0/400/1 200 ms, surveillance 1,5 s',
   'Démarrage auto : service d’accessibilité + BOOT_COMPLETED',
   'Diagnostic : écran du compagnon, service/bande/bounds/écart/dernier recadrage, copiable',
   e ? 'État 8.45 relu ici : service ' + (e.serviceActive ? 'activé ✓' : 'pas activé')
     + ' · bande ' + (e.overlay ? 'posée ✓' : 'pas posée')
     + ' · devant ' + (e.foregroundPackage || 'inconnu') : 'État 8.45 : inconnu ici (aperçu)',
   'Activation après installation : ouvrir Force Barre › « 1 · Activer dans Accessibilité » › activer « Accueil 2008 Force Barre — barre du haut », une fois'
  ].join('\n');
 };

 /* Test visuel ici : la bande opaque de 72 px, 6 secondes, toucher pour retirer. */
 const testerBande = () => {
  safe(() => {
   const old = document.getElementById('force846bande');
   if (old) old.remove();
   const b = document.createElement('div');
   b.id = 'force846bande';
   b.style.cssText = 'position:fixed;left:0;top:0;right:0;height:72px;z-index:100001;'
    + 'background:#000;color:#fff;display:flex;align-items:center;justify-content:space-between;'
    + 'padding:0 24px;font:700 20px Inter,system-ui,sans-serif;cursor:pointer';
   b.innerHTML = '<span>2008 GT</span><span style="font-size:16px;font-weight:600;color:#bdbdbd">'
    + 'Bande Force Barre 72 px — la barre du poste est dessous (touche pour retirer)</span>';
   b.addEventListener('click', () => b.remove());
   (document.getElementById('paysage830') || document.body).appendChild(b);
   setTimeout(() => { if (b.parentNode) b.remove(); }, 6000);
  });
  dire('Bande opaque de 72 px posée en haut 6 secondes : sur l’autoradio, elle couvre exactement la barre du poste dès que Waze s’ouvre.');
 };

 const installer = () => {
  /* Après publication, PAQUET deviendra l’URL https de l’APK : ouverture
     native directe sur l’autoradio, comme le compagnon Masque. */
  if (/^https:\/\//.test(PAQUET)) {
   const ok = safe(() => !!(window.A && A.openUrl && (A.openUrl(PAQUET), true)), false);
   if (!ok) safe(() => { window.open(PAQUET, '_blank'); });
   dire('Téléchargement du compagnon Force Barre : installe-le à l’arrêt, puis active-le une fois dans Accessibilité.');
   return;
  }
  safe(() => {
   const a = document.createElement('a');
   a.href = PAQUET;
   a.download = 'accueil2008-force-barre-compagnon.zip';
   document.body.appendChild(a);
   a.click();
   a.remove();
  });
  dire('Paquet du compagnon téléchargé (source complète + publication, sha256 ' + SHA.slice(0, 12)
   + '…). Il n’est pas encore poussé : dès publication, ce même bouton installera l’APK directement sur l’autoradio.');
 };

 const actions = (a) => {
  if (a === 'force846:install') { installer(); return true; }
  if (a === 'force846:test') { testerBande(); return true; }
  if (a === 'force846:activer') {
   const ok = safe(() => !!(window.GpsDock && GpsDock.barre841OuvrirAccessibilite
    && GpsDock.barre841OuvrirAccessibilite()), false);
   dire(ok
    ? 'Accessibilité ouverte : active « Accueil 2008 Force Barre — barre du haut » (une fois), puis ouvre Waze : bande 72 px + recadrage automatiques.'
    : 'Après installation du compagnon : ouvre « Accueil 2008 Force Barre » › « 1 · Activer dans Accessibilité » › active « Accueil 2008 Force Barre — barre du haut », une seule fois. Android exige ce toucher, aucune application ne peut s’activer seule.');
   return true;
  }
  if (a === 'force846:diag') { copier(diagnosticTexte(), 'Diagnostic du plan B copié : compagnon, paquet, empreinte, état 8.45.'); return true; }
  if (a === 'force846:cmd:grant') { copier(CMD.grant, 'Commande copiée : après ce pm grant unique, le compagnon écrit lui-même le réglage barre du haut.'); return true; }
  if (a === 'force846:cmd:status') { copier(CMD.status, 'Commande copiée : barre du haut cachée seulement (immersive.status), Waze reste dans le cadre.'); return true; }
  if (a === 'force846:cmd:off') { copier(CMD.off, 'Commande de retour copiée : policy_control remis à zéro.'); return true; }
  if (a === 'force846:cmd:desinstaller') { copier(CMD.desinstaller, 'Commande copiée : désinstalle le compagnon, la bande disparaît, rien d’autre n’est touché.'); return true; }
  return false;
 };

 safe(() => {
  const act0 = window.act;
  if (typeof act0 === 'function' && !act0.__force846) {
   const wrapped = function (a, long) {
    if (typeof a === 'string' && a.indexOf('force846:') === 0) return actions(a);
    return act0.apply(this, arguments);
   };
   wrapped.__force846 = true;
   window.act = wrapped;
  }
 });

 const page846 = (p) => {
  const gros = (act, txt, fond) => '<button data-act="' + act + '" style="flex:1 1 230px;min-height:72px;border-radius:14px;background:' + fond + ';color:#fff;font-size:21px;font-weight:900;padding:12px">' + txt + '</button>';
  return '<div style="background:#111827;border:3px solid #f59e0b;border-radius:18px;padding:18px;margin:0 0 16px">'
   + '<div style="font-size:25px;font-weight:900;line-height:1.25">🧱 Plan B : application compagnon séparée « Force Barre »</div>'
   + '<div style="font-size:16px;line-height:1.5;margin:8px 0 14px">Si la 8.45 ne cache toujours pas la barre, voici l’application séparée qui la force : '
   + '<b>bande opaque de 72 px au-dessus de la barre du poste</b> dès que <b>Waze est détecté</b>, <b>recadrage automatique</b> de Waze dans le cadre, '
   + '<b>démarrage automatique</b> après redémarrage, <b>diagnostic</b> en gros caractères. '
   + 'Source complète + paquet de publication <b>prêts, pas poussés</b> : le bouton ci-dessous télécharge le paquet (sha256 ' + SHA.slice(0, 16) + '…) ; '
   + 'dès publication, ce même bouton installera l’APK directement ici, à l’arrêt.</div>'
   + '<div style="display:flex;gap:12px;flex-wrap:wrap">'
   + gros('force846:install', '⬇ Installer le compagnon Force Barre', '#dc2626')
   + gros('force846:test', '👀 Tester la bande 72 px', '#1d4ed8')
   + gros('force846:activer', '1 · Activer (une fois)', '#166534')
   + '</div></div>'
   + setRow(p, 'Ce que fait le compagnon, exactement',
      'Service d’accessibilité séparé (' + PK + ') : il voit chaque changement de fenêtre, détecte com.waze devant ou visible dans le cadre, pose la bande noire opaque de 72 px (TYPE_ACCESSIBILITY_OVERLAY, seul type au-dessus de la barre système sans root), la repose si le poste la retire, et la retire quand Waze disparaît. Recadrage : tâche Waze en mode libre + resizeTask sur le cadre cible, bounds relus pour vérifier, relances à 0 / 400 / 1 200 ms et surveillance toutes les 1,5 s si Waze redevient grand. Si le poste refuse le resize, l’erreur exacte est écrite dans son diagnostic.',
      chipBtn(p, 'force846:test', 'Voir la bande ici'))
   + setRow(p, 'Démarrage automatique',
      'Une fois le service activé dans Accessibilité, Android le relance tout seul après chaque redémarrage du poste. En plus, un récepteur de démarrage journalise le boot, retente le plein écran forcé policy_control et laisse une notification de diagnostic. Rien à retoucher.',
      '')
   + setRow(p, 'Diagnostic du compagnon',
      'Son écran d’accueil affiche en gros : service activé/connecté, bande posée, Waze détecté, bounds réels de Waze, cadre cible, écart, dernier recadrage et son erreur, policy_control, dernier démarrage — avec boutons tester la bande, recadrer maintenant, copier/partager. Photographie-le si ça coince.',
      chipBtn(p, 'force846:diag', 'Copier le diagnostic du plan B'))
   + setRow(p, 'Activation unique (Android l’exige)',
      'Après installation : ouvrir « Accueil 2008 Force Barre » › « 1 · Activer dans Accessibilité » › activer « Accueil 2008 Force Barre — barre du haut ». Une seule fois, à l’arrêt. Aucune application ne peut faire ce toucher à ta place sans ADB, je ne te promets pas le contraire.',
      chipBtn(p, 'force846:activer', 'Ouvrir Accessibilité'))
   + setRow(p, 'Renfort plein écran (une commande, une fois)',
      'Si tu accordes la permission une fois par ADB, le compagnon écrit lui-même policy_control immersive.status (barre du haut seulement) pour Waze et l’accueil, en plus de la bande : ' + CMD.grant + ' · Retour normal : ' + CMD.off,
      chipBtn(p, 'force846:cmd:grant', 'Copier le pm grant')
      + chipBtn(p, 'force846:cmd:status', 'Copier haut + bas')
      + chipBtn(p, 'force846:cmd:off', 'Copier le retour'))
   + setRow(p, 'Retirer le compagnon',
      'Désactive son service dans Accessibilité ou désinstalle-le : la bande disparaît, rien d’autre n’est modifié. ' + CMD.desinstaller,
      chipBtn(p, 'force846:cmd:desinstaller', 'Copier la désinstallation'));
 };

 const NOM = '🧱 Plan B — compagnon Force Barre (si 8.45 échoue)';
 safe(() => {
  if (typeof SETCATS === 'undefined' || typeof setRow !== 'function') return;
  const c = SETCATS.find(x => x[0] === 'GPS et navigation');
  if (c && !c[1].some(su => su[0] === NOM)) c[1].splice(1, 0, [NOM, page846]);
  if (window.Settings796 && Settings796.ORDER) {
   for (const groupe of Settings796.ORDER) for (const rub of groupe) {
    if (rub.label === 'GPS et Waze' && !rub.pages.some(x => x[1] === NOM))
     rub.pages.splice(1, 0, ['GPS et navigation', NOM, 'Plan B — compagnon Force Barre']);
   }
  }
  if (window.Settings720) Settings720.index = null;
 });

 const bInfo = document.getElementById('infoForce846Open');
 if (bInfo) bInfo.addEventListener('click', () => {
  const info = document.getElementById('info830');
  if (info) info.classList.remove('on');
  safe(() => { tab = 'settings'; openSet('GPS et navigation', NOM); });
  safe(() => render());
 });

 window.ForceBarre846 = { PAQUET, SHA, PK, CMD, NOM, diagnosticTexte, testerBande, installer };
})();
