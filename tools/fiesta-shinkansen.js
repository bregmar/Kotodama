// node tools/fiesta-shinkansen.js · Física, ventana de entrada y margen de reacción.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src = fs.readFileSync(require.resolve('../fiesta-minis-shinkansen.js'), 'utf8');
const a = src.indexOf('const OPEN ='), b = src.indexOf('const cab =');
assert(a >= 0 && b > a);
let sample;
const { OPEN, CLOSE, brakeGuide, scores, reaction, lockBrake, roll } = vm.runInNewContext(
  src.slice(a, b) + '\n({OPEN,CLOSE,brakeGuide,scores,reaction,lockBrake,roll})',
  { G: { FZ_K:(cpu, type, base) => base * [1.5, 1, .6][cpu - 1] },
    rnd:(lo, hi) => lo + (hi - lo) * sample });
const trips = [[30, 15], [30, 10.5], [40, 15]];
let total = 0;
function drive(hz, v, decel, gold, press) {
  const p = { x: -150, v };
  let award;
  for (let i = 0; i < hz * 12 && !p.stop; i++) {
    const before = p.x;
    roll(p, 1 / hz, false);
    assert(p.x >= before - 1e-8, 'El tren retrocedió');
    if (p.target == null) {
      const aim = brakeGuide(p.x, p.v, decel, gold);
      if (aim.t < OPEN) assert(!lockBrake(p, aim), 'Se consumió un toque prematuro');
      if (aim.t >= Math.min(press, CLOSE)) {
        assert(lockBrake(p, aim));
        award = aim.t >= CLOSE ? 0 : Math.abs(aim.t) < gold ? 5 : Math.abs(aim.t) <= -OPEN ? 3 : 1;
        assert(!lockBrake(p, {t: 0, x: 0}), 'Un segundo toque cambió el destino');
      }
    }
  }
  assert(p.stop && p.v === 0 && p.x === p.target, 'No llegó a la predicción');
  assert.equal(scores(p.x), award);
  total++;
  return award;
}
for (const hz of [30, 60]) {
  const pts = [0, 0, 0];
  for (const [speed, decel] of trips) for (const v of [speed - 2, speed, speed + 2]) {
    for (const gold of [.32, .27]) {
      for (const [when, expected] of [[-.44,3], [-.18,5], [0,5], [.45,3], [.64,1], [Infinity,0]])
        assert.equal(drive(hz, v, decel, gold, when), expected);
      for (let n = 0; n < 50; n++) {
        sample = (n + .5) / 50;
        for (const cpu of [1, 2, 3]) {
          const press = reaction(cpu, decel === 10.5);
          assert(press >= OPEN + .16);
          pts[cpu - 1] += drive(hz, v, decel, gold, press);
        }
      }
    }
  }
  assert(pts[0] < pts[1] && pts[1] < pts[2] && pts[2] < 5 * 50 * 18);
}
console.log(total, 'frenadas correctas en seco, lluvia y tren rápido a 30 y 60 pasos/s.');
