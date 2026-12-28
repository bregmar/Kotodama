// node tools/fiesta-retos.js
// Ejecuta la aritmética de las reglas activas con posiciones y tiempos de frontera.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');

function regla(archivo, desde, hasta, usa, variables = {}) {
  const texto = fs.readFileSync(require.resolve('../fiesta-' + archivo + '.js'), 'utf8');
  const a = texto.indexOf(desde), b = texto.indexOf(hasta, a);
  assert(a >= 0 && b > a, archivo + ' · ' + desde);
  return vm.runInNewContext(texto.slice(a, b) + '\n' + usa, variables);
}

const nada = () => {};
const cerca = (actual, valor) => assert(Math.abs(actual - valor) < 1e-8, actual + ' ≠ ' + valor);

// El radio del estanque, las dos franjas de viento y el bloqueo exacto.
for (const lado of [-1, 1]) {
  for (const dx of [0, .5, .51]) {
    const p = { x: lado * (2 + dx), z: 2, cd: 1 };
    regla('eq-taue', 'p.poza = pozas.some', 'pads.cd(p.i', '', {
      p, dt:.1, CS:1, pozas:[{x:2,z:2}, {x:-2,z:2}]
    });
    cerca(p.cd, dx > .5 ? .9 : .8);
  }
  for (const iz of [-1, 0, 1]) {
    const velocidad = regla('eq-ninja', 'const impulso = p.iz', 'const seMueve = avanzar', 'impulso', {
      p:{x:lado * 3,z:1,iz}, carrilX:3, carrilZ:1
    });
    assert.equal(velocidad, iz < 0);
  }
  for (const a of [.14, .16]) {
    const Gd = { a:0, cd:.9 };
    regla('eq-daruma', 'if (Gd.cd && Math.abs(angD', "q.st = 'out'", '', {
      Gd, q:{a:lado * a}, angD:(a,b)=>a-b, st:{}, E:{pop:nada}, V3:nada,
      fan:{position:{clone:()=>({add:nada})}}
    });
    cerca(Gd.cd, a < .15 ? .25 : .9);
  }
}

for (const [x,y,fuera,impulso] of [[.61,1,true,false],[.62,.22,false,true],[1,.21,true,false],[1.5,.3,false,false]]) {
  const p = { x, y, z:0 };
  regla('eq-kanabo', 'alive.forEach(p => { const d = Math.hypot(p.x - O.ax', 'const quedan =', '', {
    alive:[p], O:{ax:0,az:0}, lanzar:nada, act:nada, V3:nada,
    st:{burst:nada}, E:{pop:nada}, kt:{col:nada}, C:{tone:nada}
  });
  assert.equal(!!p.out, fuera);
  assert.equal(!!p.fuga, impulso);
}
for (const [streak,e,valor] of [[0,.01,2],[2,.01,2],[3,.01,3],[3,.1,1],[7,-.01,3]]) {
  const pts = regla('eq-kemari', 'const ae = Math.abs(e)', 'tm.pts += pts;', 'pts', {tm:{streak},e});
  assert.equal(pts, valor);
}

const ventana = regla('minis3', 'const ventana = h => h>=.45', 'let paso=', 'ventana');
assert.equal(ventana(.45), .56);
assert.equal(ventana(.79), .56);
assert.equal(ventana(.80), .32);
assert.equal(ventana(.2), .32);

for (const [perfecta,previas,lenta] of [[false,1,false],[true,0,false],[true,1,true]]) {
  const r = regla('minis3', 'hilo=perfect?hilo+1:0;', 'if (perfect) x = top.x', 'frio', {
    perfect:perfecta, hilo:previas, frio:false
  });
  assert.equal(r, lenta);
}

const cesta = regla('minis3', 'const centro = o => Math.hypot(o.position.x-aim', 'const entradas =', 'centro', {
  aim:{position:{x:0,y:0}}
});
assert(cesta({position:{x:0,y:.25}}));
assert(!cesta({position:{x:.27,y:0}}));

for (const [cercaPez,ocupado,ritmo] of [[false,false,1],[true,false,.64],[true,true,.26]]) {
  const curso = regla('minis3', 'curso += dt * (busy', 'poi.position.set(', 'curso', {
    curso:0, dt:1, busy:ocupado, pezCerca:()=>cercaPez
  });
  cerca(curso, ritmo);
}

for (const [fallos,lento] of [[0,.38],[1,.38],[2,.28]]) {
  const dt = regla('solo-yabusame', 'const dt = dtR * (slow', ';', '\ndt', {dtR:1,slow:0,foco:1,fallos});
  cerca(dt,lento);
}

for (const [cadena,flower,extra] of [[2,false,false],[3,true,false],[3,false,true]]) {
  const items = [];
  regla('minis-premio', 'const fresco=!flower', 'return', '', {
    o:{}, pd:{}, items, t:0, cadena, flower
  });
  assert.equal(items[0].fresco,extra);
  cerca(items[0].life,flower ? 2.6 : extra ? 3.3 : 2.5);
}

// El vertido permanece continuo y no llega al final antes de tiempo.
let anterior=0;
for (let i=0;i<=100;i++) {
  const p={};
  regla('minis-matcha', 'const u = Math.max(0, Math.min(1, (t - .42)', 'if (p.cpu', '', {
    p,t:.42+4.3*i/100,minAgua:.6,maxAgua:.8
  });
  assert(p.water >= anterior);
  if(i===53) cerca(p.water,.6);
  if(i===83) cerca(p.water,.8);
  anterior=p.water;
}
cerca(anterior,1);
console.log('Reglas del arrozal, viento, abanico, mazo, pases, premios y vertido correctas.');
