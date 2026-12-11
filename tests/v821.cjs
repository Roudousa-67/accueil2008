'use strict';
// 8.21 : petite fenêtre de la télé (son seul en roulant) et carte Tram et bus.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js',
 'outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js','lignes821.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 const ok=m=>assert.equal(t.errors.length,0,(m||'')+'\n'+t.errors.join('\n'));
 ok('chargement');
 // ---- petite fenêtre
 run("Iptv820.T.cur={name:'Chaîne 1',url:'https://s/1.m3u8',logo:''};Iptv820.T.pip=true;tab='home';render();");
 assert.equal(run("document.getElementById('pip821').style.display"),'block','fenêtre visible');
 run("window.__mv=false;window.curSpeed=()=>({v:window.__mv?50:0});Iptv820.pipPaint(false)");
 assert.equal(run("document.getElementById('pipveil821').style.display"),'none','image à l’arrêt');
 run("window.__mv=true;Iptv820.guard();");
 assert.equal(run("document.getElementById('pipveil821').style.display"),'flex','son seul en roulant');
 assert.equal(run("document.getElementById('pipbox821').style.height"),'64px','barre audio');
 run("act('tv820:corner');"); assert.equal(run("store.get('tvPip821').corner"),'bl');
 run("act('tv820:size');"); assert.equal(run("store.get('tvPip821').size"),'l');
 run("window.__mv=false;act('tv820:pipx');"); assert.equal(run("document.getElementById('pip821').style.display"),'none','fermée');
 ok('pip');
 // ---- Tram et bus
 const j={elements:[{type:'relation',tags:{type:'route',route:'tram',ref:'A',name:'Tram A',colour:'#E2001A',network:'CTS',from:'Parc des Sports',to:'Illkirch'},members:[{type:'way',role:'',geometry:[{lat:48.58,lon:7.73},{lat:48.57,lon:7.75}]},{type:'node',role:'stop',lat:48.58,lon:7.73,tags:{name:'Homme de Fer'}},{type:'node',role:'platform',lat:48.57,lon:7.75,tags:{name:'Étoile Bourse'}}]},
  {type:'relation',tags:{type:'route',route:'tram',ref:'A',name:'Tram A',colour:'#E2001A',network:'CTS',from:'Illkirch',to:'Parc des Sports'},members:[{type:'way',role:'',geometry:[{lat:48.57,lon:7.75},{lat:48.58,lon:7.73}]}]},
  {type:'relation',tags:{type:'route',route:'bus',ref:'10',name:'Bus 10'},members:[{type:'way',role:'',geometry:[{lat:48.6,lon:7.7},{lat:48.61,lon:7.71}]}]}]};
 assert.equal(run(`Lignes821.parse(${JSON.stringify(j)}).length`),2,'A regroupée, bus 10');
 assert.equal(run(`Lignes821.parse(${JSON.stringify(j)})[0].stops.length`),2,'arrêts');
 run(`loc={lat:45.76,lon:4.84,spd:0,ts:Date.now()};window.getJSON=async()=>(${JSON.stringify(j)});Lignes821.S.modes={tram:true,bus:true};act('tab:outils');act('asub818:lignes');`);
 await run('Lignes821.load(true)'); await wait(10); ok('page lignes');
 assert.ok(run("document.getElementById('screen').innerHTML.includes('Homme de Fer')===false&&Lignes821.S.lines.length===2"),'lignes chargées');
 run("act('lg821:sel:'+encodeURIComponent(Lignes821.S.lines[0].k));"); assert.ok(run("document.getElementById('screen').innerHTML.includes('Homme de Fer')"),'arrêts de la ligne');
 ok('lignes');
 console.log('v821 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
