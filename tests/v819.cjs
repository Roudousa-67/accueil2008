'use strict';
// 8.19 : annuaire des radios (pays, genres, logos), ajout d'une radio à la main, favoris à ranger.
// 8.33 : radios France et Turquie seulement, le pays testé est la Turquie (TR).
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 // annuaire simulé : le 1er serveur ne répond pas, le 2e oui
 run(`window.__q=[];window.getJSON=async function(u){__q.push(u);if(/^https:\\/\\/de1\\./.test(u))throw new Error('down');
  const mk=(n,c,cc,t,f)=>({name:n,url_resolved:'https://flux.test/'+n.replace(/\\W/g,'')+'.mp3',codec:c,countrycode:cc,tags:t,bitrate:128,favicon:f||'',hls:0});
  return [mk('Radyo Bir','MP3','TR','news','https://logo.test/m.png'),mk('Hit Radyo','AAC','TR','pop'),mk('Radyo Üç','OGG','TR','rai'),{name:'HTTP',url_resolved:'http://x/y',codec:'MP3'},{name:'HLS',url_resolved:'https://x/y',codec:'AAC',hls:1},{name:'WMA',url_resolved:'https://x/z',codec:'WMA'}];};`);
 run("act('tab:outils');act('asub818:radio');");
 await wait(30);
 assert.ok(run("Applis818.R.view==='annu'"),'annuaire ouvert sans favoris');
 run("act('rd818:cc:'+Applis818.COUNTRIES.findIndex(c=>c[0]==='TR'));");
 await wait(30);
 const last=run("__q[__q.length-1]");
 assert.ok(/^https:\/\/nl1\./.test(last)&&/countrycode=TR/.test(last),'serveur de secours + pays : '+last);
 assert.equal(run("Applis818.R.res.length"),3,'MP3, AAC et OGG gardés');
 assert.equal(run("Applis818.R.hidden"),3,'http, HLS et WMA écartés');
 assert.ok(run("document.body.innerHTML.includes('https://logo.test/m.png')"),'logo affiché');
 run("act('rd818:g:'+Applis818.GENRES.findIndex(g=>g[0]==='rai'));");await wait(30);
 assert.ok(/tag=rai&tagExact=true/.test(run("__q[__q.length-1]")),'genre exact');
 // favoris
 run("act('rd818:fav:res:0');act('rd818:fav:res:2');");
 assert.equal(run("store.get('radioFav818',[]).length"),2);
 // ajout à la main
 run("act('rd818:view:add');document.getElementById('ra818n').value='Skyrock Klassiks';document.getElementById('ra818u').value='ftp://mauvais';act('rd818:add');");await wait(30);
 assert.ok(/https/.test(run("Applis818.R.msg")),'lien refusé');
 run("document.getElementById('ra818u').value='https://flux.test/klassiks.aac';act('rd818:add');");await wait(30);
 assert.equal(run("store.get('radioFav818',[])[0].name"),'Skyrock Klassiks','ajoutée en tête');
 run("act('rd818:view:mine');");
 assert.ok(run("document.body.innerHTML.includes('Skyrock Klassiks')&&document.body.innerHTML.includes('Mes favoris (3)')"),'mes radios');
 run("act('rd818:top:fav:2');");assert.equal(run("store.get('radioFav818',[])[0].name"),'Radyo Üç','monter');
 run("act('rd818:del:fav:0');");assert.equal(run("store.get('radioFav818',[]).length"),2,'retirer');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v819 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
