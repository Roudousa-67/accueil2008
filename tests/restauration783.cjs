'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{w,run}=t;
 let masks=0,fallbacks=0;w.__reopens=[];
 w.Display743Native={hideViaCompanion:()=>{masks++;return '{"ok":true}';},hideNav:()=>{fallbacks++;return '{"ok":true}';}};
 Object.defineProperty(w.document,'hidden',{configurable:true,get:()=>true});
 run("store.set('gbMode','cadre');store.set('hideNav746',true);store.set('temoin783','conservé');gbLaunch=(...args)=>__reopens.push(args);tab='home';render();");
 run("tab='settings';render()");assert.equal(masks,1,'la fenêtre Waze peut avoir le focus : le clic Réglages déclenche quand même le masque');assert(w.V746.hidden());
 run("tab='trips';render()");assert.equal(masks,1,'Waze reste rangé entre les pages');run("tab='home';render()");
 const restore=()=>{const timer=t.timers.filter(x=>x.ms>=350&&x.ms<=800).at(-1);assert(timer);timer.fn();};restore();assert.equal(w.__reopens.length,1);assert(!w.V746.hidden());
 run("document.getElementById('settings').classList.add('on')");await Promise.resolve();assert.equal(masks,2,'ancien panneau par-dessus l’accueil avec Waze au premier plan');
 run("document.getElementById('settings').classList.remove('on')");await Promise.resolve();restore();
 run("store.set('hideNav746',false);tab='settings';render()");assert.equal(masks,2);assert.equal(run("store.get('temoin783')"),'conservé');assert.equal(fallbacks,0,'compagnon noir utilisé en premier comme dans la 7.66');
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),dist=(a,b)=>rgb(a).reduce((s,v,i)=>s+Math.abs(v-rgb(b)[i]),0);
 const P=w.Decors726.horizonPalette;
 for(const scene of ['campagne','village','autoroute'])for(const season of ['printemps','ete','automne','hiver'])for(const night of [false,true]){const p=P(scene,season,{night});assert.equal(p.near,p.ground,'raccord du relief et du sol sans bande colorée');assert(dist(p.middle,p.ground)<dist(p.far,p.ground),'éclaircissement progressif vers le lointain');}
 assert.notEqual(P('campagne','hiver',{}).ground,P('campagne','ete',{}).ground,'relief adapté à la saison');assert.notEqual(P('campagne','hiver',{snow:1}).near,P('campagne','hiver',{}).near,'neige prise en compte');
 assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK 7.83 : écran noir demandé même si Waze a le focus, onglets/menus/retour, préférences conservées, raccord saisonnier du relief');
})().catch(e=>{console.error(e);process.exitCode=1;});
