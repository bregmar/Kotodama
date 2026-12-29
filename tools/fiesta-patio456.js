// node tools/fiesta-patio456.js
'use strict';
const assert=require('node:assert/strict');
const leer=require('node:fs').readFileSync(require.resolve('../fiesta-patio.js'),'utf8');
const motor=leer.slice(leer.indexOf("'use strict'"),leer.indexOf('// ARTE.'));
const {tablero,lanzar,paso,prever,turno}=new Function(motor+'return {tablero,lanzar,paso,prever,turno};')();
let semilla=3317;
const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
function resolver(q,hz){
  for(let i=0;i<hz*(turno+4)&&!q.fin;i++)paso(q,1/hz);
  assert(q.fin);
  assert.equal(q.piezas.filter(v=>v.roto).length,q.cadena);
  for(const b of q.piezas)if(!b.roto&&b.base.length)assert(b.base.some(p=>!p.roto));
  assert(q.polvo.every(v=>Number.isFinite(v.x+v.y+v.ang)));
  assert(!lanzar(q));
}
let tiros=0;
for(let r=0;r<3;r++){
  let ayuda=0;
  for(let x=245;x<=531;x++){
    let pts;
    for(const hz of [30,60,120]){
      const q=tablero(r,0,0,azar);
      const guia=prever(q,x);
      assert(lanzar(q,x));assert(!lanzar(q,340));
      resolver(q,hz);tiros++;
      assert.equal(guia.x,q.tiro.x);
      assert.equal(guia.y,q.tiro.y);
      if(guia.oro){assert(q.cadena>=5);ayuda++;}
      if(pts==null)pts=q.puntos;
      assert.equal(q.puntos,pts);
    }
  }
  assert(ayuda/3>=48);
}
let rondas=0;
const medias=[0,0,0,0];
for(let dificultad=0;dificultad<=3;dificultad++){
  for(let n=2;n<=4;n++)for(let rep=0;rep<40;rep++){
    const aciertos=Array(n).fill(0);
    for(let r=0;r<3;r++)for(let i=0;i<n;i++){
      const q=tablero(r,i,dificultad,azar);resolver(q,60);
      if(q.tiro)aciertos[i]++;
      medias[dificultad]+=q.puntos;tiros++;
    }
    assert(aciertos.every(v=>v===3));rondas++;
  }
}
assert(medias[3]>medias[2]&&medias[2]>medias[1]);
console.log(tiros+' tiros, '+rondas+' partidas de dos a cuatro plazas, tres lanzamientos garantizados. Medias de CPU por partida',medias.slice(1).map(v=>(v/360).toFixed(1)));
