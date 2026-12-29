// node tools/fiesta-pulso456.js
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('fiesta-pulso.js','utf8');
const html=fs.readFileSync('index.html','utf8');
assert(html.includes('<script src="fiesta-pulso.js"></script>\n<script src="fiesta-estaciones.js"></script>'));
const G={FZ_MINI:{},FZ_COMO:{},FZ_CLIP:()=>123,FZ_PREVIA:Object.assign(()=>51,{ready:()=>42})};
let motor;
new Function('K','ver',src.replace('const juego=G.FZ_MINI.pulso=', 'ver({circuito,vuelo,subir,avanzar,zonas,N,PASO});const juego=G.FZ_MINI.pulso='))({games:G},obj=>motor=obj);
const M=G.FZ_MINI.pulso;
assert.equal(G.FZ_CLIP(M),'');
assert.equal(G.FZ_CLIP({}),123);
assert.equal(G.FZ_PREVIA({}),51);
assert.equal(G.FZ_PREVIA.ready(),42);
assert(G.FZ_COMO['g:pulso'].join('').includes('{A}'));
const {circuito,vuelo,subir,avanzar,zonas,N,PASO}=motor;
function simular(fps,variante,nivel,semilla){
  const p=vuelo(nivel,semilla),ruta=circuito(variante);
  let t=0,cadencia=0;
  const marcas=[];
  while(t<ruta[N-1].tick){
    cadencia+=PASO/fps;
    while(t+1<=cadencia+1e-6 && t<ruta[N-1].tick) {
      if(!p.nivel&&t%60===30)subir(p,t);
      if(avanzar(p,++t,ruta)){
        assert([0,1,3].includes(p.premio));marcas.push([t,p.premio,p.puntos,p.y]);
      }
      if(p.y<.05||p.y>.95||!Number.isFinite(p.y))throw Error('Altura incorrecta');
    }
  }
  assert.equal(marcas.length,N); assert.equal(p.paso,N);
  assert.equal(p.puntos,marcas.reduce((s,x)=>s+x[1],0));
  const antes=JSON.stringify(p);
  avanzar(p,t+1,ruta);assert.equal(JSON.stringify(p),antes);
  return {marcas,total:p.puntos};
}
for(let j=0;j<4;j++){
  const ruta=circuito(j);
  assert.equal(ruta[N-1].tick,2490);
  const p=vuelo(0,0);
  assert(subir(p,0));assert(!subir(p,16));assert(subir(p,17));
  for(const [dy,n] of [[0,3],[.12,1],[.24,0]]) {
    const q=vuelo(0,0);q.y+=dy;
    assert(avanzar(q,ruta[0].tick,ruta));assert.equal(q.puntos,n);
    q.y=ruta[1].y;q.vel=0;assert(avanzar(q,ruta[1].tick,ruta));assert.equal(q.puntos,n+3);
  }
  for(let i=0;i<4;i++){
    const base=simular(120,j,i,7200);
    for(let fps of [30,45,60,90,144])assert.deepEqual(simular(fps,j,i,7200),base);
  }
}
const medias=[];
for(let i=1;i<4;i++){
  let total=0;
  for(let n=0;n<400;n++)total+=simular(60,n%4,i,(n+1)*631).total;
  medias.push(total/400);
}
assert(medias[0]>7 && medias[1]>medias[0]+2 && medias[2]>medias[1]+3 && medias[2]<36);
for(const [w,h] of [[390,720],[844,250],[820,1000],[1180,660]]){
  for(let n=2;n<=4;n++){
    const areas=zonas(w,h,Array.from({length:n},()=>({name:'Prueba'})),{COLS:['#111','#222','#333','#444']});
    for(const a of areas){
      assert(a.x>=0&&a.y>=0&&a.x+a.w<=w&&a.y+a.h<=h);
      for(const b of areas)if(a!==b)assert(a.x+a.w<b.x||b.x+b.w<a.x||a.y+a.h<b.y||b.y+b.h<a.y);
    }
  }
}
console.log('4 rutas, 6 frecuencias, 12 distribuciones y 1200 partidas. Medias sobre 48',medias);
