'use strict';
// 7.93 : Vue 3D réelle du widget route (option), retour au décor dessiné si la carte ne charge pas.
const assert=require('node:assert/strict');
const {make}=require('./regression.cjs');
const extra=eval(require('fs').readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('onboard760',1);curSpeed=()=>({v:30,src:'test'});loc={lat:48.58,lon:7.75,spd:8,acc:5,brg:40,alt:0,ts:Date.now()};");
 assert.equal(run("store.get('view3d793','decor')"),'decor','décor dessiné par défaut');
 // Faux moteur de carte (WebGL indisponible dans les tests)
 run(`window.__ev={};window.__eases=[];window.maplibregl={Map:function(o){this.o=o;this.on=(k,f)=>{__ev[k]=f};this.easeTo=x=>__eases.push(x);this.resize=()=>{};this.remove=()=>{window.__removed=(window.__removed||0)+1};}};
  HTMLCanvasElement.prototype.getContext=(o=>function(k){return /webgl/.test(k)?{}:o.call(this,k)})(HTMLCanvasElement.prototype.getContext);`);
 run("openSet('Widgets','Vue voiture et route');tab='settings';render();");
 assert(run("document.getElementById('screen').textContent").includes('Mapbox 3D'),'réglage Vue du widget');
 run("act('v3d793:3d');tab='home';render();");
 assert(run("!!document.querySelector('#screen [data-roadbox] .v3d793')"),'carte posée dans le widget route');
 run("__ev.load()");run("View3D793.attach()");
 assert.equal(run("document.querySelector('#screen canvas[data-road]').style.visibility"),'hidden','décor dessiné caché une fois la carte chargée');
 run("View3D793.follow(false)");const e=JSON.parse(run("JSON.stringify(__eases[__eases.length-1])"));
 assert.equal(e.bearing,40,'caméra dans le sens de marche');assert(e.pitch>=55,'vue inclinée');assert.deepEqual(e.center,[7.75,48.58],'centrée sur la voiture');
 // Panne : retour au décor dessiné
 run("act('v3d793:decor');act('v3d793:3d');tab='home';render();__ev.error({error:{message:'Failed to fetch'}});");
 assert(!run("!!document.querySelector('#screen .v3d793')"),'carte retirée si elle ne charge pas');
 assert.equal(run("document.querySelector('#screen canvas[data-road]').style.visibility"),'','décor dessiné de retour');
 assert(run("View3D793.V.err").includes('Failed'),'raison gardée');
 // 7.94 : Mapbox 3D (clé intégrée, éclairage selon l'heure, bouchons en direct)
 run(`window.__mb={ev:{},opt:null,cfg:[],layers:[],sources:[]};window.mapboxgl={accessToken:'',Map:function(o){__mb.opt=o;this.on=(k,f)=>{__mb.ev[k]=f};this.easeTo=x=>__eases.push(x);this.resize=()=>{};this.remove=()=>{};this.addSource=(i,x)=>__mb.sources.push([i,x]);this.addLayer=x=>__mb.layers.push(x);this.setConfigProperty=(a,b,c)=>__mb.cfg.push([a,b,c]);}};`);
 run("window.MAPBOX_KEY794='pk.test-cle-de-build';act('v3d793:mapbox');tab='home';render();View3D793.attach();");
 assert(run("!!document.querySelector('#screen [data-roadbox] .v3d793')"),'carte Mapbox posée');
 assert.equal(run("__mb.opt.style"),'mapbox://styles/mapbox/standard','style Mapbox Standard');
 assert(run("mapboxgl.accessToken").startsWith('pk.'),'clé intégrée, rien à saisir');
 assert(run("__mb.opt.config.basemap.show3dObjects===true"),'objets 3D');
 assert(['day','dawn','dusk','night'].includes(run("__mb.opt.config.basemap.lightPreset")),'éclairage selon l’heure');
 run("__mb.ev['style.load']();__mb.ev.load();View3D793.attach();");
 assert(run("__mb.sources.some(s=>s[1].url==='mapbox://mapbox.mapbox-traffic-v1')")&&run("__mb.layers.some(l=>l.id==='trafic794')"),'bouchons en direct');
 assert.equal(run("View3D793.V.engine"),'mapbox','moteur Mapbox');
 // Clé refusée : 3D OpenStreetMap à la place
 run("__mb.ev.error({error:{status:401,message:'Unauthorized'}});View3D793.attach();");
 assert.equal(run("View3D793.V.engine"),'maplibre','Mapbox refusé : 3D OpenStreetMap');
 assert(run("View3D793.V.mbxErr").includes('clé'),'raison : clé refusée');
 // Migration : qui avait choisi la 3D passe en Mapbox
 assert.equal(run("View3D793.engineWanted()"),'maplibre','pendant 10 min après un refus : OpenStreetMap');
 run("act('v3d793:decor')");assert.equal(run("store.get('view3d793')"),'decor','retour au décor');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('OK vue 3D réelle : OpenStreetMap et Mapbox (clé intégrée, éclairage, bouchons), caméra, retours automatiques');
 console.log('Tests 7.93 réussis.');
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
