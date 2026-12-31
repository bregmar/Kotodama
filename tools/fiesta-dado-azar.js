// node tools/fiesta-dado-azar.js
// En cualquier instante del giro las seis caras son igual de probables y los
// dados no dependen uno del otro. Usa las funciones reales de fiesta.js.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
global.window = global;
require('../vendor/three.js');
const T = THREE, src = fs.readFileSync(path.join(__dirname, '../fiesta.js'), 'utf8');
const { orientarDado, girarDado } = new Function('T', src.slice(src.indexOf('let GIRO_DADO'), src.indexOf('const rollDice0 =')) + ';return{orientarDado,girarDado}')(() => T);
const ojo = new T.Vector3(0, -.08, 6.6), v = new T.Vector3(), q = new T.Quaternion();
const cara = d => { v.copy(ojo).applyQuaternion(q.copy(d.quaternion).invert()); const a = [v.x, v.y, v.z].map(Math.abs), k = a.indexOf(Math.max(...a)); return [[1, 6], [2, 5], [3, 4]][k][[v.x, v.y, v.z][k] >= 0 ? 0 : 1]; };
const N = 24000, cuenta = Array(7).fill(0); let dobles = 0;
for (let r = 0; r < N; r++) {
  const D = [new T.Object3D(), new T.Object3D()]; D.forEach(orientarDado);
  // Misma espera en todos los golpes: el peor caso, el de la compu.
  const [a, b] = D.map((d, j) => { const t = 1.9 + j * 1.8; girarDado(d, t * (9 + j * .6), t * (11 - j * .6)); return cara(d); });
  cuenta[a]++; cuenta[b]++; if (a === b) dobles++;
}
for (let n = 1; n < 7; n++) assert(Math.abs(cuenta[n] / N / 2 - 1 / 6) < .012, 'cara ' + n);
assert(Math.abs(dobles / N - 1 / 6) < .015, 'dobles ' + dobles / N);
console.log('caras', cuenta.slice(1).map(c => (50 * c / N).toFixed(1) + ' %').join(' '), '· dobles', (100 * dobles / N).toFixed(1) + ' %');
