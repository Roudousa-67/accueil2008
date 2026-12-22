const fs=require('fs'),assert=require('assert');
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const v4=read('sources_assets/v4.js'),tv=read('sources_assets/tv822.js');
// 8.55 : publication des modifications 8.50-8.54, page Paramètres IPTV réparée.
assert(v4.includes("APP_VERSION = '8.58'"),'APP_VERSION 8.58');
assert(v4.indexOf("['8.55'")>=0&&v4.indexOf("['8.55'")<v4.indexOf("['8.54'"),'journal 8.55 en premier');
assert(v4.indexOf("['8.54'")<v4.indexOf("['8.53'")&&v4.indexOf("['8.53'")<v4.indexOf("['8.52'"),'journal 8.53 entre 8.54 et 8.52');
// Cause du plantage Paramètres Télé : gear_svg utilisé sans être défini.
assert(tv.includes("const gear_svg = '<svg data-tv853-gear=\"1\""),'gear_svg défini une fois');
assert((tv.match(/gear_svg/g)||[]).length>=4,'gear_svg utilisé (en-tête paramètres, accueil TV, barre)');
assert(tv.includes('Paramètres de la Télé')&&tv.includes('data-tv853-settings'),'page paramètres ludique 8.53');
// Tests alignés sur les comportements validés (échecs en cascade run 101).
assert(read('tests/v805.cjs').includes('page Parkings retirée'),'v805 : Parkings retirée 8.50');
assert(read('tests/v830.cjs').includes('Paramètres de la Télé ludique (8.53)'),'v830 : textes 8.53');
assert(read('tests/v841.cjs').includes('handler.postDelayed(this, 700L)'),'v841 : bande reposée 700 ms');
assert(read('tests/v844.cjs').includes('[120, 400, 1200, 2800]'),'v844 : rafale 8.50');
const rel=JSON.parse(read('distribution/release855.json'));
assert(rel.version==='8.55'&&rel.apk.includes('v8.55')&&(rel.sha256===''||/^[0-9a-f]{64}$/.test(rel.sha256)),'release855');
const pkg=JSON.parse(read('tests/package.json'));
assert(pkg.scripts.test.includes('node v853.cjs && node v855.cjs && node v856.cjs && node v857.cjs && node v858.cjs && node native738.cjs'),'package.json : v856 après v855');
console.log('v855 OK');
