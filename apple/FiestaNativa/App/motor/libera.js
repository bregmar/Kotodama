// 0 malla, 1 copias, 2 textura, 3 lienzo o imagen, 4 matrices de reposo.
// No mover la cola entera por cada pieza del escenario que sale. Hay tres
// cubos para no liberar nada que aún se esté pintando, y una entrega al motor.
var LIBERA=(()=>{
  const cola=[[],[],[]];
  let n=0;
  const ya=(k,id)=>{cola[n].push(k,id)};
  const FR=globalThis.FinalizationRegistry?new FinalizationRegistry(x=>ya(x[0],x[1])):null;
  return {
    mira:(o,k,id)=>{if(FR)FR.register(o,[k,id],o)},
    fin:(o,k,id)=>{if(FR)FR.unregister(o);ya(k,id)},
    ya,
    cuadro(){
      n=(n+1)%3;
      const lote=cola[n];
      if(!lote.length||!globalThis.nSuelta)return;
      // Intercambiar antes de entrar a Swift para que una baja nueva espere tres cuadros.
      cola[n]=[];
      nSuelta(lote);
    }
  };
})();
