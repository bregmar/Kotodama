// node tools/fiesta-pausa.js · reloj virtual sin navegador ni dependencias.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const path = require('node:path');
const fs = require('node:fs');
const cuadros = new Map(), timers = new Map();
let ahora = 0, id = 0;
const win = {
  performance: { now: () => ahora },
  document: { hidden: true, querySelector() {}, querySelectorAll: () => [], documentElement: { classList: { add() {}, remove() {} } } },
  requestAnimationFrame(f) { cuadros.set(++id, f); return id; },
  cancelAnimationFrame(k) { cuadros.delete(k); },
  setTimeout(f, espera) { timers.set(++id, { f, t: ahora + espera }); return id; },
  clearTimeout(k) { timers.delete(k); }, console
};
win.window = win;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'pausa.js'), 'utf8'), win);
const paso = ms => {
  ahora += ms;
  for (const [k, { t, f }] of [...timers]) if (ahora >= t && timers.delete(k)) f();
  for (const [k, f] of [...cuadros]) if (cuadros.delete(k)) f(ahora);
};
const reloj = win.kPause;
let jugadas = 0, puntos = 0, vistas = 0;
function camara() { vistas++; win.requestAnimationFrame(camara); }
win.setTimeout(() => puntos++, 100);
paso(30);
win.requestAnimationFrame(camara);
win.requestAnimationFrame(() => jugadas++);
const cancelable = win.requestAnimationFrame(() => assert.fail('Cuadro cancelado'));
assert(reloj.on());
assert(!reloj.on());
paso(2000);
assert.equal(win.performance.now(), 30);
assert.deepEqual([puntos, jugadas, vistas], [0, 0, 0]);
reloj.step(camara);
assert.deepEqual([puntos, jugadas, vistas], [0, 0, 1]);
assert(reloj.off());
win.cancelAnimationFrame(cancelable);
paso(10);
assert.deepEqual([puntos, jugadas, vistas], [0, 1, 2]);
paso(60);
assert.equal(puntos, 1);

// Repetir interrupciones con una animación en vuelo no puede crear bucles extra.
for (let k = 0; k < 100; k++) {
  reloj.on();
  paso(1800);
  reloj.off();
  paso(16);
  assert.equal(cuadros.size, 1);
}
assert.deepEqual([puntos, jugadas, vistas], [1, 1, 103]);
assert.equal(timers.size, 0);
console.log('OK · 100 interrupciones, una cámara, una jugada y un solo vencimiento');
