// Saca PJ_STORY de fiesta.js y su traducción de fiesta-japon-en.tsv -> historias.json
const fs = require('fs'); const R = __dirname + '/../../';
const src = fs.readFileSync(R + 'fiesta.js', 'utf8'); const i = src.indexOf('const PJ_STORY = {'); const j = src.indexOf('\n};', i);
const PJ_STORY = eval('(' + src.slice(i + 17, j + 2) + ')');
const tsv = new Map(fs.readFileSync(R + 'fiesta-japon-en.tsv', 'utf8').split('\n').map(l => l.split('\t')).filter(x => x.length >= 2));
const out = {}; for (const [k, [jp, es]] of Object.entries(PJ_STORY)) out[k] = { jp, es, en: tsv.get(es) || null };
fs.writeFileSync(__dirname + '/historias.json', JSON.stringify(out, null, 1));
console.log(Object.entries(out).map(([k, v]) => k + ' es:' + v.es.length + ' en:' + (v.en ? v.en.length : 'FALTA')).join('\n'));
