// Prueba sin GPU. Usa Three y las funciones reales del tablero.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
global.window = global;
require('../vendor/three.js');
const fuente = fs.readFileSync(require.resolve('../fiesta.js'), 'utf8');
function parte(inicio, fin) {
  const a = fuente.indexOf(inicio), b = fuente.indexOf(fin, a);
  assert(a >= 0 && b > a, inicio);
  return fuente.slice(a, b);
}
const st = vm.runInNewContext(
  parte('const materialDestellos =', 'class Stage {') +
  'class Stage {\n' + parte('  burst(at,', '  confetti(at,') +
  'paso(now,dt){\n' + parte('    const limite = this.fx.length;', '    for (const f of this.upd.slice()') +
  '}};new Stage()', {
    T: () => THREE, rnd: (a,b) => (a+b)/2, performance: { now: () => 0 },
    loopErr: e => { throw e; }
  });
const origen = new THREE.Vector3(2,3,4);
const colores = [0xffaa00, 0x00aaff];
const cargas = new Set();
Object.assign(st, { s:new THREE.Scene(), agrupar:true, fx:[], glow:new THREE.CanvasTexture({}) });
st.s.userData.kUp = cargas;
let retiradas = 0;
for (let ciclo = 0; ciclo < 25; ciclo++) {
  for (let i = 0; i < 4; i++) {
    st.burst(origen, colores, 64, { g:i, life:500 + 200*i });
    const m = st.fx[i].obj;
    assert(m.position.equals(origen));
    assert.equal(m.material, st.destellos);
    assert.equal(m.geometry.index.count, 64 * 6);
    assert.equal(m.geometry.attributes.tono.getX(0), 1);
    assert.equal(m.geometry.attributes.tono.getX(4), 0);
    cargas.add(m.geometry);
    m.geometry.addEventListener('dispose', () => retiradas++);
  }
  assert.equal(st.s.children.length, 4);
  st.paso(100, .1);
  st.paso(200, .1);
  st.fx.forEach(({obj}, i) => {
    obj.onBeforeRender();
    const v = obj.material.uniforms.vuelo.value;
    assert.equal(v.x, .2);
    assert(Math.abs(v.y - .01*i) < 1e-7);
    assert.equal(v.z, 200);
  });
  st.paso(550, .05);
  assert.equal(st.fx.length, 3);
  st.paso(1500, .05);
  // Las mallas quedan guardadas para la siguiente ráfaga.
  assert.equal(cargas.size, 4);
  assert.equal(st.rafagas.length, 4);
  assert.equal(st.s.children.length, 0);
  assert.equal(st.fx.length, 0);
}
assert.equal(retiradas, 0);
// Una actualización puede generar un efecto y terminar en el mismo cuadro.
st.fx.push({ obj:new THREE.Object3D(), upd() { st.burst(origen, colores); return false; } });
st.paso(0, .01);
assert.equal(st.fx.length, 1);
st.paso(1500, .05);
assert.equal(st.s.children.length, 0);
st.burst(origen, colores, 2);
assert(st.fx.every(f => f.obj.isSprite));
st.paso(1500, .05);
st.agrupar = false;
st.burst(origen, colores, 64);
assert.equal(st.fx.length, 64);
st.paso(1500, .05);
assert.equal(st.s.children.length, 0);
console.log('25 ciclos, 100 ráfagas con cuatro mallas reutilizadas, efectos anidados y sprites individuales correctos.');
