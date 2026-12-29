// node tools/fiesta-economia.js · Modelo emparejado, no reproduce una partida gráfica.
// Cuatro rivales de igual habilidad. Turnos normales, atajos, minijuegos, tienda y
// descuentos. No modela poderes, duelos ni premios individuales. Con --ruleta
// se comparan también los cuatro regalos de fichas. Los demás eventos se omiten.
'use strict';
const assert = require('node:assert/strict');
global.window=global;
global.document={addEventListener(){},createElement:()=>({getContext:()=>null})};
global.localStorage={};
global.K={games:{}};
require('../vendor/three.js');
const G=K.games;
for(const f of ['boards','scene','scene2','nara','shibuya','mecanica','noche','jizo','mapa']) require('../fiesta-'+f+'.js');
const E=G.FZ_ECONOMIA;
const precios=Object.entries(G.FZ_ITEMS).sort((a,b)=>a[1].cost-b[1].cost); // importes disponibles en el mostrador
const anterior=(s,id)=>id==='nara'?6:Math.min([20,25,30,35,40,45][s.bi]||20,s.rounds<=10?30:s.rounds<=15?35:45)-(s.fin5?5:0);
function serie(bi,rounds,nuevo,regalos=null,reparto=0,variantes=false,economia=E){
  const {id}=G.FZ_BOARDS[bi], nara=id==='nara';
  const {N,start,shrine}=G.FZ_LAYOUT[bi]();
  const distancia=metas=>{
    const d=N.map(()=>Infinity),q=metas.slice();
    metas.forEach(k=>d[k]=0);
    for(const k of q) N.forEach((v,j)=>{if(v.nx.includes(k)&&d[j]>d[k]+1){d[j]=d[k]+1;q.push(j)}});
    return d;
  };
  const meta=distancia([shrine]), tienda=distancia(N.flatMap((v,i)=>v.k==='senbei'?[i]:[]));
  const stats={saldo:0,sellos:0,cero:0,compras:0,riesgo:0,acumula:0,regalos:0,pedidos:0,pases:0,triples:0};
  const juegos=regalos?500:100;
  for(let partida=0;partida<juegos;partida++){
    let sem=14039+bi*139+partida;
    const azar=()=>((sem=Math.imul(1664525,sem)+1013904223>>>0)/4294967296);
    const pl=Array.from({length:4},()=>({pos:start,f:10,lan:0,sx:{mini1:0},senbei:false,items:[]}));
    if(nuevo) E.expreso({bi,rounds,pl});
    for(let r=1;r<=rounds;r++){
      const s={bi,rounds,pl,round:r,fin5:r>=rounds-4?{cheap:true}:null};
      const precio=nuevo?E.precio(s):anterior(s,id);
      const orden=[0,1,2,3];
      for(let j=3;j>0;j--){const a=Math.floor(azar()*(j+1));[orden[a],orden[j]]=[orden[j],orden[a]]}
      const equipo=azar()<.3;
      for(const [i,p] of pl.entries()){
        const tiro=()=>1+Math.floor(azar()*6);
        const dado=tiro(),segundo=tiro(),extra=segundo+tiro(),compra=azar()<.7;
        // En ambas ramas se consume la misma secuencia de dados y
        // regalos por puesto. Cambiar de ruta no cambia quién gana.
        const opciones=variantes ? economia.dados(s,p) : null;
        const lejos=opciones?.length===2 && (nara || meta[p.pos]>8);
        const pedido=variantes ? opciones[lejos?1:0] : reparto && E.reparto(s,p);
        const usar=pedido && reparto && (reparto===1 || (partida+Math.floor(r/4)+i)%2===0);
        if(usar){
          p.f-=pedido.coste; stats.pedidos++;
          assert(p.f>=precio);
          if(pedido.enlace)p.enlaceUsado=true;
          if(pedido.pase){
            assert(!p.paseUsado && p.sx.mini1>0 && pl.some(q=>q.lan>p.lan));
            p.paseUsado=true;stats.pases++;
          }
          if(pedido.nd===3){
            const caras=new Set([dado,segundo,extra-segundo]).size;
            p.f+=caras===1?10:caras===2?5:0;
            stats.triples++;
          } else if(dado===segundo)p.f+=5;
        }
        const pasos=dado+(p.items.pop()==='dado3'||(usar && pedido.nd===3)?extra:usar?segundo:0);
        for(let k=0;k<pasos;k++){
          const d=nara&&!p.senbei?tienda:meta;
          const nx=N[p.pos].nx.filter(j=>!N[j].tide||r%2===0);
          const saldo=p.f-(p.senbei?0:precio);
          const elegir=nx.filter(j=>!N[j].cost||N[j].cost<=saldo).sort((a,b)=>d[a]-d[b]);
          p.pos=elegir[0]??N[p.pos].nx[0];
          const v=N[p.pos];
          p.f-=v.cost||0;
          if(v.k==='senbei'&&!p.senbei&&p.f>=precio){p.senbei=true;p.f-=precio}
          if(p.pos===shrine&&(nara?p.senbei:p.f>=precio)){
            if(!nara)p.f-=precio;
            p.senbei=false;p.lan++;
          }
        }
        const t=N[p.pos].k;
        if(['start','jct','blue'].includes(t))p.f++;
        if(t==='red')p.f=Math.max(0,p.f-(s.fin5?2:3));
        if(t==='shop'&&compra){
          const reserva=p.senbei?0:precio;
          const gasto=nuevo?E.disponible(s,p):p.f-(p.f>precio+10?0:precio);
          const cuesta=precios.filter(([k,v])=>(!nuevo||k!=='azar')&&v.cost<=gasto).pop()?.[1].cost;
          if(cuesta){
            p.f-=cuesta;stats.compras++;
            if(p.f<reserva)stats.riesgo++;
          }
        }
        const premio=regalos?.porTurno ? regalos.sorteo(azar) : null;
        if(regalos && t==='evt'){
          const k=premio||regalos.sorteo(azar);
          const ingreso=(regalos.base[k.id]||0)*k.x;
          for(const q of (k.id==='fiesta'?pl:[p])){
            stats.regalos+=ingreso;
            q.f+=ingreso;
          }
        }
        assert(p.f>=0);
        if(orden[i]<(equipo?2:1))p.sx.mini1++;
        p.f+=(equipo?[7,7,0,0]:[9,3,1,0])[orden[i]];
      }
    }
    for(const p of pl){
      stats.saldo+=p.f;stats.sellos+=p.lan;
      if(p.lan===0)stats.cero++;
      if(p.f>=40)stats.acumula++;
    }
  }
  return stats;
}
// 100 partidas por combinación. Son las mismas semillas para ambos reglamentos.
// Las compras restan el coste. No se simula el uso de los artículos comprados.
// El expreso se usa en los dos primeros turnos. Las CPU sencillas pueden esperar.
console.log('Mapa, rondas, saldo medio, sellos medios, % sin sello, % con 40+ fichas, compras que gastan la reserva / reglas nuevas');
let riesgo=0,antes=0,despues=0;
G.FZ_BOARDS.forEach(({id},bi)=>{
  for(const n of [10,15,25]){
    const a=serie(bi,n,false),b=E?serie(bi,n,true):a;
    const dato=x=>[x.saldo/400,x.sellos/400,x.cero/4,x.acumula/4,x.riesgo].map(v=>+v.toFixed(2)).join(' ');
    console.log(id,n,dato(a),'/',dato(b));
    riesgo+=b.riesgo;
    if(n===10){
      antes+=a.cero;despues+=b.cero;
      assert(b.cero<=a.cero,id+' empeora la llegada al primer sello');
    }
    if(n===25 && ['kasuga','zojoji','shibuya'].includes(id)){
      assert(b.acumula < a.acumula,id+' no reduce saldos altos');
      assert(b.cero<=8,id+' deja más del 2 % de jugadores sin sello');
    }
  }
});
assert.equal(riesgo,0);
assert(despues < antes);
console.log('Sin sello en 10 rondas (de 4000 jugadores):',antes,despues);
const k=id=>G.FZ_BOARDS.findIndex(b=>b.id===id);
const s={bi:k('shibuya'),rounds:10,pl:[{items:[]},{hc:1,items:['dado2','azar']}]};
assert(E.expreso(s));
assert.deepEqual(s.pl.map(p=>p.items),[['dado3','dado3'],['dado3','azar','dado3']]);
assert.equal(E.expreso({...s,rounds:15}),false);
assert.equal(E.expreso({...s,bi:k('nara')}),false);
assert.equal(E.reserva({bi:k('nara')},{f:10,senbei:true}),0);
assert.equal(E.disponible({bi:k('nara')},{f:10,senbei:true}),4);
assert.equal(E.disponible({bi:k('nara')},{f:10}),4);
assert.equal(E.precio({...s,fin5:{cheap:true}}),15);
assert.equal(E.precio({...s,rounds:25}),30);
for(let bi=0;bi<G.FZ_BOARDS.length;bi++) for (const rounds of [10,15,20,25]) {
  const precio=E.precio({bi,rounds});
  assert(precio>0);
  for(let f=0;f<=120;f++){
    const libre=E.disponible({bi,rounds},{f});
    assert.equal(libre,Math.max(0,f-precio));
  }
}

