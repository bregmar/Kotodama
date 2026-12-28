// node tools/fiesta-viaje.js. La misma ruta, con y sin actuación.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
global.window = global;
global.localStorage = {};
let reducir = false;
global.matchMedia = () => ({ matches:reducir });
global.K = { games:{} };
require('../vendor/three.js');
require('../fiesta-anim.js');
const A = K.games.FZ_ANIM;
const texto = fs.readFileSync(require.resolve('../fiesta.js'), 'utf8');
const seccion = texto.slice(texto.indexOf('const angTo ='), texto.indexOf('const hopTo ='));
const reparto = 'neko kitsune inoshishi komaa komaun kappa ryu grulla fenix tengu kodama raijin zumian geisha samurai monje buda hakuryu'.split(' ');

function ensayo(id, hz) {
  const viaje = A.viaje(id);
  assert(viaje, id);
  const ficha = new THREE.Group(), pivote = new THREE.Group(), modelo = new THREE.Group();
  ficha.add(pivote); pivote.add(modelo);
  ficha.userData.viaje = viaje;
  const manos = [], articulaciones = [];
  for (const lado of ['Left','Right']) {
    const hueso = (padre, n) => {
      const parte = new THREE.Group();
      parte.name = lado + n; parte.isBone = true; padre.add(parte); return parte;
    };
    const a = hueso(modelo,'Arm'), b = hueso(a,'ForeArm');
    a.position.x = lado === 'Left' ? .4 : -.4;
    articulaciones.push(a,b);
    manos.push(hueso(b,'Hand'),hueso(modelo,'Foot'));
  }
  const idle = { getEffectiveWeight: () => 1 }, brazos = A.porte(modelo,id,{idle});
  const dt = 1/hz;
  let pico = 0, anterior = 0;
  const cuadro = () => {
    brazos?.undo();
    for (const b of articulaciones) assert(b.quaternion.equals(new THREE.Quaternion()), 'Giro acumulado');
    const p = ficha.userData.viajeActivo = viaje.tick(dt);
    brazos?.tick(dt,[idle],false);
    for (const b of manos) {
      assert(b.quaternion.equals(new THREE.Quaternion()));
      assert(b.scale.equals(new THREE.Vector3(1,1,1)));
    }
    if (!p) return;
    assert(Math.abs(p.cuerpo) < .245 && Math.abs(p.banco) < .25 && Math.abs(p.giro) < .3);
    pico = Math.max(pico,Math.abs(p.cuerpo-anterior)/dt);
    anterior = p.cuerpo;
  };
  const fase = (f, dur=1) => {
    const fin = Math.round(dur*hz);
    for (let i=1; i<=fin; i++) { f(i/fin); cuadro(); }
  };
  fase(viaje.montar,.32);
  fase(viaje.subir,.38);
  fase(t=>viaje.paso(t,4*t*(1-t),0,.6*t));
  assert(viaje.pose.giro > .2 && viaje.pose.banco < -.06);
  const mira = viaje.pose.giro;
  fase(()=>{},1.5);
  assert(!ficha.userData.viajeActivo, 'Se quedó inclinado en el cruce');
  fase(()=>viaje.paso(1,0,0,-.6));
  assert(viaje.pose.giro < -.2 && viaje.pose.banco > .06);
  fase(t=>viaje.paso(1-t,0,4*t*(1-t),0),.45);
  fase(viaje.bajar,.3);
  viaje.apoyar();
  fase(()=>{},.12);
  assert(viaje.pose.cuerpo > .05);
  fase(()=>{},1);
  assert(!ficha.userData.viajeActivo && pico < 5,id);
  return mira;
}

function llegada(id, hz) {
  const v = A.viaje(id);
  v.plantar();
  let baja = 0, sube = 0, codo = 0, recupera = false, foco = false;
  for (let i=0; i<hz*1.25; i++) {
    const p = v.tick(1/hz);
    if (!p) break;
    baja = Math.min(baja,p.alto);
    sube = Math.max(sube,p.alto);
    codo = Math.max(codo,p.codo);
    assert(Math.abs(p.alto) < .19 && Math.abs(p.cuerpo) < .13, id);
    if (p.cara === 'focus') foco = true;
    if (foco && p.cara === 'smile') recupera = true;
  }
  assert(baja < -.025 && sube > .016 && codo > .08 && recupera, 'Frenada de ' + id);
  assert(!v.tick(1/hz));
  v.plantar();
  v.tick(.1);
  v.paso(.4,0,0,0);
  assert.equal(v.tick(1/hz).cara, 'smile', 'El nuevo paso debe cancelar el apoyo');
  return baja;
}

