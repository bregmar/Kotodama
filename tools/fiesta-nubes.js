// node tools/fiesta-nubes.js. Three del juego, sin abrir un navegador ni usar perfiles.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
global.window = global;
require('../vendor/three.js');
const texto = fs.readFileSync(path.join(__dirname, '..', 'fiesta.js'), 'utf8');
const inicio = texto.indexOf('const LIFT =');
const fin = texto.indexOf('// Integral de una aceleración', inicio);
assert(inicio >= 0 && fin > inicio);
const tablero = new THREE.Scene();
const st = { s: tablero, upd: [], tween: async (_, f) => f(1), burst() {} };
const obj = new THREE.Group();
const S = { st, pl: [{ obj }] };
const { subir, bajar } = vm.runInNewContext(texto.slice(inicio, fin) +
  '\n({ subir:cloudOn, bajar:cloudOff })', {
  T: () => THREE, S, COLS: ['#fb0'], performance, eBack: k => k,
  act() {}, tone() {}, sleep() {}, sfx: { land() {} }
});
(async () => {
  // Un animador de otro objeto debe sobrevivir a cada aterrizaje.
  const animar = () => {};
  st.upd.push(animar);
  let geometrías = 0, materiales = 0;
  for (let i = 0; i < 100; i++) {
    st.s = tablero;
    await subir(0, !!(i % 2));
    const nube = obj.userData.ride;
    assert.equal(nube.children.length, 17);
    assert.equal(st.upd.length, 2);
    const geo = new Set(nube.children.map(m => m.geometry));
    const mat = new Set(nube.children.map(m => m.material));
    assert.equal(geo.size, 3);
    assert.equal(mat.size, 3 + i % 2);
    geometrías += geo.size;
    materiales += mat.size;
    const pendientes = new Set([...geo, ...mat]);
    for (const pieza of pendientes) {
      pieza.addEventListener('dispose', () => assert(pendientes.delete(pieza), 'Doble liberación'));
    }
    if (i % 5 === 0) st.s = new THREE.Scene();
    await bajar(0);
    await bajar(0);
    assert.equal(pendientes.size, 0);
    assert.equal(tablero.children.length, 0);
    assert.deepEqual(st.upd, [animar]);
    assert(!obj.userData.ride && !obj.userData.rideF);
    assert.equal(obj.position.y, 0);
  }
  console.log('OK · 100 viajes, liberadas', geometrías, 'geometrías y', materiales, 'materiales');
})().catch(e => { console.error(e); process.exitCode = 1; });
