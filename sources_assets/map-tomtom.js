/* Socle cartographique : clé locale commune, adresses, route observée et limitations.
   Snap to Roads décrit le trajet déjà parcouru, jamais la prochaine bifurcation de Waze.
   Aucune clé, position ou réponse personnelle n'est intégrée aux sources de l'APK. */
(() => {
 'use strict';
 const HOST='https://api.tomtom.com', LIMITS={reverse:18000,snap:2200,flow:18000};
 const S={reverse:null,snap:null,trace:[],reverseAt:0,snapAt:0,testAt:0,lastRoad:null,reading:null,test:'',errors:{},cool:{}};
 const requests=new Map(), jobs={}, baseJSON=window.getJSON;let readingCache=null;
 const key=()=>String(store.get('tomtomKey740','')||'').trim();
 const enabled=()=>!!key()&&store.get('tomtomRoad767',true)!==false;
 const coords=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<85&&Math.abs(p.lon)<=180;
 const fresh=(p=loc)=>coords(p)&&Number.isFinite(p.ts)&&Date.now()-p.ts>=0&&Date.now()-p.ts<8000&&Number.isFinite(p.acc)&&p.acc>=0&&p.acc<=35;
 const metres=(a,b)=>coords(a)&&coords(b)?hav(a.lat,a.lon,b.lat,b.lon)*1000:Infinity;
 const angle=(a,b)=>Math.abs(((a-b+540)%360)-180);
 const heading=(p=loc)=>p&&Number.isFinite(p.brg)&&p.brg>=0&&p.brg<360?p.brg:null;
 const currentRoad=()=>Road723.match&&String(Road723.match.id);
 const escape=encodeURIComponent;
 const url=(path,params)=>HOST+path+'?'+Object.entries({...params,key:key()}).map(([k,v])=>escape(k)+'='+escape(v)).join('&');
 function month(){return new Date().toISOString().slice(0,7);}
 function usage(){const u=store.get('tomtomUsage767',{});return u.month===month()?u:{month:month(),reverse:0,snap:0,flow:0};}
 function service(u){return /\/search\/2\/reverseGeocode\//.test(u)?'reverse':/\/snapToRoads\/1(?:\?|$)/.test(u)?'snap':/\/traffic\/services\/4\/flowSegmentData\//.test(u)?'flow':null;}
 function clear(){S.reverse=null;S.snap=null;S.trace=[];S.reverseAt=0;S.snapAt=0;S.reading=null;S.lastRoad=null;S.cool={};S.errors={};readingCache=null;}
 function clean(message,u=''){return redactNetwork767(message,u).split(key()||'\u0000').join('[masquée]').slice(0,150);}
 // Compteurs locaux seulement : l'offre Freemium côté TomTom reste le garde-fou du compte.
 function request(u){
  const svc=service(u);if(!svc)return baseJSON(u);
  if(requests.has(u))return requests.get(u);
  if(Date.now()<(S.cool[svc]||0))return Promise.reject(Error('Service temporairement en pause'));
  const count=usage();if((count[svc]||0)>=LIMITS[svc])return Promise.reject(Error('Budget mensuel local atteint'));
  count[svc]=(count[svc]||0)+1;store.set('tomtomUsage767',count);store.flush();
  const job=Promise.resolve().then(()=>baseJSON(u)).then(j=>{if(j&&j.error)throw Error(clean(j.errorText||j.message||'Réponse TomTom refusée',u));delete S.errors[svc];return j;}).catch(e=>{
   const msg=clean(e&&e.message||e,u);S.errors[svc]=msg;
   S.cool[svc]=Date.now()+(/401|403|unauthor|forbidden|invalid.?key/i.test(msg)?1800000:/429|quota|rate.?limit/i.test(msg)?300000:60000);
   throw Error(msg);
  }).finally(()=>requests.delete(u));
  requests.set(u,job);return job;
 }
 window.getJSON=function(u){return /^https:\/\/api\.tomtom\.com\//.test(String(u))?request(String(u)):baseJSON.apply(this,arguments);};
 function speed(value,unit='kmph'){
  if(typeof value!=='number'||!Number.isFinite(value)||value<=0||value>300)return null;
  if(!['kmph','km/h','kph','mph'].includes(String(unit).toLowerCase()))return null;
  const mph=String(unit).toLowerCase()==='mph';return {kmh:Math.round(value*(mph?1.609344:1)),display:value,unit:mph?'mph':'km/h'};
 }
 function posted(raw){
  const list=Array.isArray(raw)?raw:[raw],max=list.filter(x=>x&&x.type==='Maximum');
  if(max.length!==1)return null;return speed(max[0].value,max[0].unit);
 }
 function osmSpeed(raw){
  const m=String(raw||'').trim().match(/^(\d+(?:\.\d+)?)\s*(mph|km\/h|kmh|kph)?$/i);
  const unit=(m&&m[2]||'kmph').toLowerCase();return m?speed(Number(m[1]),unit==='kmh'?'kmph':unit):null;
 }
 function osmLimit(){
  const way=Road723.match,p=loc;
  if(!fresh(p)||!way||Date.now()-Road723.at<0||Date.now()-Road723.at>=60000||!Array.isArray(way.geometry))return null;
  const tags=way.tags||{};if(Object.keys(tags).some(k=>/^maxspeed.*:conditional$/.test(k)))return null;
  const near=Road723.segment(p,way.geometry),h=heading(p);
  if(!near||near.distance>Math.min(20,Math.max(8,p.acc)))return null;
  let raw=tags.maxspeed;
  if(tags['maxspeed:forward']||tags['maxspeed:backward']){
   if(h===null)return null;const f=angle(h,near.bearing)<90;
   raw=tags['maxspeed:'+(f?'forward':'backward')];
  }
  if(h!==null){
   const along=angle(h,near.bearing),against=angle(h,near.bearing+180);
   if(Math.min(along,against)>40||(['yes','1'].includes(tags.oneway)&&along>40)||(tags.oneway==='-1'&&against>40))return null;
   // Deux routes parallèles presque aussi proches mais avec des limites différentes : abstention.
   for(const other of Road723.cache){if(other.id===way.id||!other.tags||!Array.isArray(other.geometry))continue;
    const n=Road723.segment(p,other.geometry);if(!n||n.distance>near.distance+5||Math.min(angle(h,n.bearing),angle(h,n.bearing+180))>35)continue;
    const alt=osmSpeed(other.tags.maxspeed),own=osmSpeed(raw);if(alt&&own&&alt.kmh!==own.kmh)return null;
   }
  }
  const out=osmSpeed(raw);return out&&{...out,source:'OpenStreetMap'};
 }
 function reverseData(j,p){
  const r=j&&j.addresses&&j.addresses[0],a=r&&r.address,position=r&&r.position;
  if(!a||!coords(position)||metres(p,position)>50)return null;
  const split=String(r.speedLimit||'').trim().match(/^(\d+(?:\.\d+)?)\s*(km\/h|kmph|mph)$/i);
  return {at:Date.now(),pos:{lat:p.lat,lon:p.lon},roadId:currentRoad(),position,address:{num:String(a.streetNumber||''),road:String(a.streetName||''),city:String(a.municipality||''),quarter:String(a.municipalitySubdivision||''),cp:String(a.postalCode||''),dep:String(a.countrySecondarySubdivision||''),reg:String(a.countrySubdivisionName||a.countrySubdivision||''),cc:String(a.countryCode||'').toLowerCase()},speed:split?speed(Number(split[1]),split[2]):null};
 }
 async function reverse(force=false,p=loc){
  if(!enabled()||(!force&&!fresh(p))||!coords(p))return null;
  if(jobs.reverse)return jobs.reverse;
  if(!force&&S.reverseAt&&Date.now()-S.reverseAt<60000)return S.reverse;
  if(!force&&S.reverse&&metres(S.reverse.pos,p)<20&&Date.now()-S.reverse.at<300000)return S.reverse;
  const captured={...p},secret=key(),roadId=currentRoad();S.reverseAt=Date.now();
  jobs.reverse=(async()=>{try{
   const h=heading(captured),j=await request(url('/search/2/reverseGeocode/'+captured.lat.toFixed(6)+','+captured.lon.toFixed(6)+'.json',{radius:35,returnSpeedLimit:'true',language:'fr-FR',...(h!==null?{heading:h.toFixed(1)}:{})}));
   const data=reverseData(j,captured);if(secret!==key())return null;if(data)data.roadId=roadId;
   S.reverse=data;return data;
  }catch(e){S.errors.reverse=clean(e.message);return null;}finally{jobs.reverse=null;}})();return jobs.reverse;
 }
 function record(){
  if(!enabled()||!fresh()||Number(curSpeed().v)<3){if(!fresh())S.trace=[];return;}
  const p={lat:loc.lat,lon:loc.lon,ts:loc.ts,brg:heading(),acc:loc.acc},last=S.trace[S.trace.length-1];
  if(last&&(p.ts<last.ts||metres(last,p)>300||p.ts-last.ts>30000))S.trace=[];
  const prev=S.trace[S.trace.length-1];if(prev&&(p.ts<=prev.ts||metres(prev,p)<8))return;
  S.trace.push(p);S.trace=S.trace.filter(x=>Date.now()-x.ts<90000).slice(-18);
 }
 function snapData(j,trace){
  if(!j||!Array.isArray(j.projectedPoints)||j.projectedPoints.length!==trace.length||!Array.isArray(j.route))return null;
  const end=j.projectedPoints[j.projectedPoints.length-1],pp=end&&end.properties,g=end&&end.geometry;
  if(!pp||pp.snapResult!=='Matched'||!Number.isInteger(pp.routeIndex)||pp.routeIndex<0||!g||g.type!=='Point'||!Array.isArray(g.coordinates))return null;
  const projected={lat:g.coordinates[1],lon:g.coordinates[0]},last=trace[trace.length-1];if(!last||metres(last,projected)>20)return null;
  const r=j.route[pp.routeIndex],props=r&&r.properties,geom=r&&r.geometry;
  if(!props||!Number.isFinite(props.confidence)||props.confidence<.8||!geom||geom.type!=='LineString'||!Array.isArray(geom.coordinates)||geom.coordinates.length<2||geom.coordinates.length>10000)return null;
  const geometry=geom.coordinates.map(x=>({lat:x&&x[1],lon:x&&x[0]}));if(!geometry.every(coords))return null;
  const near=Road723.segment(last,geometry),h=heading(last);if(!near||near.distance>20||(h!==null&&angle(h,near.bearing)>40))return null;
  return {at:Date.now(),pos:last,roadId:currentRoad(),geometry,properties:props,speed:posted(props.speedLimits)};
 }
 async function snap(force=false){
  if(!enabled()||store.get('tomtomSnap767',true)===false||!fresh()||S.trace.length<2)return null;
  if(jobs.snap)return jobs.snap;
  if(!force&&S.snapAt&&Date.now()-S.snapAt<120000)return null;
  // Un complément lorsque la limitation OSM n'est pas exploitable, pas un appel à chaque image.
  if(!force&&osmLimit())return null;
  const trace=S.trace.map(p=>({...p})),secret=key(),roadId=currentRoad();S.snapAt=Date.now();
  jobs.snap=(async()=>{try{
   const params={points:trace.map(p=>p.lon.toFixed(6)+','+p.lat.toFixed(6)).join(';'),fields:'{projectedPoints{geometry{type,coordinates},properties{routeIndex,snapResult}},route{geometry{type,coordinates},properties{id,speedLimits{value,unit,type},confidence,address{roadName,municipality,countryCode,countrySubdivision},partOfTunnel,laneInfo{numberOfLanes}}}}',vehicleType:'PassengerCar',measurementSystem:'metric'};
   if(trace.every(p=>heading(p)!==null))params.headings=trace.map(p=>p.brg.toFixed(1)).join(';');
   const j=await request(url('/snapToRoads/1',params));if(secret!==key())return null;
   S.snap=snapData(j,trace);if(S.snap)S.snap.roadId=roadId;return S.snap;
  }catch(e){S.errors.snap=clean(e.message);return null;}finally{jobs.snap=null;}})();return jobs.snap;
 }
 function road(){
  const r=S.snap;if(!enabled()||!fresh()||!r||Date.now()-r.at<0||Date.now()-r.at>20000||Date.now()-r.pos.ts<0||Date.now()-r.pos.ts>25000||metres(r.pos,loc)>35||(r.roadId!==null&&r.roadId!==currentRoad()))return null;
  const n=Road723.segment(loc,r.geometry),h=heading();return n&&n.distance<=15&&h!==null&&angle(h,n.bearing)<35?r:null;
 }
 function apply(){
  // Le GPS et le cache cartographique changent moins souvent que les images du décor.
  // Ne pas reparcourir des milliers de segments à chaque animation de feuille ou nuage.
  const token=[loc&&loc.ts,loc&&loc.lat,loc&&loc.lon,loc&&loc.brg,loc&&loc.acc,Road723.at,Math.floor(Date.now()/500),enabled()].join('|');
  let out;
  if(readingCache&&readingCache.token===token&&readingCache.way===Road723.match&&readingCache.cache===Road723.cache&&readingCache.snap===S.snap)out=readingCache.out;
  else{const r=road();out=r&&r.speed?{...r.speed,source:'TomTom'}:osmLimit();readingCache={token,way:Road723.match,cache:Road723.cache,snap:S.snap,out};}
  S.reading=out;limit=out?out.kmh:null;
  if(out){limitOkAt=Date.now();limitOkPos={lat:loc.lat,lon:loc.lon};}
  return out;
 }
 function address(){
  const r=S.reverse;if(!enabled()||!fresh()||!r||Date.now()-r.at<0||Date.now()-r.at>120000||metres(r.pos,loc)>35)return null;
  if(r.roadId!==null&&r.roadId!==currentRoad())return null;
  return {...r.address,num:metres(r.pos,loc)<15?r.address.num:''};
 }
 function addressResult(a,p){
  // TomTom « municipality » ne distingue pas à lui seul une ville d'un village.
  let kind='municipality';
  if(typeof plList!=='undefined'&&Array.isArray(plList)&&typeof plAt==='number'&&Date.now()-plAt>=0&&Date.now()-plAt<300000){
   const name=String(a.city).toLocaleLowerCase('fr');
   const known=plList.find(x=>String(x.n||'').toLocaleLowerCase('fr')===name&&['city','town','village','hamlet'].includes(x.k)&&metres(p,x)<3000);
   if(known)kind=known.k;
  }
  return {lat:String(p.lat),lon:String(p.lon),address:{house_number:a.num,road:a.road,[kind]:a.city,suburb:a.quarter,postcode:a.cp,county:a.dep,state:a.reg,country_code:a.cc}};
 }
 function hud(){
  document.querySelectorAll('[data-roadbox] .limit728 [data-show="limit"]').forEach(el=>{
   const out=S.reading,txt=el.querySelector('[data-k="limit"]');if(!txt)return;
   if(el.style.display!=='flex')el.style.display='flex';const value=out?String(out.display):'—';if(txt.textContent!==value)txt.textContent=value;el.setAttribute('aria-label',out?'Limitation '+out.display+' '+out.unit:'Limitation inconnue');
   el.title=out?out.source+' · '+out.unit:'Aucune limitation confirmée';
   let unit=el.querySelector('[data-limit-unit767]');if(out&&out.unit==='mph'){
    if(!unit){unit=document.createElement('small');unit.dataset.limitUnit767='';unit.style.cssText='position:absolute;bottom:0;font:600 8px sans-serif';el.appendChild(unit);}unit.textContent='mph';el.style.position='relative';txt.style.paddingBottom='5px';
   }else{if(unit)unit.remove();txt.style.paddingBottom='';}
  });
  const a=address();if(a){const label=[[a.num,a.road].filter(Boolean).join(' '),[a.cp,a.city].filter(Boolean).join(' ')].filter(Boolean).join(' · ');if(label)document.querySelectorAll('[data-roadbox] .roadAddress722').forEach(el=>{el.textContent=label;el.title=label+' · TomTom';});}
 }
 async function tick(){if(tab!=='home'||document.hidden||!enabled()||!fresh())return;record();await Promise.allSettled([reverse(),snap()]);apply();hud();}
 async function test(){
  if(!key()||Date.now()-S.testAt<30000)return;S.testAt=Date.now();S.test='Vérification…';S.cool={};render();
  const data=await reverse(true,fresh()?loc:{lat:48.5734,lon:7.7521});
  S.test=data?'Adresses : accès confirmé.':'Adresses : '+(S.errors.reverse||'aucun résultat à ce point.');render();
 }
 const apply0=Road723.apply;Road723.apply=function(){const r=apply0.apply(this,arguments);apply();return r;};
 const paint0=window.paint;window.paint=function(){apply();const r=paint0.apply(this,arguments);hud();return r;};
 const draw0=RoadDecor721.draw;RoadDecor721.draw=function(){const r=draw0.apply(this,arguments);apply();hud();return r;};
 const gps0=window.onLoc;window.onLoc=function(){const r=gps0.apply(this,arguments);tick().catch(()=>{});return r;};
 displayEvery725(()=>tick().catch(()=>{}),3000);
 // Réutiliser une adresse TomTom récente dans le circuit existant (ville, département, pays).
 const json0=window.getJSON;window.getJSON=function(u){
  if(enabled()&&fresh()&&typeof u==='string'&&u.startsWith('https://nominatim.openstreetmap.org/reverse?')){
   const q=new URL(u).searchParams,p={lat:Number(q.get('lat')),lon:Number(q.get('lon'))};
   if(metres(p,loc)<15)return reverse().then(()=>{const a=address();return a?addressResult(a,loc):json0(u);});
  }
  return json0.apply(this,arguments);
 };
 const settings0=V740.settingsTraffic;V740.settingsTraffic=function(p){const count=usage();return settings0(p)
  +setRow(p,'Routes et limitations TomTom','La clé ci-dessus sert aussi aux adresses et à la reconnaissance de la route. Sans donnée confirmée, le panneau indique —.',chipBtn(p,'tt767:road:1','Activées',store.get('tomtomRoad767',true)!==false)+chipBtn(p,'tt767:road:0','Désactivées',store.get('tomtomRoad767',true)===false))
  +setRow(p,'Complément de reconnaissance de la route','Plusieurs positions GPS réelles, au plus une demande toutes les deux minutes quand OSM ne fournit pas de limitation exploitable.',chipBtn(p,'tt767:snap:1','Activé',store.get('tomtomSnap767',true)!==false)+chipBtn(p,'tt767:snap:0','Désactivé',store.get('tomtomSnap767',true)===false))
  +setRow(p,'Accès aux adresses',S.test||'Un test vérifie les adresses ; le bouton précédent vérifie la circulation.',chipBtn(p,'tt767:test','Tester les adresses'))
  +`<p style="font-size:12px;line-height:1.5;color:${p.mut}">Compteur de cet appareil (${esc(count.month)}) : adresses ${count.reverse||0}/${LIMITS.reverse}, reconnaissance ${count.snap||0}/${LIMITS.snap}, circulation ${count.flow||0}/${LIMITS.flow}. Les plafonds locaux gardent une marge ; le quota du compte se consulte chez TomTom. Données © TomTom et © OpenStreetMap. La clé préconfigurée est fournie avec cette version publique. Une clé personnelle différente reste prioritaire sur cet appareil.</p>`;
 };
 const act0=window.act;window.act=function(a){
  if(a==='tt767:test'){test().catch(()=>{});return;}
  if(typeof a==='string'&&a.startsWith('tt767:')){const [,what,value]=a.split(':');if(what==='road'||what==='snap'){store.set(what==='road'?'tomtomRoad767':'tomtomSnap767',value==='1');clear();render();}return;}
  const oldKey=key(),r=act0.apply(this,arguments);if(key()!==oldKey)clear();return r;
 };
 window.TomTom767={S,enabled,usage,limits:LIMITS,speed,posted,osmSpeed,osmLimit,reverseData,snapData,reverse,snap,road,address,addressResult,record,tick,apply,hud,request,clear,test};
})();
