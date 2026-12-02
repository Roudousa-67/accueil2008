/* Marquages de circulation illustratifs ; la couche cartographique TomTom reste distincte. */
(() => {
 'use strict';
 const style=()=>store.get('trafficStyle772','lines')==='both'?'both':'lines';
 function status(){
  const T=window.V740&&V740.T,now=Date.now(),unknown={kind:'unknown',text:'Trafic indisponible',color:'#b8c5cc',age:0};
  if(store.get('traffic740',true)===false)return {...unknown,text:'Trafic désactivé'};
  if(!T||T.error||!City768.valid()||now<T.at||now-T.at>=180000||T.pos&&hav(loc.lat,loc.lon,T.pos.lat,T.pos.lon)>1.5)return unknown;
  const entries=(T.last||[]).filter(r=>Number.isFinite(r.cur)&&Number.isFinite(r.free)&&r.cur>=0&&r.free>=15);
  if(!entries.length)return unknown;
  const rank=r=>r.closed?3:r.cur/r.free<.5?2:r.cur/r.free<.75?1:0;
  const r=entries.reduce((a,b)=>rank(b)>rank(a)?b:a),k=rank(r),kind=['fluid','slow','jam','closed'][k],color=['#8edeac','#ffb449','#ff4b45','#ff4b45'][k];
  return {kind,color,text:['Fluide','Ralenti','Bouchon','Route fermée'][k]+(r.km?' · devant':' · ici'),age:Math.floor((now-T.at)/1000),sample:r};
 }
 function lines(api){
  if(store.get('on_traf766',true)===false)return;
  const s=status();if(!['slow','jam','closed'].includes(s.kind))return;
  const {c}=api,motor=api.scene==='autoroute',point=motor?api.mq:api.P,ks=motor?[.12,.555,1.08]:[.025,.995];
  c.save();c.strokeStyle=s.color;c.lineCap='round';c.lineJoin='round';
  // Même déplacement et même projection que les tirets blancs, jamais sur le sens opposé.
  const step=motor?14:12,start=Math.floor((api.roadTravel-10)/step)*step;
  for(let z=start;z<api.roadTravel+420;z+=step){const rel=z-api.roadTravel;if(rel<0)continue;const q=api.depthQ(rel),q2=api.depthQ(rel+5.5);if(q<.055||q>1.1)continue;
   for(const k of ks){const a=point(q,k),b=point(q2,k);c.lineWidth=Math.max(.6,4*q);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
  }
  c.restore();
 }
 const exit=()=>{const h=window.Highway738;if(!h||!h.prefs().exits)return null;const d=h.signs(),e=d&&d.exit;return e&&e.d<=1&&e.d>.03?e:null;};
 function sync(){
  document.querySelectorAll('#screen [data-roadbox][data-road728]').forEach(box=>{
   box.dataset.trafficStyle772=style();const s=status();let b=box.querySelector('.traffic772');
   if(!b){b=document.createElement('button');b.className='traffic772';b.dataset.act='road772:traffic';box.appendChild(b);}
   b.textContent=s.text;b.style.setProperty('--traffic',s.color);b.dataset.kind=s.kind;b.setAttribute('aria-label',s.text+' : détails de la mesure de circulation');
   const r=box.getBoundingClientRect(),sp=box.querySelector('.roadSpeed728'),weather=box.querySelector('.roadWeather728');
   const bottom=sp?sp.getBoundingClientRect().bottom-r.top:r.height*.35;b.style.top=Math.min(r.height*.62,bottom+4)+'px';
   let panel=box.querySelector('.exit772');const e=exit();if(!e){if(panel)panel.remove();return;}
   if(!panel){panel=document.createElement('div');panel.className='exit772';box.appendChild(panel);}
   const dest=(e.dest||[]).concat(e.destRef||[]).filter(Boolean);panel.innerHTML=`<b>↗ SORTIE ${esc(e.ref||'')}</b><span>${esc(dest.join(' · ')||'Destination non renseignée')}</span><small>${e.approx!==false?'≈ ':''}${e.d>.94?'1 km':Math.round(e.d*20)*50+' m'}</small>`;
   panel.style.top=Math.min(r.height*.58,weather?weather.getBoundingClientRect().bottom-r.top+5:r.height*.4)+'px';
  });
 }
 function detail(){
  const s=status(),r=s.sample;let el=document.querySelector('.road772-detail');if(el)el.remove();
  el=document.createElement('div');el.className='places770-dialog road772-detail';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','État de la circulation');
  el.innerHTML=`<section class="places770-card"><header><h2>Circulation</h2><button>Fermer</button></header><p>${esc(s.text)}${r?' : '+Math.round(r.cur)+' km/h, contre '+Math.round(r.free)+' km/h en circulation libre.':''}</p><p>${r?'Mesure TomTom reçue il y a '+s.age+' s. Actualisation au plus toutes les deux minutes.':'Aucune mesure récente exploitable. Une absence de données ne signifie pas que la route est fluide.'}</p><p>Orange : ralentissement. Rouge : bouchon ou fermeture. Les tirets sont une indication dans le décor, pas une localisation exacte des files. Les points mesurés devant toi peuvent correspondre à une route voisine dans les virages. La carte de circulation utilise la couche géographique du fournisseur.</p></section>`;
  const close=()=>{el.remove();document.removeEventListener('keydown',key);};const key=e=>{if(e.key==='Escape')close();};el.querySelector('button').onclick=close;el.onclick=e=>{if(e.target===el)close();};document.addEventListener('keydown',key);document.body.appendChild(el);el.querySelector('button').focus();
 }
 const css=document.createElement('style');css.textContent='[data-traffic-style772] .alert740[data-source="trafic"]{display:none}.traffic772{position:absolute;left:4%;z-index:8;max-width:43%;border:1px solid var(--traffic);border-radius:12px;color:#fff;background:#102b40e8;font:600 10px/1.2 Inter,Arial,sans-serif;padding:3px 7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.traffic772:before{content:"";display:inline-block;width:6px;height:6px;margin-right:5px;border-radius:50%;background:var(--traffic)}.exit772{position:absolute;right:4%;z-index:8;width:39%;border:1px solid #eff8ff;border-radius:5px;background:#146144ed;color:#fff;padding:4px 6px;box-sizing:border-box;box-shadow:0 2px 5px #0006;font:10px/1.2 Inter,Arial,sans-serif}.exit772 b,.exit772 span,.exit772 small{display:block}.exit772 span{font-size:11px;margin-top:2px;max-height:2.5em;overflow:auto}.exit772 small{text-align:right;font-weight:700}';document.head.appendChild(css);
 const r0=window.render;window.render=function(){const r=r0.apply(this,arguments);sync();return r;};
 const a0=window.act;window.act=function(a){if(a==='road772:traffic'){detail();return;}if(a==='road772:lines'||a==='road772:both'){store.set('trafficStyle772',a.split(':')[1]);render();RoadLoop725.invalidate();return;}return a0.apply(this,arguments);};
 const row=SETCATS.find(x=>x[0]==='Widgets')?.[1].find(x=>x[0]==='Vue voiture et route');if(row){const f=row[1];row[1]=p=>f(p)+setRow(p,'Affichage des bouchons','Marquages orange ou rouges selon les mesures TomTom récentes. Le décor est illustratif.',chipBtn(p,'road772:lines','Traits colorés',style()==='lines')+chipBtn(p,'road772:both','Traits et voitures',style()==='both'));}
 window.Road772={style,status,lines,sync,exit,detail};Decor766.trafficLines(lines);setInterval(sync,1000);sync();
})();
