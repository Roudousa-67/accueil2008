/* Fréquentation personnelle : un passage par trajet et par zone, échelle fixe. */
(() => {
 'use strict';
 const CELL=.0015,DAY=86400000,S={period:String(store.get('heat772Period','all')),driver:'all',map:null,el:null,layer:null,renderer:null,token:0,view:null,result:null,cache:new Map(),summary:null};
 const color=n=>n>=10?'#f04438':n>=5?'#fb8634':n>=2?'#f5b940':'#f6e3a4';
 const safe=(f,d)=>{try{return f();}catch(e){return d;}};
 const pause=()=>new Promise(r=>setTimeout(r,0));
 function signature(t){return [t.id,t.t0,t.t1,t.n,t.km,t.driver733].join('|');}
 async function track(t,token){
  const key=signature(t);if(S.cache.has(key))return S.cache.get(key);
  const pts=safe(()=>trkLoad(t.id),[]),seen=new Set();
  for(let i=0;i<pts.length;i++){
   if(token!=null&&token!==S.token)return null;
   const p=pts[i],lat=p?.[0],lon=p?.[1];if(Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=85&&Math.abs(lon)<=180)seen.add(Math.round(lat/CELL)+':'+Math.round(lon/CELL));
   if(i&&i%1500===0)await pause();
  }
  S.cache.set(key,seen);while(S.cache.size>300)S.cache.delete(S.cache.keys().next().value);return seen;
 }
 async function aggregate(idx,period='all',driver='all',now=Date.now(),token=null){
  const days=['7','30','365'].includes(String(period))?Number(period):0,cut=days?now-days*DAY:-Infinity,m=new Map();let trips=0;
  const rows=idx.filter(t=>Number(t.t0)>=cut&&Number(t.t0)<=now&&(driver==='all'||String(t.driver733??'unknown')===String(driver))).sort((a,b)=>(a.t0||0)-(b.t0||0));
  for(const t of rows){if(token!=null&&token!==S.token)return null;const seen=await track(t,token);if(!seen)return null;trips++;
   for(const k of seen){const old=m.get(k)||{n:0,first:t.t0,last:t.t0};old.n++;old.first=Math.min(old.first,t.t0);old.last=Math.max(old.last,t.t0);m.set(k,old);}
   await pause();
  }
  return {m,trips,period,driver};
 }
 function panel(p){
  const names=safe(()=>profiles(),[]);return `<div class="heat772-controls"><label>Période <select data-heat772="period">${[['7','7 jours'],['30','30 jours'],['365','1 an'],['all','Tout l’historique']].map(([v,l])=>`<option value="${v}" ${S.period===v?'selected':''}>${l}</option>`).join('')}</select></label><label>Conducteur <select data-heat772="driver">${[['all','Tous'],...names.map((x,i)=>[String(i),x]),['unknown','Non renseigné']].map(([v,l])=>`<option value="${v}" ${S.driver===v?'selected':''}>${esc(l)}</option>`).join('')}</select></label><button data-act="heat772:center">Tout voir</button></div><div id="heat759" style="height:300px;border-radius:12px;overflow:hidden;margin-top:8px"></div><div class="heat772-legend">${[[1,'1 passage'],[2,'2–4'],[5,'5–9'],[10,'10 et +']].map(([n,l])=>`<span><i style="background:${color(n)}"></i>${l}</span>`).join('')}</div><p data-heat772-status style="font-size:12px;color:${p.mut}">Chargement des trajets…</p><p style="font-size:12px;color:${p.mut}">Ta fréquentation personnelle, pas les bouchons. Un trajet compte une fois par zone (environ 160 m). Touche une zone pour ses passages et ses dates. © contributeurs OpenStreetMap · fond de carte selon le fournisseur affiché.</p>`;
 }
 function dispose(){S.token++;if(S.map){S.view=safe(()=>({center:S.map.getCenter(),zoom:S.map.getZoom()}),S.view);safe(()=>S.map.remove());}S.map=null;S.el=null;S.layer=null;}
 function fit(){if(S.result?.m.size&&S.map){const pts=[...S.result.m.keys()].map(k=>k.split(':').map(v=>Number(v)*CELL));S.map.fitBounds(pts,{padding:[24,24],maxZoom:15});}}
 function popup(o){const date=t=>new Date(t).toLocaleDateString('fr-FR');return `<b>${o.n} passage${o.n>1?'s':''}</b><br>Premier : ${date(o.first)}<br>Dernier : ${date(o.last)}<br>Un passage maximum par trajet dans cette zone.`;}
 async function update(first=false){
  const token=++S.token,el=S.el;if(!el||!S.map)return;const status=document.querySelector('[data-heat772-status]');if(status)status.textContent='Chargement des trajets…';
  const result=await aggregate(safe(()=>trkIndex(),[]),S.period,S.driver,Date.now(),token);if(!result||token!==S.token||!el.isConnected)return;
  S.result=result;if(S.layer)S.layer.clearLayers();const renderer=S.renderer;const pts=[...result.m];
  for(let i=0;i<pts.length;i++){
   if(token!==S.token)return;const [key,o]=pts[i],latlon=key.split(':').map(v=>Number(v)*CELL);
   L.circleMarker(latlon,{renderer,radius:6,stroke:true,color:color(o.n),weight:.5,fillColor:color(o.n),fillOpacity:.73}).bindPopup(popup(o)).addTo(S.layer);
   if(i&&i%350===0)await pause();
  }
  if(status)status.textContent=result.trips+' trajet'+(result.trips>1?'s':'')+' · '+result.m.size+' zone'+(result.m.size>1?'s':'')+(result.m.size?' · échelle de couleurs fixe':' · Aucun tracé sur cette période.');
  if(first&&!S.view)fit();S.map.invalidateSize();
  if(S.period==='all'&&S.driver==='all'){
   const wk=Stats759.weekKey(Date.now()),prevWk=Stats759.weekKey(Date.now()-7*DAY);let week=0,prev=0;for(const o of result.m.values()){const w=Stats759.weekKey(o.first);if(w===wk)week++;if(w===prevWk)prev++;}S.summary={total:result.m.size,week,prev,km2:result.m.size*.0176};
   const ex=document.querySelector('[data-explore772]');if(ex)ex.textContent=week+' nouvelles zones cette semaine · '+result.m.size+' zones parcourues au total.';
  }
 }
 async function mount(){
  const el=document.getElementById('heat759');if(!el){if(S.map)dispose();return;}if(S.el===el&&S.map)return;
  if(typeof L==='undefined'){try{await Maps738.ensure();}catch(e){const s=document.querySelector('[data-heat772-status]');if(s)s.textContent='Fond de carte indisponible. Tes trajets restent enregistrés.';return;}if(!el.isConnected)return;}
  if(S.el===el&&S.map)return;
  dispose();S.el=el;S.map=L.map(el,{preferCanvas:true,zoomControl:true,attributionControl:true}).setView(S.view?.center||[48.58,7.75],S.view?.zoom||10);
  if(window.Maps738)Maps738.tiles(S.map,{traffic:false});S.renderer=L.canvas({padding:.3});S.layer=L.layerGroup().addTo(S.map);update(true);
 }
 document.addEventListener('change',e=>{const k=e.target?.dataset?.heat772;if(!['period','driver'].includes(k))return;const v=e.target.value;if(k==='period'&&!['7','30','365','all'].includes(v))return;S[k]=v;if(k==='period')store.set('heat772Period',v);update();});
 const a0=window.act;window.act=function(a){if(a==='heat772:center'){S.view=null;fit();return;}return a0.apply(this,arguments);};
 const r0=window.render;window.render=function(){const r=r0.apply(this,arguments);if(typeof tab!=='undefined'&&tab==='trips'&&typeof tripSub!=='undefined'&&tripSub==='bilan')setTimeout(mount,0);else if(S.map)dispose();return r;};
 const css=document.createElement('style');css.textContent='.heat772-controls{display:flex;gap:8px;flex-wrap:wrap;align-items:end;font-size:12px}.heat772-controls label{display:flex;gap:3px;flex-direction:column}.heat772-controls select,.heat772-controls button{height:35px;border:1px solid #8399ac70;background:#1b3449;color:#fff;border-radius:7px;padding:0 8px}.heat772-legend{display:flex;gap:12px;flex-wrap:wrap;font:12px Inter,Arial,sans-serif;margin-top:10px}.heat772-legend i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:4px;vertical-align:-2px}';document.head.appendChild(css);
 window.Heat772={S,CELL,color,signature,track,aggregate,panel,mount,update,dispose,fit,popup};
})();
