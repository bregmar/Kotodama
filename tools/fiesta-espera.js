// node tools/fiesta-espera.js. Reloj de la vitrina, interrupciones y apoyo
// con el Three local. Para inspección de las mallas reales abre fiesta-espera.html.
const assert = require('node:assert/strict');
global.window = global;
global.localStorage = {};
const motion = { matches:false };
global.matchMedia = () => motion;
global.K = { games:{} };
require('../vendor/three.js');
require('../fiesta-anim.js');
const A = K.games.FZ_ANIM;
const ids = 'neko kitsune inoshishi komaa komaun kappa ryu grulla fenix tengu kodama raijin zumian geisha samurai monje buda mono shafu yukata abuelo'.split(' ');
const idle = { getEffectiveWeight:() => 1 };
const poses = new Set();
function ensayo(id, fps, corte) {
  const figura = new THREE.Group(), pivote = new THREE.Group(), cuerpo = new THREE.Group();
  figura.add(pivote); pivote.add(cuerpo);
  figura.userData.escaparate = true;
  const hombros = [], fijos = [];
  for (const n of ['Left','Right']) {
    const pieza = (padre,nombre) => {
      const h = new THREE.Group();
      h.name=n+nombre; h.isBone=true; padre.add(h); return h;
    };
    const a = pieza(cuerpo,'Arm');
    a.position.x=n==='Left' ? .34 : -.34;
    const c = pieza(a,'ForeArm');
    hombros.push(a,c);
    fijos.push(pieza(c,'Hand'),pieza(cuerpo,'Foot'));
  }
  const anim = A.porte(cuerpo,id,{idle});
  let previo = null, pico = 0, respuesta = 0;
  const firma = [];
  for (let i = 1; i <= fps*6; i++) {
    anim.undo();
    for (const h of hombros) assert(h.quaternion.equals(new THREE.Quaternion()),id+' acumuló giro');
    const t = i/fps, libre = !corte || t < 3.3;
    const g = anim.tick(1/fps,[idle],libre);
    anim.seguir(1/fps);
    for (const h of fijos) {
      assert(h.quaternion.equals(new THREE.Quaternion()));
      assert(h.scale.equals(new THREE.Vector3(1,1,1)));
    }
    if (t < 2.65 || t > 5.6) assert(!g, id+' fuera de tiempo');
    if (!g) continue;
    const giro = [g.giro,g.lado,g.alto];
    for (const x of giro) assert(Number.isFinite(x) && Math.abs(x) < .44);
    if (previo) for (let j=0;j<3;j++) pico=Math.max(pico,Math.abs(giro[j]-previo[j])*fps);
    respuesta = Math.max(respuesta,...giro.map(Math.abs));
    previo = giro;
    if (fps===60 && !corte && i%12===0) firma.push(...giro.map(x=>x.toFixed(3)));
  }
  assert(pico < (corte ? 8 : 2.5), id+' cambio rápido');
  if (!corte && fps===60) poses.add(firma.join(','));
  return respuesta;
}
for (const id of ids) {
  const a=ensayo(id,30,false), b=ensayo(id,60,false);
  assert(a > .05 && Math.abs(a-b) < .01,id+' inconsistente a 30 y 60');
  ensayo(id,60,true);
}
assert.equal(poses.size,ids.length);
motion.matches=true;
assert.equal(A.porte(new THREE.Group(),'neko',{}),undefined);
motion.matches=false;
localStorage.kFzFirmas='0';
assert.equal(ensayo('neko',60,false),0);
console.log(ids.length+' perfiles diferenciados en 30 y 60 pasos/s. Interrupción, apoyo y desactivación correctos.');
