// node tools/fiesta-matsuri.js
// Sin GPU: proyección, zonas táctiles, estabilidad de la estela y coste
// geométrico de los ocho puestos nuevos. Usa el Three que sirve la app.
'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict');
global.window=global;
global.localStorage={};
global.K={};
require('../vendor/three.js');
require('../fiesta-fx2.js');
const src=fs.readFileSync('fiesta-minis-premio.js','utf8');
const lib=src.slice(src.indexOf('const encuadrePuesto ='),src.indexOf('// ================= 1) ¡Suzu'));
const T=THREE;
const {encuadrePuesto,tallerPremio,cajonTocado,estelaDelRio,apoyoDelTe}=new Function(
  'T','G','Mt','X',lib+';return {encuadrePuesto,tallerPremio,cajonTocado,estelaDelRio,apoyoDelTe};'
)(()=>T,K.games,(color,opts)=>new T.MeshStandardMaterial({color,...opts}),()=>({canvasTex:()=>null}));
const formatos=[[1180,820],[390,844],[844,390],[820,1180]];
const focos={
  suzu:[[-1.4,.4,0],[1.4,.4,0],[0,4.2,-1],[2.5,1.3,.52]],
  temizu:[[-2.8,1.5,1],[-1.6,2.4,.3],[1.6,2.4,.3],[0,3.2,.3]],
  mochimaki:[[-2.94,0,1.2],[2.94,0,1.2],[0,4.8,-1]],
  omikuji:[[-2.75,1.35,-.2],[2.86,1.35,-.6]],
  grulla:[[-2.3,1.4,.6],[2.4,2.65,-2.9],[1.2,.68,0]],
  bonsai:[[-1,3.97,0],[1.05,3.97,0],[-2.5,1.4,.8],[0,1,-.3]]
};
let aciertos=0, encuadres=0, mallas=0, maxTri=0;
function tocar(st,r){
  // Cara frontal de los cajones de fiesta-premio-props.js, con el mueble
  // descentrado en Z y un canvas desplazado del origen de la ventana.
  const cab=new T.Group();
  cab.position.z=-1.6;
  for(let i=0;i<9;i++){
    const d=new T.Group();
    d.position.set(i%3-1,3.04-(Math.floor(i/3)+.5)*.92,.42);
    cab.add(d);
  }
  for(const [i,d] of cab.children.entries())for(const x of [-.4,0,.4])for(const y of [-.36,.1,.36]){
    const p=d.localToWorld(new T.Vector3(x,y,.04)).project(st.cam);
    const e={clientX:r.left+(p.x+1)*r.width/2,clientY:r.top+(1-p.y)*r.height/2};
    assert.equal(cajonTocado(st,cab.children,e),i);
    aciertos++;
  }
  assert.equal(cajonTocado(st,cab.children,{clientX:r.left,clientY:r.top}),-1);
}
for(const [id,puntos] of Object.entries(focos)){
  const [params]=src.slice(src.indexOf('SOLO.'+id+' =')).match(/encuadrePuesto\(st,[^)]+/);
  const st={cam:new T.PerspectiveCamera(),camP:new T.Vector3(),camT:new T.Vector3(),look(at,d,h){
    this.camT.copy(at).add(new T.Vector3(0,h*(this.portrait?1.25:1),d*(this.portrait?1.3:1)));
    this.cam.position.copy(this.camT);this.cam.lookAt(at);this.cam.updateMatrixWorld();
  }};
  let ajustar;
  for(const [width,height] of formatos){
    const r={width,height,left:22,top:15};
    st.r={domElement:{getBoundingClientRect:()=>r}};
    st.cam.aspect=width/height;
    st.portrait=st.cam.aspect<.8;
    st.cam.fov=st.portrait?60:45;
    st.cam.updateProjectionMatrix();
    if(ajustar)ajustar();
    else ajustar=encuadrePuesto(st,...params.split(',').slice(1).map(Number));
    for(const pos of puntos){
      const p=new T.Vector3(...pos).project(st.cam);
      assert(Math.abs(p.x)<1 && Math.abs(p.y)<.96,id+' '+width+' '+p.toArray());
    }
    encuadres++;
    if(id==='omikuji')tocar(st,r);
  }
}
for(const id of [...Object.keys(focos),'bandeja','toro']){
  const sc=new T.Scene();
  const build=()=>id==='toro'?estelaDelRio(sc,T):tallerPremio(sc,id);
  localStorage.kFzLook='0';build();assert.equal(sc.children.length,0);
  localStorage.kFzLook='1';
  const onda=build();
  assert(sc.children.length>=1 && sc.children.length<=2,id);
  mallas+=sc.children.length;
  const tri=sc.children.reduce((sum,o)=>sum+(o.geometry.index||o.geometry.attributes.position).count/3,0);
  maxTri=Math.max(tri,maxTri);
  if(id==='toro'){
    const u=sc.children[0].material.uniforms;
    for(const hz of [30,60,120]){
      onda.acierto();
      for(let j=0;j<hz;j++)onda.tick(-1.2,-23,j/hz,1/hz,2.4);
      assert.equal(u.pulso.value,2);
      assert(Math.abs(u.giro.value-2.4)<.003);
    }
  }
}
console.log(encuadres+' encuadres, '+aciertos+' toques sobre cajones, 8 modos ligeros, estela a 30/60/120 Hz.');
console.log(mallas+' mallas en 8 escenarios. Máximo de '+maxTri+' triángulos adicionales por escenario.');

