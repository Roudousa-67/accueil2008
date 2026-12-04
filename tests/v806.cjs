'use strict';
// 8.06 : nouveau design « Pro Graphite » appliqué à tous les profils, ancien style récupérable.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 assert.equal(run("JSON.stringify(store.get('profileThemes',{}))"),JSON.stringify({0:'20',1:'20',2:'20'}),'tous les profils en Pro Graphite');
 assert(run("!!store.get('themeBefore806',null)"),'ancien style gardé');
 run("store.set('onboard760',1);tab='home';render();");
 const p=JSON.parse(run("JSON.stringify(palette())"));
 assert.equal(p.tid,'20');assert.equal(p.pro,true);assert.equal(p.tabOn,'#F4F4F6');assert(p.bgCss.includes('radial-gradient'));
 assert(run("document.body.classList.contains('pro806')"),'finitions actives');
 assert(run("[...document.querySelectorAll('#screen [data-act=\"tab:home\"]')].some(b=>/rgb\\(244, 244, 246\\)|#F4F4F6/i.test(b.getAttribute('style')))"),'onglet actif en pilule claire');
 // Retour à l'ancien style puis de nouveau Pro
 run("act('design806:back')");assert.notEqual(run("palette().tid"),'20','ancien style remis');
 assert(!run("document.body.classList.contains('pro806')"),'finitions retirées');
 run("openSet('Accueil et affichage','Apparence');");assert(run("document.getElementById('screen').textContent").includes('Passer en Pro Graphite'),'bouton pour revenir au nouveau style');
 run("act('design806:pro')");assert.equal(run("palette().tid"),'20');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v806 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
