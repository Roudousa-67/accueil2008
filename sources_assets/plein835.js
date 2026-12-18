/* 8.35 : tout remonte tout en haut et utilise toute la hauteur.
   Photo autoradio 8.34 (Dashcam) : le contenu s'arrêtait aux deux tiers
   de l'écran, grand vide noir en bas — les pages à hauteur fixe (caméra
   212 px, boutons en dessous) ne s'étiraient pas, et les marges du haut
   perdaient encore de la place.
   Ici : marges haut/bas minimales partout, scène recadrée exactement sur
   la fenêtre réelle (re-mesurée quand les barres Android se cachent ou
   reviennent, à la rotation et au retour dans l'application), contenu
   étiré jusqu'en bas sur toutes les pages (Accueil, onglets, mini-applis).
   La Dashcam elle-même est refaite dans dashcam833.js : boutons en haut,
   caméra sur toute la hauteur restante, alignée haut ET bas. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const st = document.createElement('style');
 st.id = 'plein835css';
 st.textContent = [
  'html,body{height:100%;height:100dvh;margin:0;padding:0}',
  /* 8.38 : ne plus forcer left/top à 0 — ecran837.js pose la scène dans
     la zone libre (marges de sécurité, réserve 72 px cadran Waze). */
  '#stage{margin:0!important}',
  /* Barre du haut collée en haut, écritures agrandies, séparation design
     (demande Roudousa, photo annotée en jaune sur la Dashcam : « rapproche
     du haut, agrandis les écritures d'en haut d'une ou deux tailles, colle
     bien pour ne pas perdre de place, séparation avec une ligne moderne,
     exactement la même chose dans toutes les pages »).
     - Marge du haut quasi supprimée (2 px) : la barre touche le haut.
     - Toutes les écritures du haut +1 à 2 tailles : bonjour, onglets,
       4G/Bluetooth/Wi-Fi, cloche, heure et date (CLK_SIZE dans v4.js),
       titres et boutons des barres de page (‹ Retour, Filtres, Dashcam,
       Télé, Stations, Autour de moi, Tram et bus, Voyages, Entretien).
     - Séparation moderne sous CHAQUE barre du haut, partout pareille :
       fine ligne dégradée qui s'estompe aux bords, rouge GT au centre.
     - Aucune place perdue : la hauteur gagnée en haut (marge + écarts
       resserrés) paie la ligne et les écritures plus grandes, le contenu
       commence au même endroit qu'avant, voire 2 à 4 px plus haut.
     Ajustement Roudousa (validation) : « pour l'Accueil c'est déjà mieux
     mais laisse quand même un petit espace pour qu'on voit la différence,
     agrandis aussi l'écriture de l'Accueil un tout petit peu, pas de
     l'espace mais un peu de noir, là c'est un peu trop collé, homogène
     et professionnel ». Donc : petite bande noire homogène partout —
     5 px au-dessus de la barre et 22 px de noir sous la ligne rouge (décollé encore un peu plus à sa demande, pour bien voir la différence)
     avant le contenu, exactement pareil sur toutes les pages (Accueil,
     onglets, mini-applis, Dashcam, fenêtres plein écran) ; le contenu
     flexe en dessous, rien n'est coupé. Et les écritures de l'Accueil
     un tout petit peu plus grandes (vitesse, météo, lieu, cadre GPS,
     noms du dock, bonjour et onglets +0,5 à 1). */
  '#screen{padding:5px 10px 6px!important}',
  '#stage.r830-compact #screen{padding:4px 8px 5px!important}',
  '#stage.r830-large #screen{padding:6px 14px 8px!important}',
  '#screen .hdr830,#screen .nav830-bar{margin-top:0!important}',
  '#screen .hdr830{align-items:center!important;min-height:52px;padding-right:50px!important;gap:5px!important}',
  '#screen .hdr830>*{min-width:0}',
  '#screen .hdr830-hello{flex:0 1 auto;min-width:0;max-width:345px!important;font-size:24px!important}',
  '#stage.r830-compact #screen .hdr830-hello{max-width:215px!important;font-size:20px!important}',
  '#stage.r830-narrow #screen .hdr830-hello{font-size:19px!important}',
  '#stage.r830-short .hdr830-hello{display:none!important}',
  '#stage.r830-short #screen .hdr830{padding-right:50px!important;min-height:48px}',
  '#screen .hdr830 [data-k="avatar"]{width:44px!important;height:44px!important;font-size:19px!important}',
  '#stage.r830-short #screen .hdr830 [data-k="avatar"]{width:40px!important;height:40px!important;font-size:18px!important}',
  '#screen [data-bell816]{margin-right:0!important;width:46px!important;height:44px!important;font-size:24px!important;flex:none}',
  '#screen [data-bell816]>span{font-size:14.5px!important;min-width:24px!important;height:24px!important}',
  '#stage .hdr830-tab{height:44px!important;padding:0 8px!important;font-size:18px!important}',
  '#stage.r830-compact #screen .hdr830-tab{height:40px!important;padding:0 9px!important;font-size:16.5px!important}',
  '#screen .hdr830-gear{width:44px!important;height:44px!important}',
  '#screen .hdr830-gear svg{width:25px!important;height:25px!important}',
  '#stage.r830-compact #screen .hdr830-gear{width:42px!important;height:42px!important}',
  '#screen [data-k2="sys"]{height:44px!important;padding:0 6px!important;gap:3px!important}',
  '#screen [data-k2="sys"] button{height:40px!important}',
  '#screen [data-k2="sys"] [data-act="sys:mobile"] span{font-size:12.5px!important}',
  '#screen [data-k2="sys"] [data-act="sys:mobile"] svg{width:26px!important;height:24px!important}',
  '#screen [data-k2="sys"] [data-act="sys:bt"]{width:36px!important}',
  '#screen [data-k2="sys"] [data-act="sys:bt"] svg{width:23px!important;height:23px!important}',
  '#screen [data-k2="sys"] [data-act="sys:wifi"]{width:38px!important}',
  '#screen [data-k2="sys"] [data-act="sys:wifi"] svg{width:25px!important;height:25px!important}',
  '#stage.r830-short #screen .hdr830-clockbtn [data-k="clk2"]{font-size:22px!important}',
  '#stage.r830-short #screen .hdr830-clockbtn [data-k="date2"]{font-size:13px!important}',
  /* La ligne de séparation, identique sous toutes les barres du haut. */
  '#screen .hdr830,#screen .nav830-bar,#screen .st830-head,#screen .am830-head,#screen .tb830-head,#screen .vy830-head,#screen .ent830-head,#stage .ovh{position:relative;padding-bottom:7px!important}',
  '#screen .hdr830::after,#screen .nav830-bar::after,#screen .st830-head::after,#screen .am830-head::after,#screen .tb830-head::after,#screen .vy830-head::after,#screen .ent830-head::after,#stage .ovh::after{content:"";position:absolute;left:2px;right:2px;bottom:0;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,rgba(150,155,170,.45) 16%,#e0312b 50%,rgba(150,155,170,.45) 84%,transparent);pointer-events:none}',
  /* Barres de page (mini-applis) : titre et boutons agrandis, même ligne. */
  '#screen .nav830-bar .nav830-title{font-size:23px!important}',
  '#screen .nav830-bar>button{font-size:17.5px!important}',
  '#stage.r830-compact #screen .nav830-bar .nav830-title{font-size:20px!important}',
  '#stage.r830-compact #screen .nav830-bar>button{font-size:16.5px!important}',
  '#screen .nav830-bar.dctop835{height:59px!important}',
  '#screen .nav830-bar.dctop835>button[data-act^="nav830:grp"]{font-size:18px!important}',
  '#screen .nav830-bar.dctop835>button[data-act="dc833:wifipop"]{font-size:17px!important}',
  '#screen .nav830-bar.dctop835>button[data-act="dc833:view:sd"]{font-size:20px!important}',
  '#screen .nav830-bar.dctop835>button[data-act="dc833:disconnect"],#screen .nav830-bar.dctop835>button[data-act="dc833:reconnect"],#screen .nav830-bar.dctop835>button[data-act="dc833:view:wifi"]{font-size:19px!important}',
  '#screen .nav830-bar.dctop835>button[data-act="dc833:view:sd"]~button[data-act="dc833:view:sd"]{font-size:16px!important}',
  '#stage.r830-compact #screen .nav830-bar.dctop835>button[data-act="dc833:view:sd"]{font-size:18px!important}',
  '#stage.r830-compact #screen .nav830-bar.dctop835>button[data-act="dc833:view:sd"]~button[data-act="dc833:view:sd"]{font-size:15px!important;padding:0 8px!important}',
  '#stage.r830-compact #screen .nav830-bar.dctop835{gap:5px!important}',
  '#stage.r830-compact #screen .nav830-bar.dctop835>button[data-act^="nav830:grp"]{padding:0 10px!important}',
  '#stage.r830-compact #screen .nav830-bar.dctop835>button[data-act="dc833:wifipop"]{font-size:15.5px!important;padding:7px 10px!important}',
  '#stage.r830-compact #screen .nav830-bar.dctop835>button[data-act="dc833:view:sd"]{padding:0 11px!important}',
  '#stage.r830-compact #screen .nav830-bar.dctop835>button[data-act="dc833:disconnect"],#stage.r830-compact #screen .nav830-bar.dctop835>button[data-act="dc833:reconnect"],#stage.r830-compact #screen .nav830-bar.dctop835>button[data-act="dc833:view:wifi"]{font-size:17.5px!important;padding:0 10px!important}',
  '#screen .nav830-bar.tvtop830 .nav830-title{font-size:24px!important}',
  '#stage.r830-compact #screen .nav830-bar.tvtop830 .nav830-title{font-size:21px!important}',
  /* Pages à barre propre (Stations, Autour de moi, Tram et bus, Voyages,
     Entretien) : exactement le même traitement, rien de plus petit. */
  '#screen .st830-head,#screen .am830-head,#screen .tb830-head,#screen .vy830-head{min-height:59px!important}',
  '#screen .ent830-head{height:59px!important;min-height:59px!important}',
  '#stage.r830-compact #screen .ent830-head{height:53px!important;min-height:53px!important}',
  '#screen .st830-title,#screen .am830-title,#screen .tb830-title,#screen .vy830-title,#screen .ent830-title{font-size:23px!important}',
  '#stage.r830-compact #screen .st830-title,#stage.r830-compact #screen .am830-title,#stage.r830-compact #screen .tb830-title,#stage.r830-compact #screen .vy830-title,#stage.r830-compact #screen .ent830-title{font-size:20px!important}',
  '#screen .st830-back,#screen .am830-back,#screen .tb830-back,#screen .vy830-back,#screen .ent830-back{font-size:18px!important}',
  '#stage.r830-compact #screen .st830-back,#stage.r830-compact #screen .am830-back,#stage.r830-compact #screen .tb830-back,#stage.r830-compact #screen .vy830-back,#stage.r830-compact #screen .ent830-back{font-size:17px!important}',
  '#screen .st830-filters,#screen .am830-filters,#screen .tb830-filters,#screen .ent830-filters{font-size:17px!important}',
  '#stage.r830-compact #screen .st830-filters,#stage.r830-compact #screen .am830-filters,#stage.r830-compact #screen .tb830-filters,#stage.r830-compact #screen .ent830-filters{font-size:16px!important}',
  '#screen .st830-sub{font-size:15px!important}',
  '#screen .st830-refresh{font-size:16px!important}',
  '#screen .vy830-tab{font-size:18.5px!important}',
  '#stage.r830-compact #screen .vy830-tab{font-size:17px!important}',
  '#screen .am830-searchwrap input,#screen .tb830-searchwrap input{font-size:20px!important}',
  '#stage.r830-compact #screen .am830-searchwrap input,#stage.r830-compact #screen .tb830-searchwrap input{font-size:18px!important}',
  '#screen .am830-search-ic,#screen .tb830-search-ic{font-size:22px!important}',
  /* Fenêtres plein écran (Applications, Réglages anciens) : même haut. */
  '#stage .ov{padding:7px 14px 10px!important}',
  '#stage .ovh{font-size:24px!important}',
  '#stage .ovh .close{font-size:16.5px!important;height:50px!important}',
  '#paysage830:has(#stage.r830-compact .ent830mark) #info830btn{top:2px!important}',
  /* Haut de la tuile route : vitesse à gauche, météo à droite, chacun dans
     sa zone avec une vraie marge du bord ; le trafic bloqué et le lieu à
     découvrir se rangent en dessous (road772 / visits772), jamais dessus. */
  '#screen .roadHud728{left:16px!important;right:16px!important;top:14px!important;gap:16px!important}',
  '#screen .roadSpeed728,#screen .roadWeather728{text-shadow:0 2px 8px rgba(0,0,0,.75),0 1px 3px rgba(0,0,0,.8)!important}',
  '#stage.r830-short .roadHud728{top:10px!important;left:12px!important;right:12px!important}',
  /* Message éphémère : centré au-dessus de la barre du bas, dans les bords. */
  '#toast{bottom:150px!important;max-width:min(92%,820px);text-align:center;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.45)}',
  /* La bande noire sous la barre du haut : 22 px partout pareil (décollée
     encore un peu plus à la demande de Roudousa, pour bien voir la
     différence, homogène et pro), Accueil, onglets et mini-applis.
     Écrans bas/compacts : 18 px, même différence visible sans manger
     la hauteur utile. */
  '#screen>div{gap:22px!important}',
  '#screen div:has(>.nav830-bar){gap:22px!important}',
  '#screen div:has(>.st830-head),#screen div:has(>.am830-head),#screen div:has(>.tb830-head),#screen div:has(>.vy830-head),#screen div:has(>.ent830-head){gap:22px!important}',
  '#stage.r830-compact #screen>div,#stage.r830-short #screen>div{gap:18px!important}',
  '#stage.r830-compact #screen div:has(>.nav830-bar),#stage.r830-short #screen div:has(>.nav830-bar){gap:18px!important}',
  /* Pochette de l'album plus grande dans le lecteur du bas de l'Accueil
     (64/68/72/86 px -> 94 px ; 78 px sur écran compact/bas). */
  '#screen button[data-act="mArt"][style*="72px"],#screen button[data-act="mArt"][style*="64px"],#screen button[data-act="mArt"][style*="68px"],#screen button[data-act="mArt"][style*="86px"]{width:94px!important;height:94px!important;border-radius:14px!important}',
  '#stage.r830-compact #screen button[data-act="mArt"][style*="72px"],#stage.r830-compact #screen button[data-act="mArt"][style*="64px"],#stage.r830-short #screen button[data-act="mArt"][style*="72px"],#stage.r830-short #screen button[data-act="mArt"][style*="64px"],#stage.r830-compact #screen button[data-act="mArt"][style*="68px"],#stage.r830-short #screen button[data-act="mArt"][style*="68px"],#stage.r830-compact #screen button[data-act="mArt"][style*="86px"],#stage.r830-short #screen button[data-act="mArt"][style*="86px"]{width:78px!important;height:78px!important}',
  '#screen button[data-act="mArt"] svg{width:42px;height:42px}',
  /* Le petit égaliseur rouge n'est plus posé en petit sur le titre : il
     passe en arrière-plan, en grand, sur toute la longueur de la carte
     musique du bas (couche .eqbg836 injectée plus bas, derrière le
     texte et les boutons, qui restent nets et touchables). */
  '#screen .eq758{display:none!important}',
  '.eqbg836{position:absolute;inset:0;z-index:0;display:flex;align-items:flex-end;gap:5px;padding:10px 14px;pointer-events:none;overflow:hidden;border-radius:inherit}',
  '.eqbg836 i{flex:1;min-width:3px;border-radius:4px 4px 0 0;background:linear-gradient(180deg,rgba(224,49,43,.5),rgba(224,49,43,.08));transform-origin:bottom;transform:scaleY(.35)}',
  '.eqbg836.on836 i{animation:eqbg836 1.1s ease-in-out infinite alternate}',
  '@keyframes eqbg836{from{transform:scaleY(.22)}to{transform:scaleY(1)}}',
  '@media (prefers-reduced-motion:reduce){.eqbg836.on836 i{animation:none!important}}',
  /* Écritures de l'Accueil un tout petit peu plus grandes. */
  '#screen .speed728{font-size:68px!important}',
  '#screen .unit728{font-size:19.5px!important}',
  '#screen .weatherCity728{font-size:18.5px!important}',
  '#screen .weatherTemp728 [data-k="wTemp"]{font-size:49px!important}',
  '#screen .weatherMin728{font-size:15px!important}',
  '#screen .visits772-copy b{font-size:14px!important}',
  '#screen .visits772-copy small{font-size:11.5px!important}',
  '#screen .gpsbox>div:nth-child(2){font-size:19.5px!important}',
  '#screen .gpsbox>div:nth-child(3){font-size:14px!important}',
  '#screen .gpsbox button{font-size:15px!important}',
  '#screen .dock830-btn{font-size:13.5px!important}',
  '#screen>*{height:100%;max-height:100%;min-height:0}',
  /* Les zones défilantes des mini-applis prennent toute la hauteur restante
     au lieu de s'arrêter au contenu (le vide noir de la photo). */
  '#screen .scroll{min-height:0}',
  '#screen>div>div:has(>.scroll){min-height:0}',
  /* Onglets (Route / Voiture / Loisirs / Outils) : les tuiles partent du
     haut et s'étirent jusqu'en bas, plus de vide sous la dernière rangée. */
  '.nav830-scroll{display:flex;flex-direction:column;flex:1;height:100%!important;min-height:0;padding:0 2px 2px!important}',
  '#screen div:has(>.nav830-scroll){height:100%;min-height:0;display:flex;flex-direction:column}',
  '#stage .nav830-tiles{flex:1!important;min-height:0;align-content:stretch!important;align-items:stretch!important;grid-auto-rows:minmax(0,1fr)!important}',
  '#stage .nav830-tiles-fun{align-items:stretch!important}',
  '#stage .nav830-tile-ic{font-size:64px!important}',
  '#stage .nav830-tile-name{font-size:30px!important}',
  '#stage .nav830-tile-sub{font-size:18px!important}',
  '#stage .nav830-tiles .nav830-tile{height:auto!important;max-height:none!important;min-height:0!important;align-self:stretch!important;justify-content:center!important;gap:18px!important}',
  /* Dashcam : la page remplit la zone, la caméra prend le reste. */
  '#screen .scroll:has(>[data-dc835]){display:flex;flex-direction:column;flex:1;height:100%!important;min-height:0;overflow:hidden!important;padding:0 2px!important}',
  '#screen div:has(>.scroll>[data-dc835]){height:100%;min-height:0;display:flex;flex-direction:column}',
  '#screen div:has(>div>.scroll>[data-dc835]){height:100%;min-height:0}',
  '[data-dc835]{flex:1;min-height:0;height:100%}',
  '[data-dc835] [data-dc833wrap]{min-height:0}',
  '@media (prefers-reduced-motion:reduce){[data-dc835pop]{animation:none!important}}'
 ].join('\n');
 (document.head || document.documentElement).appendChild(st);

 /* Recadrage exact 8.38 : la scène entière tient dans la zone libre,
    à échelle uniforme (jamais étirée en X/Y séparés, jamais rognée).
    ecran837.js est l'autorité (marges de sécurité, réserve cadran
    Waze, plafond fenêtre native) : on respecte sa pose au lieu de
    l'écraser — l'ancien exact() remettait left/top à 0 et étirait la
    scène sur toute la hauteur, ce qui annulait la réserve du haut et
    poussait le bas hors de l'écran sur le ROCO 1280×720. */
 let lastKey = '';
 const exact = () => safe(() => {
  const stage = document.getElementById('stage');
  if (!stage || !window.__logical830) return;
  const W = window.innerWidth, H = window.innerHeight;
  const LW = window.__logical830.w, LH = window.__logical830.h;
  if (!W || !H || !LW || !LH) return;
  const e = window.__ecran837;
  if (e && e.s) {
   const left = e.insets.left + Math.max(0, (e.libreW - LW * e.s) / 2);
   const top = e.insets.top + Math.max(0, (e.libreH - LH * e.s) / 2);
   stage.style.left = left + 'px'; stage.style.top = top + 'px';
   stage.style.transformOrigin = '0 0';
   stage.style.transform = 'scale(' + e.s + ')';
   window.__plein835 = { W, H, LW, LH, sx: e.s, sy: e.s, left, top };
   return;
  }
  const s = window.__logical830.s || Math.min(W / LW, H / LH);
  const left = Math.max(0, (W - LW * s) / 2), top = Math.max(0, (H - LH * s) / 2);
  stage.style.left = left + 'px'; stage.style.top = top + 'px';
  stage.style.transformOrigin = '0 0';
  stage.style.transform = 'scale(' + s + ')';
  window.__plein835 = { W, H, LW, LH, sx: s, sy: s, left, top };
 }, null);
 const refit = () => safe(() => {
  const key = window.innerWidth + 'x' + window.innerHeight;
  if (typeof fit === 'function') fit();
  exact();
  if (key !== lastKey) { lastKey = key; setTimeout(exact, 60); setTimeout(exact, 350); }
 }, null);
 const fit0 = window.fit;
 if (typeof fit0 === 'function' && !fit0.__plein835) {
  const wrapped = function () { const r = fit0.apply(this, arguments); exact(); return r; };
  wrapped.__plein835 = true;
  window.fit = wrapped;
 }
 window.addEventListener('resize', refit);
 window.addEventListener('orientationchange', () => setTimeout(refit, 120));
 window.addEventListener('focus', () => setTimeout(refit, 120));
 window.addEventListener('pageshow', () => setTimeout(refit, 120));
 document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(refit, 120); });
 if (window.visualViewport) window.visualViewport.addEventListener('resize', refit);
 refit(); setTimeout(refit, 400); setTimeout(refit, 1200);

 /* Étirement mesuré : les parents des pages (cadres, zones défilantes)
    n'ont pas toujours de hauteur définie, donc height:100% s'écrase au
    contenu — c'est exactement le vide noir de la photo. On mesure la
    place réelle entre le haut de la zone et le bas de l'écran (ou le
    haut de la barre d'applis si elle est en dessous) et on la donne à
    la zone : tuiles Loisirs et caméra Dashcam remplissent jusqu'en bas. */
 let stretchTimer = null;
 const stretch = () => safe(() => {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const sr = stage.getBoundingClientRect();
  const sy = (window.__plein835 && window.__plein835.sy) || (sr.height / (stage.offsetHeight || sr.height)) || 1;
  const dock = document.querySelector('#screen .dock830');
  const dr = dock && dock.offsetParent !== null ? dock.getBoundingClientRect() : null;
  document.querySelectorAll('.nav830-scroll, #screen .scroll:has(>[data-dc835])').forEach(el => {
   const r = el.getBoundingClientRect();
   let limit = sr.bottom - 6 * sy;
   if (dr && dr.top > r.top + 40 && dr.height > 0) limit = Math.min(limit, dr.top - 8 * sy);
   const h = Math.max(120, Math.round((limit - r.top) / sy));
   if (Math.abs((parseFloat(el.style.height) || 0) - h) > 2) el.style.setProperty('height', h + 'px', 'important');
   el.dataset.plein835h = h;
  });
 }, null);
 const stretchSoon = () => { clearTimeout(stretchTimer); stretchTimer = setTimeout(stretch, 30); };
 if (window.MutationObserver) {
  const mo = new MutationObserver(stretchSoon);
  const startMo = () => { const s = document.getElementById('screen'); if (s) mo.observe(s, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startMo); else startMo();
 }
 window.addEventListener('resize', stretchSoon);
 setInterval(stretch, 700);
 setTimeout(stretch, 100); setTimeout(stretch, 600);
 /* Égaliseur en arrière-plan de la carte musique du bas, en grand sur
    toute sa longueur : barres rouges translucides derrière pochette,
    titre et boutons (z-index 0, le contenu passe au-dessus). Animé
    seulement pendant la lecture (même signal que l'ancien petit
    égaliseur : .eq758.on758, ou media.playing). */
 const eqBg = () => safe(() => {
  const playing = !!document.querySelector('#screen .eq758.on758') ||
    safe(() => typeof media !== 'undefined' && media && media.playing, false);
  document.querySelectorAll('#screen [data-k="mTitle"]').forEach(t => {
   let card = t;
   while (card && card.id !== 'screen' &&
          !(card.querySelector && card.querySelector('[data-act="mPlay"]') &&
            card.querySelector('[data-act="mArt"]'))) card = card.parentElement;
   if (!card || card.id === 'screen') return;
   if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
   card.style.overflow = 'hidden';
   let bg = card.querySelector(':scope > .eqbg836');
   if (!bg) {
    bg = document.createElement('div');
    bg.className = 'eqbg836'; bg.setAttribute('aria-hidden', 'true');
    let bars = '';
    for (let i = 0; i < 42; i++) {
     const h = 34 + Math.round(58 * Math.abs(Math.sin(i * 1.7)) * (0.55 + 0.45 * Math.sin(i * 0.6 + 1)));
     bars += '<i style="height:' + h + '%;animation-delay:-' + ((i * 137) % 1100) + 'ms;animation-duration:' + (750 + (i * 53) % 650) + 'ms"></i>';
    }
    bg.innerHTML = bars;
    card.insertBefore(bg, card.firstChild);
    Array.prototype.forEach.call(card.children, c => {
     if (c !== bg && getComputedStyle(c).position === 'static') { c.style.position = 'relative'; c.style.zIndex = '1'; }
    });
   }
   bg.classList.toggle('on836', !!playing);
  });
 }, null);
 if (window.MutationObserver) {
  const moEq = new MutationObserver(() => eqBg());
  const startEq = () => { const sc = document.getElementById('screen'); if (sc) moEq.observe(sc, { childList: true, subtree: true }); eqBg(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startEq); else startEq();
 }
 setInterval(eqBg, 900); setTimeout(eqBg, 300); setTimeout(eqBg, 1000);
 window.Plein835 = { refit, exact, stretch, eqBg, info: () => window.__plein835 || null };
})();
