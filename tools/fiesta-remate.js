// node tools/fiesta-remate.js · Cierre en el escenario real, antes del podio.
'use strict';
const assert = require('node:assert/strict');
global.window = global;
global.localStorage = {};
global.K = { games: {} };
let reducir = false;
global.matchMedia = () => ({ matches: reducir });
require('../vendor/three.js');
require('../fiesta-minis.js');
const F = K.games.FZM;

async function ensayo(aspecto, hz, puntos, corte = false) {
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, aspecto, .1, 400);
  const ajustada = new THREE.Vector3(0, 11, Math.max(15, 21 / aspecto));
  const pos = [[-5, 0], [0, -4], [5, 0], [0, 4]];
  const P = pos.map(([x,z], i) => {
    const mon = new THREE.Group();
    mon.position.set(x, 0, z);
    mon.rotation.y = i ? Math.PI : -.7;
    mon.userData = { h:1.3, w:i === 1 ? 2.2 : 1.1, flyer:i === 1 };
    escena.add(mon);
    return { mon };
  });
  const orden = F.rankBy(puntos.length, i => puntos[i]);
  const copia = JSON.stringify([orden,orden.sc]);
  const oro = orden.filter(i => puntos[i] === Math.max(...puntos));
  const gestos = [], poses = [], ajustes = () => {};
  let trozos = 0, opacidad = 0, anterior;
  K.games.FZK = { act: m => gestos.push(P.findIndex(p => p.mon === m)) };
  cam.position.copy(ajustada);
  const st = {
    s: escena, cam, camAt:new THREE.Vector3(), post:ajustes,
    camP: ajustada.clone().multiplyScalar(.84), camT: new THREE.Vector3(),
    confetti(v,n) { trozos += n; },
    async tween(ms, f) {
      assert.equal(ms, 1300);
      for (let j = 0; j <= hz; j++) {
        if (corte && j === hz/3) { this.s = new THREE.Scene(); this.post = () => {}; }
        f(0, j/hz);
        if (j === 0) assert(this.camP.equals(ajustada), 'Salto al quitar el ajuste automático');
        if (corte) continue;
        assert.equal(this.post, null);
        assert(this.camP.equals(this.camT));
        cam.position.copy(this.camP);
        cam.lookAt(this.camAt);
        cam.updateMatrixWorld();
        for (const i of oro) {
          const { mon } = P[i];
          for (const y of [0,mon.userData.h * (i === 1 ? 1.8 : 1.32)]) {
            const v = mon.position.clone().setY(y).project(cam);
            assert(Math.max(Math.abs(v.x),Math.abs(v.y)) < .96 && v.z < 1, 'Se corta una ficha');
          }
        }
        const giro = P.map(p => p.mon.rotation.y);
        if (anterior) giro.forEach((a,i) => assert(Math.abs(a-anterior[i]) <= 11 / hz));
        anterior = giro;
        if (j % (hz/10) === 0) poses.push([...cam.position.toArray(), ...giro]);
      }
    }
  };
  const tags = { fade(k) { assert(k >= opacidad && k <= 1); opacidad = k; } };
  let avance = 0;
  const recoger = k => { assert(k >= avance && k <= 1); avance = k; };
  assert.equal(await F.remate(st, P, orden, 1300, { tags, recoger }), orden);
  assert.equal(JSON.stringify([orden,orden.sc]), copia);
  if (corte) {
    assert.notEqual(st.post, ajustes);
    assert.equal(trozos, 0);
    assert.deepEqual(gestos, []);
  } else {
    assert.equal(st.post, ajustes);
    assert.equal(trozos, 60);
    assert.deepEqual(gestos, oro);
    assert.equal(opacidad, 1);
    assert.equal(avance, 1);
    assert(cam.position.z < ajustada.z);
  }
  return poses;
}

(async () => {
  for (const aspecto of [1180/820,820/1180,390/844,844/390]) {
    for (const puntos of [[3,5,7,4],[1,9,4,5],[4,6,3,6],[7,2,7,6],[3,3,3,1],[4,4,4,4]]) {
      const base = await ensayo(aspecto, 30, puntos);
      for (const hz of [60,120]) assert.deepEqual(await ensayo(aspecto, hz, puntos), base);
    }
  }
  await ensayo(1, 60, [2,3,1,0], true);
  // En el incienso las fichas tienden a acabar muy juntas y en fila.
  const cam = new THREE.PerspectiveCamera(45,390/844,.1,400);
  cam.position.set(0,13,15);
  const fila = [0,1.1].map(z => {
    const mon = new THREE.Group();
    mon.position.z = z;
    return { mon };
  });
  const st = {
    s:new THREE.Scene(), cam, camAt:new THREE.Vector3(), camP:new THREE.Vector3(), camT:new THREE.Vector3(),
    confetti(){}, tween(ms,f){f(1,1);}
  };
  await F.remate(st, fila, F.rankBy(2,i => 2-i), 1300, { elevacion:.61 });
  cam.position.copy(st.camP);
  cam.lookAt(st.camAt);
  cam.updateMatrixWorld();
  const caras = fila.map(p => p.mon.position.clone().setY(1.15).project(cam));
  assert(Math.abs(caras[0].x-caras[1].x) > .65, 'Un rival tapa la cara ganadora');
  assert.deepEqual(fila.map(p => p.mon.position.z), [0,1.1]);
  const P = [{ mon: new THREE.Group() }], orden = F.rankBy(1, () => 0);
  // No hay tweens ni efectos de victoria en cero sin aciertos o movimiento reducido.
  await F.remate({}, P, orden, 1, { festejo:false });
  reducir = true;
  await F.remate({}, P, orden, 1);
  reducir = false;
  localStorage.kFzCam = '0';
  let festejos = 0;
  K.games.FZK = { act: () => festejos++ };
  await F.remate({confetti(){}}, P, orden, 1);
  assert.equal(festejos, 1);
  assert.equal(await F.remate({dead:true}, P, orden, 1), orden);
  assert.equal(festejos, 1);
  console.log('72 encuadres y secuencias, interrupción, marcador sin aciertos y movimiento reducido correctos.');
})().catch(e => { console.error(e); process.exitCode = 1; });
