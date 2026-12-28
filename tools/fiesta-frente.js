// node tools/fiesta-frente.js. Ejecuta el montaje de los retratos con
// proyección real y un estudio que inspecciona la postura al dibujar.
'use strict';
const assert = require('node:assert/strict');
const leer = nombre => require('node:fs').readFileSync(require.resolve('../'+nombre+'.js'),'utf8');
const w={localStorage:{},matchMedia:()=>({matches:false})};
new Function('window',leer('vendor/three'))(w);
const T=w.THREE, tablero=new T.Scene(), S={st:{},pl:[]}, K={games:{_fz:()=>S}};
const eventos=[],cola=new Map(),nada=()=>{};
const reloj={now:()=>0};
let secuencia=0,estudios=0,interrumpir=false,sinContexto=false;
const nombres='kodama hakuryu neko kitsune samurai geisha monje buda zumian inoshishi raijin kappa komaa komaun grulla fenix tengu ryu tanuki'.split(' ');
for(const pj of nombres){
  const obj=new T.Group(),u=obj.userData;
  obj.position.set(.4*S.pl.length,0,-3);
  obj.rotation.y=Math.PI*S.pl.length/8;
  u.pj=pj;u.h=1;u.hold=false;
  if(pj==='hakuryu'){
    u.flyer=true;
    obj.add(new T.Mesh(new T.BoxGeometry(1,1,3),new T.MeshBasicMaterial()));
    u.retrato=(centro,frente,boca)=>boca.copy(centro).addScaledVector(frente,.35);
  }else if(pj!=='tanuki'){
    const hueso=(padre,n,x,y)=>{
      const b=new T.Group();b.name=n;b.isBone=true;b.position.set(x,y,0);padre.add(b);return b;
    };
    const tronco=hueso(obj,'Spine',0,.4);
    hueso(tronco,'Head',0,.4);
    for(const [lado,d] of [['Left',1],['Right',-1]]){
      const brazo=hueso(tronco,lado+'Arm',d*.16,.1);
      const codo=hueso(brazo,lado+'ForeArm',d*.14,-.03);
      hueso(codo,lado+'Hand',d*.1,-.03);
    }
  }
  S.pl.push({obj});tablero.add(obj);
}
tablero.updateMatrixWorld(true);
const inicio=[];
tablero.traverse(b=>inicio.push([b,b.matrixWorld.clone()]));
const dibujo=new Proxy({createLinearGradient:()=>({addColorStop:nada}),createRadialGradient:()=>({addColorStop:nada})},
  {get:(o,k)=>o[k]||nada});
const doc={createElement:()=>({getContext:()=>dibujo,setAttribute:nada,remove(){this.parentNode=null;}})};
const clases=new Set();
const caja=()=>({classList:{add:nada,remove:nada},appendChild:c=>c.parentNode=true});
const panel={isConnected:true,style:{setProperty:nada},querySelectorAll:()=>[caja(),caja(),caja()],
  classList:{add:c=>clases.add(c),remove:c=>clases.delete(c),contains:c=>clases.has(c),toggle:nada}};
T.WebGLRenderer=class{
  constructor(){estudios++;this.domElement={};this.renderLists={dispose:nada};}
  setClearColor(){}
  setSize(n){this.domElement.width=n;}
  getContext(){return {isContextLost:()=>sinContexto};}
  render(scene,cam){
    scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);
    if(interrumpir)throw Error('Interrupción de la escena');
    const obj=scene.children.at(-1), u=obj.userData;
    const brazo=obj.getObjectByName('LeftArm');
    eventos.push({pj:u.pj,estado:{...u.frenteFiesta},giro:brazo?.quaternion.z,distancia:cam.position.distanceTo(obj.position)});
  }
};
const raf=f=>{cola.set(++secuencia,f);return secuencia;};
new Function('K','window','document','localStorage','performance','requestAnimationFrame','cancelAnimationFrame','innerWidth','innerHeight','Path2D',leer('fiesta-resultados'))(
  K,w,doc,w.localStorage,reloj,raf,id=>cola.delete(id),390,844,class {});
