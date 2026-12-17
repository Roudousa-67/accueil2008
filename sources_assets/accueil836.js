/* 8.36 : demandes Roudousa sur l'Accueil.
   1. Barre du haut descendue un tout petit peu, du noir au-dessus,
      onglets Accueil / Route / Voiture / Loisirs / Outils centrés,
      heure et date poussées tout au bord, sur le côté.
   4-5. Pochette du lecteur encore plus grande (104 px), commandes
      décalées à droite, titre et chanteur toujours affichés en bas
      du lecteur, quelle que soit la source (Spotify, YouTube Music,
      radio de l'appli…) : si l'appli n'envoie pas le chanteur, le
      nom de l'appli / de la radio prend sa place, jamais de vide.
   6. Micro de l'assistant enlevé : bouton sur l'Accueil et page
      « Assistant vocal » dans les Paramètres. (Les petits micros
      de dictée dans les champs de recherche restent : ils servent
      à dicter une recherche, ce n'est pas l'assistant.)
   7. Étoile enlevée avec tout ce qui va avec : bouton « Mémoriser
      cet endroit » sur la route et vue « Mes endroits » dans
      Trajets › Voyages. Les endroits déjà mémorisés ne sont pas
      effacés des données, ils ne sont simplement plus affichés.
   Suite (demandes suivantes de Roudousa) :
   1. Batterie en haut : enlevée de la barre du haut (c'était la
      tension, 14,1 V, pas un pourcentage). Elle reste dans
      Réglages › Véhicule › Tension batterie.
   2. Le petit truc tout en haut à droite : c'est le bouton ℹ️
      d'informations de cette version d'essai ici (ce qui marche
      ici / sur l'autoradio). Juste avant l'heure, le petit
      engrenage-soleil, c'est les Paramètres. Expliqué dans le ℹ️.
   3. Le rond avec la voiture « Simulation » : enlevé de l'écran,
      option retirée (le panneau ne s'ouvre plus). Le fond d'essai
      invisible (position Strasbourg, 0 km/h) reste pour que
      l'Accueil s'affiche ici comme sur la capture.
   4. Égaliseur rouge en arrière-plan du lecteur : assombri et
      voile sombre derrière le titre et le chanteur, écriture
      blanche nette par-dessus, les barres dansent toujours
      derrière sans gêner la lecture.
   5. Barre de raccourcis de gauche (la languette « › » au bord) :
      dépliée une fois pour la capture, pour voir ce qu'il y a
      dedans ; Roudousa peut la replier avec la languette, son
      choix est ensuite respecté. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const st = document.createElement('style');
 st.id = 'accueil836css';
 st.textContent = [
  /* 1. Du noir au-dessus de la barre du haut, partout pareil :
     la barre descend d'environ 10 px, le contenu flexe dessous. */
  '#screen{padding-top:15px!important}',
  '#stage.r830-compact #screen{padding-top:12px!important}',
  '#stage.r830-large #screen{padding-top:16px!important}',
  '#stage .ov{padding-top:15px!important}',
  /* Le bouton « i » descend avec le reste de la barre. */
  '#info830btn{top:13px!important}',
  '#paysage830:has(#stage.r830-short) #info830btn{top:10px!important}',
  '#paysage830:has(#stage.r830-compact .ent830mark) #info830btn{top:10px!important}',
  /* Onglets centrés pour de vrai : les zones de gauche (profil +
     bonjour) et de droite (4G, heure, paramètres) prennent la même
     largeur, les onglets sont donc au centre de l'écran. */
  '#screen .hdr830{padding-right:48px!important}',
  '#screen .hdr830>*:nth-child(1){flex:1 1 0!important;min-width:0!important}',
  '#screen .hdr830>*:nth-child(2){flex:none!important}',
  '#screen .hdr830>*:nth-child(3){flex:1.18 1 0!important;min-width:0!important;justify-content:flex-end!important;gap:6px!important}',
  '#screen .hdr830>*:nth-child(3)>*{flex:none!important}',
  /* La loupe de recherche ne doit pas chevaucher le 4G : onglets et
     pastille réseau un tout petit peu resserrés, rien de plus petit
     à lire (les écritures gardent leur taille). */
  '#stage .hdr830-tab{padding:0 7px!important}',
  '#screen [data-k2="sys"]{padding:0 4px!important;gap:1px!important}',
  '#screen [data-k2="sys"] [data-act="sys:mobile"] svg{width:22px!important}',
  '#screen [data-k2="sys"] [data-act="sys:bt"]{width:30px!important}',
  '#screen [data-k2="sys"] [data-act="sys:wifi"]{width:32px!important}',
  '#screen .hdr830-gear{width:40px!important;height:40px!important}',
  /* Heure et date tout au bord, sur le côté : elles passent après
     le bouton paramètres, collées au bord droit (avant le « i »). */
  '#screen .hdr830 [data-bell816]{order:0!important}',
  '#screen .hdr830 [data-k2="sys"]{order:1!important}',
  '#screen .hdr830 .hdr830-gear{order:2!important}',
  '#screen .hdr830 .hdr830-clockbtn{order:3!important;margin-left:2px!important;text-align:right!important}',
  /* 4-5. Lecteur du bas : pochette encore plus grande, commandes
     décalées à droite, titre + chanteur en bas du lecteur. */
  '#screen .media730{min-height:124px!important;padding:9px 14px!important;grid-template-columns:auto minmax(0,1fr) 168px!important;gap:14px!important}',
  '#screen .media730 .cover730 button[data-act="mArt"],#screen button[data-act="mArt"][style*="64px"],#screen button[data-act="mArt"][style*="68px"],#screen button[data-act="mArt"][style*="72px"],#screen button[data-act="mArt"][style*="86px"]{width:104px!important;height:104px!important;border-radius:16px!important}',
  '#stage.r830-compact #screen .media730,#stage.r830-short #screen .media730{min-height:118px!important}',
  '#stage.r830-compact #screen .media730 .cover730 button[data-act="mArt"],#stage.r830-short #screen .media730 .cover730 button[data-act="mArt"]{width:88px!important;height:88px!important}',
  '#screen .media730 .cover730{align-self:center!important}',
  '#screen .media730 button[data-act="mArt"] svg{width:52px!important;height:52px!important}',
  '#screen .media730 .meta730{align-self:end!important;min-width:0!important;padding-bottom:3px!important}',
  '#screen .media730 .app730{font-size:12.5px!important}',
  '#screen .media730 .title730{font-size:20px!important;line-height:1.2!important}',
  '#screen .media730 .artist730{font-size:15.5px!important;margin:3px 0 8px!important}',
  '#screen .media730 .controls730{align-self:center!important;justify-self:end!important;width:168px!important}',
  /* Le lecteur compact du bas de l'Accueil (pochette 58 px d'origine) :
     pochette 88 px, titre + chanteur calés en bas, commandes
     décalées à droite. La classe est posée par le script ci-dessous
     sur la vraie carte du lecteur, quelle que soit sa disposition. */
  '#screen .lecteur836{min-height:0!important;padding:8px 14px!important;gap:14px!important;align-items:center!important}',
  '#screen .lecteur836>button[data-act="mArt"]{width:88px!important;height:88px!important;border-radius:14px!important;flex:none!important}',
  '#stage.r830-compact #screen .lecteur836>button[data-act="mArt"],#stage.r830-short #screen .lecteur836>button[data-act="mArt"]{width:76px!important;height:76px!important}',
  '#screen .lecteur836>button[data-act="mArt"] svg{width:44px!important;height:44px!important}',
  '#screen .lecteur836-meta{align-self:end!important;padding-bottom:4px!important;min-width:0!important}',
  '#screen .lecteur836-meta [data-k="mTitle"]{font-size:19px!important;line-height:1.2!important}',
  '#screen .lecteur836-meta [data-k="mArtist"]{font-size:15px!important}',
  '#screen .lecteur836-ctl{margin-left:auto!important;align-self:center!important}',
  /* 6-7. Micro assistant et étoile : plus jamais affichés, même si
     un ancien code les réinjecte après un affichage. */
  '#screen .asMic,#screen [data-star805],#screen [data-act="voy805:view:endroits"]{display:none!important}',
  /* 1. Batterie (tension 14,1 V) : plus dans la barre du haut. */
  '#screen [data-act="st47:volt"]{display:none!important}',
  /* 3. Rond voiture « Simulation » et son panneau : enlevés. */
  '#sim830{display:none!important}',
  /* 4. Égaliseur rouge : beaucoup plus sombre, et voile noir
     derrière titre + chanteur pour une écriture bien visible. */
  '.eqbg836{opacity:.5!important}',
  '.eqbg836 i{background:linear-gradient(180deg,rgba(224,49,43,.30),rgba(224,49,43,.05))!important}',
  '#screen .lecteur836-meta,#screen .media730 .meta730{position:relative!important;z-index:2!important;background:linear-gradient(90deg,rgba(8,8,12,.82),rgba(8,8,12,.62) 72%,rgba(8,8,12,0))!important;border-radius:12px!important;padding:7px 26px 7px 12px!important;text-shadow:0 1px 4px rgba(0,0,0,.9)!important}',
  '#screen .lecteur836-meta [data-k="mTitle"],#screen .media730 .title730{color:#fff!important;font-weight:800!important}',
  '#screen .lecteur836-meta [data-k="mArtist"],#screen .media730 .artist730{color:#e8e8ee!important}',
  '#screen .lecteur836-meta [data-k="mApp"],#screen .media730 .app730{color:#c9c9d4!important}',
  /* Barre de gauche dépliée : le lecteur se resserre, le titre doit
     rester entier (jamais « Titre du … ») : meta flexible, titre
     qui peut passer à la ligne, commandes resserrées. */
  '#screen .lecteur836{gap:10px!important;padding:8px 10px!important}',
  '#screen .lecteur836-meta{flex:1 1 auto!important;padding:7px 10px!important}',
  '#screen .lecteur836-meta [data-k="mTitle"]{font-size:17.5px!important;line-height:1.15!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}',
  '#screen .lecteur836-meta [data-k="mArtist"]{font-size:14.5px!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}',
  '#screen .lecteur836-ctl{gap:6px!important;flex:none!important}'
 ].join('\n');
 (document.head || document.documentElement).appendChild(st);

 /* 6. Micro assistant : éteint pour de bon + page Paramètres retirée. */
 safe(() => { if (typeof store !== 'undefined') store.set('asMic', false); });
 /* 1. Tension batterie : cachée en haut (reste dans les Réglages). */
 safe(() => { if (typeof store !== 'undefined') store.set('voltShow', false); });
 /* 5. Barre de raccourcis de gauche dépliée une fois pour voir ce
    qu'il y a dedans ; ensuite le choix de Roudousa (repliée ou non
    avec la languette) est respecté. */
 safe(() => {
  if (typeof store === 'undefined') return;
  if (!store.get('dockDeplie836', false)) {
   store.set('dockDeplie836', true);
   store.set('dockFold807', false);
   setTimeout(() => safe(() => { if (typeof render === 'function') render(); }), 60);
   setTimeout(() => safe(() => { if (typeof render === 'function') render(); }), 500);
  }
 });
 safe(() => {
  if (typeof SETCATS !== 'undefined') SETCATS.forEach(c => {
   c[1] = c[1].filter(s => !/^(assistant vocal|assistant)$/i.test(String(s[0]).trim()));
  });
  if (window.Settings796 && Settings796.ORDER) {
   for (let i = 0; i < Settings796.ORDER.length; i++)
    Settings796.ORDER[i] = Settings796.ORDER[i].filter(r => !/^assistant vocal$/i.test(String(r.label).trim()));
  }
  if (window.Settings720) Settings720.index = null;
 });
 /* 7. Étoile : la vue « Mes endroits » ne s'ouvre plus. */
 safe(() => {
  if (typeof store !== 'undefined' && store.get('voySub805', '') === 'endroits') store.set('voySub805', 'voyages');
  if (window.Voyage805 && Voyage805.S && Voyage805.S.view === 'endroits') Voyage805.S.view = 'voyages';
 });
 const act0 = window.act;
 if (typeof act0 === 'function') window.act = function (a, long) {
  if (typeof a === 'string') {
   if (a.indexOf('as:') === 0 || a === 'dz:mic' || a.indexOf('dz:mode:') === 0 || a.indexOf('dz:mus:') === 0) return;
   if (a.indexOf('pl805:') === 0) return;
   if (a === 'voy805:view:endroits') return act0.call(this, 'voy805:view:voyages', long);
  }
  return act0.apply(this, arguments);
 };
 /* Retire les boutons déjà posés (micro, étoile) à chaque passage. */
 const sweep = () => safe(() => {
  document.querySelectorAll('#screen .asMic, #screen [data-star805]').forEach(e => e.remove());
 });
 /* 5. Titre et chanteur toujours affichés en bas du lecteur,
    quelle que soit la source. On ne remplit que les vides :
    la radio (station + titre en cours) et l'appli de musique
    (titre + chanteur envoyés par Android) gardent la main. */
 const fillNow = () => safe(() => {
  const m = typeof media !== 'undefined' ? media : null;
  document.querySelectorAll('#screen [data-k="mTitle"]').forEach(t => {
   const card = t.closest('.media730') || t.parentElement;
   const art = card && card.querySelector('[data-k="mArtist"]');
   const app = card && card.querySelector('[data-k="mApp"]');
   if (!t.textContent.trim()) t.textContent = (m && m.title) || 'Aucune musique';
   if (art && !art.textContent.trim())
    art.textContent = (m && (m.artist || m.app)) || (app && app.textContent.trim() && t.textContent !== 'Aucune musique' ? app.textContent.trim() : 'Lance Spotify, YouTube Music ou une radio');
  });
 });
 /* Marque la vraie carte du lecteur (pochette + titre + lecture)
    pour la pochette plus grande, quelle que soit la disposition. */
 const markPlayer = () => safe(() => {
  document.querySelectorAll('#screen button[data-act="mArt"]').forEach(b => {
   const card = b.parentElement;
   if (!card || card.classList.contains('media730')) return;
   const title = card.querySelector('[data-k="mTitle"]');
   if (!title || !card.querySelector('[data-act="mPlay"]')) return;
   card.classList.add('lecteur836');
   if (title.parentElement) title.parentElement.classList.add('lecteur836-meta');
   const play = card.querySelector('[data-act="mPlay"]');
   if (play && play.parentElement && play.parentElement !== card) play.parentElement.classList.add('lecteur836-ctl');
  });
 });
 const tick = () => { sweep(); markPlayer(); fillNow(); };
 if (window.MutationObserver) {
  const mo = new MutationObserver(tick);
  const start = () => { const s = document.getElementById('screen'); if (s) mo.observe(s, { childList: true, subtree: true }); tick(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
 }
 setInterval(tick, 900); setTimeout(tick, 300); setTimeout(tick, 1200);
 window.Accueil836 = { sweep, fillNow };
})();
