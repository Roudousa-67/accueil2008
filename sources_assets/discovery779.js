/* La carte du widget ne propose que des lieux proches ; le catalogue complet reste accessible. */
(() => {
 'use strict';
 const radius=()=>store.get('visitsRadius779',2)===1?1:2,on=()=>store.get('visitsCard779',true)!==false;
 function km(m){return City768.valid()&&m&&Number.isFinite(m.lat)&&Number.isFinite(m.lon)?hav(loc.lat,loc.lon,m.lat,m.lon):Infinity;}
 function rows(list){if(!on()||!City768.valid())return [];return list.filter(m=>km(m)<=radius()).sort((a,b)=>km(a)-km(b)||String(a.id).localeCompare(String(b.id)));}
 function available(){return on()&&rows(Visits772.list()).length>0;}
 function distance(m){const d=km(m);return Number.isFinite(d)?(d<1?Math.round(d*100)*10+' m':d.toFixed(1).replace('.',',')+' km')+' ≈':'';}
 window.Discovery779={radius,on,km,rows,available,distance};
 const row=SETCATS.find(c=>c[0]==='Widgets')?.[1].find(c=>c[0]==='Vue voiture et route');if(row){const old=row[1];row[1]=p=>old(p)+setRow(p,'Carte des lieux à proximité','Affiche les lieux seulement dans le rayon choisi. Distance approximative à vol d’oiseau ; le catalogue complet reste consultable.',chipBtn(p,'visits779:toggle',on()?'Affichée':'Masquée',on())+chipBtn(p,'visits779:radius:1','1 km',radius()===1)+chipBtn(p,'visits779:radius:2','2 km',radius()===2))+setRow(p,'Catalogue des visites','Consulter tous les lieux chargés, même si la carte du widget est masquée.',chipBtn(p,'visits772:open','Ouvrir',false));}
 const a0=window.act;window.act=function(a){if(a==='visits779:toggle'){store.set('visitsCard779',!on());}else if(a==='visits779:radius:1'||a==='visits779:radius:2'){store.set('visitsRadius779',Number(a.split(':')[2]));}else return a0.apply(this,arguments);Visits772.S.index=0;Visits772.S.cycleAt=Date.now();render();Visits772.sync();return;};Visits772.sync();
})();
