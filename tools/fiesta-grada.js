// Ejecutar con node tools/fiesta-grada.js. El ensayo de onda real está en fiesta-grada.html.
const assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs');
const source = fs.readFileSync(require.resolve('../fiesta-oido.js'), 'utf8');
const tableros = 'sensoji chureito katsuoji kinkakuji ginkakuji yasaka nara shibuya kasuga zojoji'.split(' ');
let oyentes = 0, encendidos = 0, voz = false;
const pausas = {paused:false}, niveles = [];
const param = {setValueAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){},
  cancelScheduledValues(){}, setTargetAtTime(v) {niveles.push(v);}};
const nodo = () => ({gain:param, frequency:param, pan:{}, Q:{}, playbackRate:{}, connect(n){return n;},
  start(){encendidos++;}, stop(){}});
const a = {currentTime:0, state:'running', sampleRate:24000, createGain:nodo, createStereoPanner:nodo,
  createBiquadFilter:nodo, createBufferSource:nodo, createOscillator:nodo,
  createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})};
const G = {FZ_BOARDS:tableros.map(id=>({id})),FZK:{ac:()=>a,fxOut:nodo}};
const ctx = {performance:{now:()=>100},window:{kPause:pausas},localStorage:{},
  K:{games:G,sfx:{on:true},VOZ:{hablando:()=>voz}},document:{
    querySelector:()=>null, addEventListener(){oyentes++;},removeEventListener(){oyentes--;}
  }};
vm.runInNewContext(source,ctx);
const O = G.FZ_OIDO;
const pos = {x:0,z:0};
const st = {upd:[],s:{},camAt:pos,camP:{distanceTo:()=>4}};
const S = {st,bi:0,board:st.s,pts:[{x:1,z:3}],shrineAt:0};
for (let i=0; i<tableros.length; i++) {
  S.bi=i;
  O.paisaje(S);
  assert.equal(st.upd.length,1);
  assert.equal(oyentes,1);
  const antes=encendidos;
  st.upd[0](0); st.upd[0](1.6);
  assert(encendidos>antes,tableros[i]);
}
G.FZ_CURM = {};
const marca = (x,y)=>O.marcador([{sc:x},{sc:y}]);
const medir = (t,...datos) => {
  const antes=encendidos;
  a.currentTime=t;
  for (const par of datos) marca(...par);
  st.upd[0](t);
  return encendidos-antes;
};
assert.equal(medir(2,[1,0]),0);
assert.equal(medir(3,[1,2],[3,2]),0);
assert.equal(medir(4,[3,3]),2);
assert.equal(medir(4.3,[3,4]),0);
voz=true;
assert.equal(medir(6,[5,4]),4);
assert.equal(niveles.at(-1),.25);
G.FZ_CURM = {};
voz=false;
assert.equal(medir(9,[0,1]),0);
assert.equal(niveles.at(-1),1);
pausas.paused=true;
assert.equal(medir(11,[2,1]),0);
pausas.paused=false;
ctx.K.sfx.on=false;
const inicio=encendidos;
O.evento('premio','racha');
assert.equal(encendidos,inicio);
O.salir();
assert.equal(oyentes,0);
assert.equal(st.upd.length,0);
console.log('Diez ambientes, cambios simultáneos, empate, remontada, voz, pausa, silencio y cierre correctos.');
