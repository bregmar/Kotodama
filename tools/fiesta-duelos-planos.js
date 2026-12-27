// node tools/fiesta-duelos-planos.js · Cámara real de Fiesta sin GPU ni DOM.
'use strict';
const assert = require('node:assert/strict');
global.window = global;
global.K = { games: {} };
global.matchMedia = () => ({ matches: false });
global.document = { getElementById: () => true };
global.localStorage = {};
require('../vendor/three.js');
require('../fiesta-minis.js');
const src = require('node:fs').readFileSync(require.resolve('../fiesta-minis-vs.js'), 'utf8');
// Consultar las reglas internas sin exportar funciones extra en la aplicación.
require('node:vm').runInThisContext(src.replace('G.FZV = {', 'G.FZV = { pondOrder, giroVisible,'));
require('../fiesta-minis-vs2.js');
const V = K.games.FZV;
for (const hz of [30, 60, 120]) {
  const par = [{}, {}];
  for (const p of par) { p.cross = Infinity; p.wob = 0; }
  for (let j = 0; j < hz; j++) {
    par.forEach(p => { p.wob += .2 / hz; });
    assert.equal(V.pondOrder(par, false), null);
  }
  assert.deepEqual(V.pondOrder(par, true), []);
  assert.deepEqual(V.pondOrder(par, true, true).sc, [0, 0]);
  par[1].wob += .01;
  assert.deepEqual(V.pondOrder(par, true, true), [0,1]);
  par[0].cross = .14; par[1].cross = .68;
  assert.deepEqual(V.pondOrder(par, false), [1,0]);
}
assert.equal(V.giroVisible({spin:.4861}), V.giroVisible({spin:.4864}));
assert.equal(V.giroVisible({spin:-.01}), 0);
const juegos = ['avion','mame','tronco','sushi','koma','kaze','zen','oni','maneki','hata'];
async function prueba(id, w, aspect, hz) {
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, aspect, .1, 500);
  cam.position.set(0, id === 'oni' ? 7.6 : 3.2, Math.max(9, 11/aspect));
  const gestos = [], P = [0,1].map(i => {
    const mon = new THREE.Group(), piv = new THREE.Group();
    s.add(piv); piv.add(mon);
    piv.position.y = id === 'tronco' ? .8 : 0;
    mon.position.set((i ? 1 : -1) * (id === 'oni' ? .36 : 2.4), 0, .4);
    mon.rotation.y = id === 'avion' || id === 'mame' ? Math.PI : 0;
    mon.userData = { h:1.3, w:i ? 2.2 : 1, flyer:!!i, festejo:()=> 'saludo', has:()=>true };
    return { mon };
  });
  let papel = 0, opacidad = 0;
  const ajuste = () => {};
  K.games.FZK = {act(m,n) { gestos.push([P.findIndex(p=>p.mon===m),n]); }, sfx:{fan(){}}};
  const st = { s, cam, post:ajuste, camP:cam.position.clone(), camT:cam.position.clone(),
    camAt:new THREE.Vector3(), confetti(_,n){papel+=n;},
    async tween(ms,fn) {
      assert.equal(ms,1700);
      let giro = P[w].mon.rotation.y;
      for (let k = 0; k<=hz; k++) {
        fn(0,k/hz);
        if (!k) assert(this.camP.equals(cam.position));
        assert(this.camP.equals(this.camT));
        const d = P[w].mon.rotation.y;
        assert(Math.abs(d - giro) < .37, id + ' giro brusco');
        giro = d;
      }
    }
  };
  await V.winFx(st, P, w, {fade:k=>{ opacidad=k; }}, id);
  assert.equal(st.post,ajuste);
  assert.deepEqual(gestos,[[w,'saludo']]);
  assert.equal(papel,60);
  assert.equal(opacidad,1);
  cam.position.copy(st.camP); cam.lookAt(st.camAt); cam.updateMatrixWorld();
  const pos = P[w].mon.getWorldPosition(new THREE.Vector3());
  for (const x of [-.52,.52]) for (const y of [0, w ? 1.95 : 1.35]) {
    const u = pos.clone().add(new THREE.Vector3(x,y,0)).project(cam);
    assert(Math.abs(u.x)<1 && Math.abs(u.y)<1 && Math.abs(u.z)<1, id + ' fuera de plano');
  }
}
(async()=>{
  for (const juego of juegos) for (const w of [0,1])
    for (const a of [1180/820,820/1180,390/844]) for (const hz of [30,60,120])
      await prueba(juego,w,a,hz);
  const mensajes=[];
  K.games.FZK = {tone(){}, banner:t=>mensajes.push(t)};
  await V.winFx({},[{mon:{}},{mon:{}}],-1);
  assert(mensajes[0].includes('Empate'));
  console.log('180 encuadres, dos lados, empates y reglas de Tronco y Trompos correctos.');
})().catch(e=>{ console.error(e); process.exitCode = 1; });
