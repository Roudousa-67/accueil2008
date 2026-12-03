'use strict';
// 8.02 : écran noir (masque Waze) aussi avant d'ouvrir une autre appli ; Waze revient au retour sur l'accueil.
const assert=require('node:assert/strict');
const {make}=require('./regression.cjs');
const extra=eval(require('fs').readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
if(!extra.includes('v740.js'))extra.push('v740.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 assert(run("typeof V746==='object'&&typeof launch745==='function'"),'masque et lanceur chargés');
 run(`window.__log=[];window.Display743Native={hideViaCompanion:()=>{__log.push('noir');return '{"ok":true}';},launch:pk=>{__log.push('ouvre '+pk);return '{"ok":true}';}};
  appsCache=[{l:'Radio',p:'com.qf.radio'},{l:'Waze',p:'com.waze'}];store.set('gbLastRect',{pk:'com.waze',r:[0,0,10,10]});store.set('hideNav746',true);tab='home';`);
 assert.equal(run("launch745('com.qf.radio')"),true,'ouverture acceptée tout de suite');
 assert.equal(run("JSON.stringify(__log)"),JSON.stringify(['noir']),'écran noir d’abord, appli pas encore ouverte');
 const later=t.timers.filter(x=>x.ms===900);assert.equal(later.length,1,'ouverture prévue 0,9 s après le masque');later[0].fn();
 assert.equal(run("JSON.stringify(__log)"),JSON.stringify(['noir','ouvre com.qf.radio']),'écran noir d’abord, puis l’appli (délai de 0,9 s vérifié dans le navigateur)');
 assert(run("V746.hidden()"),'Waze noté comme caché, il reviendra au retour sur l’accueil');
 run("__log.length=0;launch745('com.waze');");
 assert.equal(run("JSON.stringify(__log)"),JSON.stringify(['ouvre com.waze']),'pas de masque pour le GPS');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('Tests 8.02 réussis.');
})().catch(e=>{console.error(e);process.exit(1);});
