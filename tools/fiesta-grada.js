// Ejecutar con node tools/fiesta-grada.js. El ensayo de onda real está en fiesta-grada.html.
const assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs');
const source = fs.readFileSync(require.resolve('../fiesta-oido.js'), 'utf8');
const tableros = 'sensoji chureito katsuoji kinkakuji ginkakuji yasaka nara shibuya kasuga zojoji'.split(' ');
let oyentes = 0, encendidos = 0, voz = false;
const pausas = {paused:false}, niveles = [], voces = [], lados = [];
let reloj, vocesOff = false;
const param = {setValueAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){},
  cancelScheduledValues(){}, setTargetAtTime(v) {niveles.push(v);}};
const nodo = () => ({gain:param, frequency:param, pan:{}, Q:{}, playbackRate:{}, connect(n){return n;},
  start(){encendidos++;}, stop(){}});
const a = {currentTime:0, state:'running', sampleRate:24000, createGain:nodo, createStereoPanner(){
    const pan = nodo(); lados.push(pan.pan); return pan;
  },
  createBiquadFilter:nodo, createBufferSource:nodo, createOscillator:nodo,
  createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})};
const G = {FZ_BOARDS:tableros.map(id=>({id})),FZK:{ac:()=>a,fxOut:nodo}};
const ctx = {performance:{now:()=>100},window:{kPause:pausas},localStorage:{},
  K:{games:G,sfx:{on:true},VOZ:{hablando:()=>voz,off:()=>vocesOff,say:(pj,ev,o)=>voces.push([pj,ev,o.vol])}},document:{
    querySelector:()=>reloj, addEventListener(){oyentes++;},removeEventListener(){oyentes--;}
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
// La ficha que se adelanta puede ser la segunda de un duelo, aunque
// no esté en el segundo puesto del tablero. Su coordenada local es cero.
const fila = (pj,x) => {
  const elements = Array(16).fill(0); elements[12] = x;
  return {mon:{position:{x:0},userData:{pc:{pj}},matrixWorld:{elements}}};
};
const izq=fila('neko',-4), der=fila('kappa',4);
const jugada = (t,x,y) => {
  a.currentTime=t;
  lados.length=0;
  const prev=encendidos;
  izq.puntos=x; der.puntos=y;
  O.marcador([izq,der],'puntos'); st.upd[0](t);
  return encendidos-prev;
};
G.FZ_CURM={};
assert.equal(jugada(12,1,0),0);
assert.equal(jugada(14,1,2),4);
assert.deepEqual(voces,[['kappa','feliz',.68]]);
assert(lados[2].value>0 && lados[3].value<0);
assert.equal(jugada(16,3,2),4);
assert(lados[2].value<0 && lados[3].value>0);
assert.equal(voces.length,1,'Dos voces seguidas');
assert.equal(jugada(21,1,2),4);
assert.equal(voces.length,1,'Celebró un castigo en lugar de un acierto');
voz=true;
jugada(24,3,2); voz=false;
vocesOff=true;
jugada(27,3,4); vocesOff=false;
reloj={textContent:'2 s'};
assert.equal(jugada(30,5,4),6);
assert.equal(voces.length,1,'Interrumpió una voz, el silencio o la cuenta atrás');
const fin=encendidos;
O.evento('premio','equipo');
assert(encendidos>fin,'Se perdió el premio tras el último tanto');
const unaVez=encendidos;
O.evento('premio','equipo');
assert.equal(encendidos,unaVez);
reloj=null;
G.FZ_MINI={taiko:{}}; G.FZ_DUEL={zen:{}};
for(const [t,j] of [[34,G.FZ_MINI.taiko],[39,G.FZ_DUEL.zen]]) {
  G.FZ_CURM=j;
  jugada(t,0,1); jugada(t+2,2,1);
  assert.equal(voces.length,1);
}
G.FZ_CURM={}; jugada(43,0,1);
izq.mon.visible=false; jugada(45,2,1);
assert.equal(voces.length,1);
izq.mon.visible=true;
jugada(48,2,3);
assert.equal(voces.length,2);
O.marcador([{sc:9},{sc:0}]); G.FZ_CURM={};
a.currentTime=56; st.upd[0](56);
assert.equal(voces.length,2);
ctx.K.sfx.on=false;
const inicio=encendidos;
O.evento('premio','racha');
assert.equal(encendidos,inicio);
O.salir();
assert.equal(oyentes,0);
assert.equal(st.upd.length,0);
console.log('Diez ambientes, empates, remontadas, voz, estéreo, cuenta atrás, premio, pausa y cierre correctos.');

// La campanilla debe sonar al llegar la ráfaga, respetar la distancia y
// no acumular repiques si dos postes comparten el mismo instante.
ctx.K.sfx.on=true;
G.FZ_CURM=null; S.bi=3;
function rafaga(cerca,habla,plano) {
  voz=habla;
  ctx.K.MUS={planoFiesta:()=>plano};
  st.s.userData={furin:[[cerca?1:14,0,0],[cerca?1.1:15,0,0]]};
  O.paisaje(S);
  a.currentTime=1.7;
  const n=encendidos;
  st.upd[0](1.7);
  const primer=encendidos-n;
  a.currentTime=1.88;
  st.upd[0](1.88);
  assert.equal(encendidos-n,primer,'Doble repique de una ráfaga');
  O.salir();
  return primer;
}
const lejos=rafaga(false,false,'paseo');
assert.equal(rafaga(true,false,'paseo'),lejos+3);
assert.equal(rafaga(true,true,'frase'),lejos);
assert.equal(rafaga(true,false,'mapa'),lejos);
assert.equal(oyentes,0);
console.log('Campana a distancia, pulso del viento, silencio de lectura y retirada correctos.');

// El empate con dos personajes se resuelve al final del cuadro. El silencio
// del juego, el reloj y una voz que ya está hablando tienen prioridad.
delete ctx.K.MUS;
voz=false;
G.FZ_CURM={}; O.paisaje(S);
const antesVoces=voces.length;
jugada(61,1,0); assert.equal(jugada(63,1,1),6);
assert.deepEqual(voces.at(-1),['kappa','wow',.55]);
assert.equal(jugada(65,1,1),0);
jugada(67,1,2); voz=true; jugada(73,2,2);
assert.equal(voces.length,antesVoces+1);
voz=false; G.FZ_CURM=null; st.upd[0](74);
const salto = x => {const a=encendidos;O.salto(st,{x,z:0});return encendidos-a};
assert.equal(salto(-19),0);
assert.equal(salto(-3),6);
assert.equal(salto(3),0);
a.currentTime+=.6;assert.equal(salto(12),3);
O.salir();assert.equal(salto(0),0);
console.log('Empates con voz y estela de carpa por distancia y aislamiento correctos.');
