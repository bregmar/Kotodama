// node tools/fiesta-shuriken456.js
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('fiesta-shuriken.js','utf8');
const G={FZ_MINI:{},FZ_TEAM:{},FZ_COMO:{},FZ_GPMAP:{}};
new Function('K',src.replace('const crear=pareja=>','G.sim={iniciar,info,lanzar,avanzar,resultado};const crear=pareja=>'))({games:G});
const {iniciar,info,lanzar,avanzar,resultado}=G.sim;
const todos=G.FZ_MINI.shuriken,duo=G.FZ_TEAM.estrellas;
assert(duo.sz.includes('2v2'));
for(const m of [todos,duo])assert.equal(G.FZ_CLIP(m),'');
const humanos=Array.from({length:4},()=>({kind:'human'}));
const equipos=[[0,2],[1,3]];
function jugar(s,orden){
  let f=0;
  while(!s.fin&&f++<4000){
    const q=info(s);
    for(const p of s.pl)if(orden(p,q,s)){
      lanzar(s,p);const t=p.tiro;lanzar(s,p);assert.equal(t,p.tiro);
    }
    avanzar(s);
  }
  assert(s.fin&&s.ronda===13);
  return resultado(s);
}
const centro=(p,q)=>q.valor===3,borde=(p,q)=>q.valor===1;
for(const n of [2,3,4]){
  const r=jugar(iniciar(humanos.slice(0,n)),centro);
  assert.equal(new Set(r.sc).size,1);
  assert(r.sc.every(x=>x===59)); // 11 normales, 3 dobles, 4 rachas de tres
  const simple=jugar(iniciar(humanos.slice(0,n)),borde);
  assert(simple.sc.every(x=>x===17));
  const sin=jugar(iniciar(humanos.slice(0,n)),()=>false);assert(sin.sc.every(x=>!x));
}
const cierre=iniciar(humanos,equipos);
cierre.t=1.969;
for(const p of cierre.pl){
  p.lanzo=true;p.tiro={valor:3,central:true,t:0};
}
avanzar(cierre);
assert(cierre.pl.every(p=>p.puntos===4&&p.rotulo==='+3 · Dúo +1'));
const pareja=jugar(iniciar(humanos,equipos),(p,q)=>p.grupo===0&&centro(p,q));
assert.deepEqual(pareja,{win:0,puntos:[146,0]});
const alterna=jugar(iniciar(humanos,equipos),(p,q,s)=>p.i===equipos[1][s.ronda%2]&&borde(p,q));
assert.deepEqual(alterna,{win:1,puntos:[0,17]});
assert.equal(jugar(iniciar(humanos,equipos),centro).win,-1);
const medias=[0,1,2].map(lvl=>{
  let suma=0;
  for(let k=0;k<40;k++){
    const s=iniciar(humanos.map(()=>({kind:'cpu',lvl})),null,k*733);
    const r=jugar(s,()=>false);
    assert(r.sc.every((v,i)=>v>=0&&v<=59&&(!i||v<=r.sc[i-1])));
    suma+=r.sc.reduce((a,b)=>a+b,0);
  }
  return suma/160;
});
assert(medias[0]<medias[1]&&medias[1]<medias[2]);
console.log('Puntos medios en 120 partidas',medias);
