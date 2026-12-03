'use strict';
// 8.03 : la fenêtre de Waze est aussi rangée directement quand l'écran noir est demandé, même si Waze a été ouvert par l'autoradio.
const assert=require('node:assert/strict');
const {make}=require('./regression.cjs');
const extra=eval(require('fs').readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
if(!extra.includes('v740.js'))extra.push('v740.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run(`window.__log=[];window.Display743Native={hideViaCompanion:()=>{__log.push('noir');return '{"ok":true}';},launch:pk=>{__log.push('ouvre '+pk);return '{"ok":true}';}};
  window.GpsDock=Object.assign(window.GpsDock||{},{gpsWindowVisible:(pk,v)=>{__log.push('fenêtre '+pk+' '+v);return true;},gpsVisible:()=>true});
  appsCache=[{l:'Radio',p:'com.qf.radio'},{l:'Waze',p:'com.waze'}];store.set('gbLastRect',null);store.set('gpsLast','com.waze');store.set('hideNav746',true);tab='home';`);
 assert.equal(run("launch745('com.qf.radio')"),true,'ouverture acceptée');
 assert.equal(run("JSON.stringify(__log)"),JSON.stringify(['noir','fenêtre com.waze false']),'écran noir puis fenêtre Waze rangée, même sans cadre mémorisé');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('Tests 8.03 réussis.');
})().catch(e=>{console.error(e);process.exit(1);});
