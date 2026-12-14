/* Catalogue municipal OSM, photos libres Wikimedia à la demande. Aucun itinéraire touristique inventé. */
(() => {
 'use strict';
 const S={key:'',city:'',items:[],at:0,origin:null,busy:false,error:'',retry:0,generation:0,index:0,cycleAt:0,dialog:null,page:0,photoBusy:false,photos:new Map(),photoRetry:new Map(),cache:new Map()};
 const enabled=()=>store.get('visits770',true)!==false,fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase(),coord=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180;
 function context(){const c=City768.context(),city=String(c.city||'').trim().slice(0,100),cc=String(c.cc||'').toLowerCase();return window.Monuments777?Monuments777.scope(c):{city,cc,key:city?cc+'|'+fold(city):''};}
 function fallback(c){return City768.LANDMARKS.filter(m=>fold(m.city)===fold(c.city)&&(!c.cc||!m.cc||c.cc===m.cc)&&coord(m)&&hav(loc.lat,loc.lon,m.lat,m.lon)<40).map(m=>({...m,wikidata:m.id}));}
 function list(){const c=context();if(!City768.valid())return [];let rows=c.key===S.key&&S.items.length?S.items:window.Monuments777&&Monuments777.cached(c)?.items||fallback(c);if(window.Monuments777)rows=Monuments777.augment(rows,c);return window.LocalMemo776?LocalMemo776.merge(rows):rows;}
 function query(area,p){
  if(window.Monuments777)return Monuments777.query(area,p);
  const scope=area?'(area.city)':`(around:6000,${p.lat.toFixed(5)},${p.lon.toFixed(5)})`;
  return `[out:json][timeout:20][maxsize:134217728];${area?'area('+area+')->.city;':''}(nwr["tourism"~"^(museum|attraction|viewpoint|gallery)$"]["name"]${scope};nwr["historic"~"^(castle|monument|memorial|archaeological_site|ruins)$"]["name"]${scope};nwr["building"="cathedral"]["name"]${scope};nwr["amenity"="place_of_worship"]["wikidata"]["name"]${scope};nwr["leisure"="park"]["wikidata"]["name"]${scope};nwr["man_made"="tower"]["wikidata"]["name"]${scope};);out center tags;`;
 }
 function areaId(rows,p){
  for(const a of Array.isArray(rows)?rows:[]){const b=Array.isArray(a.boundingbox)?a.boundingbox.map(Number):[];if(b.length!==4||!b.every(Number.isFinite)||b[1]-b[0]>2||b[3]-b[2]>3||p.lat<b[0]-.02||p.lat>b[1]+.02||p.lon<b[2]-.03||p.lon>b[3]+.03)continue;
   const id=Number(a.osm_id);if(!Number.isSafeInteger(id)||id<=0)continue;if(a.osm_type==='relation')return id+3600000000;if(a.osm_type==='way')return id+2400000000;
  }return null;
 }
 function catalogue(j,city){
  if(!j||!Array.isArray(j.elements)||j.elements.length>12000)throw Error('Catalogue trop volumineux ou incomplet');
  const parsed=Places770.parse(j).pois,out=[];
  for(const p of parsed){if(out.some(q=>p.wikidata&&p.wikidata===q.wikidata||p.id===q.id||fold(p.name)===fold(q.name)&&hav(p.lat,p.lon,q.lat,q.lon)<.15))continue;
   out.push({...p,city});
  }
  const known=p=>City768.LANDMARKS.some(m=>m.id===p.wikidata)?2:p.wikidata?1:0;
  return out.sort((a,b)=>known(b)-known(a)||a.name.localeCompare(b.name,'fr'));
 }
 function adopt(c,value){const previous=S.key===c.key&&S.items[S.index]?.id;S.key=c.key;S.city=c.city;S.items=value.items;S.at=value.at;S.origin=value.origin;S.scope=value.scope;S.index=previous?Math.max(0,S.items.findIndex(m=>m.id===previous)):0;S.cycleAt=Date.now();S.error='';}
 async function refresh(force=false){
  if(!enabled()||!City768.valid())return;
  const c=context();if(!c.key)return;
  if(c.key!==S.key){S.generation++;S.busy=false;S.retry=0;adopt(c,{items:[],at:0,origin:{lat:loc.lat,lon:loc.lon}});if(S.dialog)close();}
  const now=Date.now();if(S.busy||now<S.retry||!force&&S.at&&now-S.at<86400000)return;
  const cached=window.Monuments777&&Monuments777.cached(c)||S.cache.get(c.key)||store.get('visits772Cache',[]).find(x=>x.key===c.key);
  if(!force&&cached&&now>=cached.at&&now-cached.at<86400000&&coord(cached.origin)&&hav(loc.lat,loc.lon,cached.origin.lat,cached.origin.lon)<40&&Array.isArray(cached.items)){adopt(c,cached);sync();return;}
  const day=new Date(now).toISOString().slice(0,10),q=store.get('visits772Quota',{}),n=q.day===day?Number(q.count)||0:0;
  if(n>=80){S.error='Limite quotidienne atteinte. Le catalogue déjà chargé reste disponible.';S.retry=now+300000;return;}
  const gen=++S.generation,p={lat:loc.lat,lon:loc.lon};S.busy=true;store.set('visits772Quota',{day,count:n+1});
  try{
   const search='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=4&accept-language=fr&q='+encodeURIComponent(c.city)+( /^[a-z]{2}$/.test(c.cc)?'&countrycodes='+c.cc:'')+'&viewbox='+[p.lon-.4,p.lat+.3,p.lon+.4,p.lat-.3].join(',')+'&bounded=1';
   const area=c.city?areaId(await getJSON(search),p):null,j=await getJSON('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query(area,p)),45000);
   const items=catalogue(j,c.city);if(gen!==S.generation||context().key!==c.key)return;
   adopt(c,{items,at:Date.now(),origin:p,scope:area?'ville':'proximité'});S.scope=area?'ville':'proximité';
   const value={key:c.key,items,at:S.at,origin:p,scope:S.scope};S.cache.set(c.key,value);if(window.Monuments777)Monuments777.remember(c,value);while(S.cache.size>6)S.cache.delete(S.cache.keys().next().value);
   try{if(!window.Monuments777){const saved=store.get('visits772Cache',[]).filter(x=>x.key!==c.key);store.set('visits772Cache',[value,...saved].slice(0,3));}}catch(e){}
   sync();if(S.dialog)drawDialog();
  }catch(e){if(gen===S.generation){S.error='Catalogue temporairement indisponible. Réessaie avec Internet.';S.retry=Date.now()+300000;}}
  finally{if(gen===S.generation)S.busy=false;}
 }
 const safeURL=u=>typeof u==='string'&&/^https:\/\/(?:upload|thumb)\.wikimedia\.org\//.test(u);
 const textHTML=s=>{const el=document.createElement('textarea');el.innerHTML=String(s||'').slice(0,4000).replace(/<[^>]*>/g,' ');return (el.value||'').replace(/\s+/g,' ').trim().slice(0,220);};
 function photoInfo(j){
  const pages=j?.query?.pages||{},page=Object.values(pages)[0],info=page?.imageinfo?.[0],m=info?.extmetadata||{},license=textHTML(m.LicenseShortName?.value),artist=textHTML(m.Artist?.value),url=info?.thumburl;
  if(!safeURL(url)||!(/^(?:CC BY(?:-SA)?(?: [1-4]\.[05])?|CC0(?: 1\.0)?|Public domain|Domaine public)$/i.test(license)))return null;
  return {url,credit:[artist,license].filter(Boolean).join(' · '),source:/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(info.descriptionurl||'')?info.descriptionurl:'https://commons.wikimedia.org/'};
 }
 async function photo(item){
  const key=item.wikidata||item.id;if(!key||S.photos.has(key)||S.photoBusy)return;
  S.photoBusy=true;
  try{
   let filename=window.Monuments777?await Monuments777.filename(item):String(item.image||'').replace(/^File:/,'');
   if(!window.Monuments777&&(!filename||/^https?:/.test(filename))){
    if(!/^Q\d+$/.test(item.wikidata||'')){S.photos.set(key,null);return;}
    const data=await getJSON('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=claims&ids='+item.wikidata);
    filename=data?.entities?.[item.wikidata]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
   }
   if(typeof filename!=='string'||!filename||filename.length>300||/[/\\<>]/.test(filename)){S.photos.set(key,null);return;}
   const j=await getJSON('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=320&titles='+encodeURIComponent('File:'+filename));
   S.photos.set(key,photoInfo(j));while(S.photos.size>160)S.photos.delete(S.photos.keys().next().value);
  }catch(e){S.photos.set(key,null);S.photoRetry.set(key,Date.now()+300000);while(S.photoRetry.size>160)S.photoRetry.delete(S.photoRetry.keys().next().value);}
  finally{S.photoBusy=false;sync();}
 }
 function illustration(m){
  const known=City768.LANDMARKS.find(x=>x.id===m.wikidata||x.id===m.id);if(!known)return '';
  const atlas=known.asset||known.atlas||'monuments',a=City768.A[atlas],r=City768.RECT[atlas]?.[known.index];if(!a?.ready||!r)return '';
  if(!known.thumb772){try{const c=document.createElement('canvas');c.width=68;c.height=82;const x=c.getContext('2d'),scale=Math.min(64/r[2],78/r[3]);x.drawImage(a.image,...r,(68-r[2]*scale)/2,82-r[3]*scale,r[2]*scale,r[3]*scale);known.thumb772=c.toDataURL();}catch(e){return '';}}
  return known.thumb772;
 }
 function suggestions(){return window.Discovery779?Discovery779.rows(list()):list();}
 function current(){const rows=suggestions();return rows.length?rows[S.index%rows.length]:null;}
 function tick(){const now=Date.now();if(!S.dialog&&document.visibilityState!=='hidden'&&typeof tab!=='undefined'&&tab==='home'&&now-S.cycleAt>=12000){const n=suggestions().length;if(n)S.index=(S.index+1)%n;S.cycleAt=now;}sync();refresh();}
 function sync(){
  document.querySelectorAll('.places770-button').forEach(b=>b.remove());
  const available=enabled()&&(typeof tab==='undefined'||tab==='home')&&City768.valid()&&(!window.Discovery779||Discovery779.available());if(!available&&S.dialog)close();
  document.querySelectorAll('#screen [data-roadbox][data-road728]').forEach(box=>{
   let b=box.querySelector('.visits772');if(!available){if(b)b.remove();return;}
   if(!b){b=document.createElement('button');b.className='visits772';b.dataset.act='visits772:open';box.appendChild(b);}
   const m=current(),c=context(),n=suggestions().length,ph=m&&S.photos.get(m.wikidata||m.id),url=ph?.url||(m?illustration(m):'');
   const sig=[c.key,m?.id,m?.regional,m?.tag,url,n,S.busy,S.error,window.Discovery779&&m?Discovery779.distance(m):''].join('|');if(b.dataset.sig!==sig){b.dataset.sig=sig;b.innerHTML=`${url?`<img alt="${ph?'Photo':'Illustration'} de ${esc(m.name)}" src="${esc(url)}">`:'<span class="visits772-icon" aria-hidden="true">♜</span>'}<span class="visits772-copy"><small>${esc(m?.regional?m.city:m?.tag||'À découvrir')}${m&&window.Discovery779?' · '+esc(Discovery779.distance(m)):''}${n?' · '+(S.index%n+1)+'/'+n:''}</small><b>${esc((m?.name?m.name:'')||(S.busy?'Recherche dans '+c.city:S.error?'Visites indisponibles':c.city?'Visiter '+c.city:'En attente de la ville'))}</b></span>`;if(b.animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)b.animate([{opacity:.65},{opacity:1}],{duration:280});if(ph)b.title=ph.credit;else b.removeAttribute('title');const im=b.querySelector('img');if(im)im.addEventListener('error',()=>{im.style.display='none';},{once:true});}
   b.setAttribute('aria-label',m?'À découvrir à '+(m.city||c.city)+' : '+m.name+'. Ouvrir les '+n+' lieux disponibles.':'Ouvrir les lieux à découvrir');
   // Coordonnées logiques dans la boîte (offsetTop), pas celles de l'écran :
   // la scène est mise à l'échelle et pivotée en portrait, getBoundingClientRect
   // plaçait le bouton hors de sa boîte (coupé au format téléphone).
   const relTop=el=>{let y=0,n=el;while(n&&n!==box){y+=n.offsetTop||0;n=n.offsetParent;}return y;};
   const badge=box.querySelector('.traffic772'),address=box.querySelector('.roadAddress722'),bh=box.clientHeight||box.offsetHeight||0;
   let top=badge?relTop(badge)+(badge.offsetHeight||0)+5:bh*.5;
   const ceiling=address?relTop(address)-4:bh*.87;
   top=Math.max(4,Math.min(top,Math.max(4,bh-28)));
   const hgt=Math.max(24,Math.min(46,ceiling-top,bh-top-4>0?bh-top-4:46));
   b.style.top=top+'px';b.style.height=hgt+'px';b.classList.toggle('visits772-compact',hgt<37);
   if(m){const key=m.wikidata||m.id,retry=S.photoRetry.get(key);if(retry&&Date.now()>retry){S.photos.delete(key);S.photoRetry.delete(key);}if(!S.photos.has(key))photo(m);}
  });
 }
 const distance=m=>{if(!City768.valid())return '';const d=hav(loc.lat,loc.lon,m.lat,m.lon);return d<1?Math.round(d*100)*10+' m':d.toFixed(1).replace('.',',')+' km à vol d’oiseau';};
 function source(m){return /^https:\/\/www\.openstreetmap\.org\/(node|way|relation)\/\d+$/.test(m.source||'')?m.source:/^Q\d+$/.test(m.wikidata||m.id||'')?'https://www.wikidata.org/wiki/'+(m.wikidata||m.id):'';}
 function openURL(url){if(!/^https:\/\/(?:www\.)?(?:wikidata\.org\/wiki\/Q\d+|openstreetmap\.org\/(?:node|way|relation)\/\d+|commons\.wikimedia\.org\/wiki\/File:.+)$/.test(url))return;try{if(typeof A!=='undefined'&&A?.openUrl&&A.openUrl(url)!==false)return;}catch(e){}window.open(url,'_blank','noopener,noreferrer');}
 function close(){if(S.dialog)S.dialog.remove();S.dialog=null;S.cycleAt=Date.now();}
 function open(){
  if(!enabled())return;S.page=0;refresh();drawDialog();
 }
 function drawDialog(){
  const rows=list(),start=S.page*30,slice=rows.slice(start,start+30);if(!S.dialog){S.dialog=document.createElement('div');S.dialog.className='places770-dialog visits772-dialog';S.dialog.setAttribute('role','dialog');S.dialog.setAttribute('aria-modal','true');S.dialog.addEventListener('click',e=>{const b=e.target.closest('[data-visit772]');if(!b){if(e.target===S.dialog)close();return;}const [op,value]=b.dataset.visit772.split(':');if(op==='close')close();else if(op==='page'){S.page=Number(value);drawDialog();}else if(op==='photo'){const m=list()[Number(value)],ph=m&&S.photos.get(m.wikidata||m.id);if(ph)openURL(ph.source);}else if(op==='official'){const m=list()[Number(value)];if(window.Monuments777)Monuments777.openOfficial(m);}else if(op==='memo'){const m=list()[Number(value)];if(window.LocalMemo776)LocalMemo776.openSource(m);}else if(op==='info'){const m=list()[Number(value)];if(m)openURL(source(m));}});document.body.appendChild(S.dialog);}
  S.dialog.setAttribute('aria-label','À découvrir dans '+S.city);
  S.dialog.innerHTML=`<section class="places770-card"><header><h2>À découvrir · ${esc(S.city||context().city||'À proximité')}</h2><button data-visit772="close">Fermer</button></header><p>${rows.length} ${rows.length===1?'lieu disponible':'lieux disponibles'}${S.scope==='proximité'?' à proximité (limite de ville indisponible)':' dans le catalogue local et les suggestions à proximité'}. Tous les lieux reçus défilent progressivement. Le catalogue dépend des contributions disponibles et peut être incomplet. Les informations du lieu permettent de vérifier les accès, horaires et conditions de visite.</p>${S.error?'<p>'+esc(S.error)+'</p>':''}${!rows.length?'<p>'+ (S.busy?'Recherche en cours…':'Aucun lieu disponible pour le moment.')+'</p>':''}${slice.map((m,i)=>{const ph=S.photos.get(m.wikidata||m.id),url=ph?.url||illustration(m);return `<article>${url?`<img class="visits772-list-photo" src="${esc(url)}" alt="${ph?'Photo':'Illustration'} de ${esc(m.name)}" loading="lazy">`:''}<div style="flex:1"><b>${esc(m.name)}</b><small>${esc(m.city||context().city)} · ${esc(distance(m))}</small>${m.memo?`<p class="memo776">${esc(m.memo)}</p><small>Vérifié le ${esc(m.checked.split('-').reverse().join('/'))}</small><button data-visit772="memo:${start+i}">Source du mémo et visites</button>`:''}${m.primarySource?`<button data-visit772="official:${start+i}">Site officiel et visites</button>`:''}${ph?`<small>${esc(ph.credit)}</small><button data-visit772="photo:${start+i}">Photo et licence</button>`:''}</div><button data-visit772="info:${start+i}">Infos et visites</button></article>`;}).join('')}<nav>${S.page?`<button data-visit772="page:${S.page-1}">Précédents</button>`:''}<span>${rows.length?' '+(start+1)+'–'+Math.min(start+30,rows.length)+' / '+rows.length:''}</span>${start+30<rows.length?`<button data-visit772="page:${S.page+1}">Suivants</button>`:''}</nav><footer>Lieux : © contributeurs OpenStreetMap (ODbL) · Wikidata (CC0). Photos : Wikimedia Commons, auteur et licence indiqués lorsqu’une photo est disponible. Illustrations intégrées pour certains monuments. La liste dépend des données publiques ; elle ne garantit pas l’ouverture au public.</footer></section>`;
  S.dialog.querySelector('button').focus();
 }
 document.addEventListener('keydown',e=>{if(!S.dialog)return;if(e.key==='Escape'){close();return;}if(e.key==='Tab'){const a=[...S.dialog.querySelectorAll('button')],f=a[0],l=a[a.length-1];if(e.shiftKey&&document.activeElement===f){l.focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===l){f.focus();e.preventDefault();}}});
 const css=document.createElement('style');css.textContent='.visits772{position:absolute;left:4%;width:43%;max-height:50px;z-index:8;display:flex;align-items:center;gap:5px;text-align:left;border:1px solid #d4e8f070;border-radius:8px;background:#102b40e8;color:#fff;padding:3px 5px;box-sizing:border-box;overflow:hidden;font:11px/1.15 Inter,Arial,sans-serif}.visits772 img{height:100%;width:34px;object-fit:cover;border-radius:4px;flex:none}.visits772-icon{font-size:25px;color:#e3cda2}.visits772-copy{min-width:0}.visits772-copy small{display:block;font-size:8px;color:#c5d7e2;white-space:nowrap}.visits772-copy b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:10px;font-weight:600}.visits772-compact img{display:block;width:24px}.visits772-compact .visits772-icon{font-size:18px}.visits772-compact .visits772-copy b{-webkit-line-clamp:1}.visits772-list-photo{width:54px;height:58px;object-fit:contain;flex:none}.visits772-dialog nav{display:flex;gap:12px;align-items:center;justify-content:center;margin:16px 0}';document.head.appendChild(css);
 const a0=window.act;window.act=function(a){if(a==='visits772:open'){open();return;}return a0.apply(this,arguments);};
 const r0=window.render;window.render=function(){const r=r0.apply(this,arguments);sync();return r;};
 window.Visits772={S,context,list,query,areaId,catalogue,refresh,photoInfo,photo,illustration,suggestions,current,tick,sync,open,close};setInterval(tick,1000);sync();
})();
