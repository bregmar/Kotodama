// node tools/fiesta-apoyos.js. Prueba de geometría y turnos con el Three del juego.
const assert = require('node:assert/strict');
global.window = global;
global.localStorage = {};
const movimiento = { matches: false };
global.matchMedia = () => movimiento;
const G = { _fzCOLS: ['#ff4d6d', '#3d8bff', '#ffc21a', '#3cc47c'] };
global.K = { games: G };
require('../vendor/three.js');
require('../fiesta-look.js');

const board = new THREE.Scene(), tile = new THREE.Group();
const st = { s: board, cam: new THREE.PerspectiveCamera(), camAt: new THREE.Vector3() };
st.cam.position.set(0, 5, 5);
const pl = Array.from({length: 4}, (_, i) => {
  const obj = new THREE.Group();
  obj.userData.h = 1.4;
  obj.position.set(i & 1 ? .45 : -.45, .3, i < 2 ? .45 : -.45);
  for (const lado of ['Left', 'Right']) {
    const pie = new THREE.Group();
    pie.isBone = true;
    pie.name = lado + 'Foot';
    pie.position.set(lado === 'Left' ? -.13 : .13, .11, 0);
    obj.add(pie);
  }
  board.add(obj);
  return {obj, pos: 0};
});
const S = {st, pl, board, tiles: [{g: tile, alza: .035}], cur: 0, who: 0};
G._fz = () => S;
G.FZ_LOOK.attach(st);
let t = 0;
const paso = (hz = 60) => st.lk.frame(1 / hz, t += 1 / hz);
paso();
const m = board.getObjectByName('fz-contacto');
const marcas = () => {
  const a = [];
  if (m.visible) for (let i = 0; i < m.count; i++) {
    const jugador = m.instanceColor.getZ(i);
    if (!jugador) continue;
    const pose = new THREE.Matrix4();
    m.getMatrixAt(i, pose);
    const e = pose.elements;
    a[jugador - 1] = {foco: m.instanceColor.getY(i), y: e[13], radio: Math.hypot(e[0], e[2])};
  }
  return a;
};
assert(m.renderOrder > 2, 'Las marcas quedarían debajo del glifo');
assert.equal(m.count, 16); // Cuatro cuerpos, ocho pies y cuatro marcas.
const pos = pl.map(p => p.obj.position.clone());
for (const hz of [30, 60, 120]) {
  for (let turno = 0; turno < 25; turno++) {
    S.cur = S.who = turno % pl.length;
    for (let i = 0; i < hz / 2; i++) paso(hz);
    const a = marcas();
    for (const [i, p] of pl.entries()) {
      assert(p.obj.position.equals(pos[i]));
      assert(a[i].y > .335 && a[i].y < .35);
      assert(a[i].radio < .5, 'Los cuatro aros se solapan');
      assert(Math.abs(a[i].foco - Number(i === S.cur)) < .004);
    }
  }
}
// La ficha se queda en el suelo cuando el personaje salta o se va en nube.
const o = pl[0].obj;
o.position.set(0, .3, 0);
paso();
assert.equal(o.userData.alzaCasilla, .035);
const y = marcas()[0].y;
o.position.y += .75;
paso();
assert.equal(marcas()[0].y, y);
o.userData.ride = true;
paso();
assert(!marcas()[0] && !o.userData.alzaCasilla);
o.userData.ride = false;
o.position.copy(pos[0]);
S.lobby = {slots: [{y: .3}]};
pl[0].out = 1;
paso();
assert(!marcas()[0], 'El puesto de salida ya tiene un disco propio');
pl[0].out = 0;
movimiento.matches = true;
S.cur = S.who = 1;
st.cam.position.set(5, 5, 0);
paso();
assert.equal(marcas()[1].foco, 1);
assert.equal(m.material.uniforms.uReflejo.value.x, 1);
G.FZ_LOOK.set(false);
paso();
assert.equal(m.count, 4, 'Sin efectos siguen los cuatro aros');
G.FZ_LOOK.set(true);
G.FZ_MINI = {onsen: {}};
G.FZ_CURM = G.FZ_MINI.onsen;
st.s = new THREE.Scene();
paso();
assert(!m.visible);
assert(pl.every(p => !p.obj.userData.alzaCasilla));
G.FZ_CURM = null;
st.s = board;
paso();
assert.equal(board.getObjectByName('fz-contacto'), m);
assert.equal(m.count, 16);
const recursos = new Set([m, m.geometry, m.material]);
for (const el of recursos) el.addEventListener('dispose', () => assert(recursos.delete(el)));
st.lk.dispose();
assert(!m.parent && !recursos.size);
console.log('Apoyos correctos en 75 turnos, salto, nube, salida, reducción de movimiento y regreso al tablero.');
