const fs=require('node:fs');
const p=(x,y)=>({lat:48.58+y/111320,lon:7.74+x/(111320*Math.cos(48.58*Math.PI/180))});
const way=(id,xy,tags={})=>({id,tags:{highway:'residential',...tags},geometry:xy.map(([x,y])=>p(x,y))});
const roads=[
 way(1,[[0,-100],[0,0],[0,50],[0,100],[0,120],[0,150],[0,220],[0,290]],{highway:'secondary',width:'6.4'}),
 way(2,[[0,50],[35,50],[65,65],[120,65]],{highway:'living_street',width:'3.4'}),
 way(3,[[0,50],[-45,50],[-70,80],[-120,80]],{highway:'living_street',width:'3.2'}),
 way(4,[[65,-60],[65,20],[65,65],[65,120],[65,150],[65,210]],{width:'4.8'}),
 way(5,[[-110,150],[-45,150],[0,150],[65,150],[130,150]],{width:'5.2'}),
 way(6,[[-45,-40],[-45,50],[-45,110],[-45,120],[-45,150],[-45,210]],{width:'4.8'}),
 way(7,[[35,50],[35,95],[20,110],[-45,110]],{highway:'service',service:'alley',width:'2.8'}),
 way(8,[[65,20],[100,20],[100,38]],{highway:'service',access:'private',service:'driveway',width:'2.8'}),
 {id:30,tags:{railway:'rail'},geometry:[[-150,120],[-45,120],[0,120],[65,120],[150,120]].map(([x,y])=>p(x,y))},
 {id:31,tags:{railway:'level_crossing'},...p(0,120)},
 {id:32,tags:{highway:'crossing'},...p(0,42)},
 {id:33,tags:{highway:'crossing'},...p(65,140)},
 way(40,[[-100,220],[100,220]],{highway:'secondary',bridge:'yes',layer:'1'})
];
const common=['perf725-core.js','car3d.js','app.js','v4.js','home5.js','v47.js','v710.js','v711.js','v712.js','v713.js','v718.js','lib/suncalc-1.9.0.js','v719.js','v720.js','v721.js','decor721.js','files721.js','v723.js','v725.js'];
const extras=()=>[...fs.readFileSync(__dirname+'/../sources_assets/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]).filter(x=>!common.includes(x));
function setup(t){const {w,run}=t;w.__roads=roads;run("store.set('driver728On',true);store.set('driver728Source','gps');store.set('season730','ete');window.roadScene=()=> 'ville';roadKind=()=>({night:false,wx:'soleil'});weather={c:0,day:1,t:18,hours:[],days:[],wind:0};Road723.cache=__roads;Road723.at=Date.now();Road723.match=__roads[0];loc={lat:48.58,lon:7.74,acc:3,brg:0,spd:5,ts:Date.now()};Road723.pos={...loc}");
 const cv=w.document.querySelector('canvas[data-road]');Object.defineProperty(cv,'clientWidth',{value:960});Object.defineProperty(cv,'clientHeight',{value:480});return cv;}
module.exports={p,way,roads,extras,setup};
