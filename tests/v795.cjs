'use strict';
// 7.95 : panneau de limitation seulement au-dessus de la limite ; compteur rouge qui clignote.
const assert=require('node:assert/strict');
const {make}=require('./regression.cjs');
const extra=eval(require('fs').readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.push('speed795.js');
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
 run("curSpeed=()=>({v:90,src:'test'});limit=null;Speed795.check();");assert.equal(run("document.documentElement.dataset.spd795"),'ok','limite inconnue : pas de panneau');
 const css=run("document.getElementById('css795').textContent");
 assert(/spd795="ok"\] #screen \[data-show="limit"\]\{display:none!important/.test(css),'panneau caché en temps normal');
 assert(/spd795="over"\] #screen \[data-k="speed"\]\{color:#ff3b30!important;animation:blink795/.test(css),'compteur rouge qui clignote');
 st(70);assert(run("[...document.querySelectorAll('#screen [data-show=\"limit\"] [data-k=\"limit\"]')].every(e=>e.textContent==='50')"),'le panneau montre la vitesse à reprendre');
 run("act('s795:always')");assert.equal(run("document.documentElement.dataset.spd795"),undefined,'« Toujours » : comportement d’avant');
 run("act('s795:over')");
 run("openSet('GPS et navigation','Alerte de vitesse');tab='settings';render();");assert(run("document.getElementById('screen').textContent").includes('Seulement si je dépasse'),'réglage');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('OK panneau seulement au-dessus de la limite, compteur rouge clignotant, réglage');
 console.log('Tests 7.95 réussis.');
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
