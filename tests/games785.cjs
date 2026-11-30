'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{make}=require('./regression.cjs');
const common=['perf725-core.js','car3d.js','app.js','v4.js','home5.js','v47.js','v710.js','v711.js','v712.js','v713.js','v718.js','lib/suncalc-1.9.0.js','v719.js','v720.js','v721.js','decor721.js','files721.js','v723.js','v725.js'];
const extra=[...fs.readFileSync(__dirname+'/../sources_assets/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]).filter(x=>!common.includes(x));
const t=make({canvas:true,extraScripts:extra}),{run,w}=t;
run("store.set('onboard760',1);curSpeed=()=>({v:0,src:'test'});act('gsub:memory');act('gm785:new:4')");
const m=w.Games751.G.memory;assert.equal(m.cards.length,8);const pairs=new Map();m.cards.forEach((v,i)=>pairs.set(v,[...(pairs.get(v)||[]),i]));
for(const pair of pairs.values()){for(const i of pair)w.act('gm785:card:'+i);}
assert.equal(m.matched.length,8);assert.equal(m.moves,4);assert.equal(run("store.get('memoryBest785:4')"),4);
w.act('gm785:card:0');assert.equal(m.moves,4,'carte déjà trouvée');w.act('gm785:new:6');assert.equal(w.Games751.G.memory.cards.length,12);
w.act('gsub:morpion');for(const i of [0,3,1,4,2])w.act('gx785:cell:'+i);
assert.equal(w.Games751.G.morpion.winner,'X');assert.equal(run("store.get('morpionScores785').X"),1);w.act('gx785:cell:8');assert.equal(run("store.get('morpionScores785').X"),1,'pas de score répété après victoire');
w.act('gx785:new');for(const i of [0,1,2,4,3,5,7,6,8])w.act('gx785:cell:'+i);assert(w.Games751.G.morpion.done);assert.equal(w.Games751.G.morpion.winner,'');assert.equal(run("store.get('morpionScores785').draw"),1);
run("curSpeed=()=>({v:50,src:'test'});act('gsub:memory')");assert(w.document.getElementById('screen').textContent.includes('pause'));const before=JSON.stringify(w.Games751.G.memory);w.act('gm785:new:8');assert.equal(JSON.stringify(w.Games751.G.memory),before);const old=w.Games751.G.morpion;w.act('gx785:new');assert.equal(w.Games751.G.morpion,old);
assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK jeux 7.85 : Memory terminé/record, Morpion victoire/égalité/scores, redémarrage et pause en roulant');
