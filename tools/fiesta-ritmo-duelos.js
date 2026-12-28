// node tools/fiesta-ritmo-duelos.js · Secuencias y controles de la tanda de duelos.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
function tramo(archivo, inicio, fin) {
  const src = fs.readFileSync(require.resolve('../fiesta-minis-' + archivo + '.js'), 'utf8');
  const a = src.indexOf(inicio), b = src.indexOf(fin, a);
  assert(a >= 0 && b > a, archivo + ' · ' + inicio);
  return src.slice(a, b);
}
let semilla = 9844;
const azar = () => (semilla = (Math.imul(semilla,1664525)+1013904223)>>>0)/4294967296;
const rnd = (a,b) => a + azar()*(b-a);
const ri = n => Math.floor(azar()*n);

const barajar = vm.runInNewContext(
  tramo('grupo2','const BURN =','const GNAME =') + '() => {' +
  tramo('grupo2','const seq = [];','const tags =') + 'return seq}', {ri});
const barriles = vm.runInNewContext('() => {' +
  tramo('taru','const plan = [];','// Una pareja') + 'return plan}',
  {st:{},rnd, Math:Object.assign(Object.create(Math), {random:azar}), LABELS:Array(5), D:30, PX:3.2, XL:-24});
for (let serie=0; serie<500; serie++) {
  const lote = barajar();
  assert.equal(lote.length,80);
  for (let i=0; i<80; i+=16) {
    const mano = lote.slice(i,i+16);
    assert.equal(mano.filter(it=>it.r).length,8);
    assert.equal(new Set(mano.map(it=>it.e)).size,16);
  }
  for (let i=2; i<80; i++) assert(!(lote[i].r===lote[i-1].r && lote[i].r===lote[i-2].r));
  const filas = barriles().filter(q=>q.llega<29.82);
  assert(filas.length>10);
  for (let i=1; i<filas.length; i++) {
    assert(filas[i].llega-filas[i-1].llega>=.95-1e-8);
    assert(filas[i].t>=filas[i-1].t);
  }
}
const sacar = vm.runInNewContext(
  tramo('vs','const siguientePlato =','const enAro =') + 'siguientePlato', {NETA:Array(6)});
for (let need=0; need<6; need++) {
  let llamadas=0;
  const p = {rnd:()=>{ llamadas++; return azar(); }};
  for (let vuelta=0; vuelta<1000; vuelta++) {
    const trio = Array.from({length:3},()=>sacar(p,need));
    assert(trio.includes(need));
  }
  assert.equal(llamadas,6000);
}
const gestos = [];
const tocar = vm.runInNewContext('let p0 = [0,0,7];' +
  tramo('vs2','const deslizar =', "z.addEventListener('pointermove'") + 'deslizar',
  {i:0,z:{clientWidth:180},turn:d=>d,stroke:(i,d)=>gestos.push(d),
    ov:()=>({appendChild(){}}),document:{createElement:()=>({style:{}})},setTimeout(){}});
tocar({pointerId:7,clientX:45,clientY:44},false);
tocar({pointerId:8,clientX:60,clientY:0},false);
tocar({pointerId:7,clientX:0,clientY:9},true);
assert.equal(gestos.length,0);
tocar({pointerId:7,clientX:25,clientY:2},true);
tocar({pointerId:7,clientX:72,clientY:2},true);
assert.deepEqual(gestos,[1]);
console.log('Correctos 500 lotes de Gomi y Barriles, 18 000 platos de sushi y entrada táctil de Molinetes.');
