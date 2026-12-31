// Memoria: cuando el juego desecha una malla, una textura o un lienzo, la app suelta su copia nativa.
// 0 malla, 1 copias, 2 textura, 3 lienzo o imagen. nada se suelta en el mismo cuadro en que se desechó.
var LIBERA=(()=>{ const cola=[]; let n=0; const FR=globalThis.FinalizationRegistry?new FinalizationRegistry(x=>cola.push([x[0],x[1],n+3])):null;
  return {mira:(o,k,id)=>FR&&FR.register(o,[k,id]), ya:(k,id)=>cola.push([k,id,n+3]), cuadro:()=>{n++;if(!cola.length||!globalThis.nSuelta)return;const L=[];while(cola.length&&cola[0][2]<=n){const x=cola.shift();L.push(x[0],x[1])}if(L.length)nSuelta(L)}} })();
