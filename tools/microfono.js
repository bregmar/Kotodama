// node tools/microfono.js. Sin dispositivos, red ni perfiles de la familia.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const K = {}, ventana = new EventTarget(), document = new EventTarget();
const solicitudes = [];
const mediaDevices = { getUserMedia: () => new Promise(resolve => solicitudes.push(resolve)) };
const pista = () => {
  const t = { activa: true, stop() { this.activa = false; } };
  return { t, getTracks: () => [t] };
};
const nodo = () => ({ gain: {}, connect() {}, disconnect() {} });
ventana.K = K;
ventana.AudioContext = class {
  state = 'running';
  sampleRate = 48000;
  createGain = nodo;
  createMediaStreamSource = nodo;
  createScriptProcessor = nodo;
  async resume() {}
  async close() {}
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../core2.js'), 'utf8'), {
  window: ventana, document, navigator: { mediaDevices }, performance, setTimeout, clearTimeout
});
const push = { close() {}, write() {} };
const grabar = () => K.capture(push, null, true);

(async () => {
  K.micAsk();
  assert.equal(solicitudes.length, 0);

  const vieja = pista(), actual = pista();
  const primero = grabar();
  K.capStop();
  const segundo = grabar();
  solicitudes[1](actual);
  await new Promise(resolve => setImmediate(resolve));
  solicitudes[0](vieja);
  await assert.rejects(primero, { code: 'aborted' });
  assert.equal(vieja.t.activa, false);
  assert.equal(actual.t.activa, true);
  K.capStop();
  assert.equal(actual.t.activa, false);
  assert.equal(await segundo, false);

  const tarde = pista(), cambio = grabar();
  ventana.dispatchEvent(new Event('pagehide'));
  solicitudes[2](tarde);
  await assert.rejects(cambio, { code: 'aborted' });
  assert.equal(tarde.t.activa, false);

  let listo;
  K.loadAzure = () => new Promise(resolve => { listo = resolve; });
  const carga = K.assess('en-US', 'Sun', null, true);
  K.capStop();
  listo({});
  await assert.rejects(carga, { code: 'aborted' });
  assert.equal(solicitudes.length, 3);
  console.log('Micrófono verificado. Preparación, soltar, permisos tardíos, cambio de app y carga de voz.');
})().catch(e => { console.error(e); process.exitCode = 1; });
