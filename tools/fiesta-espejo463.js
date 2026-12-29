// Ciclos de vida de Ryū, con el cargador de modelo sustituido por una promesa controlable.
'use strict';
const assert=require('node:assert/strict'),leer=n=>require('node:fs').readFileSync(n,'utf8');
const THREE=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const K={games:{}},G=K.games,win={THREE,localStorage:{},matchMedia:()=>({matches:false})};
new Function('K','window',leer('fiesta-despertar.js'))(K,win);
const ficha=()=>{const p=new THREE.Group();
  const log=p.log=[];
  Object.assign(p.userData,{saludo:h=>log.push(h?'fin':'hola'),has:()=>true,force:n=>log.push(n)});
  return p;
};
let n=0;
G._fzRetirarActor=(st,p)=>{n++;p.removeFromParent();};
(async()=>{
  for(let j=0;j<25;j++){
    const st={},sc=new THREE.Scene(),p=ficha();
    let entregar;
    G._fzPjMon=(id,h)=>{assert.equal(id,'ryu');assert(h>2);return new Promise(r=>entregar=r);};
    const v=G.FZ_DESPERTAR.espiritu('kinkakuji',st);
    sc.add(v.raiz);
    if(j%3===0)v.cerrar();
    if(j%3===1)st.dead=true;
    entregar(p);await v.listo;
    if(j%3===2){
      assert.equal(v.modelo,p);
      assert(p.userData.aparta);
      for(let i=0;i<320;i++){
        G.FZ_DESPERTAR.saludar(v,'kinkakuji',i/60,1,.17);
        if(i===99||i===104)v.pulso(2);
        if(i===196)v.pulso(3);
        assert.equal(p.scale.x,1);
      }
      assert.deepEqual(p.log,['hola','wave','idle','hurt','idle','fin','cheer','idle']);
    }else assert.equal(p.parent,null);
    v.cerrar();v.cerrar();
    assert.equal(n,j+1);assert.equal(p.parent,null);
  }
  for(const st of [{ahorro:true},{rescate:true}]){
    const v=G.FZ_DESPERTAR.espiritu('kinkakuji',st);assert(!v.listo);v.cerrar();
  }
  console.log('Ryū · 25 ciclos, regreso tardío, pausa visual, respuestas únicas y ahorro.');
})().catch(e=>{console.error(e);process.exitCode=1;});
