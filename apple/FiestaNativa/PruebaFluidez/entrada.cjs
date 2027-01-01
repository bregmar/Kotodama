// Usa el pintor de producción con reloj artificial y el esqueleto de Tanuki.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const d=path.resolve(process.argv[2]),leer=f=>fs.readFileSync(path.join(d,f+'.js'),'utf8');
global.window=global;global.K={games:{}};global.localStorage={};
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>ctx)});
global.document={createElement:()=>({getContext:()=>ctx})};
global.matchMedia=()=>({matches:false});
require(path.join(d,'three.js'));
require(path.join(d,'tanuki-host.js'));
const src=leer('dibujo');
let ms=0,cuentas=0,prog=0;
const a={THREE,LIBERA:{mira(){}},aF32:a=>a?.array,nReloj:()=>ms,nDi:console.log,
  nGeo:()=>{ms+=3;cuentas++},nTex:()=>{ms++;},nProg:()=>{ms+=4;prog++;return true}};
const preparar=new Function(...Object.keys(a),leer('glsl')+'\n'+leer('estandar')+'\n'+
  src.slice(0,src.indexOf('// ¿Cabe en la cámara?'))+
  src.slice(src.indexOf('async function prepararEntradaTV'),src.indexOf('// Mientras se abre un tablero'))+
  '\nreturn prepararEntradaTV;')(...Object.values(a));
const T=THREE,S={st:{},board:new T.Scene()};
const guia=new T.Group(),body=new T.Group(),m=new T.Mesh(new T.SphereGeometry(1,12,12),new T.MeshStandardMaterial({map:new T.CanvasTexture({}),normalMap:new T.CanvasTexture({})}));
guia.add(body);body.add(m);
assert(K.games.FZ_TKRIG.rig(guia,m,body,2.1,[]));
const color=new T.MeshBasicMaterial();
for(let i=0;i<40;i++)S.board.add(new T.Mesh(new T.BoxGeometry(),color));
S.board.add(S.board.children[0].clone());
let turnos=0,actual=S;
K.games._fz=()=>actual;
(async()=>{
  global.CARGANDO=true;
  await preparar(S,guia,()=>{turnos++});
  assert(turnos>=12&&turnos<20);
  assert.equal(cuentas,41);assert.equal(prog,1);assert.equal(guia.parent,null);
  await preparar(S,guia,()=>{turnos++});
  assert.equal(cuentas,41);assert.equal(prog,1);
  for(let i=0;i<40;i++)S.board.add(new T.Mesh(new T.BoxGeometry(),color));
  await preparar(S,guia,()=>{actual=null});
  assert.equal(cuentas,44);
  const cara=new T.Group(),pieza=new T.Mesh(new T.PlaneGeometry(),color);
  pieza.visible=false;pieza.userData.cara=1;
  const resto=new T.Mesh(new T.PlaneGeometry(),color);resto.visible=false;
  cara.add(pieza,resto);
  const mesa={pl:[{obj:cara}],board:new T.Scene(),st:{}};
  mesa.board.add(cara);actual=mesa;
  await preparar(mesa,null,()=>{});
  assert.equal(cuentas,45);assert.equal(pieza.visible,false);
  pieza.visible=true;
  await preparar(mesa,null,()=>{});
  assert.equal(cuentas,45);
  console.log('Entrada · caché de materiales, corte por tiempo y salida durante el tren');
})().catch(e=>{console.error(e);process.exitCode=1});
