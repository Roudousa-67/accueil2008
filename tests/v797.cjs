'use strict';
// 7.97 : réglages regroupés (moins de lignes, doublons retirés) ; fenêtre de mise à jour qui ne bloque plus l'écran.
const assert=require('node:assert/strict');
const {make}=require('./regression.cjs');
const extra=eval(require('fs').readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('onboard760',1);");
 // Réglages
 run("openSet('GPS et navigation','Alerte de vitesse');tab='settings';render();");
 const pages=run("SETCATS.reduce((a,c)=>a+c[1].length,0)"),rows=run("document.querySelectorAll('#screen [data-ipad796]').length");
 assert(rows<pages,'moins de lignes que de pages ('+rows+' / '+pages+')');
 assert.equal(run("new Set(Settings796.groups().groups.flat().flatMap(r=>r.keys.map(k=>k.ci+':'+k.si))).size+(Settings796.groups().profile?1:0)"),pages,'chaque page reste accessible');
 assert(run("document.getElementById('screen').textContent").includes('Profils et conducteurs'),'profil en haut');
 const tx=k=>{run(k);return run("document.querySelector('[data-settings-scroll=\"body\"]').textContent");};
 const veh=tx("openSet('Véhicule','Alertes');render();");
 assert(!/Alerte vitesse au-delà/.test(veh),'doublon de la marge de vitesse retiré');
 assert(/Alertes portes, coffre, ceinture/.test(veh),'le reste de la page est gardé');
 assert(run("[...document.querySelectorAll('#screen [data-ipad796]')].some(b=>b.textContent.includes('Ma voiture')&&b.getAttribute('style').includes('background'))"),'la page du dessous allume sa rubrique');
 assert(run("document.querySelectorAll('#screen [data-ipad796]').length")<=18,'au plus 17 rubriques + le profil (8.04)');
 assert(run("document.querySelectorAll('#screen [data-card798]').length")>0,'réglages rangés dans des cartes');
 assert(run("!!document.querySelector('#screen [data-ipad798] #settingsSearch720')"),'recherche dans la colonne de gauche');
 assert(run("[...document.querySelectorAll('#screen [data-ipad798] button')].some(b=>b.textContent.includes('Retour'))"),'bouton Retour');
 run("act('set804:cat:0')");assert(run("document.querySelectorAll('#screen [data-list804] button').length")>=2,'8.04 : une rubrique montre la liste de ses pages');
 assert(!/Changer de profil/.test(tx("openSet('Accueil et affichage','Barre du haut');render();")),'ligne sans réglage retirée');
 run("setCat=-1;setSub=3;render();");assert(run("document.getElementById('screen').textContent").includes('Réglages'),'rubrique introuvable : pas de blocage');
 // Fenêtre de mise à jour
 run(`window.AppFiles721={status:()=>'{"phase":"idle"}',download:()=>'{"phase":"downloading","percent":0}'};Files721.state={phase:'idle'};tab='settings';openSet('Système','Profils');
  Update720.pending={version:'9.99',notes:'x',apk:'https://github.com/Roudousa-67/accueil2008/releases/download/v9.99/A.apk',sha256:'a'.repeat(64)};render();`);
 assert(run("!!document.querySelector('[data-update720] [aria-label=\"Fermer\"]')"),'bouton ✕');
 assert.equal(run("document.querySelector('[data-update720]').dataset.act"),'update720:later','toucher le fond ferme');
 run("act('update720:download')");
 assert(!run("!!document.querySelector('[data-update720]')"),'fenêtre fermée après Télécharger');
 assert(run("document.querySelector('[data-settings-scroll=\"body\"]').textContent").includes('Téléchargement suivi'),'page du téléchargement ouverte');
 run("Files721.state={phase:'downloading',percent:47};Update720.show();");
 assert(!run("!!document.querySelector('[data-update720]')"),'pas de fenêtre pendant un téléchargement en cours');
 run("act('update720:later');render();");
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('Tests 7.97 réussis.');
})().catch(e=>{console.error(e);process.exit(1);});