// Comparación opcional con las mismas semillas de salida. La duración y los
// importes del resto de la economía no cambian. El sorteo usa la anchura
// angular de los sectores, sin simular el pulso de quien frena la ruleta.
if(process.argv.includes('--paradas')||process.argv.includes('--ruleta')||process.argv.includes('--reparto')||process.argv.includes('--variantes')){
  require('../fiesta-ruleta.js');
  const segmentos=G.FZ_RULETA.SEG, total=segmentos.reduce((a,s)=>a+s.w,0);
  function sorteo(azar){
    for(let j=0;j<4;j++){
      let indice=azar()*total;
      const id=segmentos.find(g=>(indice-=g.w)<0).k;
      if(id!=='doble')return {id,x:2**j};
    }
    return {id:'lluvia',x:1};
  }
  if(process.argv.includes('--paradas')){
    // Mismas tiradas, mismos premios de ruleta y misma preferencia de compra.
    // Para comparar con 3.2 se desactivan solo las dos ofertas nuevas.
    const base={...E,parada:()=>null};
    for(const id of ['nara','shibuya'])for(const n of [15,25]){
      const muestras=2000;
      for(const acepta of [0,.5,1]){
        const filas=[base,E].map(tabla=>serie(k(id),n,true,{sorteo,base:E.ruleta,porTurno:true},acepta,true,tabla));
        const [a,b]=filas;
        for(const f of filas)assert.equal(f.riesgo,0);
        if(!acepta)assert.deepEqual(a,b);
        if(n===25&&acepta)assert(b.acumula<a.acumula);
        assert(b.cero<=a.cero+4);
        const resumen=f=>[f.acumula*100,f.saldo,f.sellos,f.cero*100,f.pedidos].map(v=>+(v/muestras).toFixed(2)).join(' ');
        console.log('Paradas',id,n,acepta,resumen(a),'/',resumen(b));
      }
    }
  }
  if(process.argv.includes('--reparto')){
    // Límite del modelo. Los artículos de tienda se contabilizan como gasto,
    // sin simular su uso ni la ocupación de la bolsa. El reparto es inmediato.
    for (const n of [10,15,25]) {
      const filas=[0,.5,1].map(tasa=>{
        const suma={saldo:0,sellos:0,cero:0,acumula:0,pedidos:0};
        for(const [bi,b] of G.FZ_BOARDS.entries()){
          const datos=serie(bi,n,true,{sorteo,base:E.ruleta,porTurno:true},tasa);
          for(const k of Object.keys(suma))suma[k]+=datos[k];
          if(n===25)console.log(b.id,tasa,datos.saldo/2000,datos.acumula/20,datos.pedidos/2000);
        }
        for (const k of Object.keys(suma))
          suma[k]=+(suma[k]*(['cero','acumula'].includes(k)?100:1)/(2000*G.FZ_BOARDS.length)).toFixed(4);
        return suma;
      });
      console.log('Reparto',n,JSON.stringify(filas));
      if(n===10)assert.deepEqual(filas[0],filas[2]);
      else for(const f of filas.slice(1)){
        assert(f.acumula<filas[0].acumula);
        assert(f.cero<=filas[0].cero+.25);
      }
    }
  }
  if(process.argv.includes('--variantes')){
    // Se acepta el reparto siempre que se ofrece. A más de ocho pasos
    // se prefiere el triple. Se mantiene la misma tirada para cada dado.
    const totalJugadores=G.FZ_BOARDS.length*500*4;
    for(const n of [10,15,25]){
      const [antes,despues]=[false,true].map(activar=>{
        const suma={saldo:0,sellos:0,cero:0,acumula:0,pases:0,triples:0};
        for(const bi of G.FZ_BOARDS.keys()){
          const fila=serie(bi,n,true,{sorteo,base:E.ruleta,porTurno:true},1,activar);
          for(const k of Object.keys(suma))suma[k]+=fila[k];
        }
        for(const k of ['saldo','sellos','cero','acumula']){
          suma[k]=+(suma[k]*(['cero','acumula'].includes(k)?100:1)/totalJugadores).toFixed(4);
        }
        return suma;
      });
      console.log('Variantes',n,JSON.stringify({antes,despues}));
      assert(despues.cero<=antes.cero+.10);
      assert(despues.acumula<=antes.acumula+.10);
      assert(despues.pases>0);
      if(n===25)assert(despues.triples>0);
    }
  }
  if(!process.argv.includes('--ruleta')) return;
  const anteriores={lluvia:6,gran:15,fiesta:3,postal:5};
  for(const n of [10,15,25]){
    const cambio=[anteriores,E.ruleta].map(base=>{
      const suma={regalos:0,saldo:0,acumula:0,cero:0,sellos:0};
      for(let bi=0;bi<G.FZ_BOARDS.length;bi++){
        const datos=serie(bi,n,true,{sorteo,base});
        for(const k of Object.keys(suma))suma[k]+=datos[k];
      }
      const participantes=G.FZ_BOARDS.length*500*4;
      for(const k of Object.keys(suma)){
        const porcentaje=k==='acumula'||k==='cero';
        suma[k]=+(suma[k]*(porcentaje?100:1)/participantes).toFixed(3);
      }
      return suma;
    });
    console.log('Ruleta',n,JSON.stringify(cambio));
    assert(cambio[1].regalos<cambio[0].regalos);
    assert(cambio[1].cero-cambio[0].cero<1,'Más de un punto de aumento sin sello');
  }
}
