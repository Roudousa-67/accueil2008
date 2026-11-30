/* Villages européens : familles architecturales et services illustratifs, sans reconstruction cadastrale. */
(() => {
 'use strict';
 const C=City768,S={drawn:[],landmark:null},enabled=()=>store.get('village774',true)!==false;
 const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function family(api){
  if(window.Regions777&&Regions777.on())return (api?Regions777.forLot(api):Regions777.current()).family;
  const a=C.context(),cc=String(a.cc||'').toLowerCase(),n=fold([a.city,a.reg,a.dep].join(' ')),cp=String(a.cp||'');
  if(C.profile('village')==='alsace'||/alsace|normandie|baden|bayern|franken|hessen/.test(n))return 'timber';
  if(C.profile('village')==='alpin')return 'alpine';
  if(['gr','cy'].includes(cc))return 'white';
  if(['es','it','pt','mt','hr','me','al'].includes(cc)||cc==='fr'&&/^(06|13|30|34|66|83|84)/.test(cp))return 'med';
  if(['se','no','fi','is','ee'].includes(cc))return 'nordic';
  if(['be','nl','dk'].includes(cc)||cc==='fr'&&/^(59|62|80)/.test(cp)||/schleswig|hamburg|bremen|brandenburg/.test(n))return 'brick';
  if(['gb','ie'].includes(cc)||cc==='fr'&&(/bretagne|bourgogne|auvergne|perigord|limousin/.test(n)||/^(22|29|35|56|21|63|24)/.test(cp)))return 'stone';
  if(['ch','at','li'].includes(cc))return 'alpine';
  return 'central';
 }
 const HOUSE={timber:1,stone:2,med:4,alpine:3,brick:5,nordic:3,white:2,central:2},COL={timber:0,stone:1,med:2,alpine:3,brick:1,nordic:3,white:2,central:1};
 const houseRef=(f,api)=>window.Regions777&&Regions777.houseRef(f,api)||(['stone','nordic','white','central'].includes(f)?{asset:'houses774',index:['stone','nordic','white','central'].indexOf(f)}:{asset:'architecture',index:HOUSE[f]});
 const words={fr:['BOULANGERIE','ÉCOLE','MAIRIE'],de:['BÄCKEREI','SCHULE','RATHAUS'],at:['BÄCKEREI','SCHULE','GEMEINDE'],gb:['BAKERY','SCHOOL','TOWN HALL'],ie:['BAKERY','SCHOOL','TOWN HALL'],es:['PANADERÍA','ESCUELA','AYUNTAMIENTO'],it:['PANIFICIO','SCUOLA','MUNICIPIO'],pt:['PADARIA','ESCOLA','CÂMARA'],nl:['BAKKERIJ','SCHOOL','GEMEENTEHUIS'],be:['BOULANGERIE','ÉCOLE','MAISON COMMUNALE'],pl:['PIEKARNIA','SZKOŁA','URZĄD'],cz:['PEKÁRNA','ŠKOLA','RADNICE'],sk:['PEKÁREŇ','ŠKOLA','RADNICA'],se:['BAGERI','SKOLA','KOMMUNHUS'],no:['BAKERI','SKOLE','RÅDHUS'],dk:['BAGERI','SKOLE','RÅDHUS'],fi:['LEIPOMO','KOULU','KUNNANTALO'],ro:['BRUTĂRIE','ȘCOALĂ','PRIMĂRIE'],hu:['PÉKSÉG','ISKOLA','VÁROSHÁZA']};
 const label=role=>(words[String(C.context().cc||'').toLowerCase()]||words.fr)[{bakery:0,school:1,town:2}[role]??0];
 function plate(api,x,y,w,text){const {c}=api;c.save();c.fillStyle=api.night?'#173342':'#e8e1c9';c.fillRect(x-w/2,y-w*.13,w,w*.23);c.fillStyle=api.night?'#e3e2cf':'#294653';c.font='bold '+Math.max(12,w*.12)+'px Inter,Arial,sans-serif';c.textAlign='center';c.fillText(text,x,y+w*.025,w*.94);c.restore();}
 function publicBuilding(api){
  if(!enabled()||!C.on()||!['village','ville'].includes(api.scene)||!['bakery','school','town'].includes(api.role)||!C.A.public774?.ready)return false;
  const f=family(api),row={bakery:0,school:1,town:2}[api.role],idx=row*4+COL[f],r=C.RECT.public774[idx],height=api.s*(api.role==='school'?2.05:1.85),width=height*r[2]/r[3];
  let x=api.x;const q=Math.max(.02,(api.y-api.HZ)/(api.BOT-api.HZ)),sg=x>=api.P(q,0).x?1:-1,edge=api.P(q,sg*1.64).x;x=api.role==='school'?(sg>0?Math.max(x,edge+width/2):Math.min(x,edge-width/2)):edge+sg*width/2;
  // Brique et bois du nord conservent leur façade locale, avec les signes du service.
  if(['brick','nordic','white'].includes(f)||window.Regions777&&Regions777.on()&&Regions777.forLot(api).custom){const ref=houseRef(f,api);C.stamp(api,ref.asset,ref.index,x,api.y,height,sg>0);}else C.stamp(api,'public774',idx,x,api.y,height,sg>0);
  plate(api,x,api.y-height*.25,width*.88,label(api.role));
  if(api.role==='town'){const xx=x+width*.28,y=api.y-height*.58;api.line([[xx,y],[xx,y+height*.4]],'#899a9b',Math.max(.7,api.s*.015));const palette={fr:['#2854a1','#f7f5ed','#c64e43'],de:['#2d3031','#b64039','#dbb44c'],it:['#417958','#f7f5ed','#c64e43'],be:['#2d3031','#dbb44c','#c64e43'],nl:['#b64039','#f7f5ed','#2854a1'],at:['#b64039','#f7f5ed','#b64039'],ie:['#417958','#f7f5ed','#dc994a'],pl:['#f7f5ed','#b64039']},cc=String(C.context().cc||'').toLowerCase(),colours=palette[cc];if(colours){const vertical=['fr','it','be','ie'].includes(cc);colours.forEach((col,i)=>api.rect(xx+(vertical?i*api.s*.16/colours.length:0),y+(vertical?0:i*api.s*.1/colours.length),api.s*.16/(vertical?colours.length:1),api.s*.1/(vertical?1:colours.length),col));}}
  S.drawn.push({role:api.role,family:f,index:idx,x,y:api.y,width,height});return true;
 }
 function fence(api,z0,z1,k,kind='mesh'){
  const q=api.worldQ(z0),colour=api.night?'#657b76':kind==='stone'?'#b7ad97':kind==='wood'?'#998064':'#78958b',height=kind==='stone'?17:25;
  const p=(z,h)=>api.blockPoint(z,k,h);api.line([p(z0,height),p(z1,height)],colour,Math.max(.7,q*2));api.line([p(z0,5),p(z1,5)],colour,Math.max(.5,q));
  for(let z=z0;z<=z1;z+=kind==='wood'?2:4)api.line([p(z,0),p(z,height)],colour,Math.max(.5,api.worldQ(z)*(kind==='stone'?5:kind==='wood'?2:1.2)));
  if(kind==='mesh')for(let z=z0;z+4<=z1;z+=4){api.line([p(z,5),api.blockPoint(z+4,k,height)],colour,Math.max(.4,q*.6));api.line([p(z,height),api.blockPoint(z+4,k,5)],colour,Math.max(.4,q*.6));}
 }
 function quad(api,z0,z1,k0,k1,color){api.poly([[z0,k0],[z1,k0],[z1,k1],[z0,k1]].map(([z,k])=>api.blockPoint(z,k)),color);}
 function joinedQuad(api,height){const a=api.blockPoint(api.z,api.sg*1.64),b=api.blockPoint(api.z+32,api.sg*1.64),q0=api.worldQ(api.z),q1=api.worldQ(api.z+32),near=[{x:a[0],y:a[1]-height*q0},{x:a[0],y:a[1]}],far=[{x:b[0],y:b[1]-height*q1},{x:b[0],y:b[1]}];return api.sg<0?[near[0],far[0],far[1],near[1]]:[far[0],near[0],near[1],far[1]];}
 function house(api,joined){
  if(window.HouseVolume775&&HouseVolume775.draw(api,{family:family(api),ref:houseRef(family(api),api),joined})){if(!joined)fence(api,api.z,api.z+28,api.sg*1.72,['stone','med'].includes(family())?'stone':['alpine','nordic'].includes(family())?'wood':'mesh');return true;}
  const f=family(api),ref=houseRef(family(api),api),idx=ref.index,q=api.worldQ(api.z),height=(f==='timber'?310:f==='alpine'||f==='nordic'?260:280),a=C.A[ref.asset];if(!a.ready)return false;
  if(joined){const quad=joinedQuad(api,height);if(api.night&&!a.night)C.stamp(api,ref.asset,idx,-10000,0,30);const im=api.night?a.night:a.image;if(!im)return false;const body=quad.map((p,i)=>i<2?{x:p.x,y:p.y+(quad[3-i].y-p.y)*.29}:p);api.c.save();api.c.fillStyle=api.night?'#35404a':f==='timber'?'#d0b69e':f==='brick'?'#a77c66':f==='white'?'#f1eee4':'#bdb5a2';api.c.beginPath();body.forEach((p,i)=>i?api.c.lineTo(p.x,p.y):api.c.moveTo(p.x,p.y));api.c.closePath();api.c.fill();C.textureQuad(api.c,im,C.RECT[ref.asset][idx],quad);api.c.restore();S.drawn.push({role:'joined',family:f,quad});}
  else{const foot=api.blockPoint(api.z+10,api.sg*2.35),h=height*api.worldQ(api.z+10),width=h*C.RECT[ref.asset][idx][2]/C.RECT[ref.asset][idx][3];C.stamp(api,ref.asset,idx,foot[0]+api.sg*width*.5,foot[1],h,api.sg>0);fence(api,api.z,api.z+28,api.sg*1.72,f==='stone'||f==='med'?'stone':f==='alpine'||f==='nordic'?'wood':'mesh');}
  return true;
 }
 function pedestrian(api,z,k,id,bag=false,child=false){const p=api.blockPoint(z,k),q=api.worldQ(z),s=(child?37:58)*q;if(q<=.06||q>1.8)return;api.person(p[0],p[1],s,id,child);if(bag){api.rect(p[0]+s*.12,p[1]-s*.38,s*.16,s*.21,'#c3a779');api.line([[p[0]+s*.14,p[1]-s*.38],[p[0]+s*.14,p[1]-s*.45],[p[0]+s*.25,p[1]-s*.45],[p[0]+s*.25,p[1]-s*.38]],'#88745e',Math.max(.5,s*.012));}}
 function streetLife(api,role){
  const {z,sg,id}=api,q=api.worldQ(z),p=api.blockPoint(z+5,sg*1.42);
  if(id%2===0)api.lamp(p[0],p[1],84*q,sg);
  if(id%3===0){const b=api.blockPoint(z+12,sg*1.43);api.rect(b[0]-5*q,b[1]-20*q,10*q,20*q,api.night?'#3a554c':'#59796a');api.ellipse(b[0],b[1]-20*q,5*q,2*q,'#294c43');}
  if(id%3===1)pedestrian(api,z+10+Math.sin(api.t*.4+id)*2,sg*1.32,id,true);
  if(role==='school'){
   quad(api,z,z+29,sg*1.8,sg*3.3,api.night?'#394a48':'#c8bf9e');
   // Une petite cour protégée entre le trottoir et l'école ; aucun enfant sur la chaussée.
   fence(api,z,z+29,sg*1.80,'mesh');for(let i=0;i<3;i++)pedestrian(api,z+8+i*5,sg*(2+Math.sin(api.t*.8+i)*.1),id+i,false,true);
   const ball=api.blockPoint(z+14+Math.sin(api.t)*2,sg*2.45);api.ellipse(ball[0],ball[1]-Math.abs(Math.sin(api.t*2))*7*q,3*q,3*q,'#df9b54');
  }
  if(role==='bus'){const b=api.blockPoint(z+18,sg*1.47);api.busStop(b[0],b[1],72*api.worldQ(z+18),id);}
 }
 function active(){return enabled()&&C.on()&&C.A.architecture.ready&&C.A.public774?.ready&&C.A[houseRef(family()).asset]?.ready;}
 function plot(api){
  if(!active())return false;if(api.z-api.d>520||api.z-api.d< -28)return true;
  if(window.Places770&&Places770.bankSide(api.sg))return true;
  if(window.Gardens776&&Gardens776.reserved(api))return true;
  if(S.drawn.length>160)S.drawn=[];
  const kind=((api.id%12)+12)%12,role=kind===2?'bakery':kind===5?'school':kind===8?'town':kind===10?'bus':'house';
  if(['bakery','school','town'].includes(role)){
   const p=api.blockPoint(api.z+(role==='school'?18:4),api.sg*(role==='school'?3.65:2.3)),q=api.worldQ(api.z+(role==='school'?18:4));quad(api,api.z,api.z+32,api.sg*1.62,api.sg*4.8,api.night?'#3f4b43':'#c4bea8');publicBuilding({...api,x:p[0],y:p[1],s:158*q,role});
  }else if(role==='bus'){const p=api.blockPoint(api.z+15,api.sg*3.3),q=api.worldQ(api.z+15);C.stamp(api,houseRef(family()).asset,houseRef(family()).index,p[0],p[1],155*q,api.sg>0);}else house(api,kind!==11);
  streetLife(api,role);return true;
 }
 let nearestCache={key:'',at:0,value:null};
 function nearest(){
  if(!C.valid())return null;if(window.Monuments777){const selected=Monuments777.current();if(selected)return selected;}if(window.LocalMemo776){const selected=LocalMemo776.current();if(selected)return selected;}const rows=window.Visits772?Visits772.list():[],key=[loc.lat.toFixed(4),loc.lon.toFixed(4),window.Visits772&&Visits772.S.at].join(':');if(key===nearestCache.key&&Date.now()-nearestCache.at<1000)return nearestCache.value;
  const known=C.LANDMARKS.map(m=>({...m,wikidata:m.id})),all=[...rows,...known],seen=new Set(),candidates=[];
  for(const m of all){const id=m.wikidata||m.id;if(seen.has(id)||!['tower','cathedral','church','castle','museum','palace','monument','factory'].includes(m.kind))continue;seen.add(id);const d=hav(loc.lat,loc.lon,m.lat,m.lon)*1000;if(d>=70&&d<=30000)candidates.push({...m,d});}
  const value=candidates.sort((a,b)=>a.d-b.d)[0]||null;nearestCache={key,at:Date.now(),value};return value;
 }
 function horizon(api){
  S.drawn=[];S.landmark=null;if(!enabled()||store.get('visitHorizon774',true)===false||!C.on()||store.get('on_monu766',true)===false||!['village','campagne','ville','autoroute'].includes(api.scene))return;
  if(api.scene==='village'&&family()==='alpine'){api.poly([[0,api.HZ+8],[0,api.HZ-10],[120,api.HZ-65],[210,api.HZ-30],[340,api.HZ-100],[475,api.HZ-40],[580,api.HZ-78],[720,api.HZ-20],[850,api.HZ-68],[api.W,api.HZ-15],[api.W,api.HZ+8]],api.night?'#263647':'#8c9fa8');api.poly([[305,api.HZ-80],[340,api.HZ-100],[374,api.HZ-83],[347,api.HZ-89],[332,api.HZ-85]],api.night?'#738696':'#e5eeee');}const m=nearest();if(!m)return;const existing=C.state.drawn.find(p=>p.id===(m.wikidata||m.id));if(existing&&!m.curated){S.landmark={id:m.id,name:m.name,d:m.d,decorative:false};return;}const known=C.LANDMARKS.find(x=>x.id===(m.wikidata||m.id)),x=api.W*.58,base=api.HZ-5,h=Math.min(m.height&&m.height<15?36:m.height&&m.height<35?65:105,api.HZ-api.TOP-20);
  // Repère touristique décoratif, distinct de la projection géographique du monument.
  let imageDrawn=false;if(known&&C.A[known.asset||'monuments']?.ready)imageDrawn=C.stamp(api,known.asset||'monuments',known.index,x,base,h,false,.9);
  else{const ph=Visits772.S.photos.get(m.wikidata||m.id);if(ph?.url){let im=photoImages.get(ph.url);if(!im){im=new Image();im.crossOrigin='anonymous';im.onload=()=>RoadLoop725.invalidate();im.src=ph.url;photoImages.set(ph.url,im);while(photoImages.size>8)photoImages.delete(photoImages.keys().next().value);}if(im.complete&&im.naturalWidth){imageDrawn=true;const w=95;api.c.save();api.c.beginPath();api.c.roundRect(x-w/2,base-h,w,h,8);api.c.clip();api.c.fillStyle='#dfe8e8';api.c.fillRect(x-w/2,base-h,w,h);const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*scale,ih=im.naturalHeight*scale;api.c.drawImage(im,x-iw/2,base-ih,iw,ih);api.c.restore();}}else Visits772.photo(m);}
  if(window.Monuments777&&!imageDrawn){S.landmark={id:m.id,name:m.name,d:m.d,decorative:false,imageAvailable:false};return;}
  const name=m.name.length>27?m.name.slice(0,26)+'…':m.name;const cc=api.c;cc.save();cc.fillStyle=api.night?'#173342e8':'#e8e1c9ed';cc.fillRect(x-110,base+3,220,31);cc.textAlign='center';cc.fillStyle=api.night?'#edf3ec':'#294653';cc.font='bold 10px Inter,Arial,sans-serif';cc.fillText(m.city?'À DÉCOUVRIR · '+m.city.toUpperCase():'À DÉCOUVRIR',x,base+14,210);cc.font='bold 14px Inter,Arial,sans-serif';cc.fillText(name,x,base+29,210);cc.restore();S.landmark={id:m.id,name:m.name,d:m.d,decorative:true};
 }
 const photoImages=new Map();
 const oldBuilding=C.building;Decor766.building(api=>{if(enabled()&&C.on()&&api.scene==='village'&&api.type==='house'){const ref=houseRef(family(api),api);if(C.A[ref.asset]?.ready)return C.stamp(api,ref.asset,ref.index,api.x,api.y,api.s*1.08,api.x>api.W/2);}if(['town','school'].includes(api.type)&&publicBuilding({...api,role:api.type}))return true;return oldBuilding(api);});
 C.registerAtlas('public774','public774.webp',[[56, 8, 305, 330], [417, 8, 318, 327], [790, 10, 332, 328], [1155, 17, 375, 321], [17, 347, 355, 335], [398, 348, 356, 334], [777, 349, 360, 333], [1155, 349, 373, 333], [29, 682, 337, 335], [414, 682, 327, 335], [788, 682, 340, 335], [1162, 682, 366, 334]],[]);
 C.registerAtlas('houses774','houses774.webp',[[80, 8, 534, 561], [718, 26, 551, 573], [83, 615, 512, 555], [709, 599, 536, 570]],[]);
 Decor766.village(plot);Decor766.horizon(horizon);
 const row=SETCATS.find(c=>c[0]==='Widgets')?.[1].find(c=>c[0]==='Vue voiture et route');if(row){const old=row[1];row[1]=p=>old(p)+setRow(p,'Centre de village illustré','Maisons rapprochées, services et vie sur les trottoirs. Architecture régionale représentative.',chipBtn(p,'village774:toggle',enabled()?'Activé':'Désactivé',enabled()))+setRow(p,'Repère de visite au loin','Le monument le plus proche apparaît comme suggestion décorative. Sa position dans le ciel ne donne pas une direction de conduite.',chipBtn(p,'village774:horizon',store.get('visitHorizon774',true)!==false?'Activé':'Désactivé',store.get('visitHorizon774',true)!==false));}
 const a0=window.act;window.act=function(a){if(a==='village774:toggle'||a==='village774:horizon'){const k=a.endsWith('horizon')?'visitHorizon774':'village774';store.set(k,store.get(k,true)===false);render();RoadLoop725.invalidate();return;}return a0.apply(this,arguments);};
 window.Village774={S,enabled,active,family,houseRef,HOUSE,COL,label,publicBuilding,joinedQuad,house,fence,pedestrian,streetLife,plot,nearest,horizon};
})();
