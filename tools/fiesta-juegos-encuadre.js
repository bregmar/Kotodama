// node tools/fiesta-juegos-encuadre.js
// Sin navegador. Cámara de Three real y eventos de entrada deterministas.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
global.window = global;
global.K = {games:{}};
const pantalla = {left:0, top:0, width:400, height:400};
const pad = {style:{}, getBoundingClientRect:()=>({left:140, top:120, width:120, right:260, bottom:260})};
global.document = {querySelectorAll:()=>[pad]};
global.getComputedStyle = () => ({opacity:'1'});
require('../vendor/three.js');
require('../fiesta-vista.js');
const T = THREE;
function montaje(hz) {
  const personaje = {}, raiz = new T.Group(), modelo = new T.Group();
  modelo.userData = {pc:personaje, h:2, w:1};
  raiz.add(modelo);
  const st = {
    s:new T.Scene(), cam:new T.PerspectiveCamera(45,1,.1,200),
    camAt:new T.Vector3(0,1,0),
    r:{domElement:{getBoundingClientRect:()=>pantalla}}
  };
  st.s.add(raiz);
  const guard = K.games.FZ_GUARD(st, [{c:personaje}]);
  function paso(n=1) {
    for(let i=0;i<n;i++) {
      // camStep restablece el plano de origen. La mirada interpolada
      // puede no coincidir con el destino st.camAt.
      st.cam.position.set(0,1,10);
      st.cam.lookAt(0,1,0);
      guard(1/hz);
    }
    return st.fitK;
  }
  return {st,raiz,modelo,paso};
}
{
  const {st,raiz,paso,modelo} = montaje(60);
  raiz.position.x = 3.8;
  raiz.scale.set(2,1,2);
  assert.ok(paso()>1.2);
  assert.ok(Math.abs(new T.Vector3(4.8,2,0).project(st.cam).x-.93)<1e-6);
  assert.equal(pad.style.opacity,'');
  st.camAt.x = 1;
  st.cam.aspect = 1.6; st.cam.updateProjectionMatrix();
  assert.equal(paso(),1);
  assert.equal(st.cam.quaternion.y,0);
  raiz.position.x = 0;
  paso();
  assert.equal(pad.style.opacity,'.4');
  raiz.visible = false;
  paso();
  assert.equal(pad.style.opacity,'');
  raiz.visible = true;
  Object.assign(modelo.userData,{flyer:1,retrato:(c,f,b)=>{f.set(0,0,1); b.set(4.2,2,0)}});
  st.cam.aspect = 1; st.cam.updateProjectionMatrix();
  assert.ok(paso()>1.1);
  st.s.remove(raiz);
  assert.ok(paso(120)<1.001);
}
const niveles = [30,60,120].map(hz => {
  const {raiz,paso} = montaje(hz);
  paso();
  raiz.position.x = 5;
  const abre = paso(hz/10);
  raiz.position.x = 0;
  assert.equal(paso(hz/10),abre);
  return abre;
});
assert.ok(niveles[0]>1.2);
assert.ok(Math.max(...niveles)-Math.min(...niveles)<1e-9);
const fuente = f => fs.readFileSync(require.resolve('../fiesta-'+f+'.js'),'utf8');
const tramo = (archivo,inicio,fin) => {
  const texto = fuente(archivo), i = texto.indexOf(inicio), j = texto.indexOf(fin,i);
  assert(i>=0 && j>i); return texto.slice(i,j);
};
const nota = vm.runInNewContext(tramo('minis2','const notaCercana =','const tkCss =')+'\nnotaCercana');
const notas = [1,1+30/116,2].map(tn=>({tn}));
assert.equal(nota(notas,.72),null);
assert.equal(nota(notas,1.04),notas[0]);
assert.equal(nota(notas,1.166),notas[1]);
notas[1].done = true;
assert.equal(nota(notas,1.25),notas[0]);
assert.equal(nota(notas,1.31),null);
console.log('Escala, giro, oclusión, retirada, rostro de dragón, 30/60/120 Hz y notas dobles correctos.');
const marca = vm.runInNewContext(tramo('eq-mikoshi','const marcaFinal =','TEAM.mikoshi =')+'\nmarcaFinal');
const final = [{done:true,tFin:27112},{done:true,tFin:27106}];
assert.equal(marca(final,1),'27,106 s · Por 6 ms');
assert.equal(marca([final[0],final[0]],-1),'Meta · 27,112 s');
assert.equal(marca([{done:false,x:96.248}],0),'Distancia · 96,25 m');
for(const extremo of [0,1]) {
  const paso = vm.runInNewContext(tramo('minis-premio','const pasoDeCinco =','SOLO.mochimaki =')+'\npasoDeCinco',
    {ri:n=>extremo?n-1:0});
  for(let i=0;i<5;i++) for(const n of [1,2]) {
    const j = paso(i,n);
    assert(j>=0 && j<5 && j!==i && Math.abs(j-i)<=n);
    assert.equal(paso(2,1,[{tl:1}]),3);
    assert.equal(paso(0,1,[{tl:1}]),1);
  }
}
// Mismo caudal, tres zonas y distribución de puntería del código real.
// La simulación a 30 Hz redondea hacia arriba el último cuadro de llenado.
let semilla = 824;
const azar = () => (semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)/4294967296;
const ensayo = vm.runInNewContext(
  tramo('minis4','const gauss =','\n')+'\n'+tramo('minis4','const STEPS =','\n')+
  '\n(cpu,step)=>{const s=STEPS[step],p={cpu,step};'+
  tramo('minis4','p.spd = (st.edicion','\n')+tramo('minis4','const mitad=(s[3]','\n')+tramo('minis4','p.aim = (s[2]','\n')+
  'const paso=p.spd/30, nivel=Math.ceil(p.aim/paso)*paso;return nivel>=s[2] && nivel<=s[3]}',
  {st:{},Math:{random:azar,ceil:Math.ceil},G:{FZ_K:(c,t,v)=>v*[1.5,1,.6][c-1]}});
const perfectas=[1,2,3].map(cpu=>{
  let completas=0;
  for(let i=0;i<10000;i++){
    const aciertos=[0,1,2].map(j=>ensayo(cpu,j));
    if(aciertos.every(Boolean)) completas++;
  }
  return completas;
});
assert(perfectas[0]<perfectas[1] && perfectas[1]<perfectas[2]);
assert(perfectas[1]>3000 && perfectas[1]<7000);
console.log('Tres ritmos, rutas y llegada ajustada correctos. Agua Pura, tres aciertos por 10 000 intentos',perfectas);