// Verificar la transformación local del cuello sin depender de un GLB.
for(const dragon of [true,false]){
  const mon=new T.Group(), bandeja=new T.Group();
  const origen=new T.Vector3(), arriba=new T.Vector3(0,1,0), frente=new T.Vector3(0,0,1);
  mon.userData={flyer:dragon,pj:dragon?'hakuryu':'kodama',snap(){
    this.enCabeza(origen,null,arriba,frente,.5);
  }};
  const colocar=apoyoDelTe(mon,bandeja);
  for(let i=0;i<60;i++){
    const a=.7*Math.sin(i/8);
    mon.position.set(.24*Math.sin(i/4),.12,-i/2);
    mon.rotation.set(0,i/10,a*.14);
    if(dragon)mon.userData.snap();
    colocar(a);
    assert.equal(bandeja.rotation.z,-a);
    if(dragon){
      const p=mon.worldToLocal(bandeja.position.clone().addScaledVector(arriba,-.078));
      assert(p.distanceTo(new T.Vector3(0,.2105,.227))<1e-7);
    } else assert.equal(bandeja.position.y,mon.position.y+1.55);
  }
}

// Entre dos rocas la intersección puede estar a menos de .65 de ambas.
// En dos filas consecutivas, cada fila conserva su propio choque.
const rio=src.slice(src.indexOf('SOLO.toro ='),src.indexOf('SOLO.grulla ='));
const tramo=rio.slice(rio.indexOf('for (const o of objs) { if (o.done'),rio.indexOf('// El siguiente arco'));
const navegar=new Function('TH','objs','x','x0','destacar',`
  let choqueZ=null,crashes=0,bump=0,pts=0,estela=null;
  const C={tone(){},sfx:{coin(){}}},st={burst(){}},tg={set(){}},SP='',TI='';
  const LX=[-2.4,-1.2,0,1.2,2.4],z0=0,z=-10,END=-17;
  st.toma={destacar};
  ${tramo}
  return [crashes,pts];`);
const fila=(z,kind='rock')=>[1,2].map(tl=>({tl,z,kind}));
assert.deepEqual(navegar(T,fila(-5),-.6,-.6),[1,0]);
assert.deepEqual(navegar(T,[...fila(-3),...fila(-8)],-.6,-.6),[2,0]);
assert.deepEqual(navegar(T,fila(-5),1.2,1.2),[0,0]);
assert.deepEqual(navegar(T,[{kind:'torii',tl:2,z:-5}],-1,1),[0,1]);
const tomas=[];
const torii=z=>({kind:'torii',tl:2,z});
assert.deepEqual(navegar(T,[torii(-4),torii(-6)],0,0,(...t)=>tomas.push(t)),[0,2]);
assert.equal(tomas.length,1);
assert.equal(tomas[0][0],'Último torii');
assert.equal(tomas[0][1],'2 de 14 arcos');
console.log('120 apoyos de bandeja, cinco cruces de río y foco exclusivo del último arco verificados.');

// Una ráfaga prevista no puede recomendar el botón contrario al actual.
const desde=src.indexOf('const side = Math.abs(a)>OK');
const aviso=new Function('a','gDir','gT',`
  const pad={btns:[]},OK=.3,warn=true,recovery=true,balance={},inp=0,recuperado=0;
  ${src.slice(desde,src.indexOf('if (cue.textContent',desde))}
  return {side,prompt};`);
let casos=0;
for(const a of [-.65,-.31,-.1,0,.1,.31,.65])for(const dir of [-1,1])for(const gT of [.1,.4,1]){
  const {side,prompt}=aviso(a,dir,gT);
  if(a<-.3)assert.equal(side,1);
  if(a>.3)assert.equal(side,0);
  assert.equal(prompt.includes('Pulsa derecha'),side===1);
  assert.equal(prompt.includes('Pulsa izquierda'),side===0);
  casos++;
}
console.log(casos+' combinaciones de equilibrio y viento, sin órdenes contradictorias.');
