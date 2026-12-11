'use strict';
// 8.28 : Tram et bus à Strasbourg : délai réseau gardé, requête allégée, 2e serveur.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js',
 'outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js','lignes821.js','tv822.js','radio825.js','tvclavier825.js','activites826.js','jeux826.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 const ok=m=>assert.equal(t.errors.length,0,(m||'')+'\n'+t.errors.join('\n'));
 ok('chargement');
 // le délai demandé arrive jusqu'au bout de la chaîne http (avant : perdu → 17 s pour tout)
 run("window.fetch=()=>new Promise(()=>{});");
 const seen=run("let got=null;const s=setTimeout;window.setTimeout=function(f,ms){if(ms>=59000&&ms<=62000)got=ms;return s.apply(this,arguments);};http('https://x.test/a',60000);window.setTimeout=s;got");
 assert.ok(seen>=59000,'délai de 60 s transmis ('+seen+')');
 // nouvelle réponse allégée : relations + voies + arrêts séparés
 const j={elements:[
  {type:'relation',id:1,tags:{type:'route',route:'tram',ref:'A',name:'Tram A',colour:'#E3001B',from:'Parc des Sports',to:'Illkirch'},members:[{type:'way',ref:10,role:''},{type:'way',ref:11,role:''},{type:'node',ref:100,role:'stop'},{type:'node',ref:101,role:'platform'}]},
  {type:'relation',id:2,tags:{type:'route',route:'tram',ref:'A',name:'Tram A retour',colour:'#E3001B'},members:[{type:'way',ref:11,role:''},{type:'way',ref:10,role:''},{type:'node',ref:100,role:'stop'}]},
  {type:'relation',id:3,tags:{type:'route',route:'tram',ref:'D',colour:'#007935'},members:[{type:'way',ref:12,role:''},{type:'node',ref:102,role:'stop'}]},
  {type:'way',id:10,geometry:[{lat:48.58,lon:7.74},{lat:48.585,lon:7.745}]},{type:'way',id:11,geometry:[{lat:48.585,lon:7.745},{lat:48.59,lon:7.75}]},{type:'way',id:12,geometry:[{lat:48.57,lon:7.76},{lat:48.575,lon:7.77}]},
  {type:'node',id:100,lat:48.583,lon:7.742,tags:{name:'Homme de Fer'}},{type:'node',id:101,lat:48.589,lon:7.749,tags:{name:'Langstross'}},{type:'node',id:102,lat:48.572,lon:7.765,tags:{name:'Etoile Bourse'}}]};
 const L=run(`JSON.stringify(Lignes821.parse(${JSON.stringify(j)}))`), P=JSON.parse(L);
 assert.equal(P.length,2,'A (aller+retour regroupés) et D'); assert.equal(P[0].ref,'A'); assert.equal(P[0].segs.length,2,'voies communes comptées une fois');
 assert.equal(P[0].stops.length,2,'arrêts avec leur nom'); assert.ok(P[0].stops.some(s=>s.n==='Homme de Fer'));
 // 1er serveur en panne → 2e serveur ; requête allégée
 run(`loc={lat:45.76,lon:4.84,spd:0,ts:Date.now()};Lignes821.S.retryMs=0;window.__u=[];window.getJSON=async(u,to)=>{__u.push([u,to]);if(__u.length===1)throw new Error('Délai réseau dépassé');return ${JSON.stringify(j)};};Lignes821.S.modes={tram:true,bus:false};act('tab:outils');act('asub818:lignes');`);
 await run('Lignes821.load(true)'); await new Promise(r=>setTimeout(r,20));
 assert.equal(run('Lignes821.S.lines.length'),2,'lignes chargées au 2e essai'); assert.equal(run('Lignes821.S.err'),'');
 const q=decodeURIComponent(run('__u[0][0]')); assert.ok(q.includes('out skel geom')&&q.includes('.r out body')&&!q.includes('out tags geom'),'requête allégée'); assert.equal(run('__u[0][1]'),60000);
 run("window.getJSON=async()=>{throw new Error('Délai réseau dépassé')};"); await run('Lignes821.load(true)'); await new Promise(r=>setTimeout(r,20));
 assert.ok(/serveur trop lent/.test(run('Lignes821.S.err')),'message clair'); assert.ok(run("document.getElementById('screen').innerHTML.includes('serveur trop lent')"));
 run("window.getJSON=async()=>{throw new Error(`Unexpected token '<', \"<?xml vers\"... is not valid JSON`)};"); await run('Lignes821.load(true)'); await new Promise(r=>setTimeout(r,20));
 assert.ok(/serveur de cartes a répondu une erreur/.test(run('Lignes821.S.err')),'page XML du serveur : message clair');
 ok('v828');console.log('v828 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
