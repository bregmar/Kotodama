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

// Las fichas tienen los mismos pies locales en todos los puestos. La
// altura, el desplazamiento y la orientación pertenecen al grupo padre.
async function terrazas(aspecto, ganadores) {
  const V = THREE.Vector3, s = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(aspecto < .8 ? 60 : 45, aspecto, .1, 400);
  cam.position.set(0, 11, 22);
  const grupos = [[-3,2.5,-2],[3,2.5,-2],[-3,0,2],[3,0,2]];
  const gestos = [], papel = [];
  const P = grupos.map(([x,y,z],i) => {
    const mesa = new THREE.Group(), mon = new THREE.Group();
    s.add(mesa);
    mesa.position.set(x,y,z);
    mesa.rotation.y = i % 2 ? -.43 : .2;
    mesa.add(mon);
    mon.position.set(-.95,.095,.25);
    mon.userData = { h:1.1, w:1.2, festejo: () => i%2 ? 'triunfoR' : 'triunfoL', has: () => i !== 3 };
    return { mon };
  });
  const inicio = P.map(p => p.mon.getWorldPosition(new V()));
  const orden = F.rankBy(4, i => ganadores.includes(i) ? 2 : 1);
  K.games.FZK = {act(m, gesto, dur) {
    const i = P.findIndex(p => p.mon === m);
    gestos.push(i);
    assert.equal(gesto, i === 3 ? 'cheer' : i%2 ? 'triunfoR' : 'triunfoL');
    assert(dur < 1.8);
  }};
  const st = {
    s, cam, camAt:new V(0,1,0), camP:new V(), camT:new V(),
    confetti(v,n) { papel.push([v,n]); },
    tween(ms, f) {
      assert.equal(ms, 1600);
      for (let j = 0; j <= 60; j++) {
        f(0,j/60);
        cam.position.copy(this.camP);
        cam.lookAt(this.camAt);
        cam.updateMatrixWorld();
        for (const i of ganadores) {
          for (const altura of [0,1.5]) {
            const p = inicio[i].clone().add(new V(0,altura,0)).project(cam);
            assert(Math.max(Math.abs(p.x),Math.abs(p.y)) < .95 && p.z < 1, 'Recorte en una terraza');
          }
        }
      }
    }
  };
  await F.remate(st, P, orden, 1600, { gesto:'propio', espacio:.42 });
  assert.deepEqual(gestos, ganadores);
  assert.equal(papel.length, ganadores.length);
  ganadores.forEach((i,j) => {
    const m = P[i].mon;
    assert(m.getWorldPosition(new V()).equals(inicio[i]));
    const dir = new V(0,0,1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion()));
    assert(dir.dot(cam.position.clone().sub(inicio[i]).setY(0).normalize()) > .999);
    assert(papel[j][0].distanceTo(inicio[i].clone().add(new V(0,1.65,0))) < .001);
  });
  assert.equal(papel.reduce((a,b) => a+b[1],0), 60);
}

(async () => {
  for (const aspecto of [1180/820,820/1180,390/844,844/390]) {
    for (const ganan of [[0],[3],[0,1],[1,2],[1,3],[0,2,3],[0,1,2,3]]) await terrazas(aspecto, ganan);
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
  // En Nube Saltarina los compañeros de otros carriles pueden terminar
  // directamente bajo el ganador. No salir de la vista del paisaje.
  const nubes = [0,1,2,3].map(i => {
    const mon = new THREE.Group();
    mon.position.set(0, i * 4.8, -.35 * i);
    mon.userData.h = 1.18;
    st.s.add(mon);
    return {mon};
  });
  cam.position.set(0,8.9,22);
  st.camAt.set(0,7,0);
  await F.remate(st, nubes, F.rankBy(4,i => i), 1600, { elevacion:.12 });
  assert(Math.abs(st.camP.x) < .001 && st.camP.z > 0, 'Sale del eje de vuelo');
  assert(st.camAt.y > 14, 'El plano pierde al ganador en la nube superior');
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
  console.log('72 secuencias, 28 planos de terrazas, carriles en vuelo, interrupción, marcador sin aciertos y movimiento reducido correctos.');
})().catch(e => { console.error(e); process.exitCode = 1; });
