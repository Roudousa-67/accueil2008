/* 8.52 : réglages rapides drag doigt, emplacements vides, catalogue, formes façon iPhone, glisser depuis tout en haut
   vers le bas (sans la barre système cachée par overscan).
   Ronds activer/désactiver rapides : Bluetooth, Wi-Fi, mode avion,
   données 4G, localisation, Ne pas déranger, rotation auto, veille
   écran (+ lampe seulement si le poste a un flash, dit par le natif),
   luminosité + volume en grands curseurs verticaux, redémarrage avec
   confirmation. Tout passe par le pont natif GpsDock.quick850*
   (APIs publiques, shell Shizuku/root en secours) ; si le poste
   refuse, le message le dit honnêtement, rien n'est simulé.
   Fermeture : glisser vers le haut, toucher dehors, ou Fermer.
   Zone de prise 16 px tout en haut : onglets et cadre Waze non
   gênés ; quand Waze natif recouvre la droite, glisser depuis la
   gauche de l'écran. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const natif = () => safe(() => window.GpsDock || null, null);
 const parse = (s, d) => safe(() => (typeof s === 'string' ? JSON.parse(s) : s), d);
 let etat = { luminosite: 70, volume: 50, bluetooth: null, wifi: null, avion: null,
  donnees: null, localisation: null, dnd: null, rotation: null,
  lampe: null, partage: null, lampeDispo: false, natif: false, erreur: '' };
 let ouvert = false, confirmReboot = false, edition = false;
 const DEFAUT = ['bluetooth','wifi','avion','donnees','localisation','dnd','rotation','veille'];
 const profil = () => safe(() => localStorage.getItem('a08_profile') || '0', '0');
 const cle = () => 'a08_qr852_' + profil();
 const FORMES=['rond','pilule','carre','curseur'];
 const FORME_DEFAUT={bluetooth:'pilule',wifi:'pilule',avion:'rond',donnees:'rond',localisation:'carre',dnd:'rond',rotation:'carre',lampe:'rond',veille:'pilule',partage:'pilule',reglages:'carre',reboot:'pilule',luminosite:'curseur',volume:'curseur'};
 const normSlot=x=>!x?null:(typeof x==='string'?{k:x,forme:FORME_DEFAUT[x]||'rond'}:{k:x.k,forme:FORMES.includes(x.forme)?x.forme:(FORME_DEFAUT[x.k]||'rond')});
 let config = (() => { try { const c = JSON.parse(localStorage.getItem(cle()) || 'null');
   if (c && Array.isArray(c.ronds)) return { ronds: c.ronds.map(normSlot), taille: ['petit','normal','grand'].includes(c.taille) ? c.taille : 'normal', curseurs: c.curseurs !== false };
  } catch(e) {} return { ronds: DEFAUT.map(normSlot), taille: 'normal', curseurs: true }; })();
 const sauver = () => safe(() => localStorage.setItem(cle(), JSON.stringify(config)));
 const recharger = () => { try { const c = JSON.parse(localStorage.getItem(cle()) || 'null');
   config = c && Array.isArray(c.ronds) ? { ronds: c.ronds.map(normSlot), taille: c.taille || 'normal', curseurs: c.curseurs !== false }
     : { ronds: DEFAUT.map(normSlot), taille: 'normal', curseurs: true }; } catch(e) {} };

 const css = document.createElement('style');
 css.id = 'qr850css';
 css.textContent = [
  '#qr850edge{position:fixed;left:0;right:0;top:0;height:16px;z-index:9400;touch-action:none;cursor:grab}',
  '#qr850edge:after{content:"";position:absolute;left:50%;top:4px;width:64px;height:5px;margin-left:-32px;border-radius:3px;background:rgba(255,255,255,.38);box-shadow:0 1px 4px rgba(0,0,0,.45)}',
  '#qr850{position:fixed;inset:0;z-index:9500;display:none;font-family:Inter,system-ui,sans-serif}',
  '#qr850.on{display:block}',
  '#qr850fond{position:absolute;inset:0;background:rgba(4,8,16,.18);opacity:0;transition:opacity .22s}',
  '#qr850.on #qr850fond{opacity:1}',
  '#qr850sheet{position:absolute;left:50%;top:0;width:min(1020px,97vw);transform:translate(-50%,-106%);transition:transform .26s cubic-bezier(.2,.9,.25,1);background:linear-gradient(160deg,rgba(255,255,255,.22),rgba(255,255,255,.07) 42%,rgba(120,170,255,.10));color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.45);border-top:0;border-radius:0 0 34px 34px;box-shadow:0 24px 60px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.65),inset 0 -1px 0 rgba(255,255,255,.28),inset 1px 0 0 rgba(255,255,255,.22),inset -1px 0 0 rgba(255,255,255,.22);padding:16px 28px 12px;backdrop-filter:blur(28px) saturate(185%) brightness(1.08);-webkit-backdrop-filter:blur(28px) saturate(185%) brightness(1.08)}',
  '#qr850.on #qr850sheet{transform:translate(-50%,0)}',
  '.qr850titre{display:flex;align-items:center;justify-content:space-between;gap:16px}',
  '.qr850titre b{font-size:24px;letter-spacing:.2px}',
  '.qr850fermer{min-width:112px;height:46px;border-radius:23px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;font:700 17px Inter,system-ui,sans-serif}',
  '.qr850corps{display:flex;gap:26px;margin-top:14px}',
  '.qr850ronds{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:16px 8px;align-content:start}',
  '.qr850rond{background:none;border:0;color:#fff;font-family:Inter,system-ui,sans-serif;padding:0;display:flex;flex-direction:column;align-items:center;gap:7px;cursor:pointer}',
  '.qr850rond .cercle{width:88px;height:88px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,rgba(255,255,255,.30),rgba(255,255,255,.10));border:1px solid rgba(255,255,255,.38);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 8px 22px rgba(0,0,0,.22);backdrop-filter:blur(10px) saturate(160%);-webkit-backdrop-filter:blur(10px) saturate(160%);color:rgba(255,255,255,.85);transition:background .18s,color .18s,transform .12s}',
  '.qr850rond:active .cercle{transform:scale(.93)}',
  '.qr850rond .cercle svg{width:36px;height:36px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.18))}',
  '.qr850rond .nom{font-size:16px;font-weight:750;line-height:1.1;text-align:center}',
  '.qr850rond .st{font-size:13px;color:rgba(255,255,255,.62);line-height:1}',
  '.qr850rond .cercle{color:#fff;background:rgba(118,118,128,.42)}',
  '.qr850rond.actif[data-qr="partage"] .cercle{background:linear-gradient(155deg,#35e065,#28cd41)}.qr850rond.actif[data-qr="reglages"] .cercle{background:linear-gradient(155deg,#aeaeb2,#8e8e93)}.qr850rond.actif[data-qr="reboot"] .cercle{background:linear-gradient(155deg,#ff6961,#ff453a)}.qr850rond.actif[data-qr="luminosite"] .cercle{background:linear-gradient(155deg,#ffe620,#ffd60a)}.qr850rond.actif[data-qr="volume"] .cercle{background:linear-gradient(155deg,#ffb340,#ff9f0a)}',
  '.qr850rond.actif .st{color:rgba(255,255,255,.9)}',
  '.qr850rond.actif[data-qr="bluetooth"] .cercle{background:linear-gradient(155deg,#0a84ff,#007aff)}',
  '.qr850rond.actif[data-qr="wifi"] .cercle{background:linear-gradient(155deg,#0a84ff,#007aff)}',
  '.qr850rond.actif[data-qr="avion"] .cercle{background:linear-gradient(155deg,#ffb340,#ff9500)}',
  '.qr850rond.actif[data-qr="donnees"] .cercle{background:linear-gradient(155deg,#35e065,#30d158)}',
  '.qr850rond.actif[data-qr="localisation"] .cercle{background:linear-gradient(155deg,#da8fff,#bf5af2)}',
  '.qr850rond.actif[data-qr="dnd"] .cercle{background:linear-gradient(155deg,#7d7aff,#5e5ce6)}',
  '.qr850rond.actif[data-qr="rotation"] .cercle{background:linear-gradient(155deg,#ff6482,#ff375f)}',
  '.qr850rond.actif[data-qr="lampe"] .cercle{background:linear-gradient(155deg,#ffe620,#ffd60a)}',
  '.qr850rond.actif[data-qr="veille"] .cercle{background:linear-gradient(155deg,#7d7aff,#5e5ce6)}',
  '.qr850curseurs{display:flex;gap:18px}',
  '.qr850curseur{display:flex;flex-direction:column;align-items:center;gap:8px}',
  '.qr850curseur .pilule{position:relative;width:104px;height:252px;border-radius:52px;background:linear-gradient(160deg,rgba(255,255,255,.26),rgba(255,255,255,.10));border:1px solid rgba(255,255,255,.36);box-shadow:inset 0 1px 0 rgba(255,255,255,.5);overflow:hidden;touch-action:none;cursor:pointer}',
  '.qr850curseur .remplissage{position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:0 0 52px 52px}',
  '.qr850curseur .ic{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);line-height:0;color:#2b2f38;mix-blend-mode:normal}',
  '.qr850curseur .ic svg{width:34px;height:34px}',
  '.qr850curseur .nom{font-size:16px;font-weight:750}',
  '.qr850curseur .val{font-size:14px;color:rgba(255,255,255,.7)}',
  '.qr850bas{display:flex;gap:12px;margin-top:14px}',
  '.qr850btn{flex:1;height:54px;border-radius:27px;border:1px solid rgba(255,255,255,.38);background:linear-gradient(160deg,rgba(255,255,255,.24),rgba(255,255,255,.09));box-shadow:inset 0 1px 0 rgba(255,255,255,.5);backdrop-filter:blur(12px) saturate(160%);-webkit-backdrop-filter:blur(12px) saturate(160%);color:#fff;font:750 18px Inter,system-ui,sans-serif}',
  '.qr850btn .ic{display:inline-flex;vertical-align:-5px;margin-right:9px;line-height:0}',
  '.qr850btn .ic svg{width:24px;height:24px}',
  '.qr850btn.danger{background:linear-gradient(160deg,rgba(255,90,75,.82),rgba(180,35,24,.72));border-color:#ff6b5e}',
  '.qr850msg{min-height:21px;margin-top:8px;font-size:15px;color:#ffd60a;text-align:center}',
  '.qr850poignee{width:72px;height:6px;border-radius:3px;background:rgba(255,255,255,.4);margin:6px auto 0}',
  '.qr850rond{position:relative}',
  '.qr850editbar{display:none;gap:8px;flex-wrap:wrap;margin-top:12px}',
  '#qr850.edition .qr850editbar{display:flex}',
  '.qr850chip{border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.16);color:#fff;border-radius:999px;padding:9px 14px;font:700 15px Inter,system-ui,sans-serif}',
  '.qr850chip.sel{background:#0a84ff}',
  '.qr850moins{position:absolute;top:-7px;right:calc(50% - 52px);width:30px;height:30px;border-radius:50%;background:#ff453a;color:#fff;display:none;align-items:center;justify-content:center;font:800 20px Inter}',
  '#qr850.edition .qr850moins{display:flex}',
  '.qr850fleches{display:none;gap:6px}',
  '#qr850.edition .qr850fleches{display:flex}',
  '.qr850fleches span{width:38px;height:32px;border-radius:16px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:19px}',
  '#qr850.edition .qr850rond{animation:qrwig .28s ease-in-out infinite alternate}',
  '@keyframes qrwig{from{transform:rotate(-1.1deg)}to{transform:rotate(1.1deg)}}',
  '#qr850[data-taille=petit] .qr850rond .cercle{width:68px;height:68px}',
  '#qr850[data-taille=grand] .qr850rond .cercle{width:104px;height:104px}',
  '#qr850.sanscurseurs .qr850curseurs{display:none}',
  '.qr850rond.forme-pilule{grid-column:span 2}.qr850rond.forme-pilule .cercle{width:190px;border-radius:999px}',
  '.qr850rond.forme-carre .cercle{border-radius:28px}',
  '.qr850rond.forme-curseur .cercle{width:72px;height:150px;border-radius:999px;align-items:flex-end;padding-bottom:18px}',
  '.qr850vide .cercle{border:2px dashed rgba(255,255,255,.65);background:rgba(255,255,255,.06);font-size:42px}',
  '.qr850croix{position:absolute;top:-7px;right:calc(50% - 52px);width:30px;height:30px;border-radius:50%;background:#ff453a;color:#fff;display:none;align-items:center;justify-content:center;font:800 18px Inter;z-index:3}',
  '#qr850.edition .qr850croix{display:flex}.qr850forme{position:absolute;bottom:34px;right:calc(50% - 58px);background:rgba(0,0,0,.45);border-radius:999px;padding:4px 9px;font-size:12px;display:none;z-index:3}',
  '#qr850.edition .qr850forme{display:block}.qr850rond.drag{opacity:.35}.qr850rond.cible .cercle{outline:3px solid #fff}',
  '.qr850ghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%) scale(1.08);filter:drop-shadow(0 18px 28px rgba(0,0,0,.45))}',
  '.qr850catalogue{position:absolute;inset:54px 28px 18px;background:linear-gradient(160deg,rgba(255,255,255,.24),rgba(255,255,255,.08));backdrop-filter:blur(30px) saturate(185%);border:1px solid rgba(255,255,255,.45);border-radius:30px;padding:20px;display:none;overflow:auto}',
  '.qr850catalogue.on{display:block}.qr850catgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:14px}',
  '.qr850catitem{background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.35);border-radius:24px;color:#fff;padding:16px;font:750 16px Inter;display:flex;flex-direction:column;align-items:center;gap:8px}.qr850catitem svg{width:38px;height:38px}',
  '.qr850formes{display:flex;gap:7px;flex-wrap:wrap;justify-content:center}.qr850formes span{border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:5px 10px;font-size:13px}.qr850formes span.sel{background:#0a84ff}'
 ].join('\n');
 (document.head || document.documentElement).appendChild(css);

 // Icônes SVG inline : aucun glyphe/emoji absent des polices du
 // poste ne doit s'afficher en carré vide.
 const svg = (corps) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + corps + '</svg>';
 const IC = {
  // Glyphes blancs fins redessinés d'après Centre de contrôle iPhone /
  // proportions SF Symbols (wifi, personalhotspot, antenna.radiowaves,
  // airplane, location.fill, moon.fill, lock.rotation, flashlight.on.fill,
  // sun.max.fill, speaker.wave.3.fill, gearshape.fill, arrow.clockwise).
  // Aucune image Apple copiée : tracés SVG propres, trait fin régulier.
  bluetooth: svg('<path d="M7.2 6.2 16.8 17.8 12 21.4V2.6l4.8 3.6L7.2 17.8" fill="none" stroke="currentColor" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round"/>'),
  wifi: svg('<g fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round"><path d="M2.7 9.1a14.5 14.5 0 0 1 18.6 0"/><path d="M5.7 12.7a10 10 0 0 1 12.6 0"/><path d="M8.7 16.2a5.4 5.4 0 0 1 6.6 0"/></g><circle cx="12" cy="19.4" r="1.55" fill="currentColor" stroke="none"/>'),
  partage: svg('<g fill="none" stroke="currentColor" stroke-width="2.05" stroke-linecap="round"><path d="M10.2 13.8a4.6 4.6 0 0 0 6.5 0l2.4-2.4a4.6 4.6 0 1 0-6.5-6.5l-1.2 1.2"/><path d="M13.8 10.2a4.6 4.6 0 0 0-6.5 0l-2.4 2.4a4.6 4.6 0 1 0 6.5 6.5l1.2-1.2"/></g>'),
  avion: svg('<path d="M21.2 15.5v-1.7l-7.7-4.5V3.7a1.5 1.5 0 0 0-3 0v5.6L2.8 13.8v1.7l7.7-2.3v4.5l-2.2 1.4v1.4l3.7-1 3.7 1v-1.4l-2.2-1.4v-4.5z" fill="currentColor" stroke="none" transform="rotate(45 12 12)"/>'),
  donnees: svg('<circle cx="12" cy="10.2" r="1.7" fill="currentColor" stroke="none"/><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8.8 7a4.5 4.5 0 0 0 0 6.4M15.2 7a4.5 4.5 0 0 1 0 6.4M6.1 4.3a8.3 8.3 0 0 0 0 11.8M17.9 4.3a8.3 8.3 0 0 1 0 11.8"/></g><path d="M10.8 12.6 8.7 21h2.2l.8-3.7 1.6 3.7h2.3l-3.2-8.4z" fill="currentColor" stroke="none"/>'),
  localisation: svg('<path d="M20.7 3.5c.5-.5 1.4 0 1.2.8l-5.2 16.2c-.2.8-1.3.9-1.7.2l-2.9-5.3a1 1 0 0 0-.6-.5l-5.8-1.6c-.8-.2-.9-1.2-.2-1.7z" fill="currentColor" stroke="none"/>'),
  dnd: svg('<path d="M20.4 15.1A8.7 8.7 0 1 1 8.9 3.6c-.4-.1-.8.3-.6.7a7.2 7.2 0 0 0 11.4 9.8c.4.1.9-.4.7-1z" fill="currentColor" stroke="none"/>'),
  rotation: svg('<g fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 8.2A8.2 8.2 0 1 0 20.2 14"/><path d="M20.4 3.8v4.7h-4.7"/></g><rect x="9.1" y="11.2" width="5.8" height="4.5" rx="1.1" fill="currentColor" stroke="none"/><path d="M10.2 11.2V9.7a1.8 1.8 0 0 1 3.6 0v1.5" fill="none" stroke="currentColor" stroke-width="1.7"/>'),
  lampe: svg('<path d="M8.4 2.4h7.2c.5 0 .9.4 1 .9l.6 3.9c.1.6-.4 1.2-1 1.2H7.8c-.6 0-1.1-.6-1-1.2l.6-3.9c.1-.5.5-.9 1-.9zM9.5 9.8h5l-.7 9.8a1.8 1.8 0 0 1-3.6 0z" fill="currentColor" stroke="none"/><circle cx="12" cy="13.2" r="1.35" fill="rgba(0,0,0,.28)" stroke="none"/>'),
  veille: svg('<g fill="none" stroke="currentColor" stroke-width="2.05" stroke-linecap="round"><path d="M12 3v6.4"/><path d="M6.5 6.2a8 8 0 1 0 11 0"/></g>'),
  soleil: svg('<circle cx="12" cy="12" r="3.9" fill="currentColor" stroke="none"/><g stroke="currentColor" stroke-width="2.05" stroke-linecap="round"><path d="M12 2.4v2.3M12 19.3v2.3M2.4 12h2.3M19.3 12h2.3M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></g>'),
  luminosite: svg('<circle cx="12" cy="12" r="3.9" fill="currentColor" stroke="none"/><g stroke="currentColor" stroke-width="2.05" stroke-linecap="round"><path d="M12 2.4v2.3M12 19.3v2.3M2.4 12h2.3M19.3 12h2.3M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></g>'),
  volume: svg('<path d="M11.2 4.1c-.4-.3-1-.2-1.4.2L6.2 7.9H3.8A1.3 1.3 0 0 0 2.5 9.2v5.6c0 .7.6 1.3 1.3 1.3h2.4l3.6 3.6c.4.4 1 .5 1.4.2.3-.3.5-.7.5-1.1V5.2c0-.4-.2-.8-.5-1.1z" fill="currentColor" stroke="none"/><g fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"><path d="M15 9.4a3.9 3.9 0 0 1 0 5.2M17.5 7a7.3 7.3 0 0 1 0 10M19.9 4.7a10.6 10.6 0 0 1 0 14.6"/></g>'),
  reglages: svg('<path d="M19.1 13.4c.1-.5.1-1 0-1.5l1.9-1.4c.4-.3.5-.8.2-1.2l-1.8-3.1c-.2-.4-.8-.6-1.2-.4l-2.2.9c-.4-.3-.8-.5-1.3-.7l-.3-2.5c0-.5-.4-.8-.9-.8H9.9c-.5 0-.9.3-.9.8L8.7 5c-.5.2-.9.4-1.3.7l-2.2-.9c-.4-.2-1 0-1.2.4L2.2 7.3c-.3.4-.2.9.2 1.2l1.9 1.4c-.1.5-.1 1 0 1.5l-1.9 1.4c-.4.3-.5.8-.2 1.2l1.8 3.1c.2.4.8.6 1.2.4l2.2-.9c.4.3.8.5 1.3.7l.3 2.5c0 .5.4.8.9.8h3.6c.5 0 .9-.3.9-.8l.3-2.5c.5-.2.9-.4 1.3-.7l2.2.9c.4.2 1 0 1.2-.4l1.8-3.1c.3-.4.2-.9-.2-1.2zM12 15.3a3.3 3.3 0 1 1 0-6.6 3.3 3.3 0 0 1 0 6.6z" fill="currentColor" stroke="none" transform="translate(.9 0) scale(.92)"/>'),
  reboot: svg('<g fill="none" stroke="currentColor" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 12a8.2 8.2 0 1 1-2.4-5.8"/><path d="M20.5 2.9v4.6h-4.6"/></g>')
 };
 const RONDS = [
  ['bluetooth', 'Bluetooth'], ['wifi', 'Wi-Fi'], ['partage','Partage connexion'], ['avion', 'Mode avion'],
  ['donnees', 'Données 4G'], ['localisation', 'Localisation'],
  ['dnd', 'Ne pas déranger'], ['rotation', 'Rotation auto'],
  ['lampe', 'Lampe'], ['veille', 'Veille écran'], ['reglages','Tous réglages'], ['reboot','Redémarrer'], ['luminosite','Luminosité'], ['volume','Volume']
 ];

 const edge = document.createElement('div');
 edge.id = 'qr850edge';
 edge.setAttribute('aria-label', 'Glisser vers le bas : réglages rapides');
 const root = document.createElement('div');
 root.id = 'qr850';
 root.innerHTML =
  '<div id="qr850fond"></div><div id="qr850sheet" role="dialog" aria-label="Réglages rapides">'
  +  '<div class="qr850titre"><b>Réglages rapides</b><span style="display:flex;gap:8px"><button class="qr850fermer" data-qr="modifier">Modifier</button><button class="qr850fermer" data-qr="fermer">Fermer</button></span></div><div class="qr850editbar" data-qr-editbar></div>'
  + '<div class="qr850corps"><div class="qr850ronds">'
  + ''
  + '</div><div class="qr850curseurs">'
  + [['luminosite', 'Luminosité', IC.soleil], ['volume', 'Volume', IC.volume]].map(([k, nom, ic]) =>
    '<div class="qr850curseur"><div class="pilule" data-qr-pilule="' + k + '" role="slider" aria-label="' + nom + '">'
    + '<div class="remplissage" data-qr-remp="' + k + '"></div><span class="ic">' + ic + '</span></div>'
    + '<span class="nom">' + nom + '</span><span class="val" data-qr-val="' + k + '"></span></div>').join('')
  + '</div></div>'
  + '<div class="qr850bas"><button class="qr850btn" data-qr="reglages"><span class="ic">' + IC.reglages + '</span>Tous les réglages</button>'
  + '<button class="qr850btn danger" data-qr="reboot"><span class="ic">' + IC.reboot + '</span>Redémarrer le poste</button></div>'
  + '<div class="qr850msg" data-qr-msg></div><div class="qr850poignee"></div><div class="qr850catalogue" data-qr-catalogue></div></div>';

 function monter() {
  if (!document.body || document.getElementById('qr850')) return;
  document.body.appendChild(edge);
  document.body.appendChild(root);
  brancher();
 }
 const q = (s) => root.querySelector(s);

 function rendre() {
  root.classList.toggle('edition', edition);
  root.classList.toggle('sanscurseurs', !config.curseurs);
  root.dataset.taille = config.taille;
  const zone = q('.qr850ronds');
  if (zone) zone.innerHTML = config.ronds.map((slot,i) => {
   if (!slot) return '<button class="qr850rond qr850vide" data-qr-vide="' + i + '"><span class="cercle">+</span><span class="nom">Emplacement vide</span><span class="st">Toucher pour ajouter</span></button>';
   const k=slot.k, nom=(RONDS.find(r=>r[0]===k)||[k,k])[1];
   return '<button class="qr850rond forme-' + slot.forme + '" data-qr="' + k + '" data-qr-slot="' + i + '"><span class="qr850croix" data-qr-croix="' + i + '">×</span><span class="cercle">' + (IC[k]||IC.reglages) + '</span>'
    + '<span class="nom">' + nom + '</span><span class="st" data-qr-st="' + k + '">…</span><span class="qr850forme" data-qr-forme="' + i + '">' + slot.forme + '</span></button>'; }).join('');
  const bar = q('[data-qr-editbar]');
  if (bar) bar.innerHTML = edition ? '<span class="qr850chip">Glisser un rond pour le déplacer · × laisse un vide · toucher le vide pour le catalogue</span>' + ['petit','normal','grand'].map(t => '<button class="qr850chip' + (config.taille===t?' sel':'') + '" data-qr-taille="' + t + '">Taille ' + t + '</button>').join('')
    + '<button class="qr850chip' + (config.curseurs?' sel':'') + '" data-qr-curseurs>Luminosité/Volume</button>'
    + '<button class="qr850chip" data-qr-reset>Réinitialiser</button><button class="qr850chip sel" data-qr-termine>Terminé</button>' : '';
  const mod = q('[data-qr="modifier"]'); if (mod) mod.textContent = edition ? 'Terminé' : 'Modifier';
  RONDS.forEach(([k]) => {
   const b = q('[data-qr="' + k + '"]'), st = q('[data-qr-st="' + k + '"]');
   if (!b || !st) return;
   if (k === 'lampe') b.style.display = etat.lampeDispo ? '' : 'none';
   if (k === 'veille') { st.textContent = 'Éteindre l’écran'; b.classList.add('actif'); return; }
   if (k==='luminosite'||k==='volume') { st.textContent=Math.round(etat[k])+' %'; b.classList.add('actif'); return; }
   const v = etat[k];
   b.classList.toggle('actif', v === true);
   st.textContent = v === true ? 'Activé' : v === false ? 'Coupé' : 'Inconnu';
  });
  ['luminosite', 'volume'].forEach((k) => {
   const r = q('[data-qr-remp="' + k + '"]'), v = q('[data-qr-val="' + k + '"]');
   if (r) r.style.height = Math.max(0, Math.min(100, etat[k])) + '%';
   if (v) v.textContent = Math.round(etat[k]) + ' %';
  });
  const msg = q('[data-qr-msg]');
  if (msg) msg.textContent = etat.erreur || (etat.natif ? '' : 'Aperçu : les réglages du poste répondent sur l’autoradio.');
  const rb = q('[data-qr="reboot"]');
  if (rb) rb.innerHTML = '<span class="ic">' + IC.reboot + '</span>' + (confirmReboot ? 'Confirmer le redémarrage ?' : 'Redémarrer le poste');
 }

 function rafraichir() {
  const g = natif();
  const e = g && g.quick850Etat ? parse(safe(() => g.quick850Etat(), null), null) : null;
  if (e) etat = Object.assign({}, etat, e, { natif: true, erreur: e.erreur || '' });
  rendre();
 }

 function ouvrir() { recharger(); ouvert = true; confirmReboot = false; root.classList.add('on'); rafraichir(); }
 function fermer() { edition = false; ouvert = false; confirmReboot = false; root.classList.remove('on'); }

 function appel(methode, arg, arg2) {
  const g = natif();
  if (!g || !g[methode]) { etat.erreur = 'Pont du poste absent : rien n’a été changé.'; rendre(); return null; }
  const r = parse(safe(() => (arg === undefined ? g[methode]()
   : arg2 === undefined ? g[methode](arg) : g[methode](arg, arg2)), null), null);
  if (r && r.erreur) etat.erreur = r.erreur; else if (r) etat.erreur = '';
  if (r) etat = Object.assign({}, etat, r);
  rendre();
  setTimeout(rafraichir, 900);
  return r;
 }

 let catalogueSlot=null, catalogueForme=null;
 function rendreCatalogue(){ const c=q('[data-qr-catalogue]'); if(!c)return; c.classList.toggle('on',catalogueSlot!==null);
  if(catalogueSlot===null){c.innerHTML='';return;}
  c.innerHTML='<div class="qr850titre"><b>Choisir un raccourci</b><button class="qr850fermer" data-qr-cat-fermer>Fermer</button></div>'
   +'<div class="qr850formes" style="margin-top:12px">'+FORMES.map(f=>'<span data-qr-cat-forme="'+f+'" class="'+(catalogueForme===f?'sel':'')+'">'+f+'</span>').join('')+'</div>'
   +'<div class="qr850catgrid">'+RONDS.filter(([k])=>k!=='lampe'||etat.lampeDispo).map(([k,nom])=>'<button class="qr850catitem" data-qr-cat="'+k+'">'+(IC[k]||IC.reglages)+nom+'<small>forme conseillée : '+(FORME_DEFAUT[k]||'rond')+'</small></button>').join('')+'</div>'; }
 function brancher() {
  // Glisser depuis tout en haut (16 px) vers le bas : ouvre.
  let y0 = null;
  edge.addEventListener('pointerdown', (e) => { y0 = e.clientY; safe(() => edge.setPointerCapture(e.pointerId)); });
  edge.addEventListener('pointermove', (e) => { if (y0 !== null && e.clientY - y0 > 42) { y0 = null; ouvrir(); } });
  edge.addEventListener('pointerup', () => { y0 = null; });
  edge.addEventListener('pointercancel', () => { y0 = null; });
  // Fermer : toucher dehors, ou glisser le panneau vers le haut.
  q('#qr850fond').addEventListener('click', fermer);
  const sheet = q('#qr850sheet');
  let sy = null;
  let appuiLong = null;
  sheet.addEventListener('pointerdown', (e) => { sy = e.clientY;
   if (e.target.closest('.qr850rond')) appuiLong = setTimeout(() => { edition = true; rendre(); }, 650); });
  ['pointerup','pointercancel','pointermove'].forEach(ev => sheet.addEventListener(ev, () => { if (appuiLong) clearTimeout(appuiLong); }));
  sheet.addEventListener('pointermove', (e) => {
   if (sy !== null && sy - e.clientY > 70 && !e.target.closest('[data-qr],[data-qr-pilule]')) { sy = null; fermer(); }
  });
  sheet.addEventListener('pointerup', () => { sy = null; });
  // Drag doigt en édition : déplacer/échanger les emplacements.
  let drag=null;
  sheet.addEventListener('pointerdown', e=>{ if(!edition)return; const el=e.target.closest('[data-qr-slot]'); if(!el||e.target.closest('[data-qr-croix],[data-qr-forme]'))return;
   drag={i:+el.getAttribute('data-qr-slot'),x:e.clientX,y:e.clientY,el,ghost:null}; });
  sheet.addEventListener('pointermove', e=>{ if(!drag)return; if(!drag.ghost && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12){drag.ghost=drag.el.cloneNode(true);drag.ghost.className+=' qr850ghost';document.body.appendChild(drag.ghost);drag.el.classList.add('drag');}
   if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
    root.querySelectorAll('.cible').forEach(x=>x.classList.remove('cible'));
    const t=document.elementFromPoint(e.clientX,e.clientY); const cible=t&&t.closest?t.closest('[data-qr-slot],[data-qr-vide]'):null; if(cible)cible.classList.add('cible'); drag.cible=cible;} });
  const finDrag=()=>{ if(!drag)return; if(drag.ghost&&drag.cible){const j=+(drag.cible.getAttribute('data-qr-slot')??drag.cible.getAttribute('data-qr-vide'));
     [config.ronds[drag.i],config.ronds[j]]=[config.ronds[j],config.ronds[drag.i]]; sauver();}
   if(drag.ghost)drag.ghost.remove(); drag=null; rendre(); };
  sheet.addEventListener('pointerup',finDrag); sheet.addEventListener('pointercancel',finDrag);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ouvert) fermer(); });

  root.addEventListener('click', (e) => { if(e.target.closest('[data-qr-cat-fermer]')){catalogueSlot=null;rendreCatalogue();return;}
   const b = e.target.closest ? e.target.closest('[data-qr]') : null;
   if (!b) return;
   const vide=e.target.closest('[data-qr-vide]'), croix=e.target.closest('[data-qr-croix]'), forme=e.target.closest('[data-qr-forme]'), cat=e.target.closest('[data-qr-cat]'), catForme=e.target.closest('[data-qr-cat-forme]');
   if (croix) { config.ronds[+croix.getAttribute('data-qr-croix')]=null; sauver(); rendre(); return; }
   if (forme) { const i=+forme.getAttribute('data-qr-forme'); config.ronds[i].forme=FORMES[(FORMES.indexOf(config.ronds[i].forme)+1)%FORMES.length]; sauver(); rendre(); return; }
   if (vide) { catalogueSlot=+vide.getAttribute('data-qr-vide'); rendreCatalogue(); return; }
   if (catForme) { catalogueForme=catForme.getAttribute('data-qr-cat-forme'); rendreCatalogue(); return; }
   if (cat) { const k=cat.getAttribute('data-qr-cat'); config.ronds=config.ronds.map(x=>x&&x.k===k?null:x); config.ronds[catalogueSlot]={k,forme:catalogueForme||FORME_DEFAUT[k]||'rond'}; catalogueSlot=null; sauver(); rendre(); return; }
   const ta = e.target.closest('[data-qr-taille]');
   if (ta) { config.taille = ta.getAttribute('data-qr-taille'); sauver(); rendre(); return; }
   if (e.target.closest('[data-qr-curseurs]')) { config.curseurs = !config.curseurs; sauver(); rendre(); return; }
   if (e.target.closest('[data-qr-reset]')) { config = { ronds: DEFAUT.map(normSlot), taille:'normal', curseurs:true }; sauver(); rendre(); return; }
   if (e.target.closest('[data-qr-termine]')) { edition = false; sauver(); rendre(); return; }
   const k = b.getAttribute('data-qr');
   if (edition && k !== 'modifier' && k !== 'fermer') return;
   if (k === 'modifier') { edition = !edition; sauver(); rendre(); }
   else if (k === 'fermer') fermer();
   else if (k === 'veille') {
    etat.erreur = 'Veille demandée… touche l’écran ou le bouton marche pour rallumer.';
    rendre(); appel('quick850Veille');
   } else if (k === 'reglages') {
    fermer();
    if (!safe(() => { if (typeof openSettings === 'function') { openSettings(); return true; } return false; }, false)) {
     appel('quick850Ouvrir', 'reglages');
    }
   } else if (k === 'reboot') {
    if (!confirmReboot) { confirmReboot = true; etat.erreur = 'Le poste va redémarrer : touche encore pour confirmer, ou Fermer pour annuler.'; rendre(); }
    else { confirmReboot = false; etat.erreur = 'Redémarrage demandé…'; rendre(); appel('quick850Redemarrer'); }
   } else {
    // Ronds bascule : état inconnu = ouvrir le réglage Android.
    if (etat[k] === null || etat[k] === undefined) appel('quick850Ouvrir', k);
    else appel('quick850Bascule', k, !etat[k]);
   }
  });

  // Curseurs verticaux façon iPhone : glisser dans la pilule.
  root.querySelectorAll('[data-qr-pilule]').forEach((p) => {
   const k = p.getAttribute('data-qr-pilule');
   let actif = false, dernier = -1;
   const regler = (e) => {
    const r = p.getBoundingClientRect();
    let v = Math.round((1 - (e.clientY - r.top) / r.height) * 100);
    v = Math.max(k === 'luminosite' ? 5 : 0, Math.min(100, v));
    if (v === dernier) return;
    dernier = v; etat[k] = v; rendre();
    appel(k === 'luminosite' ? 'quick850Luminosite' : 'quick850Volume', v);
   };
   p.addEventListener('pointerdown', (e) => { actif = true; safe(() => p.setPointerCapture(e.pointerId)); regler(e); });
   p.addEventListener('pointermove', (e) => { if (actif) regler(e); });
   p.addEventListener('pointerup', () => { actif = false; dernier = -1; });
   p.addEventListener('pointercancel', () => { actif = false; dernier = -1; });
  });
 }

 if (document.body) monter();
 else document.addEventListener('DOMContentLoaded', monter);
 window.ReglagesRapides852 = { open: ouvrir, close: fermer, toggle: () => (ouvert ? fermer() : ouvrir()), isOpen: () => ouvert, refresh: rafraichir };
})();
