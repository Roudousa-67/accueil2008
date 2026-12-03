'use strict';
// 8.00 : quiz des panneaux, pendu du voyage, musique des passagers, phares et feux sur la carte 3D.
const assert=require('node:assert/strict'),fs=require('fs');
const {make}=require('./regression.cjs');
assert.equal(fs.readFileSync(__dirname+'/../docs/jeux800-data.js','utf8'),fs.readFileSync(__dirname+'/../sources_assets/jeux800-data.js','utf8'),'docs/jeux800-data.js = copie exacte');
assert(/jeux800-data\.js/.test(fs.readFileSync(__dirname+'/../docs/jeux.html','utf8')),'page des passagers : données partagées');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('onboard760',1);curSpeed=()=>({v:0,src:'t'});");
 assert.equal(run('Jeux800.SIGNS.length'),34,'34 panneaux');
 assert(run("Jeux800.SIGNS.every(s=>new Set([s[2],...s[3]]).size===4&&s[4].length>10&&/<svg/.test(Jeux800.sign(s[0])))"),'chaque panneau : dessin, 4 réponses différentes, explication');
 // Quiz
 run("act('gsub:quiz800');");
 assert(run("document.getElementById('screen').textContent").includes('Que signifie ce panneau'),'quiz affiché');
 run("(()=>{const q=Jeux800Game.S.quiz,s=Jeux800.SIGNS.find(x=>x[0]===q.ids[0]);act('q800:pick:'+q.opts.indexOf(s[2]));})()");
 assert.equal(run('Jeux800Game.S.quiz.score'),1,'bonne réponse comptée');
 run("act('q800:next');");assert.equal(run('Jeux800Game.S.quiz.i'),1,'question suivante');
 // Pendu
 run("(()=>{act('gsub:pendu800');act('p800:theme:La voiture');const P=Jeux800Game.S.pendu;P.word='VOLANT';P.tried=[];P.errors=0;['V','O','Z','L','A','N','T'].forEach(l=>act('p800:l:'+l));})()");
 assert.equal(run('Jeux800Game.S.pendu.errors'),1,'une erreur (Z)');
 assert(run("document.getElementById('screen').textContent").includes('Bravo'),'mot trouvé');
 assert.equal(run("store.get('pendu800wins',0)"),1,'victoire comptée');
 run("curSpeed=()=>({v:40,src:'t'});render();");
 assert(run("document.getElementById('screen').textContent").includes('À l’arrêt seulement'),'en pause en roulant');
 run("curSpeed=()=>({v:0,src:'t'});");
 // Musique des passagers
 run("Jeux800Phone.onMessage({name:'Sakina',song:'Bella - Gims'},'Sakina');act('gsub:phone');");
 assert(run("!!document.querySelector('[data-musq800]')")&&/Bella - Gims/.test(run("document.querySelector('[data-musq800]').textContent")),'titre proposé affiché');
 assert(/^spotify:search:|^https:\/\/music\.youtube\.com\/search\?q=/.test(run("Jeux800Game.playUrl('Bella - Gims')")),'lien de recherche');
 run("act('m800:del:0');");assert.equal(run("store.get('musq800',[]).length"),0,'retirée');
 // Phares : selon le boîtier CAN
 run("car={lo:1,hi:0,ts:Date.now()};");assert(run('Phares800.lights().on'),'feux allumés (CAN)');
 run("car={lo:0,hi:0,ts:Date.now()};");assert(!run('Phares800.lights().on'),'feux éteints (CAN)');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('Tests 8.00 réussis.');
})().catch(e=>{console.error(e);process.exit(1);});
