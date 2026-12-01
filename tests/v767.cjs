'use strict';
// 7.67 : Vue 3D réelle du widget route (option), retour au décor dessiné si la carte ne charge pas.
const assert=require('node:assert/strict');
const {make}=require('./regression.cjs');
const extra=eval(require('fs').readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d767.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('onboard760',1);curSpeed=()=>({v:30,src:'test'});loc={lat:48.58,lon:7.75,spd:8,acc:5,brg:40,alt:0,ts:Date.now()};");
 assert.equal(run("store.get('view3d767','decor')"),'decor','décor dessiné par défaut');
 // Faux moteur de carte (WebGL indisponible dans les tests)
 run(`window.__ev={};window.__eases=[];window.maplibregl={Map:function(o){this.o=o;this.on=(k,f)=>{__ev[k]=f};this.easeTo=x=>__eases.push(x);this.resize=()=>{};this.remove=()=>{window.__removed=(window.__removed||0)+1};}};
  HTMLCanvasElement.prototype.getContext=(o=>function(k){return /webgl/.test(k)?{}:o.call(this,k)})(HTMLCanvasElement.prototype.getContext);`);
 run("openSet('Widgets','Vue voiture et route');tab='settings';render();");
 assert(run("document.getElementById('screen').textContent").includes('Vue 3D réelle'),'réglage Vue du widget');
 run("act('v3d767:3d');tab='home';render();");
 assert(run("!!document.querySelector('#screen [data-roadbox] .v3d767')"),'carte posée dans le widget route');
 run("__ev.load()");run("View3D767.attach()");
 assert.equal(run("document.querySelector('#screen canvas[data-road]').style.visibility"),'hidden','décor dessiné caché une fois la carte chargée');
 run("View3D767.follow(false)");const e=JSON.parse(run("JSON.stringify(__eases[__eases.length-1])"));
 assert.equal(e.bearing,40,'caméra dans le sens de marche');assert(e.pitch>=55,'vue inclinée');assert.deepEqual(e.center,[7.75,48.58],'centrée sur la voiture');
 // Panne : retour au décor dessiné
 run("act('v3d767:decor');act('v3d767:3d');tab='home';render();__ev.error({error:{message:'Failed to fetch'}});");
 assert(!run("!!document.querySelector('#screen .v3d767')"),'carte retirée si elle ne charge pas');
 assert.equal(run("document.querySelector('#screen canvas[data-road]').style.visibility"),'','décor dessiné de retour');
 assert(run("View3D767.V.err").includes('Failed'),'raison gardée');
 run("act('v3d767:decor')");assert.equal(run("store.get('view3d767')"),'decor','retour au décor');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('OK vue 3D réelle : réglage, carte dans le widget, caméra, retour au décor si panne');
 console.log('Tests 7.67 réussis.');
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
