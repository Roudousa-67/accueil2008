/* Point 8 IPTV — petit écran (PiP), version 4 validée.
   Fenêtre vraiment petite au départ (260 px de large au lieu de 400,
   moins de la moitié de la surface) : on voit presque tout l'écran
   derrière. Boutons transparents par-dessus l'image, visibles au
   début puis enlevés complètement après 2,5 s ; un toucher sur la
   fenêtre les fait revenir. Glisser pour déplacer où on veut
   (fenêtre toujours entièrement dans les bords), poignée ⤢ au coin
   bas-droit ou pincement à deux doigts pour agrandir/réduire en
   gardant le format 16/9, de 180 à 640 px ; taille et place
   mémorisées. Zap favoris/catégorie, pause, plein écran, fermer. */
(function () {
  'use strict';
  var IP = window.Iptv820;
  if (!IP) return;
  var safe = function (f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  var escHtml = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var mode = 'mini';             /* version 4 : vraiment petit petit */
  var barVisible = true;
  var hideTimer = null;
  var AUTO_MS = 3500;            /* « auto » : boutons texte cachés après 3,5 s */
  var MINI_MS = 2500;            /* « mini » : boutons transparents enlevés après 2,5 s */
  var MINI_W = 260;              /* largeur de départ (au lieu de 400) : on voit presque tout l'écran */
  var MIN_W = 180, MAX_W = 640;  /* agrandir/réduire librement, format 16/9 gardé */
  var userW = null;              /* sa taille choisie, mémorisée (w830) */
  var lastBarW = 0;              /* largeur au dernier dessin des boutons (ils s'adaptent) */
  var miniApplied = false;       /* la taille mini est-elle appliquée à la fenêtre ? */
  function autoHide() { return mode === 'auto' || mode === 'mini'; }
  function hideMs() { return mode === 'mini' ? MINI_MS : AUTO_MS; }

  function pipEl() { return document.getElementById('pip821'); }
  function pipShown() {
    var o = pipEl();
    return !!(o && o.style.display !== 'none' && IP.T.pip && IP.T.cur);
  }
  function rollingVeil() {
    var v = document.getElementById('pipveil821');
    return !!(v && v.style.display === 'flex');   /* en roulant : barre audio, on n'y touche pas */
  }
  function paused() {
    var v = safe(function () { return IP.video(); }, null);
    return !!(v && v.paused);
  }
  /* La petite poignée blanche en haut de la fenêtre d'origine (sans id) :
     on la nomme pour pouvoir la cacher avec les boutons, sinon il resterait
     un trait blanc sur l'image quand tout le reste a disparu. */
  function handleEl() {
    var h = document.getElementById('piphandle830');
    if (h) return h;
    var box = document.getElementById('pipbox821');
    if (!box) return null;
    for (var i = 0; i < box.children.length; i++) {
      var c = box.children[i];
      if (c.style && c.style.width === '60px' && c.style.height === '6px') { c.id = 'piphandle830'; return c; }
    }
    return null;
  }

  /* ---------- Taille vraiment petite (« mini ») ----------
     On passe par la vraie taille du petit écran d'origine (« xs », 260 px,
     ajoutée dans iptv820.js) plutôt que de forcer la largeur par-dessus :
     pas de clignotement quand l'appli redessine, et le glisser au doigt
     garde la fenêtre exactement où on la pose. La taille d'avant est
     mémorisée et remise quand on quitte « mini ». */
  var prevSize = null;
  function pipConf830() { return safe(function () { return IP.pipConf(); }, {}) || {}; }
  function saveConf(patch) {
    safe(function () {
      var c = Object.assign({}, store.get('tvPip821', {}) || {});
      Object.keys(patch).forEach(function (k) { if (patch[k] == null) delete c[k]; else c[k] = patch[k]; });
      store.set('tvPip821', c);
    });
  }
  function setPipSize(size) {
    saveConf({ size: size });
    var o = pipEl();
    if (o) o.dataset.k = '';         /* force le petit écran d'origine à redessiner à la bonne taille */
    safe(function () { IP.guard(); });
  }
  function stageDims(o) {
    var st = o && o.parentElement;
    return { W: (st && st.offsetWidth) || window.innerWidth, H: (st && st.offsetHeight) || window.innerHeight };
  }
  function clampW(o, w) {
    var d = stageDims(o);
    var maxW = Math.max(MIN_W, Math.min(MAX_W, d.W - 12, (d.H - 12) * 16 / 9));
    return Math.round(Math.min(maxW, Math.max(MIN_W, w)));
  }
  /* Agrandir/réduire : on garde le coin haut-gauche, sauf si la fenêtre
     sortirait de l'écran — alors on la rentre, toujours entièrement visible. */
  function resizeTo(w) {
    var o = pipEl(); if (!o) return null;
    w = clampW(o, w);
    var h = Math.round(w * 9 / 16), d = stageDims(o);
    var left = Math.min(Math.max(6, o.offsetLeft), Math.max(6, d.W - w - 6));
    var top = Math.min(Math.max(6, o.offsetTop), Math.max(6, d.H - h - 6));
    o.style.width = w + 'px'; o.style.left = left + 'px'; o.style.top = top + 'px';
    o.style.right = 'auto'; o.style.bottom = 'auto';
    var box = document.getElementById('pipbox821');
    if (box) box.style.height = h + 'px';
    userW = w;
    var grip = document.getElementById('pipgrip830');
    if (grip) grip.innerHTML = '⤢<small style="display:block;font-size:9px;line-height:1">' + w + '</small>';
    return { w: w, h: h, left: left, top: top };
  }
  function resizeStart() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    setBarVisible(true);
    safe(function () { IP.T.drag = true; });   /* le redessin d'origine ne doit pas reprendre la main pendant le geste */
  }
  function resizeEnd() {
    var o = pipEl(); if (!o) return null;
    var w = clampW(o, o.offsetWidth), h = Math.round(w * 9 / 16), d = stageDims(o);
    var x1 = Math.max(6, d.W - w - 6), y1 = Math.max(6, d.H - h - 6);
    /* Taille ET place mémoriser : en rouvrant, il retrouve les deux. */
    saveConf({
      size: 'xs', w: w, w830: w, free830: true,
      x: x1 > 6 ? (o.offsetLeft - 6) / (x1 - 6) : 0,
      y: y1 > 6 ? (o.offsetTop - 6) / (y1 - 6) : 0
    });
    userW = w;
    safe(function () { IP.T.drag = false; IP.T.dragEnd = Date.now(); });
    o.dataset.k = '';
    safe(function () { IP.guard(); });
    lastBarW = 0; safe(tick);        /* boutons redessinés à la nouvelle taille */
    armAutoHide();
    return { w: w, h: h, left: o.offsetLeft, top: o.offsetTop };
  }
  function applyMiniSize() {
    var box = document.getElementById('pipbox821');
    if (box) {
      /* Bord fin et discret : on voit où est la fenêtre, sans gros cadre. */
      box.style.boxShadow = '0 0 0 1px rgba(255,255,255,.45),0 6px 18px rgba(0,0,0,.55)';
      box.style.borderRadius = '10px';
    }
    var c = pipConf830();
    if (userW == null) userW = c.w830 || MINI_W;
    if (miniApplied && c.w === userW && c.free830) return;
    miniApplied = true;
    if (c.size !== 'xs') prevSize = c.size || 'm';
    saveConf({ size: 'xs', w: userW, w830: userW, free830: true });
    var o = pipEl();
    if (o) o.dataset.k = '';
    safe(function () { IP.guard(); });
  }
  function restoreSize() {
    var grip = document.getElementById('pipgrip830');
    if (grip) grip.remove();
    if (!miniApplied) return;
    miniApplied = false;
    var box = document.getElementById('pipbox821');
    if (box) { box.style.boxShadow = '0 0 0 2px #ffffff55,0 10px 30px #000c'; box.style.borderRadius = '14px'; }
    /* On garde sa taille choisie (w830) pour le retour en version 4,
       mais les versions 1 à 3 retrouvent leur fenêtre de 400 px. */
    saveConf({ w: null, free830: null, size: prevSize || 'm' });
    var o = pipEl();
    if (o) o.dataset.k = '';
    safe(function () { IP.guard(); });
    prevSize = null;
  }

  /* ---------- Affichage / masquage (versions « auto » et « mini ») ----------
     Cachés = complètement enlevés : boutons, nom, « Glisser » et poignée
     deviennent invisibles et intouchables ; il ne reste que l'image. */
  function setBarVisible(show) {
    barVisible = !!show;
    handleEl();
    ['pipbar821', 'pipname830', 'pipdrag830', 'piphandle830', 'pipgrip830'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.style.transition = 'opacity .35s ease';
      el.style.opacity = barVisible ? '1' : '0';
      el.style.pointerEvents = barVisible ? '' : 'none';
    });
  }
  function armAutoHide() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    if (!autoHide()) return;
    hideTimer = setTimeout(function () { if (autoHide()) setBarVisible(false); }, hideMs());
  }
  function showBar() {
    setBarVisible(true);
    armAutoHide();
  }

  /* ---------- Barre de boutons ---------- */
  function btn(a, label, flex, bg) {
    return '<button type="button" data-pip830="' + a + '" style="flex:' + flex +
      ';min-width:0;height:58px;padding:2px 2px;border-radius:12px;background:' + bg +
      ';color:#fff;font-weight:900;line-height:1.12;white-space:normal">' + label + '</button>';
  }
  /* Bouton « mini » : transparent, on voit l'image à travers ; symbole en
     gros, mot en petit dessous, pour rester lisible dans 260 px de large. */
  function miniBtn(a, symbol, label, flex, aria, sc) {
    sc = sc || { bh: 46, sym: 17, lab: 10 };
    return '<button type="button" data-pip830="' + a + '" aria-label="' + aria + '" style="flex:' + flex +
      ';min-width:0;height:' + sc.bh + 'px;padding:1px 1px;border-radius:10px;' +
      'background:rgba(8,12,18,.38);border:1px solid rgba(255,255,255,.5);' +
      '-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);' +
      'color:#fff;font-weight:900;line-height:1.05;white-space:normal;' +
      'text-shadow:0 1px 3px rgba(0,0,0,.9);display:flex;flex-direction:column;' +
      'align-items:center;justify-content:center;gap:0">' +
      '<span data-pip830-symbol style="font-size:' + sc.sym + 'px;line-height:1.1">' + symbol + '</span>' +
      '<small data-pip830-label style="font-size:' + sc.lab + 'px;line-height:1.1">' + label + '</small></button>';
  }
  /* Poignée du coin bas-droit : glisser pour agrandir/réduire comme on veut.
     Bien visible quand les boutons sont affichés, elle s'enlève avec eux. */
  function ensureGrip(box, W) {
    var grip = document.getElementById('pipgrip830');
    if (!grip) {
      grip = document.createElement('button');
      grip.type = 'button';
      grip.id = 'pipgrip830';
      grip.setAttribute('aria-label', 'Agrandir ou réduire le petit écran : glisser le coin');
      grip.style.cssText = 'position:absolute;right:5px;bottom:5px;width:44px;height:46px;padding:0;' +
        'border-radius:10px;background:rgba(8,12,18,.55);border:2px solid rgba(255,255,255,.85);' +
        'color:#fff;font-size:19px;font-weight:900;line-height:1.05;cursor:nwse-resize;touch-action:none;' +
        'text-shadow:0 1px 3px rgba(0,0,0,.9);transition:opacity .35s ease;z-index:5';
      box.appendChild(grip);
      var rz = null;
      grip.addEventListener('pointerdown', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        var o = pipEl(); if (!o) return;
        var st = o.parentElement;
        var sc = st && st.offsetWidth ? st.getBoundingClientRect().width / st.offsetWidth : 1;
        rz = { x: ev.clientX, y: ev.clientY, w: o.offsetWidth, sc: sc || 1, id: ev.pointerId };
        safe(function () { grip.setPointerCapture(ev.pointerId); });
        resizeStart();
      });
      grip.addEventListener('pointermove', function (ev) {
        if (!rz || ev.pointerId !== rz.id) return;
        ev.preventDefault();
        var dx = (ev.clientX - rz.x) / rz.sc, dy = (ev.clientY - rz.y) / rz.sc;
        resizeTo(rz.w + (Math.abs(dx) >= Math.abs(dy * 16 / 9) ? dx : dy * 16 / 9));   /* le coin suit le doigt, format 16/9 gardé */
      });
      ['pointerup', 'pointercancel'].forEach(function (t) {
        grip.addEventListener(t, function (ev) {
          if (!rz || ev.pointerId !== rz.id) return;
          rz = null;
          resizeEnd();
        });
      });
      grip.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); });
    }
    grip.innerHTML = '⤢<small style="display:block;font-size:9px;line-height:1">' + Math.round(W) + '</small>';
    return grip;
  }
  function paintTextBar() {
    var o = pipEl(), bar = document.getElementById('pipbar821'), box = document.getElementById('pipbox821');
    if (!o || !bar || !box || !IP.T.cur) return;
    var mini = mode === 'mini';
    var small = o.offsetWidth && o.offsetWidth < 350;
    if (mini) {
      /* Aucun fond de barre : seuls les boutons transparents flottent sur l'image.
         Ils grandissent avec la fenêtre ; la place du coin bas-droit est
         réservée à la poignée ⤢ pour agrandir/réduire. */
      var W = o.offsetWidth || MINI_W;
      lastBarW = W;
      var sc = W < 230 ? { bh: 40, sym: 15, lab: 9 } : W < 360 ? { bh: 46, sym: 17, lab: 10 }
        : W < 520 ? { bh: 54, sym: 20, lab: 12 } : { bh: 62, sym: 23, lab: 13 };
      bar.style.cssText = 'position:absolute;left:0;right:0;bottom:0;display:flex;gap:4px;align-items:stretch;' +
        'padding:5px 54px 5px 5px;background:transparent;color:#fff;transition:opacity .35s ease';
      bar.innerHTML =
        miniBtn('prev', '‹', 'Chaîne', '1', 'Chaîne précédente', sc) +
        miniBtn('pause', paused() ? '▶' : '⏸', paused() ? 'Reprendre' : 'Pause', '1.25', paused() ? 'Reprendre' : 'Pause', sc) +
        miniBtn('next', '›', 'Chaîne', '1', 'Chaîne suivante', sc) +
        miniBtn('full', '⛶', 'Plein', '1', 'Plein écran', sc) +
        miniBtn('close', '✕', 'Fermer', '1', 'Fermer le petit écran', sc);
      ensureGrip(box, W);
    } else {
      var g0 = document.getElementById('pipgrip830');
      if (g0) g0.remove();
      bar.style.cssText = 'position:absolute;left:0;right:0;bottom:0;display:flex;gap:6px;align-items:stretch;' +
        'padding:7px;background:linear-gradient(transparent,rgba(0,0,0,.88) 40%);color:#fff;' +
        'font-size:' + (small ? '13.5px' : '15.5px') + ';transition:opacity .35s ease';
      bar.innerHTML =
        btn('prev', '‹ Chaîne', '1.12', 'rgba(28,35,49,.94)') +
        btn('pause', paused() ? '▶ Reprendre' : '⏸ Pause', '1.05', '#1f6fd1') +
        btn('next', 'Chaîne ›', '1.12', 'rgba(28,35,49,.94)') +
        btn('full', '⛶ Plein écran', '1.3', 'rgba(28,35,49,.94)') +
        btn('close', 'Fermer', '.95', 'rgba(127,29,29,.94)');
    }
    bar.setAttribute('data-pip830-bar', mode);
    /* Nom de la chaîne en haut à gauche + « Glisser » en haut à droite */
    var pill = document.getElementById('pipname830');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'pipname830';
      box.appendChild(pill);
    }
    pill.style.cssText = mini
      ? 'position:absolute;top:6px;left:6px;max-width:58%;background:rgba(0,0,0,.35);color:#fff;' +
        'border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:800;white-space:nowrap;overflow:hidden;' +
        'text-overflow:ellipsis;pointer-events:none;transition:opacity .35s ease;text-shadow:0 1px 3px rgba(0,0,0,.9)'
      : 'position:absolute;top:8px;left:8px;max-width:60%;background:rgba(0,0,0,.72);color:#fff;' +
        'border-radius:999px;padding:5px 12px;font-size:13.5px;font-weight:800;white-space:nowrap;overflow:hidden;' +
        'text-overflow:ellipsis;pointer-events:none;transition:opacity .35s ease';
    pill.textContent = IP.T.cur.name;
    var drag = document.getElementById('pipdrag830');
    if (!drag) {
      drag = document.createElement('div');
      drag.id = 'pipdrag830';
      box.appendChild(drag);
    }
    drag.style.cssText = mini
      ? 'position:absolute;top:6px;right:6px;background:rgba(0,0,0,.3);color:#e5e9f0;' +
        'border-radius:999px;padding:3px 8px;font-size:11px;font-weight:700;white-space:nowrap;' +
        'pointer-events:none;transition:opacity .35s ease;text-shadow:0 1px 3px rgba(0,0,0,.9)'
      : 'position:absolute;top:8px;right:8px;background:rgba(0,0,0,.55);color:#e5e9f0;' +
        'border-radius:999px;padding:5px 10px;font-size:12.5px;font-weight:700;white-space:nowrap;' +
        'pointer-events:none;transition:opacity .35s ease';
    drag.textContent = mini ? '✥ Glisser' : '✥ Glisser pour déplacer';   /* la poignée ⤢ du coin parle d'elle-même, pas de chevauchement en petit */
    setBarVisible(!autoHide() || barVisible);
  }
  function paintIconsBar() {
    var o = pipEl(), bar = document.getElementById('pipbar821');
    ['pipname830', 'pipdrag830', 'pipgrip830'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.remove();
    });
    var h = handleEl();
    if (h) { h.style.opacity = '1'; h.style.pointerEvents = 'none'; }
    if (bar) { bar.style.opacity = '1'; bar.style.pointerEvents = ''; }
    if (!bar || !bar.hasAttribute('data-pip830-bar')) return;
    bar.removeAttribute('data-pip830-bar');
    bar.style.cssText = 'position:absolute;left:0;right:0;bottom:0;display:flex;gap:6px;align-items:center;' +
      'padding:6px;background:linear-gradient(transparent,#000d);color:#fff';
    if (o) o.dataset.k = '';       /* force le vrai petit écran actuel à se redessiner */
    safe(function () { IP.guard(); });
  }

  /* ---------- Surveillance : la barre d'origine se redessine au zap ---------- */
  var lastChannel = '';
  function tick() {
    if (!pipShown()) return;
    if (rollingVeil()) { restoreSize(); return; }  /* barre audio en roulant : taille normale, lisible */
    var name = IP.T.cur ? IP.T.cur.name : '';
    if (mode === 'icones') {
      restoreSize();
      paintIconsBar();
      lastChannel = name;
      return;
    }
    if (mode === 'mini') applyMiniSize(); else restoreSize();
    var bar = document.getElementById('pipbar821');
    /* Après un glisser ou un zap, le petit écran d'origine redessine sa barre
       d'icônes par-dessus la nôtre : on vérifie les boutons, pas que l'attribut.
       On vérifie aussi que la barre est bien celle du mode courant (mini/texte). */
    var ours = bar && bar.getAttribute('data-pip830-bar') === mode && bar.querySelector('[data-pip830]');
    var oNow = pipEl();
    if (ours && mode === 'mini' && oNow && Math.abs(oNow.offsetWidth - lastBarW) > 60 && !IP.T.drag) ours = false;
    if (!ours || name !== lastChannel) {
      paintTextBar();
      if (name !== lastChannel) showBar();   /* au zap / à l'ouverture, on montre les boutons puis ils s'enlèvent (auto/mini) */
    } else {
      var p = bar.querySelector('[data-pip830="pause"]');
      if (p && mode === 'mini') {
        var sym = p.querySelector('[data-pip830-symbol]'), lab = p.querySelector('[data-pip830-label]');
        var wantSym = paused() ? '▶' : '⏸', wantLab = paused() ? 'Reprendre' : 'Pause';
        if (sym && sym.textContent !== wantSym) sym.textContent = wantSym;
        if (lab && lab.textContent !== wantLab) lab.textContent = wantLab;
        p.setAttribute('aria-label', wantLab);
      } else if (p) {
        var label = paused() ? '▶ Reprendre' : '⏸ Pause';
        if (p.textContent !== label) p.textContent = label;
      }
      var pill = document.getElementById('pipname830');
      if (pill && pill.textContent !== name) pill.textContent = name;
    }
    lastChannel = name;
  }
  /* Point 9 aussi en petit écran : gros message + Réessayer / Chaîne suivante. */
  function paintErr() {
    var box = document.getElementById('pipbox821'); if (!box) return;
    var el = document.getElementById('piperr830');
    if (!pipShown() || !IP.T.perr) { if (el) el.remove(); return; }
    if (el) return;
    el = document.createElement('div'); el.id = 'piperr830';
    el.style.cssText = 'position:absolute;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#0b0f14f2;color:#fff;text-align:center;padding:12px';
    el.innerHTML = '<b style="font-size:19px;line-height:1.2">⚠ Cette chaîne ne répond pas</b>' +
      '<span style="font-size:13px;color:#c7d2e0">' + escHtml(IP.T.cur ? IP.T.cur.name : '') + '</span>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">' +
      '<button type="button" data-piperr830="retry" style="min-height:48px;padding:0 18px;border-radius:12px;background:#1f6fd1;color:#fff;font-size:17px;font-weight:900">↻ Réessayer</button>' +
      '<button type="button" data-piperr830="next" style="min-height:48px;padding:0 18px;border-radius:12px;background:#1c2331;color:#fff;border:2px solid #3a465c;font-size:17px;font-weight:900">Chaîne suivante ›</button></div>';
    box.appendChild(el);
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-piperr830]'); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    safe(function () { window.act(b.getAttribute('data-piperr830') === 'retry' ? 'tv822:retry' : 'tv822:nextch'); });
    var el = document.getElementById('piperr830'); if (el) el.remove();
  }, true);
  setInterval(function () { safe(tick); safe(paintErr); }, 150);

  /* ---------- Actions des gros boutons ---------- */
  function action(a) {
    showBar();
    if (a === 'prev' || a === 'next' || a === 'pause') {
      if (window.TvVolant830) TvVolant830.action(a);
      else if (a === 'pause') {
        var v = safe(function () { return IP.video(); }, null);
        if (v) { if (v.paused) safe(function () { v.play(); }); else safe(function () { v.pause(); }); }
      } else safe(function () { window.act('tv820:nx:' + (a === 'next' ? '1' : '-1')); });
    } else if (a === 'full') {
      safe(function () { window.act('tv822:pipfull'); });
    } else if (a === 'close') {
      safe(function () { window.act('tv820:pipx'); });
    }
    setTimeout(function () { safe(tick); }, 200);
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-pip830]');
    if (b) { ev.preventDefault(); action(b.getAttribute('data-pip830')); return; }
  });
  /* Versions « auto » et « mini », boutons enlevés : le premier toucher sur
     la fenêtre les fait revenir (au lieu de passer en plein écran ou de
     déplacer) ; ensuite on peut glisser, zapper, etc. */
  document.addEventListener('pointerdown', function (ev) {
    if (!autoHide() || barVisible || !pipShown()) return;
    var o = pipEl();
    if (o && o.contains(ev.target)) {
      ev.preventDefault();
      ev.stopPropagation();
      showBar();
    }
  }, true);

  function setMode(m) {
    if (['icones', 'texte', 'auto', 'mini'].indexOf(m) < 0) m = 'mini';
    if (m !== 'mini') restoreSize();
    mode = m;
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    barVisible = true;
    lastChannel = '';
    safe(tick);
    if (autoHide()) armAutoHide();
    safe(function () {
      if (typeof toast === 'function') {
        toast(mode === 'mini'
          ? 'Petit écran : vraiment petit, boutons transparents qui s’enlèvent tout seuls. Glisse le coin ⤢ pour agrandir comme tu veux, glisse la fenêtre pour la mettre où tu veux.'
          : mode === 'icones'
            ? 'Petit écran : version actuelle, petites icônes.'
            : mode === 'texte'
              ? 'Petit écran : gros boutons texte, toujours visibles.'
              : 'Petit écran : gros boutons texte qui se cachent tout seuls ; touche la fenêtre pour les revoir.');
      }
    });
    return mode;
  }

  window.Pip830 = {
    mode: function () { return mode; },
    setMode: setMode,
    showBar: showBar,
    resizeStart: resizeStart,
    resizeTo: resizeTo,
    resizeEnd: resizeEnd,
    state: function () {
      var o = pipEl(), bar = document.getElementById('pipbar821');
      var r = o ? o.getBoundingClientRect() : null;
      return {
        mode: mode,
        shown: pipShown(),
        channel: IP.T.cur ? IP.T.cur.name : null,
        paused: paused(),
        barVisible: barVisible,
        barOpacity: bar ? bar.style.opacity : null,
        hideAfterMs: autoHide() ? hideMs() : null,
        pipSize: pipConf830().size || null,
        userW: userW, minW: MIN_W, maxW: MAX_W,
        grip: !!document.getElementById('pipgrip830'),
        window: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null,
        barHeight: bar ? Math.round(bar.getBoundingClientRect().height) : null,
        buttons: bar ? Array.prototype.map.call(bar.querySelectorAll('button'), function (b) { return b.textContent.trim(); }) : []
      };
    }
  };
})();
