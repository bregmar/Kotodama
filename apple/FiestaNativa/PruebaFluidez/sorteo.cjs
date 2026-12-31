'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const d=path.resolve(process.argv[2]),leer=f=>fs.readFileSync(path.join(d,f+'.js'),'utf8');
const almacen={kFzLastPick:'g:matcha',kFzArcadeVistos:'["astros"]'};
global.window=global;global.localStorage={getItem:k=>almacen[k],setItem:(k,v)=>almacen[k]=v};
const G={FZ_BOARDS:[{id:'shibuya'},{id:'fuji'}]};
global.K={games:G,state:{profiles:{a:{}}}};
const juego=leer('fiesta'),base=path.resolve(__dirname,'../Exportar');
const reinicia=()=>new Function(fs.readFileSync(path.join(base,'sorteo.js'),'utf8'))();
reinicia();
const X=G.FZ_SORTEO;
for(const f of ['coleccion','fiesta-arcade','fiesta-arcade-juegos','fiesta-pixel'])require(path.join(d,f+'.js'));
assert.equal(X.abiertos().size,0);assert(!X.habilitado());
const S={st:{},pl:[{kind:'human',pid:'a'},...Array.from({length:3},()=>({kind:'cpu'}))],round:3,bi:0};
G._fz=()=>S;
G.FZ_ESTAMPAS.terminar({...S,test:true});assert(!X.habilitado());
G.FZ_ESTAMPAS.terminar(S);assert(X.habilitado());assert(!X.opcion());
const attrs={},b={classList:{toggle(){}},getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,querySelector:()=>({})};
X.conectar(b,()=>{});b.onclick();assert(X.opcion());b.onclick();assert(!X.opcion());
const op=Array.from({length:10},(_,i)=>({t:'g',id:'g:'+i,k:String(i),M:{n:'Juego '+i}}));
let semilla=8573;
const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
assert.equal(X.preparar([],null),null);
for(let n=1;n<=10;n++){
  const {cartas,sale,nuevo}=X.preparar(op.slice(0,n),null,azar);
  assert(nuevo&&cartas.includes(sale));assert.equal(cartas.length,Math.min(5,n));
}
X.recordar(op.slice(0,6).map(x=>x.id));
const conteo=[0,0,0,0,0];
for(let i=0;i<50000;i++){
  const {cartas,sale}=X.preparar(op,'g:0',azar);
  assert(!cartas.includes(op[0]));assert.equal(new Set(cartas).size,5);
  assert([1,2].includes(cartas.filter(f=>!X.abiertos().has(f.id)).length));
  conteo[cartas.indexOf(sale)]++;
}
assert(conteo.every(n=>n>9550&&n<10450));
X.recordar(['d:filo']);assert(!X.abiertos().has('s:filo'));
G.FZ_ARCADE.jugar=async(s,id,indices)=>{
  assert.deepEqual(indices,[2,0,3,1]);return {orden:indices,puntos:[2,2,1,1]};
};
assert(!X.arcade(S,'todos',4).length);
S.mezclaTV=true;
assert(X.arcade(S,'equipos',4).some(f=>f.k==='dupla'));
assert(!X.arcade(S,'equipos',3).length);
assert(!X.arcade(S,'todos',4).some(f=>f.k==='futbol'));
assert(X.arcade(S,'duelo',2).some(f=>f.k==='futbol'));
assert(!X.arcade({...S,test:true},'todos',4).length);
async function prueba(){
  // Usar la revelación real con reloj manual. Se cierra sin guardar si se sale antes.
  let t=0,texto='',retirado=false;
  const tarjetas=op.slice(0,5).map(()=>({classList:{add(){},remove(){}}}));
  const args={G,S,ovl:h=>{texto=h;return {remove(){retirado=true;}};},esc:x=>x,
    calmMini:()=>false,sleep:async()=>{},leer:async()=>{},sfx:{fan(){},go(){}},
    performance:{now:()=>t},requestAnimationFrame:f=>{t+=50;f();},tone(){},$:()=>({}),$$:()=>tarjetas};
  const crear=()=>new Function(...Object.keys(args),fs.readFileSync(path.join(base,'revelacion.js'),'utf8')+';return giroTV')(...Object.values(args));
  const lote=X.preparar(op.slice(5),null,azar);
  lote.sale=lote.cartas.find(f=>f.id!=='g:5');lote.nuevo=true;
  const girar=crear();
  await girar(lote,true);assert(!X.abiertos().has(lote.sale.id));
  await girar(lote);assert(retirado);assert(X.abiertos().has(lote.sale.id));
  assert(!texto.includes(lote.sale.M.n));assert.equal((texto.match(/kt-duda/g)||[]).length,4);
  const rival=lote.cartas.find(f=>!X.abiertos().has(f.id));
  assert(rival);reinicia();assert(G.FZ_SORTEO.abiertos().has(lote.sale.id));
  assert(!G.FZ_SORTEO.abiertos().has(rival.id));
  let cobros=0;
  S.bi=1;S.pl.forEach(p=>Object.assign(p,{f:0,sx:{mini1:0,miniF:0,miniL:0}}));
  const A={S,hud(){},human:i=>i===0,banner:async()=>{},esc:x=>x};
  const E={music:{zona(){}},repartirEmpates(){},premiosGrupo:()=>[9,3,1,0],premioEquipo:()=>9,guardarPodio(){cobros++;}};
  for(let i=0;i<2;i++)await G.FZ_PIXEL.partida(A,E,null,{id:'dupla',modo:'equipos'},[[2,0],[3,1]]);
  assert.deepEqual(S.pl.map(p=>p.f),[9,0,9,0]);assert.equal(cobros,1);
  assert(!S.mec?.pixel);
  assert(juego.includes('mezclaTV:!!s.mezclaTV'));assert(juego.includes('res?!!res.mezclaTV'));
  console.log('Sorteos · 50 000 giros por posición',conteo,'· estampa, álbum, mando, mezcla y cobro único correctos');
}
prueba().catch(e=>{console.error(e);process.exitCode=1});
