'use strict';
// 8.10 : Radio, Réglages et Musique reviennent dans les raccourcis du bas (retirés par erreur en 8.09).
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js');
const src=fs.readFileSync(__dirname+'/../sources_assets/menage809.js','utf8');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 // État laissé par la 8.09 : les 3 raccourcis retirés.
 run("store.set('menage809',true);store.set('arApps_0',['d:carplay','d:car']);store.set('arApps_1',['d:radio','d:carplay']);");
 run(src);
 assert.deepEqual(JSON.parse(run("JSON.stringify(store.get('arApps_0'))")),['d:radio','d:settings','d:music','d:carplay','d:car']);
 assert.deepEqual(JSON.parse(run("JSON.stringify(store.get('arApps_1'))")),['d:settings','d:music','d:radio','d:carplay']);
 // Une seule fois : si tu en retires un ensuite, il ne revient pas.
 run("store.set('arApps_0',['d:carplay']);");run(src);
 assert.deepEqual(JSON.parse(run("JSON.stringify(store.get('arApps_0'))")),['d:carplay']);
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v810 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
