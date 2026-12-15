/* Point 6 IPTV + commandes au volant.
   - En bas du lecteur Télé, par-dessus l'image : une rangée de très gros
     boutons TRANSPARENTS avec texte ‹ Chaîne · Pause · Chaîne › · Son ·
     Plein écran (fond sombre translucide, bord blanc, ombre : visibles sur
     image claire comme sombre, toujours grands et touchables), et en
     secondaires plus petits : Petit écran, Arrêter,
     Image entière / Image remplie. L'écran de la télé est agrandi, les
     boutons ne prennent plus de place sous l'image.
   - Zap dans les favoris, sinon dans la catégorie affichée, avec un gros
     bandeau nom + programme quelques secondes. Son = couper / remettre
     (« Son coupé » quand c'est coupé). Pause bascule Pause / Reprendre.
   - Commandes au volant : touches média (MediaTrackNext/Previous,
     MediaPlayPause…), MediaSession (nexttrack/previoustrack/play/pause)
     et actions mPrev/mNext/mPlay. Le volume reste au volant / à
     l'autoradio. */
(function () {
  'use strict';
  var IP = window.Iptv820, TV = window.Tv822;
  if (!IP || !TV) return;
  var safe = function (f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  var escHtml = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  function cur() { return IP.T.cur || null; }
  function video() { return safe(function () { return IP.video(); }, null); }
  function isVod(c) { return !!(c && c.kind && c.kind !== 'live'); }
  function tvActive() { return !!(cur() && IP.T.from === 'tv'); }
  function radioPlaying() {
    return safe(function () {
      var AU = window.Applis818 && Applis818.AU;
      return !!(AU && AU.el && !AU.el.paused && AU.el.src);
    }, false);
  }

  /* ---------- Gros bandeau (zap, pause, son) ---------- */
  var bannerTimer = null, bannerFor = '';
  function banner(title, sub, ms) {
    var host = document.getElementById('stage') || document.body;
    var b = document.getElementById('tvzap830');
    if (!b) {
      b = document.createElement('div');
      b.id = 'tvzap830';
      b.setAttribute('role', 'status');
      host.appendChild(b);
    }
    b.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);bottom:118px;z-index:2950;max-width:88%;min-width:min(520px,80%);background:#000e;color:#fff;border:2px solid #ffffff44;border-radius:18px;padding:14px 26px;text-align:center;pointer-events:none;font-family:Inter,system-ui,sans-serif;box-shadow:0 10px 34px #000c';
    b.innerHTML = '<b style="display:block;font-size:27px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escHtml(title) + '</b>' +
      (sub ? '<span style="display:block;font-size:18px;color:#86efac;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escHtml(sub) + '</span>' : '');
    b.style.display = 'block';
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { b.style.display = 'none'; bannerFor = ''; }, ms || 3600);
  }
  function hideBanner() {
    var b = document.getElementById('tvzap830');
    if (b) b.style.display = 'none';
    bannerFor = '';
    if (bannerTimer) clearTimeout(bannerTimer);
  }
  function progText(it) {
    var nn = safe(function () { return TV.nowOf({ k822: it.k }); }, null);
    if (nn && nn.t) return 'Maintenant : ' + nn.t;
    return '';
  }
  function catName(it) {
    var c = safe(function () { return TV.catsOf('live').find(function (x) { return x.id === it.cat; }); }, null);
    return c ? c.name : '';
  }

  /* ---------- Zap : favoris, sinon catégorie affichée ---------- */
  function zapList() {
    var favs = safe(function () { return (TV.P().fav.live || []).filter(function (x) { return x && x.k; }); }, []);
    if (favs.length) return { list: favs, src: 'tes favoris' };
    var L = safe(function () { return TV.itemsOf('live'); }, []);
    var cat = TV.V.cat ? catName({ cat: TV.V.cat }) : '';
    return { list: L || [], src: cat ? 'la catégorie ' + cat : 'toutes les chaînes' };
  }
  function zap(d) {
    var c = cur();
    if (!c) { banner('Aucune chaîne en cours', 'Ouvre d’abord une chaîne dans Télé, puis zappe au volant', 2600); return false; }
    if (isVod(c)) { /* Film / épisode : les commandes au volant avancent / reculent de 30 s */
      var v = video();
      if (v) safe(function () { v.currentTime = Math.max(0, v.currentTime + (d > 0 ? 30 : -30)); });
      banner(c.name, d > 0 ? '⏩ + 30 secondes' : '⏪ − 30 secondes', 1800);
      return true;
    }
    if (IP.T.from !== 'tv') { /* Ancienne page Télé : zap existant (favoris / dernières) */
      safe(function () { IP.nextCh(d); });
      setTimeout(function () { var n = cur(); if (n) banner(n.name, '', 3000); sync(); }, 350);
      return true;
    }
    var z = zapList(), L = z.list;
    if (!L.length) { banner('Aucune chaîne à zapper', 'La liste est vide ou pas encore chargée', 2600); return false; }
    if (L.length === 1) { banner(L[0].name, 'Une seule chaîne dans ' + z.src, 2600); return false; }
    var i = L.findIndex(function (x) { return x.k === c.k822; });
    if (i < 0) i = L.findIndex(function (x) { return x.url && x.url === c.url; });
    var j = i < 0 ? (d > 0 ? 0 : L.length - 1) : ((i + d) % L.length + L.length) % L.length;
    var it = L[j];
    bannerFor = it.k;
    banner(it.name, progText(it) || (catName(it) ? 'Catégorie ' + catName(it) : ''), 3800);
    safe(function () { TV.play(it); });
    /* Le programme arrive parfois après : on complète le bandeau. */
    safe(function () {
      var p = TV.epgFetch(it);
      if (p && p.then) p.then(function () {
        if (bannerFor === it.k) {
          var t = progText(it);
          if (t) banner(it.name, t, 3000);
        }
      });
    });
    setTimeout(sync, 400);
    return true;
  }

  /* ---------- Pause / Son ---------- */
  function setPaused(want) {
    var c = cur(), v = video();
    if (!c || !v) { banner('Aucune chaîne en cours', 'Ouvre d’abord une chaîne dans Télé', 2400); return false; }
    if (want) { safe(function () { v.pause(); }); banner('⏸ Pause', c.name, 2000); }
    else { safe(function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); }); banner('▶ Reprendre', c.name, 2000); }
    setTimeout(sync, 120);
    return true;
  }
  function togglePause() {
    var v = video();
    if (!cur() || !v) { banner('Aucune chaîne en cours', 'Ouvre d’abord une chaîne dans Télé', 2400); return false; }
    return setPaused(!v.paused);
  }
  function toggleMute() {
    var c = cur(), v = video();
    if (!c || !v) { banner('Aucune chaîne en cours', 'Ouvre d’abord une chaîne dans Télé', 2400); return false; }
    v.muted = !v.muted;
    banner(v.muted ? '🔇 Son coupé' : '🔊 Son remis', c.name, 2000);
    setTimeout(sync, 60);
    return true;
  }
  function doFull() {
    if (!cur()) return false;
    safe(function () { window.act(TV.V.full ? 'tv822:fullx' : 'tv822:full'); });
    return true;
  }
  function doFit() {
    var fit = safe(function () { return IP.conf().fit; }, 'contain');
    safe(function () { window.act('tv820:fit:' + (fit === 'cover' ? 'contain' : 'cover')); });
    setTimeout(sync, 150);
    return true;
  }
  function action(a) {
    if (a === 'prev') return zap(-1);
    if (a === 'next') return zap(1);
    if (a === 'pause') return togglePause();
    if (a === 'mute') return toggleMute();
    if (a === 'full') return doFull();
    if (a === 'pip') { safe(function () { window.act('tv820:pip'); }); return true; }
    if (a === 'stop') { hideBanner(); safe(function () { window.act('tv820:stop'); }); setTimeout(sync, 200); return true; }
    if (a === 'fit') return doFit();
    return false;
  }

  /* ---------- Rangée de très gros boutons transparents sur l'image ---------- */
  function accent() {
    return safe(function () { return (window.curP || palette()).acc; }, null) || '#1f6fd1';
  }
  function barHtml() {
    var c = cur(), vod = isVod(c), acc = accent();
    var stage = document.getElementById('stage');
    var compact = !!(stage && stage.classList.contains('r830-compact'));
    var bigH = compact ? 54 : 66, bigF = compact ? 16 : 20;
    var big = function (a, label, main) {
      return '<button type="button" data-tvctl830-action="' + a + '" style="flex:1;min-width:0;min-height:' + bigH + 'px;padding:6px 4px;border-radius:14px;background:' + (main ? acc + 'b3' : 'rgba(8,12,18,.48)') + ';border:2px solid rgba(255,255,255,.65);box-shadow:0 2px 10px rgba(0,0,0,.45);text-shadow:0 1px 3px #000;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);color:#fff;font-size:' + bigF + 'px;font-weight:900;line-height:1.15;pointer-events:auto">' + label + '</button>';
    };
    var small = function (a, label) {
      return '<button type="button" data-tvctl830-action="' + a + '" style="flex:none;min-height:' + (compact ? 38 : 44) + 'px;padding:6px ' + (compact ? 12 : 16) + 'px;border-radius:999px;background:rgba(8,12,18,.48);color:#fff;border:2px solid rgba(255,255,255,.55);box-shadow:0 2px 8px rgba(0,0,0,.4);text-shadow:0 1px 3px #000;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);font-size:' + (compact ? 13.5 : 15) + 'px;font-weight:800;white-space:nowrap;pointer-events:auto">' + label + '</button>';
    };
    return '<div data-tvctl830="1" style="position:absolute;left:8px;right:8px;bottom:8px;z-index:6;background:linear-gradient(transparent,rgba(0,0,0,.38));padding:12px 2px 2px;border-radius:14px;pointer-events:none">' +
      '<div style="display:flex;gap:8px">' +
        big('prev', vod ? '‹ 30 s' : '‹ Chaîne', true) +
        big('pause', '⏸ Pause', false) +
        big('next', vod ? '30 s ›' : 'Chaîne ›', true) +
        big('mute', '🔊 Son', false) +
        big('full', '⛶ Plein écran', true) +
      '</div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:' + (compact ? 'nowrap' : 'wrap') + ';margin-top:6px">' +
        (compact ? '' : '<span style="font-size:13.5px;color:#fff;font-weight:800;text-shadow:0 1px 3px #000">Secondaires :</span>') +
        small('pip', '🗗 Petit écran') +
        small('stop', '■ Arrêter') +
        small('fit', 'Image entière / Image remplie') +
        (compact ? '' : '<span style="font-size:13px;color:#fff;text-shadow:0 1px 3px #000">🎛️ Volant : ‹ › zap · ⏯ pause · volume au volant</span>') +
      '</div></div>';
  }
  function hideOldButtons(root) {
    if (!root) return;
    root.querySelectorAll('button[data-act]').forEach(function (b) {
      var a = b.getAttribute('data-act') || '';
      if (a === 'tv822:full' || a === 'tv822:big' || a === 'tv820:pip' || a === 'tv820:stop' ||
          a.indexOf('tv820:fit:') === 0 || a === 'tv822:seek:pp') {
        b.style.display = 'none';
        b.setAttribute('data-tvctl830-hidden', '1');
      }
    });
    /* Le libellé « Image : » de l'ancienne bascule, s'il reste seul */
    root.querySelectorAll('span').forEach(function (s) {
      if (s.children.length === 0 && /^Image\s*:$/.test((s.textContent || '').trim())) s.style.display = 'none';
    });
  }
  function inject() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    var c = cur();
    if (!c || IP.T.from !== 'tv') return;
    var slot = scr.querySelector('#tvslot820');
    if (!slot) return;
    if (IP.T.perr) { var oldBar = scr.querySelector('[data-tvctl830]'); if (oldBar) oldBar.remove(); return; }
    if (TV.V.full) { injectFullBar(scr); return; }
    if (scr.querySelector('[data-tvctl830]')) { sync(); return; }
    var videoBox = slot.parentElement;
    if (!videoBox) return;
    var parent = videoBox.parentElement;
    var isGrid = parent && safe(function () { return getComputedStyle(parent).display === 'grid'; }, false);
    var wrap = document.createElement('div');
    wrap.innerHTML = barHtml();
    var bar = wrap.firstChild;
    /* La rangée transparente se pose en bas de l'image, par-dessus :
       l'écran de la télé garde toute la place gagnée. Les anciens petits
       boutons du bloc d'infos sont cachés. */
    videoBox.appendChild(bar);
    hideOldButtons(videoBox.nextElementSibling);
    void isGrid;
    sync();
  }
  /* Plein écran : on ajoute Pause et Son (avec texte) à la barre existante,
     et ‹ Chaîne / Chaîne › passent par le même zap que le volant. */
  function injectFullBar(scr) {
    var nx = scr.querySelector('button[data-act="tv820:nx:1"]');
    if (!nx || scr.querySelector('[data-tvctl830-full]')) { sync(); return; }
    var mk = function (a, label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-tvctl830-action', a);
      b.setAttribute('data-tvctl830-full', '1');
      b.textContent = label;
      b.style.cssText = 'height:56px;padding:0 18px;border-radius:14px;background:rgba(8,12,18,.48);border:2px solid rgba(255,255,255,.65);box-shadow:0 2px 10px rgba(0,0,0,.45);text-shadow:0 1px 3px #000;color:#fff;font-size:18px;font-weight:800;white-space:nowrap';
      return b;
    };
    nx.parentNode.insertBefore(mk('pause', '⏸ Pause'), nx.nextSibling);
    nx.parentNode.insertBefore(mk('mute', '🔊 Son'), nx.nextSibling.nextSibling);
    sync();
  }

  /* ---------- État affiché : Pause/Reprendre, Son/Son coupé, image ---------- */
  function sync() {
    var c = cur(), v = video();
    var paused = !!(v && v.paused), muted = !!(v && v.muted);
    var fit = safe(function () { return IP.conf().fit; }, 'contain');
    document.querySelectorAll('[data-tvctl830-action="pause"]').forEach(function (b) {
      b.textContent = paused ? '▶ Reprendre' : '⏸ Pause';
    });
    document.querySelectorAll('[data-tvctl830-action="mute"]').forEach(function (b) {
      if (!b.dataset.tvctl830Bg) b.dataset.tvctl830Bg = b.style.background || 'rgba(8,12,18,.48)';
      b.textContent = muted ? '🔇 Son coupé' : '🔊 Son';
      b.style.background = muted ? 'rgba(127,29,29,.72)' : b.dataset.tvctl830Bg;
    });
    document.querySelectorAll('[data-tvctl830-action="fit"]').forEach(function (b) {
      b.textContent = fit === 'cover' ? 'Image entière / Image remplie ✓' : 'Image entière ✓ / Image remplie';
    });
    session();
    bindVideo();
  }
  var boundVideo = null;
  function bindVideo() {
    var v = video();
    if (!v || v === boundVideo) return;
    boundVideo = v;
    ['play', 'pause', 'volumechange', 'loadedmetadata'].forEach(function (ev) {
      v.addEventListener(ev, function () { sync(); });
    });
  }

  /* ---------- MediaSession (commandes au volant via le poste) ---------- */
  function session() {
    var ms = navigator.mediaSession;
    if (!ms || !cur()) return;
    var c = cur(), v = video();
    safe(function () {
      ms.metadata = new MediaMetadata({
        title: c.name,
        artist: isVod(c) ? 'Télé' : 'Télé · en direct',
        album: 'Accueil 2008 GT'
      });
    });
    safe(function () { ms.playbackState = v && v.paused ? 'paused' : 'playing'; });
    var set = function (name, fn) { safe(function () { ms.setActionHandler(name, fn); }); };
    set('nexttrack', function () { zap(1); });
    set('previoustrack', function () { zap(-1); });
    set('play', function () { setPaused(false); });
    set('pause', function () { setPaused(true); });
    set('stop', function () { action('stop'); });
    set('seekforward', function () { if (isVod(cur())) zap(1); });
    set('seekbackward', function () { if (isVod(cur())) zap(-1); });
  }

  /* ---------- Touches média (volant) ---------- */
  var KEYS = {
    MediaTrackNext: 'next', MediaTrackPrevious: 'prev',
    MediaPlayPause: 'pause', MediaPlay: 'play', MediaPause: 'pauseOnly',
    MediaStop: 'stop', AudioVolumeMute: 'mute'
  };
  var CODES = {
    176: 'MediaTrackNext', 177: 'MediaTrackPrevious', 179: 'MediaPlayPause',
    178: 'MediaStop', 126: 'MediaPlay', 127: 'MediaPause',
    87: 'MediaTrackNext', 88: 'MediaTrackPrevious', 85: 'MediaPlayPause', 86: 'MediaStop'
  };
  document.addEventListener('keydown', function (ev) {
    var k = KEYS[ev.key] !== undefined ? ev.key : CODES[ev.keyCode];
    if (k) {
      if (!cur() || radioPlaying()) return;
      ev.preventDefault();
      var a = KEYS[k];
      if (a === 'play') setPaused(false);
      else if (a === 'pauseOnly') setPaused(true);
      else action(a);
      return;
    }
  }, true);

  /* ---------- Actions de l'appli : mPrev/mNext/mPlay et zap plein écran/petit écran ---------- */
  var act0 = window.act;
  window.act = function (a) {
    if (typeof a === 'string') {
      if ((a === 'mPrev' || a === 'mNext' || a === 'mPlay') && cur() && !radioPlaying()) {
        if (a === 'mPrev') zap(-1);
        else if (a === 'mNext') zap(1);
        else togglePause();
        return;
      }
      if (a.indexOf('tv820:nx:') === 0 && tvActive() && !isVod(cur())) {
        zap(parseInt(a.split(':')[2], 10) < 0 ? -1 : 1);
        return;
      }
      if (a === 'tv820:stop') hideBanner();
    }
    var r = act0.apply(this, arguments);
    setTimeout(function () { inject(); sync(); }, 60);
    return r;
  };

  /* ---------- Clics : gros boutons ---------- */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-tvctl830-action]');
    if (!b) return;
    var a = b.getAttribute('data-tvctl830-action');
    if (a) { ev.preventDefault(); action(a); }
  });

  /* ---------- Surveillance de l'écran (le lecteur se réaffiche souvent) ---------- */
  var queued = false;
  function check() {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; safe(inject); }, 0);
  }
  var scr = document.getElementById('screen');
  if (scr && window.MutationObserver) new MutationObserver(check).observe(scr, { childList: true, subtree: true });
  setInterval(function () { safe(inject); safe(sync); }, 1000);
  check();

  window.TvVolant830 = {
    zap: zap, next: function () { return zap(1); }, prev: function () { return zap(-1); },
    pause: togglePause, mute: toggleMute, action: action, inject: inject, sync: sync,
    state: function () {
      var c = cur(), v = video(), z = zapList();
      return {
        channel: c ? c.name : null, kind: c ? (c.kind || 'live') : null,
        paused: v ? v.paused : null, muted: v ? v.muted : null,
        zapSource: z.src, zapList: z.list.map(function (x) { return x.name; }),
        bigButtons: Array.prototype.map.call(document.querySelectorAll('[data-tvctl830] [data-tvctl830-action]'), function (b) { return b.textContent.trim(); })
      };
    }
  };
})();
