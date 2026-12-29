// node tools/prueba-fiesta-tv.js · mismo JS que carga el paquete firmado.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
global.K={games:{}};
const root=path.resolve(__dirname,'..');
for (const id of ['PincelTV','fiesta-pixel-reparto','fiesta-arcade','fiesta-arcade-juegos',
  'fiesta-arcade-mina','fiesta-arcade-pista','fiesta-arcade-paisajes','Idiomas','Ruta','Salon']){
  const file=path.join(root,id.startsWith('fiesta-')?'':'apple/TV/Motor',id+'.js');
  vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file});
}
const {lista}=K.games.FZ_ARCADE, T=RutaTV, S=SalonTV;
assert.equal(lista.length,35);
for(const x of lista){
  const es=IdiomasTV.ficha(x,false),en=IdiomasTV.ficha(x,true);
  assert.equal(es.nombre,x.n);assert.notEqual(es.nombre,en.nombre);
  assert.ok(en.descripcion.length>20&&en.control.length>5);
}
const catalogo=lista.filter(f=>f.modo==='todos'&&f.max===4).map(f=>f.id);
const personajes=['neko','kappa','tengu','hakuryu'];
for(let seed=0;seed<320;seed++){
  const s=T.nueva(personajes,1+seed%4,seed);
  let lanzamientos=0,acciones=0;
  while(s.fase!=='final'&&acciones++<400){
    assert(T.valida(JSON.parse(JSON.stringify(s)),personajes,catalogo));
    switch(s.fase){
      case 'dado':T.tirar(s);lanzamientos++;break;
      case 'paso':T.avanzar(s);break;
      case 'cobro':T.siguiente(s,catalogo);break;
      case 'templo':case 'atajo':T.elegir(s,acciones%3!==0);break;
      case 'juego':T.premio(s,[3,3,1,0]);break;
      default:assert.fail('Fase inesperada');
    }
  }
  assert.equal(s.fase,'final');assert.equal(lanzamientos,20);
  assert.equal(new Set(s.historial).size,5);
  assert(T.lideres(s).length>0);
}
let estado, mandos=1;
const pulso=(i=-1,x=0,y=0,a=false,b=false,n=1)=>{
  const entrada=Array.from({length:4},(_,j)=>j<mandos?(j===i?[x,y,Number(a)]:[0,0,0]):[]);
  estado=S.avanzar(n,entrada,b);
};
const paso=(x=0,y=0,a=1,i=0)=>{pulso(i,x,y,a);pulso();};
const atras=()=>{pulso(-1,0,0,0,true);pulso();};
const ver=p=>assert.equal(estado.pagina,p);
function arrancar(idioma,datos){
  S.arrancar(idioma,datos,false);pulso();ver('inicio');
  assert.equal(estado.pixels.length,448*252);
  assert(estado.pixels.every(p=>(p>>>24)===255));
}
arrancar('es','{');
paso(0,-1,0);paso();ver('opciones');
paso();assert.equal(JSON.parse(S.guardar()).ingles,true);
paso(0,-1,0);paso();ver('ajuste');
paso(1,0,0);assert.equal(estado.margen,1);atras();assert.equal(estado.margen,0);
paso();paso(1,0,0);paso();atras();ver('inicio');
arrancar('es',S.guardar());assert.equal(estado.margen,1);
assert.equal(JSON.parse(S.guardar()).ingles,true);
for(mandos=1;mandos<=4;mandos++){
  arrancar('en','');paso();ver('tour');paso();ver('elegir');
  for(let i=0;i<mandos;i++)paso(0,0,1,i);
  ver('tablero');const datos=S.guardar();
  assert.equal(JSON.parse(datos).ruta.humanos,mandos);
  S.pausar();pulso();ver('pausa');paso();ver('tablero');
  arrancar('en',datos);paso();ver('tablero');
  let ficha=JSON.parse(datos).ruta;
  ficha.p[0]={pos:8,monedas:11,sellos:0};ficha.fase='templo';ficha.pasos=2;
  arrancar('es',JSON.stringify({ruta:ficha}));paso();paso();ver('tablero');
  const compra=JSON.parse(S.guardar()).ruta;
  assert.deepEqual(compra.p[0],{pos:8,monedas:1,sellos:1});assert.equal(compra.pasos,2);
  arrancar('es',S.guardar());paso();ver('tablero');
  ficha.turno=3;ficha.fase='juego';ficha.juego='cuatro';ficha.historial=['cuatro'];
  arrancar('en',JSON.stringify({ruta:ficha}));paso();ver('instrucciones');paso();ver('cuenta');
  for(let i=0;i<31;i++)pulso(-1,0,0,0,false,6);
  ver('jugar');mandos--;pulso();ver('pausa');mandos++;paso();ver('jugar');
  atras();ver('pausa');paso(0,1,0);paso();ver('inicio');
}
// Recorrer el catálogo desde el menú, con dos traduciones y con pausa.
mandos=1;
for(let index=0;index<lista.length;index++){
  arrancar(index%2?'en':'es','');
  paso(0,1,0);paso();ver('salon');
  for(let j=0;j<Math.floor(index/5);j++)paso(0,1,0);
  for(let j=0;j<index%5;j++)paso(1,0,0);
  assert.equal(estado.id,lista[index].id);
  paso();paso();ver('instrucciones');paso();ver('cuenta');
  for(let i=0;i<34;i++)pulso(-1,0,0,0,false,6);
  ver('jugar');atras();ver('pausa');paso();ver('jugar');
  if(!index){
    for(let i=0;i<380&&estado.pagina==='jugar';i++)pulso(0,i%2?1:-1,0,0,false,6);
    ver('resultado');
    for(let j=0;j<9;j++)pulso(-1,0,0,0,false,6);
    paso();ver('salon');
  }
}
console.log('Fiesta Japón · 320 rutas, 6400 turnos, 35 cartuchos desde el menú, 1 a 4 mandos, pausa, compra, idioma y ajuste verificados.');
