// La pelota y la clasificación se prueban con el código que recibe Hermes.
'use strict';
const path=require('node:path'),assert=require('node:assert/strict');
global.K={games:{}};global.window=global;
for(const f of ['arcade','arcade-juegos'])require(path.resolve(process.argv[2],'fiesta-'+f+'.js'));
const R=K.games.FZ_ARCADE,dt=1/60;
function partida(n,cpu=false,semilla=171,lvl=1){
  return R.simular(n===2?'futbol':'dupla',Array.from({length:n},()=>({kind:cpu?'cpu':'human',lvl})),semilla);
}
function pasos(A,k,accion={}){
  for(let j=0;j<k;j++)A.avanzar(dt,[accion]);
}
for(const n of [2,4]){
  let A=partida(n);
  assert.equal(A.ficha.segs,60);
  assert.equal(A.ficha.modo,n===2?'duelo':'equipos');
  assert.throws(()=>R.simular(A.id,[{},{},{}]));
  // Una carga quieto, sin palanca, también tiene que terminar en remate.
  A.p[0].x=146;A.p[0].y=105;
  pasos(A,14,{a:true});assert(A.balon.vx>255);
  assert.equal(A.balon.ultimo.i,0);assert.equal(A.p[0].carga,0);
  // El defensor quieto intercepta, no lo atraviesa el tiro.
  if(n===4)A.p[2].y=52;
  A.p[n-1].x=228;A.p[n-1].y=105;
  pasos(A,12);
  assert(A.balon.vx<0);assert.equal(A.balon.ultimo.i,n-1);
  A=partida(n);A.p[0].x=146;A.p[0].y=105;
  pasos(A,4,{a:true});pasos(A,1);
  assert(n===4?A.balon.vx< -130:A.balon.vx>140,'pase o autopase');
  A=partida(n);A.p[0].x=132;A.p[0].y=105;
  pasos(A,6,{a:true});assert(A.p[0].cd>.6&&A.balon.ultimo.i===0);
  pasos(A,10,{a:true});assert.equal(A.p[0].entrada,0);
  A=partida(n);A.p[0].x=142;A.p[0].y=105;
  pasos(A,5,{x:1});assert(A.balon.vx>80,'conducir solo con la palanca');
  A=partida(n);A.t=55;
  Object.assign(A.balon,{x:300,y:105,vx:220});
  pasos(A,1);
  assert.deepEqual(A.p.map(q=>q.puntos),n===4?[1,1,0,0]:[1,0]);
  pasos(A,71);assert(A.balon.vx>0,'saca quien recibió el gol');
  pasos(A,240);assert(A.fin);assert.equal(A.p[0].puntos,1);
  A=partida(n);
  Object.assign(A.balon,{x:300,y:61,vx:230});pasos(A,2);
  assert(A.balon.vx<0&&A.p[0].puntos===0,'fuera de la portería');
  // El saco de jugadores de la esquina se abre por el hueco libre.
  for(const sx of [1,-1])for(const sy of [1,-1]){
    A=partida(n);
    const x=sx>0?19:301,y=sy>0?34:176;
    Object.assign(A.balon,{x,y});
    A.p.forEach((q,i)=>{q.x=x+sx*(4+i%2*20);q.y=y+sy*(7+(i>>1)*20);});
    let salio=false;
    for(let j=0;j<60;j++){
      A.avanzar(dt,A.p.map(()=>({x:-sx,y:-sy})));
      if(R.dist(A.balon,{x,y})>31){salio=true;break;}
    }
    assert(salio,'atrapado en el rincón');
  }
  let izq=0,der=0,empates=0,goles=0,secos=0,peor=0;
  const cantidad=+process.env.PRUEBA_FUTBOL||15;
  for(let i=0;i<cantidad;i++){
    A=partida(n,true,i*134147+453,i%3);
    let atasco=0;
    for(let j=0;j<3600;j++){
      A.avanzar(dt,[]);
      const b=A.balon;
      assert(b.x>=10&&b.x<=310&&b.y>=34&&b.y<=176,'balón fuera');
      atasco=(b.x<43||b.x>277)&&(b.y<57||b.y>153)?atasco+1:0;
      peor=Math.max(peor,atasco);
      for(const q of A.p){
        assert(q.x>=22&&q.x<=298&&q.y>=41&&q.y<=169);
        for(let l=0;l<q.i;l++)assert(R.dist(q,A.p[l])>19.15,'traspaso de cuerpos');
      }
    }
    assert(A.fin&&!A.doble);
    const a=A.p[0].puntos,b=A.p[n-1].puntos;
    if(n===4)assert(A.p[1].puntos===a&&A.p[2].puntos===b);
    if(a>b)izq++;else if(b>a)der++;else empates++;
    goles+=a+b;if(a+b===0)secos++;
  }
  assert(peor<120,'rincón durante más de dos segundos');
  console.log('Fútbol',n,{cantidad,izq,der,empates,goles,secos,peor});
}
