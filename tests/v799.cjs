'use strict';
// 7.99 : ciel et météo sur la carte 3D, résumé à l'arrêt, reprise de la musique, état des signaux, voiture centrée.
const assert=require('node:assert/strict');
const {make}=require('./regression.cjs');
const extra=eval(require('fs').readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('onboard760',1);");
 // Météo → genre
 const k=c=>run(`weather=Object.assign({t:10,day:1,hours:[],days:[]},weather||{},{c:${c},wind:12});Ciel799.meteo().kind`);
 assert.equal(k(0),'clair');assert.equal(k(45),'brouillard');assert.equal(k(63),'pluie');assert.equal(k(73),'neige');assert.equal(k(95),'orage');
 assert.notEqual(run("Ciel799.skyColors(30,{kind:'clair',cloudy:false})[0]"),run("Ciel799.skyColors(-20,{kind:'clair',cloudy:false})[0]"),'ciel différent le jour et la nuit');
 // Voiture centrée sur la carte : taille réglable, moyenne par défaut
 run("openSet('Widgets','Vue voiture et route');tab='settings';store.set('view3d793','3d');render();");
 assert(run("document.getElementById('screen').textContent").includes('Taille de la voiture sur la carte'),'réglage taille');
 assert.equal(run("store.get('v3dCar798','m')"),'m','moyenne par défaut');
 // Résumé à l'arrêt
 run("tab='home';render();trk={id:'t1',t0:Date.now()-20*60000,t1:Date.now(),km:12.3,mx:80,from:'Strasbourg',to:''};if(trip)trip.eco={secs:1200,acc:0,brk:2,over:5,rpmSecs:0,rpmHigh:0};curSpeed=()=>({v:0,src:'t'});");
 run("Resume799.R.since=Date.now()-60000;Resume799.R.savedAt=0;Resume799.tick();");
 assert(!run("!!document.querySelector('[data-resume799]')"),'8.01 : plus de résumé à un simple arrêt (feu rouge)');
 assert.equal(run("store.get(Resume799.SNAP,{}).km"),12.3,'trajet gardé en mémoire pour la fin');
 run("trk.km=14;car={ign:1,ts:Date.now()};Resume799.tick();car={ign:0,ts:Date.now()};Resume799.tick();");
 assert(run("!!document.querySelector('[data-resume799]')"),'contact coupé : résumé tout de suite');
 assert(/14,0 km/.test(run("document.querySelector('[data-resume799]').textContent")),'distance du trajet');
 assert.equal(run("store.get(Resume799.SNAP,null)"),null,'pas de second résumé au démarrage');
 run("act('res799:close');");
 run("store.set(Resume799.SNAP,{id:'vieux',km:8.5,from:'Colmar',to:'Strasbourg',ms:1800000,cons:5.9,cost:1.2,score:90,notes:[],at:Date.now()-3600000});trk=null;Resume799.show(store.get(Resume799.SNAP),true);");
 assert(/Ton dernier trajet/.test(run("document.querySelector('[data-resume799]').textContent")),'au démarrage : « Ton dernier trajet »');
 run("act('res799:close');");
 // Musique : dernière écoute retenue
 run("onMedia({pkg:'com.spotify.music',title:'Route de nuit',playing:true},true);");
 assert.equal(run("store.get('lastMusic799',{}).pkg"),'com.spotify.music','dernière musique retenue');
 // Signaux
 run("onCar({ign:1,speed:0,rpm:800,fuel:30,batt:14.1,lo:1});onDoors({lf:1,rf:0,lb:0,rb:0,bonnet:0});openSet('Véhicule','Données CAN');tab='settings';render();");
 const tx=run("document.querySelector('[data-sig799-block]').textContent");
 assert(/État de mes signaux/.test(tx)&&/800 tr\/min/.test(tx)&&/ouverte : av\. G/.test(tx),'signaux reçus affichés');
 assert(/pas reçu/.test(tx),'signal absent en gris');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('Tests 7.99 réussis.');
})().catch(e=>{console.error(e);process.exit(1);});
