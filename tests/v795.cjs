'use strict';
// 7.95 : panneau de limitation seulement au-dessus de la limite ; compteur rouge qui clignote.
const assert=require('node:assert/strict');
const {make}=require('./regression.cjs');
const extra=eval(require('fs').readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.push('lim795.js','speed795.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('onboard760',1);tab='home';render();");
 const st=v=>{run(`curSpeed=()=>({v:${v},src:'test'});limit=50;Speed795.check();`);return run("document.documentElement.dataset.spd795");};
 assert.equal(st(45),'ok','sous la limite : normal');
 assert.equal(st(53),'ok','dans la marge (3 km/h) : normal');
 assert.equal(st(60),'over','au-dessus : alerte');
 assert.equal(st(53),'over','hystérésis : reste en alerte jusqu’à 52');
 assert.equal(st(52),'ok','redescendu : normal');
 run("Lim795.forget();loc={lat:48.70,lon:7.60,spd:20,acc:5,brg:0,alt:0,ts:Date.now()};curSpeed=()=>({v:90,src:'test'});limit=null;Speed795.check();");assert.equal(run("document.documentElement.dataset.spd795"),'ok','limite inconnue : pas de panneau');
 const css=run("document.getElementById('css795').textContent");
 assert(/spd795="ok"\] #screen \[data-show="limit"\]\{display:none!important/.test(css),'panneau caché en temps normal');
 assert(/spd795="over"\] #screen \[data-k="speed"\]\{color:#ff3b30!important;animation:blink795/.test(css),'compteur rouge qui clignote');
 st(70);assert(run("[...document.querySelectorAll('#screen [data-show=\"limit\"] [data-k=\"limit\"]')].every(e=>e.textContent==='50')"),'le panneau montre la vitesse à reprendre');
 // Limites sans internet
 const pos=(lat,lon,brg=0,spd=15)=>run(`loc={lat:${lat},lon:${lon},spd:${spd},acc:5,brg:${brg},alt:0,ts:Date.now()};`);
 pos(48.58,7.75);run("limit=70;");assert.equal(run("Lim795.current().src"),'direct','limite en direct');
 run("limit=null;");const m=JSON.parse(run("JSON.stringify(Lim795.current())"));assert.deepEqual(m,{v:70,src:'mémoire'},'gardée en mémoire au même endroit');
 pos(48.60,7.80);assert.equal(run("Lim795.current().v"),null,'endroit inconnu : rien d’inventé');
 // Alsace préchargée : une route à 90 dans la zone
 const tile=run("Lim795.tileOf(48.61,7.81)");assert(tile>=0,'zone Alsace');
 run(`(()=>{const data=Lim795.pack([{tags:{maxspeed:'90',highway:'secondary'},geometry:[{lat:48.6090,lon:7.8000},{lat:48.6110,lon:7.8000}]},{tags:{'maxspeed:forward':'50','maxspeed:backward':'70'},geometry:[{lat:48.6200,lon:7.8100},{lat:48.6220,lon:7.8100}]}]);Lim795.P.done.add(${tile});Lim795.P.mem.set(${tile},data.map(Lim795.unpack));})()`);
 pos(48.6100,7.80003,0);assert.deepEqual(JSON.parse(run("JSON.stringify(Lim795.current())")),{v:90,src:'Alsace préchargée'},'limite lue dans l’Alsace préchargée');
 pos(48.6210,7.81002,0);assert.equal(run("Lim795.current().v"),50,'sens aller');
 pos(48.6210,7.81002,180);run("limit=null");assert.equal(run("Lim795.nearest(48.6210,7.81002,180)"),70,'sens retour');
 pos(48.6400,7.83,0);assert.equal(run("Lim795.nearest(48.6400,7.83,0)"),null,'loin de toute route connue : rien');
 // L'alerte utilise ces limites sans internet
 pos(48.6100,7.80003,0,30);run("limit=null;curSpeed=()=>({v:100,src:'test'});Speed795.check();");assert.equal(run("document.documentElement.dataset.spd795"),'over','alerte sans internet (90 préchargé)');
 assert(run("[...document.querySelectorAll('#screen [data-show=\"limit\"] [data-k=\"limit\"]')].every(e=>e.textContent==='90')"),'panneau 90');
 assert(!run("typeof Lim795.status().zones!=='number'"),'état du préchargement');
 run("openSet('GPS et navigation','Alerte de vitesse');tab='settings';render();");{const tx=run("document.getElementById('screen').textContent");assert(tx.includes('Seulement quand tu dépasses')&&tx.includes('Limitations sans internet'),'état dans Alerte de vitesse');assert(!tx.includes('Toujours'),'plus d’option inutile');}
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('OK panneau seulement au-dessus de la limite, compteur rouge clignotant ; limites sans internet (mémoire, Alsace préchargée, sens)');
 console.log('Tests 7.95 réussis.');
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
