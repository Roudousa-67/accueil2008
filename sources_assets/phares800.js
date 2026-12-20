/* 8.00 : phares et feux de la 2008 sur la carte 3D (Mapbox et OpenStreetMap).
   - Phares : deux faisceaux qui partent de l'avant de la voiture et éclairent la route devant, plus une nappe de
     lumière au sol ; plus longs en pleins phares. Allumés la nuit (soleil sous l'horizon) ou quand le boîtier
     CAN dit que les feux sont allumés.
   - Feux arrière rouges sur la voiture quand les phares sont allumés ; feux stop plus forts quand tu freines
     (vitesse qui baisse vite), de jour comme de nuit.
   - Halos discrets de lampadaires le long de la rue la nuit. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const L = { cv: null, tail: null, sp: [], brakeUntil: 0, raf: 0, t: 0 };
 const on = () => store.get('phares800', true) !== false;
 function lights() {
  const c = safe(() => (car && Date.now() - car.ts < 5000) ? car : null, null);
  if (c && (c.lo === 1 || c.hi === 1)) return { on: true, hi: c.hi === 1, src: 'can' };
  if (c && c.lo === 0 && c.hi === 0) return { on: false, hi: false, src: 'can' };
  const sm = safe(() => Ciel799.sunMoon(), null);
  return { on: !!(sm && sm.sunAlt < -3), hi: false, src: 'soleil' };
 }
 function braking() {   // vitesse qui baisse de plus de 4 km/h en une seconde
  const v = safe(() => curSpeed().v, null), now = performance.now(); if (v == null) return false;
  L.sp.push([now, v]); while (L.sp.length && now - L.sp[0][0] > 1200) L.sp.shift();
  const old = L.sp[0]; if (old && now - old[0] > 500 && (old[1] - v) * 1000 / (now - old[0]) > 4 && v > 1) L.brakeUntil = now + 900;
  return now < L.brakeUntil;
 }
 function place(box, V) {
  if (!L.cv || L.cv.parentNode !== box) {
   L.cv = document.createElement('canvas'); L.cv.setAttribute('data-phares800', ''); L.cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;mix-blend-mode:screen';
   const front = box.querySelector('[data-ciel799="front"]'); (front || V.el).after(L.cv);
   L.tail = document.createElement('div'); L.tail.setAttribute('data-feux800', ''); L.tail.style.cssText = 'position:absolute;pointer-events:none;z-index:4'; L.tail.innerHTML = '<i></i><i></i>'; box.appendChild(L.tail);
  }
  const W = Math.round(box.clientWidth * (devicePixelRatio || 1)), H = Math.round(box.clientHeight * (devicePixelRatio || 1)); if (L.cv.width !== W || L.cv.height !== H) { L.cv.width = W; L.cv.height = H; }
 }
 function draw(box, V, li, br) {
  const g = L.cv.getContext('2d'), W = L.cv.width, H = L.cv.height, k = W / box.clientWidth; g.clearRect(0, 0, W, H);
  const carEl = box.querySelector('[data-car360]'), bx = box.getBoundingClientRect(), cr = carEl ? carEl.getBoundingClientRect() : null;
  if (carEl) carEl.style.zIndex = '3'; /* 8.50 : faisceaux derrière la carrosserie */
  if (!cr || !cr.width) return;
  const cx = (cr.left + cr.width / 2 - bx.left) * k, top = (cr.top - bx.top) * k, cw = cr.width * k, ch = cr.height * k;
  const hy = safe(() => { const l = loc, b = V.bearing * Math.PI / 180, d = 4000 / 111320; return V.map.project([l.lon + d * Math.sin(b) / Math.cos(l.lat * Math.PI / 180), l.lat + d * Math.cos(b)]).y * k; }, H * .3);
  if (li.on) {
   /* 8.50 alignement mesuré sur sprite route-360 vue arrière
      (frame 12, voiture x 24,6–75,3 % de l'élément) : phares avant
      projetés à 33 %/67 %, origine cachée derrière la carrosserie
      (38 % hauteur) pour que les cônes sortent de l'avant, pas
      au-dessus du toit décalés (photo K706 2026-12-20). */
   const reach = li.hi ? .9 : .6, yEnd = top - (top - hy) * reach, sy = top + ch * .45;
   for (const s of [-1, 1]) {
    const x0 = cx + s * cw * .13, xe = cx + s * cw * (li.hi ? .22 : .2), we = cw * (li.hi ? .26 : .19), gr = g.createLinearGradient(0, sy, 0, yEnd);
    gr.addColorStop(0, `rgba(255,246,220,${li.hi ? .75 : .65})`); gr.addColorStop(.5, `rgba(255,240,205,${li.hi ? .34 : .27})`); gr.addColorStop(1, 'rgba(255,235,190,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - cw * .035, sy); g.lineTo(x0 + cw * .035, sy); g.lineTo(xe + we, yEnd); g.lineTo(xe - we, yEnd); g.closePath(); g.fill();
   }
   const py = top - (top - hy) * .25, pool = g.createRadialGradient(cx, py, 2, cx, py, cw * 1.1);   // lumière posée sur la chaussée
   pool.addColorStop(0, 'rgba(255,240,205,.35)'); pool.addColorStop(1, 'rgba(255,240,205,0)'); g.save(); g.translate(cx, py); g.scale(1, .32); g.translate(-cx, -py); g.fillStyle = pool; g.fillRect(cx - cw * 1.2, py - cw * 1.2, cw * 2.4, cw * 2.4); g.restore();
   if (li.src === 'soleil' || safe(() => Ciel799.sunMoon().sunAlt < -3, false)) for (let i = 0; i < 5; i++) {   // lampadaires
    const t = i / 5, y = hy + (top + ch * .6 - hy) * Math.pow(1 - t, 1.5), s = (1 - t) * 16 * k + 3 * k;
    for (const side of [-1, 1]) { const x = cx + side * (W * .04 + (W * .40) * Math.pow(1 - t, 1.3)), hl = g.createRadialGradient(x, y, 1, x, y, s * 2.4); hl.addColorStop(0, 'rgba(255,196,120,.55)'); hl.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = hl; g.fillRect(x - s * 2.4, y - s * 2.4, s * 4.8, s * 4.8); }
   }
  }
  // Feux arrière sur la voiture (vue de derrière)
  const tl = L.tail, show = li.on || br; tl.style.display = show ? 'block' : 'none'; if (!show) return;
  tl.style.left = (cr.left - bx.left) + 'px'; tl.style.top = (cr.top - bx.top) + 'px'; tl.style.width = cr.width + 'px'; tl.style.height = cr.height + 'px';
  /* 8.50 centres feux arrière mesurés pixels rouges frame 12 :
     32,3 %/67,4 % largeur, 51 % hauteur ; halo resserré pour que
     le rouge frein reste sur le feu, pas en blob décalé. */
  const a = br ? 1 : .6, r = br ? .13 : .08;
  [...tl.children].forEach((e, i) => { e.style.cssText = `position:absolute;display:block;left:${i ? 67.4 : 32.3}%;top:51%;width:${r * 100}%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,${br ? 90 : 40},${br ? 70 : 30},${a}) 0%,rgba(255,30,20,${a * .55}) 35%,rgba(255,20,10,0) 70%);mix-blend-mode:screen`; });
 }
 function frame() {
  L.raf = 0;
  const V = safe(() => View3D793.V, null), box = V && V.el && V.el.parentNode, ok = on() && V && V.ok && box && box.isConnected && box.hasAttribute('data-v3d798') && (typeof tab === 'undefined' || tab === 'home');
  if (!ok) { if (L.cv) { L.cv.remove(); L.tail.remove(); L.cv = L.tail = null; } L.idle = setTimeout(request, 1000); return; }
  place(box, V); const li = lights(), br = braking(); draw(box, V, li, br);
  if (li.on || br) L.idle = setTimeout(request, 66); else L.idle = setTimeout(request, 500);   // ~15 images/s quand c'est allumé
 }
 function request() { if (!L.raf) L.raf = requestAnimationFrame(frame); }
 request();
 // Réglage dans Mon accueil › Widget route (Vue voiture et route)
 const c = SETCATS.find(x => x[0] === 'Widgets'), i = c ? c[1].findIndex(s => s[0] === 'Vue voiture et route') : -1;
 if (i >= 0) { const f0 = c[1][i][1]; c[1][i] = [c[1][i][0], p => { const h = safe(() => f0(p), ''); return store.get('view3d793', 'decor') === 'decor' ? h : h + setRow(p, 'Phares et feux sur la carte 3D', 'La nuit (ou feux allumés si ta voiture l’envoie) : faisceaux devant la voiture, feux arrière, feux stop au freinage, lampadaires.', togBtn(p, 'ph800:toggle', on())); }]; }
 const act0 = window.act;
 window.act = function (a) { if (a === 'ph800:toggle') { store.set('phares800', !on()); render(); return; } return act0.apply(this, arguments); };
 window.Phares800 = { L, lights, braking, frame };
})();
