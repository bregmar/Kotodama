// Ejecutar en la raíz con node tools/fiesta-mundo-pixel.js
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const leer=n=>fs.readFileSync(n,'utf8');
const s={st:{orbOn:true},bi:0,rounds:25,round:13,mec:{cuentos:{dias:{tinta:10}}},
  pl:Array.from({length:4},(_,i)=>({name:'P'+i,f:10,sx:{miniF:0,mini1:0,miniL:0}}))};
const G={_fz:()=>s,FZ_BOARDS:[{id:'shibuya'},{id:'fuji'}]};
const almacen={};
for(const nombre of ['reparto','ciudad','']){
  const archivo='fiesta-pixel'+(nombre?'-'+nombre:'')+'.js';
  new Function('K','localStorage',leer(archivo))({games:G},almacen);
}
const F=G.FZ_PIXEL;
assert.equal(F.reparto.length,23);
assert.equal(new Set(F.reparto).size,23);
assert(!F.inicio({...s,bi:1}));
assert(!F.inicio({...s,test:true}));
assert(!F.inicio({...s,pl:[s.pl[0]]}));
almacen.kFzPixel='0';assert(!F.inicio(s));delete almacen.kFzPixel;
for(const n of [5,10,15,20,25,30,40])for(let t=0;t<=n;t++){
  const [a,b]=F.agenda(n,t);
  assert(a>=2&&a<b&&b<=n&&!(a<=t&&t<=b));
  if(n>=10)assert(b<n);
}
assert(!F.agenda(2));
const p=F.inicio(s);
assert.equal(p.hasta-p.desde+1,6);
for(let j=1;j<=s.rounds;j++){
  s.round=j;
  assert.equal(F.activo(s),j>=p.desde&&j<=p.hasta);
}
s.round=p.desde;
s.mec.cuentos.sumi={};assert(!F.activo(s));
s.mec.cuentos.sumi.fin=true;assert(F.activo(s));
const guardado=JSON.parse(JSON.stringify(s));
assert.deepEqual(F.inicio(guardado),p);
assert.equal(F.disponibles(s).length,0);
const base=leer('fiesta.js');
const reparto=new Function('G',base.slice(base.indexOf('const PJ = {'),base.indexOf('const PJ_READY ='))+';return Object.keys(PJ);')({});
assert.deepEqual([...F.reparto].sort(),[...reparto,'abuelo','mono','shafu','tanuki','yukata'].sort());
const E=new Function('S',base.slice(base.indexOf('const premiosGrupo ='),base.indexOf('const bolsaGrupo ='))+
   ';return {premiosGrupo,repartirEmpates,multiplicadorMini,premioEquipo}')(s);
const crear=(id,modo,min,max)=>({id,modo,min,max});
const lista=[crear('cuatro','todos',4,4),crear('parejas','equipos',4,4),crear('palas','duelo',2,2),crear('astros','todos',2,4)];
assert(!F.puestos(lista[0],{orden:[1,1],puntos:[1,2]},[1,2],E));
assert(!F.puestos(lista[0],{orden:[2,1],puntos:[NaN,2]},[1,2],E));
const indices=[3,1,2,0];
const tabla=(m,puntos)=>F.puestos(m,{orden:indices,puntos},indices,E).ganancias;
assert.deepEqual(tabla(lista[0],[8,8,5,3]),[6,6,1,0]);
assert.deepEqual(tabla(lista[1],[5,5,5,5]),[2,2,2,2]);
s.fin5={dbl:true};
assert.deepEqual(tabla(lista[1],[9,9,1,1]),[14,14,0,0]);
delete s.fin5;
let visitas=0,autosaves=0;
E.guardarPodio=()=>autosaves++;E.music={zona(){}};
G.FZ_ARCADE={lista,jugar:async(s,id,orden)=>{
  visitas++;
  assert(!s.st.orbOn);
  return id==='palas'?{orden:[...orden].reverse(),puntos:[1,3]}:
    {orden,puntos:id==='parejas'?[4,4,2,2]:[9,8,7,5]};
}};
assert.equal(F.disponibles(s).length,3);
assert.equal(F.disponibles(s,true).length,1);
s.pl[1].dev={};assert(!F.disponibles(s).length);delete s.pl[1].dev;
const A={S:s,human:()=>false,banner:async()=>{},esc:x=>x,hud(){}};
(async()=>{
  await F.partida(A,E);await F.partida(A,E);
  assert(s.st.orbOn);assert.equal(visitas,1);assert.equal(autosaves,1);
  assert.deepEqual(s.pl.map(q=>q.f),[19,13,11,10]);
  s.round++;
  await F.partida(A,E);
  assert.equal(autosaves,2);
  assert.equal(s.pl.reduce((a,q)=>a+q.sx.miniF,0),27);
  const duelo=await F.partida(A,E,[3,1]);
  assert.deepEqual([...duelo],[1,0]);assert.deepEqual(duelo.sc,[3,1]);
  assert.equal(autosaves,2);
  assert.deepEqual(p.visitas,['cuatro','parejas','palas']);
  assert.equal(F.opciones(s)[0].id,'astros');
  console.log('Shibuya · fechas, guardado, aislamiento, equipos, empates y premios correctos');
})().catch(e=>{console.error(e);process.exitCode=1;});
