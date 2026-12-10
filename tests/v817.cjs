'use strict';
// 8.17 : Trajets refait (chantier 4).
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 assert.ok(run("!!window.Am816"),'module chargé');
 // Trajets refait : page nouvelle, fiche en un appui, ancienne liste toujours là
 run("tab='trips';tripSub='hist';Journeys733.state.view='history';render();");
 assert.ok(run("!!document.querySelector('[data-tj817]')"),'nouvelle page Trajets');
 const first=run("(document.querySelector('[data-act^=\"tj817:pick:\"]')||{}).dataset?.act||''");
 if(first){run(`act('${first}');`);assert.ok(run("!!Trajets817.S.pick"),'fiche ouverte');run("act('tj817:close');");}
 run("act('tj817:per:year');");
 assert.equal(run("Journeys733.state.period"),'year');
 run("act('tj817:old');");
 assert.equal(run("!!document.querySelector('[data-tj817]')"),false,'recherche avancée : ancienne liste');
 run("act('tj817:new');");
 assert.ok(run("!!document.querySelector('[data-tj817]')"));
 assert.equal(run("Trajets817.when(Date.now()).startsWith('Aujourd')"),true);
 run("Try750.set('trajets817','off');render();");
 assert.equal(run("!!document.querySelector('[data-tj817]')"),false,'coupé : ancienne page');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v817 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
