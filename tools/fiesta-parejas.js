// node tools/fiesta-parejas.js · Complemento de tools/fiesta-parejas.html.
// El esqueleto y las proyecciones son de THREE. Sin GPU, la cámara registra
// cuánto cambian los huesos únicamente durante cada toma.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs');
const leer = s => fs.readFileSync(require.resolve('../'+s+'.js'), 'utf8');
const w={localStorage:{}, matchMedia:()=>({matches:false})};
new Function('window',leer('vendor/three'))(w);
const T=w.THREE, board=new T.Scene(), K={games:{FZK:{pjCut:id=>id+'.png'}}};
let imagenes=0, cache=0, retiradas=0, choque=0, fallo=false, cola=[], tomas=0;
const compartidas=[],palmas=[];
const p={st:{}, pl:[]};
K.games._fz=()=>p;
K.games.FZK.tone=f=>{if(f===1070)choque++;};
for (const pj of ['neko','kitsune','ryu','hakuryu']) {
  const obj=new T.Group(), c={pj};
  const hueso=(padre,nombre,x,y)=>{
    const b=new T.Group();
    b.name=nombre;b.position.set(x,y,0);b.isBone=true;padre.add(b);
    return b;
  };
  for(const lado of [-1,1]){
    const n=lado===1?'Left':'Right';
    const brazo=hueso(obj,n+'Arm',.16*lado,.46);
    const codo=hueso(brazo,n+'ForeArm',lado*.17,-.03);
    hueso(codo,n+'Hand',lado*.11,-.08);
  }
  hueso(obj,'Head',0,.73);
  obj.userData={h:1,pj,gaze:.04,hold:false,flyer:pj==='hakuryu',has:()=>true,
    saludoEquipo(t,lado,k,venia){this.equipo=t == null ? null : [t,lado,k,venia];},
    act(nombre){this.accion=nombre;},mood(gesto){this.expresion=gesto;}};
  obj.position.x=1.8*p.pl.length;
  obj.rotation.y=p.pl.length*-1.56;
  p.pl.push({name:pj,c,obj});
  board.add(obj);
}
board.updateMatrixWorld(true);
const inicial=[];
board.traverse(n=>inicial.push([n,n.matrixWorld.clone()]));
const comprobar=()=>{
  board.updateMatrixWorld(true);
  inicial.forEach(([n,m])=>assert(n.matrixWorld.equals(m),n.name));
  assert(p.pl.every(j=>j.obj.parent===board));
  assert.equal(p.st.podio.escena.children.length,3);
};
T.WebGLRenderer=class{
  constructor(){cache++;this.domElement={};this.renderLists={dispose(){}};}
  setClearColor(){}
  setSize(l){this.domElement.width=l;}
  getContext(){return {isContextLost:()=>false};}
  render(scene,cam){
    scene.updateMatrixWorld(true);
    cam.updateMatrixWorld(true);
    if(scene.children.length>=5){
      assert.equal(cam.aspect,920/500);
      const [a,b,c]=scene.children.slice(3);
      assert(scene.children.slice(3).every(o=>!o.matrixWorldAutoUpdate));
      const extremo=(obj,lado)=>{
        const p=new T.Vector3();
        if(obj.userData.flyer){
          obj.userData.saludoDragon(p,new T.Vector3());
          return p.applyMatrix4(obj.matrixWorld);
        }
        return obj.getObjectByName(lado+'Hand').getWorldPosition(p);
      };
      for(const obj of scene.children.slice(3)){
        if(obj.userData.flyer)continue;
        for(const lado of ['Left','Right']){
          const mano=obj.getObjectByName(lado+'Hand');
          const q=mano.quaternion;
          assert(Math.abs(1-Math.hypot(q.x,q.y,q.z,q.w))<.00001);
          assert(mano.scale.equals(new T.Vector3(1,1,1)));
          if(Math.abs(q.x)+Math.abs(q.y)+Math.abs(q.z)>.001)palmas.push(2*Math.acos(Math.min(1,Math.abs(q.w))));
        }
      }
      const x=extremo(a,'Left'),y=extremo(b,'Right');
      if(c)compartidas.push(x.distanceTo(extremo(c,'Right')),y.distanceTo(extremo(c,'Left')));
      else compartidas.push(x.distanceTo(y));
    }
    const obj=scene.children.at(-1);
    if (Math.abs(obj.getObjectByName('Head').quaternion.y)>.03)tomas++;
    if(fallo)throw Error('Interrupción simulada');
  }
};
const fn=()=>{};
const ctx=new Proxy({
  drawImage(img,...coords){assert(coords.every(Number.isFinite));imagenes++;},
  createLinearGradient:()=>({addColorStop:fn}),createRadialGradient:()=>({addColorStop:fn})
},{get:(o,n)=>o[n]||fn});
const caja=()=>({offsetWidth:170,classList:{add:fn,remove:fn},appendChild:fn});
const panel={style:{setProperty:fn},classList:{add:fn},querySelector:()=>({append:cv=>panel.encuentro=cv}),
  querySelectorAll:s=>s==='.fzr-pop'||s==='.fzr-pt b'?p.pl.map(caja):[]};
