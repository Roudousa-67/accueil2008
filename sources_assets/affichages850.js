/* 8.50 — Route affichage 4 « Stations héros » DÉFINITIF (choix Roudousa)
   + Voiture affichage 2 « Voiture héros » DÉFINITIF (choix Roudousa :
   « 2 »). Les 5 affichages restent testables en comparateur.
   Route : grande photo Stations à gauche, les 3 stations les moins
   chères (nom, vrai logo de l'enseigne SANS fond, prix, distance —
   vraies stations de la page Stations quand elles sont chargées,
   sinon exemples annoncés), Autour de moi / Tram et bus / Voyages
   en lignes photo à droite. Tuiles = vraies pages (nav830:open).
   Voiture : l'affichage 2 est la page Voiture définitive
   (voiturePage, tuiles = vraies pages nav830:open) ; comparateur
   plein écran numéroté 1 à 5 toujours testable, vraies captures
   (#voiture-vrai-1 à 5), fermer ramène à la page Voiture (n°2).
   Chiffres Voiture et chiffres de droite Route = exemples de
   placement annoncés dans le bandeau / la pastille. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  /* Styles de base .rv-* embarqués : le paquet autoradio n'a pas
     le CSS de l'aperçu, affichages850 doit être autonome. */
  var cssBase = '.rv-screen{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;background:radial-gradient(1200px 500px at 85% -10%,#2a0d10 0%,#05070b 55%);color:#f2f2f4;font-family:Inter,system-ui,sans-serif;padding:20px 28px;display:flex;flex-direction:column;gap:12px;overflow:hidden}'
    + '.rv-head{display:flex;align-items:center;gap:14px;height:58px;flex:none;border-bottom:3px solid #dc2626;padding-bottom:12px}'
    + '.rv-avatar{width:54px;height:54px;border-radius:50%;background:#dc2626;color:#fff;font-size:27px;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none}'
    + '.rv-hello{font-size:29px;font-weight:800;white-space:nowrap}'
    + '.rv-tabs{display:flex;gap:9px;margin:0 auto}'
    + '.rv-tab{height:50px;padding:0 23px;border-radius:13px;background:#171a21;color:#c9ccd4;font-size:20px;font-weight:700}'
    + '.rv-tab.on{background:#fff;color:#05070b}'
    + '.rv-clock{text-align:right;flex:none;min-width:150px}'
    + '.rv-clock b{display:block;font-family:Rajdhani,Inter,sans-serif;font-size:36px;line-height:.95;font-weight:700}'
    + '.rv-clock span{display:block;font-size:14px;color:#9a9ba3;margin-top:2px}'
    + '.rv-banner{flex:none;display:flex;align-items:center;gap:14px;background:linear-gradient(90deg,#2a0d10,#14151a);border:1px solid #dc262688;border-radius:16px;padding:9px 18px;min-height:64px}'
    + '.rv-bnum{width:52px;height:40px;border-radius:999px;background:#dc2626;color:#fff;font-family:Rajdhani,Inter,sans-serif;font-size:26px;font-weight:700;display:flex;align-items:center;justify-content:center;flex:none}'
    + '.rv-btxt{flex:1;min-width:0}'
    + '.rv-btxt b{display:block;font-size:26px;line-height:1.12}'
    + '.rv-btxt span{display:block;font-size:17px;color:#c9ccd4;margin-top:1px}'
    + '.rv-bpill{background:#2a2006;color:#facc15;border-radius:999px;padding:8px 16px;font-size:15px;font-weight:800;white-space:nowrap}'
    + '.rv-body{flex:1;min-height:0}'
    + '.rv-tile{position:relative;border:1px solid #ffffff2e;border-radius:24px;padding:0;text-align:left;color:#f2f2f4;display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%;overflow:hidden;background:#14151a;box-shadow:0 18px 40px #000a}'
    + '.rv-tile.hit{box-shadow:0 0 0 4px #fff inset}'
    + '.rv-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
    + '.rv-shade{position:absolute;inset:0;background:linear-gradient(180deg,#05070b22 30%,#05070bd9 72%,#05070bf2 100%)}'
    + '.rv-shade-l{background:linear-gradient(90deg,#05070bf0 0%,#05070bb8 55%,#05070b33 100%)}'
    + '.rv-in{position:relative;z-index:2;display:flex;flex-direction:column;height:100%;padding:22px;min-height:0}'
    + '.rv-top{display:flex;align-items:center;gap:12px}'
    + '.rv-ic{width:58px;height:58px;display:flex;align-items:center;justify-content:center;font-size:46px;line-height:1;flex:none;background:transparent!important;box-shadow:none;filter:drop-shadow(0 3px 10px #000c)}'
    + '.rv-chev{margin-left:auto;width:46px;height:46px;border-radius:50%;background:#ffffff1f;backdrop-filter:blur(6px);color:#fff;font-size:32px;font-weight:800;display:flex;align-items:center;justify-content:center;line-height:1;flex:none}'
    + '.rv-name{font-weight:800;line-height:1.08;text-shadow:0 2px 14px #000c}'
    + '.rv-lab{color:#e7e8ec;font-weight:600;text-shadow:0 1px 8px #000}'
    + '.rv-big{font-family:Rajdhani,Inter,sans-serif;font-weight:700;line-height:.92;letter-spacing:.5px;text-shadow:0 3px 18px #000d;white-space:nowrap}'
    + '.rv-big small{font-size:.42em;font-weight:600;color:#e7e8ec}'
    + '.rv-det{color:#d7d7de;font-weight:600;text-shadow:0 1px 8px #000}'
    + '.rv-lines{display:flex;gap:8px;flex-wrap:wrap}'
    + '.rv-line{background:#05070ba6;backdrop-filter:blur(6px);border:1px solid #ffffff2e;border-radius:999px;padding:7px 14px;font-size:16px;font-weight:700;color:#f2f2f4;white-space:nowrap}'
    + '.rv-line b{color:#fff}'
    + '.rv-open{height:52px;border-radius:999px;color:#fff;font-size:20px;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 10px 26px #0009}'
    + '.rv-accent{width:54px;height:6px;border-radius:99px;flex:none}'
    + '.rv-l1{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;height:100%}'
    + '.rv-l1 .rv-in{justify-content:flex-end;gap:7px}'
    + '.rv-l1 .rv-top{position:absolute;top:20px;left:20px;right:20px}'
    + '.rv-l1 .rv-name{font-size:34px}'
    + '.rv-l1 .rv-lab{font-size:18px}'
    + '.rv-l1 .rv-big{font-size:66px}'
    + '.rv-l1 .rv-det{font-size:17px}'
    + '.rv-l1 .rv-line{font-size:15px;padding:6px 11px}'
    + '.rv-l2{position:relative;height:100%;border-radius:24px;overflow:hidden;border:1px solid #ffffff2e;box-shadow:0 18px 40px #000a}'
    + '.rv-l2 .rv-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
    + '.rv-l2 .rv-bgshade{position:absolute;inset:0;background:linear-gradient(90deg,#05070bd9 0%,#05070b66 42%,#05070b26 100%)}'
    + '.rv-l2 .rv-grid{position:relative;z-index:2;display:grid;grid-template-columns:minmax(0,.82fr) minmax(0,1.35fr);gap:18px;height:100%;padding:24px}'
    + '.rv-l2 .rv-hero{display:flex;flex-direction:column;justify-content:flex-end;gap:8px;padding:6px 4px}'
    + '.rv-l2 .rv-hero .rv-name{font-size:46px}'
    + '.rv-l2 .rv-hero .rv-det{font-size:20px;line-height:1.35}'
    + '.rv-l2 .rv-side{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:14px;min-height:0}'
    + '.rv-l2 .rv-tile{border-radius:20px}'
    + '.rv-l2 .rv-in{padding:16px 18px;justify-content:flex-end;gap:3px}'
    + '.rv-l2 .rv-ic{width:44px;height:44px;font-size:36px}'
    + '.rv-l2 .rv-top{position:absolute;top:14px;left:14px;right:14px}'
    + '.rv-l2 .rv-name{font-size:25px}'
    + '.rv-l2 .rv-lab{font-size:15px}'
    + '.rv-l2 .rv-big{font-size:46px}'
    + '.rv-l3{display:flex;flex-direction:column;gap:13px;height:100%}'
    + '.rv-l3 .rv-tile{flex:1;flex-direction:row}'
    + '.rv-l3 .rv-photo{position:relative;inset:auto;width:330px;flex:none;height:100%}'
    + '.rv-l3 .rv-shade{background:linear-gradient(90deg,#05070b00 55%,#05070b 100%);left:auto;width:120px}'
    + '.rv-l3 .rv-in{flex:1;flex-direction:row;align-items:center;gap:24px;padding:18px 26px}'
    + '.rv-l3 .rv-mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}'
    + '.rv-l3 .rv-name{font-size:38px}'
    + '.rv-l3 .rv-det{font-size:19px}'
    + '.rv-l3 .rv-right{text-align:right;flex:none}'
    + '.rv-l3 .rv-lab{font-size:17px}'
    + '.rv-l3 .rv-big{font-size:68px}'
    + '.rv-l3 .rv-chev{margin-left:0}'
    + '.rv-l4{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);gap:16px;height:100%}'
    + '.rv-l4 .rv-big-tile .rv-in{justify-content:flex-end;gap:7px;padding:26px}'
    + '.rv-l4 .rv-big-tile .rv-top{position:absolute;top:24px;left:24px;right:24px}'
    + '.rv-l4 .rv-big-tile .rv-name{font-size:44px}'
    + '.rv-l4 .rv-big-tile .rv-lab{font-size:20px}'
    + '.rv-l4 .rv-big-tile .rv-big{font-size:104px}'
    + '.rv-l4 .rv-big-tile .rv-det{font-size:19px}'
    + '.rv-l4 .rv-big-tile .rv-open{margin-top:10px;height:58px;font-size:22px}'
    + '.rv-l4 .rv-side{display:flex;flex-direction:column;gap:13px;min-height:0}'
    + '.rv-l4 .rv-side .rv-tile{flex:1}'
    + '.rv-l4 .rv-side .rv-in{flex-direction:row;align-items:center;gap:18px;padding:18px 22px}'
    + '.rv-l4 .rv-side .rv-mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}'
    + '.rv-l4 .rv-side .rv-name{font-size:30px}'
    + '.rv-l4 .rv-side .rv-det{font-size:17px;margin-top:3px}'
    + '.rv-l4 .rv-side .rv-right{text-align:right;flex:none}'
    + '.rv-l4 .rv-side .rv-lab{font-size:15px}'
    + '.rv-l4 .rv-side .rv-big{font-size:54px}'
    + '.rv-st3{display:flex;flex-direction:column;gap:9px;width:100%}'
    + '.rv-st3-row{display:flex;align-items:center;gap:12px;background:rgba(5,7,11,.62);backdrop-filter:blur(8px);border:1px solid #ffffff33;border-radius:18px;padding:8px 16px 8px 12px;min-height:74px}'
    + '.rv-st3-rank{font-family:Rajdhani,Inter,sans-serif;font-size:30px;font-weight:700;color:#facc15;flex:none;width:26px;text-align:center}'
    + '.rv-st3-logo{width:92px;height:56px;flex:none;display:flex;align-items:center;justify-content:center;background:transparent}'
    + '.rv-st3-logo img{max-width:92px;max-height:56px;width:auto;height:auto;object-fit:contain;background:transparent;filter:drop-shadow(0 1px 7px rgba(255,255,255,.38)) drop-shadow(0 3px 8px #000a)}'
    + '.rv-st3-mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}'
    + '.rv-st3-name{font-size:21px;font-weight:800;line-height:1.08;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 10px #000}'
    + '.rv-st3-det{font-size:16px;font-weight:600;color:#d7d7de;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.rv-st3-price{font-family:Rajdhani,Inter,sans-serif;font-size:40px;font-weight:700;line-height:.95;white-space:nowrap;text-shadow:0 3px 14px #000}'
    + '.rv-st3-price small{font-size:.4em;color:#e7e8ec}'
    + '.rv-l4 .rv-big-tile .rv-name{font-size:36px}'
    + '.rv-l4 .rv-big-tile .rv-ic{width:44px;height:44px;font-size:38px}'
    + '.rv-l4 .rv-big-tile .rv-lab{font-size:17px}'
    + '.rv-l4 .rv-big-tile .rv-open{height:52px}'
    + '.rv-l4 .rv-big-tile .rv-in{gap:8px}'
    + '.rv-l5{display:flex;flex-direction:column;gap:14px;height:100%}'
    + '.rv-l5 .rv-prev{position:relative;flex:1;border-radius:24px;overflow:hidden;border:1px solid #ffffff2e;box-shadow:0 18px 40px #000a;min-height:0}'
    + '.rv-l5 .rv-prev .rv-in{justify-content:flex-end;gap:6px;padding:26px 30px}'
    + '.rv-l5 .rv-prev .rv-photo{transform:scale(1.42);transform-origin:16% 50%}'
    + '.rv-l5 .rv-prev .rv-top{position:absolute;top:22px;left:26px;right:26px}'
    + '.rv-l5 .rv-prev .rv-name{font-size:42px}'
    + '.rv-l5 .rv-prev .rv-lab{font-size:20px}'
    + '.rv-l5 .rv-prev .rv-big{font-size:96px}'
    + '.rv-l5 .rv-prev .rv-det{font-size:19px}'
    + '.rv-l5 .rv-prevopen{height:54px;padding:0 28px;border-radius:999px;color:#fff;font-size:21px;font-weight:800;flex:none;box-shadow:0 10px 26px #0009}'
    + '.rv-l5 .rv-btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;height:132px;flex:none}'
    + '.rv-l5 .rv-btn{position:relative;border:2px solid #ffffff2e;border-radius:20px;overflow:hidden;color:#f2f2f4;padding:0;text-align:left;box-shadow:0 14px 30px #0009}'
    + '.rv-l5 .rv-btn.on{border-color:#fff;box-shadow:0 0 0 3px #fff,0 14px 30px #0009}'
    + '.rv-l5 .rv-btn .rv-in{padding:14px 18px;justify-content:flex-end;gap:1px}'
    + '.rv-l5 .rv-btn .rv-name{font-size:24px}'
    + '.rv-l5 .rv-btn .rv-big{font-size:36px}';
  var css = cssBase
    + '.rh-wrap{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;font-family:Inter,system-ui,sans-serif;color:#f2f2f4}'
    + '.rh-wrap .rv-l4{flex:1;min-height:0;height:auto}'
    + '.rh-pill{align-self:flex-start;background:#2a2006;color:#facc15;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:800}'
    + '.rh-wrap .rv-tile{cursor:pointer}'
    + '.vh-wrap{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;font-family:Inter,system-ui,sans-serif;color:#f2f2f4}'
    + '.vh-wrap .vv-l2{flex:1;min-height:0;height:auto}'
    + '.vh-wrap .rv-tile{cursor:pointer}'
    + '.vh-pill{align-self:flex-start;background:#2a2006;color:#facc15;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:800}'
    /* Voiture comparateur */
    + '#voitureAff850{position:fixed;inset:0;z-index:100002;display:none;background:#05070b;font-family:Inter,system-ui,sans-serif;color:#f2f2f4;padding:14px;flex-direction:column;gap:10px}'
    + '#voitureAff850.on{display:flex}'
    + '#voitureAff850 .va-top{display:flex;align-items:center;gap:12px;min-height:52px}'
    + '#voitureAff850 .va-title{flex:1;min-width:0;font-size:21px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#voitureAff850 .va-pill{background:#2a2006;color:#facc15;border-radius:999px;padding:8px 16px;font-size:15px;font-weight:800;white-space:nowrap}'
    + '#voitureAff850 .va-x{width:52px;height:52px;border-radius:50%;background:#1e2027;color:#fff;font-size:24px;flex:none}'
    + '#voitureAff850 .va-stage{position:relative;flex:1;min-height:0;border-radius:22px;overflow:hidden;background:#05070b}'
    + '#voitureAff850 .va-bar{display:flex;align-items:center;gap:10px;justify-content:center}'
    + '#voitureAff850 .va-num,#voitureAff850 .va-nav{height:60px;min-width:64px;padding:0 18px;border-radius:16px;background:#171a21;color:#f2f2f4;font-size:24px;font-weight:800}'
    + '#voitureAff850 .va-num.on{background:#dc2626;color:#fff}'
    + '#voitureAff850 .va-close{height:60px;padding:0 22px;border-radius:16px;background:#fff;color:#05070b;font-size:19px;font-weight:800}'
    + '#voitureAff850 .va-msg{min-height:26px;text-align:center;font-size:17px;color:#d7d7de}'
    + '#voitureAff850.capture{padding:0}'
    + '#voitureAff850.capture .va-top,#voitureAff850.capture .va-bar,#voitureAff850.capture .va-msg{display:none}'
    + '#voitureAff850.capture .va-stage{border-radius:0}'
    + '@media (orientation:portrait){#voitureAff850 .va-title{font-size:17px}#voitureAff850 .va-pill{display:none}}'
    /* Voiture layouts (dans .rv-screen 1280x720) */
    + '.vv-carimg{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 38%;padding:26px 18px 120px;filter:drop-shadow(0 18px 24px #000c)}'
    + '.vv-darkbg{position:absolute;inset:0;background:radial-gradient(900px 480px at 50% 0%,#3a2410 0%,#14151a 58%,#05070b 100%)}'
    + '.vv-l2{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);gap:16px;height:100%}'
    + '.vv-l2 .rv-big-tile .rv-in{justify-content:flex-end;gap:8px;padding:26px}'
    + '.vv-l2 .rv-big-tile .rv-top{position:absolute;top:24px;left:24px;right:24px}'
    + '.vv-l2 .rv-big-tile .rv-name{font-size:40px}'
    + '.vv-l2 .rv-big-tile .rv-lab{font-size:18px}'
    + '.vv-l2 .rv-big-tile .rv-open{height:54px;font-size:21px}'
    + '.vv-rows{display:flex;flex-direction:column;gap:9px;width:100%}'
    + '.vv-row{display:flex;align-items:center;gap:12px;background:rgba(5,7,11,.66);backdrop-filter:blur(8px);border:1px solid #ffffff33;border-radius:18px;padding:10px 16px;min-height:66px}'
    + '.vv-row .vv-ric{font-size:30px;flex:none}'
    + '.vv-row .vv-rmid{flex:1;min-width:0}'
    + '.vv-row .vv-rname{display:block;font-size:20px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.vv-row .vv-rdet{display:block;font-size:15px;font-weight:600;color:#d7d7de;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.vv-row .vv-rval{font-family:Rajdhani,Inter,sans-serif;font-size:34px;font-weight:700;white-space:nowrap}'
    + '.vv-l4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;height:100%}'
    + '.vv-gauge{position:relative;border:1px solid #ffffff2e;border-radius:24px;overflow:hidden;background:linear-gradient(180deg,#191b22,#0b0d12);box-shadow:0 18px 40px #000a;color:#f2f2f4;text-align:center;padding:20px 14px;display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;height:100%}'
    + '.vv-gauge .rv-ic{width:50px;height:50px;font-size:40px}'
    + '.vv-gauge .rv-name{font-size:27px}'
    + '.vv-ring{position:relative;width:196px;height:196px;flex:none;margin:4px 0}'
    + '.vv-ring svg{width:100%;height:100%;transform:rotate(-90deg)}'
    + '.vv-ring .vv-ring-in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0 22px}'
    + '.vv-ring .rv-big{font-size:44px}'
    + '.vv-ring .rv-lab{font-size:15px}'
    + '.vv-gauge .rv-det{font-size:16px}'
    + '@media (prefers-reduced-motion:reduce){#voitureAff850 *{transition:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- Route définitif ---------- */
  var SIDE = [
    { k: 'autour', n: 'Autour de moi', ic: '📍', c: '#2fbf71', photo: 'assets/route-photos/ville.jpg', pos: '50% 50%', det: 'Parking Kléber · places libres', lab: 'Parking le plus proche', val: '350 m' },
    { k: 'tram', n: 'Tram et bus', ic: '🚊', c: '#f5b301', photo: 'assets/route-photos/tram.jpg', pos: '62% 50%', det: 'Homme de Fer → Illkirch', lab: 'Prochain tram A', val: '4 min' },
    { k: 'voyages', n: 'Voyages', ic: '🧳', c: '#5b8cff', photo: 'assets/route-photos/autoroute.jpg', pos: '50% 50%', det: 'Prochain voyage · 184 km · 2 h 15', lab: 'Péage estimé', val: '8,40 €' }
  ];
  var LOGO_FILES = { 'Aral': 'aral', 'E.Leclerc': 'leclerc', 'Esso': 'esso', 'TotalEnergies': 'totalenergies', 'JET': 'jet', 'Intermarché': 'intermarche', 'Carrefour': 'carrefour', 'Auchan': 'auchan', 'Shell': 'shell', 'BP': 'bp', 'Système U': 'superu' };
  var CHEAP_EX = [
    { brand: 'Aral', name: 'Aral Kehl', det: '4,4 km · Hauptstraße 12, Kehl', price: '1,639 €' },
    { brand: 'E.Leclerc', name: 'E.Leclerc Geispolsheim', det: '3,7 km · Rue de la Plaine', price: '1,689 €' },
    { brand: 'Esso', name: 'Esso Express Strasbourg', det: '1,5 km · Av. de Colmar', price: '1,729 €' }
  ];
  var askedStations = 0;
  function cheap3() {
    try {
      if (window.Stations738 && Stations738.rows) {
        var rows = Stations738.rows().filter(function (x) { return x.p > 0 && !x.closed; })
          .sort(function (a, b) { return a.p - b.p; }).slice(0, 3);
        if (rows.length) return { real: true, list: rows.map(function (x) {
          var b = (window.St761 && St761.brandOf) ? St761.brandOf(x) : { key: '', label: '' };
          var nm = (window.Stations830 && Stations830.displayName) ? Stations830.displayName(x) : (x.name || b.label);
          var km = (x.dist < 1 ? Math.round(x.dist * 1000) + ' m' : x.dist.toFixed(1).replace('.', ',') + ' km');
          return { brand: b.key, name: nm, det: km + ((x.addr || x.city || '') ? ' · ' + (x.addr || x.city) : ''), price: x.p.toFixed(3).replace('.', ',') + ' €' };
        }) };
      }
    } catch (e) {}
    return { real: false, list: CHEAP_EX };
  }
  function fuelName() { try { return Stations738.prefs().fuel || 'E10'; } catch (e) { return 'E10'; } }
  function st3Html(list) {
    return '<span class="rv-st3">' + list.map(function (x, i) {
      var f = LOGO_FILES[x.brand];
      var logo = f ? '<img src="assets/logos/' + f + '.png" alt="Logo ' + esc(x.brand) + '">'
        : '<span style="font-size:26px;font-weight:900">' + esc(x.brand || '⛽') + '</span>';
      return '<span class="rv-st3-row"><span class="rv-st3-rank">' + (i + 1) + '</span>'
        + '<span class="rv-st3-logo">' + logo + '</span>'
        + '<span class="rv-st3-mid"><span class="rv-st3-name">' + esc(x.name) + '</span>'
        + '<span class="rv-st3-det">' + esc(x.det) + '</span></span>'
        + '<span class="rv-st3-price">' + esc(x.price) + '<small> /L</small></span></span>';
    }).join('') + '</span>';
  }
  function routePage() {
    var cheap = cheap3();
    if (!cheap.real && window.Stations738 && Stations738.update && Date.now() - askedStations > 60000) {
      askedStations = Date.now();
      try {
        var pr = Stations738.update();
        if (pr && pr.then) pr.then(function () {
          if (typeof tab !== 'undefined' && tab === 'route' && window.render) render();
        });
      } catch (e) {}
    }
    var hero = '<button type="button" class="rv-tile rv-big-tile" data-act="nav830:open:stations" aria-label="Ouvrir Stations pour de vrai">'
      + '<img class="rv-photo" src="assets/route-photos/station.jpg" alt="" style="object-position:18% 50%">'
      + '<span class="rv-shade"></span><span class="rv-in">'
      + '<span class="rv-top"><span class="rv-ic">⛽</span><span class="rv-chev">›</span></span>'
      + '<span class="rv-accent" style="background:#ff4d42"></span>'
      + '<span class="rv-name">Stations</span>'
      + '<span class="rv-lab">Les 3 moins chères · ' + esc(fuelName()) + (cheap.real ? '' : ' · exemples, vrais prix dans Stations') + '</span>'
      + st3Html(cheap.list)
      + '<span class="rv-open" style="background:#ff4d42">Ouvrir les stations ›</span></span></button>';
    var side = '<div class="rv-side">' + SIDE.map(function (x) {
      return '<button type="button" class="rv-tile" data-act="nav830:open:' + x.k + '" aria-label="Ouvrir ' + esc(x.n) + ' pour de vrai">'
        + '<img class="rv-photo" src="' + x.photo + '" alt="" style="object-position:' + x.pos + '">'
        + '<span class="rv-shade rv-shade-l"></span><span class="rv-in">'
        + '<span class="rv-ic">' + x.ic + '</span>'
        + '<span class="rv-mid"><span class="rv-name">' + esc(x.n) + '</span>'
        + '<span class="rv-det">' + esc(x.det) + '</span></span>'
        + '<span class="rv-right"><span class="rv-lab">' + esc(x.lab) + '</span><br><span class="rv-big">' + esc(x.val) + '</span></span>'
        + '<span class="rv-chev">›</span></span></button>';
    }).join('') + '</div>';
    return '<div class="rh-wrap"><div class="rv-l4">' + hero + side + '</div></div>';
  }

  /* ---------- Voiture : 5 affichages, rien appliqué ---------- */
  var PROPS = [
    { t: 'Photo plein cadre', d: 'Quatre grandes photos pleine hauteur, verre en bas, le chiffre utile en géant' },
    { t: 'Voiture héros', d: 'Ta 2008 en très grand à gauche avec l’entretien à venir, les 3 autres en lignes photo' },
    { t: 'Liste luxe', d: 'Quatre lignes éditoriales : photo, infos, chiffre énorme à droite — lisible en roulant' },
    { t: 'Compteurs GT', d: 'Style tableau de bord : quatre compteurs cerclés, comme des jauges' },
    { t: 'Cinéma + dock photo', d: 'Touche une photo en bas, le grand écran cinéma change tout de suite' }
  ];
  var TILES = [
    { k: 'entretien', n: 'Entretien', ic: '🔧', s: 'Plan constructeur, carnet, moteur', c: '#fb923c', photo: 'assets/car/avant.webp', car: true, pos: '50% 50%', lab: 'Prochaine révision', val: '4 200', unit: 'km', det: 'Vidange + filtres · plan constructeur', lines: [['Vidange', '4 200 km'], ['Pneus', 'OK'], ['Freins', 'OK']] },
    { k: 'trajets', n: 'Trajets', ic: '📒', s: 'Historique, stats, budget, éco', c: '#34d399', photo: 'assets/route-photos/autoroute.jpg', pos: '50% 50%', lab: 'Ce mois-ci', val: '612', unit: 'km', det: '15 trajets · qui a roulé, grande carte', lines: [['Trajets', '15'], ['Temps', '11 h 20'], ['Éco', '78/100']] },
    { k: 'pleins', n: 'Pleins', ic: '⛽', s: 'Conso, graphiques, tickets', c: '#f87171', photo: 'assets/route-photos/station.jpg', pos: '18% 50%', lab: 'Consommation', val: '6,4', unit: 'L/100', det: 'Dernier plein · 42,10 € · E10', lines: [['Autonomie', '412 km'], ['Dernier', '42,10 €'], ['Prix', '1,689 €/L']] },
    { k: 'papiers', n: 'Papiers', ic: '🪪', s: 'Papiers, garanties, documents, revente', c: '#facc15', photo: 'assets/route-photos/ville.jpg', pos: '50% 50%', lab: 'Contrôle technique', val: '74', unit: 'jours', det: 'Garanties, documents, revente', lines: [['CT', '74 j'], ['Assurance', 'à jour'], ['Carte grise', 'OK']] }
  ];
  function photoHtml(t) {
    if (t.car) return '<span class="vv-darkbg"></span><img class="vv-carimg" src="' + t.photo + '" alt="">';
    return '<img class="rv-photo" src="' + t.photo + '" alt="" style="object-position:' + t.pos + '">';
  }
  function linesHtml(t) {
    return '<span class="rv-lines">' + t.lines.map(function (l) {
      return '<span class="rv-line">' + esc(l[0]) + ' <b>' + esc(l[1]) + '</b></span>';
    }).join('') + '</span>';
  }
  function bigHtml(t) { return '<span class="rv-big">' + esc(t.val) + (t.unit ? '<small> ' + esc(t.unit) + '</small>' : '') + '</span>'; }
  function tileBtn(i, inner, extra, definitif) {
    var t = TILES[i];
    var act = definitif ? ' data-act="nav830:open:' + t.k + '"' : ' data-vv-open="' + i + '"';
    return '<button type="button" class="rv-tile ' + (extra || '') + '"' + act + ' aria-label="Ouvrir ' + esc(t.n) + ' pour de vrai">' + inner + '</button>';
  }
  function topRow(t) {
    return '<span class="rv-top"><span class="rv-ic">' + t.ic + '</span><span class="rv-chev">›</span></span>';
  }
  var sel5 = 0;
  function body(n, definitif) {
    var t;
    if (n === 1) {
      return '<div class="rv-l1">' + TILES.map(function (x, i) {
        return tileBtn(i, photoHtml(x) + '<span class="rv-shade"></span><span class="rv-in">'
          + topRow(x)
          + '<span class="rv-accent" style="background:' + x.c + '"></span>'
          + '<span class="rv-name">' + esc(x.n) + '</span>'
          + '<span class="rv-lab">' + esc(x.lab) + '</span>' + bigHtml(x)
          + '<span class="rv-det">' + esc(x.det) + '</span>' + linesHtml(x)
          + '</span>');
      }).join('') + '</div>';
    }
    if (n === 2) {
      t = TILES[0];
      var rows = '<span class="vv-rows">'
        + [['🔧', 'Vidange + filtres', 'Plan constructeur', '4 200 km'], ['🛞', 'Pneus', 'Pression et usure', 'OK'], ['🛑', 'Freins', 'Plaquettes avant', 'OK']]
          .map(function (r) {
            return '<span class="vv-row"><span class="vv-ric">' + r[0] + '</span><span class="vv-rmid"><span class="vv-rname">' + esc(r[1]) + '</span><span class="vv-rdet">' + esc(r[2]) + '</span></span><span class="vv-rval">' + esc(r[3]) + '</span></span>';
          }).join('') + '</span>';
      return '<div class="vv-l2">'
        + tileBtn(0, photoHtml(t) + '<span class="rv-shade"></span><span class="rv-in">'
          + topRow(t)
          + '<span class="rv-accent" style="background:' + t.c + '"></span>'
          + '<span class="rv-name">Entretien</span>'
          + '<span class="rv-lab">À venir sur ta 2008</span>'
          + rows
          + '<span class="rv-open" style="background:' + t.c + '">Ouvrir l’entretien ›</span></span>', 'rv-big-tile', definitif)
        + '<div class="rv-side" style="display:flex;flex-direction:column;gap:13px;min-height:0">'
        + [1, 2, 3].map(function (i) {
          var x = TILES[i];
          return tileBtn(i, photoHtml(x) + '<span class="rv-shade rv-shade-l"></span><span class="rv-in" style="flex-direction:row;align-items:center;gap:18px;padding:18px 22px">'
            + '<span class="rv-ic">' + x.ic + '</span>'
            + '<span class="rv-mid" style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span class="rv-name" style="font-size:30px">' + esc(x.n) + '</span>'
            + '<span class="rv-det" style="font-size:17px">' + esc(x.det) + '</span></span>'
            + '<span style="text-align:right;flex:none"><span class="rv-lab" style="font-size:15px">' + esc(x.lab) + '</span><br><span class="rv-big" style="font-size:54px">' + esc(x.val) + (x.unit ? '<small> ' + esc(x.unit) + '</small>' : '') + '</span></span>'
            + '<span class="rv-chev">›</span></span>', '', definitif);
        }).join('') + '</div></div>';
    }
    if (n === 3) {
      return '<div class="rv-l3">' + TILES.map(function (x, i) {
        var ph = x.car
          ? '<span style="position:relative;width:330px;flex:none;height:100%;overflow:hidden"><span class="vv-darkbg"></span><img src="' + x.photo + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:14px"></span>'
          : '<img class="rv-photo" src="' + x.photo + '" alt="" style="object-position:' + x.pos + '">';
        return tileBtn(i, ph + '<span class="rv-shade"></span><span class="rv-in">'
          + '<span class="rv-mid"><span class="rv-name">' + x.ic + ' ' + esc(x.n) + '</span>'
          + '<span class="rv-det">' + esc(x.det) + '</span>' + linesHtml(x) + '</span>'
          + '<span class="rv-right"><span class="rv-lab">' + esc(x.lab) + '</span><br>' + bigHtml(x) + '</span>'
          + '<span class="rv-chev">›</span></span>');
      }).join('') + '</div>';
    }
    if (n === 4) {
      var pct = [0.72, 0.58, 0.64, 0.8];
      return '<div class="vv-l4">' + TILES.map(function (x, i) {
        var r = 84, circ = 2 * Math.PI * r, dash = (circ * pct[i]).toFixed(1);
        return '<button type="button" class="vv-gauge" data-vv-open="' + i + '" aria-label="Ouvrir ' + esc(x.n) + ' pour de vrai">'
          + '<span class="rv-ic">' + x.ic + '</span>'
          + '<span class="rv-name">' + esc(x.n) + '</span>'
          + '<span class="vv-ring"><svg viewBox="0 0 196 196"><circle cx="98" cy="98" r="' + r + '" fill="none" stroke="#ffffff1f" stroke-width="15"/>'
          + '<circle cx="98" cy="98" r="' + r + '" fill="none" stroke="' + x.c + '" stroke-width="15" stroke-linecap="round" stroke-dasharray="' + dash + ' ' + circ.toFixed(1) + '"/></svg>'
          + '<span class="vv-ring-in"><span class="rv-lab">' + esc(x.lab) + '</span>' + bigHtml(x) + '</span></span>'
          + '<span class="rv-det">' + esc(x.det) + '</span>'
          + '<span class="rv-open" style="background:' + x.c + ';width:100%;margin-top:auto">Ouvrir ›</span></button>';
      }).join('') + '</div>';
    }
    t = TILES[sel5];
    return '<div class="rv-l5"><div class="rv-prev">' + photoHtml(t) + '<span class="rv-shade"></span><span class="rv-in">'
      + '<span class="rv-top"><span class="rv-ic">' + t.ic + '</span>'
      + '<button type="button" class="rv-prevopen" data-vv-open="' + sel5 + '" style="background:' + t.c + '">Ouvrir ›</button></span>'
      + '<span class="rv-accent" style="background:' + t.c + '"></span>'
      + '<span class="rv-name">' + esc(t.n) + '</span>'
      + '<span class="rv-lab">' + esc(t.lab) + '</span>' + bigHtml(t)
      + '<span class="rv-det">' + esc(t.det) + '</span>' + linesHtml(t)
      + '</span></div>'
      + '<div class="rv-btns">' + TILES.map(function (x, i) {
        var ph = x.car
          ? '<span class="vv-darkbg"></span><img src="' + x.photo + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:8px 60px 34px">'
          : '<img class="rv-photo" src="' + x.photo + '" alt="" style="object-position:' + x.pos + '">';
        return '<button type="button" class="rv-btn' + (i === sel5 ? ' on' : '') + '" data-vv-sel5="' + i + '" aria-pressed="' + (i === sel5) + '">'
          + ph + '<span class="rv-shade"></span><span class="rv-in">'
          + '<span class="rv-name">' + esc(x.n) + '</span>' + bigHtml(x) + '</span></button>';
      }).join('') + '</div></div>';
  }

  /* Voiture DÉFINITIF (affichage 2, choix Roudousa) : ta 2008 en
     très grand à gauche, entretien à venir en lignes, Trajets /
     Pleins / Papiers en lignes photo à droite. Tuiles = vraies
     pages. Chiffres exemples annoncés par la pastille. */
  function voiturePage() {
    return '<div class="vh-wrap"><span class="vh-pill">Affichage 2 « Voiture héros » · chiffres exemples</span>'
      + body(2, true) + '</div>';
  }

  var root = document.createElement('div');
  root.id = 'voitureAff850';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Les 5 affichages Voiture codés pour de vrai, le 2 est appliqué');
  root.innerHTML = '<div class="va-top"><div class="va-title">🚗 Voiture — 5 affichages premium, touche 1 à 5</div>'
    + '<span class="va-pill">LE 2 EST APPLIQUÉ</span>'
    + '<button class="va-x" type="button" id="voitureAffX" aria-label="Fermer, retour à la page Voiture affichage 2">✕</button></div>'
    + '<div class="va-stage" id="voitureAffStage"><div class="rv-screen" id="voitureAffReal"></div></div>'
    + '<div class="va-bar"><button class="va-nav" type="button" id="voitureAffPrev" aria-label="Affichage précédent">‹</button>'
    + [1, 2, 3, 4, 5].map(function (i) { return '<button class="va-num' + (i === 1 ? ' on' : '') + '" type="button" data-va-num="' + i + '">' + i + '</button>'; }).join('')
    + '<button class="va-nav" type="button" id="voitureAffNext" aria-label="Affichage suivant">›</button>'
    + '<button class="va-close" type="button" id="voitureAffClose">Fermer — page Voiture (2)</button></div>'
    + '<div class="va-msg" id="voitureAffMsg"></div>';
  document.body.appendChild(root);
  var stage = root.querySelector('#voitureAffStage'), scr = root.querySelector('#voitureAffReal'),
      msg = root.querySelector('#voitureAffMsg'), cur = 1, clockIv = null;
  function say(html) { msg.innerHTML = html; }
  function clockTxt() {
    var d = new Date(), h = d.getHours();
    var hh = ('0' + h).slice(-2), mm = ('0' + d.getMinutes()).slice(-2), date = '';
    try { date = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
    return { hello: (h >= 18 || h < 5 ? 'Bonsoir' : h < 12 ? 'Bonjour' : 'Bon après-midi') + ' Abdou', time: hh + ':' + mm, date: date };
  }
  function renderV() {
    var p = PROPS[cur - 1], c = clockTxt();
    scr.innerHTML =
      '<div class="rv-head"><span class="rv-avatar">A</span><span class="rv-hello">' + esc(c.hello) + '</span>'
      + '<div class="rv-tabs">'
      + [['home', 'Accueil'], ['route', 'Route'], ['car', 'Voiture'], ['fun', 'Loisirs'], ['tools', 'Outils']].map(function (x) {
        return '<button type="button" class="rv-tab' + (x[0] === 'car' ? ' on' : '') + '" data-vv-tab="' + x[0] + '">' + x[1] + '</button>';
      }).join('')
      + '</div><div class="rv-clock"><b>' + c.time + '</b><span>' + esc(c.date) + '</span></div></div>'
      + '<div class="rv-banner"><span class="rv-bnum">' + cur + '</span><div class="rv-btxt"><b>Affichage ' + cur + ' — ' + esc(p.t) + '</b><span>' + esc(p.d) + '</span></div><span class="rv-bpill">CHIFFRES EXEMPLES · LE 2 EST APPLIQUÉ</span></div>'
      + '<div class="rv-body">' + body(cur) + '</div>';
    Array.prototype.forEach.call(scr.querySelectorAll('[data-vv-open]'), function (b) {
      b.addEventListener('click', function (ev) { ev.stopPropagation(); openReal(+b.getAttribute('data-vv-open')); });
    });
    Array.prototype.forEach.call(scr.querySelectorAll('[data-vv-sel5]'), function (b) {
      b.addEventListener('click', function () {
        sel5 = +b.getAttribute('data-vv-sel5'); renderV();
        say('<b>' + TILES[sel5].ic + ' Aperçu : ' + esc(TILES[sel5].n) + '</b> — « Ouvrir » l’ouvre pour de vrai. La page Voiture est en affichage <b>2</b>.');
      });
    });
    Array.prototype.forEach.call(scr.querySelectorAll('[data-vv-tab]'), function (b) {
      b.addEventListener('click', function () {
        var g = b.getAttribute('data-vv-tab');
        if (g === 'car') { say('<b>Voiture</b> — tu y es : touche 1 à 5 en dessous pour comparer les affichages.'); return; }
        root.classList.remove('on');
        if (window.act) { try { window.act(g === 'home' ? 'tab:home' : 'nav830:grp:' + g); } catch (e) {} }
      });
    });
  }
  function openReal(i) {
    var t = TILES[i];
    say('<b>' + t.ic + ' ' + esc(t.n) + '</b> s’ouvre pour de vrai… (page Voiture en affichage <b>2</b> définitif)');
    setTimeout(function () {
      root.classList.remove('on');
      if (window.act) { try { window.act('nav830:open:' + t.k); } catch (e) {} }
    }, 450);
  }
  function fit() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    var s = Math.min(w / 1280, h / 720);
    scr.style.transform = 'scale(' + s + ')';
    scr.style.left = ((w - 1280 * s) / 2) + 'px';
    scr.style.top = ((h - 720 * s) / 2) + 'px';
  }
  function show(n) {
    cur = ((n - 1) % 5 + 5) % 5 + 1;
    Array.prototype.forEach.call(root.querySelectorAll('[data-va-num]'), function (b) {
      b.classList.toggle('on', +b.getAttribute('data-va-num') === cur);
    });
    renderV(); fit();
    say('<b>' + cur + ' · ' + esc(PROPS[cur - 1].t) + '</b> — ' + esc(PROPS[cur - 1].d) + '. C’est codé pour de vrai : touche une tuile, elle s’ouvre.');
  }
  function open(n) {
    root.classList.add('on'); show(n || 1);
    if (clockIv) clearInterval(clockIv);
    clockIv = setInterval(function () { if (root.classList.contains('on')) renderV(); }, 30000);
    setTimeout(fit, 30);
  }
  function close() {
    root.classList.remove('on');
    if (clockIv) { clearInterval(clockIv); clockIv = null; }
    if (window.act) { try { window.act('nav830:grp:car'); } catch (e) {} }
  }
  Array.prototype.forEach.call(root.querySelectorAll('[data-va-num]'), function (b) {
    b.addEventListener('click', function () { show(+b.getAttribute('data-va-num')); });
  });
  root.querySelector('#voitureAffPrev').addEventListener('click', function () { show(cur - 1); });
  root.querySelector('#voitureAffNext').addEventListener('click', function () { show(cur + 1); });
  root.querySelector('#voitureAffX').addEventListener('click', close);
  root.querySelector('#voitureAffClose').addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('on')) return;
    if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
    else if (e.key === 'Escape') close();
  });
  window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  var infoBtn = document.getElementById('infoVoitureAffichageOpen');
  if (infoBtn) infoBtn.addEventListener('click', function () {
    var info = document.getElementById('info830'); if (info) info.classList.remove('on');
    open(2);
  });
  window.Affichages850 = { routePage: routePage, voiturePage: voiturePage, openVoiture: open, closeVoiture: close, showVoiture: show, cheap3: cheap3 };

  /* Vraies captures : …#voiture-vrai-1 à 5 (affichage seul plein écran),
     …#route-850 (Route définitif seul, pour la capture). */
  var capV = /voiture-vrai-([1-5])/.exec(location.hash || '');
  if (capV) {
    root.classList.add('capture');
    var ib = document.getElementById('info830btn'); if (ib) ib.style.display = 'none';
    open(+capV[1]);
    return;
  }
  if (/voiture-850/.test(location.hash || '')) {
    var ib3 = document.getElementById('info830btn'); if (ib3) ib3.style.display = 'none';
    var triesV = 0, ivV = setInterval(function () {
      triesV++;
      var scrEl2 = document.getElementById('screen');
      if (window.act && scrEl2 && scrEl2.innerHTML.trim().length > 200) {
        clearInterval(ivV);
        try { window.act('nav830:grp:car'); } catch (e) {}
      } else if (triesV > 30) clearInterval(ivV);
    }, 400);
    return;
  }
  if (/route-850/.test(location.hash || '')) {
    var ib2 = document.getElementById('info830btn'); if (ib2) ib2.style.display = 'none';
    var triesR = 0, ivR = setInterval(function () {
      triesR++;
      var scrEl = document.getElementById('screen');
      if (window.act && scrEl && scrEl.innerHTML.trim().length > 200) {
        clearInterval(ivR);
        try { window.act('nav830:grp:route'); } catch (e) {}
      } else if (triesR > 30) clearInterval(ivR);
    }, 400);
    return;
  }
  /* Ouverture : page Voiture en affichage 2 DÉFINITIF dès que
     l’appli est prête (choix Roudousa), comme Route en affichage 4.
     Le comparateur 1 à 5 reste testable depuis les infos.
     Aperçu navigateur seulement : sur l'autoradio (pont Android
     présent), on ne force aucun onglet au démarrage. */
  if (typeof DEMO !== 'undefined' && !DEMO) return;
  var tries = 0, iv = setInterval(function () {
    tries++;
    var scrEl = document.getElementById('screen');
    if (window.act && scrEl && scrEl.innerHTML.trim().length > 200) {
      clearInterval(iv);
      try { window.act('nav830:grp:car'); } catch (e) {}
    } else if (tries > 30) { clearInterval(iv); }
  }, 400);
})();
