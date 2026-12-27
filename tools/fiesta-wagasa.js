// node tools/fiesta-wagasa.js. Comprobar antes de la primera llamada del mezclador.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
global.window = global;
require('../vendor/three.js');
const azar = Object.create(Math);
azar.random = () => .25;
const modelo = new THREE.Group(), mano = new THREE.Group();
mano.isBone = true;
mano.name = 'RightHand';
mano.position.set(-.26,.53,.32);
modelo.add(mano);
const G = {FZ_FX:{npc(){}}, _fzPjMon:async () => modelo};
vm.runInNewContext(fs.readFileSync(require.resolve('../fiesta-gente.js'),'utf8'),
  {window:{THREE},K:{games:G},Math:azar});
const escena = new THREE.Scene();
const grupo = G.FZ_GENTE.visitor({s:escena}, -6,.44,13,-1.2);
setImmediate(() => {
  const um = grupo.children[1];
  assert(um);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const comprobar = () => assert(um.getWorldPosition(a).distanceTo(mano.getWorldPosition(b))<1e-6);
  comprobar();
  for (let i=0;i<300;i++) {
    mano.position.y = .68+.16*Math.sin(i*.17);
    grupo.rotation.y += .037;
    modelo.userData.post(1/60);
    comprobar();
  }
  assert.equal(um.children.length,3);
  for (const obj of um.children) {
    const atributos = obj.geometry.attributes;
    assert(atributos.position.array.every(Number.isFinite));
    assert(atributos.normal.array.every(Number.isFinite));
    if (atributos.color) assert.equal(atributos.color.count,atributos.position.count);
  }
  console.log('El mango sigue la mano desde el primer cuadro y durante 300 cambios de postura y orientación.');
});
