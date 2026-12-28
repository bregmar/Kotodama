// node tools/fiesta-pausa-pj.js
// Dos esperas del tablero separadas por un evento. Ver también fiesta-espera.js
// para la prueba de continuidad a dos frecuencias y fiesta-costuras.html.
const assert = require('node:assert/strict');
global.window = global;
global.K = {games:{}};
global.localStorage = {kFzInercia:'0'};
global.matchMedia = () => ({matches:false});
require('../vendor/three.js');
require('../fiesta-anim.js');
const A = K.games.FZ_ANIM;
const ids = 'neko kitsune inoshishi komaa komaun kappa ryu grulla fenix tengu kodama raijin zumian geisha samurai monje buda mono shafu yukata abuelo'.split(' ');
const idle = {getEffectiveWeight:() => 1};
const fps = 60, dt = 1/fps;
const firmas = new Set();

function figura(id) {
  const ficha = new THREE.Group(), pivote = new THREE.Group(), m = new THREE.Group();
  ficha.add(pivote); pivote.add(m);
  const a = new THREE.Group();
  a.name = 'LeftArm'; a.isBone = true; a.position.x = .33;
  m.add(a);
  const anim = A.porte(m,id,{idle});
  const tick = (libre=true) => {
    anim.undo();
    assert(m.userData.pausaFiesta == null);
    assert(a.quaternion.equals(new THREE.Quaternion()));
    const gesto = anim.tick(dt,[idle],libre);
    anim.seguir(dt);
    if (!libre || ficha.userData.gaze) assert.equal(m.userData.pausaFiesta,null);
    return gesto;
  };
  return {m,ficha,a,tick};
}

for (const id of ids) {
  const {m,ficha,tick} = figura(id);
  const pausa = () => {
    let visto = 0, picoOjos = 0, picoBoca = 0, ojos = 0, boca = 0;
    const rastro = [];
    for (let i=0;i<8*fps;i++) {
      const p = tick();
      if (!p) continue;
      assert.equal(m.userData.pausaFiesta,p);
      assert(Object.values(p).every(Number.isFinite));
      if (p.atencion>picoOjos) { picoOjos=p.atencion; ojos=i; }
      if (p.sonrisa>picoBoca) { picoBoca=p.sonrisa; boca=i; }
      if (++visto%10 === 0) rastro.push(...[p.giro,p.alto,p.lado].map(x=>x.toFixed(3)));
    }
    assert(picoOjos>.25 && picoBoca>.3 && boca>ojos,id+' no resuelve el gesto');
    firmas.add(rastro.join(','));
    return rastro;
  };
  const uno = pausa();
  ficha.userData.gaze = 1;
  for(let i=0;i<fps;i++) tick();
  ficha.userData.gaze = 0;
  assert.notDeepEqual(uno,pausa(),id+' repite el gesto después del dado');
}
assert.equal(firmas.size,2*ids.length);
for (const id of ['tanuki','hakuryu']) assert.equal(A.porte(new THREE.Group(),id,{idle}),undefined);

// Al tomar el mando el minijuego, desaparece la postura añadida.
const vivo = figura('neko');
localStorage.kFzFirmas='0';
const control = figura('neko');
delete localStorage.kFzFirmas;
for(let i=0;i<fps;i++) { vivo.tick(); control.tick(); }
assert(Math.abs(vivo.a.quaternion.z-control.a.quaternion.z)>.1);
for(let i=0;i<fps;i++) { vivo.tick(false); control.tick(false); }
assert(Math.abs(vivo.a.quaternion.z-control.a.quaternion.z)<1e-6);

// Verificar la cadena hasta los pesos de la cara y el objetivo de las
// pupilas. Una orden de juego o una sílaba prevalece sobre la pausa.
let ms=0, abertura=null, pupila;
const ctx=new Proxy({},{get:()=>()=>({addColorStop:()=>{}})});
const doc={createElement:()=>({getContext:()=>ctx})};
const fuente=require('node:fs').readFileSync(require.resolve('../caras.js'),'utf8');
new Function('window','localStorage','performance','document','matchMedia',fuente)(
  window,localStorage,{now:()=>ms},doc,matchMedia);
const pesos=new Float32Array(12);
K.VOZ={mouth:()=>abertura};
K.CARA.morph=(m,d,opt)=>{
  pupila=opt.pupila;
  return [{mesh:{morphTargetInfluences:pesos},idx:0}];
};
const ojos=[-.1,.1].map(x=>({c:[x,.7,0],r:[.03,.05],n:[0,0,1],skin:'#efcfa9'}));
const neko=figura('neko');
neko.ficha.userData.escaparate=true;
// Fija el primer parpadeo después de medir el gesto.
const azar=Math.random;
Math.random=()=>.98;
const cara=K.CARA.attach(neko.m,null,{eyes:ojos,mouth:{}},null,0,{key:'fz:neko'});
Math.random=azar;
assert(cara && cara.morph());
function avanzar(n,auto) {
  for(let i=0;i<n;i++) {
    ms+=1000/fps;
    neko.tick(); cara.tick(dt,auto);
    assert(pesos.every(x=>Number.isFinite(x) && x>=0 && x<=1));
  }
}
avanzar(198);
assert(pupila.ojo.value.x>.09 && pesos[4]>.18);
avanzar(23);
assert(pesos[5]>.4 && pesos[1]>.10);
abertura=.81;
avanzar(12);
assert(pesos[7]>.45 && pesos[1]<.08);
abertura=null;
avanzar(20,'sad');
assert(pesos[2]>.30 && pesos[5]<.1);
// La dirección, el impulso y la apertura de la voz se arbitran sin
// cambiar el reloj del festejo ni reemplazar el objetivo del siguiente.
neko.ficha.userData.escaparate=false;
for (const lado of [1,-1,0]) {
  cara.set('win',1.42);
  let mira, alto, bajo;
  for (let i=1;i<=fps;i++) {
    cara.saludoEquipo(i/fps,lado);
    abertura=i>=.69*fps ? .86 : null;
    avanzar(1);
    if (i===Math.round(.23*fps)) {
      mira=pupila.ojo.value.x;
      alto=pupila.ojo.value.y;
    }
    if (i===Math.round(.6*fps)) bajo=pupila.ojo.value.y;
  }
  if (lado) assert(mira*lado>.08);
  assert(alto>bajo+.035);
  assert(pesos[7]>.53);
  abertura=null;
  cara.saludoEquipo(null);
  avanzar(1.6*fps,'idle');
  assert(Math.abs(pupila.ojo.value.x)<.001);
}
cara.dispose();
console.log('42 gestos distintos. Comprobados el relevo del dado, las pupilas, la sonrisa y la prioridad de voz y acción.');
