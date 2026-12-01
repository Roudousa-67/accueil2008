const assert=require('node:assert/strict'),{make}=require('./regression.cjs');
const t=make({canvas:true,extraScripts:['decors726.js','driver728.js','near728.js','v728.js']}),{run,w}=t,D=w.Driver728;
const p=(x,y)=>({lat:48.58+y/111320,lon:7.74+x/(111320*Math.cos(48.58*Math.PI/180))});
// L'anneau commence à l'est, l'entrée se trouve sur un sommet intérieur de la liste.
const g=Array.from({length:65},(_,i)=>p(22*Math.cos(i/64*Math.PI*2),55+22*Math.sin(i/64*Math.PI*2)));g[64]=g[0];
const ring={id:2,tags:{highway:'residential',junction:'roundabout'},geometry:g},entry={id:1,tags:{highway:'residential'},geometry:[p(0,-100),p(0,33)]},exit={id:3,tags:{highway:'residential'},geometry:[p(22,55),p(110,55)]};w.__roads=[entry,ring,exit];
run("loc={lat:48.58,lon:7.74,acc:3,brg:0,spd:5,ts:Date.now()};Road723.cache=__roads;Road723.at=Date.now();Road723.pos={...loc};Road723.match=__roads[0]");
const joined=D.connectedGeometry(entry,0);assert(joined.length>60,'approche raccordée au rond-point sur un sommet intermédiaire');assert(Math.abs(joined.at(-1).lat-p(0,33).lat)<1e-8);
const cv=w.document.querySelector('canvas[data-road]');Object.defineProperty(cv,'clientWidth',{value:960});Object.defineProperty(cv,'clientHeight',{value:480});
for(const theta of [-Math.PI/2,0,Math.PI/2,Math.PI]){
 w.__p=p(22*Math.cos(theta),55+22*Math.sin(theta));const heading=(Math.atan2(-Math.sin(theta),Math.cos(theta))*180/Math.PI+360)%360;
 run(`loc={...__p,ts:Date.now(),acc:3,spd:5,brg:${heading}};Road723.match=__roads[1]`);w.RoadDecor721.draw(cv,1,0,18);
 assert.equal(cv.dataset.driverFallback,'0');assert.equal(D.lastRoundabout.id,2);assert(Math.abs(D.lastRoundabout.egoRadius-22)<.2,'la voiture suit la couronne et ne coupe pas par le centre');assert.equal(D.lastRoundabout.branches,2);assert(Math.abs(cv.driverYaw789)<=20);
}
const parts=Array.from({length:4},(_,i)=>({id:20+i,tags:{highway:'residential',junction:'roundabout'},geometry:g.slice(i*16,i*16+17)}));w.__split=[entry,exit,...parts];w.__point=p(0,77);run("Road723.cache=__split;Road723.at=Date.now();Road723.match=__split[3];loc={...__point,ts:Date.now(),acc:3,brg:270,spd:5}");
assert.equal(D.mappedRings().length,1);assert.equal(D.mappedRings()[0].ids.length,4);assert(D.connectedGeometry(entry,0).length>60);w.RoadDecor721.draw(cv,1.5,0,18);assert(Math.abs(D.lastRoundabout.egoRadius-22)<.2);assert.equal(D.lastRoundabout.branches,2,'les morceaux de l’anneau ne sont pas des sorties');
run('loc.ts=Date.now()-40000');assert(D.sample(2).fallback,'pas de fausse trajectoire sans GPS frais');w.RoadDecor721.draw(cv,2,0,18);assert.equal(D.lastRoundabout,null);assert.equal(cv.dataset.driverRoundabout,'');assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK rond-point en perspective : raccord interne, 4 positions sur la couronne, branches et GPS périmé');
