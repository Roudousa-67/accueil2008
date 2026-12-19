/* 8.43 : les 100 visuels codés dans Réglages › Apparence et lecture › 100 visuels.
   10 mises en page × 10 palettes (mêmes numéros que le PDF : n°12 = Liste
   éditoriale · Bleu nuit, mis par défaut). Toucher un visuel l'applique tout
   de suite à toute l'appli (fond, cartes, accent, chiffres, police, arrondis
   et style des onglets/tuiles). Couleurs modifiables à sa guise : palette,
   accent, fond (dégradé), cartes, texte, chiffres — pastilles + sélecteur de
   couleur, aperçu immédiat. Choix enregistré par profil (visuel843_<profil>).
   « Couleurs d'avant » coupe le visuel et remet le thème du profil.
   Paquet 8.43 préparé ici, pas poussé dans l'APK. */
(function () {
  'use strict';
  var safe = function (f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  var esc843 = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var FAMILIES = [
    { name: 'Cockpit verre', font: 'Space Grotesk', r: 22, desc: 'bandeau résumé en verre + mosaïque de photos, gros chiffres' },
    { name: 'Liste éditoriale', font: 'Playfair Display', r: 18, desc: 'liste élégante photo + chiffre, comme un sommaire' },
    { name: 'Diagonales racing', font: 'Rajdhani', r: 4, desc: 'photos découpées en diagonale, angles vifs esprit GT' },
    { name: 'Magazine une', font: 'Lora', r: 10, desc: 'une grande une photo + sommaire à droite, photo en rond' },
    { name: 'Compteurs ronds', font: 'Orbitron', r: 26, desc: 'chaque fonction en compteur rond cerclé, chiffre lumineux' },
    { name: 'Tuiles douces', font: 'Comfortaa', r: 30, desc: 'grandes tuiles arrondies, photo en haut, chiffre dessous' },
    { name: 'Bandeaux larges', font: 'Barlow Condensed', r: 16, desc: 'bandeaux photo pleine largeur, chiffre à droite' },
    { name: 'Mosaïque asymétrique', font: 'Anton', r: 20, desc: 'une très grande carte + petites cartes autour' },
    { name: 'Minimal lignes', font: 'JetBrains Mono', r: 6, desc: 'panneaux fins, énorme chiffre, presque pas de décor' },
    { name: 'Panneau latéral', font: 'Sora', r: 14, desc: 'colonne résumé à gauche + grille de cartes à droite' }
  ];
  /* bg1/bg2 = dégradé du fond, card = cartes, card2 = boutons/panneaux */
  var PALETTES = [
    { name: 'Rouge GT', bg1: '#2a0a0e', bg2: '#0c0508', card: 'rgba(24,10,14,.78)', cardHex: '#180a0e', card2: '#34141c', txt: '#fff5f2', mut: '#d8b4ac', acc: '#e02323', wacc: '#ff7a45', onAcc: '#ffffff', border: 'rgba(255,255,255,.18)', light: false },
    { name: 'Bleu nuit', bg1: '#0d1d3d', bg2: '#050a18', card: 'rgba(10,18,38,.78)', cardHex: '#0a1226', card2: '#16294f', txt: '#eef4ff', mut: '#a9bede', acc: '#2f7bff', wacc: '#22d3ee', onAcc: '#ffffff', border: 'rgba(255,255,255,.18)', light: false },
    { name: 'Noir et or', bg1: '#28200f', bg2: '#0a0906', card: 'rgba(26,21,11,.85)', cardHex: '#1a150b', card2: '#2e2614', txt: '#f7ecd0', mut: '#c2ab74', acc: '#c9a227', wacc: '#f3e5bb', onAcc: '#171207', border: 'rgba(201,162,39,.35)', light: false },
    { name: 'Émeraude', bg1: '#06281c', bg2: '#04120d', card: 'rgba(7,32,23,.78)', cardHex: '#072017', card2: '#0e3527', txt: '#ecfdf3', mut: '#a7cbb6', acc: '#10b981', wacc: '#a3e635', onAcc: '#04120d', border: 'rgba(255,255,255,.18)', light: false },
    { name: 'Violet électrique', bg1: '#22104a', bg2: '#0d061f', card: 'rgba(28,14,58,.78)', cardHex: '#1c0e3a', card2: '#2d1a5c', txt: '#f4efff', mut: '#c0aee8', acc: '#8b5cf6', wacc: '#e879f9', onAcc: '#ffffff', border: 'rgba(255,255,255,.18)', light: false },
    { name: 'Orange cuivre', bg1: '#331407', bg2: '#140a04', card: 'rgba(40,19,8,.78)', cardHex: '#281308', card2: '#452410', txt: '#fff4e8', mut: '#dcb294', acc: '#f97316', wacc: '#facc15', onAcc: '#1c0d02', border: 'rgba(255,255,255,.18)', light: false },
    { name: 'Turquoise lagon', bg1: '#04302e', bg2: '#041414', card: 'rgba(6,38,36,.78)', cardHex: '#062624', card2: '#0b3d3a', txt: '#e8fffc', mut: '#9fd0cb', acc: '#14b8a6', wacc: '#38bdf8', onAcc: '#03211e', border: 'rgba(255,255,255,.18)', light: false },
    { name: 'Magenta pop', bg1: '#380a2a', bg2: '#150512', card: 'rgba(44,9,34,.78)', cardHex: '#2c0922', card2: '#4a1238', txt: '#fff0f8', mut: '#e0a9c8', acc: '#ec4899', wacc: '#a78bfa', onAcc: '#ffffff', border: 'rgba(255,255,255,.18)', light: false },
    { name: 'Clair magazine', bg1: '#faf5ea', bg2: '#eee3cd', card: 'rgba(255,253,247,.94)', cardHex: '#fffdf7', card2: '#f3ead6', txt: '#1c1913', mut: '#77694d', acc: '#b91c1c', wacc: '#d97706', onAcc: '#ffffff', border: '#d9cba6', light: true },
    { name: 'Jaune sport', bg1: '#26260c', bg2: '#101008', card: 'rgba(32,32,14,.82)', cardHex: '#20200e', card2: '#38381c', txt: '#fefce8', mut: '#cfc99a', acc: '#eab308', wacc: '#f8fafc', onAcc: '#1a1a05', border: 'rgba(255,255,255,.18)', light: false }
  ];
  var famOf = function (n) { return (n - 1) % 10; };
  var palOf = function (n) { return Math.floor((n - 1) / 10); };
  var numOf = function (fam, pal) { return pal * 10 + fam + 1; };
  var nameOf = function (n) { return FAMILIES[famOf(n)].name + ' · ' + PALETTES[palOf(n)].name; };

  /* ---------- état par profil ---------- */
  var prof = function () { return safe(function () { return profIdx(); }, 0); };
  var key = function () { return 'visuel843_' + prof(); };
  function state() {
    var s = safe(function () { return store.get(key(), null); }, null);
    if (!s || typeof s !== 'object') s = { on: true, n: 12, ov: {} };
    s.n = Math.min(100, Math.max(1, +s.n || 12));
    if (s.on === undefined) s.on = true;
    if (!s.ov || typeof s.ov !== 'object') s.ov = {};
    return s;
  }
  function save(s, flush) {
    safe(function () { store.set(key(), s); if (flush && store.flush) store.flush(); });
  }
  function eff(s) {
    var pal = PALETTES[palOf(s.n)], ov = s.ov || {};
    var e = {
      bg1: ov.bg1 || pal.bg1, bg2: ov.bg2 || pal.bg2,
      card: ov.card || pal.card, cardHex: ov.card || pal.cardHex,
      card2: ov.card2 || pal.card2, txt: ov.txt || pal.txt, mut: ov.mut || pal.mut,
      acc: ov.acc || pal.acc, wacc: ov.wacc || pal.wacc,
      border: pal.border, light: pal.light
    };
    e.onAcc = ov.acc ? (safe(function () { return lum(e.acc) > 0.45; }, false) ? '#16171a' : '#ffffff') : pal.onAcc;
    e.bgCss = 'linear-gradient(150deg,' + e.bg1 + ',' + e.bg2 + ' 62%)';
    return e;
  }

  /* ---------- palette de toute l'appli ---------- */
  if (typeof window.palette === 'function' && !window.__vis843Wrapped) {
    window.__vis843Wrapped = true;
    var paletteAvant = window.palette;
    window.palette = function () {
      var p = paletteAvant.apply(this, arguments);
      var s = state();
      if (!s.on) return p;
      var e = eff(s), fam = FAMILIES[famOf(s.n)];
      var wall = safe(function () { return pv('wall', ''); }, '');
      if (!wall) { p.bg = e.bg2; p.bgCss = e.bgCss; p.grad = [e.bg1, e.bg2, 150]; }
      p.card = e.card; p.card2 = e.card2; p.txt = e.txt; p.mut = e.mut;
      p.acc = e.acc; p.tabOn = e.acc; p.tabOnTxt = e.onAcc; p.onAcc = e.onAcc;
      if (!wall) { p.ontxt = e.txt; p.onmut = e.mut; }
      p.wbg = e.card; p.wacc = e.wacc; p.mbg = e.cardHex; p.mtxt = e.mut;
      p.art = e.card2; p.map = e.cardHex; p.border = e.border; p.line = e.border;
      p.light = e.light; p.streaks = false; p.r = fam.r;
      if (!safe(function () { return store.get('appFont', ''); }, '')) p.font = fam.font;
      p.visuel843 = s.n;
      return p;
    };
  }

  /* ---------- style des familles (onglets, tuiles, cartes) ---------- */
  var css = [
    "@font-face{font-family:Lora;font-weight:400 700;src:url(fonts/lora-latin-700-normal.woff2),url(assets/fonts/lora-latin-700-normal.woff2)}",
    "@font-face{font-family:Comfortaa;font-weight:400 700;src:url(fonts/comfortaa-latin-700-normal.woff2),url(assets/fonts/comfortaa-latin-700-normal.woff2)}",
    "@font-face{font-family:'Barlow Condensed';font-weight:400 700;src:url(fonts/barlow-condensed-latin-700-normal.woff2),url(assets/fonts/barlow-condensed-latin-700-normal.woff2)}",
    "@font-face{font-family:Anton;font-weight:400;src:url(fonts/anton-latin-400-normal.woff2),url(assets/fonts/anton-latin-400-normal.woff2)}",
    "@font-face{font-family:'JetBrains Mono';font-weight:400 700;src:url(fonts/jetbrains-mono-latin-700-normal.woff2),url(assets/fonts/jetbrains-mono-latin-700-normal.woff2)}",
    "@font-face{font-family:Sora;font-weight:400 700;src:url(fonts/sora-latin-700-normal.woff2),url(assets/fonts/sora-latin-700-normal.woff2)}",
    'body.vis843-on .hdr830-tabs{background:transparent!important}',
    'body.vis843-on .hdr830-tab{border:1px solid var(--v843-border)}',
    'body.vis843-on .nav830-tile{background:var(--v843-card)!important;border:1px solid var(--v843-border)}',
    'body.vis843-on .nav830-tile-sub{color:var(--v843-mut)!important}',
    'body.vis843-f0 .hdr830-tab,body.vis843-f1 .hdr830-tab,body.vis843-f5 .hdr830-tab{border-radius:999px!important}',
    'body.vis843-f0 .nav830-tile{backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}',
    'body.vis843-f2 .hdr830-tab{border-radius:4px!important;transform:skewX(-8deg)}',
    'body.vis843-f2 .nav830-tile{clip-path:polygon(0 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%)}',
    'body.vis843-f3 .hdr830-tab{border-radius:2px!important;border-bottom:3px solid var(--v843-acc)}',
    'body.vis843-f4 .nav830-tile{border:2px solid var(--v843-acc)!important;box-shadow:0 0 14px -4px var(--v843-wacc)}',
    'body.vis843-f4 .hdr830-tab{border-radius:999px!important}',
    'body.vis843-f6 .hdr830-tab,body.vis843-f7 .hdr830-tab{text-transform:uppercase;letter-spacing:.04em}',
    'body.vis843-f8 .nav830-tile{background:transparent!important;border:1px solid var(--v843-mut)!important}',
    'body.vis843-f8 .hdr830-tab{border-radius:0!important}',
    'body.vis843-f9 .nav830-tile{border-left:5px solid var(--v843-acc)!important}',
    '.v843-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:10px}',
    '.v843-tile{display:block;width:100%;text-align:left;padding:8px;border-radius:14px;border:2px solid transparent;min-height:104px}',
    '.v843-tile.sel{border-color:#fff;box-shadow:0 0 0 3px var(--v843-acc)}',
    '.v843-tile:active{filter:brightness(1.3)}',
    '.v843-sw{width:44px;height:44px;min-height:44px;border-radius:50%;border:2px solid rgba(128,128,128,.45);flex:none;padding:0}',
    '.v843-sw.sel{border-color:#fff;box-shadow:0 0 0 3px var(--v843-acc)}',
    'input.v843-color{width:58px;height:48px;border:2px solid rgba(128,128,128,.45);border-radius:12px;background:transparent;padding:3px;flex:none;cursor:pointer}'
  ].join('\n');
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  function applyBody() {
    var s = state(), e = eff(s);
    document.body.classList.toggle('vis843-on', !!s.on);
    for (var i = 0; i < 10; i++) document.body.classList.toggle('vis843-f' + i, !!s.on && famOf(s.n) === i);
    var r = document.documentElement.style;
    r.setProperty('--v843-acc', e.acc); r.setProperty('--v843-wacc', e.wacc);
    r.setProperty('--v843-card', e.card); r.setProperty('--v843-mut', e.mut);
    r.setProperty('--v843-border', e.border);
  }
  function rerender() { applyBody(); safe(function () { render(); }); }

  /* ---------- aperçu immédiat (maquette fidèle aux couleurs) ---------- */
  function previewHTML(s) {
    var e = eff(s), fam = FAMILIES[famOf(s.n)];
    var tab = function (label, on) {
      return '<span style="padding:7px 14px;border-radius:' + (famOf(s.n) === 2 ? '4px' : '999px') + ';font-size:14px;font-weight:700;' +
        (on ? 'background:' + e.acc + ';color:' + e.onAcc : 'color:' + e.mut + ';border:1px solid ' + e.border) + '">' + label + '</span>';
    };
    var card = function (icon, name, sub, val) {
      return '<div style="background:' + e.card + ';border:1px solid ' + e.border + ';border-radius:' + fam.r + 'px;padding:12px 14px;display:flex;align-items:center;gap:12px;min-width:0">' +
        '<span style="font-size:24px;flex:none">' + icon + '</span><span style="flex:1;min-width:0">' +
        '<b style="display:block;font-size:16px;color:' + e.txt + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + name + '</b>' +
        '<span style="display:block;font-size:12.5px;color:' + e.mut + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + sub + '</span></span>' +
        '<b style="font-size:20px;color:' + e.wacc + ';flex:none">' + val + '</b></div>';
    };
    return '<div data-v843-preview style="background:' + e.bgCss + ';border-radius:18px;padding:16px;color:' + e.txt +
      ';font-family:\'' + fam.font + '\',Inter,sans-serif;border:1px solid ' + e.border + '">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">' + tab('Accueil', false) + tab('Route', true) + tab('Voiture', false) + tab('Loisirs', false) + tab('Outils', false) + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">' +
      card('⛽', 'Stations', 'Prix autour de toi', '1,729 €') +
      card('📍', 'Autour de moi', 'Parking le plus proche', '350 m') +
      card('🚊', 'Tram et bus', 'Prochain tram A', '4 min') +
      card('🧳', 'Voyages', 'Péage estimé', '8,40 €') +
      '</div>' +
      '<div style="margin-top:12px;font-size:13.5px;color:' + e.mut + '">N°' + s.n + '/100 · ' + esc843(nameOf(s.n)) +
      ' — ' + esc843(fam.desc) + '.</div></div>';
  }

  /* ---------- page « 100 visuels » ---------- */
  var ACCENTS = ['#e02323', '#ff7a45', '#f97316', '#facc15', '#c9a227', '#a3e635', '#10b981', '#14b8a6', '#22d3ee', '#2f7bff', '#8b5cf6', '#e879f9', '#ec4899', '#f8fafc'];
  var FONDS = ['#0c0508', '#050a18', '#0d1d3d', '#04120d', '#0d061f', '#140a04', '#041414', '#150512', '#101008', '#faf5ea', '#eee3cd', '#ffffff'];
  var CARTES = ['#180a0e', '#0a1226', '#16294f', '#1a150b', '#072017', '#1c0e3a', '#281308', '#062624', '#2c0922', '#20200e', '#fffdf7', '#f3ead6'];

  function colorRow(p, label, champ, valeur, pastilles) {
    var sw = pastilles.map(function (c) {
      return '<button type="button" class="v843-sw' + (valeur.toLowerCase() === c ? ' sel' : '') + '" data-act="vis843:sw:' + champ + ':' + c +
        '" aria-label="' + esc843(label) + ' ' + c + '" style="background:' + c + '"></button>';
    }).join('');
    return '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid ' + p.border + '">' +
      '<b style="flex:0 0 150px;font-size:15.5px">' + label + '</b>' +
      '<span style="display:flex;gap:7px;flex-wrap:wrap;align-items:center">' + sw + '</span>' +
      '<label style="display:flex;align-items:center;gap:8px;font-size:13.5px;color:' + p.mut + '">Ma couleur' +
      '<input type="color" class="v843-color" data-v843-color="' + champ + '" value="' + valeur + '" aria-label="Choisir ma couleur : ' + esc843(label) + '"></label>' +
      '<span style="font-size:13px;color:' + p.mut + '">' + valeur + '</span></div>';
  }

  function tileHTML(n, s) {
    var pal = PALETTES[palOf(n)], fam = FAMILIES[famOf(n)];
    var sel = s.on && s.n === n;
    return '<button type="button" class="v843-tile' + (sel ? ' sel' : '') + '" data-act="vis843:n:' + n + '" ' +
      'aria-label="Visuel numéro ' + n + ' : ' + esc843(nameOf(n)) + (sel ? ' (choisi)' : '') + '" ' +
      'style="background:linear-gradient(150deg,' + pal.bg1 + ',' + pal.bg2 + ' 62%);color:' + pal.txt + '">' +
      '<span style="display:flex;gap:5px;margin-bottom:8px"><span style="background:' + pal.acc + ';color:' + pal.onAcc + ';border-radius:999px;padding:3px 10px;font-size:11px;font-weight:800">Route</span>' +
      '<span style="border:1px solid ' + pal.border + ';color:' + pal.mut + ';border-radius:999px;padding:3px 10px;font-size:11px;font-weight:700">Voiture</span></span>' +
      '<span style="display:block;background:' + pal.card + ';border:1px solid ' + pal.border + ';border-radius:' + Math.min(fam.r, 16) + 'px;padding:7px 9px;margin-bottom:6px">' +
      '<b style="font-size:12.5px">⛽ Stations</b> <b style="float:right;color:' + pal.wacc + ';font-size:13px">1,729 €</b></span>' +
      '<span style="display:block;background:' + pal.card + ';border:1px solid ' + pal.border + ';border-radius:' + Math.min(fam.r, 16) + 'px;padding:7px 9px;margin-bottom:8px">' +
      '<b style="font-size:12.5px">🚊 Tram</b> <b style="float:right;color:' + pal.wacc + ';font-size:13px">4 min</b></span>' +
      '<b style="display:block;font-size:14px">N°' + n + (sel ? ' ✓' : '') + '</b>' +
      '<span style="display:block;font-size:11.5px;color:' + pal.mut + ';line-height:1.3">' + esc843(fam.name) + '</span></button>';
  }

  function page(p) {
    var s = state(), e = eff(s), fam = FAMILIES[famOf(s.n)], pal = PALETTES[palOf(s.n)];
    var profil = safe(function () { return profiles()[prof()]; }, 'mon profil');
    var wall = safe(function () { return pv('wall', ''); }, '');
    var chip = function (act, label, on) {
      return '<button type="button" data-act="' + act + '" style="min-height:48px;padding:9px 16px;border-radius:12px;font-size:15px;font-weight:700;' +
        (on ? 'background:' + e.acc + ';color:' + e.onAcc : 'background:' + p.card2 + ';color:' + p.txt + ';border:1px solid ' + p.border) + '">' + label + '</button>';
    };
    var html = '';
    html += '<div style="font-size:15px;color:' + p.mut + ';margin:0 0 12px;line-height:1.5">Les <b style="color:' + p.txt + '">100 visuels</b> du PDF, codés ici : touche un numéro, il s’applique <b style="color:' + p.txt + '">tout de suite</b> à toute l’appli. Ensuite, change les couleurs à ta guise. Ton choix est enregistré pour le profil <b style="color:' + p.txt + '">' + esc843(profil) + '</b> (chaque profil a le sien). Par défaut : le <b style="color:' + p.txt + '">bleu n°12</b>.</div>';

    /* lignes cherchables */
    if (typeof setRow === 'function') {
      html += setRow(p, 'Choisir un visuel (1 à 100)', 'Actuel : n°' + s.n + ' · ' + nameOf(s.n) + (s.on ? '' : ' (coupé : couleurs d’avant)'),
        chip('vis843:prev', '‹ Précédent', false) + chip('vis843:next', 'Suivant ›', false));
      html += setRow(p, 'Couleurs du visuel : palette, accent, fond, cartes', 'Pastilles ou « Ma couleur », aperçu immédiat ci-dessous.', '');
      html += setRow(p, 'Enregistrer le visuel dans mon profil', 'Profil ' + esc843(profil) + ' : visuel n°' + s.n + ' et tes couleurs.',
        chip('vis843:save', '💾 Enregistrer pour ' + esc843(profil), true));
    }

    html += '<div style="margin:14px 0">' + previewHTML(s) + '</div>';
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 6px">' +
      chip('vis843:onoff', s.on ? '↩ Couleurs d’avant (couper le visuel)' : '🎨 Remettre le visuel n°' + s.n, !s.on) +
      chip('vis843:bleu12', '🔵 Revenir au bleu n°12', s.on && s.n === 12 && !Object.keys(s.ov).length) +
      chip('vis843:resetov', 'Effacer mes couleurs perso', false) +
      (wall ? chip('vis843:walloff', 'Mettre le fond du visuel (enlever le fond photo)', false) : '') +
      '</div>';
    if (wall) html += '<div style="font-size:13.5px;color:' + p.mut + ';margin:4px 0 10px">Ton fond photo choisi à l’étape 1 garde la priorité sur le fond du visuel ; les cartes, l’accent et les chiffres suivent le visuel.</div>';

    /* palette + mise en page séparément */
    html += '<h3 style="font-size:18px;margin:18px 0 8px">Palette (garde la mise en page « ' + esc843(fam.name) + ' »)</h3><div style="display:flex;gap:8px;flex-wrap:wrap">' +
      PALETTES.map(function (x, i) {
        return '<button type="button" data-act="vis843:pal:' + i + '" style="min-height:52px;padding:8px 14px;border-radius:12px;font-size:14.5px;font-weight:700;background:linear-gradient(150deg,' + x.bg1 + ',' + x.bg2 + ');color:' + x.txt + ';border:2px solid ' + (palOf(s.n) === i ? x.acc : x.border) + '">' +
          '<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:' + x.acc + ';vertical-align:-2px;margin-right:7px"></span>' + esc843(x.name) + '</button>';
      }).join('') + '</div>';
    html += '<h3 style="font-size:18px;margin:18px 0 8px">Mise en page (garde la palette « ' + esc843(pal.name) + ' »)</h3><div style="display:flex;gap:8px;flex-wrap:wrap">' +
      FAMILIES.map(function (x, i) { return chip('vis843:fam:' + i, (i + 1) + '. ' + esc843(x.name), famOf(s.n) === i); }).join('') + '</div>';

    /* couleurs à sa guise */
    html += '<h3 style="font-size:18px;margin:20px 0 2px">Mes couleurs, à ma guise</h3>' +
      '<div style="font-size:13.5px;color:' + p.mut + '">Touche une pastille ou « Ma couleur » : l’aperçu ci-dessus et toute l’appli changent immédiatement.</div>';
    html += colorRow(p, 'Accent (onglet actif)', 'acc', e.acc, ACCENTS);
    html += colorRow(p, 'Chiffres et valeurs', 'wacc', e.wacc, ACCENTS);
    html += colorRow(p, 'Fond, début du dégradé', 'bg1', e.bg1, FONDS);
    html += colorRow(p, 'Fond, fin du dégradé', 'bg2', e.bg2, FONDS);
    html += colorRow(p, 'Cartes', 'card', e.cardHex, CARTES);
    html += colorRow(p, 'Boutons et panneaux', 'card2', e.card2, CARTES);
    html += colorRow(p, 'Texte', 'txt', e.txt, ['#ffffff', '#fff5f2', '#eef4ff', '#f7ecd0', '#ecfdf3', '#1c1913', '#16171a']);
    html += colorRow(p, 'Texte secondaire', 'mut', e.mut, ['#d8b4ac', '#a9bede', '#c2ab74', '#a7cbb6', '#c0aee8', '#77694d', '#9a9ba3']);

    /* les 100, groupés par palette comme le PDF */
    html += '<h3 style="font-size:18px;margin:22px 0 4px">Les 100 visuels, un par un</h3>' +
      '<div style="font-size:13.5px;color:' + p.mut + ';margin-bottom:6px">Même numérotation que le PDF : 10 palettes × 10 mises en page. Touche un visuel pour l’appliquer.</div>';
    for (var pi = 0; pi < 10; pi++) {
      html += '<h4 style="font-size:15.5px;margin:16px 0 8px">N°' + (pi * 10 + 1) + ' à ' + (pi * 10 + 10) + ' · ' + esc843(PALETTES[pi].name) + '</h4><div class="v843-grid">';
      for (var fi = 0; fi < 10; fi++) html += tileHTML(numOf(fi, pi), s);
      html += '</div>';
    }
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:20px 0 4px">' +
      chip('vis843:save', '💾 Enregistrer pour ' + esc843(profil), true) +
      chip('vis843:bleu12', '🔵 Revenir au bleu n°12', false) + '</div>';
    return html;
  }

  /* bandeau en haut de Thèmes et couleurs */
  function banner(p) {
    var s = state(), e = eff(s);
    return '<div data-v843-banner style="background:' + e.bgCss + ';color:' + e.txt + ';border:1px solid ' + e.border +
      ';border-radius:16px;padding:14px 16px;margin:0 0 14px;display:flex;align-items:center;gap:14px;flex-wrap:wrap">' +
      '<span style="flex:1;min-width:220px"><b style="display:block;font-size:17px">🎨 100 visuels — actuel : n°' + s.n + ' · ' + esc843(nameOf(s.n)) + (s.on ? '' : ' (coupé)') + '</b>' +
      '<span style="display:block;font-size:13.5px;color:' + e.mut + ';margin-top:2px">Choisis un visuel et modifie les couleurs à ta guise (palette, accent, fond, cartes), aperçu immédiat, enregistré par profil.</span></span>' +
      '<button type="button" data-act="vis843:open" style="min-height:52px;padding:10px 20px;border-radius:13px;background:' + e.acc + ';color:' + e.onAcc + ';font-size:16px;font-weight:800;border:0">Ouvrir les 100 visuels</button></div>';
  }

  /* ---------- rangement dans les Réglages ---------- */
  var CAT = 'Accueil et affichage';
  safe(function () {
    if (typeof SETCATS === 'undefined') return;
    var c = SETCATS.find(function (x) { return x[1].some(function (su) { return su[0] === 'Apparence'; }); }) || SETCATS[0];
    CAT = c[0];
    if (!c[1].some(function (su) { return su[0] === '100 visuels'; })) c[1].push(['100 visuels', page]);
    var i = c[1].findIndex(function (su) { return su[0] === 'Apparence'; });
    if (i >= 0 && !c[1][i][1].__v843) {
      var old = c[1][i][1];
      var f = function (p) { return banner(p) + safe(function () { return old(p); }, ''); };
      f.__v843 = true; c[1][i] = [c[1][i][0], f];
    }
    if (window.Settings796 && Settings796.ORDER) {
      Settings796.ORDER.flat().forEach(function (r) {
        if (r.label === 'Apparence et lecture' && !r.pages.some(function (x) { return x[1] === '100 visuels'; })) {
          var j = r.pages.findIndex(function (x) { return x[1] === 'Apparence'; });
          r.pages.splice(j >= 0 ? j + 1 : r.pages.length, 0, [CAT, '100 visuels']);
        }
      });
    }
    if (window.Settings720) Settings720.index = null;
  });

  /* ---------- actions ---------- */
  function setN(n) {
    var s = state(); s.n = Math.min(100, Math.max(1, n)); s.on = true; s.ov = {};
    save(s); rerender();
    safe(function () { toast('Visuel n°' + s.n + ' · ' + nameOf(s.n) + ' appliqué'); });
  }
  var act0 = window.act;
  window.act = function (a) {
    if (typeof a !== 'string' || a.indexOf('vis843:') !== 0) return act0.apply(this, arguments);
    var parts = a.split(':'), op = parts[1], s = state();
    if (op === 'open') { safe(function () { openSet(CAT, '100 visuels'); }); rerender(); return; }
    if (op === 'n') { setN(+parts[2]); return; }
    if (op === 'prev') { setN(((s.n - 2) % 100 + 100) % 100 + 1); return; }
    if (op === 'next') { setN(s.n % 100 + 1); return; }
    if (op === 'pal') { setN(numOf(famOf(s.n), +parts[2])); return; }
    if (op === 'fam') { setN(numOf(+parts[2], palOf(s.n))); return; }
    if (op === 'sw') { s.on = true; s.ov[parts[2]] = parts[3]; save(s); rerender(); return; }
    if (op === 'onoff') { s.on = !s.on; save(s); rerender(); safe(function () { toast(s.on ? 'Visuel n°' + s.n + ' remis' : 'Couleurs d’avant remises'); }); return; }
    if (op === 'bleu12') { s.on = true; s.n = 12; s.ov = {}; save(s); rerender(); safe(function () { toast('Bleu n°12 · Liste éditoriale · Bleu nuit'); }); return; }
    if (op === 'resetov') { s.ov = {}; save(s); rerender(); safe(function () { toast('Couleurs du visuel n°' + s.n + ' remises'); }); return; }
    if (op === 'walloff') { safe(function () { store.set('wall_' + prof(), ''); }); rerender(); return; }
    if (op === 'save') {
      save(s, true);
      var profil = safe(function () { return profiles()[prof()]; }, 'ton profil');
      safe(function () { toast('💾 Visuel n°' + s.n + ' enregistré pour ' + profil); });
      rerender(); return;
    }
    return act0.apply(this, arguments);
  };

  /* sélecteur de couleur : aperçu immédiat pendant le choix, appliqué à la fermeture */
  document.addEventListener('input', function (ev) {
    var inp = ev.target;
    if (!inp || !inp.getAttribute || !inp.getAttribute('data-v843-color')) return;
    var s = state(); s.on = true; s.ov[inp.getAttribute('data-v843-color')] = inp.value;
    save(s); applyBody();
    var prev = document.querySelector('[data-v843-preview]');
    if (prev) { var t = document.createElement('template'); t.innerHTML = previewHTML(s); prev.replaceWith(t.content.firstChild); }
    var ban = document.querySelector('[data-v843-banner]');
    if (ban) { var e = eff(s); ban.style.background = e.bgCss; ban.style.color = e.txt; }
  });
  document.addEventListener('change', function (ev) {
    var inp = ev.target;
    if (!inp || !inp.getAttribute || !inp.getAttribute('data-v843-color')) return;
    rerender();
  });

  /* boutons du panneau ℹ️ : ouvrir les réglages / revoir le comparateur */
  var bOpen = document.getElementById('infoVis843Open');
  if (bOpen) bOpen.addEventListener('click', function () {
    var info = document.getElementById('info830'); if (info) info.classList.remove('on');
    safe(function () { tab = 'settings'; openSet(CAT, '100 visuels'); }); rerender();
  });
  var bCap = document.getElementById('infoBleu12Capture');
  if (bCap) bCap.addEventListener('click', function () {
    var info = document.getElementById('info830'); if (info) info.classList.remove('on');
    if (window.Onglets100) Onglets100.open(12, 'accueil');
  });

  window.Visuels843 = {
    FAMILIES: FAMILIES, PALETTES: PALETTES, state: state, eff: eff,
    nameOf: nameOf, setN: setN, page: page, previewHTML: previewHTML,
    count: function () { return FAMILIES.length * PALETTES.length; }
  };

  applyBody();
  if (/visuels843/.test(window.location.hash || '')) {
    setTimeout(function () { safe(function () { tab = 'settings'; openSet(CAT, '100 visuels'); }); rerender(); }, 900);
  }
  setTimeout(rerender, 700);
  setTimeout(rerender, 1800);
})();