function fundido(hz,detenido=false) {
  const idle = { setEffectiveWeight(){} };
  const walk = { timeScale:1.8, setEffectiveWeight(w){this.peso=w;}, stop(){this.parado=true;} };
  const active = new Set([idle,walk]);
  const mezclar = vm.runInNewContext(texto.slice(texto.indexOf('const blendStep ='),texto.indexOf('const scale = new TH.Vector3(), gazeBefore'))+'\nblendStep',{
    active, cur:idle, acts:{idle,walk}, gait:a=>a===walk,
    blend:{age:0,fade:.24,detenido,weights:[[walk,1,1.8],[idle,0,1]]}
  });
  let previo = 1.8, recorrido = 0;
  while (!walk.parado) {
    mezclar(1/hz);
    assert(walk.timeScale < previo && walk.timeScale >= 0);
    recorrido += walk.timeScale/hz;
    previo = walk.timeScale;
  }
  assert.equal(walk.timeScale,0);
  assert.equal(active.size,1);
  return recorrido;
}

async function ruta(hz, suave, animar, aPie=false) {
  const obj = new THREE.Group();
  const U = obj.userData;
  U.viajeCalmo = suave;
  U.viaje = animar ? A.viaje('neko') : null;
  let tiempo = 0, sonidos = 0, saltos = 0;
  const trayectoria = [];
  const st = {
    s:new THREE.Scene(), upd:[], burst() {},
    look(v) { trayectoria.push([tiempo,...obj.position.toArray(),obj.rotation.y,...v.toArray()]); },
    async tween(ms,f,e=t=>t) {
      const n = Math.ceil(ms*hz/1000);
      for (let i=1; i<=n; i++) {
        f(e(i/n),i/n);
        U.viaje?.tick(ms/n/1000);
        for (const fn of this.upd) fn();
      }
      tiempo += ms;
    }
  };
  const pts = [[0,0],[0,4],[4,4],[4,0]].map(([x,z])=>new THREE.Vector3(x,0,z));
  const S = {st,pl:[{obj}],pts,_w0:1};
  const { cloudOn, pjStep } = vm.runInNewContext(seccion + '\n({cloudOn,pjStep})',{
    T:()=>THREE, COLS:['#fa3'], performance, S, eBack:k=>k, RIT:()=>1, localStorage,
    act(){saltos++;}, tone(){}, sleep(ms){tiempo+=ms;}, sfx:{land(){sonidos++;}},
    nexts:i=>[i+1], spot:()=>[0,0], tileY:i=>i===2?.4:0
  });
  if (!aPie) await cloudOn(0);
  for(let i=1;i<=3;i++) await pjStep(0,i,i===3);
  assert(!U.ride && !U.rideF && !st.upd.length);
  assert(Math.abs(obj.position.y-.3)<1e-5 && obj.position.x===4 && obj.position.z===0);
  assert.equal(sonidos,aPie?1:2,'Una llegada por apoyo');
  if (aPie && animar) assert.equal(U.viaje.tick(1/hz).cara,'focus');
  if (animar || suave) assert.equal(saltos,0);
  return {trayectoria,tiempo};
}

(async()=>{
  for(const id of reparto) {
    const apoyos = [30,60,120].map(hz=>llegada(id,hz));
    assert(Math.max(...apoyos)-Math.min(...apoyos)<.014,id);
    const a = ensayo(id,30), b = ensayo(id,60), c = ensayo(id,120);
    assert(Math.max(Math.abs(a-b),Math.abs(a-c)) < .01,id);
  }
  for (const hz of [30,60,120]) {
    assert(fundido(hz,true)<.32*fundido(hz),'Frenada demasiado larga');
    assert.deepEqual(await ruta(hz,false,true,true),await ruta(hz,false,false,true));
    const base = await ruta(hz,false,false);
    assert.deepEqual(await ruta(hz,false,true),base);
    reducir = true;
    assert(!A.viaje('neko'));
    assert.deepEqual(await ruta(hz,true,true),base);
    reducir = false;
  }
  localStorage.kFzVida='0';
  assert(!A.viaje('hakuryu'));
  console.log('18 perfiles a 30, 60 y 120 Hz. Curvas, esperas, manos, pies, frenada, llegada a pie y en nube, movimiento reducido y cámara verificados.');
})().catch(e=>{console.error(e);process.exitCode=1;});
