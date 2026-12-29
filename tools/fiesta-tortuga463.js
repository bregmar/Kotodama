// node tools/fiesta-tortuga463.js
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={};
global.matchMedia=()=>({matches:false});
global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-objetos.js');
const G=K.games,T=THREE,objetos=G.FZ_OBJ;
const nada=()=>{};
const cam=new T.PerspectiveCamera(45,1180/820,.1,400);
cam.position.set(0,.6,6);
G.FZK={roundBox:()=>new T.BoxGeometry(1.2,1.2,1.2),dieTex:()=>new T.CanvasTexture({}),ac:()=>null};
const ver=(escena)=>{
  const tu=escena.getObjectByName('kame');
  let patas=0,suelo=0,vertices=0;
  tu.traverse(o=>{
    if(!o.isMesh)return;
    const pos=o.geometry.attributes.position;
    assert(pos.count>0);
    vertices+=pos.count;
    assert.equal(o.geometry.attributes.normal.count,pos.count);
    assert.equal(o.geometry.attributes.color.count,pos.count);
    if(o.name==='pie-kame'){
      patas++;
      if(o.position.y<.002)suelo++;
    }
  });
  assert.equal(patas,4);assert(suelo>=2);
  assert(vertices<6800,'Exceso de vértices '+vertices);
  return vertices;
};
async function modelo(){
  const m=objetos.model('lento');
  await new Promise(r=>setImmediate(r));
  const recursos=new Set(),liberados=new Set();
  const geometrias=new Set();
  let mallas=0,bytes=0;
  m.obj.traverse(o=>{
    if(!o.isMesh)return;
    mallas++;geometrias.add(o.geometry);
    recursos.add(o.geometry);
    for(const mat of [].concat(o.material)){
      recursos.add(mat);
      if(mat.map)recursos.add(mat.map);
    }
  });
  for(const geo of geometrias){
    for(const a of Object.values(geo.attributes))bytes+=a.array.byteLength;
    if(geo.index)bytes+=geo.index.array.byteLength;
  }
  // El modelo anterior reservaba 259 904 bytes para los atributos, los
  // índices y su textura RGBA, usando este mismo dado de control.
  assert(bytes<=259904&&mallas<=17);
  for(const x of recursos)x.addEventListener('dispose',()=>liberados.add(x));
  for(let i=0;i<17;i++)m.tick(i/10,.1);
  const vertices=ver(m.obj);
  m.dispose();
  assert.equal(liberados.size,recursos.size);
  return {vertices,recursos:recursos.size,bytes,mallas};
}
async function marcha(hz){
  const root=new T.Group(),upd=[],caras=[],duraciones=[],numeros=[];
  let t=0,visible=0,marca=0;
  const ctx={TH:T,root,side:new T.Vector3(1,0,0),dir:new T.Vector3(0,0,1),st:{cam},
    std:(color,opt)=>new T.MeshStandardMaterial({color,...opt}),
    M:(g,m)=>new T.Mesh(g,m),keep:x=>x,die:()=>new T.Mesh(new T.BoxGeometry(1,1,1)),
    dust:nada,caption:()=>{marca++},shock:nada,squash:nada,wait:nada,on:f=>upd.push(f),
    async tw(ms,fn,e){
      duraciones.push(ms);
      const n=Math.round(ms*hz/1000);
      for(let k=0;k<=n;k++){
        fn(e(k/n));t+=1/hz;
        for(const f of upd)f(t,1/hz);
        if(ms!==2600)continue;
        ver(root);visible++;
        if(n%6===0&&k>0&&k%(n/6)===n/6-1){
          const dado=root.children[1],direccion=cam.position.clone().sub(dado.position).normalize();
          const p=direccion.applyQuaternion(dado.quaternion.clone().invert());
          const normal=[p.x,-p.x,p.y,-p.y,p.z,-p.z];
          numeros.push([1,6,2,5,3,4][normal.indexOf(Math.max(...normal))]);
        }
        root.updateMatrixWorld();
        root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
      }
    }
  };
  G.FZ_JUICE={reveal:n=>caras.push(n)};
  await objetos.A.lento.run(ctx);
  assert.deepEqual(numeros,[1,2,3,4,5,6]);
  assert.deepEqual(caras,[6]);assert.deepEqual(duraciones,[520,2600,380]);assert.equal(marca,1);
  return visible;
}
(async()=>{
  let resultado,muestras=0;
  for(let j=0;j<25;j++)resultado=await modelo();
  for(const hz of [30,60,120])muestras+=await marcha(hz);
  console.log('25 montajes y retiradas. '+muestras+' cuadros de marcha con apoyo. '+JSON.stringify(resultado));
})().catch(e=>{console.error(e);process.exitCode=1;});
