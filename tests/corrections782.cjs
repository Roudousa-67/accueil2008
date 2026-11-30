'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/infrastructure778.cjs','utf8').match(/const extra=eval([\s\S]+?)const t=make/)[0].replace(/const t=make$/,'')+'\nextra;');extra.push('urban778.js','structures778.js','discovery779.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{w,run}=t,C=w.City768,V=w.Visits772,{loadImage}=require('@napi-rs/canvas');
 C.A.monuments.image=await loadImage(__dirname+'/../sources_assets/decor/monuments768.webp');C.A.monuments.ready=true;
 const m=C.LANDMARKS.find(x=>x.id==='Q745460'),cv=w.document.createElement('canvas');cv.width=960;cv.height=480;
 const a={c:cv.getContext('2d'),W:960,H:480,TOP:54,HZ:180,BOT:446,scene:'campagne',night:false,t:0};
 const move=km=>{w.__p={lat:m.lat-km/111.195,lon:m.lon};run("loc={...__p,acc:5,spd:15,brg:0,ts:Date.now()};geo47={cc:'fr',at:Date.now(),pos:{...__p}};geoA={city:'Strasbourg',cp:'67000',reg:'Grand Est'};tab='home';");V.S.key=V.context().key;V.S.items=[{...m,wikidata:m.id}];V.S.at=w.Date.now();};
 const textStart=t.drawings.length;move(12);C.horizon(a);w.Village774.horizon(a);V.sync();const far=C.state.drawn.find(x=>x.id===m.id);assert(far&&far.height<15,'petit aperçu à douze kilomètres');assert(far.base>=a.HZ&&far.base<a.HZ+10,'posé sur l’horizon');assert(!w.document.querySelector('.visits772'),'aucune fiche lointaine');
 move(4);C.horizon(a);const middle=C.state.drawn.find(x=>x.id===m.id);assert(middle.height>far.height);
 move(1.5);C.horizon(a);w.Village774.horizon(a);const near=C.state.drawn.find(x=>x.id===m.id);assert(near.height>middle.height);assert(near.alpha>far.alpha);assert(!t.drawings.slice(textStart).some(x=>x.text),'aucune écriture ajoutée aux silhouettes');V.sync();assert(w.document.querySelector('.visits772'),'fiche seulement à proximité');
 run('loc.brg=180');C.horizon(a);w.Village774.horizon(a);assert(!C.state.drawn.some(x=>x.id===m.id),'pas de monument placé devant quand il est derrière');
 run('loc.ts=Date.now()-20000');C.horizon(a);V.sync();assert.equal(C.state.drawn.length,0);assert(!w.document.querySelector('.visits772'));
 // Écran noir : départ d’onglet, anciens menus, retour différé et absence de rebond.
 let masks=0,fallbacks=0;w.__reopen=[];run("tab='home';store.set('gbMode','cadre');store.set('hideNav746',true);gbLaunch=(...args)=>window.__reopen.push(args);render();");
 w.Display743Native={hideViaCompanion:()=>{masks++;return JSON.stringify({ok:true});},hideNav:()=>{fallbacks++;return JSON.stringify({ok:true});}};
 const go=s=>run(s),fire=()=>{const timer=t.timers.filter(x=>x.ms>=350&&x.ms<=1100).at(-1);assert(timer);timer.fn();};
 go("tab='settings';render()");assert.equal(masks,1);assert(w.V746.hidden());go('render()');assert.equal(masks,1,'un seul écran noir pour une page');
 go("tab='home';render()");assert.equal(w.__reopen.length,0,'laisser l’écran noir se fermer avant Waze');
 go("tab='trips';render()");fire();assert.equal(w.__reopen.length,0,'retour annulé si on a déjà quitté l’accueil');go("tab='home';render()");fire();assert.equal(w.__reopen.length,1);assert(!w.V746.hidden());
 go("document.getElementById('settings').classList.add('on')");await Promise.resolve();assert.equal(masks,2,'ancien panneau de réglages sans changement d’onglet');go("document.getElementById('settings').classList.remove('on')");await Promise.resolve();fire();
 go("store.set('gbMode','');store.set('gbLastRect',{pk:'com.waze',r:[1,2,3,4]});document.getElementById('drawer').classList.add('on')");await Promise.resolve();assert.equal(masks,3,'fenêtre conservée après redémarrage, mode non encore reconnu');go("document.getElementById('drawer').classList.remove('on')");await Promise.resolve();fire();
 w.Display743Native.hideViaCompanion=()=>'{"ok":false}';go("tab='settings';render()");assert.equal(fallbacks,1);go("tab='home';render()");fire();
 go("store.set('hideNav746',false);tab='settings';render()");assert.equal(fallbacks,1,'désactivation volontaire respectée');assert.equal(masks,3);
 go("tab='home';document.getElementById('settings').classList.remove('on');document.getElementById('drawer').classList.remove('on');updInfo={version:'99.0',apk:'https://github.com/Roudousa-67/accueil2008/releases/download/v99/app.apk'};Update720.shown='';Update720.pending=null;curSpeed=()=>({v:44,src:'test'});");
 assert.equal(w.Update720.offer(),false);assert.equal(w.Update720.shown,'','contrôle en roulant : proposition non consommée');go('curSpeed=()=>({v:0,src:"test"})');assert(w.Update720.offer());assert.equal(w.Update720.shown,'99.0');w.Update720.pending=null;assert.equal(w.Update720.offer(),false,'pas de proposition répétée après Plus tard');assert(w.Update720.offer(true),'vérification manuelle autorise une nouvelle proposition');
 assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK 7.82 : silhouettes sans texte selon distance et cap, fiches proches, masque Waze dans onglets et menus, retour différé sans rebond');
})().catch(e=>{console.error(e);process.exitCode=1;});
