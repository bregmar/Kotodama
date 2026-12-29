// node tools/fiesta-ecos457.js
const assert=require('node:assert/strict');
const G={FZ_TEAM:{},FZ_COMO:{},FZ_GPMAP:{}};
global.K={games:G};
require('../fiesta-eq-ecos.js');
const {iniciar,elegir,mover,avanzar}=G.FZ_ECOS;
const mesas=[[1,3],[0,2]],pl=Array.from({length:4},(_,i)=>({name:'J'+(i+1),kind:'human'}));
const azar=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
const abre=j=>{assert.equal(avanzar(j,4),'elegir');};
const primer=iniciar(pl,mesas,azar(8));
assert.equal(elegir(primer,0,0),false);
abre(primer);
for(const k of [-1,8,'0',null,NaN,.6])assert(!elegir(primer,1,k));
assert(mover(primer,1,1,0));assert.equal(primer.pl[1].foco,1);
assert(mover(primer,1,0,1));assert.equal(primer.pl[1].foco,5);
assert(elegir(primer,1,5));assert(!elegir(primer,3,5));assert(!elegir(primer,1,1));
assert(elegir(primer,0,5));assert(elegir(primer,2,0));
avanzar(primer,1);assert.equal(primer.fase,'elegir');
assert(elegir(primer,3,7));assert.equal(avanzar(primer,.016),'abrir');
assert(!elegir(primer,0,2));assert.equal(avanzar(primer,.6),'mostrar');
// Un equipo que descubre cuatro pares gana y el que lo consigue al mismo
// tiempo empata. No se desempata por velocidad de red o índice de plaza.
for(const gana of [-1,0,1]){
  const j=iniciar(pl,mesas,azar(gana+443));abre(j);
  for(let n=0;n<4;n++){
    for(const m of j.mesas){
      const k=m.cartas.findIndex((_,i)=>!m.listas.has(i));
      if(n>0&&m.listas.size)assert(!elegir(j,m.ids[0],[...m.listas][0]));
      const igual=gana<0||gana===m.t;
      const b=m.cartas.findIndex((id,i)=>i!==k&&!m.listas.has(i)&&(id===m.cartas[k])===igual);
      assert(elegir(j,m.ids[0],k));assert(elegir(j,m.ids[1],b));
    }
    avanzar(j,.02);avanzar(j,.55);
    assert.equal(j.mesas[gana<0?0:gana].puntos,n+1);
    avanzar(j,2.1);
    if(n<3)avanzar(j,.66);
  }
  assert.equal(j.win,gana);assert.equal(j.fase,'fin');assert.equal(avanzar(j,3),'listo');
}
let n=0,suma=0,max=0;
for(const nivel of [0,1,2])for(const mascara of [0,1,3,5,15])for(let seed=1;seed<=150;seed++){
  const personas=pl.map((p,i)=>({...p,kind:mascara&(1<<i)?'human':'cpu',lvl:nivel}));
  const j=iniciar(personas,mesas,azar(seed));abre(j);
  for(const m of j.mesas){
    assert.equal(new Set(m.cartas).size,4);
    assert(m.cartas.every(k=>m.cartas.filter(id=>id===k).length===2));
  }
  for(let i=0;i<1600&&j.fase!=='listo';i++){
    avanzar(j,.2);
    for(const m of j.mesas){
      if(m.ids.every(i=>j.pl[i].k>=0))assert.notEqual(...m.ids.map(i=>j.pl[i].k));
    }
  }
  assert.equal(j.fase,'listo');assert(j.ronda<=15);
  assert.equal(Math.max(...j.mesas.map(m=>m.puntos)),4);
  if(!mascara){suma+=j.ronda;n++;max=Math.max(max,j.ronda);}
}
assert.equal(G.FZ_TEAM.ecos.sz[0],'2v2');assert.equal(G.FZ_GPMAP['e:ecos'].b.length,1);
assert.ok(G.FZ_COMO['e:ecos'].every(Boolean));assert.equal(G.FZ_CLIP(G.FZ_TEAM.ecos),'');
console.log('2250 partidas, bloqueos de carta, espera de cuatro decisiones, victoria y empate. CPU en', (suma/n).toFixed(1),'rondas de media y',max,'como máximo.');
