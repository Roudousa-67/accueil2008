/* Clé TomTom préconfigurée à la demande du propriétaire. Fichier public. */
(() => {
 'use strict';
 const DEFAULT_KEY = "1ksbOy1QdhdFfpTVRoRrLS3dJyX2qNmz";
 const DISABLED='tomtomDefaultDisabled781';
 const current=()=>String(store.get('tomtomKey740','')||'').trim();
 function remember(value){
  const key=String(value||'').trim();
  store.set('tomtomKey740',key);
  store.set(DISABLED,!key);
  store.flush();
  return !!key;
 }
 function install(){
  if(current()||store.get(DISABLED,false)===true)return false;
  remember(DEFAULT_KEY);return true;
 }
 function restore(){remember(DEFAULT_KEY);return true;}
 window.TomTomConfig781={install,remember,restore,isDefault:()=>current()===DEFAULT_KEY};
 install();
})();

