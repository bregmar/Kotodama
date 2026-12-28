// Ejecutar desde la raíz con node tools/fiesta-grupo446.js.
// Probar las mismas reglas que ejecuta cada minijuego, sin WebGL.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const fuente = (archivo, juego, desde, hasta) => {
  const js = fs.readFileSync(archivo + '.js', 'utf8');
  const grupo = js.indexOf('MINI.' + juego + ' =');
  const a = js.indexOf(desde, grupo), b = js.indexOf(hasta, a);
  assert.ok(grupo >= 0 && a >= grupo && b > a, juego);
  return js.slice(a, b);
};

// No perder media carrera por llegar a una centésima de la velocidad máxima.
const rampa = fuente('fiesta','carritos','const salida = Math.min(1, Math.max(0, (p.v - 8)', '} });');
const acelerar = vm.runInNewContext('(p)=>{'+rampa+'}', {sfx:{jump(){},bump(){}}});
let ultimo = 0;
for (let k=700;k<=1500;k++) {
  const p = {v:k/100, mon:{userData:{}}};
  acelerar(p);
  assert.ok(p.v > ultimo && (k===700 || p.v-ultimo < .0201));
  assert.equal(!!p.vy, k>800);
  if (k>=1300) assert.equal(p.v,k/100);
  ultimo = p.v;
}

// Un solo salto guardado, nunca durante el aturdimiento. La izquierda también vale.
const salto = fuente('fiesta-minis','arbol','const hop = (i, s)', 'let activo = false');
const trepador = {busy:.08,stun:0,lv:0,br:[[{},{}]],mon:{userData:{}}};
const hop = vm.runInNewContext(salto+'hop',{st:{},P:[trepador],safe:[null,0],LV:1,C:{sfx:{hop(){}}}});
hop(0,1);
assert.equal(trepador.reserva,undefined);
trepador.busy = .05;
hop(0,0); hop(0,1);
assert.equal(trepador.reserva,0);
trepador.busy = 0;
hop(0,trepador.reserva);
assert.equal(trepador.lv,1);
assert.equal(trepador.reserva,null);
Object.assign(trepador,{lv:0,busy:.05,stun:.1});
hop(0,1);
assert.equal(trepador.reserva,null);

const taiko = fuente('fiesta-minis2','taiko','const bpm = 116','// materiales compartidos');
const notas = vm.runInNewContext(taiko+'chart',{st:{}});
assert.equal(notas[0],1.5);
assert.equal(notas.length,35);
assert.ok(notas.at(-1)<19 && notas.slice(1).every((n,i)=>n-notas[i]>.25));
const pliegues = fuente('fiesta-minis6','sensu','const seq = [];','const PAP =');
const patron = vm.runInNewContext(pliegues+'seq',{st:{},ri:n=>Math.floor(Math.random()*n)});
for(let k=0;k<patron.length;k+=6) {
  assert.equal(patron.slice(k,k+6).reduce((a,b)=>a+b),3);
}
for(let k=1;k<6;k++) assert.notEqual(patron[k],patron[k-1]);

// Velocidad diagonal y horizontal iguales. Frenado igual a 30 y 60 Hz.
const nieve = fuente('fiesta-minis6','yukidaruma','const sp = 7 / (1 + p.r','const pos = p.g.position');
const rodar = vm.runInNewContext('(p,dt)=>{'+nieve+'}');
function desplazamiento(ix,iz,fps,vx=0) {
  const p={r:1,ix,iz,vx,vz:0};
  for(let k=0;k<fps;k++) rodar(p,1/fps);
  return Math.hypot(p.vx,p.vz);
}
assert.ok(Math.abs(desplazamiento(1,1,30)-desplazamiento(1,0,60)) < 1e-8);
assert.ok(desplazamiento(0,0,30,5)<.002);

const hilo = fuente('fiesta-minis7','tako','const press = (i, s)', 'st._fzGo = false;');
const papalote = {v:3.2,cpu:true};
const tirar = vm.runInNewContext(hilo+'press',{P:[papalote],st:{_fzGo:true}});
tirar(0,0);
assert.ok(papalote.v<0);
papalote.v=-3.2; tirar(0,1);
assert.ok(papalote.v>0);

// Una reserva en vuelo se ejecuta aunque termine la mecha en el trayecto.
// Tras el último vuelo ya no se admiten pases.
const pase = fuente('fiesta-minis7','kusudama','let preparado = false','const off = C.pads');
const entrega = fuente('fiesta-minis7','kusudama','if (t >= life) st._fzGo = false;', '// Tres golpes claros');
let caer;
const mesa = {
  P:[{},{},{}], quiet:true, pos:i=>i, nextOf:i=>(i+1)%3, C:{sfx:{jump(){}},tone(){}}, act(){},
  st:{tween:()=>({then:cb=>{caer=cb;}})}, ball:{position:{copy(){}}}, segundos:{}, barra:{style:{}},
  spark:{scale:{setScalar(){}},position:{}},fuse:{scale:{}}
};
const juego = vm.runInNewContext('let hold=0,target=-1,moving=false,life=1,kNow=0;'+pase+
  'st._fzGo=true;({pass, tick(t,dt=.05){'+entrega+'}, estado:()=>[hold,moving,preparado,st._fzGo].join()})',mesa);
juego.pass(0); juego.pass(2);
assert.equal(juego.estado(),'0,true,false,true');
juego.pass(1); juego.tick(1);
assert.equal(juego.estado(),'0,true,true,false');
caer(); juego.tick(1.1); juego.pass(2);
assert.equal(juego.estado(),'1,true,false,false');
caer(); juego.tick(1.5); juego.pass(2);
assert.equal(juego.estado(),'2,false,false,false');
console.log('Grupo 446. Rampas, saltos, ritmo, abanicos, nieve, cometa y pase final correctos.');
