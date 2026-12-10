/* 8.20 : « Plus de jeux » dans l'onglet Jeux.
   105 ardoise · 308 petit bac (réponses sur les téléphones) · 309 qui suis-je · 310 ni oui ni non · 311 devinettes et blagues ·
   315 histoires du soir · 316 sudoku et mots mêlés · 317/324/503 jeux à deux sur les téléphones (scores) · 318 questions pour discuter ·
   319 défi silence · 320 drapeaux · 321 tirage au sort · 322 chasse au trésor de la route · 415 bataille, solitaire, belote ·
   498 tables · 499 géographie · 500 2048 · 501 serpent · 502 mots croisés · 504 quiz musique · 506 le prix juste ·
   508 7 différences · 510 échecs · 513 mimes · 515 culture générale.
   Les jeux à toucher se mettent en pause quand la voiture roule (comme les autres jeux de l'onglet). */
(() => {
 'use strict';
 const D = window.Jeux820Data; if (!D || !window.Games751) return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('jeux820', 'Plus de jeux', '27 nouveaux jeux : échecs, belote, solitaire, sudoku, mots croisés, 2048, serpent, quiz, petit bac sur les téléphones…', '8.20');
 const on = id => !window.Try750 || Try750.on(id);
 const e = s => esc(s);
 const rnd = n => Math.floor(Math.random() * n);
 const mix = a => a.map(x => [Math.random(), x]).sort((m, n) => m[0] - n[0]).map(x => x[1]);
 const rolling = () => safe(() => moving(), false);
 const card = (p, x) => `background:${p.card};border-radius:16px;padding:14px 16px;min-width:0;${x || ''}`;
 const btn = (p, a, t, main, x) => `<button data-act="${a}" style="min-height:52px;padding:0 18px;border-radius:14px;font-size:17px;font-weight:700;${main ? `background:${p.acc};color:${p.onAcc}` : `background:${p.card2};color:${p.txt}`};${x || ''}">${t}</button>`;
 const big = (t, s) => `<div style="font-size:${s || 30}px;font-weight:800;text-align:center;line-height:1.25">${t}</div>`;
 const low = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
 const J = { g: '', sub: '' };
 const S = {};   // état de chaque jeu

 // [id, icône, nom, jouable en roulant, rendu]
 const GAMES = [];
 const add = (id, ic, n, moveOk, r) => GAMES.push({ id, ic, n, moveOk, r });

 // ======================= Moteur de quiz (320, 499, 504, 515, 498) =======================
 function quizNew(kind, lvl) {
  let L;
  if (kind === 'flags') { const F = D.FLAGS.filter(f => f[2] <= (lvl || 1) && f[2] >= (lvl || 1) - 1); L = mix(F).slice(0, 10).map(f => [f[0], f[1], mix(D.FLAGS.filter(x => x[1] !== f[1] && Math.abs(x[2] - f[2]) <= 1)).slice(0, 3).map(x => x[1])]); }
  else if (kind === 'geo') L = mix(D.GEO).slice(0, 10);
  else if (kind === 'music') L = mix(D.MUSIC).slice(0, 10);
  else L = mix(D.CULT.filter(q => !lvl || q[3] === lvl)).slice(0, 10);
  S[kind] = { L, i: 0, score: 0, pick: null, opts: null, lvl: lvl || 1 };
 }
 function quizHtml(p, kind, title, levels) {
  const Q = S[kind]; if (!Q) { quizNew(kind, 1); return quizHtml(p, kind, title, levels); }
  const lv = levels ? `<div style="display:flex;gap:8px;justify-content:center;margin-bottom:10px">${levels.map((l, k) => btn(p, `j820:quiz:lvl:${kind}:${k + 1}`, l, Q.lvl === k + 1)).join('')}</div>` : '';
  if (Q.i >= Q.L.length) { const bk = 'best820' + kind + Q.lvl, best = Math.max(store.get(bk, 0), Q.score); store.set(bk, best); return lv + big(`${Q.score} / ${Q.L.length}`, 44) + `<div style="text-align:center;color:${p.mut};margin:6px 0 14px">Record : ${best} / ${Q.L.length}</div><div style="text-align:center">${btn(p, `j820:quiz:new:${kind}`, 'Rejouer', true)}</div>`; }
  const q = Q.L[Q.i]; if (!Q.opts) Q.opts = mix([q[1], ...q[2]]); const done = Q.pick != null;
  const head = kind === 'flags' ? `<div style="font-size:120px;text-align:center;line-height:1.1">${q[0]}</div>` : big(e(q[0]), 26);
  return lv + `<div style="color:${p.mut};text-align:center;margin-bottom:6px">${title} · question ${Q.i + 1} / ${Q.L.length} · score ${Q.score}</div>${head}
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">${Q.opts.map((o, k) => `<button data-act="j820:quiz:pick:${kind}:${k}" style="min-height:64px;border-radius:14px;font-size:19px;font-weight:700;color:#fff;background:${done ? (o === q[1] ? '#2f9e44' : k === Q.pick ? '#c62828' : p.card2) : p.card2};${done || o === q[1] ? '' : ''}color:${done && (o === q[1] || k === Q.pick) ? '#fff' : p.txt}">${e(o)}</button>`).join('')}</div>
   ${done ? `<div style="text-align:center;margin-top:14px">${btn(p, `j820:quiz:next:${kind}`, 'Suivante ›', true)}</div>` : ''}`;
 }
 add('flags', '🏳️', 'Quiz des drapeaux', false, p => quizHtml(p, 'flags', 'Drapeaux', ['Facile', 'Moyen', 'Difficile']));
 add('geo', '🗺️', 'Quiz de géographie', false, p => quizHtml(p, 'geo', 'Géographie'));
 add('music', '🎤', 'Quiz musique', true, p => quizHtml(p, 'music', 'Musique'));
 add('culture', '🧠', 'Culture générale', true, p => quizHtml(p, 'culture', 'Culture générale', ['Facile', 'Moyen', 'Difficile']));

 // ======================= 498. Tables de multiplication =======================
 function tabNew(t) { const T = t || (S.tab && S.tab.t) || 0; S.tab = { t: T, i: 0, ok: 0, q: null, in: '', res: null, t0: Date.now() }; tabQ(); }
 function tabQ() { const T = S.tab; const a = T.t || 2 + rnd(9), b = 1 + rnd(10); T.q = [a, b]; T.in = ''; T.res = null; }
 add('tables', '✖️', 'Tables de multiplication', false, p => {
  if (!S.tab) tabNew(0); const T = S.tab;
  const sel = `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:10px">${[0, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => btn(p, 'j820:tab:t:' + n, n ? '× ' + n : 'Toutes', T.t === n, 'min-height:46px;padding:0 12px')).join('')}</div>`;
  if (T.i >= 10) return sel + big(`${T.ok} / 10`, 44) + `<div style="text-align:center;color:${p.mut};margin:6px 0 14px">en ${Math.round((Date.now() - T.t0) / 1000)} s</div><div style="text-align:center">${btn(p, 'j820:tab:t:' + T.t, 'Rejouer', true)}</div>`;
  const pad = [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(k => `<button data-act="j820:tab:k:${k}" style="height:64px;border-radius:14px;font-size:26px;font-weight:800;background:${k === 'OK' ? p.acc : p.card2};color:${k === 'OK' ? p.onAcc : p.txt}">${k}</button>`).join('');
  return sel + `<div style="color:${p.mut};text-align:center">Question ${T.i + 1} / 10 · ${T.ok} bonne${T.ok > 1 ? 's' : ''}</div>${big(`${T.q[0]} × ${T.q[1]} = <span style="color:${T.res === true ? '#2f9e44' : T.res === false ? '#e0605a' : p.acc}">${T.in || '?'}</span>`, 56)}${T.res === false ? `<div style="text-align:center;font-size:20px">C’était ${T.q[0] * T.q[1]}</div>` : ''}
   <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:420px;margin:14px auto 0">${pad}</div>`;
 });

 // ======================= 500. 2048 =======================
 function g2048New() { S.g48 = { b: Array(16).fill(0), sc: 0, over: false }; spawn(); spawn(); }
 function spawn() { const B = S.g48.b, f = B.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (f.length) B[f[rnd(f.length)]] = Math.random() < .9 ? 2 : 4; }
 function slide(dir) {
  const G = S.g48; if (G.over) return; const B = G.b, idx = (r, c) => dir === 'l' ? r * 4 + c : dir === 'r' ? r * 4 + 3 - c : dir === 'u' ? c * 4 + r : (3 - c) * 4 + r;
  let moved = false;
  for (let r = 0; r < 4; r++) { const line = [0, 1, 2, 3].map(c => B[idx(r, c)]).filter(Boolean), out = []; for (let k = 0; k < line.length; k++) { if (line[k] === line[k + 1]) { out.push(line[k] * 2); G.sc += line[k] * 2; k++; } else out.push(line[k]); } while (out.length < 4) out.push(0); [0, 1, 2, 3].forEach(c => { if (B[idx(r, c)] !== out[c]) moved = true; B[idx(r, c)] = out[c]; }); }
  if (moved) spawn();
  const can = B.some(v => !v) || B.some((v, i) => (i % 4 < 3 && v === B[i + 1]) || (i < 12 && v === B[i + 4]));
  if (!can) G.over = true; store.set('best2048', Math.max(store.get('best2048', 0), G.sc));
 }
 const COL48 = { 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e' };
 add('2048', '🔢', '2048', false, p => {
  if (!S.g48) g2048New(); const G = S.g48;
  return `<div style="display:flex;justify-content:space-between;align-items:center;max-width:440px;margin:0 auto 10px"><b style="font-size:20px">Score ${G.sc}</b><span style="color:${p.mut}">Record ${store.get('best2048', 0)}</span>${btn(p, 'j820:48:new', 'Nouvelle partie')}</div>
   <div data-swipe820="48" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;background:#bbada0;padding:8px;border-radius:14px;max-width:440px;margin:auto;touch-action:none">${G.b.map(v => `<div style="aspect-ratio:1;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:${v >= 1024 ? 26 : v >= 128 ? 32 : 38}px;font-weight:800;background:${v ? COL48[v] || '#3c3a32' : '#cdc1b4'};color:${v > 4 ? '#fff' : '#776e65'}">${v || ''}</div>`).join('')}</div>
   ${G.over ? big('Perdu ! Plus aucun coup possible.', 22) : ''}<div style="display:flex;gap:8px;justify-content:center;margin-top:10px">${[['l', '◀'], ['u', '▲'], ['d', '▼'], ['r', '▶']].map(([d, t]) => btn(p, 'j820:48:' + d, t, false, 'width:70px')).join('')}</div><div style="text-align:center;color:${p.mut};font-size:14px;margin-top:6px">Glisse le doigt sur la grille, ou les flèches.</div>`;
 });

 // ======================= 501. Serpent =======================
 const SN = { W: 22, H: 13 };
 function snakeNew() { S.snake = { b: [[6, 6], [5, 6], [4, 6]], d: [1, 0], nd: [1, 0], food: [14, 6], sc: 0, over: false, run: false }; }
 let snT = 0;
 function snakeStep() {
  const G = S.snake; if (!G || !G.run || G.over) return; if (J.g !== 'snake' || tab !== 'games' || rolling()) { G.run = false; clearInterval(snT); safe(() => render()); return; }
  G.d = G.nd; const h = [G.b[0][0] + G.d[0], G.b[0][1] + G.d[1]];
  if (h[0] < 0 || h[1] < 0 || h[0] >= SN.W || h[1] >= SN.H || G.b.some(q => q[0] === h[0] && q[1] === h[1])) { G.over = true; G.run = false; clearInterval(snT); store.set('bestSnake', Math.max(store.get('bestSnake', 0), G.sc)); safe(() => render()); return; }
  G.b.unshift(h); if (h[0] === G.food[0] && h[1] === G.food[1]) { G.sc++; do { G.food = [rnd(SN.W), rnd(SN.H)]; } while (G.b.some(q => q[0] === G.food[0] && q[1] === G.food[1])); } else G.b.pop();
  drawSnake();
 }
 function drawSnake() {
  const cv = document.getElementById('sn820'), G = S.snake; if (!cv || !G) return; const c = cv.getContext('2d'), k = cv.width / SN.W;
  c.fillStyle = '#10251a'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#e0312b'; c.beginPath(); c.arc((G.food[0] + .5) * k, (G.food[1] + .5) * k, k * .4, 0, 7); c.fill();
  G.b.forEach((q, i) => { c.fillStyle = i ? '#4caf50' : '#9be15d'; c.fillRect(q[0] * k + 1, q[1] * k + 1, k - 2, k - 2); });
  const sc = document.getElementById('snsc820'); if (sc) sc.textContent = 'Score ' + G.sc;
 }
 add('snake', '🐍', 'Serpent', false, p => {
  if (!S.snake) snakeNew(); const G = S.snake; setTimeout(drawSnake, 0);
  return `<div style="display:flex;justify-content:space-between;align-items:center;max-width:720px;margin:0 auto 8px"><b id="snsc820" style="font-size:20px">Score ${G.sc}</b><span style="color:${p.mut}">Record ${store.get('bestSnake', 0)}</span>${btn(p, 'j820:sn:go', G.over ? 'Rejouer' : G.run ? '⏸ Pause' : '▶ Jouer', true)}</div>
   <canvas id="sn820" data-swipe820="sn" width="${SN.W * 32}" height="${SN.H * 32}" style="display:block;margin:auto;width:100%;max-width:720px;border-radius:12px;touch-action:none"></canvas>${G.over ? big('Perdu !', 24) : ''}
   <div style="display:flex;gap:8px;justify-content:center;margin-top:10px">${[['l', '◀'], ['u', '▲'], ['d', '▼'], ['r', '▶']].map(([d, t]) => btn(p, 'j820:sn:' + d, t, false, 'width:80px;height:60px')).join('')}</div>`;
 });

 // ======================= 316. Sudoku =======================
 function sudokuNew(lvl) {
  const g = Array(81).fill(0), ok = (i, v) => { const r = (i / 9) | 0, c = i % 9, br = r - r % 3, bc = c - c % 3; for (let k = 0; k < 9; k++) { if (g[r * 9 + k] === v || g[k * 9 + c] === v || g[(br + ((k / 3) | 0)) * 9 + bc + k % 3] === v) return false; } return true; };
  const fill = i => { if (i === 81) return true; for (const v of mix([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (ok(i, v)) { g[i] = v; if (fill(i + 1)) return true; g[i] = 0; } return false; };
  fill(0); const sol = g.slice(), holes = [0, 36, 46, 54][lvl || 1], q = sol.slice(); mix([...Array(81).keys()]).slice(0, holes).forEach(i => { q[i] = 0; });
  S.sudo = { sol, fix: q.map(v => !!v), g: q, sel: -1, lvl: lvl || 1, won: false };
 }
 function sudoBad(G, i) { const v = G.g[i]; if (!v) return false; const r = (i / 9) | 0, c = i % 9, br = r - r % 3, bc = c - c % 3; for (let k = 0; k < 9; k++) { const a = r * 9 + k, b = k * 9 + c, d = (br + ((k / 3) | 0)) * 9 + bc + k % 3; if ((a !== i && G.g[a] === v) || (b !== i && G.g[b] === v) || (d !== i && G.g[d] === v)) return true; } return false; }
 add('sudoku', '🔢', 'Sudoku', false, p => {
  if (!S.sudo) sudokuNew(1); const G = S.sudo;
  const cells = G.g.map((v, i) => { const r = (i / 9) | 0, c = i % 9, bad = sudoBad(G, i); return `<button data-act="j820:su:sel:${i}" style="aspect-ratio:1;padding:0;border-radius:0;font-size:24px;font-weight:${G.fix[i] ? 800 : 600};background:${G.sel === i ? p.acc + '66' : '#fff'};color:${bad ? '#d32f2f' : G.fix[i] ? '#111' : '#1f5fbf'};border-right:${c % 3 === 2 && c < 8 ? '3px solid #333' : '1px solid #bbb'};border-bottom:${r % 3 === 2 && r < 8 ? '3px solid #333' : '1px solid #bbb'}">${v || ''}</button>`; }).join('');
  return `<div style="display:flex;gap:8px;justify-content:center;margin-bottom:10px">${['Facile', 'Moyen', 'Difficile'].map((l, k) => btn(p, 'j820:su:new:' + (k + 1), l, G.lvl === k + 1)).join('')}</div>
   <div style="display:flex;gap:16px;justify-content:center;align-items:flex-start;flex-wrap:wrap"><div style="display:grid;grid-template-columns:repeat(9,1fr);width:min(460px,100%);border:3px solid #333">${cells}</div>
   <div style="display:grid;grid-template-columns:repeat(3,64px);gap:8px">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-act="j820:su:n:${n}" style="height:64px;border-radius:12px;font-size:26px;font-weight:800;background:${p.card2};color:${p.txt}">${n}</button>`).join('')}<button data-act="j820:su:n:0" style="grid-column:span 3;height:56px;border-radius:12px;background:${p.card2};color:${p.txt};font-size:18px">Effacer</button></div></div>
   ${G.won ? big('🎉 Grille terminée !', 26) : ''}`;
 });

 // ======================= 316. Mots mêlés =======================
 function searchNew(theme) {
  const th = theme || Object.keys(D.SEARCH)[rnd(Object.keys(D.SEARCH).length)], N = 11, g = Array(N * N).fill(''), placed = [];
  const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
  for (const w of mix(D.SEARCH[th])) { for (let t = 0; t < 200; t++) { const [dr, dc] = dirs[rnd(dirs.length)], r = rnd(N), c = rnd(N), cells = [...w].map((ch, k) => [r + dr * k, c + dc * k]); if (cells.some(([y, x]) => y < 0 || x < 0 || y >= N || x >= N)) continue; if (cells.some(([y, x], k) => g[y * N + x] && g[y * N + x] !== w[k])) continue; cells.forEach(([y, x], k) => { g[y * N + x] = w[k]; }); placed.push({ w, cells: cells.map(([y, x]) => y * N + x) }); break; } }
  const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; for (let i = 0; i < g.length; i++) if (!g[i]) g[i] = AB[rnd(26)];
  S.mm = { th, N, g, placed, found: [], a: -1 };
 }
 add('meles', '🔤', 'Mots mêlés', false, p => {
  if (!S.mm) searchNew(); const G = S.mm, fc = new Set(G.found.flatMap(w => G.placed.find(x => x.w === w).cells));
  return `<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:10px">${Object.keys(D.SEARCH).map(t => btn(p, 'j820:mm:th:' + t, t, G.th === t, 'min-height:46px')).join('')}</div>
   <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap"><div style="display:grid;grid-template-columns:repeat(${G.N},1fr);gap:3px;width:min(500px,100%)">${G.g.map((ch, i) => `<button data-act="j820:mm:c:${i}" style="aspect-ratio:1;padding:0;border-radius:6px;font-size:21px;font-weight:800;background:${G.a === i ? p.acc : fc.has(i) ? '#2f9e44' : p.card2};color:${G.a === i || fc.has(i) ? '#fff' : p.txt}">${ch}</button>`).join('')}</div>
   <div style="${card(p, 'min-width:200px')}"><b>À trouver (${G.found.length} / ${G.placed.length})</b>${G.placed.map(x => `<div style="font-size:19px;margin-top:6px;${G.found.includes(x.w) ? 'text-decoration:line-through;opacity:.5' : ''}">${x.w}</div>`).join('')}<div style="font-size:13px;color:${p.mut};margin-top:10px">Touche la première lettre puis la dernière.</div></div></div>
   ${G.found.length === G.placed.length ? big('🎉 Tous trouvés !', 26) : ''}`;
 });

 // ======================= 502. Mots croisés =======================
 function crossNew(lvl) {
  const N = 13, n = [0, 6, 8, 11][lvl || 1], g = Array(N * N).fill(''), words = [];
  const fits = (w, r, c, dr, dc) => { let cross = 0; for (let k = 0; k < w.length; k++) { const y = r + dr * k, x = c + dc * k; if (y < 0 || x < 0 || y >= N || x >= N) return -1; const v = g[y * N + x]; if (v && v !== w[k]) return -1; if (v) cross++; else { const ny = y + dc, nx = x + dr, py = y - dc, px = x - dr; if ((ny < N && nx < N && g[ny * N + nx]) || (py >= 0 && px >= 0 && g[py * N + px])) return -1; } } const by = r - dr, bx = c - dc, ay = r + dr * w.length, ax = c + dc * w.length; if ((by >= 0 && bx >= 0 && g[by * N + bx]) || (ay < N && ax < N && g[ay * N + ax])) return -1; return cross; };
  const put = (w, r, c, dr, dc, clue) => { for (let k = 0; k < w.length; k++) g[(r + dr * k) * N + c + dc * k] = w[k]; words.push({ w, r, c, dr, dc, clue }); };
  const pool = mix(D.WORDS.filter(x => x[0].length <= 10)); const first = pool.shift(); put(first[0], 6, Math.floor((N - first[0].length) / 2), 0, 1, first[1]);
  for (const [w, clue] of pool) { if (words.length >= n) break; let best = null; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) { const f = fits(w, r, c, dr, dc); if (f > 0 && (!best || f > best.f)) best = { r, c, dr, dc, f }; } if (best) put(w, best.r, best.c, best.dr, best.dc, clue); }
  const starts = {}; let num = 0; words.sort((a, b) => a.r * N + a.c - (b.r * N + b.c)).forEach(x => { const k = x.r * N + x.c; if (!starts[k]) starts[k] = ++num; x.num = starts[k]; });
  S.cw = { N, g, words, in: Array(N * N).fill(''), sel: -1, dir: [0, 1], lvl: lvl || 1, starts, check: false };
 }
 add('croises', '✏️', 'Mots croisés', false, p => {
  if (!S.cw) crossNew(1); const G = S.cw, N = G.N, done = G.g.every((v, i) => !v || G.in[i] === v);
  const cells = G.g.map((v, i) => v ? `<button data-act="j820:cw:sel:${i}" style="position:relative;aspect-ratio:1;padding:0;border-radius:3px;font-size:20px;font-weight:800;background:${G.sel === i ? p.acc + '88' : '#fff'};color:${G.check && G.in[i] && G.in[i] !== v ? '#d32f2f' : '#111'}">${G.starts[i] ? `<span style="position:absolute;top:1px;left:3px;font-size:10px;font-weight:600;color:#555">${G.starts[i]}</span>` : ''}${G.in[i]}</button>` : '<div></div>').join('');
  const kb = [...'AZERTYUIOPQSDFGHJKLMWXCVBN'].map(l => `<button data-act="j820:cw:k:${l}" style="height:52px;border-radius:10px;font-size:20px;font-weight:800;background:${p.card2};color:${p.txt}">${l}</button>`).join('');
  const list = (dr, t) => `<b>${t}</b>` + G.words.filter(x => x.dr === dr).map(x => `<div style="font-size:15px;margin-top:4px"><b>${x.num}.</b> ${e(x.clue)} (${x.w.length})</div>`).join('');
  return `<div style="display:flex;gap:8px;justify-content:center;margin-bottom:10px">${['Facile', 'Moyen', 'Difficile'].map((l, k) => btn(p, 'j820:cw:new:' + (k + 1), l, G.lvl === k + 1)).join('')}${btn(p, 'j820:cw:check', '✓ Vérifier')}${btn(p, 'j820:cw:dir', G.dir[1] ? '→ Horizontal' : '↓ Vertical')}</div>
   <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap;align-items:flex-start"><div style="display:grid;grid-template-columns:repeat(${N},1fr);gap:2px;width:min(470px,100%);background:#2a2f38;padding:3px;border-radius:8px">${cells}</div>
   <div style="${card(p, 'max-width:340px')}">${list(0, '→ Horizontal')}<div style="height:10px"></div>${list(1, '↓ Vertical')}</div></div>
   <div style="display:grid;grid-template-columns:repeat(13,1fr);gap:5px;max-width:760px;margin:12px auto 0">${kb}<button data-act="j820:cw:k:" style="grid-column:span 2;height:52px;border-radius:10px;background:${p.card2};color:${p.txt}">⌫</button></div>${done ? big('🎉 Grille terminée !', 26) : ''}`;
 });

 // ======================= 105. Ardoise à dessin =======================
 const AR = { col: '#e0312b', w: 8, img: '' };
 add('ardoise', '🖍️', 'Ardoise à dessin', false, p => {
  setTimeout(mountSlate, 0);
  return `<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:10px">${['#111111', '#e0312b', '#f0a030', '#f5d000', '#2f9e44', '#1f6fd1', '#7a3fd0', '#ff7ab6', '#8b5a2b', '#ffffff'].map(c => `<button data-act="j820:ar:c:${c.slice(1)}" aria-label="Couleur" style="width:52px;height:52px;border-radius:50%;background:${c};border:4px solid ${AR.col === c ? p.acc : '#0000'};box-shadow:inset 0 0 0 2px #0003"></button>`).join('')}${[4, 8, 18].map(w => btn(p, 'j820:ar:w:' + w, w === 4 ? 'Fin' : w === 8 ? 'Moyen' : 'Gros', AR.w === w)).join('')}${btn(p, 'j820:ar:clear', '🗑 Effacer')}</div>
   <canvas id="ar820" width="1200" height="620" style="display:block;width:100%;max-width:1200px;margin:auto;background:#fff;border-radius:14px;touch-action:none"></canvas>`;
 });
 function mountSlate() {
  const cv = document.getElementById('ar820'); if (!cv || cv._on) return; cv._on = 1; const c = cv.getContext('2d');
  if (AR.img) { const im = new Image(); im.onload = () => c.drawImage(im, 0, 0); im.src = AR.img; }
  let last = null; const pt = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * cv.width / r.width, (ev.clientY - r.top) * cv.height / r.height]; };
  cv.addEventListener('pointerdown', ev => { last = pt(ev); cv.setPointerCapture(ev.pointerId); c.fillStyle = AR.col; c.beginPath(); c.arc(last[0], last[1], AR.w / 2, 0, 7); c.fill(); });
  cv.addEventListener('pointermove', ev => { if (!last) return; const q = pt(ev); c.strokeStyle = AR.col; c.lineWidth = AR.w; c.lineCap = 'round'; c.beginPath(); c.moveTo(last[0], last[1]); c.lineTo(q[0], q[1]); c.stroke(); last = q; });
  const up = () => { if (!last) return; last = null; AR.img = cv.toDataURL('image/png'); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
 }

 // ======================= 508. 7 différences =======================
 function diffNew() {
  const sh = [], cols = ['#e0312b', '#1f6fd1', '#2f9e44', '#f0a030', '#7a3fd0', '#ff7ab6', '#00a0a0', '#8b5a2b'];
  for (let k = 0; k < 26; k++) sh.push({ t: ['c', 'r', 'tri', 'star'][rnd(4)], x: 30 + rnd(540), y: 30 + rnd(340), s: 22 + rnd(34), col: cols[rnd(cols.length)], rot: rnd(360) });
  const ch = mix([...sh.keys()]).slice(0, 7), right = sh.map(x => Object.assign({}, x));
  ch.forEach((i, k) => { const m = k % 4, o = right[i]; if (m === 0) o.col = cols[(cols.indexOf(o.col) + 3) % cols.length]; else if (m === 1) o.hide = true; else if (m === 2) o.s = Math.round(o.s * 1.6); else o.t = o.t === 'c' ? 'r' : 'c'; });
  S.diff = { sh, right, ch, found: [], miss: 0 };
 }
 const shape = x => { if (x.hide) return ''; const { s } = x; const tr = `transform="translate(${x.x} ${x.y}) rotate(${x.rot})"`; return x.t === 'c' ? `<circle cx="${x.x}" cy="${x.y}" r="${s / 2}" fill="${x.col}"/>` : x.t === 'r' ? `<rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="4" fill="${x.col}" ${tr}/>` : x.t === 'tri' ? `<polygon points="0,${-s / 2} ${s / 2},${s / 2} ${-s / 2},${s / 2}" fill="${x.col}" ${tr}/>` : `<polygon points="${[...Array(10)].map((_, k) => { const a = k * Math.PI / 5, r = k % 2 ? s / 4 : s / 2; return (Math.sin(a) * r).toFixed(1) + ',' + (-Math.cos(a) * r).toFixed(1); }).join(' ')}" fill="${x.col}" ${tr}/>`; };
 add('diff', '🔍', '7 différences', false, p => {
  if (!S.diff) diffNew(); const G = S.diff;
  const svg = (L, click) => `<svg ${click ? 'data-diff820="1"' : ''} viewBox="0 0 600 400" style="width:100%;background:#fdf6e3;border-radius:12px;touch-action:manipulation"><rect width="600" height="400" fill="#fdf6e3"/><path d="M0 330 Q150 300 300 330 T600 320 V400 H0Z" fill="#cde8b0"/>${L.map(shape).join('')}${G.found.map(i => `<circle cx="${G.sh[i].x}" cy="${G.sh[i].y}" r="${Math.max(G.sh[i].s, G.right[i].s) * .8}" fill="none" stroke="#e0312b" stroke-width="5"/>`).join('')}</svg>`;
  return `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:20px">${G.found.length} / 7 trouvées</b><span style="color:${p.mut}">Touche les différences sur l’image de droite</span>${btn(p, 'j820:df:new', 'Nouvelles images')}</div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${svg(G.sh)}${svg(G.right, true)}</div>${G.found.length === 7 ? big('🎉 Bravo, les 7 sont trouvées !', 26) : ''}`;
 });
 document.addEventListener('click', ev => {
  const sv = ev.target.closest && ev.target.closest('[data-diff820]'); if (!sv || !S.diff) return;
  const r = sv.getBoundingClientRect(), x = (ev.clientX - r.left) * 600 / r.width, y = (ev.clientY - r.top) * 400 / r.height, G = S.diff;
  const hit = G.ch.find(i => !G.found.includes(i) && Math.hypot(G.sh[i].x - x, G.sh[i].y - y) < Math.max(G.sh[i].s, G.right[i].s) * .9 + 12);
  if (hit != null) { G.found.push(hit); safe(() => render()); } else { G.miss++; toast('Raté !'); }
 });

 // ======================= 510. Échecs (contre l'appli ou à deux) =======================
 const PV = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 }, GL = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
 function chessNew(ai) { S.ch = { b: [...'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR'], w: true, sel: -1, ai: ai !== false, cast: 'KQkq', ep: -1, msg: '', last: null, hist: [] }; }
 const isW = c => c >= 'A' && c <= 'Z';
 function pseudo(st, w) {
  const b = st.b, out = [], own = c => c !== '.' && isW(c) === w, foe = c => c !== '.' && isW(c) !== w;
  for (let i = 0; i < 64; i++) {
   const c = b[i]; if (!own(c)) continue; const t = c.toLowerCase(), r = i >> 3, f = i & 7;
   const ray = (dirs, slide) => dirs.forEach(([dr, df]) => { let y = r + dr, x = f + df; while (y >= 0 && y < 8 && x >= 0 && x < 8) { const j = y * 8 + x; if (own(b[j])) break; out.push([i, j]); if (foe(b[j]) || !slide) break; y += dr; x += df; } });
   if (t === 'p') { const d = w ? -1 : 1, j = i + d * 8; if (j >= 0 && j < 64 && b[j] === '.') { out.push([i, j]); const s = i + d * 16; if ((w ? r === 6 : r === 1) && b[s] === '.') out.push([i, s]); } for (const df of [-1, 1]) { const x = f + df, y = r + d; if (x < 0 || x > 7 || y < 0 || y > 7) continue; const k = y * 8 + x; if (foe(b[k]) || k === st.ep) out.push([i, k]); } }
   else if (t === 'n') ray([[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], false);
   else if (t === 'b') ray([[1, 1], [1, -1], [-1, 1], [-1, -1]], true);
   else if (t === 'r') ray([[1, 0], [-1, 0], [0, 1], [0, -1]], true);
   else if (t === 'q') ray([[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]], true);
   else if (t === 'k') { ray([[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]], false); const row = w ? 56 : 0;
    if (i === row + 4) { if (st.cast.includes(w ? 'K' : 'k') && b[row + 5] === '.' && b[row + 6] === '.' && !attacked(st, row + 4, !w) && !attacked(st, row + 5, !w)) out.push([i, row + 6]); if (st.cast.includes(w ? 'Q' : 'q') && b[row + 3] === '.' && b[row + 2] === '.' && b[row + 1] === '.' && !attacked(st, row + 4, !w) && !attacked(st, row + 3, !w)) out.push([i, row + 2]); } }
  }
  return out;
 }
 function attacked(st, sq, byW) {
  const b = st.b, r = sq >> 3, f = sq & 7, is = (y, x, set) => y >= 0 && y < 8 && x >= 0 && x < 8 && set.includes(b[y * 8 + x]);
  const P = byW ? 'P' : 'p', N = byW ? 'N' : 'n', K = byW ? 'K' : 'k', BQ = byW ? 'BQ' : 'bq', RQ = byW ? 'RQ' : 'rq';
  const pr = byW ? r + 1 : r - 1; if (is(pr, f - 1, P) || is(pr, f + 1, P)) return true;
  for (const [dr, df] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) if (is(r + dr, f + df, N)) return true;
  for (const [dr, df] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (is(r + dr, f + df, K)) return true;
  const ray = (dirs, set) => dirs.some(([dr, df]) => { let y = r + dr, x = f + df; while (y >= 0 && y < 8 && x >= 0 && x < 8) { const c = b[y * 8 + x]; if (c !== '.') return set.includes(c); y += dr; x += df; } return false; });
  return ray([[1, 1], [1, -1], [-1, 1], [-1, -1]], BQ) || ray([[1, 0], [-1, 0], [0, 1], [0, -1]], RQ);
 }
 function doMove(st, [i, j]) {
  const b = st.b.slice(), c = b[i], t = c.toLowerCase(), w = isW(c); let ep = -1, cast = st.cast;
  if (t === 'p' && j === st.ep) b[j + (w ? 8 : -8)] = '.';
  if (t === 'p' && Math.abs(j - i) === 16) ep = (i + j) / 2;
  if (t === 'k' && Math.abs(j - i) === 2) { if (j > i) { b[i + 1] = b[i + 3]; b[i + 3] = '.'; } else { b[i - 1] = b[i - 4]; b[i - 4] = '.'; } }
  b[j] = c; b[i] = '.'; if (t === 'p' && (j < 8 || j >= 56)) b[j] = w ? 'Q' : 'q';
  if (t === 'k') cast = cast.replace(w ? /[KQ]/g : /[kq]/g, ''); [[56, 'Q'], [63, 'K'], [0, 'q'], [7, 'k']].forEach(([s, l]) => { if (i === s || j === s) cast = cast.replace(l, ''); });
  return Object.assign({}, st, { b, w: !w, ep, cast });
 }
 const legal = (st, w) => pseudo(st, w).filter(m => { const n = doMove(st, m), k = n.b.indexOf(w ? 'K' : 'k'); return k >= 0 && !attacked(n, k, !w); });
 const evalB = b => b.reduce((s, c, i) => { if (c === '.') return s; const v = PV[c.toLowerCase()] + ((c === 'P' ? (6 - (i >> 3)) : c === 'p' ? ((i >> 3) - 1) : 0) * 8) + (/[nNbB]/.test(c) && [27, 28, 35, 36].includes(i) ? 15 : 0); return s + (isW(c) ? v : -v); }, 0);
 function search(st, d, a, bt) {
  const L = legal(st, st.w); if (!L.length) { const k = st.b.indexOf(st.w ? 'K' : 'k'); return attacked(st, k, !st.w) ? (st.w ? -1e5 - d : 1e5 + d) : 0; }
  if (!d) return evalB(st.b);
  L.sort((m, n) => (st.b[n[1]] !== '.' ? PV[st.b[n[1]].toLowerCase()] : 0) - (st.b[m[1]] !== '.' ? PV[st.b[m[1]].toLowerCase()] : 0));
  if (st.w) { let v = -1e9; for (const m of L) { v = Math.max(v, search(doMove(st, m), d - 1, a, bt)); a = Math.max(a, v); if (a >= bt) break; } return v; }
  let v = 1e9; for (const m of L) { v = Math.min(v, search(doMove(st, m), d - 1, a, bt)); bt = Math.min(bt, v); if (a >= bt) break; } return v;
 }
 function aiMove() {
  const st = S.ch; if (!st || st.w || !st.ai) return; const L = mix(legal(st, false)); if (!L.length) return;
  let best = null, bv = 1e9; for (const m of L) { const v = search(doMove(st, m), 2, -1e9, 1e9); if (v < bv) { bv = v; best = m; } }
  chessPlay(best);
 }
 function chessPlay(m) { const st = S.ch, n = doMove(st, m); n.sel = -1; n.last = m; n.hist = (st.hist || []).concat([st]); const L = legal(n, n.w), k = n.b.indexOf(n.w ? 'K' : 'k'), chk = attacked(n, k, !n.w); n.msg = !L.length ? (chk ? (n.w ? 'Échec et mat : les noirs gagnent' : 'Échec et mat : les blancs gagnent') : 'Pat : match nul') : chk ? 'Échec !' : ''; n.over = !L.length; S.ch = n; safe(() => render()); if (!n.over && !n.w && n.ai) setTimeout(aiMove, 250); }
 add('echecs', '♟️', 'Échecs', false, p => {
  if (!S.ch) chessNew(true); const st = S.ch, tg = st.sel >= 0 ? legal(st, st.w).filter(m => m[0] === st.sel).map(m => m[1]) : [];
  const sq = [...Array(64)].map((_, i) => { const r = i >> 3, f = i & 7, c = st.b[i], dark = (r + f) % 2 === 1, last = st.last && st.last.includes(i); return `<button data-act="j820:ch:${i}" style="aspect-ratio:1;padding:0;border-radius:0;font-size:min(5.6vw,46px);line-height:1;background:${st.sel === i ? '#f6d860' : tg.includes(i) ? (dark ? '#8fbf60' : '#c8e6a0') : last ? (dark ? '#c9a64a' : '#efd98a') : dark ? '#b58863' : '#f0d9b5'};color:${isW(c) ? '#fff' : '#111'};text-shadow:${isW(c) ? '0 0 2px #000,0 0 2px #000' : 'none'}">${c === '.' ? '' : GL[c]}</button>`; }).join('');
  return `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:10px">${btn(p, 'j820:chn:ai', '🤖 Contre l’appli', st.ai)}${btn(p, 'j820:chn:two', '👥 À deux', !st.ai)}${btn(p, 'j820:chn:undo', '↶ Annuler')}</div>
   <div style="text-align:center;font-size:19px;font-weight:700;margin-bottom:8px">${st.msg ? e(st.msg) + ' · ' : ''}${st.over ? '' : st.w ? 'Aux blancs' : st.ai ? 'L’appli réfléchit…' : 'Aux noirs'}</div>
   <div style="display:grid;grid-template-columns:repeat(8,1fr);width:min(520px,100%);margin:auto;border:4px solid #6b4a2e">${sq}</div>`;
 });

 // ======================= 415. Cartes : bataille, solitaire, belote =======================
 const SU = ['♠', '♥', '♦', '♣'], RED = s => s === '♥' || s === '♦';
 const cardHtml = (c, p, act, sel, small) => c ? `<button ${act ? `data-act="${act}"` : 'disabled'} style="width:${small ? 54 : 70}px;height:${small ? 76 : 98}px;flex:none;border-radius:9px;background:#fff;color:${RED(c.s) ? '#d32f2f' : '#111'};font-size:${small ? 18 : 22}px;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;box-shadow:0 2px 4px #0006;outline:${sel ? '4px solid ' + p.acc : 'none'}"><span>${c.r}</span><span style="font-size:${small ? 22 : 28}px">${c.s}</span></button>` : `<div style="width:${small ? 54 : 70}px;height:${small ? 76 : 98}px;flex:none;border-radius:9px;border:2px dashed ${p.mut}55"></div>`;
 const back = (small, act) => `<button ${act ? `data-act="${act}"` : 'disabled'} style="width:${small ? 54 : 70}px;height:${small ? 76 : 98}px;flex:none;border-radius:9px;background:repeating-linear-gradient(45deg,#1f4fb8 0 6px,#2a5fd0 6px 12px);border:3px solid #fff;box-shadow:0 2px 4px #0006"></button>`;
 function deck(ranks) { const d = []; SU.forEach(s => ranks.forEach((r, v) => d.push({ s, r, v }))); return mix(d); }
 // Bataille
 function warNew() { const d = deck(['2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R', 'A']); S.war = { a: d.slice(0, 26), b: d.slice(26), pot: [], ca: null, cb: null, msg: 'Touche ton paquet pour retourner une carte.' }; }
 function warTurn() {
  const G = S.war; if (!G.a.length || !G.b.length) return; const x = G.a.shift(), y = G.b.shift(); G.ca = x; G.cb = y; G.pot.push(x, y);
  if (x.v === y.v) { G.msg = '⚔️ Bataille ! Une carte cachée chacun, puis on retourne.'; if (G.a.length) G.pot.push(G.a.shift()); if (G.b.length) G.pot.push(G.b.shift()); return; }
  const win = x.v > y.v ? G.a : G.b; win.push(...mix(G.pot)); G.msg = x.v > y.v ? `Tu gagnes ${G.pot.length} cartes` : `L’appli gagne ${G.pot.length} cartes`; G.pot = [];
 }
 // Solitaire (Klondike, une carte à la fois) : touche une carte, elle va toute seule à la meilleure place.
 function solNew() { const d = deck(['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R']), t = []; for (let k = 0; k < 7; k++) { t.push(d.splice(0, k + 1).map((c, i) => Object.assign(c, { up: i === k }))); } S.sol = { t, stock: d, waste: [], f: [[], [], [], []], moves: 0 }; }
 function solFound(c) { const G = S.sol; return G.f.findIndex(f => f.length ? f[f.length - 1].s === c.s && f[f.length - 1].v === c.v - 1 : c.v === 0); }
 function solTab(c, from) { const G = S.sol; return G.t.findIndex((col, k) => { if (k === from) return false; if (!col.length) return c.v === 12; const l = col[col.length - 1]; return l.up && RED(l.s) !== RED(c.s) && l.v === c.v + 1; }); }
 function solTap(src, k, i) {
  const G = S.sol; let moved = false;
  if (src === 'w') { const c = G.waste[G.waste.length - 1]; if (!c) return; let f = solFound(c); if (f >= 0) { G.f[f].push(G.waste.pop()); moved = true; } else { const t = solTab(c, -1); if (t >= 0) { G.t[t].push(Object.assign(G.waste.pop(), { up: true })); moved = true; } } }
  else if (src === 't') { const col = G.t[k], c = col[i]; if (!c || !c.up) return; if (i === col.length - 1) { const f = solFound(c); if (f >= 0) { G.f[f].push(col.pop()); moved = true; } } if (!moved) { const t = solTab(c, k); if (t >= 0) { G.t[t].push(...col.splice(i)); moved = true; } } if (moved && col.length && !col[col.length - 1].up) col[col.length - 1].up = true; }
  else if (src === 'f') { const c = G.f[k][G.f[k].length - 1]; if (!c) return; const t = solTab(c, -1); if (t >= 0) { G.t[t].push(Object.assign(G.f[k].pop(), { up: true })); moved = true; } }
  if (moved) G.moves++; else toast('Pas de place pour cette carte.');
 }
 // Belote (toi + ton partenaire contre l'appli, 4 joueurs, atout pris au premier ou au second tour)
 const BR = ['7', '8', '9', '10', 'V', 'D', 'R', 'A'];
 const PTS = (c, at) => c.s === at ? { V: 20, '9': 14, A: 11, '10': 10, R: 4, D: 3, '8': 0, '7': 0 }[c.r] : { A: 11, '10': 10, R: 4, D: 3, V: 2, '9': 0, '8': 0, '7': 0 }[c.r];
 const ORD = (c, at) => c.s === at ? ['7', '8', 'D', 'R', '10', 'A', '9', 'V'].indexOf(c.r) + 10 : ['7', '8', '9', 'V', 'D', 'R', '10', 'A'].indexOf(c.r);
 const NAMES = ['Toi', 'Ouest', 'Partenaire', 'Est'];
 function belNew(keep) { const d = mix(SU.flatMap(s => BR.map(r => ({ s, r })))); const B = { h: [d.splice(0, 5), d.splice(0, 5), d.splice(0, 5), d.splice(0, 5)], rest: d, turned: null, dealer: keep ? (S.bel.dealer + 1) % 4 : 3, bid: 0, at: '', taker: -1, trick: [], lead: 0, won: [[], []], msg: '', sc: keep ? S.bel.sc : [0, 0], phase: 'bid', last: null }; B.turned = B.rest.shift(); B.who = (B.dealer + 1) % 4; S.bel = B; belAI(); }
 function belWants(h, s, t) { const tr = h.concat(t ? [t] : []).filter(c => c.s === s); return (tr.some(c => c.r === 'V') && tr.length >= 2) || (tr.some(c => c.r === '9') && tr.some(c => c.r === 'A') && tr.length >= 3) || tr.length >= 4; }
 function belTake(pl, s) { const B = S.bel; B.at = s; B.taker = pl; B.h[pl].push(B.turned); for (let k = 0; k < 4; k++) { const n = k === pl ? 2 : 3; B.h[k].push(...B.rest.splice(0, n)); } B.h.forEach(h => h.sort((a, b) => SU.indexOf(a.s) - SU.indexOf(b.s) || ORD(a, s) - ORD(b, s))); B.phase = 'play'; B.lead = (B.dealer + 1) % 4; B.who = B.lead; B.msg = `${NAMES[pl]} prend à ${s}`; }
 function belPass() { const B = S.bel; B.who = (B.who + 1) % 4; if (B.who === (B.dealer + 1) % 4) { B.bid++; if (B.bid >= 2) { B.msg = 'Personne ne prend : on redistribue.'; belNew(true); return; } } }
 function belLegal(pl) {
  const B = S.bel, h = B.h[pl], at = B.at; if (!B.trick.length) return h.slice();
  const lead = B.trick[0].c.s, win = belWinner(), partnerWins = win.p % 2 === pl % 2;
  const same = h.filter(c => c.s === lead), trumps = h.filter(c => c.s === at), best = B.trick.filter(x => x.c.s === at).reduce((m, x) => Math.max(m, ORD(x.c, at)), -1);
  if (same.length) { if (lead === at) { const up = same.filter(c => ORD(c, at) > best); return up.length ? up : same; } return same; }
  if (partnerWins) return h.slice();
  if (trumps.length) { const up = trumps.filter(c => ORD(c, at) > best); return up.length ? up : trumps; }
  return h.slice();
 }
 function belWinner() { const B = S.bel, at = B.at, lead = B.trick[0].c.s; return B.trick.reduce((w, x) => { const bw = w.c.s === at ? ORD(w.c, at) + 100 : w.c.s === lead ? ORD(w.c, at) : -1, bx = x.c.s === at ? ORD(x.c, at) + 100 : x.c.s === lead ? ORD(x.c, at) : -1; return bx > bw ? x : w; }); }
 function belPlay(pl, c) {
  const B = S.bel; B.h[pl] = B.h[pl].filter(x => x !== c); B.trick.push({ p: pl, c }); B.who = (pl + 1) % 4;
  if (B.trick.length === 4) {
   const w = belWinner(); B.won[w.p % 2].push(...B.trick.map(x => x.c)); B.last = { trick: B.trick, w: w.p }; B.trick = []; B.who = w.p; B.lead = w.p;
   if (!B.h[0].length) { const pt = [0, 1].map(t => B.won[t].reduce((s, x) => s + PTS(x, B.at), 0) + (w.p % 2 === t ? 10 : 0)), tk = B.taker % 2;
    const made = pt[tk] > 81, add = made ? pt : (tk === 0 ? [0, 162] : [162, 0]); B.sc = [B.sc[0] + add[0], B.sc[1] + add[1]];
    B.msg = `Donne finie : vous ${pt[0]}, eux ${pt[1]} · ${made ? (tk === 0 ? 'contrat réussi' : 'ils ont réussi') : (tk === 0 ? 'vous êtes dedans' : 'ils sont dedans')}`; B.phase = B.sc.some(x => x >= 501) ? 'end' : 'done'; }
  }
 }
 function belAI() {
  const B = S.bel; let guard = 0;
  while (B.who !== 0 && guard++ < 20) {
   if (B.phase === 'bid') { const pl = B.who, s = B.bid === 0 ? B.turned.s : SU.find(x => x !== B.turned.s && belWants(B.h[pl], x, null)); if (B.bid === 0 ? belWants(B.h[pl], s, B.turned) : s) { belTake(pl, s); continue; } belPass(); if (S.bel !== B) return; continue; }
   if (B.phase !== 'play') return;
   const pl = B.who, L = belLegal(pl), win = B.trick.length ? belWinner() : null, partner = win && win.p % 2 === pl % 2;
   let c; if (partner) c = L.slice().sort((a, b) => PTS(b, B.at) - PTS(a, B.at) || ORD(a, B.at) - ORD(b, B.at))[0];
   else { const beats = L.filter(x => { const tmp = B.trick.concat([{ p: pl, c: x }]); const keep = B.trick; B.trick = tmp; const w = belWinner().p === pl; B.trick = keep; return w; }); c = beats.length ? beats.sort((a, b) => ORD(a, B.at) - ORD(b, B.at))[0] : L.slice().sort((a, b) => PTS(a, B.at) - PTS(b, B.at) || ORD(a, B.at) - ORD(b, B.at))[0]; }
   belPlay(pl, c); if (B.phase !== 'play') return;
  }
 }
 add('cartes', '🃏', 'Cartes : bataille, solitaire, belote', false, p => {
  const m = J.cm || 'bel', tabs = `<div style="display:flex;gap:8px;justify-content:center;margin-bottom:10px">${[['war', '⚔️ Bataille'], ['sol', '🂡 Solitaire'], ['bel', '♣ Belote']].map(([k, l]) => btn(p, 'j820:cd:m:' + k, l, m === k)).join('')}</div>`;
  if (m === 'war') { if (!S.war) warNew(); const G = S.war; return tabs + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;text-align:center"><div><b>Toi · ${G.a.length} cartes</b><div style="display:flex;gap:14px;justify-content:center;margin-top:10px">${G.a.length ? back(false, 'j820:cd:war') : ''}${cardHtml(G.ca, p)}</div></div><div><b>L’appli · ${G.b.length} cartes</b><div style="display:flex;gap:14px;justify-content:center;margin-top:10px">${cardHtml(G.cb, p)}${G.b.length ? back(false) : ''}</div></div></div><div style="text-align:center;font-size:19px;margin:14px 0">${e(!G.a.length ? '😕 L’appli a gagné la partie' : !G.b.length ? '🎉 Tu as gagné la partie !' : G.msg)}</div><div style="text-align:center">${btn(p, 'j820:cd:war10', '⏩ 10 tours')} ${btn(p, 'j820:cd:warnew', 'Nouvelle partie')}</div>`; }
  if (m === 'sol') { if (!S.sol) solNew(); const G = S.sol, won = G.f.every(f => f.length === 13);
   return tabs + `<div style="display:flex;gap:8px;align-items:flex-start;margin-bottom:12px">${G.stock.length ? back(true, 'j820:cd:draw') : `<button data-act="j820:cd:draw" style="width:54px;height:76px;border-radius:9px;border:2px dashed ${p.mut};color:${p.mut};font-size:22px">↻</button>`}${cardHtml(G.waste[G.waste.length - 1], p, 'j820:cd:sw', false, true)}<span style="flex:1"></span>${G.f.map((f, k) => cardHtml(f[f.length - 1], p, 'j820:cd:sf:' + k, false, true)).join('')}</div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px">${G.t.map((col, k) => `<div style="position:relative;min-height:90px;height:${76 + Math.max(0, col.length - 1) * 24}px">${col.map((c, i) => `<div style="position:absolute;top:${i * 24}px;left:0">${c.up ? cardHtml(c, p, `j820:cd:st:${k}:${i}`, false, true) : back(true)}</div>`).join('')}</div>`).join('')}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"><span style="color:${p.mut}">Touche une carte : elle va toute seule à la meilleure place. ${G.moves} coups.</span>${btn(p, 'j820:cd:solnew', 'Nouvelle partie')}</div>${won ? big('🎉 Gagné !', 28) : ''}`; }
  if (!S.bel) belNew(false); const B = S.bel, L = B.phase === 'play' && B.who === 0 ? belLegal(0) : [];
  const seat = (k, pos) => { const x = B.trick.find(t => t.p === k); return `<div style="text-align:center;${pos}"><div style="font-size:14px;color:${p.mut}">${NAMES[k]}${B.taker === k ? ' · a pris' : ''}${B.who === k && B.phase !== 'done' && B.phase !== 'end' ? ' ⏳' : ''}</div>${x ? cardHtml(x.c, p, null, false, true) : `<div style="height:76px"></div>`}</div>`; };
  const bid = B.phase === 'bid' && B.who === 0 ? `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0">${B.bid === 0 ? btn(p, 'j820:bl:take:' + B.turned.s, 'Je prends à ' + B.turned.s, true) : SU.filter(s => s !== B.turned.s).map(s => btn(p, 'j820:bl:take:' + s, 'Je prends à ' + s, true)).join('')}${btn(p, 'j820:bl:pass', 'Je passe')}</div>` : '';
  return tabs + `<div style="display:flex;justify-content:space-between;font-size:17px;margin-bottom:6px"><b>Vous ${B.sc[0]} · Eux ${B.sc[1]}</b><span>${B.at ? 'Atout : <b style="font-size:22px;color:' + (RED(B.at) ? '#e0605a' : p.txt) + '">' + B.at + '</b>' : 'Carte retournée : ' + B.turned.r + B.turned.s}</span><span style="color:${p.mut}">Partie en 501</span></div>
   <div style="display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:auto auto;gap:6px;max-width:560px;margin:auto">${seat(2, 'grid-column:2')}${seat(1, 'grid-column:1;grid-row:2')}<div style="grid-column:2;grid-row:2;display:flex;align-items:center;justify-content:center">${B.phase === 'bid' ? cardHtml(B.turned, p, null, false, true) : ''}</div>${seat(3, 'grid-column:3;grid-row:2')}</div>
   ${seat(0, 'margin-top:4px')}<div style="text-align:center;font-size:17px;margin:6px 0">${e(B.msg)}</div>${bid}
   <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${B.h[0].map((c, i) => cardHtml(c, p, L.includes(c) ? 'j820:bl:play:' + i : null, false)).join('')}</div>
   ${B.phase === 'done' ? `<div style="text-align:center;margin-top:10px">${btn(p, 'j820:bl:next', 'Donne suivante', true)}</div>` : B.phase === 'end' ? big(B.sc[0] >= B.sc[1] ? '🎉 Vous gagnez la partie !' : '😕 Ils gagnent la partie', 24) + `<div style="text-align:center">${btn(p, 'j820:bl:new', 'Nouvelle partie', true)}</div>` : ''}`;
 });

 // ======================= 309. Qui suis-je ? =======================
 add('qui', '🎭', 'Qui suis-je ?', true, p => {
  if (!S.who) S.who = { i: rnd(D.WHO.length), show: false, clue: 0 }; const W = D.WHO[S.who.i];
  return `<div style="${card(p, 'text-align:center;max-width:760px;margin:auto')}"><div style="color:${p.mut}">Catégorie</div>${big(e(W[1]), 28)}
   <div style="margin:14px 0;font-size:18px;color:${p.mut}">Les autres posent des questions : on ne répond que par oui ou non. Coincés ? Un indice.</div>
   ${W[2].slice(0, S.who.clue).map((c, k) => `<div style="font-size:20px;margin:6px 0">💡 ${k + 1}. ${e(c)}</div>`).join('')}
   ${S.who.show ? big('C’est : ' + e(W[0]), 32) : ''}
   <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">${S.who.clue < 3 ? btn(p, 'j820:qs:clue', '💡 Un indice') : ''}${btn(p, 'j820:qs:show', S.who.show ? 'Cacher' : '👁 Voir la réponse (le meneur)')}${btn(p, 'j820:qs:next', 'Personnage suivant', true)}</div></div>`;
 });

 // ======================= 310 / 319. Chronos : ni oui ni non, défi silence =======================
 function chrono(p, k, title, rule) {
  const C = S[k] || (S[k] = { t0: 0, end: 0 }), best = store.get('best820' + k, 0), run = C.t0 && !C.end, el = C.t0 ? ((C.end || Date.now()) - C.t0) / 1000 : 0;
  if (run) setTimeout(() => { const n = document.getElementById('ch820'); if (n && S[k] && S[k].t0 && !S[k].end) n.textContent = Math.floor((Date.now() - S[k].t0) / 1000) + ' s'; }, 500);
  return `<div style="${card(p, 'text-align:center;max-width:720px;margin:auto')}">${big(title, 26)}<div style="font-size:17px;color:${p.mut};margin:8px 0">${rule}</div><div id="ch820" style="font-size:84px;font-weight:800">${Math.floor(el)} s</div><div style="color:${p.mut}">Record : ${Math.round(best)} s</div>
   <div style="display:flex;gap:10px;justify-content:center;margin-top:14px">${run ? btn(p, `j820:cr:stop:${k}`, '🚨 Perdu !', true) : btn(p, `j820:cr:go:${k}`, '▶ Partez !', true)}</div></div>`;
 }
 setInterval(() => { const n = document.getElementById('ch820'); if (!n) return; for (const k of ['nioui', 'silence']) if (S[k] && S[k].t0 && !S[k].end && J.g === k) n.textContent = Math.floor((Date.now() - S[k].t0) / 1000) + ' s'; }, 1000);
 add('nioui', '🙊', 'Ni oui ni non', true, p => chrono(p, 'nioui', 'Ni oui ni non', 'Un arbitre pose des questions pièges. Le premier qui dit « oui » ou « non » a perdu !'));
 add('silence', '🤫', 'Défi silence', true, p => chrono(p, 'silence', 'Défi silence', 'Le premier qui parle a perdu. Le conducteur a le droit de parler pour la route !'));

 // ======================= 311. Devinettes et blagues =======================
 add('blagues', '😂', 'Devinettes et blagues', true, p => {
  const B = S.bl || (S.bl = { m: 'dev', i: rnd(D.RIDDLES.length), show: false, j: rnd(D.JOKES.length) });
  const body = B.m === 'dev' ? big(e(D.RIDDLES[B.i][0]), 26) + (B.show ? `<div style="font-size:24px;text-align:center;margin-top:14px;color:${p.acc};font-weight:800">${e(D.RIDDLES[B.i][1])}</div>` : '') : big(e(D.JOKES[B.j]), 24);
  return `<div style="display:flex;gap:8px;justify-content:center;margin-bottom:10px">${btn(p, 'j820:bj:m:dev', '❓ Devinettes', B.m === 'dev')}${btn(p, 'j820:bj:m:bla', '😂 Blagues', B.m === 'bla')}</div><div style="${card(p, 'max-width:780px;margin:auto;padding:26px')}">${body}</div>
   <div style="display:flex;gap:10px;justify-content:center;margin-top:14px">${B.m === 'dev' && !B.show ? btn(p, 'j820:bj:show', 'Réponse') : ''}${btn(p, 'j820:bj:next', 'Suivante ›', true)}</div>`;
 });

 // ======================= 315. Histoires du soir =======================
 add('histoires', '🌙', 'Histoires du soir', true, p => `<div style="${card(p, 'max-width:760px;margin:auto;text-align:center')}">${big('🌙 Histoires du soir', 28)}<div style="font-size:17px;color:${p.mut};margin:10px 0 16px">Contes et histoires libres de droits (LibriVox), lus en ligne avec reprise là où tu t’es arrêté. Environ 30 Mo par heure de 4G.</div>
  <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${[['contes', 'Contes'], ['fables', 'Fables de La Fontaine'], ['perrault', 'Contes de Perrault'], ['andersen', 'Andersen'], ['grimm', 'Grimm']].map(([q, l]) => btn(p, 'j820:hs:' + q, '📖 ' + l, q === 'contes')).join('')}</div></div>`);

 // ======================= 318. Questions pour discuter =======================
 add('discuter', '💬', 'Questions pour discuter', true, p => { const T = S.talk || (S.talk = { L: mix(D.TALK), i: 0 }); return `<div style="${card(p, 'max-width:780px;margin:auto;padding:34px')}">${big(e(T.L[T.i % T.L.length]), 30)}</div><div style="text-align:center;margin-top:14px">${btn(p, 'j820:tk:next', 'Autre question ›', true)}</div>`; });

 // ======================= 321. Tirage au sort =======================
 add('tirage', '🎲', 'Tirage au sort', true, p => {
  const T = S.draw || (S.draw = { names: safe(() => profiles().slice(0, 4), ['Moi']), why: D.DRAW[0], res: '' });
  return `<div style="${card(p, 'max-width:780px;margin:auto')}"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${D.DRAW.map(w => btn(p, 'j820:dr:why:' + encodeURIComponent(w), e(w), T.why === w, 'min-height:46px')).join('')}</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${T.names.map((n, i) => `<span style="display:flex;align-items:center;gap:6px;background:${p.card2};border-radius:20px;padding:6px 6px 6px 14px;font-size:17px">${e(n)}<button data-act="j820:dr:del:${i}" style="width:32px;height:32px;border-radius:50%;background:${p.card};color:${p.mut}">✕</button></span>`).join('')}<input id="drn820" placeholder="Ajouter un prénom" style="height:44px;padding:0 12px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:16px;width:180px">${btn(p, 'j820:dr:add', '＋', false, 'min-height:44px')}</div>
   <div id="dres820" style="font-size:44px;font-weight:800;text-align:center;min-height:70px;margin:10px 0">${T.res ? '👉 ' + e(T.res) : ''}</div><div style="text-align:center;color:${p.mut};margin-bottom:10px">${e(T.why)}</div><div style="text-align:center">${btn(p, 'j820:dr:go', '🎲 Tirer au sort', true)}</div></div>`;
 });

 // ======================= 322. Chasse au trésor de la route =======================
 add('chasse', '🔭', 'Chasse au trésor de la route', true, p => {
  const H = S.hunt || (S.hunt = { L: mix(D.HUNT).slice(0, 16), got: [] });
  return `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:20px">${H.got.length} / ${H.L.length} repérés</b>${btn(p, 'j820:hu:new', 'Nouvelle liste')}</div>
   <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${H.L.map((x, i) => `<button data-act="j820:hu:${i}" style="min-height:76px;border-radius:14px;font-size:18px;font-weight:700;padding:8px;background:${H.got.includes(i) ? '#2f9e44' : p.card2};color:${H.got.includes(i) ? '#fff' : p.txt}">${e(x)}${H.got.includes(i) ? ' ✓' : ''}</button>`).join('')}</div>${H.got.length === H.L.length ? big('🎉 Tout est trouvé !', 26) : ''}`;
 });

 // ======================= 506. Le prix juste =======================
 function priceNew() {
  const L = D.PRICE.slice(), fp = safe(() => fuelPrice(), 0), tank = +store.get('tank761', 44) || 44;
  if (fp > 0.5) L.push([`Un plein de ta 2008 (${tank} L au prix retenu dans l’appli)`, Math.round(fp * tank), '€', `${tank} L × ${fp.toFixed(3).replace('.', ',')} €/L`]);
  const q = L[rnd(L.length)]; S.price = { q, tries: 0, msg: '', in: '', done: false };
 }
 add('prix', '💶', 'Le prix juste', true, p => {
  if (!S.price) priceNew(); const P = S.price, pad = [1, 2, 3, 4, 5, 6, 7, 8, 9, ',', 0, '⌫'].map(k => `<button data-act="j820:pj:k:${k}" style="height:58px;border-radius:12px;font-size:24px;font-weight:800;background:${p.card2};color:${p.txt}">${k}</button>`).join('');
  return `<div style="${card(p, 'max-width:620px;margin:auto;text-align:center')}">${big(e(P.q[0]), 24)}<div style="font-size:48px;font-weight:800;margin:10px 0;color:${p.acc}">${P.in || '?'} €</div><div style="font-size:22px;min-height:30px">${e(P.msg)}</div>
   ${P.done ? `<div style="color:${p.mut};margin:6px 0 12px">${e(P.q[3])}</div>${btn(p, 'j820:pj:new', 'Autre prix', true)}` : `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:360px;margin:10px auto">${pad}</div>${btn(p, 'j820:pj:ok', 'Valider', true)}`}</div>`;
 });

 // ======================= 513. Mimes =======================
 add('mimes', '🤹', 'Mimes et mots à deviner', false, p => {
  const M = S.mime || (S.mime = { L: mix(D.MIME), i: 0, sc: [0, 0], team: 0, t0: 0 }), left = M.t0 ? Math.max(0, 60 - Math.floor((Date.now() - M.t0) / 1000)) : 60;
  if (M.t0 && left > 0) setTimeout(() => { if (J.g === 'mimes' && tab === 'games') safe(() => render()); }, 1000);
  return `<div style="display:flex;justify-content:space-around;font-size:22px;font-weight:800;margin-bottom:10px"><span style="color:${M.team === 0 ? p.acc : p.txt}">Équipe A : ${M.sc[0]}</span><span>${left} s</span><span style="color:${M.team === 1 ? p.acc : p.txt}">Équipe B : ${M.sc[1]}</span></div>
   <div style="${card(p, 'max-width:760px;margin:auto;padding:34px')}">${M.t0 && left > 0 ? big(e(M.L[M.i % M.L.length]), 40) : big(left ? 'Le mimeur regarde l’écran, les autres ferment les yeux !' : '⏰ Temps écoulé !', 24)}</div>
   <div style="display:flex;gap:10px;justify-content:center;margin-top:14px">${M.t0 && left > 0 ? btn(p, 'j820:mi:ok', '✓ Trouvé', true) + btn(p, 'j820:mi:skip', 'Passer') : btn(p, 'j820:mi:go', '▶ 60 secondes pour l’équipe ' + 'AB'[M.team], true)}</div>`;
 });

 // ======================= 308. Petit bac (réponses sur les téléphones) =======================
 const BACCATS = ['Prénom', 'Pays', 'Ville de France', 'Animal', 'Fruit ou légume', 'Métier', 'Objet', 'Marque', 'Sport', 'Couleur', 'Plat', 'Chanteur ou chanteuse'];
 function bacNew() { const R0 = S.bac || { round: 0, sc: {} }; const letter = 'ABCDEFGHILMNOPRSTV'[rnd(18)], cats = mix(BACCATS).slice(0, 5); S.bac = { round: R0.round + 1, letter, cats, until: Date.now() + 120000, ans: {}, sc: R0.sc, scored: false }; safe(() => CarPost805({ type: 'bac', round: S.bac.round, letter, cats, until: S.bac.until })); }
 function bacScore() {
  const B = S.bac; if (B.scored) return; B.scored = true; const names = Object.keys(B.ans);
  B.cats.forEach((c, k) => { const vals = names.map(n => low(B.ans[n][k]).trim()); names.forEach((n, i) => { const v = vals[i]; if (!v || v[0] !== B.letter) return; const same = vals.filter(x => x === v).length; B.sc[n] = (B.sc[n] || 0) + (same > 1 ? 1 : 2); }); });
 }
 add('bac', '📝', 'Petit bac (sur les téléphones)', true, p => {
  const topic = safe(() => Games751.topic(), ''), url = 'https://roudousa-67.github.io/accueil2008/jeux.html#t=' + topic;
  const qr = safe(() => { const q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 3, margin: 0 }); }, '');
  const B = S.bac, left = B ? Math.max(0, Math.round((B.until - Date.now()) / 1000)) : 0;
  if (B && left > 0) setTimeout(() => { if (J.g === 'bac' && tab === 'games') safe(() => render()); }, 1000);
  const names = B ? Object.keys(B.ans) : [];
  return `<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;flex-wrap:wrap"><div style="background:#fff;padding:8px;border-radius:10px">${qr}</div><div style="flex:1;min-width:240px;font-size:16px">Chaque joueur scanne, ouvre l’onglet « 📝 Petit bac » et écrit ses réponses. 2 points pour une réponse unique, 1 si quelqu’un a la même.</div>${btn(p, 'j820:bc:new', B ? 'Nouvelle manche' : '▶ Première manche', true)}</div>
   ${B ? `<div style="${card(p)}"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:22px">Manche ${B.round} · lettre <span style="font-size:40px;color:${p.acc}">${B.letter}</span></b><span style="font-size:20px">${left ? left + ' s' : 'Terminé'}</span>${left ? btn(p, 'j820:bc:end', 'Arrêter et compter') : ''}</div>
    <div style="overflow:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;font-size:16px"><tr><th style="text-align:left;padding:6px">Joueur</th>${B.cats.map(c => `<th style="text-align:left;padding:6px">${e(c)}</th>`).join('')}</tr>${names.map(n => `<tr style="border-top:1px solid ${p.line || '#ffffff22'}"><td style="padding:6px;font-weight:700">${e(n)}</td>${B.cats.map((c, k) => { const v = B.ans[n][k] || '', ok = v && low(v)[0] === B.letter; return `<td style="padding:6px;color:${!left ? (ok ? '#5BC07A' : '#E0605A') : p.txt}">${left ? (v ? '✓' : '…') : e(v || '—')}</td>`; }).join('')}</tr>`).join('') || `<tr><td colspan="9" style="padding:10px;color:${p.mut}">En attente des réponses…</td></tr>`}</table></div></div>
    ${Object.keys(B.sc).length ? `<div style="${card(p, 'margin-top:10px')}"><b>Scores</b> ${Object.entries(B.sc).sort((a, b) => b[1] - a[1]).map(([n, s]) => `<span style="margin-left:14px;font-size:18px">${e(n)} <b>${s}</b></span>`).join('')}</div>` : ''}` : ''}`;
 });
 setInterval(() => { const B = S.bac; if (B && !B.scored && Date.now() > B.until + 15000) { bacScore(); if (tab === 'games' && J.g === 'bac') safe(() => render()); } }, 5000);

 // ======================= 317 / 324 / 503. Jeux à deux sur les téléphones =======================
 const G2 = { p4: 'Puissance 4', dames: 'Dames', pfc: 'Pierre-feuille-ciseaux', naval: 'Bataille navale' };
 add('duels', '📱', 'Jeux à deux sur les téléphones', true, p => {
  const topic = safe(() => Games751.topic(), ''), url = 'https://roudousa-67.github.io/accueil2008/jeux.html#t=' + topic;
  const qr = safe(() => { const q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0 }); }, '');
  const W = store.get('duel820', {}) || {};
  return `<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="background:#fff;padding:10px;border-radius:12px">${qr}</div><div style="flex:1;min-width:260px;font-size:17px;line-height:1.5">Deux passagers scannent, ouvrent l’onglet « 🎲 À deux » et choisissent le même jeu : ${Object.values(G2).join(', ')}. Chacun joue sur son téléphone, les victoires arrivent ici.</div></div>
   <div style="${card(p, 'margin-top:12px')}"><b style="font-size:18px">🏆 Victoires</b>${Object.keys(W).length ? `<table style="width:100%;margin-top:8px;border-collapse:collapse;font-size:16px"><tr><th style="text-align:left">Joueur</th>${Object.values(G2).map(g => `<th>${g}</th>`).join('')}</tr>${Object.entries(W).map(([n, o]) => `<tr><td style="padding:6px 0;font-weight:700">${e(n)}</td>${Object.keys(G2).map(g => `<td style="text-align:center">${o[g] || 0}</td>`).join('')}</tr>`).join('')}</table><div style="margin-top:8px">${btn(p, 'j820:du:reset', 'Remettre à zéro')}</div>` : `<div style="color:${p.mut};margin-top:6px">Aucune partie terminée pour l’instant.</div>`}</div>`;
 });
 if (window.Jeux800Phone) {
  const m0 = Jeux800Phone.onMessage;
  Jeux800Phone.onMessage = function (d, name) {
   safe(() => {
    if (d && d.duelWin && G2[d.duelWin.g]) { const W = store.get('duel820', {}) || {}, o = W[name] || {}; o[d.duelWin.g] = (o[d.duelWin.g] || 0) + 1; W[name] = o; store.set('duel820', W); toast(`🏆 ${name} gagne une partie de ${G2[d.duelWin.g]}${d.duelWin.vs ? ' contre ' + String(d.duelWin.vs).replace(/[<>]/g, '').slice(0, 20) : ''}`); if (tab === 'games') render(); }
    if (d && d.bac && S.bac && +d.bac.round === S.bac.round && Array.isArray(d.bac.a)) { S.bac.ans[name] = d.bac.a.slice(0, 8).map(x => String(x || '').replace(/[<>]/g, '').slice(0, 40)); if (tab === 'games' && J.g === 'bac') render(); }
   });
   return m0.apply(this, arguments);
  };
 }

 // ======================= Page « Plus de jeux » =======================
 function grid(p) {
  return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">${GAMES.map(g => `<button data-act="j820:go:${g.id}" style="${card(p, 'padding:16px;text-align:left;display:flex;flex-direction:column;gap:4px;min-height:118px;color:' + p.txt)}"><span style="font-size:36px">${g.ic}</span><b style="font-size:17px">${e(g.n)}</b>${!g.moveOk ? `<span style="font-size:12px;color:${p.mut}">⏸ à l’arrêt</span>` : ''}</button>`).join('')}</div>`;
 }
 function page(p) {
  const g = GAMES.find(x => x.id === J.g);
  let body;
  if (!g) body = grid(p);
  else if (!g.moveOk && rolling()) body = `<div style="text-align:center;padding:30px 20px"><div style="font-size:54px">⏸</div><div style="font-size:24px;font-weight:800;margin:8px 0">À l’arrêt seulement</div><div style="color:${p.mut}">Ce jeu se touche à l’écran : il reprend dès que la voiture s’arrête.</div></div>`;
  else body = safe(() => g.r(p), '<div style="padding:20px">Ce jeu n’a pas pu s’ouvrir.</div>');
  const subs = Games751.subs().map(([a, l, o]) => chipBtn(p, a, l, o)).join('');
  const head = g ? `<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">${btn(p, 'j820:go:', '‹ Tous les jeux')}<b style="font-size:22px">${g.ic} ${e(g.n)}</b></div>` : '';
  return pageFrame(p, `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px">${subs}</div><div class="scroll" style="overflow:auto;padding:4px 2px 20px;min-height:0">${head}${body}</div>`);
 }
 const subs0 = Games751.subs;
 Games751.subs = function () { const l = subs0.apply(this, arguments).map(x => J.sub === 'plus820' ? [x[0], x[1], false] : x); if (on('jeux820')) l.splice(1, 0, ['gsub:plus820', '🧩 Plus de jeux', J.sub === 'plus820']); return l; };
 const pg0 = window.pageGames;
 window.pageGames = function (p) {
  if (J.sub === 'plus820' && on('jeux820')) return page(p);
  let h = pg0.apply(this, arguments);
  if (on('jeux820') && typeof h === 'string') h = h.replace('<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px">', m => m + `<button data-act="gsub:plus820" style="background:${p.acc}22;border:2px solid ${p.acc};border-radius:16px;padding:20px;text-align:left;display:flex;flex-direction:column;gap:6px;min-height:150px;color:${p.txt}"><span style="font-size:44px">🧩</span><b style="font-size:20px">Plus de jeux</b><span style="font-size:14px;color:${p.mut}">${GAMES.length} jeux : échecs, belote, sudoku, quiz…</span></button>`);
  return h;
 };
 // Glisser sur 2048 et le serpent
 let tx = null, ty = 0, tk = '';
 document.addEventListener('touchstart', ev => { const el = ev.target.closest && ev.target.closest('[data-swipe820]'); if (!el) { tx = null; return; } const t = ev.touches[0]; tx = t.clientX; ty = t.clientY; tk = el.dataset.swipe820; }, { passive: true });
 document.addEventListener('touchend', ev => { if (tx == null) return; const t = ev.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; tx = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return; const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'); act(tk === '48' ? 'j820:48:' + d : 'j820:sn:' + d); }, { passive: true });

 // ======================= Actions =======================
 const DIRS = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a !== 'string') return act0.apply(this, arguments);
  if (a.startsWith('gsub:')) { J.sub = a.slice(5); if (a === 'gsub:plus820') { tab = 'games'; render(); return; } }
  if (!a.startsWith('j820:')) return act0.apply(this, arguments);
  const [, k, op, x, y] = a.split(':');
  if (k === 'go') { J.g = op || ''; J.sub = 'plus820'; tab = 'games'; render(); return; }
  const g = GAMES.find(z => z.id === J.g); if (g && !g.moveOk && rolling() && k !== 'go') { toast('À l’arrêt seulement.'); return; }
  switch (k) {
   case 'quiz': { const Q = S[x]; if (op === 'new') quizNew(x, Q && Q.lvl); else if (op === 'lvl') quizNew(x, +y); else if (op === 'pick' && Q && Q.pick == null) { Q.pick = +y; if (Q.opts[Q.pick] === Q.L[Q.i][1]) Q.score++; } else if (op === 'next' && Q) { Q.i++; Q.pick = null; Q.opts = null; } break; }
   case 'tab': { const T = S.tab; if (op === 't') tabNew(+x); else if (op === 'k' && T) { if (T.res != null) { T.i++; if (T.i < 10) tabQ(); break; } if (x === '⌫') T.in = T.in.slice(0, -1); else if (x === 'OK') { if (!T.in) break; T.res = +T.in === T.q[0] * T.q[1]; if (T.res) T.ok++; } else if (T.in.length < 3) T.in += x; } break; }
   case '48': if (op === 'new') g2048New(); else if (S.g48) slide(op); break;
   case 'sn': { if (!S.snake) snakeNew(); const G = S.snake; if (op === 'go') { if (G.over) snakeNew(); S.snake.run = !S.snake.run; clearInterval(snT); if (S.snake.run) snT = setInterval(snakeStep, 160); } else if (DIRS[op]) { const d = DIRS[op]; if (d[0] !== -G.d[0] || d[1] !== -G.d[1]) G.nd = d; if (!G.run && !G.over) { G.run = true; clearInterval(snT); snT = setInterval(snakeStep, 160); } return; } break; }
   case 'su': { const G = S.sudo; if (op === 'new') sudokuNew(+x); else if (op === 'sel') G.sel = +x; else if (op === 'n' && G && G.sel >= 0 && !G.fix[G.sel]) { G.g[G.sel] = +x; G.won = G.g.every((v, i) => v && !sudoBad(G, i)); } break; }
   case 'mm': { const G = S.mm; if (op === 'th') searchNew(x); else if (op === 'c' && G) { const i = +x; if (G.a < 0) G.a = i; else { const w = G.placed.find(q => !G.found.includes(q.w) && ((q.cells[0] === G.a && q.cells[q.cells.length - 1] === i) || (q.cells[0] === i && q.cells[q.cells.length - 1] === G.a))); if (w) G.found.push(w.w); else toast('Pas un mot de la liste.'); G.a = -1; } } break; }
   case 'cw': { const G = S.cw; if (op === 'new') crossNew(+x); else if (op === 'sel') { if (G.sel === +x) G.dir = G.dir[1] ? [1, 0] : [0, 1]; G.sel = +x; } else if (op === 'dir') G.dir = G.dir[1] ? [1, 0] : [0, 1]; else if (op === 'check') G.check = !G.check; else if (op === 'k' && G.sel >= 0) { if (x) { G.in[G.sel] = x; const n = G.sel + G.dir[0] * G.N + G.dir[1]; if (n < G.N * G.N && G.g[n]) G.sel = n; } else { G.in[G.sel] = ''; const pv = G.sel - G.dir[0] * G.N - G.dir[1]; if (pv >= 0 && G.g[pv]) G.sel = pv; } } break; }
   case 'ar': if (op === 'c') AR.col = '#' + x; else if (op === 'w') AR.w = +x; else if (op === 'clear') AR.img = ''; break;
   case 'df': diffNew(); break;
   case 'ch': { const st = S.ch; if (!st || st.over || (st.ai && !st.w)) return; const i = +op; if (st.sel >= 0) { const m = legal(st, st.w).find(q => q[0] === st.sel && q[1] === i); if (m) { chessPlay(m); return; } } const c = st.b[i]; st.sel = c !== '.' && isW(c) === st.w ? i : -1; break; }
   case 'chn': if (op === 'ai') chessNew(true); else if (op === 'two') chessNew(false); else if (op === 'undo' && S.ch && S.ch.hist && S.ch.hist.length) { let st = S.ch.hist[S.ch.hist.length - 1]; if (S.ch.ai && !st.w && st.hist && st.hist.length) st = st.hist[st.hist.length - 1]; S.ch = Object.assign({}, st, { sel: -1, msg: '' }); } break;
   case 'cd': {
    if (op === 'm') J.cm = x;
    if (op === 'war' && S.war) warTurn(); else if (op === 'war10' && S.war) for (let n = 0; n < 10; n++) warTurn(); else if (op === 'warnew') warNew();
    else if (op === 'draw' && S.sol) { const G = S.sol; if (G.stock.length) G.waste.push(Object.assign(G.stock.shift(), { up: true })); else { G.stock = G.waste.reverse(); G.waste = []; } }
    else if (op === 'sw') solTap('w'); else if (op === 'st') solTap('t', +x, +y); else if (op === 'sf') solTap('f', +x); else if (op === 'solnew') solNew();
    break;
   }
   case 'bl': { const B = S.bel; if (op === 'new') { S.bel = null; belNew(false); } else if (op === 'next') belNew(true); else if (op === 'pass' && B.phase === 'bid' && B.who === 0) { belPass(); if (S.bel === B) belAI(); } else if (op === 'take' && B.phase === 'bid' && B.who === 0) { belTake(0, x); belAI(); } else if (op === 'play' && B.phase === 'play' && B.who === 0) { const c = B.h[0][+x]; if (c && belLegal(0).includes(c)) { belPlay(0, c); if (B.phase === 'play') setTimeout(() => { belAI(); safe(() => render()); }, 600); } } break; }
   case 'qs': if (op === 'clue') S.who.clue = Math.min(3, S.who.clue + 1); else if (op === 'show') S.who.show = !S.who.show; else S.who = { i: (S.who.i + 1 + rnd(D.WHO.length - 1)) % D.WHO.length, show: false, clue: 0 }; break;
   case 'cr': { const C = S[x] || (S[x] = {}); if (op === 'go') { C.t0 = Date.now(); C.end = 0; } else { C.end = Date.now(); const s = (C.end - C.t0) / 1000; if (s > store.get('best820' + x, 0)) { store.set('best820' + x, s); toast('🏆 Nouveau record : ' + Math.round(s) + ' s'); } } break; }
   case 'bj': { const B = S.bl; if (op === 'm') { B.m = x; B.show = false; } else if (op === 'show') B.show = true; else { if (B.m === 'dev') { B.i = (B.i + 1) % D.RIDDLES.length; B.show = false; } else B.j = (B.j + 1 + rnd(D.JOKES.length - 1)) % D.JOKES.length; } break; }
   case 'hs': { tab = 'outils'; if (window.Applis818) Applis818.S.sub = 'livres'; render(); setTimeout(() => { const el = document.getElementById('bq818'); if (el) { el.value = { contes: 'contes', fables: 'fables La Fontaine', perrault: 'Perrault', andersen: 'Andersen', grimm: 'Grimm' }[op] || 'contes'; act('bk818:search'); } }, 50); return; }
   case 'tk': S.talk.i++; break;
   case 'dr': { const T = S.draw; if (op === 'why') T.why = decodeURIComponent(x); else if (op === 'del') T.names.splice(+x, 1); else if (op === 'add') { const el = document.getElementById('drn820'), v = el ? String(el.value || '').trim().slice(0, 20) : ''; if (v) T.names.push(v); } else if (op === 'go' && T.names.length) { let n = 0; const iv = setInterval(() => { const el = document.getElementById('dres820'); T.res = T.names[rnd(T.names.length)]; if (el) el.textContent = '👉 ' + T.res; if (++n > 14) { clearInterval(iv); safe(() => render()); } }, 90); return; } break; }
   case 'hu': if (op === 'new') S.hunt = null; else { const H = S.hunt, i = +op; H.got = H.got.includes(i) ? H.got.filter(z => z !== i) : H.got.concat([i]); } break;
   case 'pj': { const P = S.price; if (op === 'new') priceNew(); else if (op === 'k' && !P.done) { if (x === '⌫') P.in = P.in.slice(0, -1); else if (P.in.length < 7 && !(x === ',' && P.in.includes(','))) P.in += x; } else if (op === 'ok' && P.in) { const v = parseFloat(P.in.replace(',', '.')), tgt = P.q[1]; P.tries++; if (Math.abs(v - tgt) <= Math.max(0.05, tgt * 0.05)) { P.done = true; P.msg = `🎉 Juste prix en ${P.tries} essai${P.tries > 1 ? 's' : ''} ! (${String(tgt).replace('.', ',')} €)`; } else { P.msg = v < tgt ? '⬆ C’est plus !' : '⬇ C’est moins !'; P.in = ''; if (P.tries >= 8) { P.done = true; P.msg = `C’était ${String(tgt).replace('.', ',')} €`; } } } break; }
   case 'mi': { const M = S.mime; if (op === 'go') { M.t0 = Date.now(); M.i++; } else if (op === 'ok') { M.sc[M.team]++; M.i++; } else if (op === 'skip') M.i++; if (M.t0 && Date.now() - M.t0 > 60000) { M.t0 = 0; M.team = 1 - M.team; } break; }
   case 'bc': if (op === 'new') bacNew(); else if (op === 'end' && S.bac) { S.bac.until = Date.now(); bacScore(); } break;
   case 'du': store.set('duel820', {}); break;
  }
  render();
 };
 // Le chrono des mimes passe la main à l'autre équipe à la fin des 60 s.
 setInterval(() => { const M = S.mime; if (M && M.t0 && Date.now() - M.t0 > 60000) { M.t0 = 0; M.team = 1 - M.team; if (tab === 'games' && J.g === 'mimes') safe(() => render()); } }, 1000);
 window.Jeux820 = { J, S, GAMES, legal, doMove, chessNew, attacked, pseudo, sudokuNew, sudoBad, searchNew, crossNew, g2048New, slide, belNew, belLegal, belTake, belPlay, belAI, belWinner, PTS, ORD, solNew, solTap, warNew, warTurn, quizNew, bacNew, bacScore, priceNew, diffNew };
})();
