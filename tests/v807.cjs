'use strict';
// 8.07 : barre de raccourcis de gauche repliable (languette avec flèche), formes régulières en style Pro.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('onboard760',1);store.set('dockPos_'+profIdx(),'gauche');tab='home';render();");
 const cols=()=>run("(document.querySelector('#screen [style*=\"grid-template-columns\"] > .dockSlot732')||{parentElement:{getAttribute:()=>''}}).parentElement.getAttribute('style')");
 assert(cols().includes('grid-template-columns:0px'),'repliée par défaut : '+cols());
 assert(run("!!document.querySelector('#screen [data-fold807]')"),'languette présente');
 assert(run("document.querySelector('#screen .dockSlot732').style.visibility")==='hidden','barre cachée');
 run("act('fold807')");
 assert(!cols().includes('grid-template-columns:0px'),'ouverte : la barre reprend sa place');
 assert.equal(run("document.querySelector('#screen [data-fold807]').getAttribute('aria-label')"),'Fermer la barre de raccourcis');
 run("act('fold807')");assert(cols().includes('grid-template-columns:0px'),'refermée');
 run("tab='trips';render();");assert(run("!!document.querySelector('#screen [data-fold807]')"),'languette aussi dans Trajets');
 const p=JSON.parse(run("JSON.stringify(palette())"));assert.equal(p.r,16);assert.equal(p.rb,10);
 assert(run("document.body.classList.contains('shape807')"),'formes Pro actives');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v807 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
