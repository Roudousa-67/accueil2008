'use strict';
// 8.05 : endroits, budget, moteur, voiture prêtée, sauvegarde USB, profil Bluetooth, 4G, voyages, guide du coin,
// péage ou pas, parkings, télécommande, cartes hors ligne, import par QR.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 const W=t.window||t.dom&&t.dom.window;
 run("store.set('onboard760',1);");
 // Pont natif factice
 run(`window.__usb={};window.__vol=5;window.Extra805Native={
  volume:(d,c)=>{const max=15,cap=Math.round(max*c/100);if(d>0&&__vol<cap)__vol++;if(d<0)__vol--;return JSON.stringify({ok:true,vol:__vol,max,cap});},
  bluetooth:()=>JSON.stringify({ok:true,on:true,devices:[{name:'Pixel de Léa',addr:'AA:BB',connected:window.__btOn||false,known:true},{name:'Casque',addr:'CC:DD',connected:false,known:true}]}),
  traffic:()=>JSON.stringify({ok:true,mobile:window.__mob||0,app:1000,boot:1000}),
  net:()=>JSON.stringify({ok:true,on:true,wifi:false,mobile:true}),
  usb:()=>JSON.stringify({ok:true,dirs:[{path:'/usb',free:1e9}]}),
  usbWrite:(n,s)=>{__usb[n]=s;return JSON.stringify({ok:true,path:'/usb/'+n,size:s.length});},
  usbList:()=>'{"ok":true,"files":[]}',usbRead:n=>__usb[n]||''};`);

 // 1. Endroits mémorisés : ⭐ sur le widget route, liste dans Trajets › Voyages › Mes endroits
 run("loc={lat:48.58,lon:7.75,spd:0,acc:5,ts:Date.now()};tab='home';render();");
 const star=run("!!document.querySelector('#screen [data-roadbox] [data-star805]')");
 assert(star,'étoile sur le widget route');
 run("act('pl805:save')");
 assert.equal(run("store.get('places805',[]).length"),1,'endroit gardé');
 run("act('voy805:view:endroits')");
 assert.equal(run("tab+'/'+tripSub"),'trips/voyages');
 assert(run("document.getElementById('screen').textContent").includes('Y aller'),'liste des endroits');
 run("act('pl805:cat:'+store.get('places805')[0].id+':parking')");assert.equal(run("store.get('places805')[0].cat"),'parking');

 // 2. Budget dans Trajets › Bilan
 run("store.set('fuelLog',[{t:Date.now()-5*86400000,l:40,e:72,k:0}]);store.set('budget805',{assur:'600'});tab='trips';tripSub='bilan';render();");
 const bud=run("(document.querySelector('#screen [data-budget805]')||{}).textContent||''");
 assert(bud.includes('Budget réel'),'carte budget : '+bud.slice(0,80));
 assert(bud.includes('672,00'),'carburant + assurance = 672 € : '+bud.slice(0,300));

 // 3. Moteur PureTech
 run("tab='service';svcSub='moteur';render();");
 assert(run("document.getElementById('screen').textContent").includes('1.2 PureTech'),'choix du moteur');
 run("act('mot805:type:puretech')");
 assert(run("document.getElementById('screen').textContent").includes('6 ans ou 100 000 km'),'rappel courroie');
 run("act('mot805:oil:0.5')");assert.equal(run("Nouveau805.M().huile.length"),1,'appoint noté');
 assert(run("svcSubs.some(x=>x[0]==='moteur')"),'onglet Moteur');

 // 4. Voiture prêtée
 run("store.set('addrHome','12 rue des Lilas');act('lock805:start');");
 '1234'.split('').forEach(d=>run(`act('lock805:pad:${d}')`));'1234'.split('').forEach(d=>run(`act('lock805:pad:${d}')`));
 assert.equal(run("Nouveau805.pret().on"),true,'mode prêt activé');
 assert.equal(run("store.get('addrHome','')"),'','adresse cachée');
 assert.equal(run("store.get('places805',[]).length"),0,'endroits cachés');
 run("tab='trips';render();");assert(run("document.getElementById('screen').textContent").includes('Mode voiture prêtée'),'trajets bloqués');
 run("tab='settings';render();");assert(run("document.getElementById('screen').textContent").includes('Mode voiture prêtée'),'réglages bloqués');
 run("act('lock805:unlock')");'9999'.split('').forEach(d=>run(`act('lock805:pad:${d}')`));
 assert.equal(run("Nouveau805.pret().on"),true,'mauvais code refusé');
 '1234'.split('').forEach(d=>run(`act('lock805:pad:${d}')`));
 assert.equal(run("Nouveau805.pret().on"),false,'bon code');
 assert.equal(run("store.get('addrHome','')"),'12 rue des Lilas','adresse revenue');
 assert.equal(run("store.get('places805',[]).length"),1,'endroits revenus');

 // 5. Sauvegarde USB + tout récupérer
 run("act('sav805:usb')");
 assert(run("Object.keys(__usb).join(',')").includes('accueil2008-sauvegarde-derniere.json'),'copie sur la clé');
 assert.equal(run("JSON.parse(__usb['accueil2008-sauvegarde-derniere.json']).full805"),true);

 // 6. Profil Bluetooth
 run("store.set('bt805',{links:{'AA:BB':1}});store.set('profile',0);window.__btOn=true;Nouveau805.btScan();");
 assert.equal(run("profIdx()"),1,'profil de Léa chargé');
 assert(run("!!document.querySelector('#screen [data-bt805]')"),'bannière Bonjour');
 run("act('bt805:undo')");assert.equal(run("profIdx()"),0,'Ce n’est pas moi');

 // 7. 4G
 run("window.__mob=5*1048576;Data805.tick();window.__mob=8*1048576;Data805.tick();");
 assert.equal(run("Data805.text().mob"),'8 Mo','compteur 4G cumulé');

 // 8. Voyages
 run(`(()=>{const now=Date.now(),D=86400000,mk=(id,t0,km,a,b)=>({id,t0,t1:t0+3600000,km,from:a[2],to:b[2],o0:0,o1:0,_a:a,_b:b});
  const H=[48.58,7.75,'Strasbourg'],C=[47.75,7.34,'Mulhouse'],L=[46.2,6.14,'Genève'];
  const tr=[mk('a',now-40*D,5,H,[48.6,7.76,'Strasbourg']),mk('b',now-41*D,5,[48.6,7.76,'Strasbourg'],H),mk('c',now-10*D,100,H,C),mk('d',now-9*D,250,C,L),mk('e',now-8*D,350,L,H)];
  store.set('trkIndex',tr.map(({_a,_b,...r})=>r));tr.forEach(x=>localStorage.setItem('a08t_'+x.id,plEnc([[x._a[0],x._a[1]],[x._b[0],x._b[1]]])));store.set('voyEnds805',{});})()`);
 const vs=JSON.parse(run("JSON.stringify(Voyage805.voyages().map(v=>({n:v.trips.length,name:Voyage805.summary(v).name})))"));
 assert.equal(vs.length,1,'un voyage : '+JSON.stringify(vs));assert.equal(vs[0].n,3);assert(vs[0].name.includes('Genève'),vs[0].name);
 run("act('voy805:view:voyages')");assert(run("document.getElementById('screen').textContent").includes('Voyage à Genève'),'carnet affiché');

 // 9. Péage ou pas (réponses TomTom simulées)
 run("act('voy805:view:peage')");assert(run("document.getElementById('screen').textContent").includes('Péage ou nationale'),'page péage');
 run(`window.__gj=window.getJSON;window.getJSON=async u=>{
  if(u.includes('/geocode/'))return {results:[{position:{lat:48.08,lon:7.36},address:{freeformAddress:'Colmar'}}]};
  if(u.includes('calculateRoute')){const av=u.includes('avoid=tollRoads');const pts=[{latitude:48.58,longitude:7.75},{latitude:48.3,longitude:7.6},{latitude:48.08,longitude:7.36}];
   return {routes:[{summary:{lengthInMeters:av?72000:76000,travelTimeInSeconds:av?4500:3300,trafficDelayInSeconds:0},legs:[{points:pts}],sections:av?[]:[{sectionType:'TOLL_ROAD',startPointIndex:0,endPointIndex:2}]}]};}
  if(u.includes('geosearch'))return {query:{geosearch:[{pageid:7,title:'Château du Haut-Koenigsbourg',lat:48.25,lon:7.34,dist:850}]}};
  if(u.includes('page/summary'))return {title:'Château du Haut-Koenigsbourg',type:'standard',extract:'Le château du Haut-Koenigsbourg est un château fort alsacien du XIIe siècle. Il domine la plaine.'};
  return {};};store.set('tomtomKey740','x');`);
 await run("Voyage805.compare('Colmar')");
 const tol=run("document.getElementById('screen').textContent");
 assert(tol.includes('Le péage te fait gagner 20 min'),'verdict péage : '+tol.slice(0,400));
 // Guide du coin : carte sur le widget route + carnet
 run("tab='home';Voyage805.G.at=0;render();");await run("Voyage805.guideTick()");
 assert(run("(document.querySelector('#screen [data-guide805]')||{}).textContent||''").includes('Haut-Koenigsbourg'),'carte du guide du coin');
 assert.equal(run("store.get('guideLog805',[]).length"),1,'lieu ajouté au carnet');
 run("window.getJSON=window.__gj");

 // 10. Télécommande
 run("Jeux800Phone.onMessage({name:'Léa',cmd:'vol+'},'Léa')");assert.equal(run("__vol"),6,'volume +');
 run("store.set('remoteCap805',40);for(let i=0;i<5;i++){Distant805.R.last={};Jeux800Phone.onMessage({name:'Léa',cmd:'vol+'},'Léa');}");
 assert.equal(run("__vol"),6,'plafond 40 % = 6/15');
 run("act('rem805:lock');window.__vol=3;Distant805.R.last={};Jeux800Phone.onMessage({name:'Léa',cmd:'vol+'},'Léa');");
 assert.equal(run("__vol"),3,'verrouillée');
 run("Jeux800Phone.onMessage({name:'Léa',song:'Bella'},'Léa')");assert.equal(run("store.get('musq800',[])[0].song"),'Bella','musique proposée toujours ok');

 // 11. Cartes hors ligne : zone et estimation
 const est=JSON.parse(run("JSON.stringify(Distant805.estimate('alsace'))"));
 assert(est.n>5000&&est.n<20000,'tuiles Alsace : '+est.n);

 // 12. Import par QR
 run("Import805.handle({app:'accueil2008',type:'theme805',acc:'#E0312B',contacts:[{name:'Maman',tel:'06 12 34 56 78'}]})");
 assert.equal(run("Import805.favs()[0].tel"),'0612345678');
 // Envoi depuis le téléphone emballé en GPX (serveur de la 7.66)
 run(`window.Transfer738Native=Object.assign(window.Transfer738Native||{},{text:()=>'<?xml version="1.0"?><gpx creator="accueil2008"><!--A08JSON:'+btoa(unescape(encodeURIComponent(JSON.stringify({app:'accueil2008',type:'theme805',contacts:[{name:'Léa',tel:'0700000000'}]}))))+'--></gpx>'});Transfer738.onReceived({name:'20261204-theme.gpx',type:'gpx',kind:'theme'});`);
 assert.equal(run("Import805.favs()[0].name"),'Léa','thème reçu en GPX emballé');
 run("openFav=Distant805.openFav;Distant805.openFav();");assert(run("!!document.querySelector('[data-fav805]')"),'favoris affichés');

 // 13. Réglages : nouvelles pages rangées dans les rubriques
 run("tab='settings';render();");
 const names=run("JSON.stringify(Settings796.groups().groups.flat().flatMap(r=>r.keys?r.keys.map(k=>SETCATS[k.ci][1][k.si][0]+(k.part?'/'+k.part:'')):[]))");
 for(const n of ['Guide du coin','Cartes hors ligne','Télécommande des passagers','Budget de la voiture','Voiture prêtée','Importer thème et contacts'])assert(names.includes(n),'page '+n+' rangée : '+names);
 assert(!names.includes('"Parkings"'),'8.50 : page Parkings retirée avec la carte Parkings proches');
 const autres=run("JSON.stringify((Settings796.groups().groups.flat().find(r=>r.label==='Autres réglages')||{keys:[]}).keys.map(k=>SETCATS[k.ci][0]+'|'+SETCATS[k.ci][1][k.si][0]))");
 assert.equal(autres,'[]','rien dans Autres réglages : '+autres);
 run("act('set804:profile')");assert(run("document.getElementById('screen').textContent").includes('Pixel de Léa'),'Profils : lier mon téléphone');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v805 ok');
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
