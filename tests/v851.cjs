const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(__dirname+'/../sources_assets/reglagesrapides851.js','utf8');
const idx=fs.readFileSync(__dirname+'/../sources_assets/index.html','utf8');
const v4=fs.readFileSync(__dirname+'/../sources_assets/v4.js','utf8');
assert(v4.includes("APP_VERSION = '8.51'"));
assert(idx.includes('reglagesrapides851.js'));
for(const x of ['data-qr-ajouter','data-qr-retirer','data-qr-gauche','data-qr-droite','data-qr-taille','data-qr-reset','a08_qr851_','appuiLong','Modifier','Réinitialiser']) assert(js.includes(x),x);
console.log('v851 OK');
