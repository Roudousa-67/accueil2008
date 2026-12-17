/* 8.37 : demandes Roudousa (avant validation, image à l'appui).
   1. Égaliseur derrière le lecteur : un peu plus visible, et ses
      couleurs s'adaptent à la pochette en cours (couleurs lues dans
      l'image de la pochette ; logo de la radio compris). La pochette
      s'affiche automatiquement à chaque musique / radio : dès que
      l'appli ou la radio envoie une image, elle est posée dans le
      lecteur (et re-posée après chaque réaffichage) ; sans image,
      une pochette colorée aux couleurs de l'appli / de la station
      prend sa place, jamais de trou. Le titre et le chanteur restent
      bien lisibles : voile sombre derrière l'écriture, barres derrière.
   2. Ligne rouge sous la barre du haut : descendue d'un tout petit
      peu (6 px) pour ne plus être collée à l'onglet Accueil, partout
      pareil, sans déplacer ni les onglets ni le contenu.
   3. Raccourcis de gauche enlevés et mis dans le dock du bas, là où
      il y a Radio / Réglages : une seule rangée en bas à droite —
      Accueil · GPS · Musique · Radio · Téléphone · Réglages · Applis
      · CarPlay / AA · Ma voiture — sans doublon (Musique, Radio et
      Réglages n'y sont qu'une fois). La barre de gauche et sa
      languette disparaissent, l'Accueil prend toute la largeur.
      Réversible : Réglages › Barre de raccourcis › Position peut
      remettre la barre à gauche, et le crayon ✎ / l'appui long
      modifient toujours les raccourcis du bas. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };

 const st = document.createElement('style');
 st.id = 'accueil837css';
 st.textContent = [
  /* 2. Ligne rouge descendue d'un tout petit peu (6 px dans le noir
     sous la barre), identique sous toutes les barres du haut. */
  '#screen .hdr830::after,#screen .nav830-bar::after,#screen .st830-head::after,#screen .am830-head::after,#screen .tb830-head::after,#screen .vy830-head::after,#screen .ent830-head::after,#stage .ovh::after{bottom:-6px!important}',
  /* 1. Égaliseur un peu plus visible, couleurs de la pochette
     (--eq837a / --eq837b posées par le script ci-dessous). */
  '.eqbg836{opacity:.92!important}',
  '.eqbg836 i{background:linear-gradient(180deg,var(--eq837a,rgba(224,49,43,.62)),var(--eq837b,rgba(224,49,43,.14)))!important}',
  '.eqbg836 i:nth-child(even){background:linear-gradient(180deg,var(--eq837c,rgba(255,122,26,.58)),var(--eq837b,rgba(224,49,43,.14)))!important}',
  /* Halo aux couleurs de la pochette derrière le lecteur. */
  '#screen .lecteur836,#screen .media730{background-image:radial-gradient(130% 170% at 88% 108%,var(--eq837glow,transparent),transparent 62%)!important}',
  /* Titre et chanteur toujours bien lisibles par-dessus les barres. */
  '#screen .lecteur836-meta,#screen .media730 .meta730{background:linear-gradient(90deg,rgba(8,8,12,.82),rgba(8,8,12,.60) 74%,rgba(8,8,12,0))!important}',
  /* Pochette de remplacement (pas d'image envoyée) : dégradé aux
     couleurs de l'appli / de la station, note de musique par-dessus. */
  '#screen button[data-act="mArt"].pochette837{background:linear-gradient(145deg,var(--eq837solida,#e0312b),var(--eq837solidb,#7a140f))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -14px 24px rgba(0,0,0,.35)!important}',
  '#screen button[data-act="mArt"].pochette837 svg{color:#fff!important;opacity:.95;filter:drop-shadow(0 2px 5px rgba(0,0,0,.45))}',
  /* 3. Dock du bas : les 9 raccourcis sur une seule rangée, icônes
     un peu plus petites pour que tout tienne sans rien couper. */
  '#screen .dockbas837{gap:2px!important}',
  '#screen .dockbas837 [data-act="bar754:edit"]{overflow:visible!important}',
  '#screen .dockbas837-btn{gap:5px!important;min-width:0!important;width:100%!important;padding:2px 0!important}',
  '#screen .dockbas837-btn>span:first-child{width:46px!important;height:46px!important}',
  '#screen .dockbas837-btn>span:first-child svg{width:25px!important;height:25px!important}',
  '#screen .dockbas837-btn>span:last-child{font-size:12.5px!important;font-weight:600!important;max-width:100%!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
  '#stage.r830-compact #screen .dockbas837-btn>span:first-child,#stage.r830-short #screen .dockbas837-btn>span:first-child{width:40px!important;height:40px!important}',
  '#stage.r830-compact #screen .dockbas837-btn>span:last-child,#stage.r830-short #screen .dockbas837-btn>span:last-child{font-size:11.5px!important}'
 ].join('\n');
 (document.head || document.documentElement).appendChild(st);

 /* ---------- 3. Raccourcis de gauche -> dock du bas ---------- */
 const MERGED = ['d:home', 'd:gps', 'd:music', 'd:radio', 'd:phone', 'd:settings', 'd:apps', 'd:carplay', 'd:car'];
 safe(() => {
  if (typeof store === 'undefined') return;
  if (!store.get('raccBas837', false)) {
   for (let i = 0; i < 3; i++) {
    const cur = store.get('arApps_' + i, ['d:radio', 'd:settings', 'd:music', 'd:carplay', 'd:car']);
    const extra = (Array.isArray(cur) ? cur : []).filter(k => MERGED.indexOf(k) < 0);
    store.set('arApps_' + i, MERGED.concat(extra).slice(0, 12));
    store.set('dockPos_' + i, 'cachee'); /* barre de gauche enlevée */
   }
   store.set('dockFold807', true);
   store.set('raccBas837', true);
  }
 });

 /* Tuile Accueil (absente de l'ancien dock du bas) + libellé Applis. */
 safe(() => {
  const t0 = window.arTile;
  if (typeof t0 !== 'function' || t0.__837) return;
  const wrapped = function (k, s, p) {
   if (k === 'd:home') {
    const fam = safe(() => icf(), '') || 'autoradio';
    const tile = safe(() => icTile(fam, 'home', '#E0312B', s, p), '') ||
      '<span style="width:' + s + 'px;height:' + s + 'px;border-radius:22%;background:#202127;display:flex;align-items:center;justify-content:center;color:#fff">' +
      safe(() => ic('home', Math.round(s * 0.52), '#fff', 2), '') + '</span>';
    return [tile, 'Accueil'];
   }
   const out = t0.apply(this, arguments);
   if (k === 'd:apps' && out) out[1] = 'Applis';
   if (k === 'd:carplay' && out) out[1] = 'CarPlay/AA'; /* tient entier dans la rangée de 9 */
   return out;
  };
  wrapped.__837 = true;
  window.arTile = wrapped;
 });

 /* Rangée du bas : tout sur une ligne (plus de pages de 6), le
    crayon ✎ et l'édition (appui long) restent comme avant. */
 safe(() => {
  if (typeof GBLOCKS === 'undefined' || !GBLOCKS.apps || GBLOCKS.apps.__837) return;
  const r0 = GBLOCKS.apps.r;
  GBLOCKS.apps.r = function (p, w, h) {
   if (!(w >= 3 && h <= 1.5)) return r0.apply(this, arguments);
   const L = safe(() => arApps(), []) || [];
   const edit = safe(() => arEdit, false);
   const compact = safe(() => window.Compact720 && Compact720.compact(), false);
   const s = compact ? 40 : (L.length > 7 ? 46 : 64);
   const items = L.map((k, i) => {
    const tn = safe(() => window.arTile(k, s, p), ['', '?']) || ['', '?'];
    return '<div style="position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center">' +
     '<button class="dockbas837-btn" data-act="' + (edit ? 'arapp:pick:' + i : 'arapp:open:' + i) + '" aria-label="' + esc(tn[1]) + '" style="display:flex;flex-direction:column;align-items:center;gap:5px;color:' + p.txt + ';' + (edit ? 'animation:fjig .28s infinite alternate' : '') + '">' + tn[0] + '<span>' + esc(tn[1]) + '</span></button>' +
     (edit ? '<button data-act="arapp:del:' + i + '" aria-label="Retirer" style="position:absolute;top:-8px;right:2px;width:28px;height:28px;border-radius:50%;background:#E53935;color:#fff;font-size:20px;font-weight:800;line-height:28px;box-shadow:0 2px 6px #0008">−</button>' : '') +
     '</div>';
   }).join('');
   const plus = edit && L.length < 12
    ? '<div style="flex:1 1 0;min-width:0;display:flex;justify-content:center"><button data-act="arapp:pick:new" style="display:flex;flex-direction:column;align-items:center;gap:5px;color:' + p.txt + '"><span style="width:' + s + 'px;height:' + s + 'px;border-radius:22%;border:2px dashed ' + p.txt + '88;display:flex;align-items:center;justify-content:center;font-size:30px">+</span><span style="font-size:12.5px;font-weight:600">Ajouter</span></button></div>' : '';
   const done = edit ? '<button data-act="arapp:done" style="position:absolute;top:8px;right:10px;height:34px;padding:0 14px;border-radius:17px;background:' + p.acc + ';color:' + p.onAcc + ';font-weight:700;font-size:14px;z-index:2">OK</button>' : '';
   const pen = edit || safe(() => window.Try750 && !Try750.on('bar754'), false) ? ''
    : '<button data-act="bar754:edit" aria-label="Modifier les raccourcis" style="position:absolute;top:4px;right:6px;width:30px;height:30px;border-radius:50%;background:' + p.card2 + ';color:' + p.txt + ';font-size:13px;line-height:1;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px #0005;z-index:2">✎</button>';
   return '<div data-arapps data-dockbas837 class="dockbas837" style="' +
    card(p, 'position:relative;padding:8px 40px 8px 8px;display:flex;justify-content:space-around;align-items:center;height:100%') +
    '">' + items + plus + done + pen + '</div>';
  };
  GBLOCKS.apps.__837 = true;
 });

 /* Accueil et Applis du dock du bas ouvrent ce qu'ouvrait la barre
    de gauche ; l'appui long garde son menu (modifier / retirer…). */
 const act0 = window.act;
 if (typeof act0 === 'function') window.act = function (a, long) {
  if (typeof a === 'string' && !long && a.indexOf('arapp:open:') === 0) {
   const i = +a.slice('arapp:open:'.length);
   const it = safe(() => (arApps() || [])[i], '');
   if (it === 'd:home') return act0.call(this, 'nav730:home', long);
   if (it === 'd:apps') return act0.call(this, 'nav730:apps', long);
  }
  return act0.apply(this, arguments);
 };

 /* ---------- 1. Pochette automatique + couleurs de l'égaliseur ---------- */
 const hsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) {
   if (mx === r) h = ((g - b) / d) % 6;
   else if (mx === g) h = (b - r) / d + 2;
   else h = (r - g) / d + 4;
   h *= 60; if (h < 0) h += 360;
  }
  const l = (mx + mn) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return [h, s, l];
 };
 const vivid = (h, s, l) => [Math.round(h), Math.max(0.62, Math.min(0.95, s)), Math.max(0.50, Math.min(0.66, l))];
 const rgba = (c, a) => 'hsla(' + c[0] + ',' + Math.round(c[1] * 100) + '%,' + Math.round(c[2] * 100) + '%,' + a + ')';
 const solid = c => 'hsl(' + c[0] + ',' + Math.round(c[1] * 100) + '%,' + Math.round(c[2] * 100) + '%)';

 /* Couleurs de secours selon l'appli / la station, sinon teinte
    stable tirée du nom : l'égaliseur s'adapte même sans pochette. */
 function fallbackColors(m) {
  const name = ((m && (m.app || '')) + ' ' + (m && (m.title || '')) + ' ' + (m && (m.pkg || ''))).toLowerCase();
  const known = [[/spotify/, 141], [/youtube|yt music/, 0], [/deezer/, 265], [/apple music|itunes/, 350],
   [/amazon/, 199], [/tidal/, 210], [/soundcloud/, 24], [/radio|fm|dab/, 32], [/podcast/, 275]];
  for (const [re, h] of known) if (re.test(name)) return [vivid(h, 0.85, 0.56), vivid(h + 38, 0.85, 0.56)];
  let x = 0; for (let i = 0; i < name.length; i++) x = (x * 31 + name.charCodeAt(i)) >>> 0;
  const h = x % 360;
  return [vivid(h, 0.8, 0.56), vivid(h + 42, 0.8, 0.56)];
 }

 /* Lecture des couleurs dominantes de la pochette (2 teintes vives).
    Image illisible (droits, logo externe protégé…) : secours ci-dessus. */
 const cache = {};
 function extract(src, done) {
  if (cache[src]) { if (cache[src] !== 'pending') done(cache[src]); return; }
  cache[src] = 'pending';
  const img = new Image();
  if (/^https?:/i.test(src)) img.crossOrigin = 'anonymous';
  img.onload = () => safe(() => {
   const cv = document.createElement('canvas'); cv.width = 28; cv.height = 28;
   const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, 28, 28);
   const px = cx.getImageData(0, 0, 28, 28).data;
   const bins = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
   let aw = 0, ar = 0, ag = 0, ab = 0;
   for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2], a = px[i + 3];
    if (a < 140) continue;
    const [h, s, l] = hsl(r, g, b);
    aw++; ar += r; ag += g; ab += b;
    const w = s * s * (l > 0.08 && l < 0.94 ? 1 : 0.15);
    if (w < 0.02) continue;
    const bin = bins[Math.floor(h / 30) % 12];
    bin.w += w; bin.r += r * w; bin.g += g * w; bin.b += b * w;
   }
   const ranked = bins.filter(b => b.w > 0).sort((x, y) => y.w - x.w);
   let cols = null;
   if (ranked.length && ranked[0].w > 6) {
    const c1 = vivid(...hsl(ranked[0].r / ranked[0].w, ranked[0].g / ranked[0].w, ranked[0].b / ranked[0].w));
    const second = ranked.find(b => {
     const c = hsl(b.r / b.w, b.g / b.w, b.b / b.w);
     const d = Math.abs(c[0] - c1[0]) % 360;
     return Math.min(d, 360 - d) >= 55;
    });
    const c2 = second
     ? vivid(...hsl(second.r / second.w, second.g / second.w, second.b / second.w))
     : vivid(c1[0] + 42, c1[1], c1[2]);
    cols = [c1, c2];
   } else if (aw) {
    const c = hsl(ar / aw, ag / aw, ab / aw);
    if (c[1] > 0.12) cols = [vivid(c[0], c[1], c[2]), vivid(c[0] + 42, c[1], c[2])];
   }
   cache[src] = cols || 'fail';
   done(cache[src]);
  }, done(cache[src] = 'fail'));
  img.onerror = () => { cache[src] = 'fail'; done('fail'); };
  img.src = src;
 }

 function applyColors(cardEl, cols) {
  if (!cardEl || !cols || cols === 'fail') return;
  cardEl.style.setProperty('--eq837a', rgba(cols[0], 0.62));
  cardEl.style.setProperty('--eq837b', rgba(cols[0], 0.14));
  cardEl.style.setProperty('--eq837c', rgba(cols[1], 0.58));
  cardEl.style.setProperty('--eq837glow', rgba(cols[0], 0.20));
  cardEl.style.setProperty('--eq837solida', solid(cols[0]));
  cardEl.style.setProperty('--eq837solidb', solid([cols[1][0], cols[1][1], Math.max(0.30, cols[1][2] - 0.18)]));
 }

 const tick = () => safe(() => {
  const m = typeof media !== 'undefined' ? media : null;
  document.querySelectorAll('#screen button[data-act="mArt"]').forEach(btn => {
   let cardEl = btn;
   while (cardEl && cardEl.id !== 'screen' &&
          !(cardEl.querySelector && cardEl.querySelector('[data-act="mPlay"]') &&
            cardEl.querySelector('[data-k="mTitle"]'))) cardEl = cardEl.parentElement;
   if (!cardEl || cardEl.id === 'screen') cardEl = btn.parentElement;
   const img = btn.querySelector('img[data-img="mArt"]') || btn.querySelector('img');
   /* Pochette automatique : image envoyée par l'appli de musique,
      ou logo de la radio déjà posé dans le lecteur. */
   const src = (m && m.art) || (img && img.getAttribute('src')) || '';
   if (src && img) {
    if (img.getAttribute('src') !== src) img.src = src;
    img.style.display = 'block';
    btn.classList.remove('pochette837');
    const got = cache[src];
    if (got && got !== 'pending' && got !== 'fail') applyColors(cardEl, got);
    else if (got === 'fail') applyColors(cardEl, fallbackColors(m));
    else extract(src, cols => applyColors(cardEl, cols === 'fail' ? fallbackColors(m) : cols));
   } else {
    if (img) img.style.display = 'none';
    btn.classList.add('pochette837');
    applyColors(cardEl, fallbackColors(m));
   }
  });
 });
 /* À chaque nouveau titre / station, paint() repose titre et
    pochette : on ré-adapte les couleurs juste derrière. */
 safe(() => {
  const p0 = window.paint;
  if (typeof p0 === 'function' && !p0.__837) {
   const wrapped = function () { const r = p0.apply(this, arguments); tick(); return r; };
   wrapped.__837 = true;
   window.paint = wrapped;
  }
 });
 if (window.MutationObserver) {
  const mo = new MutationObserver(tick);
  const start = () => { const s = document.getElementById('screen'); if (s) mo.observe(s, { childList: true, subtree: true }); tick(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
 }
 setInterval(tick, 800); setTimeout(tick, 250); setTimeout(tick, 1100);
 window.Accueil837 = { tick, fallbackColors };
})();
