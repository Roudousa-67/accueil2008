/* Catalogue géolocalisé mondial. Les dossiers intégrés ne sont pas un inventaire exhaustif. */
(() => {
 'use strict';
 const fold=Regions777.fold,clean=s=>String(s||'').trim().slice(0,120);
 const slug=s=>{const x=fold(s),ascii=x.replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70);if(ascii)return ascii;let h=2166136261;for(const c of x)h=Math.imul(h^c.charCodeAt(0),16777619);return x?'lieu-'+(h>>>0).toString(16):'';};
 function scope(a){
  const cc=/^[a-z]{2}$/.test(String(a.cc||'').toLowerCase())?String(a.cc).toLowerCase():'',city=clean(a.city),region=clean(a.reg||a.dep),postal=clean(a.cp);
  const tile=City768.valid()?Math.floor(loc.lat/.06)+'_'+Math.floor(loc.lon/.08):'';
  const path=[cc||'xx',slug(region)||'proximite',city?[slug(city),slug(postal)].filter(Boolean).join('-'):'secteur-'+tile].join('/');
  return {city,cc,region,postal,path,key:city||tile?'777|'+path:''};
 }
 function query(area,p){
  const scope=area?'(area.city)':`(around:6000,${p.lat.toFixed(5)},${p.lon.toFixed(5)})`;
  return `[out:json][timeout:20][maxsize:134217728];${area?'area('+area+')->.city;':''}(nwr["tourism"~"^(museum|attraction|viewpoint|gallery)$"]["name"]${scope};nwr["historic"]["name"]${scope};nwr["heritage"]["name"]${scope};nwr["building"~"^(cathedral|castle|palace)$"]["name"]${scope};nwr["amenity"="place_of_worship"]["name"]${scope};nwr["leisure"="park"]["wikidata"]["name"]${scope};nwr["man_made"="tower"]["name"]${scope};);out center tags;`;
 }
 function seeds(c){if(!City768.valid())return [];return (window.MonumentData777?.records||City768.LANDMARKS).filter(m=>(!c.cc||!m.cc||m.cc===c.cc)&&hav(loc.lat,loc.lon,m.lat,m.lon)<35).map(m=>({...m,wikidata:/^Q\d+$/.test(m.id)?m.id:m.wikidata||'',regional:fold(m.city)!==fold(c.city)}));}
 let merged={rows:null,key:'',value:[],at:0};
 function augment(rows,c){if(merged.rows===rows&&merged.key===c.key&&Date.now()-merged.at<1000)return merged.value;const out=[...rows];for(const m of seeds(c)){const i=out.findIndex(r=>r.id===m.id||m.wikidata&&r.wikidata===m.wikidata);if(i<0)out.push(m);else out[i]={...m,...out[i],primarySource:m.primarySource||out[i].primarySource};}merged={rows,key:c.key,value:out,at:Date.now()};return out;}
 function cached(c){if(!City768.valid())return null;const row=store.get('monuments777Cache',[]).find(x=>x.key===c.key),age=row&&Date.now()-row.at;if(!row||age<0||age>604800000||!row.origin||!Number.isFinite(row.origin.lat)||!Number.isFinite(row.origin.lon)||hav(loc.lat,loc.lon,row.origin.lat,row.origin.lon)>40||!Array.isArray(row.items))return null;return row;}
 function remember(c,value){
  const row={...value,key:c.key,path:c.path,country:c.cc,region:c.region,city:c.city},old=store.get('monuments777Cache',[]).filter(x=>x.key!==c.key),out=[];let size=0;
  // Le cache public est borné : un trajet ne remplit pas tout le stockage des réglages.
  for(const x of [row,...old]){const n=JSON.stringify(x).length;if(size+n>800000||out.length>=24)continue;out.push(x);size+=n;}store.set('monuments777Cache',out);
 }
 function fileName(value){
  let s=String(value||'').replace(/^File:/i,'');if(/^(?:javascript|data|file|ftp):/i.test(s))return '';if(/^https?:/i.test(s)){
   let u;try{u=new URL(s);}catch(e){return '';}
   const path=u.pathname;if(u.protocol!=='https:')return '';
   if(u.hostname==='commons.wikimedia.org'){const m=path.match(/^\/wiki\/(?:File:|Special:FilePath\/|Special:Redirect\/file\/)(.+)$/i);s=m?m[1]:'';}
   else if(['upload.wikimedia.org','thumb.wikimedia.org'].includes(u.hostname)){const m=path.match(/^\/wikipedia\/commons\/(?:thumb\/)?[a-f0-9]\/[a-f0-9]{2}\/([^/]+)/i);s=m?m[1]:'';}else return '';
   try{s=decodeURIComponent(s);}catch(e){return '';}
  }
  return s&&s.length<=300&&!/[/\\<>]/.test(s)?s:'';
 }
 async function filename(m){
  let name=fileName(m.image);if(name)return name;
  if(/^Q\d+$/.test(m.wikidata||''))try{const j=await getJSON('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=claims&ids='+m.wikidata);name=fileName(j?.entities?.[m.wikidata]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value);if(name)return name;}catch(e){}
  const wiki=String(m.wikipedia||'').match(/^([a-z]{2,12}(?:-[a-z]{2,12})?):([^<>]{1,220})$/i);if(!wiki)return '';
  const url='https://'+wiki[1].toLowerCase()+'.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=name&titles='+encodeURIComponent(wiki[2]);
  const j=await getJSON(url);return fileName(Object.values(j?.query?.pages||{})[0]?.pageimage);
 }
 function current(){if(!City768.valid())return null;const m=Visits772.current();return m?{...m,d:hav(loc.lat,loc.lon,m.lat,m.lon)*1000}:null;}
 function openOfficial(m){if(!m?.primarySource||!window.MonumentData777?.records.some(x=>x.primarySource===m.primarySource))return false;try{if(typeof A!=='undefined'&&A?.openUrl&&A.openUrl(m.primarySource)!==false)return true;}catch(e){}window.open(m.primarySource,'_blank','noopener,noreferrer');return true;}
 window.Monuments777={openOfficial,scope,slug,query,seeds,augment,cached,remember,fileName,filename,current};
})();
