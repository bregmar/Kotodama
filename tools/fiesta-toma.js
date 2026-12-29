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
    if(tipo==='div')return panel={style:estilo,rotulos:{},querySelector(k){
      if(k==='canvas')return document.createElement('canvas');
      return this.rotulos[k]??={style:{}};
    },remove(){visibles.delete(this)}};
    const datos=new Map();
    const el={style:{},getContext:()=>({drawImage:(a,x,y,w,h)=>{
      if(a.datos)salida.push(a.datos.get(Math.floor(x/ww)+4*Math.floor(y/hh)));
      else {captura++;t+=coste;datos.set(x/w+4*y/h,numero);ww=w;hh=h}
    }}),datos};
    lienzos.push(el);return el;
  }
};
let ww,hh;
const navegador={matchMedia:()=>({matches:quiet})};
vm.runInNewContext(fs.readFileSync(require.resolve('../fiesta-previa.js'),'utf8'),
  {window:navegador,K:{games:G},localStorage:config,THREE,performance:{now:()=>t},document});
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
config.kFzRepeticion='0';assert(!arrancar());delete config.kFzRepeticion;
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
// Un duelo no tiene cuenta atrás. La cámara reserva el contacto incluso
// si después llega otra animación o la celebración dura más de un segundo.
reloj.textContent='8';
captura=0;
const largo=arrancar();
for(let k=0;k<40;k++) { largo.preparar(2200); tomar(largo,10); }
assert.equal(captura,80);
largo.soltar();limpio();
for(const caso of ['real','empate','pausa','otra escena','giro','antigua','interrumpida']){
  captura=0;salida=[];
  const r=arrancar();
  tomar(r,10);assert.equal(captura,0);
  r.preparar(1600);tomar(r,14);
  const foco=caso==='empate'?null:new THREE.Vector3(.5,.25,0);
  r.destacar('¡Men!', '352 ms de reacción',foco);
  foco?.set(20,20,0);
  r.destacar('Otra jugada', '0 ms',null);
  for(let k=14;k<46;k++){
    numero=k;t+=67;
    if(caso==='interrumpida'&&k===15)t+=240;
    r.cuadro(t);
  }
  assert.equal(captura,caso==='interrumpida'?15:19);
  const escena=st.s;
  if(caso==='pausa')navegador.kPause={paused:true};
  if(caso==='otra escena')st.s=new THREE.Scene();
  if(caso==='giro')st.r.domElement.width++;
  if(caso==='antigua')t+=10000;
  if(caso==='real'||caso==='empate'){
    assert(r.mostrar(caso==='real'?[0]:[0,1]));
    assert.match(panel.className,/fz-instante/);
    assert.equal(panel.rotulos.b.textContent,'¡Men!');
    assert.equal(panel.rotulos.strong.textContent,'352 ms de reacción');
    assert.equal(!!panel.rotulos.i,caso==='real');
    r.cuadro(t+552);assert.equal(salida.at(-1),14);
    r.cuadro(t+935);assert.equal(salida.at(-1),18);
  }else assert(!r.mostrar([0]),caso);
  navegador.kPause=null;st.s=escena;
  r.soltar();limpio();
}
console.log('Contacto, repetición con empate, cámara y descarte de tomas antiguas correctos.');
console.log('25 tomas ordenadas, límites de memoria, pausa visual, giro, presión y limpieza correctos.');
st.movil=true;
for(const [ancho,alto] of [[2360,1640],[1640,2360],[1170,2532],[2532,1170]]){
  Object.assign(st.r.domElement,{width:ancho,height:alto});
  lienzos.length=0;
  const r=arrancar();reloj.textContent='1';tomar(r,14);
  assert.equal(lienzos.length,1);
  assert(lienzos[0].width*lienzos[0].height<=16*65536);
  assert(r.mostrar([0]));r.soltar();limpio();
}
console.log('Límite de 65 536 píxeles por cuadro en cuatro vistas móviles.');
