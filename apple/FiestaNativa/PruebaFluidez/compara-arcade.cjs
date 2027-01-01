// node --expose-gc compara-arcade.cjs /ruta/al/juego/exportado
// Una sola exportación por proceso. Medir la lógica sin dibujar ni reproducir audio.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const carpeta=path.resolve(process.argv[2]);
assert(global.gc,'Se necesita --expose-gc');
global.K={games:{}};
global.window=global;
global.document={};
for(const nombre of ['fiesta-arcade','fiesta-arcade-juegos','fiesta-arcade-pista','fiesta-arcade-mina','pistas']){
  const ruta=path.join(carpeta,nombre+'.js');
  if(nombre!=='pistas'||fs.existsSync(ruta))require(ruta);
}
const arcade=K.games.FZ_ARCADE;
const muestras=new Float64Array(350000), memoria=[];
let partidas=0,cuadros=0;
for(let ronda=1;ronda<=5;ronda++){
  for(const ficha of arcade.lista){
    const jugadores=Array.from({length:ficha.max},()=>({kind:'cpu',lvl:0}));
    const juego=arcade.simular(ficha.id,jugadores,815+ronda);
    for(let i=0;!juego.fin&&i<60*(ficha.segs+5);i++){
      const t=performance.now();
      juego.avanzar(1/60,[]);
      // Las primeras dos pasadas calientan el motor de Node.
      if(ronda>2)muestras[cuadros++]=performance.now()-t;
    }
    assert(juego.fin,ficha.id);
    if(ronda>2)partidas++;
  }
  global.gc();
  memoria.push(Math.round(process.memoryUsage().heapUsed/1024));
}
assert(cuadros>0&&cuadros<=muestras.length);
const tiempos=muestras.subarray(0,cuadros).sort();
const medido=p=>+tiempos[Math.floor(cuadros*p)].toFixed(6);
console.log(JSON.stringify({partidas,cuadros,p50ms:medido(.5),p95ms:medido(.95),p99ms:medido(.99),memoriaKiB:memoria}));
