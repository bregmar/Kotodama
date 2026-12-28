// node tools/fiesta-memoria-cierre.js
// Verifica que salir de Fiesta o interrumpir un minijuego no deje sus datos
// de inspección, el bucle de la palanca ni los eventos colgados de la ventana.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const src = fs.readFileSync('fiesta.js','utf8');
function tramo(a,b) {
  const desde = src.indexOf(a), hasta = src.indexOf(b, desde);
  assert.ok(desde>=0 && hasta>desde,a);
  return src.slice(desde,hasta);
}
const activos = new Map(), cuadros = new Map(), errores=[];
let id=0, tomas=0, retirados=0, taps=0;
const elemento = () => ({
  classList:{toggle(){},remove(){}},style:{setProperty(){}},
  addEventListener(){},appendChild(){},remove(){retirados++;}
});
const ventana = {}, mando=()=>false;
const G = {_gpOwn:mando,FZ_TOMA(){
  return {soltar(){tomas++;}};
}};
const entorno = {
  G, K:{}, window:ventana, document:{createElement:elemento,body:elemento()},
  COLS:['#ff00ff'], CORNERS:()=>[['l','b']], $:elemento, cutImg:()=>'', loadEnd(){},
  fullOff(){}, music:{zona(){},stop(){}}, loopErr:e=>errores.push(e),
  requestAnimationFrame:fn=>{cuadros.set(++id,fn);return id;},
  cancelAnimationFrame:k=>cuadros.delete(k),
  addEventListener(tipo,fn) {
    if(!activos.has(tipo))activos.set(tipo,new Set());
    activos.get(tipo).add(fn);
  },
  removeEventListener(tipo,fn) {
    const oyentes=activos.get(tipo);
    if(oyentes?.delete(fn) && !oyentes.size) activos.delete(tipo);
  }
};
const api = vm.runInNewContext(
  'let S;\n' +
  tramo('const PACE = .8;', '// Final de minijuego') +
  tramo('const pads = (players, kind, onInput)', '// Un solo tambor') +
  tramo('const leave = () =>', 'const fullOn = () =>') +
  '({minOn,pads,leave,partida:x=>S=x,activa:()=>!!FACE})',entorno);
const fijo=()=>{}, evento=()=>{}, jugadores=[{kind:'human',c:{}}];
function abrir(){
  const st={cam:{},upd:[fijo],dispose(){this.dead=true;}};
  api.partida({st,pl:jugadores});
  return st;
}
const llavesG=['_fzOjos','_hataDbg','_mcz'];
const llavesVentana=['_taruD','_mkD','_kmD','_tuD','_kbD','_drD','_njD'];
function empezar(st,practica=false){
  G.FZ_CURPL=jugadores;
  api.minOn(1,{},practica);
  assert.equal(!!st.toma,!practica);
  assert.ok(api.activa());
  const referencia={parent:{escena:st}};
  for(const key of llavesG)G[key]=referencia;
  for(const key of llavesVentana)ventana[key]=referencia;
  G._gpOwn=()=>referencia;
  st.upd.push(evento);
  st.render2=st.vpFor=st.post=()=>referencia;
  st._fzGo=st._hnPick=true;
  return api.pads(jugadores,'stick',()=>taps++);
}
function limpio(st){
  assert.equal(st.upd.length,1);
  assert.equal(st.upd[0],fijo);
  assert.equal(st.pace,1);
  for(const k of ['_upd0','cierresMini','post','toma','render2','vpFor','_fzGo','_hnPick'])assert.ok(!st[k],k);
  assert.equal(G._gpOwn,mando);
  assert.ok(!api.activa() && !G.FZ_CURPL && !G.FZ_CURM);
  for(const k of llavesG)assert.ok(!(k in G),k);
  for(const k of llavesVentana)assert.ok(!(k in ventana),k);
  assert.equal(activos.size,0);
  assert.equal(cuadros.size,0);
}
const st=abrir();
for(let ronda=1;ronda<=25;ronda++){
  const off=empezar(st);
  assert.equal(cuadros.size,1);
  assert.equal(activos.size,4);
  const cerrar=api.pads(jugadores,'tap',()=>taps++);
  cerrar();
  if(ronda!==6 && ronda!==13)off();
  api.minOn(0);
  limpio(st);
  // La liberación normal puede completarse con retraso, sin cerrar la ronda siguiente.
  off();
}
assert.equal(tomas,25);
assert.equal(retirados,50);
empezar(st,true);
st.cierresMini.add(()=>{throw new Error('control defectuoso');});
api.pads(jugadores,'tap',()=>taps++);
api.minOn(0);
limpio(st);
assert.equal(errores.length,1);
assert.equal(tomas,25);
empezar(st);
st.toma.soltar=()=>{throw new Error('repetición interrumpida');};
api.leave();
assert.ok(st.dead);
limpio(st);
assert.equal(errores.length,2);
api.minOn(0);
api.leave();
const otro=abrir();
G.FZ_CURPL=jugadores;
api.leave();
limpio(otro);
assert.equal(taps,0);
console.log('25 cierres, 2 salidas sin off, práctica, interrupciones y salida desde instrucciones correctos.');
