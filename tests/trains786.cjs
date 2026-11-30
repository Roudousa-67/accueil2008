'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/infrastructure778.cjs','utf8').match(/const extra=eval([\s\S]+?)const t=make/)[0].replace(/const t=make$/,'')+'\nextra;');extra.push('urban778.js','structures778.js');
const t=make({canvas:true,extraScripts:extra}),{w,run}=t,B=w.Structures778,C=w.City768;
(async()=>{
 const {loadImage}=require('@napi-rs/canvas');C.A.trains779.image=await loadImage(__dirname+'/../sources_assets/decor/infrastructure/trains779.webp');C.A.trains779.ready=true;
 const cv=w.document.createElement('canvas');cv.width=960;cv.height=480;const c=cv.getContext('2d');
 const api={c,W:960,TOP:0,BOT:480,d:0,scene:'campagne',night:false,worldQ:z=>50/(z+50),blockPoint:(z,k,h=0)=>{const q=50/(z+50);return [480+260*q*k,180+266*q-h*q];}};
 const stamps=[],old=C.stamp;C.stamp=(a,name,i,x,y,h,flip)=>{if(name==='trains779')stamps.push({i,flip,x});return old(a,name,i,x,y,h,flip);};
 for(const cc of ['fr','de','it'])for(const id of [91,92])for(const slope of [-.5,0,.5]){
  run(`geo47={cc:'${cc}',at:Date.now(),pos:{lat:48.58,lon:7.74}}`);const e={id,distance:85,kind:'rail',slope,tags:{highspeed:'yes'}};B.S.trains.clear();B.overpass({...api,t:0},e);let last=Infinity;
  for(const time of [1,3,5,7]){stamps.length=0;B.overpass({...api,t:time},e);assert.equal(B.S.train.direction,'right-to-left');assert(B.S.train.x<last,'position x décroissante pour tout id et pente');last=B.S.train.x;assert.equal(stamps.length,2,'avant et arrière dans la même image');assert.equal(stamps[1].i,stamps[0].i+1);assert(stamps[0].x<stamps[1].x);assert(stamps.every(s=>s.flip===false));assert(B.S.train.frontLights&&B.S.train.tailLights);}
 }
 assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK trains 7.86 : rame complète, deux cabines sans miroir, sens droite vers gauche indépendant du pays, id et pente');
})().catch(e=>{console.error(e);process.exitCode=1;});
