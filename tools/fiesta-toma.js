// Cámara de última jugada. Comprobar el anillo y los casos de salida
// con WebGL sustituido por una secuencia de cuadros numerados.
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
global.window=global;
require('../vendor/three.js');
const config={kFzPrevia:'0'}, G={}, lienzos=[], visibles=new Set(), reloj={isConnected:true,textContent:'2',classList:{contains:()=>true}};
let t=0, quiet=false, coste=0, numero=0, captura=0, salida=[], panel;
const estilo={setProperty(){}};
const document={
  querySelector:()=>reloj,
  getElementById:()=>({appendChild:e=>visibles.add(e)}),
  createElement(tipo){
    if(tipo==='div')return panel={style:estilo,querySelector:()=>document.createElement('canvas'),remove(){visibles.delete(this)}};
    const datos=new Map();
    const el={style:{},getContext:()=>({drawImage:(a,x,y,w,h)=>{
      if(a.datos)salida.push(a.datos.get(Math.floor(x/ww)+4*Math.floor(y/hh)));
      else {captura++;t+=coste;datos.set(x/w+4*y/h,numero);ww=w;hh=h}
    }}),datos};
    lienzos.push(el);return el;
  }
};
let ww,hh;
vm.runInNewContext(fs.readFileSync(require.resolve('../fiesta-previa.js'),'utf8'),
  {window:{matchMedia:()=>({matches:quiet})},K:{games:G},localStorage:config,THREE,performance:{now:()=>t},document});
const m={},pl=[{kind:'human',c:{}}],st={s:new THREE.Scene(),r:{domElement:{width:2145,height:1491}},cam:new THREE.PerspectiveCamera()};
st.cam.position.z=4;st.cam.updateMatrixWorld();
const actor=new THREE.Group();
actor.userData.pc=pl[0].c;
st.s.add(actor);
const arrancar=()=>G.FZ_TOMA(st,m,pl);
const tomar=(r,n)=>{for(let i=0;i<n;i++){t+=67;numero=i;r.cuadro(t)}};
const limpio=()=>{assert.equal(visibles.size,0);assert(lienzos.every(e=>!e.width&&!e.height))};
quiet=true;assert(!arrancar());quiet=false;
config.kFzRepetir='0';assert(!arrancar());delete config.kFzRepetir;
assert(!G.FZ_TOMA(st,m,[{kind:'cpu'}]));
assert(!G.FZ_TOMA(st,{ownEnd:true},pl));
for(let i=0;i<25;i++){
  salida=[];
  const r=arrancar();reloj.textContent='4';tomar(r,30);reloj.textContent='2';tomar(r,32);
  assert.equal(captura,32);captura=0;
  assert.equal(lienzos.length,1);assert(lienzos[0].width*lienzos[0].height<=16*94000);
  assert(r.mostrar(i%2?[0]:[0,1]));tomar(r,16);
  assert.equal(salida[0],17);assert.equal(salida.at(-1),31);
  assert(salida.every((x,i)=>!i||x>=salida[i-1]));
  r.soltar();r.soltar();limpio();lienzos.length=0;
}
for(const caso of ['corto','oculto','lento','giro','sobrecarga','dividido']){
  const r=arrancar();
  tomar(r,caso==='corto'?2:12);
  if(caso==='oculto')document.hidden=true;
  if(caso==='lento')coste=4;
  if(caso==='giro')st.r.domElement.width=876;
  if(caso==='sobrecarga')st.lk={bajoPresion:()=>true};
  if(caso==='dividido')st.render2=()=>{};
  tomar(r,3);assert(!r.mostrar([0]),caso);limpio();
  document.hidden=false;coste=0;st.lk=st.render2=null;
}
const rival=new THREE.Group();
pl.push({kind:'cpu',c:{}});
rival.userData.pc=pl[1].c;
st.s.add(rival);rival.position.x=.9;
const dos=arrancar();tomar(dos,16);assert(dos.mostrar([0],[1]));
assert.match(panel.innerHTML,/Por muy poco/);
tomar(dos,20);dos.soltar();limpio();
console.log('25 tomas ordenadas, límites de memoria, pausa visual, giro, presión y limpieza correctos.');
