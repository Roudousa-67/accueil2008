'use strict';
// 7.96 : widget route en Mapbox/3D qui clignotait (bleu → blanc → carte) ; réglages rangés comme sur l'iPad.
const assert=require('node:assert/strict');
const {make}=require('./regression.cjs');
const extra=eval(require('fs').readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('onboard760',1);curSpeed=()=>({v:30,src:'test'});loc={lat:48.58,lon:7.75,spd:8,acc:5,brg:40,alt:0,ts:Date.now()};");
 // Faux moteur de carte ; on compte les contextes WebGL demandés.
 run(`window.__ev={};window.__gl=0;window.maplibregl={Map:function(o){this.o=o;this.on=(k,f)=>{__ev[k]=f};this.easeTo=()=>{};this.resize=()=>{};this.remove=()=>{window.__removed=(window.__removed||0)+1};}};
  HTMLCanvasElement.prototype.getContext=(o=>function(k){if(/webgl/.test(k)){__gl++;return {};}return o.call(this,k)})(HTMLCanvasElement.prototype.getContext);`);
 run("act('v3d793:3d');tab='home';render();__ev.load();");
 const before=run('__gl');
 run("for(let i=0;i<40;i++){View3D793.attach();render();}");
 assert.equal(run('__gl'),before,'plus aucun contexte WebGL créé à chaque rendu (Android tuait celui de la carte)');
 assert(run("!!document.querySelector('#screen [data-roadbox] .v3d793')"),'la carte reste en place');
 assert.equal(run("document.querySelector('#screen canvas[data-road]').style.visibility"),'hidden','décor caché tant que la carte vit');
 run("__ev.webglcontextlost()");
 assert.equal(run("document.querySelector('#screen canvas[data-road]').style.visibility"),'','contexte perdu : le décor revient au lieu d’un cadre vide');
 assert(!run("!!document.querySelector('#screen .v3d793')"),'carte retirée, recréée au prochain passage');
 run("View3D793.attach()");
 assert(run("!!document.querySelector('#screen [data-roadbox] .v3d793')"),'carte recréée');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('Tests 7.96 réussis.');
})().catch(e=>{console.error(e);process.exit(1);});
