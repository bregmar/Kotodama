// node tools/fiesta-secundarios.js
// Figuras simplificadas para ejecutar los controladores de Fiesta sin WebGL.
const assert=require('node:assert/strict'), fs=require('node:fs');
global.window=global;
require('../vendor/three.js');
const T=THREE;
const fuente=k=>fs.readFileSync(require.resolve('../'+k+'.js'),'utf8');
function entorno(fijo, reducir=false) {
  const G={FZ_FX:{npc(){}}};
  const azar=Object.create(Math);
  azar.random=()=>fijo;
  const storage={kFzPlush:'0'};
  let reloj=0;
  const win={THREE:T,K:{games:G},localStorage:storage,matchMedia:()=>({matches:reducir})};
  for(const nombre of ['fiesta-gente','tanuki-host']) {
    new Function('window','K','localStorage','performance','Math',fuente(nombre))(
      win,win.K,storage,{now:()=>reloj*1000},azar);
  }
  return {G,tick:t=>{reloj=t;}};
}
async function plaza(tipo,hz,reducir=false) {
  const {G}=entorno(tipo==='abuelo'?.75:.25,reducir);
  const board=new T.Scene(), modelo=new T.Group(), mano=new T.Group(), obj=new T.Group();
  mano.name='RightHand'; mano.isBone=true;
  mano.position.set(.26,.63,.18);
  modelo.add(mano); board.add(obj);
  let saludos=0;
  modelo.userData.act=n=>{ if(n==='wave') saludos++; };
  const S={st:{s:board},board,cur:0,who:0,pl:[{obj}]};
  G._fz=()=>S;
  G._fzPjMon=async()=>modelo;
  const monje=tipo==='monje', a=.91;
  const grupo=(monje?G.FZ_GENTE.monk:G.FZ_GENTE.visitor)(S.st,-2,.3,4,a);
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  const colocar=(x,z)=>obj.position.set(-2+x*Math.cos(a)+z*Math.sin(a),.3,4+z*Math.cos(a)-x*Math.sin(a));
  const mango=grupo.children[1], p=new T.Vector3(), q=new T.Vector3();
  const muestras=[];
  for(let j=0;j<2.7*hz;j++) {
    const t=j/hz;
    colocar(t<1.12 ? 1.7 : -.7,t<.25 ? 8 : 1.6);
    mano.position.y=.66+.10*Math.sin(t*5);
    modelo.userData.post(1/hz);
    if(mango)assert(mango.getWorldPosition(p).distanceTo(mano.getWorldPosition(q))<1e-6);
    if(monje) {
      const altura=mango.position.y-mango.userData.reach*Math.cos(mango.rotation.x);
      assert(altura>=-1e-6 && altura<.06);
    }
    assert.equal(modelo.position.x,0);
    assert(Math.abs(modelo.rotation.y)<.58);
    muestras.push({t,yaw:modelo.rotation.y,gaze:modelo.userData.gaze});
  }
  const giro=muestras[Math.round(hz*.99)].yaw;
  if(reducir) assert.equal(giro,0);
  else {
    assert(giro>.28 && muestras[Math.round(1.85*hz)].yaw<-.08,tipo);
    assert(Math.abs(muestras[muestras.length-1].yaw)<.07);
  }
  assert.equal(saludos,tipo==='abuelo'&&!reducir?1:0);
  if(tipo==='abuelo'&&!reducir) {
    // Tras quedarse junto a la misma ficha, salir y volver a acercarse.
    for(let i=0;i<5*hz;i++) modelo.userData.post(1/hz);
    assert.equal(saludos,1);
    colocar(2,9); modelo.userData.post(1/hz);
    colocar(.5,1.5);
    obj.visible=false; modelo.userData.post(1/hz);
    obj.visible=true; G.FZ_CURM={}; modelo.userData.post(1/hz);
    G.FZ_CURM=null; S.who=null; modelo.userData.post(1/hz);
    assert.equal(saludos,1);
    S.who=0; modelo.userData.post(1/hz);
    assert.equal(saludos,2);
  }
  return muestras;
}
// Una transformación rígida conserva la ortonormalidad de los ejes.
function rigida(m) {
  const e=m.elements;
  assert(Math.abs(m.determinant()-1)<1e-5);
  for(let i=0;i<12;i+=4)for(let j=i;j<12;j+=4) {
    const producto=e[i]*e[j]+e[i+1]*e[j+1]+e[i+2]*e[j+2];
    assert(Math.abs(producto-Number(i===j))<1e-5);
  }
}
function anfitrion(hz,props,reducir=false){
  const {G,tick}=entorno(.5,reducir);
  const raiz=new T.Group(), cuerpo=new T.Group();
  const piel=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
  raiz.userData.pjHost=true;
  raiz.add(cuerpo); cuerpo.add(piel);
  const objetos=[new T.Group(),new T.Group()];
  for(const o of objetos){o.visible=props; cuerpo.add(o);}
  const rig=G.FZ_TKRIG.rig(raiz,piel,cuerpo,1.4,objetos);
  assert(rig);
  const muestras=[];
  for(let i=0;i<11.2*hz;i++){
    const t=i/hz;
    tick(t);rig.tick();
    for(const matriz of rig.C.U.uKB.value)rigida(matriz);
    for(const o of objetos)rigida(o.matrix);
    assert(rig.ch.lz.x<.91 && rig.ch.rz.x<.91);
    muestras.push({t,yaw:rig.ch.hy.x,pata:rig.ch.rz.x});
  }
  if(!reducir) {
    assert(muestras[Math.round(hz*2)].yaw>.29);
    assert(muestras[Math.round(hz*9.47)].yaw<-.25);
  }
  rig.talk(true); rig.syl('a'); tick(11.24); rig.tick();
  assert(rig.C.talk);
  return muestras;
}
(async()=>{
  for(const hz of [30,60,120]){
    for(const tipo of ['monje','abuelo','yukata']) {
      await plaza(tipo,hz);
      await plaza(tipo,hz,true);
    }
    anfitrion(hz,true);
    anfitrion(hz,false);
    anfitrion(hz,true,true);
  }
  console.log('18 encuentros y 9 secuencias de Tanuki. Agarre, mirada, gestos, rigidez, accesorios y movimiento reducido.');
})().catch(e=>{console.error(e);process.exitCode=1;});