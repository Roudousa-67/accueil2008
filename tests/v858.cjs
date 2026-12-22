/* 8.58 : démarrage rapide (perf837) — une fois les modules différés chargés,
   toucher Stations, Autour de moi, Tram, Voyages, Télé, Jeux, Dashcam…
   doit ouvrir la page, et non afficher « Chargement de la page… » puis
   perdre le toucher (la promesse « loading » restait vraie pour toujours). */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const v4 = read('sources_assets/v4.js');
const src = read('sources_assets/perf837.js');

assert(v4.includes("APP_VERSION = '8.58'"), 'APP_VERSION 8.58');
assert(v4.indexOf("['8.58'") >= 0 && v4.indexOf("['8.58'") < v4.indexOf("['8.57'"), 'journal 8.58 en premier');
assert(/Chargement de la page/.test(v4.slice(v4.indexOf("['8.58'"), v4.indexOf("['8.57'"))), 'journal 8.58 : correction écrite');
assert(src.includes('busy = false;') && src.includes('(queue.length || busy) && concerne(a)'), 'drapeau busy');

/* Simulation : 2 modules différés, chargement réel, puis touchers. */
function monte() {
  const calls = [], toasts = [], scripts = [];
  const timers = [];
  const doc = {
    readyState: 'complete',
    querySelectorAll: () => [{ getAttribute: () => 'a.js' }, { getAttribute: () => 'b.js' }],
    createElement: () => ({}),
    body: { appendChild: s => { scripts.push(s.src); setImmediate(() => s.onload()); } },
  };
  const win = {};
  const ctx = {
    window: win, document: doc, performance: { now: () => 1 },
    requestAnimationFrame: fn => fn(), setTimeout: (fn, ms) => { timers.push([fn, ms]); return 0; },
    toast: t => toasts.push(t), render: () => {}, tab: 'route',
  };
  win.act = function (a) { calls.push(a); };
  win.requestIdleCallback = fn => setImmediate(fn);
  ctx.requestIdleCallback = win.requestIdleCallback;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { ctx, win, calls, toasts, scripts, timers };
}
const attendre = () => new Promise(r => setTimeout(r, 20));

(async () => {
  /* 1. Toucher AVANT la fin : prioritaire puis rejoué une seule fois. */
  const A = monte();
  A.win.act('nav830:open:autour'); // pas concerné : direct
  A.win.act('asub818:autour');     // concerné : attend le module
  assert.deepStrictEqual(A.calls, ['nav830:open:autour'], 'toucher mis en attente');
  assert.strictEqual(A.toasts.length, 1, 'toast affiché pendant le chargement');
  await attendre();
  assert.deepStrictEqual(A.calls, ['nav830:open:autour', 'asub818:autour'], 'toucher rejoué une fois');
  assert.strictEqual(A.win.Perf837.pending().length, 0, 'modules chargés');

  /* 2. Toucher APRÈS la fin : ouvert tout de suite, pas de toast. */
  for (const a of ['tsub:stations', 'asub818:autour', 'asub818:lignes', 'asub818:depart', 'tab:tv', 'tab:games', 'asub818:dashcam', 'ssub:plan']) {
    const n = A.calls.length, t = A.toasts.length;
    A.win.act(a);
    assert.strictEqual(A.calls[n], a, 'après chargement, ' + a + ' ouvre la page');
    assert.strictEqual(A.toasts.length, t, 'après chargement, pas de « Chargement de la page… » pour ' + a);
  }

  /* 3. Le filet des 6 s après la fin ne relance rien et ne rebloque rien. */
  const filet = A.timers.find(x => x[1] === 6000);
  assert(filet, 'filet 6 s présent');
  filet[0]();
  await attendre();
  assert.strictEqual(A.scripts.length, 2, 'aucun module rechargé');
  const n = A.calls.length; A.win.act('tab:tv');
  assert.strictEqual(A.calls[n], 'tab:tv', 'après le filet, la Télé s’ouvre encore');

  console.log('v858 OK');
})().catch(e => { console.error(e); process.exit(1); });
