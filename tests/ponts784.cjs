'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/infrastructure778.cjs','utf8').match(/const extra=eval([\s\S]+?)const t=make/)[0].replace(/const t=make$/,'')+'\nextra;');extra.push('urban778.js','structures778.js');
const t=make({canvas:true,extraScripts:extra}),{w}=t,B=w.Structures778;
const cv=w.document.createElement('canvas');cv.width=1600;cv.height=900;const c=cv.getContext('2d');
for(const scene of ['campagne','ville','foret','autoroute'])for(const material of ['concrete','steel','stone'])for(const distance of [350,85,12,-10])for(const slope of [-.5,0,.5]){
 const g=B.bridgeGeometry(scene,{material}),motorway=scene==='autoroute',bounds=motorway?[-.1,1.35]:[-1.2,1.2];
 assert(g.supports[0]+g.halfPier*1.9<bounds[0]);assert(g.supports[1]-g.halfPier*1.9>bounds[1]);
 c.clearRect(0,0,1600,900);const proj=(z,k,h=0)=>{const q=50/(z+50);return [800+260*q*k,300+450*q-h*q];};
 B.overpass({c,W:1600,TOP:0,BOT:900,d:0,scene,t:1,night:false,worldQ:z=>50/(z+50),blockPoint:proj,mp:proj},{id:1,distance,slope,kind:'road',tags:{material}});
 // La zone centrale à hauteur du véhicule reste ouverte, aussi en approche oblique.
 const center=motorway?.65:0,[x,y]=proj(distance,center,90),pixel=c.getImageData(Math.round(x),Math.round(y),1,1).data;
 assert(pixel[3]<100,`${scene} ${material} distance ${distance} pente ${slope}: ouverture centrale`);
}
assert.equal(t.errors.length,0);t.dom.window.close();console.log('OK ponts 7.84 : piles hors chaussée et ouverture centrale à 4 distances, 3 orientations et 4 scènes');
