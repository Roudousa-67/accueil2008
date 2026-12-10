/* Bâtiments illustrés en couches : scènes animées, pas une image de maquette figée.
   Les façades sont représentatives d'une région. Les monuments ont des positions réelles. */
(() => {
 'use strict';
 const RECT={architecture:[[65,3,388,509],[572,10,396,502],[1067,8,417,504],[5,585,513,422],[561,527,416,481],[1087,524,417,485]],monuments:[[104,25,577,962],[828,10,640,978]],trees:[[25,7,565,599],[654,8,568,598],[24,636,578,596],[736,630,415,603]],apartments:[[97,8,439,607],[724,18,443,600],[89,635,452,599],[696,633,496,603]]};
 RECT.rural=[[19, 110, 749, 383], [768, 145, 753, 347], [20, 620, 748, 339], [768, 608, 753, 354]];
 const LANDMARKS=[
  {id:'Q243',name:'Tour Eiffel',lat:48.858296,lon:2.294479,height:330,index:0},
  {id:'Q745460',name:'Cathédrale de Strasbourg',lat:48.581889,lon:7.751111,height:142,index:1},
 ];
 const A={architecture:{image:null,ready:false,night:null},monuments:{image:null,ready:false,night:null},trees:{image:null,ready:false,night:null},apartments:{image:null,ready:false,night:null}};
 A.rural={image:null,ready:false,night:null};
 const state={errors:[],drawn:[],profile:'central'};
 const on=()=>store.get('detail768',true)!==false;
 const coords=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180;
 const distance=(a,b)=>coords(a)&&coords(b)?hav(a.lat,a.lon,b.lat,b.lon)*1000:Infinity;
 const valid=(p=loc)=>coords(p)&&Number.isFinite(p.ts)&&Date.now()-p.ts>=0&&Date.now()-p.ts<15000&&Number.isFinite(p.acc)&&p.acc>=0&&p.acc<=60;
 const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function context(){
  const tt=window.TomTom767&&TomTom767.address();if(tt)return tt;
  if(!valid()||typeof geo47==='undefined'||!geo47||!coords(geo47.pos)||Date.now()-geo47.at<0||Date.now()-geo47.at>300000||distance(loc,geo47.pos)>2000)return {};
  return {...(typeof geoA==='undefined'?{}:geoA),cc:geo47.cc};
 }
 function profile(scene='ville'){
  if(!valid())return 'central';
  const a=context(),name=fold([a.city,a.dep,a.reg].join(' ')),cp=String(a.cp||''),cc=String(a.cc||'').toLowerCase();
  if((!cc||cc==='fr')&&(distance(loc,LANDMARKS[0])<9000||(/^75\d{3}$/.test(cp)&&/paris/.test(name))))return 'paris';
  if((!cc||cc==='fr')&&((/^(67|68)\d{3}$/.test(cp)&&loc.lon>6.8&&loc.lon<8.3)||distance(loc,LANDMARKS[1])<35000))return 'alsace';
  if(scene!=='ville'&&(/chamonix|haute.savoie|savoie|tirol|valais|graubunden/.test(name)||(['ch','at'].includes(cc)&&Number(loc.alt)>600)||Number(loc.alt)>900))return 'alpin';
  if(cc==='de')return /bayern|baden|wurttemberg/.test(name)?'germanSouth':'german';
  if(['es','it','gr','pt','mt','cy'].includes(cc)||((!cc||cc==='fr')&&/^(06|13|30|34|66|83|84)\d{3}$/.test(cp)))return 'med';
  if(['gb','ie','be','nl','dk'].includes(cc)||((!cc||cc==='fr')&&/^(59|62|80)\d{3}$/.test(cp)))return 'nord';
  return 'central';
 }
 function assetIndex(p,id,scene){
  const n=((id%10)+10)%10;
  if(p==='paris')return n===2||n===7?2:0;
  if(p==='alsace')return scene==='ville'&&n%4===2?2:1;
  if(p==='alpin')return n%5===2?2:3;
  if(p==='med')return n%5===2?2:4;
  if(p==='nord')return n%5===2?2:5;
  if(p==='german')return n%3===0?2:5;
  if(p==='germanSouth')return scene==='ville'?2:n%3===0?2:1;
  return scene==='ville'?2:n%3===0?1:n%3===1?4:5;
 }
 // Les immeubles s'intercalent dans la même rangée que les maisons. La sélection
 // reste stable pendant le défilement et ne change pas à chaque image.
 function frontageStyle(p,id){
  if(window.Regions777){const style=Regions777.style(id);if(style)return style;}
  const n=((id%12)+12)%12,v=.94+(n%4)*.035;
  let asset='architecture',index=assetIndex(p,id,'ville'),height=p==='paris'?395:p==='alsace'?315:335;
  if(A.apartments.ready){
   if(p==='paris'&&n%3===1){asset='apartments';index=0;height=405;}
   else if(p==='paris'&&n===8){asset='apartments';index=1;height=455;}
   else if(p==='alsace'&&n%3===2){asset='apartments';index=n%2?1:0;height=index===1?430:375;}
   else if(p==='med'&&n%3!==0){asset='apartments';index=n===7?1:3;height=index===1?430:355;}
   else if(p==='nord'&&n%3!==0){asset='apartments';index=n===7?1:2;height=index===1?430:365;}
   else if(p==='german'&&n%3!==0){asset='apartments';index=n%2?1:2;height=index===1?440:375;}
   else if(p==='germanSouth'){asset='apartments';index=n%3===0?1:3;height=index===1?430:375;}
   else if(p==='central'){asset='apartments';index=n%3===0?1:0;height=index===1?450:385;}
  }
  return {asset,index,height:height*v};
 }
 const spacing=()=>on()&&A.architecture.ready?(window.Regions777&&Regions777.on()?32:28):43;
 function source(name,night){
  const a=A[name];if(!a.ready)return null;if(!night)return a.image;
  if(!a.night){
   const cv=document.createElement('canvas');cv.width=a.image.naturalWidth||a.image.width;cv.height=a.image.naturalHeight||a.image.height;
   const c=cv.getContext('2d');if(!c)return a.image;c.drawImage(a.image,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='#10243bd0';c.fillRect(0,0,cv.width,cv.height);c.globalCompositeOperation='source-over';a.night=cv;
  }
  return a.night;
 }
 function registerAtlas(name,file,rects,models){
  if(A[name])throw Error('Atlas déjà enregistré');RECT[name]=rects;A[name]={image:null,ready:false,night:null};
  for(const m of models)if(coords(m)&&!LANDMARKS.some(x=>x.id===m.id))LANDMARKS.push({...m,asset:name});
  loadAtlas(name,file);
 }
 // 8.18 : une planche (6 Mo une fois décodée) n'est lue que la première fois qu'un dessin la demande
 // (lecture de « ready »), puis décodée hors de l'écran. Les autres suivent en tâche de fond après le démarrage.
 const PENDING=new Map();
 function loadAtlas(name,file){
  if(!A[name])A[name]={image:null,night:null};
  const a=A[name];let done=false,started=false;delete a.ready;
  const start=()=>{if(started)return;started=true;PENDING.delete(name);
   const im=new Image();a.image=im;const ok=()=>{done=true;if(window.RoadLoop725)RoadLoop725.invalidate();};im.decoding='async';
   im.onload=()=>{if(im.decode)im.decode().then(ok,ok);else ok();};
   im.onerror=()=>{state.errors.push('Dessins '+name+' indisponibles');};im.src='decor/'+file;};
  Object.defineProperty(a,'ready',{configurable:true,enumerable:true,get(){start();return done;},set(v){done=!!v;if(done){started=true;PENDING.delete(name);}}});
  Object.defineProperty(a,'loaded',{configurable:true,get(){return done;}});
  a.load=start;PENDING.set(name,start);
 }
 setTimeout(function next(){const f=PENDING.values().next().value;if(!f)return;if(document.hidden){setTimeout(next,15000);return;}f();setTimeout(next,5000);},30000);
 function stamp(api,name,index,x,base,height,flip=false,alpha=1,rotation=0){
  const im=source(name,api.night),r=RECT[name][index];if(!im||!r||height<2)return false;
  const width=height*r[2]/r[3];if(x+width/2< -10||x-width/2>api.W+10)return true;
  const c=api.c;c.save();c.globalAlpha*=alpha;c.translate(x,base);if(rotation)c.rotate(rotation);if(flip)c.scale(-1,1);
  c.drawImage(im,...r,-width/2,-height,width,height);c.restore();return true;
 }
 function building(api){
  if(!on()||!A.architecture.ready||!['ville','village','campagne','autoroute'].includes(api.scene)||!['house','farm','tower','mall'].includes(api.type))return false;
  const p=profile(api.scene),index=api.type==='mall'?2:assetIndex(p,api.id,api.scene),h=api.s*(api.type==='tower'?1.45:api.type==='mall'?.72:1.08);
  state.profile=p;
  if(api.type==='farm'&&A.rural.ready){const index=p==='alsace'||p==='germanSouth'?0:p==='med'?2:p==='alpin'?3:1,r=RECT.rural[index],height=api.s*1.45*r[3]/r[2],width=height*r[2]/r[3],q=Math.max(.03,(api.y-api.HZ)/(api.BOT-api.HZ)),point=api.scene==='autoroute'?api.mq:api.P;let x=api.x;if(point){const sg=x>=point(q,0).x?1:-1,edge=point(q,sg*1.55).x;x=sg>0?Math.max(x,edge+width/2+api.s*.05):Math.min(x,edge-width/2-api.s*.05);}return stamp(api,'rural',index,x,api.y,height,x>api.W/2);}
  if(api.type==='tower'&&A.apartments.ready)return stamp(api,'apartments',p==='nord'?2:p==='med'?3:1,api.x,api.y,h,api.x>api.W/2);
  if(window.Regions777&&Regions777.on()&&api.type==='house'){const r=Regions777.ref(Regions777.current());if(A[r.asset]?.ready)return stamp(api,r.asset,r.index,api.x,api.y,h,api.x>api.W/2);}
  return stamp(api,'architecture',index,api.x,api.y,h,api.x>api.W/2);
 }
 function tree(api){
  if(!on()||!A.trees.ready||api.bush||api.s<10)return false;
  const conifer=api.scene==='foret'&&Math.abs(api.id%2)===1,index=conifer?3:api.season==='hiver'?2:api.season==='automne'?1:0;
  const wind=typeof weather!=='undefined'&&weather&&Number(weather.wind)||0,amplitude=.004+Math.min(70,Math.max(0,wind))*.00032;
  return stamp(api,'trees',index,api.x,api.y,api.s*1.16,api.id%3===0,1,Math.sin(api.t*.8+api.id)*amplitude);
 }
 function frontage(api){
  if(!on()||!A.architecture.ready)return false;
  const q=api.worldQ(api.z);if(q<.085||q>2)return true;
  const p=profile('ville');let style=window.Regions777&&Regions777.style(api.id,Regions777.forLot(api))||frontageStyle(p,api.id);if(window.Urban780&&api.scene==='ville')style=Urban780.decorate(style,api.id);const h=style.height*q;
  if(window.Places770&&Places770.bankSide(api.sg))return true;
  if(style.regional&&window.HouseVolume775)return HouseVolume775.draw({...api,regionProfile:style.regionProfile,heightScale:1.3},{family:style.family,ref:{asset:style.asset,index:style.index},joined:true});
  if(window.Places770&&store.get('joined770',true)!==false)return joinedFrontage(api,style);
  const width=h*RECT[style.asset][style.index][2]/RECT[style.asset][style.index][3],foot=api.P(q,api.sg*1.53);
  const x=foot.x+api.sg*width*.50;
  // Les façades sont illustratives : laisser une trouée dans les tout derniers
  // pâtés de maisons pour ne pas cacher systématiquement le monument de l'horizon.
  if(q<.34&&state.drawn.some(m=>x+width/2>m.x-m.width*.65&&x-width/2<m.x+m.width*.65))return true;
  state.profile=p;return stamp(api,style.asset,style.index,x,foot.y,h,api.sg>0);
 }
 // Une façade suit la profondeur de la rue : son extrémité rejoint exactement
 // le départ de la suivante. Les quads gardent la chaussée et le trottoir libres.
 function frontageQuad(api,style){
  let end=api.z+spacing();if(api.z<100&&end>100)end=100;
  const q0=api.worldQ(api.z),q1=api.worldQ(end),a=api.P(q0,api.sg*1.53),b=api.P(q1,api.sg*1.53);
  const near=[{x:a.x,y:a.y-style.height*q0},a],far=[{x:b.x,y:b.y-style.height*q1},b];
  return api.sg<0?[near[0],far[0],far[1],near[1]]:[far[0],near[0],near[1],far[1]];
 }
 function textureQuad(c,im,r,quad,bands=4){
  // Deux triangles affines par bande. Quatre bandes limitent la déformation
  // perspective sans transformer le widget en moteur 3D lourd.
  const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
  bands=Math.max(1,Math.min(4,Math.round(bands)||4));
  function tri(points,a,b,d,e,tx,ty,sx,sw){
   c.save();c.beginPath();c.moveTo(points[0].x,points[0].y);c.lineTo(points[1].x,points[1].y);c.lineTo(points[2].x,points[2].y);c.closePath();c.clip();
   c.transform(a,b,d,e,tx,ty);c.drawImage(im,sx,r[1],sw,r[3],0,0,sw,r[3]);c.restore();
  }
  for(let i=0;i<bands;i++){
   const u=i/bands,v=(i+1)/bands,tl=mix(quad[0],quad[1],u),tr=mix(quad[0],quad[1],v),bl=mix(quad[3],quad[2],u),br=mix(quad[3],quad[2],v),sw=r[2]/bands,sh=r[3],sx=r[0]+r[2]*u;
   tri([tl,tr,bl],(tr.x-tl.x)/sw,(tr.y-tl.y)/sw,(bl.x-tl.x)/sh,(bl.y-tl.y)/sh,tl.x,tl.y,sx,sw);
   const a=(br.x-bl.x)/sw,b=(br.y-bl.y)/sw,d=(br.x-tr.x)/sh,e=(br.y-tr.y)/sh;
   tri([tr,br,bl],a,b,d,e,bl.x-d*sh,bl.y-e*sh,sx,sw);
  }
 }
 function joinedFrontage(api,style){
  const im=source(style.asset,api.night);if(!im)return false;
  const quad=frontageQuad(api,style);if(Math.max(...quad.map(p=>p.x))<0||Math.min(...quad.map(p=>p.x))>api.W)return true;
  const c=api.c,body=quad.map((p,i)=>i<2?{x:p.x,y:p.y+(quad[3-i].y-p.y)*.27}:p);
  c.save();c.fillStyle=api.night?'#28313c':profile('ville')==='alsace'?'#c7b39e':'#c7bdae';c.beginPath();body.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill();
  textureQuad(c,im,RECT[style.asset][style.index],quad);c.restore();
  // Le retour perpendiculaire donne du volume au pâté de maisons. Il partage
  // son arête intérieure avec le mur mitoyen et remplit le côté extérieur.
  const q=api.worldQ(api.z),foot=api.P(q,api.sg*1.53),h=style.height*q,r=RECT[style.asset][style.index],width=h*r[2]/r[3],x=foot.x+api.sg*width/2;
  c.save();c.fillStyle=api.night?'#28313c':'#bfb5a5';c.fillRect(Math.min(foot.x,foot.x+api.sg*width),foot.y-h*.73,width,h*.73);c.restore();
  stamp(api,style.asset,style.index,x,foot.y,h,api.sg>0);state.profile=profile('ville');return true;
 }
 function backdrop(api){
  if(!on()||!A.architecture.ready)return false;
  const p=profile(api.scene);for(let i=0;i<29;i++){
   const x=i*36-28;if(x>380&&x<530)continue;
   const style=frontageStyle(p,i);
   stamp(api,style.asset,style.index,x,api.HZ+7,38+(i%4)*9,i>14,.58);
  }
  return true;
 }
 function bearing(a,b){const rad=Math.PI/180,x=Math.sin((b.lon-a.lon)*rad)*Math.cos(b.lat*rad),y=Math.cos(a.lat*rad)*Math.sin(b.lat*rad)-Math.sin(a.lat*rad)*Math.cos(b.lat*rad)*Math.cos((b.lon-a.lon)*rad);return (Math.atan2(x,y)/rad+360)%360;}
 let lastHeading=null;
 function heading(){
  if(!valid())return null;
  if(Number.isFinite(loc.brg)&&loc.brg>=0&&loc.brg<360&&(loc.spd||0)>=1){lastHeading={value:loc.brg,pos:{...loc},at:Date.now()};return loc.brg;}
  return lastHeading&&Date.now()-lastHeading.at>=0&&Date.now()-lastHeading.at<120000&&distance(loc,lastHeading.pos)<60?lastHeading.value:null;
 }
 function project(m,api){
  if(!valid())return null;const h=heading();if(h===null)return null;
  const d=distance(loc,m);if(d<60||d>30000)return null;
  const rel=((bearing(loc,m)-h+540)%360)-180;if(Math.abs(rel)>50)return null;
  // Le point de fuite du moteur est à 46 % de la largeur, comme la chaussée.
  const x=api.W*.46+Math.tan(rel*Math.PI/180)*api.W*.48,base=api.HZ+Math.min(10,2+5000/(d+1000)),height=Math.min(100,base-api.TOP-8,(m.visualHeight||m.height||60)*850/(d+1200));if(height<2.5)return null;
  const r=RECT[m.asset||'monuments']&&RECT[m.asset||'monuments'][m.index],aspect=r?r[2]/r[3]:m.aspect||.8;
  const adjusted=Math.min(height,api.W*.36/aspect),width=adjusted*aspect;
  return {x,base,height:adjusted,width,d,rel};
 }
 function horizon(api){
  state.drawn=[];if(!on()||store.get('on_monu766',true)===false||store.get('visitHorizon774',true)===false||!['ville','village','campagne','autoroute'].includes(api.scene))return;
  for(const m of LANDMARKS){const asset=m.asset||'monuments';if(!A[asset])continue;const p=project(m,api);if(!p||!A[asset].ready)continue;
   const fog=window.Weather738&&Weather738.info().fog||0,alpha=Math.max(.18,Math.min(.94,.98-p.d/35000)-fog*.6);
   if(stamp(api,asset,m.index,p.x,p.base,p.height,false,alpha))state.drawn.push({id:m.id,name:m.name,alpha,...p});
  }
 }
 function represents(m){return on()&&LANDMARKS.some(x=>(x.id===m.wikidata||distance(x,m)<120)&&A[x.asset||'monuments'].ready);}
 // Le panneau reste un élément du canevas, mais prend la place réellement occupée
 // par la météo en compte. Une marge de huit pixels le sépare des informations.
 function town(cv){
  let y=.46;
  if(cv&&cv.clientHeight){const box=cv.getBoundingClientRect(),wx=cv.parentNode&&cv.parentNode.querySelector('.roadWeather728');
   if(wx&&wx.getBoundingClientRect().height){const r=wx.getBoundingClientRect();y=Math.max(y,(r.bottom-box.top+8)/cv.clientHeight);}
  }
  return {x:1-.32-16/960,y:Math.min(.63,y),w:.32,h:.12};
 }
 window.RoadLayout768={town};
 loadAtlas('rural','rural773.webp');
 Decor766.building(building);Decor766.frontage(frontage,spacing);Decor766.backdrop(backdrop);Decor766.tree(tree);Decor766.horizon(horizon);
 for(const name of ['architecture','monuments','trees','apartments']){
  loadAtlas(name,name+(name==='apartments'?'769':'768')+'.webp');
 }
 const category=SETCATS.find(c=>c[0]==='Widgets'),row=category&&category[1].find(s=>s[0]==='Vue voiture et route');
 if(row){const before=row[1];row[1]=p=>before(p)+setRow(p,'Bâtiments détaillés','Maisons et immeubles illustrés selon la région, rues plus denses et modèles reconnaissables pour la tour Eiffel et la cathédrale de Strasbourg. Un monument apparaît à proximité, dans sa direction réelle.',chipBtn(p,'city768:on','Activés',on())+chipBtn(p,'city768:off','Désactivés',!on()));}
 const act0=window.act;window.act=function(a){if(a==='city768:on'||a==='city768:off'){store.set('detail768',a==='city768:on');render();RoadLoop725.invalidate();return;}return act0.apply(this,arguments);};
 window.City768={A,RECT,LANDMARKS,state,on,valid,context,profile,assetIndex,frontageStyle,frontageQuad,textureQuad,spacing,stamp,building,tree,frontage,backdrop,bearing,heading,project,horizon,represents,registerAtlas};
})();
