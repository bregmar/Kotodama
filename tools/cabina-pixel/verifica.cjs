// Prueba de datos y vida de la caché, sin depender de una GPU.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const raiz=path.resolve(__dirname,'../..');
global.window=global;global.localStorage={};global.K={games:{}};
require(raiz+'/fiesta-pixel-reparto.js');require(raiz+'/fiesta-pixel-3d.js');
const F=K.games.FZ_PIXEL,L=F.luz3;
let peticiones=0;
global.fetch=async u=>{
  peticiones++;
  const a=fs.readFileSync(path.join(raiz,u));
  return {ok:true,arrayBuffer:async()=>a.buffer.slice(a.byteOffset,a.byteOffset+a.length)};
};
let ultimo;
const g={save(){},restore(){},translate(){},scale(){},drawImage(){},fillRect(){},
 createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
 putImageData(d){ultimo=d.data;assert(ultimo.some(x=>x!==0))}};
global.document={createElement:()=>({getContext:()=>g})};
(async()=>{
 let total=0;
 for(const pj of F.reparto){
  const a=L.abrir([{pj},{pj}]),b=L.abrir([{pj}]);
  if(!['tanuki','hakuryu'].includes(pj)){
    assert.deepEqual(await a.lista,[true],pj);a.soltar();assert.equal(L.actores,1);
    const firmas=new Set(),d={};
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4;
      assert(L.ciudad(g,pj,0,0,44,'correr',.25,d,Math.sin(t),Math.cos(t)));
      firmas.add(d.octante);
    }
    assert.equal(firmas.size,8);
    for(const pose of ['saltar','perder','ganar','idle'])assert.equal(L.ciudad(g,pj,0,0,44,pose,100,d,0,0).k,0);
    const q={pj,mirar:1};L.pozo(g,q,0,0,0,{x:50,y:-50},false);const antes=ultimo;
    L.pozo(g,q,0,0,0,{x:-50,y:-50},false);assert.notDeepEqual(ultimo,antes);
    total++;
  }else{assert.equal(L.actores,0);assert(!L.ciudad(g,pj,0,0,44,'idle',0,{},0,0))}
  a.soltar();b.soltar();assert.equal(L.actores+L.guardados,0);
 }
 assert.equal(peticiones,total);
 const prueba=L.abrir([{pj:'neko'}]);prueba.soltar();await prueba.lista;
 assert.equal(L.actores,0);
 localStorage.kFzPixel3d='0';assert(!L.abrir([{pj:'neko'}]));
 console.log(total,'actores, 8 rumbos por actor, luz, reinicio de gestos, cierre y reserva correctos.');
})().catch(e=>{console.error(e);process.exitCode=1});
