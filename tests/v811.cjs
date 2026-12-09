'use strict';
// 8.11 : raccourcis action (contact, page, mode nuit), 12 raccourcis sur 2 pages, menu d'appui long,
// recherche unique, Waze recalé quand la barre de gauche se plie ou s'ouvre.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('favContacts805',[{name:'Maman',tel:'0601020304'}]);");
 // Types de raccourcis
 assert.equal(run("Raccourcis811.info('c:0601020304').label"),'Maman');
 assert.equal(run("Raccourcis811.info('p:tsub:stations').label"),'Stations');
 assert.equal(run("Raccourcis811.info('x:nuit').label"),'Mode nuit');
 assert.equal(run("Raccourcis811.info('d:radio')"),null);
 // Mode nuit en un appui, puis retour au réglage d'avant
 run("store.set('nightMode','auto');Raccourcis811.runKey('x:nuit');");
 assert.equal(run("store.get('nightMode')"),'toujours');
 run("Raccourcis811.runKey('x:nuit');");
 assert.equal(run("store.get('nightMode')"),'auto');
 // Page de l'appli
 run("Raccourcis811.runKey('p:tsub:stations');");
 assert.equal(run("tab"),'trips');assert.equal(run("tripSub"),'stations');
 run("tab='home';render();");
 // 8.12 : 6 raccourcis ou moins → rendu d'avant, avec la barre compacte (icônes 42 px) si elle est choisie
 run("store.set('arApps_'+profIdx(),['d:radio','d:settings','d:music','d:carplay','d:car']);");
 assert.doesNotMatch(run("GBLOCKS.apps.r(palette(),6,1)"),/data-ar811/);
 run("Compact720.compact=()=>true;store.set('arApps_'+profIdx(),['d:radio','d:settings','d:music','d:carplay','d:car','d:phone','x:nuit']);");
 assert.match(run("GBLOCKS.apps.r(palette(),6,1)"),/padding:5px 12px/);
 // Jusqu'à 12 raccourcis (avant : 6)
 run("store.set('arApps_'+profIdx(),['d:radio','d:settings','d:music','d:carplay','d:car','d:phone']);arPick='new';act('arapp:set:x:nuit');");
 assert.equal(run("arApps().length"),7);
 run("for(let i=0;i<8;i++){arPick='new';act('arapp:set:p:tsub:stations');}");
 assert.equal(run("arApps().length"),12);
 // Rangée en 2 pages de 6
 const h=run("GBLOCKS.apps.r(palette(),6,1)");
 assert.equal((h.match(/data-act="arapp:open:/g)||[]).length,6);
 assert.match(h,/ar811:pg:1/);
 run("act('ar811:pg:1');");
 assert.match(run("GBLOCKS.apps.r(palette(),6,1)"),/arapp:open:11/);
 // Appui long : menu ; déplacer à droite échange 2 raccourcis
 run("act('arapp:open:0',true);");
 assert.ok(run("!!document.getElementById('ar811Menu')"));
 run("act('ar811:m:right');");
 assert.deepEqual(JSON.parse(run("JSON.stringify(arApps().slice(0,2))")),['d:settings','d:radio']);
 run("act('arapp:open:0',true);act('ar811:m:del');");
 assert.equal(run("arApps().length"),11);
 // Recherche unique
 const r=run("Raccourcis811.results('stations').join('\\n')");
 assert.match(r,/Pages de l’appli \| Stations/);assert.match(r,/Réglages \| Carburant et stations/);
 assert.match(run("Raccourcis811.results('maman').join('\\n')"),/Contacts \| Maman/);
 // Waze suit la barre : pli → nouveau cadre envoyé au GPS
 const calls=run(`(()=>{tab='home';editing=false;window.__c=[];window.GpsDock={gpsResize:(pk,...r)=>{__c.push(r.join(','));return true;}};gbLive=true;store.set('gbMode','cadre');
   Frame710.embedded=()=>false;let x=10;Frame710.rect=()=>[x,20,500,400];Raccourcis811.kick('test');Raccourcis811.kick('test');const a=__c.length;x=250;Raccourcis811.kick('pli');return a+','+__c.length;})()`);
 assert.equal(calls,'1,2');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v811 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
