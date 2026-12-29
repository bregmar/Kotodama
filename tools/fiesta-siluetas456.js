// Ejecutar desde la raíz con node tools/fiesta-siluetas456.js
const fs = require('node:fs'), assert = require('node:assert/strict');
const s = fs.readFileSync('fiesta.js', 'utf8');
const { pjCut, pjImg, SILUETAS } = Function(s.slice(s.indexOf('const SILUETAS ='), s.indexOf('G.FZ_PJINFO =')) + 'return { pjCut, pjImg, SILUETAS }')();
assert.equal(SILUETAS.size,19);
for (const id of SILUETAS) {
  const path = pjCut(id);
  assert.equal(pjImg(id), path);
  const b = fs.readFileSync(path);
  assert.equal(b.toString('ascii', 8, 16), 'WEBPVP8X');
  assert(b[20] & 16, id + ' necesita canal alfa');
  assert.equal(b.readUIntLE(24, 3), 799);
  assert.equal(b.readUIntLE(27, 3), 799);
}
assert.equal(pjCut('maneki'), 'img/fiesta/pj-cut/maneki.webp');
assert.equal(pjImg('otro'), 'img/fiesta/pj/otro.png');
console.log('19 siluetas WebP transparentes enlazadas y dos rutas alternativas');
const equipos=fs.readFileSync('fiesta-equipos.js','utf8');
assert(equipos.includes('const src = x.cutImg(c);'));
assert(!equipos.includes('img/fiesta/equipos/'));