const paso=t=>{
  const pendientes=[...cola.values()];cola.clear();pendientes.forEach(f=>f(t));
  tablero.updateMatrixWorld(true);
  for(const [n,m] of inicio)assert(n.matrixWorld.equals(m),n.name);
  assert(S.pl.every(p=>p.obj.parent===tablero));
  assert.equal(S.st.podio.escena.children.length,3);
  assert.equal(S.st.podio.cam.zoom,1);
  assert.equal(S.st.podio.cam.projectionMatrix.elements[8],0);
};
const cerrar=()=>{
  assert.equal(cola.size,0);
  assert.equal(S.st.retoFiesta,undefined);
  assert(S.pl.every(p=>!p.obj.userData.frenteFiesta && p.obj.userData.hold===false));
};
const abrir=(a,b)=>K.games.FZ_RES.desafio(panel,[a,b],a.length===1&&b.length===1);
const {pl}=S;
for(let i=0;i<pl.length;i++){
  const antes=eventos.length, fin=abrir([pl[i]],[pl[(i+1)%pl.length]]);
  for(const t of [50,350,670,920,1100,1490,2130,2690])paso(t);
  assert.equal(eventos.length-antes,16);
  const poses=eventos.slice(antes).filter(e=>e.pj===nombres[i]);
  assert(poses.every(e=>Object.values(e.estado).every(Number.isFinite)&&Number.isFinite(e.distancia)));
  assert(poses[3].estado.atento>.42);
  assert(poses[3].estado.mira>0);
  if(poses[3].giro!==undefined)assert(Math.abs(poses[3].giro)>.01);
  fin();cerrar();
}
for(const [a,b] of [[3,1],[2,2],[2,1]]){
  const antes=eventos.length, fin=abrir(pl.slice(0,a),pl.slice(a,a+b));
  paso(750);paso(1240);
  assert.equal(eventos.length-antes,2*(a+b));
  assert.equal(clases.has('fz-actores'),true);
  assert.equal(S.st.retoFiesta,panel);
  assert.equal(pl[1].obj.userData.hold,true);
  assert(eventos[antes].estado.mira>0 && eventos[antes+a-1].estado.mira<0);
  fin();cerrar();
}
for(const cancelar of ['excepcion','contexto','salida','desmontar']){
  abrir([pl[1]],[pl[0]]);paso(450);
  interrumpir=cancelar==='excepcion';sinContexto=cancelar==='contexto';
  panel.isConnected=cancelar!=='desmontar';S.st.dead=cancelar==='salida';
  paso(720);cerrar();
  if(interrumpir||sinContexto)assert(!clases.has('fz-actores'));
  interrumpir=sinContexto=S.st.dead=false;panel.isConnected=true;
}
// Dos entradas del mismo reparto por ronda, sin acumular animaciones
// ni retener los jugadores en la escena del estudio al seguir.
for(let ronda=0;ronda<25;ronda++){
  abrir(pl.slice(0,3),pl.slice(3,4));
  paso(880);paso(1550);paso(3040);cerrar();
  const detener=abrir([pl[0]],[pl[1]]);
  paso(645);paso(925);detener();cerrar();
}
const replicas=[];
K.games.FZ_CARACTER={leer:(s,i)=>({saldo:i===0?3:-3}),frecuencia:()=>2};
K.VOZ={gesto:(...args)=>replicas.push(args)};
abrir([pl[0]],[pl[1]]);
for(const t of [950,1120,1190,1830,1900,2690])paso(t);
cerrar();
assert.deepEqual(replicas,[['kodama',false,'risa'],['hakuryu',true,'firme']]);
const saltar=abrir([pl[0]],[pl[1]]);
paso(960);saltar();paso(1150);paso(1900);cerrar();
assert.equal(replicas.length,2);
S.st.lk={bajoPresion:()=>true};
const salir=abrir(pl.slice(0,2),pl.slice(2,4));
const ultimo=eventos.length;
paso(100);paso(141);assert.equal(eventos.length-ultimo,4);
paso(151);assert.equal(eventos.length-ultimo,8);
assert.equal(S.st.podio.r.domElement.width,256);
salir();cerrar();
assert.equal(estudios,1);
for(const k of ['kFzFrente','kFzVida','kFzRes','kCine']){
  w.localStorage[k]='0';assert.equal(abrir([pl[0]],[pl[1]]),undefined);delete w.localStorage[k];
}
w.matchMedia=()=>({matches:true});assert.equal(abrir([pl[0]],[pl[1]]),undefined);cerrar();
console.log('Fiesta · 19 perfiles, 3 formatos de equipo, 4 cancelaciones, 25 pares de entradas sucesivas, un estudio, sin cambios de postura persistentes');
