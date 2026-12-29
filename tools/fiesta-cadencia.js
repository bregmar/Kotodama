const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('fiesta.js','utf8'),documento={},ventana={};
const orden=[],almacen={};
const G={FZ_ALBUM:{soltar(){orden.push('album');}}};
const Stage=new Function('localStorage','G','document','window','return class {\n'+src.slice(src.indexOf('  aligerar(motivo)'),src.indexOf('  cerrarRetratos()'))+'}')(almacen,G,documento,ventana);
let reloj=1000;
const tablero={},sol={shadow:{mapSize:{x:1536,setScalar(n){this.x=n;}},map:{dispose(){orden.push('sombra');}}}};
const st=Object.assign(new Stage(),{movil:true,r:{info:{memory:{}},domElement:{width:1536,height:1024}},
  retiros:new Map(),s:tablero,soles:new Map([[tablero,sol]]),lk:{reposo(){orden.push('post');}},
  toma:{soltar(){orden.push('clip');}},cerrarRetratos(){orden.push('podio');},resize(){orden.push('ajuste');}});
function simular(n,dt){for(let j=0;j<n;j++)st.cadencia(reloj+=dt);}
const s={round:6,bi:3,board:tablero};
simular(10,17);simular(95,51);simular(75,16);
st.margen(s,'tablero');assert(!st.ahorro);
simular(150,45);documento.hidden=true;simular(1,66);documento.hidden=false;
assert(!st.rendimiento.lentas);
st.s={};simular(200,56);st.margen(s,'previa');assert(!st.ahorro);
st.s=tablero;simular(151,52);st.margen(s,'regreso');
assert.equal(st.motivo,'ritmo');assert.equal(st.toma,null);
assert(!st.aligerar('pausa'));assert.equal(sol.shadow.map,null);
assert.equal(sol.shadow.mapSize.x,1024);
assert.deepEqual(orden,['post','clip','album','podio','sombra','ajuste']);
console.log('Medición estable, pausa, regreso y liberación única de seis recursos.');
const lento=Object.assign(new Stage(),{s:{}});
function avanzar(n,dt){for(let j=0;j<n;j++)lento.cadencia(reloj+=dt);}
avanzar(1,16);avanzar(3,245);avanzar(1,1300);
avanzar(3,300);ventana.kPause={paused:true};avanzar(7,210);
ventana.kPause.paused=false;avanzar(3,210);
assert(!lento.rendimiento.pendiente);
avanzar(1,240);assert(lento.rendimiento.pendiente);
console.log('Cuatro tirones consecutivos activan la protección. Una pausa los separa.');
