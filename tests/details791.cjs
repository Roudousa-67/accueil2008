const fs=require('node:fs'),assert=require('node:assert/strict'),{make}=require('./regression.cjs');
const common=['perf725-core.js','car3d.js','app.js','v4.js','home5.js','v47.js','v710.js','v711.js','v712.js','v713.js','v718.js','lib/suncalc-1.9.0.js','v719.js','v720.js','v721.js','decor721.js','files721.js','v723.js','v725.js'];
const extra=[...fs.readFileSync(__dirname+'/../sources_assets/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]).filter(x=>!common.includes(x));
const t=make({canvas:true,extraScripts:extra}),{run,w}=t,D=w.Driver728,R=w.Roadside790,F=w.Detail791,I=w.Works791;
const p=(x,y)=>({lat:48.58+y/111320,lon:7.74+x/(111320*Math.cos(48.58*Math.PI/180))});
const roads=[{id:1,tags:{highway:'motorway'},geometry:[p(0,-100),p(0,70)]},{id:2,tags:{highway:'motorway'},geometry:[p(0,70),p(0,600)]},{id:3,tags:{highway:'motorway_link',oneway:'yes'},geometry:[p(0,70),p(9,88),p(30,115),p(75,150)]},{id:4,tags:{highway:'secondary',bridge:'yes',layer:'1'},geometry:[p(-90,140),p(90,140)]}];
w.__roads=roads;run("store.set('driver728On',true);store.set('driver728Source','gps');loc={lat:48.58,lon:7.74,acc:3,brg:0,spd:8,ts:Date.now()};Road723.cache=__roads;Road723.at=Date.now();Road723.pos={...loc};Road723.match=__roads[0]");
assert(D.connectedGeometry(roads[0],0).at(-1).lat>p(0,500).lat,'la voie principale continue au-delà de la bretelle');
const path=D.geoPath(D.connectedGeometry(roads[0],0),'main'),a={path,s:100,scene:'autoroute',kind:'gps'};
let net=I.network(a);assert.equal(net.ramps.length,1);assert.equal(net.crossings.length,1);const j=net.ramps[0].joins[0];assert.equal(j.side,1);assert(I.guardOpen(net,j.s,2.4),'ouverture du rail au droit de la sortie');assert(!I.guardOpen(net,j.s+20,2.4),'glissière reprise après la sortie');assert(!I.guardOpen(net,j.s,-13.6),'chaussée opposée protégée');
const sameLevel=roads.map(x=>({...x,tags:{...x.tags}}));sameLevel[3].tags.layer='0';w.__same=sameLevel;run('Road723.cache=__same');assert.equal(I.network({...a,path:{...path,id:"same"}}).crossings.length,0,'pas de pont à un croisement au même niveau');
const bridgeRoad={id:9,tags:{highway:'secondary',bridge:'yes',layer:'1'},geometry:[p(0,-20),p(0,80)]};w.__bridge=[bridgeRoad];run('Road723.cache=__bridge;Road723.match=__bridge[0]');const over=D.geoPath(bridgeRoad.geometry,'over');const on=I.network({...a,path:over,scene:'campagne'});assert.equal(on.decks.length,1);assert.equal(on.crossings.length,0,'sur le pont, pas en dessous');
run('loc.ts=Date.now()-40000');assert.equal(I.network(a).ramps.length,0,'pas de sortie présentée comme réelle sans GPS frais');run('loc.ts=Date.now()');
const straight=D.makePath([{x:0,y:-100},{x:0,y:600}],'country');
const country=R.layout({path:straight,s:100,scene:'campagne',ring:null});
for(const o of country.filter(x=>['tree','shrub','building'].includes(x.type)))assert(Math.abs(o.k)+o.width/2<=16||Math.abs(o.k)-o.width/2>=60,'aucun arbre ni ferme au milieu des cultures');
for(const kind of ['tractor','scarecrow','flock'])assert(country.some(o=>o.type===kind),kind);
const forest=R.layout({path:straight,s:100,scene:'foret',ring:null});
for(const kind of ['logs','rock','cliff'])assert(forest.some(o=>o.type===kind),kind);assert(forest.filter(o=>o.type==='tree').length>country.filter(o=>o.type==='tree').length*2,'lisière vraiment plus dense');assert(forest.filter(o=>o.type==='tree').some(o=>Math.abs(o.k)<12));
for(const [season,height] of [['printemps',.28],['ete',1],['automne',.14],['hiver',0]]){w.__season=season;run("store.set('season730',__season)");assert.equal(F.crop(0).height,height);assert.equal(F.crop(0).birds,['ete','automne'].includes(season));}
const cv=w.document.querySelector('canvas[data-road]');Object.defineProperty(cv,'clientWidth',{value:960});Object.defineProperty(cv,'clientHeight',{value:480});
w.__roads=roads;run('Road723.cache=__roads;Road723.match=__roads[0];Road723.at=Date.now();loc.ts=Date.now()');
for(const scene of ['ville','village','campagne','foret','autoroute'])for(const night of [false,true]){w.__scene=scene;w.__night=night;run("window.roadScene=()=>__scene;roadKind=()=>({night:__night,wx:'soleil'})");D.draw(cv,4,0,29);assert.equal(cv.dataset.driverFallback,'0');assert(F.lastBuildings.every(b=>b.vertical),'murs verticaux');}
assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK 7.91 : bretelle et rails, pont dessus/dessous, niveaux, champs libres, cultures saisonnières, forêt dense et murs verticaux');
