// node tools/fiesta-recibir.js
// Ejercitar el reloj y la mirada reales del tablero sin abrir una partida.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
global.window = global;
global.K = {games:{}};
global.localStorage = {};
let reducir = false;
global.matchMedia = () => ({matches: reducir});
require('../vendor/three.js');
require('../fiesta-anim.js');
const G = K.games;
const fuente = fs.readFileSync(require.resolve('../fiesta.js'), 'utf8');
const codigo = fuente.slice(fuente.indexOf('const miradas ='), fuente.indexOf('const pjMon ='));
const escenario = new THREE.Group();
const ficha = () => {
  const g = new THREE.Group();
  escenario.add(g);
  return {obj:g};
};
const S = {st:{s:escenario},board:escenario,cur:0,pl:[ficha(), ficha(), ficha()]};
const [uno, dos, tres] = S.pl.map(p => p.obj);
dos.position.z = -3;
tres.position.z = 3;
let ahora = 0;
const {notarPremio, observar, miradas} = vm.runInNewContext(
  codigo + '\n({notarPremio,observar,miradas})',
  {G,S,localStorage,matchMedia,performance:{ now:()=>ahora }}
);
const ensayo = (id,tipo,hz) => {
  for (const p of S.pl) delete p.obj.userData.premio;
  const juega = observar(uno,id), mira = observar(dos,id), deEspaldas = observar(tres,id);
  ahora = 0;
  notarPremio(0,tipo);
  const p = uno.userData.premio;
  const dt = 1/hz;
  let alto = 0, gesto = 0, eco = 0, anterior = 0;
  const muestras = [];
  for (let i = 1; i <= 2*hz; i++) {
    ahora = i*1000/hz;
    const a = juega(dt,true);
    assert(Number.isFinite(a.giro + a.alto + a.lado));
    assert(Math.abs(a.alto - anterior) < .12,id + ' salto de cuello');
    anterior = a.alto;
    alto = Math.max(alto,Math.abs(a.alto));
    const r = a.recibe;
    if (r) {
      assert(r.propio && ahora < p.fin);
      assert(Object.values(r).every(x=> typeof x === 'boolean' || Number.isFinite(x)));
      if (id !== 'hakuryu') {
        assert(Math.abs(r.brazo) < .86 && Math.abs(r.codo) < .48);
      }
      if (tipo === 'pierde') assert(!r.risa && !r.sonrisa);
      else assert(!r.pena);
      gesto = Math.max(gesto, Math.abs(r.acento));
    }
    const testigo = mira(dt,true).recibe;
    if (testigo) {
      assert(!testigo.propio);
      eco = Math.max(eco,Math.abs(testigo.acento));
    }
    assert(!deEspaldas(dt,true).recibe);
    if (i%(hz/10) === 0) muestras.push(r?.acento || 0);
  }
  assert(alto > .02 && alto < .34 && eco > 0 && eco < gesto*.31);
  return muestras;
};
for (const id of Object.keys(miradas)) {
  for (const tipo of ['gana','pierde','objeto','sello']) {
    const referencia = ensayo(id,tipo,30);
    for (const hz of [60,120]) assert.deepEqual(ensayo(id,tipo,hz),referencia);
  }
}
// Dos premios simultáneos, uno interrumpido por un salto y el otro por el dado.
notarPremio(0,'pierde');
notarPremio(1,'sello');
assert.equal(S.focoPremio,0);
ahora += 480;
const a = observar(uno,'neko'), b = observar(dos,'grulla');
assert(a(1/60,true).recibe.pena > 0);
assert(b(1/60,true).recibe.sonrisa > 0);
assert(!a(1/60,false).recibe);
dos.userData.gaze = 1;
assert(!b(1/60,true).recibe);
dos.userData.gaze = 0;
G.FZ_CURM = {};
assert(!a(1/60,true).recibe);
G.FZ_CURM = null;
localStorage.kFzFirmas = '0';
assert(!observar(uno,'neko')(1/60,true).recibe);
reducir = true;
assert(!observar(uno,'neko'));
console.log(Object.keys(miradas).length+' personajes, 4 reacciones, 30/60/120 Hz, testigos e interrupciones');
