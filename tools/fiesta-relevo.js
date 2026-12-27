// node tools/fiesta-relevo.js · reloj del turno y miradas de las dos fichas.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
global.window = global;
global.K = { games:{} };
global.localStorage = {};
let reducir = false;
global.matchMedia = () => ({matches: reducir});
require('../vendor/three.js');
require('../fiesta-anim.js');
const G = K.games;
const fuente = fs.readFileSync(require.resolve('../fiesta.js'),'utf8');
const bloque = (a,b) => fuente.slice(fuente.indexOf(a),fuente.indexOf(b,fuente.indexOf(a)));
const codigo = bloque('const ease =','const COLS') + bloque('const angTo =','const faceTo =') +
  bloque('const miradas =','const pjMon =') + bloque('const ultimoSaludo =','const turnOf =');
const ficha = (s,pj,x) => {
  const o = new THREE.Group();
  o.position.x = x;
  o.userData = { pj, anim:()=>['idle'], flyer:pj === 'hakuryu' };
  s.add(o);
  return o;
};
function montar(id,cpu = false) {
  const s = new THREE.Group(), a = ficha(s,id,-1), b = ficha(s,'neko',1);
  let tick;
  const st = {s,tween(ms,fn) { assert.equal(ms,1060); tick = t => fn(0,t); }};
  const S = {st,board:s,cur:0,fastCpu:cpu,pl:[{obj:a},{obj:b}]};
  const prueba = vm.runInNewContext(codigo+'\n({miradas,observar,relevos,saludoVecino})',
    {S,G,localStorage,window,matchMedia,RIT:()=>1,performance:{now:()=>100}});
  const mira = a.userData.observar = prueba.observar(a,id);
  const eco = b.userData.observar = prueba.observar(b,'neko');
  return {a,b,S,...prueba,mira,eco,paso:t=>tick(t)};
}
const ids = Object.keys(montar('neko').miradas);
const firmas = new Set();
for (const id of ids) {
  for (const hz of [30,60,120]) {
    const {a,b,S,saludoVecino,mira,eco,relevos,paso} = montar(id);
    const saludo = saludoVecino(0);
    assert.equal(saludo.vecino,b);
    for (let j=0;j<hz;j++) {
      const t = j/hz;
      paso(t);
      const r = mira(1/hz,true), otra = eco(1/hz,true);
      assert(r.recibe && otra.recibe,id);
      if (id==='hakuryu') assert.equal(a.rotation.y,0);
      if (t<.21) assert(!r.giro && !r.alto && !r.lado);
      if (t===.5) {
        assert(r.giro>.1 && otra.giro<-.1,id);
        assert.equal(r.cara,'smile');
        const {brazo,codo,libre,otro,alto,lado} = r.recibe;
        firmas.add(JSON.stringify([brazo,codo,libre,otro,alto,lado]));
      }
      assert(Math.abs(r.alto)<.24 && Math.abs(r.giro)<=.4 && Math.abs(r.lado)<.18);
      assert(Math.abs(r.recibe.brazo)<.86 && Math.abs(r.recibe.codo)<.48);
      assert.equal(a.position.x,-1);
    }
    paso(1);
    assert(!relevos.has(a) && !relevos.has(b));
    assert.equal(a.rotation.y,0);
    assert.equal(b.rotation.y,0);
    assert(!saludoVecino(0),'No repite pareja consecutiva');
    const nuevo = saludoVecino(0);
    paso(.38);
    a.userData.gaze=1;
    paso(.42);
    nuevo.termina();
    assert(!relevos.has(a) && !relevos.has(b));
    assert.equal(a.userData.gaze,1);
    assert(!mira(.02,true).recibe);
    S.cur=null;
    delete a.userData.gaze;
    const guia = S.tanuki = ficha(S.board,'tanuki',0);
    guia.position.z=2;
    guia.scale.setScalar(.01);
    for(let i=0;i<hz;i++) mira(1/hz,true);
    assert(Math.abs(mira(1/hz,true).giro)<.005);
    guia.scale.setScalar(1);
    for(let i=0;i<hz;i++) mira(1/hz,true);
    const visto = mira(1/hz,true);
    assert(visto.giro>.15 && visto.alto>.09,id+' mira a Tanuki');
    S.board.remove(guia);
    assert(!mira(1/hz,true).enTablero);
  }
}
assert.equal(firmas.size,ids.length);
// Ni el cambio de escena ni la cancelación pueden dejar un giro pendiente.
const cpu = montar('neko',true);
cpu.saludoVecino(0);
cpu.paso(.56);
assert.equal(cpu.mira(.03,true).recibe.mano,1);
assert.equal(cpu.eco(.03,true).recibe.mano,-1);
assert(cpu.a.rotation.y>0 && cpu.a.rotation.y<.53);
cpu.S.st.s = new THREE.Group();
cpu.paso(.60);
assert(!cpu.relevos.has(cpu.a) && !cpu.relevos.has(cpu.b));
assert.equal(cpu.a.rotation.y,0);
assert.equal(cpu.b.rotation.y,0);
const fuera = montar('neko');
fuera.b.position.x=4;
assert(!fuera.saludoVecino(0));
fuera.b.position.x=1;
fuera.b.rotation.y=Math.PI/2;
assert(!fuera.saludoVecino(0));
localStorage.kFzFirmas='0';
const previo=montar('kitsune');
previo.saludoVecino(0);
previo.paso(.42);
assert(previo.a.rotation.y>.4 && !previo.relevos.has(previo.a));
previo.paso(1);
assert.equal(previo.a.rotation.y,0);
reducir=true;
const calma=montar('neko');
assert(!calma.saludoVecino(0) && !calma.mira);
console.log(ids.length+' saludos distintos a 30/60/120 Hz, mirada a Tanuki, interrupción, respaldo y movimiento reducido');
