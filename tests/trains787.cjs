'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const image=await loadImage(__dirname+'/../sources_assets/decor/infrastructure/trains787.svg'),c=createCanvas(1360,420).getContext('2d');c.drawImage(image,0,0);
 for(let model=0;model<3;model++){
  const roofs=[200,375,550,725,900,1075,1220].map(x=>{for(let y=25;y<42;y++)if(c.getImageData(x,model*140+y,1,1).data[3]>200)return y;});
  assert(roofs.every(y=>y===roofs[0]),'tous les toits alignés sur une seule droite');
  const feet=[71,99,179,199,296,316,354,374,1261,1289].map(x=>{for(let y=139;y>110;y--)if(c.getImageData(x,model*140+y,1,1).data[3]>200)return y;}).filter(Number.isFinite);
  assert(feet.length>6);assert(Math.max(...feet)-Math.min(...feet)<=1,'roues alignées');
  const front=c.getImageData(25,model*140+96,1,1).data,rear=c.getImageData(1335,model*140+96,1,1).data;
  assert(front[0]>220&&front[1]>220,'feu blanc à gauche');assert(rear[0]>rear[1]*2,'feu rouge à droite');
 }
 const source=fs.readFileSync(__dirname+'/../sources_assets/structures778.js','utf8');assert(!source.includes("C.stamp(a,'trains779'"));console.log('OK trains 7.87 : rames entières orthographiques, toits et roues alignés, feux avant/arrière corrects, anciens raccords retirés');
})().catch(e=>{console.error(e);process.exitCode=1;});
