const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(__dirname+'/../sources_assets/reglagesrapides852.js','utf8');
const idx=fs.readFileSync(__dirname+'/../sources_assets/index.html','utf8');
const v4=fs.readFileSync(__dirname+'/../sources_assets/v4.js','utf8');
assert(v4.includes("APP_VERSION = '8.56'"));
assert(idx.includes('reglagesrapides852.js'));
for(const x of ['data-qr-vide','data-qr-croix','data-qr-catalogue','data-qr-taille','data-qr-reset','a08_qr852_','appuiLong','Modifier','Réinitialiser']) assert(js.includes(x),x);
console.log('v851 OK');
