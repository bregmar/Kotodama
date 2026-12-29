// Reacciones por cambio de puntuación y disparo de cada paisaje.
const assert=require('node:assert/strict');
let encendidos=0;
const pausas={paused:false}, param={setValueAtTime(){},linearRampToValueAtTime(){},
  exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){}};
const nodo=()=>({gain:param,frequency:param,Q:{},playbackRate:{},connect(n){return n},start(){encendidos++},stop(){}});
const a={currentTime:0,state:'running',sampleRate:24000,createGain:nodo,createBiquadFilter:nodo,
  createOscillator:nodo,createBufferSource:nodo,createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})};
const G={FZ_BOARDS:[{id:'sensoji'}],FZK:{ac:()=>a,fxOut:nodo}};
const st={upd:[],s:{},camAt:{x:0,z:0}},S={bi:0,st,board:st.s};
require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../fiesta-oido.js'),'utf8'),
  {performance,window:{kPause:pausas},localStorage:{},K:{games:G,sfx:{on:true}},
    document:{querySelector(){},addEventListener(){},removeEventListener(){}}});
const O=G.FZ_OIDO;
O.paisaje(S);
st.upd[0](0);
const contar=(tipo,valor)=>{const n=encendidos;O.evento(tipo,valor);return encendidos-n};
assert(contar('paisaje','sensoji')>=4);
assert.equal(contar('paisaje','sensoji'),0);
// Una inhalación, dos filas que animan y dos que aplauden.
assert.equal(contar('remontada'),5);
assert.equal(contar('remontada'),0);
G.FZ_CURM={};
const equipo=[{sc:1,mon:{userData:{pc:{}}}},{sc:4}];
a.currentTime=3;
O.marcador(equipo);st.upd[0](3);
const previo=encendidos;
equipo[0].sc--;O.marcador(equipo);st.upd[0](4);
assert.equal(encendidos-previo,3);
assert.equal(contar('rechistan'),0);
assert(contar('victoria')>=10);
pausas.paused=true;
assert.equal(contar('victoria'),0);
O.salir();
assert.equal(st.upd.length,0);
console.log('Paisaje, remontada, error de marcador, victoria, pausa y salida correctos.');
