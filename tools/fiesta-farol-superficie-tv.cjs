// Comprueba el montaje completo de la versión tvOS con Three, sin GPU.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window=global;require('../vendor/three.js');
const texto=fs.readFileSync(path.resolve(process.argv[2]||'apple/FiestaNativa/App/motor','farol.js'),'utf8');
const G={FZ_TEAM:{}};
new Function('K',texto.replace('G.FZ_FAROL={iniciar};','G.FZ_FAROL={iniciar,procesion};'))({games:G});
const T=THREE,{iniciar,procesion}=G.FZ_FAROL;
let pruebas=0,triangulos=0;
for(const quieto of [true,false]){
 global.matchMedia=()=>({matches:quieto});
 const j=iniciar([[1,2,3],[0]],()=>true),sc=new T.Scene();
 const dibuja=procesion(T,{canvasTex:()=>null},sc,j);
 const piezas=sc.children.filter(o=>o.isGroup);
 assert.equal(piezas.length,4);
 for(const grupo of piezas){
   const cuerpo=grupo.children[1],sello=grupo.children.at(-1);
   const A=cuerpo.geometry,B=sello.geometry;
   assert(B.index.count>0);
   const caras=new Set();
   for(let i=0;i<A.index.count;i+=3)caras.add(A.index.array.slice(i,i+3).join(','));
   for(let i=0;i<B.index.count;i+=3){
     assert(caras.has(B.index.array.slice(i,i+3).join(',')));
     triangulos++;
   }
   assert.deepEqual(B.attributes.position.array,A.attributes.position.array);
   const uv=B.attributes.uv;
   for(const k of B.index.array){
     assert(B.attributes.position.getZ(k)>0);
     if(B.attributes.position.getZ(k)<.48)
       assert(Math.hypot(uv.getX(k)-.5,uv.getY(k)-.5)>.5,'el motivo llegó al borde');
   }
 }
 for(const hz of [30,60])for(const fase of ['elegir','velo','votar','revelar','fin']){
   j.fase=fase;
   for(let f=0;f<hz*5;f++){
     j.intruso=Math.floor(4*f/(hz*5));j.t=f/hz%(fase==='velo'?.88:1.25);
     dibuja(f/hz);sc.updateMatrixWorld(true);
     for(const grupo of piezas){
       const cuerpo=grupo.children[1],sello=grupo.children.at(-1);
       assert.equal(sello.visible,fase!=='velo');
       assert.deepEqual(cuerpo.matrixWorld.elements,sello.matrixWorld.elements);
       pruebas++;
     }
   }
 }
}
console.log('BIEN ·',pruebas,'comparaciones de matrices y',triangulos,'triángulos coincidentes. Cuatro faroles a 30 y 60 Hz, con y sin balanceo.');
