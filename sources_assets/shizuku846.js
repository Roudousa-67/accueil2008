/* Plan C n°2 (choix Roudousa : « Installe le plan C avec le numéro
   deux, je pense que ça va fonctionner avec ») : Shizuku.
   Correction Roudousa, règle absolue : Shizuku sert UNIQUEMENT à
   cacher la barre de tâche du haut. Waze reste dans son cadre, même
   taille, jamais en plein écran grand. Donc immersive.status
   seulement, JAMAIS immersive.full, et le recadrage 8.44 reste actif
   si Waze dépasse le cadre.
   Ici : page complète dans Réglages › GPS et Waze (installation
   officielle Play/site/GitHub RikkaApps, démarrage débogage sans fil
   ou PC, autorisation, commandes force barre copiables, diagnostic
   copiable, paquet 8.46 téléchargeable). Paquet 8.46 prêt, PAS
   poussé / pas publié : le pont natif Shizuku (API, permission
   API_V23, provider) est décrit dans le paquet ; si les méthodes
   GpsDock.shizuku846* existent (APK 8.46), cette page les appelle,
   sinon elle copie les commandes exactes, honnêtement. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const dire = (m) => safe(() => { if (typeof toast === 'function') toast(m); });
 const natif = () => safe(() => window.GpsDock || null, null);
 const pontA = () => safe(() => (typeof A !== 'undefined' ? A : null), null);
 const parse = (brut) => safe(() => !brut ? null : (typeof brut === 'object' ? brut : JSON.parse(brut)), null);

 const PK = 'moe.shizuku.privileged.api';
 const SITE = 'https://shizuku.rikka.app/';
 const GITHUB = 'https://github.com/RikkaApps/Shizuku/releases';
 const PAQUET = 'assets/accueil2008-8.46-shizuku.zip';
 const SHA = '5f993fa1e9eb309804fcb96bc3ea9ce01822c72c5d45646f08c5e13445a083dd';

 /* Barre du haut SEULEMENT : immersive.status. immersive.full est
    volontairement absent de ce fichier (garde anti-plein-écran). */
 const CMD = {
  forcer: 'adb shell settings put global policy_control immersive.status=com.waze,fr.gtline.accueil2008',
  forcerWazeSeul: 'adb shell settings put global policy_control immersive.status=com.waze',
  verifier: 'adb shell settings get global policy_control',
  retour: 'adb shell settings put global policy_control null',
  demarrerPc: 'adb shell "pm_path=\\$(pm path moe.shizuku.privileged.api) && apk_path=\\${pm_path#package:} && \\$(dirname \\$apk_path)/lib/*/libshizuku.so"',
  demarrerPcAncien: 'adb shell sh /sdcard/Android/data/moe.shizuku.privileged.api/start.sh',
  grant: 'adb shell pm grant fr.gtline.accueil2008 android.permission.WRITE_SECURE_SETTINGS',
  fenetres: 'adb shell dumpsys window windows | grep -E "com.waze|StatusBar"'
 };

 const installe = () => safe(() => {
  if (!pontA() || typeof allApps !== 'function') return null;
  const apps = allApps();
  if (!apps || !apps.length) return null;
  return apps.some(a => a && a.p === PK);
 }, null);

 const etatNatif = () => parse(safe(() => {
  const n = natif();
  return n && n.shizuku846Etat ? n.shizuku846Etat() : null;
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

 const ouvrirUrl = (url, msg) => {
  const ok = safe(() => !!(pontA() && pontA().openUrl && pontA().openUrl(url) !== false), false);
  if (!ok) safe(() => { window.open(url, '_blank'); });
  if (msg) dire(msg);
  return ok;
 };


 /* Surveillance CONTINUE des bounds : Waze s'adapte correctement à
    l'écran/au cadre à chaque mouvement ou redimensionnement.
    Toutes les 500 ms + sur resize/orientation/visualViewport :
    cible relue ; si le cadre a bougé/changé de taille (> 4 px) ou
    si les bounds réels de Waze dépassent le cadre (> 8 px, Waze en
    grand ou déplacé par le poste), recadrage immédiat DANS le cadre
    (jamais vers l'écran entier), relance différée, anti-boucle
    1 200 ms. Respecte le réglage recadrage auto 8.44 et son propre
    interrupteur, actif par défaut. */
 const survOn = () => safe(() => store.get('shizuku846surveillance', true) !== false, true)
  && safe(() => store.get('waze844auto', true) !== false, true);
 const surv = { adaptations: 0, derniere: null, derniereCible: null, dernierEssai: 0, ecartActuel: null };
 const enTableau = (b) => !b ? null : (Array.isArray(b) ? b : [b.left, b.top, b.right, b.bottom]);
 const ecartBounds = (a, b) => {
  const x = enTableau(a), y = enTableau(b);
  if (!x || !y) return null;
  return Math.max(Math.abs(x[0] - y[0]), Math.abs(x[1] - y[1]),
   Math.abs(x[2] - y[2]), Math.abs(x[3] - y[3]));
 };
 const surveiller = (raison) => {
  if (!survOn() || document.hidden) return;
  if (!safe(() => typeof tab === 'undefined' || tab === 'home', true)) return;
  const w = safe(() => window.Waze844 || null, null);
  if (!w) return;
  const cible = safe(() => w.cible(), null);
  if (!cible) return;
  const cadreBouge = surv.derniereCible && ecartBounds(cible, surv.derniereCible) > 4;
  surv.derniereCible = cible;
  const e = safe(() => w.etat(), null);
  const ecart = e && e.bounds ? ecartBounds(e.bounds, cible) : null;
  surv.ecartActuel = ecart;
  if (!cadreBouge && !(ecart !== null && ecart > 8)) return;
  const now = Date.now();
  if (now - surv.dernierEssai < 1200) return;
  surv.dernierEssai = now;
  surv.adaptations += 1;
  surv.derniere = { raison: raison || (cadreBouge ? 'cadre déplacé/redimensionné' : 'Waze hors cadre'),
   cible, boundsAvant: e ? e.bounds : null, ecart, t: now };
  safe(() => w.forcer('surveillance continue : ' + surv.derniere.raison));
  setTimeout(() => safe(() => { if (survOn()) w.forcer('surveillance continue relance'); }), 450);
  setTimeout(() => safe(() => { if (survOn()) w.forcer('surveillance continue relance 2'); }), 1300);
 };
 setInterval(() => surveiller('surveillance 500 ms'), 500);
 window.addEventListener('resize', () => setTimeout(() => surveiller('écran redimensionné'), 120));
 window.addEventListener('orientationchange', () => {
  setTimeout(() => surveiller('rotation écran'), 200);
  setTimeout(() => surveiller('rotation écran +800 ms'), 800);
 });
 if (window.visualViewport) window.visualViewport.addEventListener('resize',
  () => setTimeout(() => surveiller('zone visible redimensionnée'), 120));
 safe(() => {
  const stage = document.getElementById('stage');
  if (window.ResizeObserver && stage) new ResizeObserver(
   () => setTimeout(() => surveiller('scène redimensionnée'), 120)).observe(stage);
 });

 const diagnosticTexte = () => {
  const ins = installe();
  const en = etatNatif();
  const e = safe(() => window.Waze844 ? Waze844.etat() : null, null);
  const r = safe(() => window.Waze844 ? Waze844.cible() : null, null);
  const fmt = (b) => !b ? 'inconnus'
   : (Array.isArray(b) ? b.join(',') : [b.left, b.top, b.right, b.bottom].join(','));
  return [
   'Plan C n°2 Shizuku (barre du haut seulement) — ' + new Date().toLocaleString('fr-FR'),
   'Règle : cacher la barre du haut, Waze reste dans le cadre, jamais plein écran grand (immersive.status, jamais full)',
   'Shizuku officiel : ' + PK + ' · site ' + SITE + ' · releases ' + GITHUB,
   'Shizuku installé sur le poste : ' + (ins === null ? 'inconnu ici (aperçu)' : ins ? 'oui ✓' : 'NON — installer depuis le Play ou GitHub officiel'),
   en ? 'Pont natif 8.46 : service ' + (en.serviceDemarre ? 'démarré ✓ (uid ' + (en.uid == null ? '?' : en.uid) + ')' : 'pas démarré')
     + ' · autorisé ' + (en.autorise ? 'oui ✓' : 'non')
     + ' · policy_control relu : ' + (en.policy || '(vide)')
     + (en.derniereErreur ? ' · erreur : ' + en.derniereErreur : '')
    : 'Pont natif 8.46 : absent ici (aperçu ou APK 8.45) — paquet prêt, pas poussé',
   e ? 'État 8.45 relu ici : service accessibilité ' + (e.serviceActive ? 'activé ✓' : 'pas activé')
     + ' · bande 72 px ' + (e.overlay ? 'posée ✓' : 'pas posée')
     + ' · devant ' + (e.foregroundPackage || 'inconnu')
     + ' · policy_control ' + (e.policy || '(vide)') : 'État 8.45 : inconnu ici (aperçu)',
   'Fenêtre Waze (bounds réels) : ' + fmt(e && e.bounds) + ' · cadre cible : ' + fmt(r),
   'Surveillance continue du cadre : ' + (survOn() ? 'active ✓ (500 ms + resize/rotation)' : 'coupée')
    + ' · adaptations cette session : ' + surv.adaptations
    + ' · écart actuel : ' + (surv.ecartActuel === null ? 'inconnu' : surv.ecartActuel + ' px')
    + (surv.derniere ? ' · dernière : ' + surv.derniere.raison : ''),
   'Commande force barre du haut : ' + CMD.forcer,
   'Vérifier : ' + CMD.verifier + ' · Retour arrière : ' + CMD.retour,
   'Paquet 8.46 : ' + PAQUET + ' · sha256 ' + SHA + ' · PAS poussé / pas publié'
  ].join('\n');
 };

 const actions = (a) => {
  if (a === 'shizuku846:play') {
   const ok = safe(() => !!(pontA() && pontA().openUrl && pontA().openUrl('market://details?id=' + PK) !== false), false);
   if (!ok) ouvrirUrl(SITE, 'Shizuku officiel : installe-le depuis Google Play (éditeur Xingchen & Rikka) ou le lien de téléchargement du site officiel. Aucun autre site.');
   else dire('Play Store ouvert sur Shizuku officiel (moe.shizuku.privileged.api) : installe-le à l’arrêt, puis reviens ici pour le démarrage.');
   return true;
  }
  if (a === 'shizuku846:site') { ouvrirUrl(SITE, 'Site officiel Shizuku ouvert : guide d’installation et de démarrage.'); return true; }
  if (a === 'shizuku846:github') { ouvrirUrl(GITHUB, 'GitHub officiel RikkaApps ouvert : télécharge l’APK Shizuku de la dernière release, installe-le à l’arrêt.'); return true; }
  if (a === 'shizuku846:ouvrir') {
   const ok = safe(() => !!(pontA() && pontA().launch && pontA().launch(PK)), false);
   dire(ok ? 'Shizuku ouvert : vérifie en haut « Shizuku is running », puis autorise Accueil 2008 GT.'
    : 'Shizuku introuvable sur le poste : installe-le d’abord avec le bouton rouge (Play officiel), puis reviens ici.');
   return true;
  }
  if (a === 'shizuku846:devoptions') {
   let ok = safe(() => !!(pontA() && pontA().openAction && pontA().openAction('android.settings.APPLICATION_DEVELOPMENT_SETTINGS') !== false), false);
   if (!ok) ok = safe(() => { const pa = pontA(); if (pa && pa.openSettings) { pa.openSettings(''); return true; } return false; }, false);
   dire(ok ? 'Options développeur ouvertes : active « Débogage sans fil », coche « Toujours autoriser sur ce réseau », puis association avec le code à 6 chiffres dans Shizuku › Pairing.'
    : 'Ici en aperçu, les réglages Android ne s’ouvrent pas. Sur le poste : Paramètres › À propos › 7 touchers sur le numéro de build, puis Options développeur › Débogage sans fil.');
   return true;
  }
  if (a === 'shizuku846:autoriser') {
   const n = natif();
   const ok = safe(() => !!(n && n.shizuku846Demander && n.shizuku846Demander()), false);
   if (ok) { dire('Demande Shizuku envoyée : touche « Autoriser toujours » pour Accueil 2008 GT, puis « Forcer barre du haut cachée ».'); return true; }
   const lance = safe(() => !!(pontA() && pontA().launch && pontA().launch(PK)), false);
   dire(lance
    ? 'Shizuku ouvert : il doit afficher « Shizuku is running ». L’autorisation d’Accueil 2008 GT se fera par la demande Shizuku de la 8.46 native (paquet prêt, pas poussé) ; en attendant, la commande « Forcer » ci-dessous fait la même chose via ADB.'
    : 'Ici en aperçu / APK 8.45 : pas encore de demande native. Sur le poste, installe et démarre Shizuku ; l’autorisation « toujours » se fera dans la 8.46, ou dès maintenant par la commande copiable ci-dessous.');
   return true;
  }
  if (a === 'shizuku846:forcer') {
   const n = natif();
   const res = parse(safe(() => n && n.shizuku846ForcerBarre ? n.shizuku846ForcerBarre() : null, null));
   if (res) {
    safe(() => { if (window.Waze844) Waze844.rafale('shizuku barre du haut'); });
    dire(res.ok
     ? 'Barre du haut cachée par Shizuku ✓ (immersive.status). Waze reste dans le cadre, pas en grand : recadrage de contrôle lancé.'
     : 'Shizuku a refusé' + (res.erreur ? ' (' + res.erreur + ')' : '') + ' : vérifie qu’il est démarré et qu’Accueil 2008 GT est autorisé toujours, puis diagnostic.');
    setTimeout(() => safe(() => render()), 900);
    return true;
   }
   copier(CMD.forcer, 'Commande copiée : barre du haut cachée pour Waze (immersive.status seulement, Waze reste dans le cadre). À passer en ADB/Shizuku tant que la 8.46 native n’est pas publiée.');
   return true;
  }
  if (a === 'shizuku846:retour') {
   const n = natif();
   const ok = safe(() => !!(n && n.shizuku846Retirer && n.shizuku846Retirer()), false);
   if (ok) dire('Retour arrière fait : la barre du haut revient, Waze et le cadre ne sont pas touchés.');
   else copier(CMD.retour, 'Commande de retour copiée : policy_control remis à zéro, la barre du haut revient.');
   return true;
  }
  if (a === 'shizuku846:recadrer') {
   safe(() => { if (window.Waze844) { Waze844.forcer('shizuku contrôle cadre', true); Waze844.rafale('shizuku contrôle cadre'); } });
   dire('Contrôle cadre : si Waze a grandi, il rentre dans le cadre. La barre du haut reste cachée, pas de plein écran.');
   return true;
  }
  if (a === 'shizuku846:surveillance') {
   safe(() => store.set('shizuku846surveillance',
    !(safe(() => store.get('shizuku846surveillance', true) !== false, true))));
   dire(survOn()
    ? 'Surveillance continue activée : à chaque mouvement/redimensionnement de l’écran ou du cadre, Waze se recadre dedans tout seul.'
    : 'Surveillance continue coupée (bouton « Contrôler le cadre » toujours là).');
   if (survOn()) surveiller('surveillance réactivée');
   safe(() => render());
   return true;
  }
  if (a === 'shizuku846:paquet') {
   safe(() => {
    const lien = document.createElement('a');
    lien.href = PAQUET;
    lien.download = 'accueil2008-8.46-shizuku.zip';
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
   });
   dire('Paquet 8.46 téléchargé (guide, commandes, intégration native, sha256 ' + SHA.slice(0, 12) + '…). Il n’est pas poussé : rien n’est publié tant que tu ne le dis pas.');
   return true;
  }
  if (a === 'shizuku846:diag') { copier(diagnosticTexte(), 'Diagnostic Shizuku copié : installé, démarré, autorisé, policy relue, Waze vs cadre.'); return true; }
  if (a === 'shizuku846:cmd:forcer') { copier(CMD.forcer, 'Commande copiée : cache la barre du haut pour Waze + accueil, Waze reste dans le cadre.'); return true; }
  if (a === 'shizuku846:cmd:waze') { copier(CMD.forcerWazeSeul, 'Commande copiée : barre du haut cachée pour Waze seul.'); return true; }
  if (a === 'shizuku846:cmd:verifier') { copier(CMD.verifier, 'Commande copiée : relit policy_control, le résultat doit montrer immersive.status.'); return true; }
  if (a === 'shizuku846:cmd:retour') { copier(CMD.retour, 'Commande de retour copiée : la barre du haut revient.'); return true; }
  if (a === 'shizuku846:cmd:pc') { copier(CMD.demarrerPc, 'Commande PC copiée : démarre Shizuku 13.6 par câble USB.'); return true; }
  if (a === 'shizuku846:cmd:pcancien') { copier(CMD.demarrerPcAncien, 'Ancienne commande PC copiée (Shizuku 13.5 et avant).'); return true; }
  if (a === 'shizuku846:cmd:grant') { copier(CMD.grant, 'Commande copiée : après ce pm grant unique, l’application écrit elle-même le réglage barre du haut.'); return true; }
  if (a === 'shizuku846:cmd:fenetres') { copier(CMD.fenetres, 'Commande diagnostic copiée : fenêtres Waze et barre du haut vues par le système.'); return true; }
  return false;
 };

 safe(() => {
  const act0 = window.act;
  if (typeof act0 === 'function' && !act0.__shizuku846) {
   const wrapped = function (a, long) {
    if (typeof a === 'string' && a.indexOf('shizuku846:') === 0) return actions(a);
    return act0.apply(this, arguments);
   };
   wrapped.__shizuku846 = true;
   window.act = wrapped;
  }
 });

 const page846 = (p) => {
  const ins = installe();
  const en = etatNatif();
  const gros = (act, txt, fond) => '<button data-act="' + act + '" style="flex:1 1 230px;min-height:72px;border-radius:14px;background:' + fond + ';color:#fff;font-size:21px;font-weight:900;padding:12px">' + txt + '</button>';
  const etatLigne = (ins === null
    ? 'Ici en aperçu, l’état réel se vérifiera sur ton autoradio.'
    : 'Shizuku sur le poste : ' + (ins ? 'installé ✓' : 'PAS installé — bouton rouge ci-dessous, officiel seulement'))
   + (en ? '<br>Service : ' + (en.serviceDemarre ? 'démarré ✓ (uid ' + (en.uid == null ? '?' : en.uid) + ')' : 'pas démarré')
     + ' · Accueil autorisé : ' + (en.autorise ? 'oui ✓' : 'non')
     + ' · policy_control : ' + (en.policy || '(vide)')
     : '<br>Pont natif 8.46 : pas encore dans l’APK installé (paquet prêt, pas poussé) — les commandes ci-dessous font déjà le travail via ADB/Shizuku.');
  return '<div style="background:#172554;border:3px solid #38bdf8;border-radius:18px;padding:18px;margin:0 0 16px">'
   + '<div style="font-size:25px;font-weight:900;line-height:1.25">⚡ Plan C n°2 : Shizuku — barre du haut cachée, Waze dans le cadre</div>'
   + '<div style="font-size:16px;line-height:1.5;margin:8px 0 14px">Comme tu l’as précisé : Shizuku cache <b>uniquement la barre de tâche du haut</b>. '
   + '<b>Waze reste dans son cadre, même taille, jamais en plein écran grand</b> (<b>immersive.status</b> seulement, jamais full), '
   + 'et le recadrage automatique le remet dans le cadre s’il grandit. ' + etatLigne + '</div>'
   + '<div style="display:flex;gap:12px;flex-wrap:wrap">'
   + gros('shizuku846:play', '1 · Installer Shizuku officiel', '#dc2626')
   + gros('shizuku846:ouvrir', '2 · Ouvrir / démarrer Shizuku', '#1d4ed8')
   + gros('shizuku846:forcer', '3 · Forcer barre du haut cachée', '#166534')
   + '</div></div>'
   + setRow(p, '1 · Installation officielle seulement',
      'Shizuku de RikkaApps (' + PK + '), éditeur Xingchen & Rikka. Depuis Google Play, le site officiel ' + SITE + ' ou GitHub officiel ' + GITHUB + ' (APK de la dernière release). Aucun autre site « Shizuku APK ».',
      chipBtn(p, 'shizuku846:play', 'Google Play officiel')
      + chipBtn(p, 'shizuku846:site', 'Site officiel')
      + chipBtn(p, 'shizuku846:github', 'GitHub officiel'))
   + setRow(p, '2 · Démarrage sans root — débogage sans fil (Android 11+)',
      'À l’arrêt, poste sur Wi-Fi : options développeur (7 touchers sur le numéro de build) › Débogage sans fil activé, « Toujours autoriser sur ce réseau » › dans Shizuku « Start via Wireless debugging » › Pairing › retour Débogage sans fil › « Associer avec un code » › taper le code à 6 chiffres dans la notification Shizuku (une seule fois) › retour Shizuku › Start › « Shizuku is running » en haut. Bloqué sur « Searching… » : éteindre/rallumer le débogage sans fil puis Start. Après un redémarrage complet du poste, Start est à refaire (l’association, non), sauf démarrage auto Wi-Fi de confiance Android 13+ si le poste le permet.',
      chipBtn(p, 'shizuku846:devoptions', 'Ouvrir options développeur')
      + chipBtn(p, 'shizuku846:ouvrir', 'Ouvrir Shizuku'))
   + setRow(p, '2 bis · Démarrage par PC + câble USB (tout Android)',
      'Débogage USB activé, poste branché, une commande : ' + CMD.demarrerPc + ' · Ancienne commande (Shizuku 13.5 et avant, peut échouer en 13.6) : ' + CMD.demarrerPcAncien,
      chipBtn(p, 'shizuku846:cmd:pc', 'Copier commande PC')
      + chipBtn(p, 'shizuku846:cmd:pcancien', 'Copier ancienne'))
   + setRow(p, '3 · Autorisation d’Accueil 2008 GT',
      'Shizuku démarré, la 8.46 native demandera l’autorisation (permission moe.shizuku.manager.permission.API_V23) : touche « Autoriser toujours », pas « une fois ». Vérifie ensuite dans Shizuku › applications autorisées : Accueil 2008 GT doit y être. Tant que la 8.46 n’est pas publiée, ce bouton ouvre Shizuku et la commande de l’étape 4 fait la même chose via ADB.',
      chipBtn(p, 'shizuku846:autoriser', 'Autoriser Accueil 2008 GT'))
   + setRow(p, '4 · Forcer : barre du haut cachée, Waze dans le cadre',
      'Écrit immersive.status pour Waze et l’accueil : le système cache la barre du haut dès que Waze s’ouvre, sans toucher à la taille de sa fenêtre. Jamais immersive.full, jamais plein écran grand. Si Waze grandit quand même, le recadrage le remet dans le cadre. ' + CMD.forcer,
      chipBtn(p, 'shizuku846:forcer', 'Forcer maintenant')
      + chipBtn(p, 'shizuku846:cmd:forcer', 'Copier la commande')
      + chipBtn(p, 'shizuku846:cmd:waze', 'Copier Waze seul')
      + chipBtn(p, 'shizuku846:recadrer', 'Contrôler le cadre'))
   + setRow(p, 'Surveillance continue du cadre (adaptation écran/cadre)',
      'Waze s’adapte en continu : bounds surveillés toutes les 500 ms et à chaque redimensionnement/rotation de l’écran. Cadre déplacé ou retaillé, ou Waze qui dépasse le cadre de plus de 8 px (restauré en grand par le poste) : recadrage immédiat dedans, relances, jamais vers l’écran entier. Adaptations cette session : ' + surv.adaptations + ' · écart actuel : ' + (surv.ecartActuel === null ? 'inconnu ici' : surv.ecartActuel + ' px') + (surv.derniere ? ' · dernière : ' + surv.derniere.raison : '') + '.',
      chipBtn(p, 'shizuku846:surveillance', survOn() ? 'Activée ✓' : 'Coupée', survOn())
      + chipBtn(p, 'shizuku846:recadrer', 'Contrôler le cadre'))
   + setRow(p, 'Diagnostic Shizuku / barre / cadre',
      'Copie tout : Shizuku installé, service démarré, autorisation, policy_control relu, service et bande 8.45, bounds réels de Waze contre le cadre, paquet et empreinte. Vérification manuelle : ' + CMD.verifier + ' (résultat attendu immersive.status=…). Si la valeur est bonne mais la barre visible, le firmware ignore le réglage : la bande 8.45 reste le relais, photographie cette page.',
      chipBtn(p, 'shizuku846:diag', 'Copier le diagnostic')
      + chipBtn(p, 'shizuku846:cmd:verifier', 'Copier vérifier')
      + chipBtn(p, 'shizuku846:cmd:fenetres', 'Copier fenêtres'))
   + setRow(p, 'Renfort une fois (optionnel)',
      'Après ce pm grant unique, l’application écrit elle-même le réglage barre du haut et active son service toute seule, même après redémarrage : ' + CMD.grant,
      chipBtn(p, 'shizuku846:cmd:grant', 'Copier le pm grant'))
   + setRow(p, 'Retour arrière',
      'La barre du haut revient, Waze et le cadre ne sont pas touchés : ' + CMD.retour + ' Désinstaller Shizuku ne modifie rien d’autre.',
      chipBtn(p, 'shizuku846:retour', 'Remettre la barre')
      + chipBtn(p, 'shizuku846:cmd:retour', 'Copier le retour'))
   + setRow(p, 'Paquet 8.46 — prêt, pas poussé',
      'Guide d’installation/démarrage/autorisation, commandes exactes, intégration native à coder dans le pont (API Shizuku, permission, provider, écriture immersive.status, contrôle des bounds, tests anti-plein-écran). sha256 ' + SHA.slice(0, 16) + '… Rien n’est poussé ni publié tant que tu ne le dis pas.',
      chipBtn(p, 'shizuku846:paquet', 'Télécharger le paquet 8.46'));
 };

 const NOM = '⚡ Plan C n°2 — Shizuku (barre du haut, Waze dans le cadre)';
 safe(() => {
  if (typeof SETCATS === 'undefined' || typeof setRow !== 'function') return;
  const c = SETCATS.find(x => x[0] === 'GPS et navigation');
  if (c && !c[1].some(su => su[0] === NOM)) c[1].splice(2, 0, [NOM, page846]);
  if (window.Settings796 && Settings796.ORDER) {
   for (const groupe of Settings796.ORDER) for (const rub of groupe) {
    if (rub.label === 'GPS et Waze' && !rub.pages.some(x => x[1] === NOM))
     rub.pages.splice(2, 0, ['GPS et navigation', NOM, 'Plan C n°2 — Shizuku']);
   }
  }
  if (window.Settings720) Settings720.index = null;
 });

 const bInfo = document.getElementById('infoShizuku846Open');
 if (bInfo) bInfo.addEventListener('click', () => {
  const info = document.getElementById('info830');
  if (info) info.classList.remove('on');
  safe(() => { tab = 'settings'; openSet('GPS et navigation', NOM); });
  safe(() => render());
 });

 window.Shizuku846 = { PK, SITE, GITHUB, PAQUET, SHA, CMD, NOM, installe, etatNatif, diagnosticTexte, surveiller, survOn, surv };
})();
