const assert=require('node:assert/strict'),fs=require('node:fs'),{make}=require('./regression.cjs');
const common=['perf725-core.js','car3d.js','app.js','v4.js','home5.js','v47.js','v710.js','v711.js','v712.js','v713.js','v718.js','lib/suncalc-1.9.0.js','v719.js','v720.js','v721.js','decor721.js','files721.js','v723.js','v725.js'];
const extra=[...fs.readFileSync(__dirname+'/../sources_assets/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]).filter(x=>!common.includes(x));
const t=make({canvas:true,extraScripts:extra}),{w,run}=t,R=w.Roadside790,D=w.Driver728;
const path=D.makePath([{x:0,y:-100},{x:0,y:600}],'straight');
const base={path,s:100,scene:'ville',ring:null};
const city=R.layout(base);assert.strictEqual(R.layout(base),city,'les lots ne sont pas reconstruits à chaque image');
for(const side of [-1,1])assert(city.some(o=>Math.sign(o.k)===side&&o.type==='building'));
for(const type of ['service','tree','lamp','person','bench','planter','parking'])assert(city.some(o=>o.type===type),type);
assert(new Set(city.filter(o=>o.type==='building').map(o=>o.height)).size>5,'petites maisons et tours variées');
const identity=city.map(o=>[o.id,o.type,o.p.x,o.p.y]);assert.deepEqual(R.layout({...base,s:110}).map(o=>[o.id,o.type,o.p.x,o.p.y]),identity,'pas de déplacement du décor avec la voiture');
const ring={id:2,radius:22,center:{x:0,y:55},branches:[{points:[{x:22,y:55},{x:150,y:55}]}]};
for(const o of R.layout({...base,ring})){
 assert(Math.hypot(o.p.x,o.p.y-55)>=22+o.radius+4,'ni bâtiment ni arbre sur la couronne');
 const bx=Math.max(22,Math.min(150,o.p.x));assert(Math.hypot(o.p.x-bx,o.p.y-55)>o.radius+2.4,'sortie dégagée');
}
const curve=D.makePath(Array.from({length:81},(_,i)=>({x:35*Math.cos(i/80*Math.PI),y:35*Math.sin(i/80*Math.PI)})),'hairpin');
for(const o of R.layout({...base,path:curve,s:0}))assert(D.nearest(curve,o.p).distance>=o.radius+2.4,'ne pas déborder sur le retour d’un virage');
const loop=Array.from({length:65},(_,i)=>({x:60*Math.cos(i/64*Math.PI*2),y:60*Math.sin(i/64*Math.PI*2)}));const twice=D.makePath(loop.concat(loop.slice(1)),'twice');
assert(R.layout({...base,path:twice,s:200}).every(o=>o.v<twice.total/2+15),'pas de deuxième rangée superposée au tour suivant');
run("store.set('urban780',false)");assert(!R.layout(base).some(o=>o.type==='service'));run("store.set('urban780',true)");
const cv=w.document.querySelector('canvas[data-road]');Object.defineProperty(cv,'clientWidth',{value:960});Object.defineProperty(cv,'clientHeight',{value:480});
const p=(x,y)=>({lat:48.58+y/111320,lon:7.74+x/(111320*Math.cos(48.58*Math.PI/180))});w.__roads=[{id:7,tags:{highway:'residential'},geometry:[p(0,-100),p(0,600)]}];
run("store.set('driver728On',true);store.set('driver728Source','gps');loc={lat:48.58,lon:7.74,acc:3,brg:0,spd:5,ts:Date.now()};Road723.cache=__roads;Road723.at=Date.now();Road723.pos={...loc};Road723.match=__roads[0]");
for(const scene of ['ville','village','campagne','foret','autoroute'])for(const night of [false,true]){
 w.__scene=scene;w.__night=night;run("window.roadScene=()=>__scene;roadKind=()=>({night:__night,wx:'soleil'})");D.draw(cv,1,0,18);
 assert.equal(cv.dataset.driverFallback,'0');assert.equal(R.last.scene,scene);assert(R.last.count>=15,scene+' est peuplé');
 if(!['ville','village'].includes(scene))assert(!R.last.types.includes('person'),'pas de piétons sur autoroute');
}
run('loc.ts=Date.now()-40000');D.draw(cv,2,0,18);assert.equal(cv.dataset.driverFallback,'1','repli si le GPS est périmé');
assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK décors GPS : 5 contextes jour/nuit, stabilité, variété et dégagement des voies et sorties');
