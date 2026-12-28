// node tools/fiesta-celebrar.js
// El mismo reloj del clip debe mover el cuerpo y la cara. Los sensores
// comprobados aquí no dependen de la frecuencia de dibujo de la pantalla.
const assert = require('node:assert/strict');
global.window = global;
global.K = {games:{}};
global.localStorage = {};
const accesibilidad = {matches:false};
global.matchMedia = () => accesibilidad;
require('../vendor/three.js');
require('../fiesta-anim.js');
const A = K.games.FZ_ANIM;
const ids = 'neko kitsune inoshishi komaa komaun kappa ryu grulla fenix tengu kodama raijin zumian geisha samurai monje buda mono shafu yukata abuelo'.split(' ');

function verificar(id,hz) {
  const g = new THREE.Group(), pv = new THREE.Group(), m = new THREE.Group();
  g.add(pv); pv.add(m);
  const manos = [];
  for (const [nombre, lado] of [['Left',1],['Right',-1]]) {
    const brazo = new THREE.Group(), mano = new THREE.Group();
    brazo.isBone = mano.isBone = true;
    brazo.name = nombre+'ForeArm'; mano.name = nombre+'Hand';
    m.add(brazo); brazo.add(mano);
    brazo.position.set(lado*.32,.65,.05);
    mano.position.set(lado*.23,.1,.06);
    manos.push({brazo,mano,centro:mano.getWorldPosition(new THREE.Vector3())});
  }
  let w = 1;
  const clip = {time:0,getEffectiveWeight:()=>w};
  const otro = {time:0,getEffectiveWeight:()=>1-w};
  const anim = A.porte(m,id,{triunfoL:clip,triunfoR:otro});
  const q = new THREE.Quaternion();
  const muestras = [];
  let giro = 0;
  const cuadro = t => {
    anim.undo();
    assert(m.userData.triunfoFiesta == null);
    clip.time = otro.time = t;
    anim.tick(1/hz,[clip,otro],false);
    anim.seguir(1/hz);
    for(const {brazo,mano,centro} of manos) {
      // La palma gira sobre el antebrazo. Mantiene el mismo agarre.
      assert(mano.getWorldPosition(new THREE.Vector3()).distanceTo(centro)<1e-9);
      assert(mano.quaternion.equals(q));
      giro = Math.max(giro,brazo.quaternion.angleTo(q));
    }
    const p = m.userData.triunfoFiesta;
    if (p) assert(Object.values(p).every(Number.isFinite));
    return p;
  };
  for (let i = 1; i <= 1.6*hz; i++) {
    const p = cuadro(i/hz);
    if (i % (hz/10) === 0) muestras.push(p ? {...p} : null);
  }
  assert(giro>.008 && giro<.25,id+' pronación');
  const energia = ['monje','buda','abuelo'].includes(id) ? .55 : 1;
  assert(muestras[1].toma>.95*energia && muestras[4].aire>.99*energia &&
    muestras[8].cae>.99*energia && muestras[10].eco>.92*energia);
  assert.equal(muestras[15],null);
  w=.5;
  const mezcla = cuadro(.51);
  assert.equal(mezcla.mira,0);
  assert.equal(mezcla.palma,0);
  assert.equal(mezcla.aire,energia);
  g.userData.post = () => {};
  assert.equal(cuadro(.51),null);
  anim.undo();
  for(const {brazo} of manos) assert(brazo.quaternion.equals(q));
  return muestras;
}

for (const id of ids) {
  const curvas = verificar(id,30);
  for (const hz of [60,120]) assert.deepEqual(verificar(id,hz),curvas);
}
for (const id of ['tanuki','hakuryu']) assert.equal(A.porte(new THREE.Group(),id,{}),undefined);
accesibilidad.matches=true;
assert.equal(A.porte(new THREE.Group(),'neko',{}),undefined);
assert.equal(A.festejo('neko'),'orgullo');
console.log('21 perfiles a 30, 60 y 120 Hz. Fases, palmas, interrupción y movimiento reducido correctos.');
