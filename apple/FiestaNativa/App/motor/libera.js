// 0 malla, 1 copias, 2 textura, 3 lienzo o imagen, 4 matrices de reposo.
// No mover la cola entera por cada pieza del escenario que sale. Hay tres
// cubos para no liberar nada que aún se esté pintando, y una entrega al motor.
var LIBERA=(()=>{
  const cola=[[],[],[]];
  let n=0;
  // Una textura puede volver por otra malla antes de que pasen tres
  // pulsos. Su retirada antigua nunca debe borrar la nueva versión.
  const bajas=new Map();
  const ya=(k,id)=>{
    if(k===2){
      if(bajas.has(id))return;
      bajas.set(id,cola[n]);
    }
    cola[n].push(k,id);
  };
  const FR=globalThis.FinalizationRegistry?new FinalizationRegistry(x=>ya(x[0],x[1])):null;
  return {
    mira:(o,k,id)=>{if(FR)FR.register(o,[k,id],o)},
    fin:(o,k,id)=>{if(FR)FR.unregister(o);ya(k,id)},
    ya,
    reutiliza(id){bajas.delete(id)},
    cuadro(){
      n=(n+1)%3;
      const lote=cola[n];
      if(!lote.length||!globalThis.nSuelta)return;
      // Intercambiar antes de entrar a Swift para que una baja nueva espere tres cuadros.
      cola[n]=[];
      let fin=0;
      for(let i=0;i<lote.length;i+=2){
        const k=lote[i],id=lote[i+1];
        if(k===2){
          if(bajas.get(id)!==lote)continue;
          bajas.delete(id);
        }
        lote[fin++]=k;lote[fin++]=id;
      }
      lote.length=fin;
      if(fin)nSuelta(lote);
    }
  };
})();