const doc={createElement:tipo=>tipo==='div'?panel:{style:{},setAttribute:fn,getContext:()=>ctx,
    remove(){panel.encuentro=null;retiradas++;}},
  body:{appendChild(){panel.isConnected=true;}}};
new Function('K','window','document','performance','requestAnimationFrame',leer('fiesta-resultados'))(
  K,w,doc,{now:()=>0},f=>cola.push(f));
const abrir=(n,inicio=0,skip=false)=>{
  const rows=p.pl.map((_,i)=>{
    const j=p.pl[(i+inicio)%4];
    return {name:j.name,c:j.c,rank:i<n?0:1,color:i+1,pts:i<n?7:0,total:30};
  });
  return K.games.FZ_RES.show({rows,skip,head:n>1?{t:'Ganadores',c:'#811'}:null});
};
const paso=t=>{const pendientes=cola;cola=[];pendientes.forEach(f=>f(t));comprobar();};
const salir=()=>{
  panel.isConnected=false;paso(5000);
  assert(!panel.encuentro && !cola.length);
  assert(p.pl.every(j=>!j.obj.userData.equipo && !j.obj.userData.finalFiesta));
  assert(p.pl.every(j=>j.obj.userData.gaze===.04 && j.obj.userData.hold===false));
};
abrir(2);
assert.match(panel.innerHTML,/¡Bien hecho!/);
for(let t=0;t<1400;t+=36){
  paso(t);
  const duo=p.pl.slice(0,2).map(j=>j.obj.userData.equipo[2]);
  if(t<600)assert.deepEqual(duo,[0,0]);
  if(t>950 && t<1120)assert.deepEqual(duo,[1,1]);
}
assert.equal(imagenes,78);
assert.deepEqual(p.pl.slice(0,2).map(j=>j.obj.userData.equipo[1]),[1,-1]);
assert.equal(choque,1);
assert(tomas>20);
paso(1580);
assert(!panel.encuentro);
assert.equal(p.pl[2].obj.userData.accion,'wave');
assert.equal(p.pl[2].obj.userData.expresion,'smile');
salir();
for (const [n,i] of [[3,0],[2,3],[1,2],[1,3]]){
  abrir(n,i);paso(642);assert(panel.encuentro);salir();
}
assert.equal(retiradas,5);
assert.equal(cache,1);
// Una anatomía larga o un tocado no deben obligar al compañero a
// abrazarse. La primera venia precede a la réplica y el gesto se suelta.
for(const pj of ['ryu','hakuryu','raijin','samurai','geisha','grulla','fenix','tengu']){
  const x=p.pl[3], original=x.obj.userData.pj;
  x.c.pj=x.obj.userData.pj=pj;x.obj.userData.flyer=pj==='hakuryu';
  abrir(2,3);
  for(const ms of [580,750,900,1040,1260]){
    paso(ms);
    const duo=[p.pl[0],x].map(j=>j.obj.userData.equipo).sort((a,b)=>b[1]-a[1]);
    assert(duo.every(v=>v[2]===0&&v[3]>=0&&v[3]<=1),pj);
    if(ms===750)assert(duo[0][3]>duo[1][3],pj);
    if(ms===900)assert(duo.every(v=>v[3]>.89),pj);
    if(ms===1260)assert(duo.every(v=>v[3]===0),pj);
  }
  salir();
  x.c.pj=x.obj.userData.pj=original;x.obj.userData.flyer=true;
}
assert.equal(cache,1);
for(const n of [4,1]){abrir(n);assert(!panel.encuentro);salir();}
abrir(2,0,true);assert(!panel.encuentro);salir();
w.matchMedia=()=>({matches:true});
abrir(2);assert(!panel.encuentro);salir();
w.matchMedia=()=>({matches:false});
w.localStorage.kFzParejas='0';
abrir(2);assert(!panel.encuentro);salir();
delete w.localStorage.kFzParejas;
p.pl[0].obj.visible=false;
abrir(2);assert(!panel.encuentro);salir();
p.pl[0].obj.visible=true;
abrir(2);fallo=true;paso(633);assert(!panel.encuentro);salir();
// En la prueba anterior las figuras no tenían superficie. Añadir un
// vértice de contacto por mano para ejercitar la toma conjunta de los
// esqueletos, bajo un ancestro girado y en una interrupción de render.
fallo=false;
for(const j of [0,1,2])for(const lado of ['Left','Right']){
  const o=p.pl[j].obj;
  const m=new T.Group(), palma=o.getObjectByName(lado+'Hand');
  m.isSkinnedMesh=true;
  m.skeleton={bones:[palma,o.getObjectByName(lado+'ForeArm')]};
  m.geometry={attributes:{
    skinIndex:new T.Float32BufferAttribute([0,1,0,0],4),
    skinWeight:new T.Float32BufferAttribute([1,0,0,0],4),
    position:new T.Float32BufferAttribute([0,0,0],3)
  }};
  m.applyBoneTransform=(_,v)=>v;
  palma.add(m);
}
for(const interrupcion of [false,true]){
  const antes=imagenes;abrir(2);fallo=interrupcion;paso(600);
  assert.equal(imagenes,antes+(fallo?0:1),'Una sola toma por pareja');
  assert(compartidas.at(-1)<.018,'El centro de las palmas se separó');
  assert(p.pl.every(j=>j.obj.matrixWorldAutoUpdate));
  fallo=false;salir();assert.equal(p.st.podio.cam.aspect,1);
}
assert.equal(compartidas.length,2);
// Con dos victorias, primero dar la mano y luego abrazar por detrás.
// En ambos casos hay una sola pasada compartida y la pose se restituye.
K.games.FZ_CARACTER={leer:()=>({parejas:[2,2,2,2]})};
abrir(2);
paso(600);
assert(compartidas.at(-1)<.018);
assert(p.pl[0].obj.userData.equipo[2]===0);
paso(1000);
assert(p.pl[0].obj.userData.equipo[2]===1);
assert(compartidas.at(-1)>.15);
paso(1580);
assert(p.pl[0].obj.userData.finalFiesta);
salir();
delete K.games.FZ_CARACTER;
// El hocico y la segunda mano están a distintas profundidades. Unir
// sólo sus coordenadas en pantalla no supera estas pruebas.
const haku=p.pl[3].obj;
const mesh=new T.Mesh(new T.BoxGeometry(.23,.31,1.2),new T.MeshBasicMaterial());
haku.add(mesh);
haku.userData.saludoDragon=(p,d)=>{
  p.set(-.04,.28,.72);
  d.set(.2,0,.79).normalize();
};
for(const [n,inicio] of [[3,0],[3,1],[2,2]]){
  for(const interrupcion of [false,true]){
    const antes=imagenes,puntos=compartidas.length;
    abrir(n,inicio);fallo=interrupcion;
    const tiempos=fallo?[623]:[605,654,704,754,804,854,904,954,1004,1054];
    for(const t of tiempos)paso(t);
    assert.equal(imagenes,antes+(fallo?0:tiempos.length));
    assert.equal(compartidas.length-puntos,(n-1)*tiempos.length);
    for(const d of compartidas.slice(puntos))assert(d<=.009,'Se perdió el contacto en 3D '+d);
    assert(p.pl.every(j=>j.obj.matrixWorldAutoUpdate));
    fallo=false;salir();assert.equal(p.st.podio.cam.aspect,1);
  }
}
assert.equal(cache,1);
console.log('Celebraciones en pareja, trío y dos dragones, saludo, empate, salto, movimiento reducido y restauración de la escena correctos.');

assert(palmas.length>65&&Math.max(...palmas)<.23);
console.log(palmas.length+' comprobaciones de giro de muñeca, ángulo máximo '+(Math.max(...palmas)*180/Math.PI).toFixed(2)+' grados.');
