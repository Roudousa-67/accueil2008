'use strict';
// 8.35 : carte Musique sans clignotement, titre en cours pour toutes les radios.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js',
 'outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js','cts829.js','tram829.js','lignes821.js','tv822.js','radio825.js','tvclavier825.js','activites826.js','jeux826.js','nav830.js','tvvolant830.js','dashcam833.js','barre834.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 const ok=m=>assert.equal(t.errors.length,0,(m||'')+'\n'+t.errors.join('\n'));
 ok('chargement');
 assert.equal(run('APP_VERSION'),'8.35','version');
 // lecture du titre ICY
 assert.equal(run(`Radio820.icyParse("StreamTitle='Booba - Pitbull';StreamUrl='';")`),'Booba - Pitbull');
 assert.equal(run(`Radio820.icyParse("StreamTitle='L\\'Algérino - Les Menottes';StreamUrl='';")`),"L'Algérino - Les Menottes");
 assert.equal(run(`Radio820.icyParse("rien")`),'');
 // une radio sans titre : le genre, pas « Radio de l'appli »
 run(`Applis818.AU.kind='radio';Applis818.AU.item={name:'Skyrock Klassics',url:'https://x.test/klassics',tags:'🇫🇷 hip-hop and rap oldies'};Applis818.AU.el={paused:false,src:'x',pause(){},play(){return Promise.resolve()}};act('tab:home')`);
 const it="Applis818.AU.item";
 assert.equal(run(`Radio820.radioSub(${it})`),'🇫🇷 hip-hop and rap oldies');
 // titre connu : les deux codes (carte et barre) écrivent exactement le même texte -> plus de clignotement
 run(`Radio820.NOW.t='Booba - Pitbull';Radio820.NOW.url='https://x.test/klassics'`);
 assert.equal(run(`Radio820.radioSub(${it})`),'🎵 Booba - Pitbull');
 run(`Radio825.show();Radio820.paintBar()`); ok('peinture');
 const a1=run(`[...document.querySelectorAll('#screen [data-k="mArtist"]')].map(e=>e.textContent).join('|')`);
 run(`render();Radio825.show();Radio820.paintBar()`);
 const a2=run(`[...document.querySelectorAll('#screen [data-k="mArtist"]')].map(e=>e.textContent).join('|')`);
 assert.equal(a1,a2,'même texte après redessin'); assert.ok(!/Radio de l/.test(a1+a2),'plus de « Radio de l’appli »');
 assert.ok(!/Radio de l’appli'/.test(fs.readFileSync(__dirname+'/../sources_assets/radio820.js','utf8')),'texte concurrent retiré');
 ok('fin');
 console.log("v835 ok"); process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
