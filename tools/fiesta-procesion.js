// node tools/fiesta-procesion.js
// Las escenas usan la cámara y las geometrías reales. Sólo se omite el pintado del lienzo.
'use strict';
const assert=require('node:assert/strict');
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const T=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={},K={games:G},win={K,THREE:T};
const pintura=new Proxy({createRadialGradient(){return {addColorStop(){}};}},{
  get(target,key){return target[key]||(()=>{});}
});
const doc={createElement(){return {getContext:()=>pintura};}};
for(const nombre of ['fiesta-fx2.js','fiesta-procesion.js']){
  new Function('window','K','document','localStorage',leer(nombre))(win,K,doc,{});
}
let capturas=0;
for(const id of ['nara','yasaka']){
  const escena=new T.Scene(),actor=new T.Group(),cam=new T.PerspectiveCamera(42,1,.08,210);
  const v=G.FZ_PROCESION(id,T,escena);
  escena.add(actor);
  let total=0, luces=0, fuegos=0, sello;
  escena.traverse(o=>{
    total++;
    if(o.isLight)luces++;
    if(o.isInstancedMesh)fuegos+=o.count;
    if(o.geometry)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
    if(o.material?.map?.image?.height===320)sello=o.parent;
  });
  assert.equal(luces,4);
  assert.equal(fuegos,id==='nara'?0:90);
  const punto=new T.Vector3();
  function comprobar(t,eleccion){
    const estado=v.frame(t,eleccion,cam,actor);
    assert.equal(typeof estado.walk,'boolean');
    assert.ok(Number.isFinite(estado.gaze));
    if(t===.6){
      const pos=actor.position.clone(), camara=cam.position.clone();
      assert.equal(estado.walk,false);
      for(const s of [0,1,30,240,3600]){
        v.espera(s);
        assert.ok(actor.position.equals(pos)&&cam.position.equals(camara));
      }
    }
    for(const y of [0,1.55]){
      punto.copy(actor.position);punto.y+=y;punto.project(cam);
      assert.ok(Math.abs(punto.x)<.91&&Math.abs(punto.y)<.99&&Math.abs(punto.z)<1,
        id+' '+cam.aspect+' '+t+' '+punto.toArray());
      if(t===.6)assert.ok(punto.y>-.34,'La ficha invade la franja inferior');
    }
    if(t===.89&&id==='nara')assert.equal(sello.visible,eleccion===0);
    if((t*100)%5<.001){
      escena.updateMatrixWorld();
      let n=0;
      escena.traverse(o=>{
        n++;
        assert.ok(o.matrixWorld.elements.every(Number.isFinite));
        if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite));
      });
      assert.equal(n,total,'No se deben añadir objetos o luces durante el recorrido');
    }
    capturas++;
  }
  for(const rel of [1180/820,820/1180,390/844,844/390]){
    cam.aspect=rel;
    for(const salida of [0,1]){
      for(let i=0;i<=100;i++)comprobar(i/100,i>60?salida:null);
      comprobar(0,null);comprobar(.6,null);comprobar(1,salida);
    }
  }
  v.dispose();v.espera(1);
}
console.log(capturas+' encuadres válidos en las dos escenas y sus cuatro desenlaces.');
