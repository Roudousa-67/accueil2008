'use strict';
// 8.27 : filtres des restos (type, halal, budget) dans Activités sur la carte.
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
 assert.equal(run("JSON.stringify(Activites826.wordsFilters('kebab halal pas cher'))"),JSON.stringify({type:'kebab',halal:true,budget:1}),'mots → filtres');
 assert.equal(run("Activites826.guess('pizzeria').includes('eat')"),true);
 run(`loc={lat:48.58,lon:7.75,spd:0,acc:5,ts:Date.now()};window.__q=[];window.getJSON=async u=>{u=decodeURIComponent(u);if(!u.includes('out center tags'))return {elements:[]};__q.push(u);return {elements:[
  {type:'node',lat:48.581,lon:7.751,tags:{amenity:'fast_food',name:'Istanbul Kebab',cuisine:'kebab','diet:halal':'yes'}},
  {type:'node',lat:48.582,lon:7.752,tags:{amenity:'restaurant',name:'Pizzeria Roma',cuisine:'pizza;italian'}},
  {type:'node',lat:48.583,lon:7.753,tags:{amenity:'restaurant',name:'Le Gourmet',cuisine:'french',price_range:'€€€'}},
  {type:'node',lat:48.584,lon:7.754,tags:{amenity:'fast_food',name:'Tacos Halal 67',cuisine:'tacos'}},
  {type:'node',lat:48.585,lon:7.755,tags:{amenity:'restaurant',name:'Sushi Bar',cuisine:'sushi;japanese'}}]};};
  store.set('restoF827',{});act('tab:outils');act('asub818:activites');`);
 run("document.getElementById('act826q').value='manger';act('ac826:find')"); await new Promise(r=>setTimeout(r,30));
 assert.equal(run("Activites826.view().length"),5);
 assert.ok(run("!!document.getElementById('rf827')"),'barre des filtres');
 const h=run("document.getElementById('screen').innerHTML");
 assert.ok(h.includes('🍕 Pizzeria 1')&&h.includes('🥙 Kebab 1')&&h.includes('☪️ Halal 2'),'types présents avec leur nombre');
 assert.equal(run("Activites826.budgetOf(Activites826.S.res.find(x=>x.name==='Le Gourmet')).b"),3,'prix renseigné');
 assert.equal(run("Activites826.budgetOf(Activites826.S.res.find(x=>x.name==='Le Gourmet')).est"),false);
 run("act('rf827:halal')"); assert.equal(run("Activites826.view().map(x=>x.name).sort().join()"),'Istanbul Kebab,Tacos Halal 67','halal (tag ou nom)');
 run("act('rf827:halal');act('rf827:type:pizza')"); assert.equal(run("Activites826.view().map(x=>x.name).join()"),'Pizzeria Roma','pizzeria');
 run("act('rf827:type:fast')"); assert.equal(run("Activites826.view().length"),2,'fast-food');
 run("act('rf827:type:');act('rf827:bud:1')"); assert.ok(run("Activites826.view().every(x=>Activites826.budgetOf(x).b===1)"),'petit budget');
 run("act('rf827:bud:2')"); assert.equal(run("Activites826.view().some(x=>x.name==='Le Gourmet')"),false,'€€€ exclu');
 run("act('rf827:reset');act('rf827:type:asian')"); assert.ok(run("document.getElementById('screen').innerHTML.includes('Sushi Bar') && !document.getElementById('screen').innerHTML.includes('Pizzeria Roma')"),'liste filtrée');
 run("act('ac826:go:0')"); ok('waze sur la liste filtrée');
 run("document.getElementById('act826q').value='kebab halal';act('ac826:find')"); await new Promise(r=>setTimeout(r,30));
 assert.equal(run("Activites826.F.type+'/'+Activites826.F.halal"),'kebab/true','taper « kebab halal » règle les filtres');
 assert.equal(run("Activites826.view().map(x=>x.name).join()"),'Istanbul Kebab');
 run("act('rf827:type:burger')"); assert.ok(run("document.getElementById('screen').innerHTML.includes('Enlever les filtres')"),'aucun résultat → enlever les filtres');
 ok('v827');console.log('v827 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
