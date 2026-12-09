'use strict';
// 8.13 : sur l'accueil, la barre de gauche s'ouvre par-dessus : la grille (donc le cadre Waze) ne change pas.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 const cols=()=>run("(chromeFrame(palette(),'<i></i>','gauche').match(/grid-template-columns:(\\d+)px minmax/)||[])[1]||''");
 run("tab='home';store.set('dockFold807',true);");
 const plie=cols();
 run("store.set('dockFold807',false);");
 assert.equal(cols(),plie,'accueil : même grille barre ouverte ou repliée');
 assert.ok(run("Barre813.width()")>0);
 run("tab='trips';");
 assert.notEqual(cols(),'0','autres onglets : la barre pousse toujours le contenu');
 run("tab='home';render();");
 assert.equal(run("!!document.querySelector('[data-dessus813]')"),true);
 // 8.14 : la barre pousse les blocs de gauche, jamais le cadre GPS
 run("store.set('dockFold807',false);render();");
 assert.ok(run("document.querySelectorAll('[data-pousse814]').length")>0);
 assert.equal(run("[...document.querySelectorAll('[data-pousse814]')].some(c=>c.querySelector('.gpsbox'))"),false);
 // 8.14 : loupe juste après les onglets, plus de bouton « Revenir à »
 run("tab='home';store.set('last811',{pk:'com.spotify.music',t:Date.now()});render();");
 assert.equal(run("!!document.querySelector('[data-act=\"ar811:back\"]')"),false);
 // 8.14 : masque redemandé si l'ancien croyait Waze déjà caché
 run("window.__m=0;window.Display743Native={hasCompanion:()=>true,hideViaCompanion:()=>{__m++;return '{\"ok\":true}';},hideNav:()=>'{}',front:()=>'{}'};store.set('gbMode','cadre');gbLive=true;");
 // 8.15 : écran noir même si la mémoire du cadre est restée bloquée sur « plein »
 run("store.set('gbMode','plein');tab='home';render();tab='trips';render();");
 assert.equal(run('__m'),1,'un écran noir en quittant l’accueil, mode plein');
 run("tab='trips';render();");
 assert.equal(run('__m'),1,'pas de doublon sur la même page');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v813 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
