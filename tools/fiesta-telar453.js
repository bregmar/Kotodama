// node tools/fiesta-telar453.js
// Probar el corte y sus anclajes sin abrir WebGL. Las fotos del PR
// comprueban el ajuste sobre las mallas completas de los personajes.
const assert=require('node:assert/strict');
global.window=global;
global.K={games:{}};
global.localStorage={kFzPlush:'0'};
let reducido=false;
global.matchMedia=()=>({matches:reducido});
const ctx=new Proxy({},{get:()=>()=>{}});
global.document={createElement:()=>({getContext:()=>ctx})};
for(const script of ['vendor/three','fiesta-fx2','tanuki-host','fiesta-ropero','fiesta-anim'])require('../'+script+'.js');
const T=THREE,G=K.games,{vestir}=G.FZ_ROPERO;
const ids='neko kitsune komaa komaun kappa kodama ryu inoshishi grulla fenix raijin tengu buda samurai monje geisha zumian'.split(' ');
const estampas=new Set();
for(const id of [1,2,3,4])for(const pj of ids){
  const o=new T.Group();o.userData.pj=pj;
  const piel=new T.Mesh(new T.BoxGeometry(.4,1,.42),new T.MeshStandardMaterial());
  o.add(piel);piel.isSkinnedMesh=true;
  const base=new T.Group(),cabeza=new T.Group();
  base.name='Spine02';base.position.y=.03;
  cabeza.name='Head';cabeza.position.y=.41;
  base.add(cabeza);piel.add(base);o.updateMatrixWorld(true);
  piel.bindMatrix=new T.Matrix4();
  piel.skeleton={bones:[base,cabeza],boneInverses:[base,cabeza].map(b=>b.matrixWorld.clone().invert())};
  const inicial=piel.geometry.attributes.position.array.slice();
  vestir(o,id);vestir(o,id===1?3:1);
  assert.equal(o.userData.traje,id);
  const pin=o.getObjectByName(id<=2?'tejido-taller':'adorno-taller');
  assert(pin,pj);
  assert.equal(pin.parent,id<=2?base:cabeza);
  let extra=0;o.traverse(m=>{if(m!==piel&&m.isMesh)extra++});
  assert.equal(extra,1);
  assert(pin.geometry.attributes.position.array.every(Number.isFinite));
  if(id<3){
    estampas.add(pin.material.map);
    assert.equal(pin.geometry.attributes.position.count,343);
    const {normal}=pin.geometry.attributes;
    assert(normal.array.every(Number.isFinite));
    for(let j=0;j<normal.count;j+=49){
      const n=new T.Vector3().fromBufferAttribute(normal,j);
      assert(Math.abs(n.length()-1)<.0001);
      assert(n.equals(new T.Vector3().fromBufferAttribute(normal,j+48)),'Luz partida en la costura');
    }
    assert(pin.geometry.attributes.uv.array.every(n=>n>=0&&n<=1));
    const sh={uniforms:{},vertexShader:'#include <begin_vertex>'};
    pin.material.onBeforeCompile(sh);
    const onda=sh.uniforms.vueloObi.value;
    for(let j=0;j<600;j++){
      o.userData.ondularTela(1/60,j<300?3:0);
      assert(onda.length()<.1);
    }
    assert(onda.length()>.001);
    const pliegue=sh.uniforms.arrastreObi.value;
    for(let j=0;j<40;j++){
      o.rotation.y+=.128;o.position.y+=.021;
      o.userData.ondularTela(1/60,0);
    }
    assert(pliegue.x<-.018&&pliegue.y<-.011);
    assert(pliegue.length()<.14);
    for(let j=0;j<180;j++)o.userData.ondularTela(1/60,0);
    assert(pliegue.length()<.0001);
    o.rotation.y+=1.92;o.position.y+=4;
    o.userData.ondularTela(.46,2);
    assert.equal(pliegue.length(),0);
  }
  assert.deepEqual(piel.geometry.attributes.position.array,inicial);
}
assert.equal(estampas.size,2);
const antes=estampas.size;
G.FZ_BOARDS=['sensoji','chureito','katsuoji','kinkakuji','ginkakuji','yasaka','nara','shibuya','kasuga','zojoji'].map(id=>({id}));
const perfil={fiesta:{taller:31}},jugador={sx:{shrine:0}},s={pl:[jugador]};
for(let bi=0;bi<10;bi++){
  s.bi=bi;
  const id=bi+5;
  perfil.fiesta.indumentaria=id;
  jugador.sx.shrine=0;
  const invitado={kind:'human'}, F={taller:31};
  const prueba={bi,pl:[invitado],mec:{feria:{victoria:true,perfecto:false}}};
  assert.equal(G.FZ_ROPERO.premios(F,prueba,invitado,1),'');
  prueba.mec.feria.perfecto=true;
  assert(G.FZ_ROPERO.premios(F,prueba,invitado,1).length);
  assert(F.taller&(1<<id));assert.equal(G.FZ_ROPERO.premios(F,prueba,invitado,1),'');
  assert.equal(G.FZ_ROPERO.premios(perfil.fiesta,s,jugador,1),'');
  assert.equal(G.FZ_ROPERO.equipo(perfil,'neko'),0);
  jugador.sx.shrine=1;
  const estreno=G.FZ_ROPERO.premios(perfil.fiesta,s,jugador,1);
  assert(estreno.length>6);
  assert.equal(G.FZ_ROPERO.equipo(perfil,'neko'),id);
  assert.equal(G.FZ_ROPERO.premios(perfil.fiesta,s,jugador,1),'');
  let mapa;
  for(const pj of ids){
    const g=new T.Group();g.userData.pj=pj;
    const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());
    const c=new T.Group();c.name='Spine02';g.add(m,c);m.isSkinnedMesh=true;
    m.skeleton={bones:[c],boneInverses:[new T.Matrix4()]};m.bindMatrix=new T.Matrix4();
    vestir(g,id);
    const faldon=g.getObjectByName('tejido-taller');
    assert(faldon?.parent===c);
    if(mapa)assert.equal(mapa,faldon.material.map);
    mapa=faldon.material.map;
    const sh={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>',uniforms:{}};
    m.material.onBeforeCompile(sh);
    assert(sh.uniforms.obiBorde.value.isColor);
    assert(sh.fragmentShader.includes('mix(obiFondo'));
  }
  const dragon=new T.Group();
  dragon.userData={pj:'hakuryu',flyer:true,manto:m=>assert.equal(m,mapa)};
  vestir(dragon,id);estampas.add(mapa);
}
assert.equal(estampas.size,antes+10);
assert.equal(G.FZ_ROPERO.disponibles(perfil),32767);
for(const id of [1,2,3,4]){
  const g=new T.Group(), d=g.userData;
  d.pj='hakuryu';d.flyer=true;
  vestir(g,id);
  const pin=g.children[0],o=new T.Vector3(),x=new T.Vector3(1,0,0);
  const y=new T.Vector3(0,1,0), z=new T.Vector3(0,0,1);
  let toalla=0;
  d.enCabeza=()=>toalla++;
  d.tocado(o,x,y,z,1);
  assert.equal(toalla,1);assert(!pin.visible);
  delete d.enCabeza;
  d.tocado(o,x,y,z,1);
  assert(pin.visible&&pin.position.z>0);
  const inicio=pin.position.clone();
  d.tocado(o.set(1,2,3),x,y,z,1);
  assert(pin.position.distanceTo(inicio.add(o))<1e-6);
  const host=new T.Group(),cuerpo=new T.Group();
  const skin=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
  host.add(cuerpo);cuerpo.add(skin);
  const rig=G.FZ_TKRIG.rig(host,skin,cuerpo,1.6,[]);
  reducido=id===2;
  vestir(host,id);assert.equal(host.userData.traje,id);
  if(reducido)assert(!host.userData.ondularTela);
  reducido=false;
  rig.act('wave',1.4);rig.tick();
  assert.equal(cuerpo.children.length,2);
  assert(Math.abs(cuerpo.children[1].matrix.determinant()-1.6**3)<1e-4);
}
// En una espera larga, comprobar tres expresiones diferentes y que
// ni el torso ni la cabeza vayan acumulando giros con las repeticiones.
for(const id of [...ids,'hakuryu']){
  const g=new T.Group(),s={who:0,cur:0,round:1,pl:[{},{obj:g}],st:{}};
  const esperar=G.FZ_ANIM.testigo(id);
  let activa=false, ciclos=0;
  for(let i=0;i<24*60;i++){
    const p=esperar(1/60,s,g,true);
    if(p?.activo&&!activa)ciclos++;
    activa=!!p?.activo;
    if(!p)continue;
    assert(Object.values(p).every(Number.isFinite),id);
    assert(Math.abs(p.giro)<.34&&Math.abs(p.pecho)<.107&&Math.abs(p.alto)<.24,id);
  }
  assert(ciclos>=3,id);
}
console.log('19 anatomías, 14 prendas, doce estampas, diez logros, anclajes, onsen, movimiento reducido y esperas prolongadas.');
