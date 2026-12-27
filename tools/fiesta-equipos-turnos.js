// node tools/fiesta-equipos-turnos.js · Reglas de las acciones sin depender de WebGL.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
function tramo(id, inicio, fin) {
  const s = fs.readFileSync(require.resolve('../fiesta-eq-' + id + '.js'), 'utf8');
  const a = s.indexOf(inicio), b = s.indexOf(fin, a);
  assert(a >= 0 && b > a);
  return s.slice(a, b);
}
const nada = () => {};
const pos = { clone() { return this; }, add() { return this; } };
const efectos = {
  V3: () => pos, st: { _fzGo: true, burst: nada }, kt: {col: nada},
  C: { tone: nada }, K: {}, act: nada, E: {pop: nada}, rnd: () => 3
};
for (const [NX, NZ] of [[7, 10], [11, 7]]) {
  const NC = NX * NZ, own = Array(NC), cnt = [0, 0];
  const { parcela, splash } = vm.runInNewContext(
    tramo('taue', 'const plant =', '// jugadores:') +
    tramo('taue', 'const parcela =', 'const byI =') + '({parcela, splash})',
    { ...efectos, NX, NZ, NC, own, cnt, dirty: new Set(), grow: [], x0: 0, z0: 0, CS: 1 }
  );
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
    const p = { x: x + .5, z: z + .5, cd: 0, t: 0 };
    own.fill(1); cnt[0] = 0; cnt[1] = NC;
    const k = (x && x < NX - 1 ? 3 : 2) * (z && z < NZ - 1 ? 3 : 2);
    assert.equal(parcela(p), k);
    assert.equal(cnt[0], 0, 'La previsualización no puede plantar');
    splash(p);
    assert.deepEqual(cnt, [k, NC - k]);
    assert.equal(p.cd, 3.2);
    p.cd = 0;
    splash(p);
    assert.equal(p.cd, 0, 'Un salto vacío no consume la acción');
  }
}
const { resolver, RFLASH } = vm.runInNewContext(
  tramo('ninja', 'const D = 15', '// Una ruta') +
  tramo('ninja', 'const resolver =', 'TEAM.ninja') + '({resolver,RFLASH})'
);
const guard = {x:0, z:0, flash:.05};
const oculto = {x:RFLASH, z:0, smoke:1};
assert.equal(resolver(oculto, guard, .016, -10), 'fuera');
assert.equal(resolver({...oculto, x:RFLASH + .001}, guard, .016, -10), undefined);
const tm = { mem:[0,1], t:0, ball:{position:pos} };
const P = tm.mem.map(j => ({tm,j,mon:{position:pos,userData:{}}}));
const { launch, kick } = vm.runInNewContext(
  tramo('kemari', 'const recv =', 'const pads = E.tapPads') + '({launch,kick})',
  { ...efectos, P, marcar:nada }
);
for (const fps of [30, 60, 120]) {
  for (const offset of [-.36, -.32, -.12, -.06, .04, .16, .21]) {
    P[1].lock = tm.pts = tm.streak = tm.best = 0;
    launch(tm, 0, 1);
    tm.k = 1 + offset;
    kick(1);
    if (tm.reserva) {
      kick(1);
      assert.equal(tm.from, 0);
      assert.equal(tm.pts, 0);
      while (tm.k < 1) tm.k += 1 / fps;
      kick(1, true);
    }
    assert.equal(tm.pts, offset < -.34 || offset > .2 ? 0 : Math.abs(offset) < .075 ? 2 : 1);
    assert.equal(tm.from, tm.pts > 0 ? 1 : 0);
  }
}
console.log('147 parcelas, borde del destello y 21 devoluciones a 30, 60 y 120 Hz correctas');
