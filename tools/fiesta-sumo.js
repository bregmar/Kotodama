// node tools/fiesta-sumo.js. Ejecuta los tres combates con la lógica y el Three del juego.
// El reloj, la ilustración del estadio, la entrada táctil y el audio se simulan.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
global.window = global;
require('../vendor/three.js');
const leer = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const minis = leer('fiesta-minis.js'), sumo = leer('fiesta-minis-sumo.js');
const reglas = minis.slice(minis.indexOf('const rankBy ='), minis.indexOf('const celebrar ='));
const codigo = sumo.slice(0,sumo.indexOf('const pintar =')) +
  'const buildHall = () => ({ roof:{}, cheer(){} }), gyoji = () => new THREE.Group();' +
  'const S3on = () => false;' + sumo.slice(sumo.indexOf('const dust ='));
const noop = () => {};
async function torneo(n, prueba, cpu = false, hz = 60) {
  let P, teclado, ronda = 0, semilla = 87, limpio = 0;
  const azar = Object.create(Math);
  azar.random = () => ((semilla = Math.imul(semilla,1664525)+1013904223 >>> 0)/4294967296);
  const st = { upd:[], camP:new THREE.Vector3(), camT:new THREE.Vector3(),
    look:noop, burst:noop, newScene:()=>new THREE.Scene(), setScene:s=>{st.s=s;} };
  const G = { FZK:{ COLS:['red','blue','green','yellow'], makeMon:async()=>new THREE.Group(),
      act:noop, esc:String, tone:noop, sfx:{go:noop,bump:noop,fan:noop,fall:noop}, banner:async()=>{} },
    FZM:{ ...vm.runInNewContext(reglas+'({rankBy,primeros})'), tags:()=>({place:noop,set:noop,rm:()=>limpio++}),
      runLoop: async (_,frame) => {
        const dt = 1/hz, turno = ++ronda;
        for(let j=1;j<=hz*29;j++){
          prueba({P,turno,j,teclado});
          const fin = frame(j*dt,dt);
          for(const p of P) {
            assert.ok(Number.isFinite(p.mon.position.length()+p.mon.rotation.x+p.mon.rotation.y+p.mon.rotation.z));
            assert.equal(p.mon.scale.y,1);
            assert.ok(!p.onda.visible);
          }
          if(fin) return;
        }
        throw Error('No se resolvió el combate');
      } },
    FZ_FIT:noop, FZ_K:(_c,_t,v)=>v, FZ_CPU:()=>cpu
  };
  vm.runInNewContext(codigo,{
    K:{games:G}, THREE, Math:azar, window:{THREE,matchMedia:()=>({matches:true})},
    setTimeout:fn=>fn(), document:{createElement:()=>({remove:noop}),getElementById:()=>({appendChild:noop})},
    marcas:(_T,_sc,jugadores)=>{
      P = jugadores;
      for(const p of P) {
        p.base = new THREE.Group(); p.onda = new THREE.Group();
        p.punta = new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.MeshBasicMaterial());
      }
    },
    pads:(_pl,mover,empujar,esquivar)=>{
      teclado = {mover,empujar,esquivar};
      return {cd:noop, off:()=>limpio++};
    }
  });
  await G.FZ_MINI.sumo.run({st,pl:Array.from({length:n},(_,i)=>({name:'J'+i}))});
  assert.equal(ronda,3); assert.equal(limpio,2);
  return P.map(p=>[p.wins,p.pts]);
}
(async()=>{
  // A igual distancia, o al salir a la vez, nadie gana por orden de asiento.
  const juntos = await torneo(2,({P,j,turno})=>{
    if(j===1 && turno!==1) { P[0].mon.position.x=-4.5; P[1].mon.position.x=4.5; }
  });
  assert.deepEqual([...juntos],[[0,0],[0,0]]);
  const puestos = await torneo(4,({P,j})=>{
    if(j===1) for(const k of [1,2]) P[k].mon.position.x=5;
    if(j===4) P[3].mon.position.z=5;
    if(j===5) P[0].v.set(19,19);
  });
  assert.deepEqual([...puestos],[[3,12],[0,3],[0,3],[0,6]]);
  // Al borde se gira sin un segundo choque ni intercambio instantáneo.
  let vuelta = 0;
  const giro = await torneo(2,({P,j,teclado})=>{
    if(j===1) {
      P[0].mon.position.x=-3.92; P[1].mon.position.x=-2.68; P[0].grip=1;
      teclado.empujar(0,1); teclado.empujar(0,0);
    }
    if(j===12) { assert.ok(P[0].girando); assert.ok(Math.abs(P[0].mon.position.z)>.3); }
    if(j===32) { assert.ok(P[1].hit?.utch); vuelta++; }
  });
  assert.equal(vuelta,3); assert.equal(giro[0][0],3);
  let golpes = 0;
  const palmas = await torneo(2,({P,j,teclado})=>{
    if(j===1) { teclado.empujar(0,1); teclado.empujar(0,-1); }
    if(j===2) { assert.equal(P[0].chg,null); assert.equal(P[0].dash,0); teclado.empujar(0,1); }
    if(j===51) { teclado.empujar(0,0); teclado.esquivar(0); assert.equal(P[0].dodge,0); }
    if(P[1].recoil>0) golpes++;
  });
  assert.ok(golpes>0); assert.equal(palmas[0][0],3);
  // El paso lateral cancela la carga. Si la esquiva sigue enfriándose,
  // pulsar de nuevo no salta el tiempo de recuperación.
  await torneo(2,({P,j,teclado})=>{
    const p = P[0];
    if(j===1) {
      teclado.mover(0,1,1);
      assert.ok(Math.abs(Math.hypot(...p.in)-1)<1e-8);
      teclado.mover(0,0,0); teclado.empujar(0,1);
    }
    if(j===15) {
      teclado.esquivar(0); teclado.empujar(0,0);
      assert.equal(p.chg,null); assert.equal(p.dash,0); assert.ok(p.dodge>0);
    }
    if(j===56) {
      teclado.esquivar(0); assert.equal(p.dodge,0);
      P[1].mon.position.x=5;
    }
  });
  // La carga se puede anticipar al final de la recuperación, también al soltar antes.
  await torneo(2,({P,j,teclado})=>{
    const p = P[0];
    if(j===1) {
      p.cd=.2; teclado.empujar(0,1); teclado.empujar(0,0);
      assert.equal(p.early.held,false); assert.equal(p.dash,0);
    }
    if(j===20) { assert.ok(p.dash>0); assert.equal(p.early,null); P[1].mon.position.x=5; }
  });
  let avisos = 0;
  for(const hz of [30,60]) {
    let visto = new Map();
    await torneo(4,({P,j})=>{
      if(j===1) visto.clear();
      for(const p of P) {
        if(p.aim!=null) {
          if(!visto.has(p)) visto.set(p,{ruta:p.ruta,j});
          assert.equal(p.ruta,visto.get(p).ruta);
          assert.equal(p.punta.visible,true);
        } else if(visto.has(p)) {
          if(p.dash>0) { assert.ok(j-visto.get(p).j > .58*hz); avisos++; }
          visto.delete(p);
        }
      }
    },true,hz);
  }
  assert.ok(avisos>0);
  console.log('Gran Sumo correcto en ocho torneos, con',avisos,'ataques anunciados de CPU.');
})().catch(e=>{console.error(e); process.exitCode=1});
