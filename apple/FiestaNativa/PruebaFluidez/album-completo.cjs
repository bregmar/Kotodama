// Recorrer el catálogo real cargado por el repaso de Hermes. Sin simular
// los resultados, se comprueba qué juegos se pueden revelar en la tele.
module.exports=function(G,fuente){
  const assert=require('node:assert/strict');
  const fragmento=fuente.slice(fuente.indexOf('const testReg ='),fuente.indexOf('const miniPick ='));
  const lista=new Function('G','MINI',fragmento+'return miniList()')(G,G.FZ_MINI);
  const datos=new Map(),almacen={getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v)};
  const inicio=fuente.indexOf('// Minijuegos de la casa.');
  assert(inicio>=0);
  const modulo=fuente.slice(inicio,fuente.indexOf('const G = K.games = K.games || {}; const AR =',inicio));
  function cargar(){
    new Function('K','localStorage',modulo)({games:G},almacen);
    return G.FZ_SORTEO;
  }
  let semilla=432;
  const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
  const grupos=['g','d','s','e-2v2','e-3v1','e-2v1','a-todos','a-duelo','a-equipos'];
  const partidas=[];
  for(let i=0;i<100;i++){
    datos.clear();let X=cargar(),n=0;
    for(const modo of grupos){
      const [t,m]=modo.split('-');
      const lote=lista.filter(x=>x.t===t&&(t==='a'?x.M.arc.modo===m&&[2,3,4].some(n=>n>=x.M.arc.min&&n<=x.M.arc.max):
        t!=='e'||G.FZ_EQ.keysFor(m).includes(x.k))).map(x=>({...x,id:t+':'+x.k}));
      assert(lote.length,modo);
      let racha=0;
      while(lote.some(f=>!X.abiertos().has(f.id))){
        const giro=X.preparar(lote,null,azar,modo);
        assert(giro.cartas.some(f=>!X.abiertos().has(f.id)));
        assert(giro.cartas.includes(giro.sale));
        racha=giro.nuevo?0:racha+1;
        assert(racha<=4);
        X.confirmar(giro);n++;
        if(n%37===0)X=cargar();
      }
    }
    assert.equal(X.abiertos().size,lista.length);
    partidas.push(n);
  }
  console.log('Álbum real ·',lista.length,'juegos · 100 colecciones completas · giros por colección',Math.min(...partidas),'a',Math.max(...partidas));
};
