'use strict';
// node tools/fiesta-impulso456.js
const fs=require('node:fs'),assert=require('node:assert/strict');
const G={FZ_MINI:{},FZ_COMO:{},FZ_GPMAP:{}};
const src=fs.readFileSync('fiesta-impulso.js','utf8');
const sim=new Function('K',src.replace('const M=G.FZ_MINI.impulso=', 'G.sim={avance:avanzar,resultado,pista,meta,paso,fraccion};const M=G.FZ_MINI.impulso='))({games:G});
const {avance,resultado,pista,meta,paso,fraccion}=G.sim;
const pl=Array.from({length:4},()=>({kind:'human'}));
function jugar(n,regla,nivel=-1,semilla=25){
  const s=pista(pl.slice(0,n).map(p=>nivel===-1?p:{kind:'cpu',lvl:nivel}),semilla);
  for(let f=0;f<4000;f++){
    const fin=avance(s,s.pl.map(regla));
    if(fin)return {s,o:resultado(s)};
  }
  throw Error('No se cerró la carrera');
}
const perfecto=p=>!p.aire&&fraccion(p.x)<.59;
for(const n of [2,3,4]){
  const {s,o}=jugar(n,perfecto);
  assert.equal(o.length,n);
  assert.equal(new Set(o.sc).size,1);
  assert(s.pl.every(p=>p.x===meta));
  assert(s.pl.every(p=>p.mejor===5));
  console.log(n,s.pl[0].fin,s.pl[0].mejor);
}
const mixto=jugar(4,(p,i)=>i===1?perfecto(p):i===2?true:i===3?fraccion(p.x)<.48:false);
assert.equal(mixto.o[0],1);
for(const [k,i] of mixto.o.entries()){
  const p=mixto.s.pl[i];
  assert.equal(mixto.o.marcas[k],p.fin?p.fin.toFixed(2).replace('.',',')+' s':Math.floor(p.x)+' m');
}
assert(mixto.o.sc.every((x,i,a)=>Number.isFinite(x)&&(!i||a[i-1]>=x)));
const tiempos=[0,1,2].map(lvl=>{
  let v=0;
  for(let i=0;i<40;i++){
    const {s,o}=jugar(4,()=>false,lvl,i*735);
    assert(o.length===4&&s.t<=34+paso);
    v+=s.pl.reduce((a,p)=>a+(p.fin||34),0)/160;
  }
  return v;
});
console.log('Segundos por nivel',tiempos);
assert(tiempos[2]<tiempos[1]&&tiempos[1]<tiempos[0]);
assert.equal(G.FZ_CLIP(G.FZ_MINI.impulso),'');
assert.equal(G.FZ_COMO['g:impulso'].length,4);
