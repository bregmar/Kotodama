// Ejecutar con node tools/arena-lectura.js. Sin navegador ni ficheros de partida.
'use strict';
const assert = require('node:assert/strict');
global.window = global;
global.document = { addEventListener() {} };
global.K = {};
require('../arena-data.js');
require('../arena-genes.js');
require('../arena-panel.js');

const view = (id, opts = {}) => {
  const move = ARENA.MOVES[id];
  const args = { e: 1, r: 0, ki: 10, damage: 31, heal: 14, aim: 92, ...opts };
  return ARENA.moveBtn(move, id, { ...args, ok: move.ki <= args.ki });
};
const ids = Object.keys(ARENA.MOVES);
for (const id of ids) {
  const m = ARENA.MOVES[id];
  for (const ki of [0, 1, 5, 10]) {
    const html = view(id, { ki });
    assert.doesNotMatch(html, /undefined|NaN|null/);
    assert.equal(html.includes('disabled'), m.ki > ki);
    assert.equal(html.includes('Falta'), m.ki > ki);
    assert.equal(html.includes('Daño ≈'), !!m.pow);
    assert.ok(html.includes('data-mv="' + id + '"'));
  }
}
assert.match(view('f1', { e: 2 }), /Daño ≈31.*Fuerte/);
assert.match(view('f1', { e: .5 }), /Daño ≈31.*Débil/);
assert.match(view('w_rafaga'), /Daño ≈62–124/);
assert.match(view('w_petalos'), /Daño ≈93–155/);
assert.match(view('s_talk'), /Cura 14[\s\S]*Sube tu ataque/);
assert.match(view('a3', { heal: 0 }), /Vida llena/);
assert.match(view('s_exam'), /No falla/);
console.log(ids.length + ' técnicas comprobadas con cuatro niveles de Ki.');
