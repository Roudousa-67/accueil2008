'use strict';
// 8.33 : Loisirs = Télé, Radios (France et Turquie seulement), Jeux, Dashcam.
// Livres audio / Sorties du week-end enlevés, Webcams remplacées par la
// Dashcam (avant grand / arrière petit, Wi-Fi, carte SD, lecteur au doigt,
// fiche montage). Aucun exemple ni simulation dans le code livré.
const assert = require('node:assert/strict');
const fs = require('fs');
const { make } = require('./regression.cjs');
const extra = eval(fs.readFileSync(__dirname + '/v761.cjs', 'utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js') + 1, 0, 'settings764.js', 'settings765.js', 'decor766.js', 'view3d793.js');
extra.push('lim795.js', 'speed795.js', 'settings796.js', 'maj797.js', 'ciel799.js', 'resume799.js', 'musique799.js', 'signaux799.js', 'jeux800-data.js', 'jeux800.js', 'phares800.js', 'nouveau805.js', 'voyage805.js', 'distant805.js', 'design806.js', 'forme807.js', 'menage809.js', 'raccourcis811.js', 'barre813.js', 'ameliorations816.js', 'trajets817.js', 'applis818.js', 'stats818.js', 'divers818.js',
 'outils820.js', 'jeux820-data.js', 'jeux820.js', 'radio820.js', 'iptv820.js', 'trajets820.js', 'reglages820.js', 'accueil820.js', 'cts829.js', 'tram829.js', 'lignes821.js', 'tv822.js', 'radio825.js', 'tvclavier825.js', 'activites826.js', 'jeux826.js', 'nav830.js', 'tvvolant830.js', 'dashcam833.js');
(async () => {
 const t = make({ canvas: true, extraScripts: extra }), { run } = t;
 const ok = m => assert.equal(t.errors.length, 0, (m || '') + '\n' + t.errors.join('\n'));
 const scr = () => run("document.getElementById('screen').innerHTML");
 ok('chargement');
 // jsdom n'implémente pas play()/pause() : même bouchon que v825, sinon
 // « Not implemented: HTMLMediaElement's pause() » compte comme erreur JS.
 run("HTMLMediaElement.prototype.play=function(){this.__p=true;Object.defineProperty(this,'paused',{configurable:true,get(){return !this.__p}});return Promise.resolve();};HTMLMediaElement.prototype.pause=function(){this.__p=false;};HTMLMediaElement.prototype.load=function(){};");
 assert.equal(run('APP_VERSION'), '8.35', 'version'); // 8.34 : version courante
 // --- Loisirs : seulement Télé, Radios, Jeux, Dashcam
 run("act('tab:fun')");
 let o = scr();
 for (const n of ['Télé', 'Radios', 'Jeux', 'Dashcam']) assert.ok(o.includes('>' + n + '<') || o.includes(n), 'tuile ' + n);
 for (const n of ['Livres audio', 'Sorties du week-end', 'Webcams']) assert.ok(!o.includes(n), 'plus de tuile ' + n);
 // JSON : les tableaux jsdom n'ont pas le même prototype que ceux de Node,
 // deepStrictEqual les rejetterait même à valeurs égales (comme v830).
 assert.deepEqual(JSON.parse(run("JSON.stringify(Nav830.appsOf('fun').map(a=>a[0]))")), ['tv', 'radio', 'jeux', 'dashcam'], 'Loisirs exact');
 assert.ok(o.includes('France et Turquie seulement'), 'radios FR/TR sur la tuile');
 // --- Radios : annuaire France + Turquie seulement
 assert.deepEqual(JSON.parse(run("JSON.stringify(Applis818.COUNTRIES.map(c=>c[0]))")), ['FR', 'TR'], 'pays radios');
 assert.deepEqual(JSON.parse(run("JSON.stringify(Radio820.WORLD.map(c=>c[0]))")), ['FR', 'TR'], 'carte radios');
 // --- Dashcam : avant grand / arrière petit, boutons validés
 run("act('nav830:open:dashcam')");
 o = scr(); ok('dashcam');
 for (const n of ['Avant en grand', 'toucher pour inverser', 'Vidéos de la carte', 'Télécharger', 'Réglages Wi-Fi'])
  assert.ok(o.includes(n), 'dashcam : ' + n);
 run("act('dc833:swap')");
 assert.equal(run('Dashcam833.V.main'), 'rear', 'inversion avant/arrière');
 run("act('dc833:cam:front')");
 // --- Réglages Wi-Fi : rentrés une fois, avertissement sans Internet
 run("act('dc833:view:wifi')");
 o = scr();
 for (const n of ['Nom du Wi-Fi', 'Mot de passe', 'sans Internet', 'Tester la connexion', 'RTSP'])
  assert.ok(o.includes(n), 'wifi : ' + n);
 // --- Carte SD : liste par date avant/arrière (source injectée par le test)
 run(`Dashcam833.setSource({liveUrl:()=>'',list:async()=>[
   {name:'20261215_184206_AVANT.mp4',url:'http://dashcam.test/a.mp4',cam:'front',plate:'AB-123-CD'},
   {name:'20261215_184206_ARRIERE.mp4',url:'http://dashcam.test/r.mp4',cam:'rear'}]});
  Dashcam833.V.files=null; act('dc833:view:sd');`);
 await run('Dashcam833.loadFiles()');
 o = scr(); ok('carte SD');
 for (const n of ['15/12/2026', 'Regarder', 'Montage', 'Partager']) assert.ok(o.includes(n), 'carte : ' + n);
 // --- Lecteur : glisser, ±10 s, image par image, ralenti
 run("act('dc833:play:0')");
 o = scr();
 for (const n of ['−10 s', '+10 s', '−1 image', '+1 image', '×0,5', '×0,25', 'Fiche montage', 'data-dc833scrub'])
  assert.ok(o.includes(n), 'lecteur : ' + n);
 // --- Fiche montage validée : seconde en très grand, Début/Fin, plaque, Garder
 run("act('dc833:tomontage')");
 o = scr(); ok('montage');
 for (const n of ['Fiche montage', 'data-dc833big', 'Début ici', 'Fin ici', 'PLAQUE LUE', 'AB-123-CD', 'Garder ce moment', 'dc833:draw', '⬚ Entourer'])
  assert.ok(o.includes(n), 'montage : ' + n);
 // --- aucun exemple / simulation / secret dans le code livré
 const src = fs.readFileSync(__dirname + '/../sources_assets/dashcam833.js', 'utf8');
 assert.ok(!/demo830|dashcam-demo|EXEMPLE DÉMO|sim830|test830/i.test(src), 'aucun exemple/test dans dashcam833');
 ok('fin');
 console.log('v833 ok'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
