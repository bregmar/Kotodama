// node tools/fiesta-migracion466.js
'use strict';
const assert=require('node:assert/strict');
global.K={games:{}};global.window=global;global.localStorage={};
global.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
require('../vendor/three.js');require('../fiesta-fx2.js');require('../fiesta-horizonte.js');
const T=THREE,grupo=(padre,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);padre.add(o);return o;};
const lote=(padre,b)=>{const o=b.mesh({cast:false});padre.add(o);return o;};
for(const migracion of [false,true]){
  const a={s:new T.Scene(),T,grupo,lote,migracion};
  const sora=K.games.FZ_HORIZONTE.ballena(a,true);
  const guia=a.s.getObjectByName('Guía de la corriente'),cria=a.s.getObjectByName('Cría de la corriente');
  assert.equal(!!guia,migracion);assert.equal(!!cria,migracion);
  if(!migracion)continue;
  const recursos=new Set();
  sora.r.traverse(p=>{if(p.isMesh)recursos.add(p.geometry);});
  for(const o of [guia,cria])o.traverse(p=>{if(p.isMesh)assert(recursos.has(p.geometry));});
  const paso=new T.Vector3();
  for(let j=0;j<1800;j++){
    sora.migrar(j/60,j/1800,paso,j%2===0,j%60===0);
    assert.equal(guia.visible,j%60!==0);
    assert.equal(cria.visible,guia.visible);
    if(guia.visible)assert(guia.position.distanceTo(cria.position)>2);
  }
}
console.log('Dos ballenas con geometría compartida, 1.800 pasos y ahorro comprobados.');
