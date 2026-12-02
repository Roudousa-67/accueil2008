/* Lieux à découvrir et cours d'eau OSM : cache commun, aucun décor de fleuve
   déduit du seul nom de ville. Les bâtiments restent des illustrations. */
(() => {
 'use strict';
 const S={at:0,pos:null,pois:[],waters:[],coasts:[],beaches:[],busy:false,attempt:0,retry:0,failures:0,error:'',revision:0};
 const enabled=k=>store.get(k,true)!==false;
 const valid=p=>City768.valid(p);
 const distance=(a,b)=>hav(a.lat,a.lon,b.lat,b.lon)*1000;
 const coord=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180;
 const delta=a=>((a+540)%360)-180;
 const recent=()=>valid(loc)&&S.pos&&Date.now()>=S.at&&Date.now()-S.at<600000&&distance(loc,S.pos)<3500;
 const clean=s=>String(s||'').trim().slice(0,120);
 const accessible=t=>!['no','private'].includes(t.access);
 function kind(t){if(t.tourism==='attraction'&&(t.industrial||t.craft))return 'factory';if(t.building==='palace')return 'palace';return t.building==='cathedral'?'cathedral':t.historic==='castle'||t.building==='castle'?'castle':t.man_made==='tower'?'tower':t.tourism==='museum'||t.tourism==='gallery'?'museum':t.amenity==='place_of_worship'?'church':t.historic==='monument'||t.historic==='memorial'?'monument':t.tourism==='viewpoint'?'viewpoint':t.historic||t.heritage?'monument':'attraction';}
 function parse(j){
  if(!j||!Array.isArray(j.elements)||j.remark)throw Error('Réponse géographique incomplète');
  const pois=[],waters=[],coasts=[],beaches=[];
  for(const e of j.elements.slice(0,12000)){
   const t=e.tags||{};
   if(t.natural==='beach'){const p=coord(e)?e:e.center;if(coord(p))beaches.push({lat:p.lat,lon:p.lon});continue;}
   if((['river','canal'].includes(t.waterway)||t.natural==='coastline')&&Array.isArray(e.geometry)){
    const g=e.geometry,step=Math.max(1,Math.ceil(g.length/320)),geometry=g.filter((p,i)=>i%step===0||i===g.length-1).filter(coord).map(p=>({lat:p.lat,lon:p.lon}));
    if(geometry.length>=2)(t.natural==='coastline'?coasts:waters).push({id:e.id,name:clean(t.name)||'Cours d’eau',width:Math.max(8,Math.min(500,parseFloat(t.width)|| (t.waterway==='canal'?18:65))),geometry});
    continue;
   }
   const p=coord(e)?e:e.center,name=clean(t['name:fr']||t.name);
   if(!coord(p)||!name||!accessible(t)||!['node','way','relation'].includes(e.type)||!Number.isSafeInteger(e.id)||e.id<=0)continue;
   const wikidata=/^Q\d+$/.test(t.wikidata||'')?t.wikidata:'';
   pois.push({id:e.type+'/'+e.id,lat:p.lat,lon:p.lon,name,kind:kind(t),wikidata,source:'https://www.openstreetmap.org/'+e.type+'/'+e.id,wikipedia:clean(t.wikipedia),image:clean(t.image),visualHeight:kind(t)==='cathedral'?90:50});
  }
  return {pois,waters:waters.slice(0,30),coasts:coasts.slice(0,30),beaches:beaches.slice(0,30)};
 }
 function query(p){
  const a=p.lat.toFixed(4),b=p.lon.toFixed(4),near=`(around:3500,${a},${b})`;
  return `[out:json][timeout:12][maxsize:134217728];(nwr["tourism"~"^(museum|attraction|viewpoint|gallery)$"]["name"]${near};nwr["historic"~"^(castle|monument|memorial)$"]["name"]${near};nwr["building"="cathedral"]${near};nwr["amenity"="place_of_worship"]["wikidata"]["name"]${near};nwr["man_made"="tower"]["name"]${near};);out center tags 80;way["waterway"~"^(river|canal)$"](around:1200,${a},${b});out geom 30;way["natural"="coastline"](around:1500,${a},${b});out geom 20;nwr["natural"="beach"](around:1500,${a},${b});out center tags 20;`;
 }
 async function refresh(){
  if(!valid(loc)||S.busy||(!enabled('water770')&&!enabled('visits770')&&!enabled('on_monu766')))return;
  const now=Date.now();if(now<S.retry||now-S.at<600000&&S.pos&&distance(loc,S.pos)<450||S.attempt&&now-S.attempt<90000)return;
  const day=new Date(now).toISOString().slice(0,10),raw=store.get('places770Quota',{}),quota=raw&&raw.day===day?Math.max(0,Number(raw.count)||0):0;
  if(quota>=100){S.error='Actualisation quotidienne atteinte ; repères intégrés disponibles.';return;}
  const origin={lat:loc.lat,lon:loc.lon};S.busy=true;S.attempt=now;store.set('places770Quota',{day,count:quota+1});
  try{
   const data=parse(await getJSON('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query(origin))));
   Object.assign(S,data,{at:Date.now(),pos:origin,error:'',failures:0,retry:0,revision:S.revision+1});
   if(window.Decor766Live)Object.assign(Decor766Live.S.monu,{at:S.at,pos:[origin.lat,origin.lon],list:S.pois});
   sync();
  }catch(e){S.failures++;S.retry=Date.now()+Math.min(1800000,300000*2**Math.min(3,S.failures-1));S.error='Informations locales temporairement indisponibles.';}
  finally{S.busy=false;}
 }
 let nearbyCache={key:'',items:[]};
 function nearby(){
  if(!valid(loc))return [];
  const key=[loc.lat.toFixed(4),loc.lon.toFixed(4),S.revision,window.Visits772&&Visits772.S.at].join(':');if(nearbyCache.key===key)return nearbyCache.items;
  const all=[...City768.LANDMARKS,...(recent()?S.pois:[]),...(window.Visits772?Visits772.list():[])],out=[];
  for(const m of all.map(m=>({...m,d:distance(loc,m)})).filter(m=>m.d<=6000).sort((a,b)=>a.d-b.d).slice(0,240)){const d=m.d;if(d>6000||out.some(x=>m.id===x.id||m.wikidata===x.id||distance(m,x)<70&&m.kind===x.kind))continue;out.push({...m,d});}
  const items=out.sort((a,b)=>a.d-b.d).slice(0,120);nearbyCache={key,items};return items;
 }
 // Point le plus proche d'un segment dans un repère local en mètres.
 function nearest(p,geometry){
  const cos=Math.cos(p.lat*Math.PI/180),to=q=>({x:(q.lon-p.lon)*111320*cos,y:(q.lat-p.lat)*111320});let best=null;
  for(let i=1;i<geometry.length;i++){
   const a=to(geometry[i-1]),b=to(geometry[i]),dx=b.x-a.x,dy=b.y-a.y,length=dx*dx+dy*dy;if(length<1)continue;
   const u=Math.max(0,Math.min(1,-(a.x*dx+a.y*dy)/length)),x=a.x+dx*u,y=a.y+dy*u,d=Math.hypot(x,y);
   if(!best||d<best.d)best={x,y,d,bearing:(Math.atan2(dx,dy)*180/Math.PI+360)%360};
  }
  return best;
 }
 let bankCache={key:'',at:0,value:null};
 function riverState(scene){
  scene=scene||(typeof roadScene==='function'?roadScene():'ville');
  if(!enabled('water770')||!valid(loc)||loc.acc>40||!recent()||distance(loc,S.pos)>1600||!['ville','village','autoroute'].includes(scene))return null;
  const heading=City768.heading();if(heading===null)return null;
  const road=window.Road723&&Road723.fresh()&&Road723.match&&Date.now()-Road723.at<60000?Road723.match.tags||{}:{};
  if(!window.Road723||!Road723.match||!Road723.fresh()||Date.now()-Road723.at>=60000)return null;
  const bridge=road.bridge&&road.bridge!=='no';
  const key=[loc.lat,loc.lon,loc.ts,heading,scene,bridge,S.revision,S.at].join(':');
  if(bankCache.key===key&&Date.now()-bankCache.at<250)return bankCache.value;
  let result=null;
  for(const water of S.waters){
   const p=nearest(loc,water.geometry);if(!p)continue;
   const angle=Math.abs(delta(p.bearing-heading)),parallel=Math.min(angle,180-angle),r=heading*Math.PI/180,lateral=p.x*Math.cos(r)-p.y*Math.sin(r);
   const crossing=bridge&&parallel>=55&&p.d<Math.min(150,water.width/2+55);
   if(!crossing&&(parallel>24||p.d>Math.min(125,water.width/2+45)||Math.abs(lateral)<10))continue;
   if(!result||p.d<result.d)result={name:water.name,d:p.d,sides:crossing?[-1,1]:[Math.sign(lateral)],crossing:!!crossing};
  }
  bankCache={key,at:Date.now(),value:result};return result;
 }
 function coastState(){
  if(!enabled('water770')||!valid(loc)||loc.acc>40||!recent()||!window.Road723||!Road723.match||!Road723.fresh()||Date.now()-Road723.at>=60000)return null;
  const heading=City768.heading();if(heading===null)return null;let best=null;
  for(const water of S.coasts||[]){const p=nearest(loc,water.geometry);if(!p||p.d>1200)continue;const angle=Math.abs(delta(p.bearing-heading)),parallel=Math.min(angle,180-angle),r=heading*Math.PI/180,lateral=p.x*Math.cos(r)-p.y*Math.sin(r);if(parallel>35||Math.abs(lateral)<20)continue;if(!best||p.d<best.d)best={d:p.d,side:Math.sign(lateral),beach:(S.beaches||[]).some(b=>distance(loc,b)<1200)};}
  return best;
 }
 const bankSide=sg=>{const s=riverState();return !!(s&&s.sides.includes(sg));};
 const point=(api,q,k)=>api.scene==='autoroute'?api.mq(q,k):api.P(q,k);
 const FAR_WATER=4,FAR_PAVING=4.85,BANK_LIFT=20;
 function wedge(api,sg,k,lift=0){
  k=k||(api.scene==='autoroute'?1.43:1.55);const points=[];
  for(let i=0;i<=20;i++){const q=i*2.4/20,p=point(api,q,sg*k);points.push({x:p.x,y:p.y-lift*q});}
  const edge=sg>0?api.W+1200:-1200;return [...points,{x:edge,y:api.BOT+1200},{x:edge,y:api.HZ}];
 }
 function strip(api,sg,near,far,lift=0){
  const edge=k=>Array.from({length:25},(_,i)=>{const q=i*.1,p=point(api,q,sg*k);return {x:p.x,y:p.y-lift*q};});
  return edge(near).concat(edge(far).reverse());
 }
 function farBuilding(api,sg,id,q){
  const index=City768.assetIndex(City768.profile(api.scene),id,'ville'),r=City768.RECT.architecture[index],height=195*q,width=height*r[2]/r[3],foot=point(api,q,sg*(FAR_PAVING+.1));
  return {index,height,width,x:foot.x+sg*(width/2+8*q),base:foot.y-BANK_LIFT*q};
 }
 function path(c,pts){pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();}
 function waterDraw(api){
  const s=riverState(api.scene);if(!s)return;
  const {c,line,poly,rect}=api;
  for(const sg of s.sides){
   // L'eau est strictement limitée entre ses deux berges : ses reflets et
   // le bateau ne peuvent plus recouvrir la promenade ou les bâtiments.
   c.save();c.beginPath();path(c,strip(api,sg,api.scene==='autoroute'?1.43:1.55,FAR_WATER));c.clip();
   const g=c.createLinearGradient(0,api.HZ,0,api.BOT);g.addColorStop(0,api.night?'#263e52':'#8bb4c5');g.addColorStop(1,api.night?'#10273b':'#527f9a');c.fillStyle=g;c.fillRect(-1200,api.HZ,api.W+2400,api.BOT+1200);
   for(let i=0;i<25;i++){const q=.12+i*.045,p=point(api,q,sg*(2.2+(i%4)*.65)),span=28*q;line([[p.x-span,p.y],[p.x+span,p.y]],api.night?'#8cbac728':'#e1f4f45b',Math.max(.4,q*1.6));}
   const q=.43+.012*Math.sin(api.t*.35),p=point(api,q,sg*3.2),w=95*q,h=18*q;
   poly([[p.x-w/2,p.y],[p.x+w/2,p.y],[p.x+w*.32,p.y+h],[p.x-w*.34,p.y+h]],api.night?'#b9b7af':'#f4edda');rect(p.x-w*.25,p.y-h*.85,w*.55,h*.85,api.night?'#526d80':'#e1e9e9');rect(p.x-w*.17,p.y-h*.7,w*.36,h*.4,api.night?'#bcb58b':'#48748a');
   c.restore();
   // Une rive maçonnée surélevée et une promenade séparent physiquement les
   // façades de l'eau. Leur emplacement tient compte de leur largeur réelle.
   poly(wedge(api,sg,FAR_WATER,BANK_LIFT).map(p=>[p.x,p.y]),api.night?'#39423f':'#9aa68f');
   poly(strip(api,sg,FAR_WATER,FAR_PAVING,BANK_LIFT).map(p=>[p.x,p.y]),api.night?'#414854':'#c6bca8');
   for(let i=1;i<24;i++){
    const q0=i*.1,q1=(i+1)*.1,a=point(api,q0,sg*FAR_WATER),b=point(api,q1,sg*FAR_WATER);
    poly([[a.x,a.y],[b.x,b.y],[b.x,b.y-BANK_LIFT*q1],[a.x,a.y-BANK_LIFT*q0]],api.night?'#56606a':'#aaa494');
    line([[a.x,a.y-BANK_LIFT*q0],[b.x,b.y-BANK_LIFT*q1]],api.night?'#909da5':'#e3d9c5',Math.max(.5,q0*2));
   }
   for(let i=0;i<21;i++){const q=.065*1.11**i,b=farBuilding(api,sg,i,q);City768.stamp(api,'architecture',b.index,b.x,b.base,b.height,sg>0,.96);}
   const k=api.scene==='autoroute'?1.43:1.55;
   for(let i=2;i<19;i++){
    const q0=i*.07,q1=(i+1)*.07,a=point(api,q0,sg*k),b=point(api,q1,sg*k);
    poly([[a.x,a.y],[b.x,b.y],[b.x,b.y+18*q1],[a.x,a.y+18*q0]],api.night?'#3e4d59':'#a8a49a');
    line([[a.x,a.y-24*q0],[b.x,b.y-24*q1]],api.night?'#a3adb9':'#536677',Math.max(.7,q0*2));line([[a.x,a.y],[a.x,a.y-24*q0]],api.night?'#a3adb9':'#536677',Math.max(.7,q0*2));
   }
   if(api.scene!=='autoroute')for(let i=-1;i<10;i++){
    const z=(Math.floor((api.roadTravel-30)/50)+i)*50+60,q=api.depthQ(z-api.roadTravel);if(q<.09||q>1.35)continue;
    const p=point(api,q,sg*1.35);City768.tree({...api,x:p.x,y:p.y,s:90*q,id:i+50,season:api.season});
   }
  }
 }
 function clipBank(api){
  const s=riverState(api.scene);if(!s)return;const c=api.c;c.beginPath();c.rect(-2400,-2400,6000,6000);for(const sg of s.sides)path(c,wedge(api,sg));c.clip('evenodd');
 }
 function horizon(api){
  refresh();if(!City768.on()||!enabled('on_monu766')||!valid(loc)||!['ville','village','autoroute'].includes(api.scene))return;
  const drawn=City768.state.drawn.map(p=>p.x);
  for(const m of nearby()){
   if(City768.represents(m))continue;
   const p=City768.project({...m,aspect:.8},api);if(!p||drawn.some(x=>Math.abs(x-p.x)<110))continue;
   const s=Math.min(48,p.height*.65),col=api.night?'#152235':'#6e7780';
   if(m.kind==='museum'||m.kind==='palace'){api.rect(p.x-s*.6,p.base-s*.7,s*1.2,s*.7,col);for(let i=-1;i<=1;i++)api.rect(p.x+i*s*.3-s*.07,p.base-s*.55,s*.14,s*.22,api.night?'#537081':'#adc1ca');}
   else if(m.kind==='monument'){api.rect(p.x-s*.4,p.base-s*.13,s*.8,s*.13,col);api.poly([[p.x-s*.13,p.base-s*.13],[p.x-s*.07,p.base-s],[p.x+s*.07,p.base-s],[p.x+s*.13,p.base-s*.13]],col);}
   else if(m.kind==='viewpoint'||m.kind==='attraction'){api.ellipse(p.x,p.base-s*.5,s*.14,s*.14,col);api.line([[p.x,p.base-s*.4],[p.x,p.base]],col,Math.max(1,s*.06));}
   else Decor766Live.silhouette(api,m.kind,p.x,p.base,s,col);
   drawn.push(p.x);if(drawn.length>=3)break;
  }
 }
 let dialog=null,items=[],returnFocus=null;
 const label=k=>({cathedral:'Cathédrale ou basilique',castle:'Château',tower:'Tour',museum:'Musée ou lieu culturel',church:'Église',monument:'Monument',viewpoint:'Point de vue',palace:'Lieu à découvrir',attraction:'Lieu à découvrir'}[k]||'Lieu à découvrir');
 const km=d=>d<1000?Math.round(d/10)*10+' m':(d/1000).toFixed(1).replace('.',',')+' km';
 function close(){if(dialog)dialog.remove();dialog=null;items=[];if(returnFocus&&returnFocus.isConnected)returnFocus.focus();returnFocus=null;}
 function open(){
  if(window.Visits772)return Visits772.open();
  close();returnFocus=document.activeElement;items=nearby();dialog=document.createElement('div');dialog.className='places770-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','À visiter autour de toi');
  dialog.innerHTML=`<section class="places770-card"><header><h2>À visiter autour de toi</h2><button data-act="places770:close">Fermer</button></header><p>Monuments, musées et lieux à découvrir à proximité. Consulte les informations du lieu pour les accès, les visites et les horaires.</p>${!valid(loc)?'<p>Une position GPS récente et précise est nécessaire.</p>':!items.length?'<p>Aucun lieu trouvé à proximité pour le moment.</p>':''}${items.map((m,i)=>`<article><div><b>${esc(m.name)}</b><small>${esc(label(m.kind))}${m.city?' · '+esc(m.city):''} · ${km(m.d)}</small></div><button data-act="places770:info:${i}">Infos et visites</button></article>`).join('')}<footer>Repères intégrés : Wikidata (CC0). Autres lieux et cours d’eau : © contributeurs OpenStreetMap (ODbL).${S.error?' '+esc(S.error):''}</footer></section>`;
  dialog.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&dialog&&dialog.contains(b))window.act(b.dataset.act);else if(e.target===dialog)close();});
  document.body.appendChild(dialog);dialog.querySelector('button').focus();refresh();
 }
 function info(i){
  const m=items[i];if(!m||!coord(m))return;
  const url=m.source||(m.id&&/^Q\d+$/.test(m.id)?'https://www.wikidata.org/wiki/'+m.id:'');
  if(!/^https:\/\/(www\.)?(wikidata\.org\/wiki\/Q\d+|openstreetmap\.org\/(node|way|relation)\/\d+)$/.test(url))return;
  if(typeof A!=='undefined'&&A&&A.openUrl){try{if(A.openUrl(url)!==false)return;}catch(e){}}
  window.open(url,'_blank','noopener,noreferrer');
 }
 function sync(){
  if(window.Visits772)return Visits772.sync();
  if(typeof tab!=='undefined'&&tab!=='home'){close();return;}
  document.querySelectorAll('#screen [data-roadbox][data-road728]').forEach(box=>{
   let b=box.querySelector('.places770-button');if(!enabled('visits770')){if(b)b.remove();return;}
   if(!b){b=document.createElement('button');b.className='places770-button';b.dataset.act='places770:open';box.appendChild(b);}
   const n=nearby().length;b.textContent='À visiter'+(n?' · '+n:'');b.setAttribute('aria-label','Voir les lieux à visiter à proximité');
  });
 }
 const css=document.createElement('style');css.textContent='.places770-button{position:absolute;left:4%;bottom:20%;z-index:7;border:1px solid #ffffff60;border-radius:20px;padding:4px 8px;background:#153b59c9;color:#fff;font:600 11px Inter,sans-serif;max-width:36%;white-space:nowrap}.places770-dialog{position:fixed;inset:0;z-index:100000;background:#071321d9;display:flex;align-items:center;justify-content:center;padding:20px;color:#f5f7fb;font-family:Inter,Arial,sans-serif}.places770-card{background:#16293d;border:1px solid #adc6dc50;border-radius:18px;width:min(780px,95vw);max-height:90vh;overflow:auto;padding:20px}.places770-card header,.places770-card article{display:flex;align-items:center;justify-content:space-between;gap:14px}.places770-card header h2{margin:0;font-size:23px}.places770-card p,.places770-card footer{font-size:13px;line-height:1.5;color:#c4d3df}.places770-card article{padding:13px 0;border-top:1px solid #ffffff20}.places770-card article small{display:block;margin-top:5px;color:#c4d3df}.places770-card button{color:#fff;background:#2b587d;border:0;border-radius:9px;padding:10px 13px;flex:none;font:inherit}.places770-card footer{margin-top:15px;font-size:11px}';document.head.appendChild(css);
 const r0=window.render;window.render=function(){const r=r0.apply(this,arguments);sync();return r;};
 const a0=window.act;window.act=function(a){
  if(typeof a==='string'&&a.startsWith('places770:')){const [,op,arg]=a.split(':');if(op==='open')open();else if(op==='close')close();else if(op==='info')info(Number(arg));else if(['water770','visits770','joined770'].includes(op)){store.set(op,arg==='on');render();RoadLoop725.invalidate();}return;}
  return a0.apply(this,arguments);
 };
 document.addEventListener('keydown',e=>{if(!dialog)return;if(e.key==='Escape'){close();return;}if(e.key==='Tab'){const buttons=Array.from(dialog.querySelectorAll('button')),first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault();}}});
 const category=SETCATS.find(c=>c[0]==='Widgets'),row=category&&category[1].find(s=>s[0]==='Vue voiture et route');
 if(row){const f=row[1];row[1]=p=>f(p)+[['joined770','Façades mitoyennes','Aligne les bâtiments en rangées jointes dans la profondeur de la rue.'],['water770','Quais et cours d’eau','Affiche un cours d’eau proche et parallèle à la route, ou sous un pont confirmé. La forme du quai reste illustrative.'],['visits770','Lieux à visiter','Ajoute une liste de monuments et lieux culturels proches, en France et ailleurs selon les données disponibles.']].map(([k,title,desc])=>setRow(p,title,desc,chipBtn(p,'places770:'+k+':on','Activés',enabled(k))+chipBtn(p,'places770:'+k+':off','Désactivés',!enabled(k)))).join('');}
 Decor766.water(waterDraw,clipBank);Decor766.horizon(horizon);setInterval(sync,2500);
 window.Places770={S,parse,query,refresh,nearby,nearest,riverState,coastState,bankSide,waterDraw,farBuilding,strip,clipBank,horizon,sync,open,close,info,invalidate:()=>{bankCache={key:'',at:0,value:null};}};sync();
})();
