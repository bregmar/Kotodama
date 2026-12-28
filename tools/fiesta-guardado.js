// Ejecutar con node tools/fiesta-guardado.js. No toca perfiles ni el navegador.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const disco = new Map(), avisos = [];
let bloqueado = '', denegado = false, t = 10;
const localStorage = {
  getItem(k) { if (denegado) throw Error('Sin acceso'); return disco.get(k) ?? null; },
  setItem(k, v) {
    if (denegado || k === bloqueado) throw Object.assign(Error('Sin espacio'), { name: 'QuotaExceededError' });
    disco.set(k, String(v));
  },
  removeItem(k) { disco.delete(k); }
};
const iniciar = () => {
  const win = { addEventListener() {}, document: { addEventListener() {}, body: {} }, localStorage,
    Date: { now: () => ++t }, console };
  win.window = win;
  for (const file of ['core.js', 'guardado.js']) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), win, { filename: file });
  }
  const K = win.K;
  K.toast = m => avisos.push(m);
  K.cur = () => ({ id: 'sora' });
  K.partidas.reg('fz', { skip: s => s.test, over: () => false, snap: (s, x) => ({ ...x, pl: s.pl, round: s.round }) });
  return K;
};
const K = iniciar(), P = K.partidas, S = { round: 15, pl: [{ f: 32 }] };
const auto = 'kSave_sora_fz_auto', run = 'kSave_run', turno = { ph: 't', i: 1 };
const estado = () => P.estado('fz', S);
P.inicio('fz', S);
assert.equal(estado().tipo, 'inicio');
assert(P.auto('fz', S, { ph: 'm' }));
const respaldo = disco.get(auto), aviso = disco.get(run);
const guardada = JSON.parse(respaldo);
assert(!P.interrumpida(guardada));
const nuevo = iniciar().partidas;
assert(nuevo.interrumpida(guardada));
assert(iniciar().partidas.interrumpida(guardada)); // dos interrupciones sin otro turno
assert(!nuevo.interrumpida({...guardada,own:'aki'}));
assert(!nuevo.interrumpida({...guardada,t:guardada.t-1}));
assert(!nuevo.interrumpida({...guardada,g:'pz'}));
nuevo.closed('fz');
assert(!nuevo.interrumpida(guardada));
disco.set('kSave_aki_fz_1', respaldo);
S.round = 16;
bloqueado = auto;
assert.equal(P.auto('fz', S, turno), false);
assert.equal(P.reintentar('fz', S), false);
assert.equal(disco.get(auto), respaldo);
assert.equal(disco.get(run), aviso);
assert.equal(estado().auto.data.round, 15);
assert.equal(estado().tipo, 'pendiente');
assert.equal(avisos.length, 1);

// Aunque el tablero cambie, el punto guardado sigue siendo el inicio del turno.
S.pl[0].f += 200;
bloqueado = '';
assert(P.reintentar('fz', S));
assert.equal(estado().tipo, 'listo');
const copia = iniciar().partidas.get('sora', 'fz', 'auto');
assert.equal(copia.t, JSON.parse(disco.get(run)).t);
assert.equal(copia.data.round, 16);
assert.equal(copia.data.ph, 't');
assert.equal(copia.data.i, 1);
assert.equal(copia.data.pl[0].f, 32);
assert(!P.reintentar('fz', S));
assert.equal(P.get('aki', 'fz', 1), null); // una clave con propietario incorrecto
const otra = { P: { id: 'aki' }, round: 1, pl: [] };
P.inicio('fz', otra);
assert(P.auto('fz', otra, turno));
const partidaAjena = disco.get('kSave_aki_fz_auto');
disco.set('kSave_aki_fz_1', partidaAjena);

// Si falla el guardado del perfil, no se eliminan partidas ni copias manuales.
bloqueado = 'kotodama_v1';
disco.set('kErrLog', '[]');
assert.equal(K.lsSet(bloqueado, '{}'), false);
assert(!disco.has('kErrLog'));
assert.equal(disco.get('kSave_aki_fz_1'), partidaAjena);
assert.equal(disco.get('kSave_aki_fz_auto'), partidaAjena);
assert.equal(P.get('sora', 'fz', 'auto').t, copia.t);
bloqueado = run;
assert(P.auto('fz', S, { ph: 'podio' }));
assert.equal(estado().auto.data.ph, 'podio');
P.end('fz', S);
assert(!disco.has(auto));
assert.equal(estado().tipo, 'fin');
assert(!P.reintentar('fz', S));
assert(!P.auto('fz', S, turno));
assert.equal(JSON.parse(disco.get(run)).own, 'aki');
assert.equal(disco.get('kSave_aki_fz_1'), partidaAjena);

// Sin punto anterior, sin permiso de lectura y con un cambio de mesa.
const nueva = { round: 1, pl: [] };
P.inicio('fz', nueva);
denegado = true;
assert.equal(P.auto('fz', nueva, turno), false);
assert.equal(P.estado('fz', nueva).auto, null);
assert(!P.reintentar('fz', nueva));
denegado = false;
bloqueado = '';
disco.set(auto, respaldo);
assert(!P.reintentar('fz', nueva)); // no pisar otro guardado aparecido en otra pestaña
assert.equal(disco.get(auto), respaldo);
P.end('fz', nueva);
assert.equal(disco.get(auto), respaldo);
P.inicio('fz', { test: true });
assert.equal(P._cur.fz, null);
assert.equal(P.estado('fz', { test: true }).tipo, 'practica');
console.log('OK · turno, reintento, reapertura, perfiles, espacio, premios y práctica');
