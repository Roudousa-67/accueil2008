'use strict';
// 8.08 : la flèche de la barre de raccourcis disparaît après 10 s ; toucher le bord la fait revenir.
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
 const h=()=>run("document.querySelector('#screen [data-fold807]').dataset.hidden808");
 const cols=()=>run("document.querySelector('#screen .dockSlot732').parentElement.getAttribute('style')");
 assert.equal(h(),'0','visible au départ');
 run("Forme807.hideNow()");
 assert.equal(h(),'1','cachée après le délai');
 assert.equal(run("document.querySelector('#screen [data-fold807]').style.opacity"),'0');
 run("act('fold807')");
 assert.equal(h(),'0','un appui sur le bord la fait revenir');
 assert(cols().includes('grid-template-columns:0px'),'le premier appui ne fait que la montrer');
 run("act('fold807')");
 assert(!cols().includes('grid-template-columns:0px'),'le deuxième appui ouvre la barre');
 run("Forme807.hideNow();act('fold807')");
 assert(!cols().includes('grid-template-columns:0px'),'barre ouverte : le bord caché la remontre sans fermer');
 run("act('fold807')");assert(cols().includes('grid-template-columns:0px'),'refermée');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v808 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
