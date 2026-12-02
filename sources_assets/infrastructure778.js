/* Ouvrages de la route observée : géométrie OSM, niveaux et cap. Aucun pont périodique inventé. */
(() => {
 'use strict';
 const S={roads:[],rails:[],rocks:[],at:0,pos:null,revision:0,cache:null,reading:null,readingKey:'',lastTunnel:null,error:''},on=()=>store.get('infrastructure778',true)!==false;
 const coord=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<85&&Math.abs(p.lon)<=180,metres=(a,b)=>hav(a.lat,a.lon,b.lat,b.lon)*1000,angle=(a,b)=>Math.abs(((a-b+540)%360)-180);
 const bridge=t=>!!t?.bridge&&!/^(no|false|0)$/i.test(t.bridge),tunnel=t=>t?.tunnel==='yes',layer=t=>t?.layer!==undefined&&t?.layer!==null&&t?.layer!==''&&Number.isFinite(Number(t.layer))?Number(t.layer):bridge(t)?1:tunnel(t)?-1:0;
 const roads=/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|road|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$/;
 function parts(at){return on()?`way(around:1600,${at})["highway"]["bridge"]["bridge"!~"^(no|0|false)$"];way(around:1600,${at})["highway"]["tunnel"="yes"];way(around:1600,${at})["railway"="rail"]["bridge"]["bridge"!~"^(no|0|false)$"];way(around:650,${at})["natural"="cliff"];way(around:350,${at})["natural"="bare_rock"];`:'';}
 function parse(j){
  if(!j||j.remark||!Array.isArray(j.elements)||j.elements.length>2500)throw Error('Ouvrages incomplets');const out={roads:[],rails:[],rocks:[]};let count=0;
  for(const e of j.elements){if(!Array.isArray(e.geometry)||e.geometry.length<2)continue;count+=e.geometry.length;if(count>45000)throw Error('Géométrie trop volumineuse');if(!e.geometry.every(coord))continue;const t=e.tags||{},item={id:e.id,tags:{...t},geometry:e.geometry.map(p=>({lat:p.lat,lon:p.lon}))};
   if(roads.test(t.highway)&&!['private','no'].includes(t.access))out.roads.push(item);
   else if(t.railway==='rail'&&bridge(t))out.rails.push(item);
   else if(['cliff','bare_rock'].includes(t.natural))out.rocks.push(item);
  }return out;
 }
 function ingest(j,p,at=Date.now()){
  try{const data=parse(j);Object.assign(S,data,{pos:{lat:p.lat,lon:p.lon},at,revision:S.revision+1,readingKey:'',error:''});return true;}catch(e){S.error=String(e.message);return false;}
 }
 function xy(p,origin){return {x:(p.lon-origin.lon)*111320*Math.cos(origin.lat*Math.PI/180),y:(p.lat-origin.lat)*111320};}
 function project(p,g){
  let best=null,total=0;for(let i=1;i<g.length;i++){const a=xy(g[i-1],p),b=xy(g[i],p),dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);if(L<.01)continue;const raw=-(a.x*dx+a.y*dy)/(L*L),u=Math.max(0,Math.min(1,raw)),distance=Math.hypot(a.x+u*dx,a.y+u*dy),along=total+((i===1&&raw<0||i===g.length-1&&raw>1)?raw:u)*L;
   if(!best||distance<best.distance)best={distance,along,bearing:(Math.atan2(dx,dy)*180/Math.PI+360)%360,index:i,point:{lat:g[i-1].lat+(g[i].lat-g[i-1].lat)*u,lon:g[i-1].lon+(g[i].lon-g[i-1].lon)*u}};total+=L;
  }return best?{...best,length:total}:null;
 }
 const bearing=(a,b)=>{const p=xy(b,a);return (Math.atan2(p.x,p.y)*180/Math.PI+360)%360;};
 const length=g=>g.slice(1).reduce((sum,p,i)=>sum+metres(g[i],p),0);
 function orient(way,p,heading){
  let g=way.geometry;if(!g?.length)return null;const pr=project(p,g);if(!pr)return null;const reverse=way.tags.oneway==='-1'||(!['yes','1'].includes(way.tags.oneway)&&heading!==null&&angle(heading,pr.bearing)>90);
  if(reverse)g=[...g].reverse();const q=project(p,g);if(heading!==null&&angle(heading,q.bearing)>55)return null;return {way,geometry:g,projection:q};
 }
 function chain(way,p,heading,all){
  const first=orient(way,p,heading);if(!first||first.projection.distance>Math.max(7,Math.min(15,p.acc||10)))return null;
  const steps=[{...first,start:-first.projection.along,end:first.projection.length-first.projection.along}],used=new Set([String(way.id)]);let end=steps[0].end;
  while(end<900&&steps.length<18&&heading!==null){const prev=steps[steps.length-1],g=prev.geometry,tail=g[g.length-1],bearingOut=bearing(g[g.length-2],g[g.length-1]),candidates=[];
   for(const w of all){if(used.has(String(w.id)))continue;let next=null;if(metres(tail,w.geometry[0])<3&&w.tags.oneway!=='-1')next=w.geometry;else if(metres(tail,w.geometry[w.geometry.length-1])<3&&!['yes','1'].includes(w.tags.oneway))next=[...w.geometry].reverse();if(!next)continue;const b=bearing(next[0],next[1]);if(angle(bearingOut,b)>=150)continue;candidates.push({way:w,geometry:next});}
   // Sans itinéraire choisi, ne pas deviner quelle branche sera prise.
   if(candidates.length!==1)break;const next=candidates[0],L=length(next.geometry);steps.push({...next,start:end,end:end+L});end+=L;used.add(String(next.way.id));
  }return {steps,projection:first.projection};
 }
 function intersection(a,b,c,d){
  const B=xy(b,a),C=xy(c,a),D=xy(d,a),sx=D.x-C.x,sy=D.y-C.y,den=B.x*sy-B.y*sx;if(Math.abs(den)<.01)return null;const u=(C.x*sy-C.y*sx)/den,v=(C.x*B.y-C.y*B.x)/den;if(u<0||u>1||v<0||v>1)return null;return {u,v,slope:(B.x*sx+B.y*sy)/(B.y*sx-B.x*sy),angle:angle((Math.atan2(B.x,B.y)*180/Math.PI+360)%360,(Math.atan2(sx,sy)*180/Math.PI+360)%360)};
 }
 function derive(way,p,heading,all,rails){
  const route=chain(way,p,heading,all);if(!route)return null;const crossings=[],ranges=[];
  for(const step of route.steps){const t=step.way.tags;if(tunnel(t)){const last=ranges[ranges.length-1];if(last&&step.start-last.end<3){last.end=step.end;last.ids.push(step.way.id);}else ranges.push({id:step.way.id,ids:[step.way.id],name:t.name||'',start:step.start,end:step.end});}
   for(const other of [...rails,...all.filter(w=>bridge(w.tags)&&String(w.id)!==String(step.way.id))]){if(!bridge(other.tags)||layer(other.tags)<=layer(t))continue;let cumulative=0;
    for(let i=1;i<step.geometry.length;i++){const L=metres(step.geometry[i-1],step.geometry[i]);for(let j=1;j<other.geometry.length;j++){const hit=intersection(step.geometry[i-1],step.geometry[i],other.geometry[j-1],other.geometry[j]);if(!hit||Math.min(hit.angle,180-hit.angle)<3)continue;const distance=step.start+cumulative+L*hit.u;if(distance< -25||distance>650||crossings.some(x=>x.id===other.id&&Math.abs(x.distance-distance)<12))continue;crossings.push({id:other.id,kind:other.tags.railway?'rail':'road',name:other.tags.name||'',distance,angle:hit.angle,slope:hit.slope,tags:other.tags,roadLayer:layer(t),layer:layer(other.tags)});}cumulative+=L;}
   }
  }
  const directionKnown=heading!==null||['yes','1','-1'].includes(way.tags.oneway);
  const interval=ranges.find(r=>r.end>0&&r.start<450),inside=interval&&interval.start<=0&&route.projection.along>=0&&route.projection.along<=route.projection.length;
  const roadBridge=route.steps.find(s=>bridge(s.way.tags)&&s.start<=0&&s.end>0);
  return {known:true,roadId:way.id,crossings:crossings.sort((a,b)=>a.distance-b.distance),roadBridge:roadBridge?{id:roadBridge.way.id,remaining:roadBridge.end,tags:roadBridge.way.tags}:null,tunnel:interval?{...interval,length:interval.end-interval.start,inside:!!inside,progress:Math.max(0,-interval.start),remaining:directionKnown?interval.end:null,estimated:false,source:'OpenStreetMap'}:null,route};
 }
 function none(reason=''){return {known:false,reason,crossings:[],roadBridge:null,tunnel:null};}
 function current(){
  if(!on())return none();const now=Date.now(),p=typeof loc!=='undefined'?loc:null;let way=window.Road723?.match;
  if(Road723.cache!==S.cache&&Road723.at&&coord(Road723.pos)){S.cache=Road723.cache;ingest({elements:Road723.cache},Road723.pos,Road723.at);}
  const fresh=coord(p)&&Number.isFinite(p.ts)&&now-p.ts>=0&&now-p.ts<15000&&Number.isFinite(p.acc)&&p.acc<=35;
  const key=[p?.ts,p?.lat,p?.lon,p?.brg,p?.acc,way?.id,Road723.at,S.revision,Math.floor(now/250)].join('|');if(key===S.readingKey)return S.reading;
  let out=none();
  if(fresh&&now-Road723.at>=0&&now-Road723.at<600000&&coord(Road723.pos)&&metres(p,Road723.pos)<2000){
   way=Road723.choose(Road723.cache,p);if(!way){S.lastTunnel=null;S.readingKey=key;S.reading=none('Route incertaine');return S.reading;}
   const h=Number.isFinite(p.brg)&&p.brg>=0&&p.brg<360&&Number(curSpeed()?.v)>3?p.brg:City768.heading(),all=[...new Map([...Road723.cache.filter(w=>roads.test(w.tags?.highway)&&Array.isArray(w.geometry)),...S.roads].map(w=>[String(w.id),w])).values()];
   const near=project(p,way.geometry),tt=window.TomTom767?.road(),corroborated=tt?.properties?.partOfTunnel===true;
   const ambiguous=near&&all.some(w=>{if(String(w.id)===String(way.id)||layer(w.tags)===layer(way.tags)&&tunnel(w.tags)===tunnel(way.tags))return false;const q=project(p,w.geometry);return q&&q.distance<near.distance+4&&q.along>12&&q.along<q.length-12&&(h===null||Math.min(angle(h,q.bearing),angle(h,q.bearing+180))<35);});
   if(ambiguous&&!corroborated)out=none('Niveau de route incertain');else out=derive(way,p,h,all,S.rails)||none('Route incertaine');
   if(corroborated&&!out.tunnel?.inside)out={...out,known:true,tunnel:{id:'tomtom',inside:true,name:'',progress:0,remaining:null,length:null,estimated:false,source:'TomTom'}};
   if(out.tunnel?.inside)S.lastTunnel={value:out.tunnel,at:p.ts,speed:S.lastTunnel?.at===p.ts?S.lastTunnel.speed:Math.max(0,Number(curSpeed()?.v)||0),pos:{lat:p.lat,lon:p.lon}};
   else S.lastTunnel=null;
  }else if(S.lastTunnel&&coord(p)){
   const last=S.lastTunnel,age=now-last.at,distance=last.speed/3.6*age/1000;if(age>=0&&age<=30000&&metres(p,last.pos)<120&&last.value.remaining!==null&&distance<last.value.remaining-5)out={known:true,crossings:[],roadBridge:null,tunnel:{...last.value,progress:last.value.progress+distance,remaining:last.value.remaining-distance,estimated:true}};else S.lastTunnel=null;
  }
  S.readingKey=key;S.reading=out;return out;
 }
 function invalidate(){S.readingKey='';S.lastTunnel=null;}
 window.Infrastructure778={S,on,coord,metres,angle,bridge,tunnel,layer,parts,parse,ingest,project,chain,intersection,derive,current,invalidate};
})();
