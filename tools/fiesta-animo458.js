// node tools/fiesta-animo458.js
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const archivo=fs.readFileSync('fiesta-resultados.js','utf8');
const generar=new Function('performance','Math',archivo.slice(archivo.indexOf('const recuerdos ='),archivo.indexOf('const retratos ='))+'return {nuevoGesto,consuelo}');
const {nuevoGesto,consuelo}=generar({now:()=>142.7},{imul:Math.imul,floor:Math.floor,max:Math.max});
const grupo=['neko','tengu','fenix'].map(pj=>({c:{pj},vistos:new Set()}));
for(let i=0;i<100;i++){
  const ocupados=new Set();
  for(const p of grupo){
    const r=nuevoGesto(p,ocupados);
    assert.notEqual(p.previo,r.estilo);
    p.previo=r.estilo;p.vistos.add(r.estilo);
  }
  assert.equal(ocupados.size,grupo.length);
}
for(const p of grupo)assert.equal(p.vistos.size,4);
const curva=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
for(let estilo=0;estilo<4;estilo++)for(const hz of [30,60,120])for(const signo of [-1,1]){
  const r={estilo,signo,demora:.089};
  let anterior=0,min=0,max=0;
  for(let i=0;i<=2*hz;i++){
    const t=i/hz,y=consuelo(r,t,curva);
    assert(Math.abs(y)<=.65&&Math.abs(r.giro)<=.13&&Math.abs(r.lado)<=.103&&Math.abs(r.vistaX)<=.13);
    assert(Math.abs(r.giro-anterior)*hz<2.1);
    if(t>=1.56)assert.equal(Math.abs(y)+Math.abs(r.lado)+Math.abs(r.giro)+Math.abs(r.vistaX),0);
    min=Math.min(min,r.giro);max=Math.max(max,r.giro);anterior=r.giro;
  }
  if(!estilo)assert(min<-.09&&max>.09);
}
console.log('100 podios sin gestos simultáneos repetidos. Cuatro gestos a 30, 60 y 120 Hz, con recuperación completa.');
assert.match(archivo,/gesto==='animo' && \(planos\[u.pj\] \|\| u.flyer\)/,'Hakuryū usa cámara propia y también debe reaccionar');
