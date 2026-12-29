// node tools/fiesta-guardian466.js
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
global.window=global;require('../vendor/three.js');
const G={},fuente=fs.readFileSync(require.resolve('../fiesta-lago.js'),'utf8');
new Function('K',fuente.replace('G.FZ_LAGO={girar','G.FZ_LAGO={despertar,girar'))({games:G});
(async()=>{
  const sc=new THREE.Scene();let retiros=0;
  for(let j=0;j<40;j++){
    let cargar;
    G.FZ_HAKU={mon:()=>new Promise(r=>cargar=r)};
    const guia=G.FZ_LAGO.despertar(),o=new THREE.Group();
    o.userData.dispose=()=>retiros++;
    if(j%2)guia.cerrar();
    cargar(o);await Promise.resolve();
    for(let i=0;i<=150;i++){
      const onda=guia.vuelo(sc,i/150,[390/844,820/1180,1180/820][j%3]);
      assert(onda>=0&&onda<=1);
      if(j%2)assert(!o.parent);
      else {
        assert.equal(o.scale.x,o.scale.y);assert.equal(o.scale.x,o.scale.z);
        assert(Number.isFinite(o.position.x));assert.equal(o.parent,sc);
      }
    }
    guia.cerrar();guia.cerrar();
    assert.equal(sc.children.length,0);
    assert.equal(retiros,j+1);
  }
  console.log('40 entradas y cierres del guardián, 20 cargas tardías. Ningún actor retenido.');
})().catch(e=>{console.error(e);process.exitCode=1;});
