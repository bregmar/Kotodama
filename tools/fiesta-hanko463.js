// Marca de propiedad. Probar el selector, el mismo tramo que recorre la CPU,
// la llegada, la devolución de las fichas y el reemplazo de la textura.
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs');
global.window=global;
require('../vendor/three.js');
const T=THREE,src=fs.readFileSync('fiesta.js','utf8');
function parte(inicio,fin){
  const a=src.indexOf(inicio), b=src.indexOf(fin,a);
  assert(a>=0&&b>a,inicio);return src.slice(a,b);
}
const G={};
for(const n of ['boards','mapa'])new Function('K','window',fs.readFileSync('fiesta-'+n+'.js','utf8'))({games:G},{});
const S={rev:false,st:{s:new T.Group(),upd:[],camP:new T.Vector3(),look(){},burst(){},orbOn:true},
  tiles:[],prv:[[1,2],[0],[0]],nodes:[{nx:[1,2],k:'jct'},{nx:[0],k:'fox'},{nx:[0],k:'blue'}],shrineAt:1,pl:[]};
S.tiles=S.nodes.map(n=>({k:n.k,g:new T.Group()}));
const st=S.st;
let cerradas=0,abortar=false,duenos=[],pregunta=0;
const nexo=new T.Group();
nexo.userData.peaje=true;S.tiles[1].g.add(nexo);
for(let j=0;j<4;j++)S.pl.push({obj:new T.Group(),name:'J'+j,f:20,pos:j===3?2:1,sx:{short:0},items:['dado2']});
S.pl[2].obj.visible=false;
const flujo=(a,b,m)=>{duenos.push(b);S.pl[a].f-=m;S.pl[b].f+=m;};
const noop=()=>{};
const A={S,G,T:()=>T,K:{},COLS:['#123456','#abcdef','#444444','#111111'],esc:String,
  sleep:noop,leer:noop,focus:noop,bell:noop,fxNoise:noop,tone:noop,act:noop,banner:noop,sfx:{fan:noop,event:noop},
  sealTex:()=>null,flowF:flujo,addF:()=>assert.fail('Cobro genérico'),mecA:()=>({S}),
  human:()=>false, nexts:k=>S.nodes[k].nx,distTo:b=>b===1?0:10,feedB:()=>false,sello:()=>1,
  cpuLv:()=>2,ri:()=>0,ask:()=>pregunta++};
const f=new Function(...Object.keys(A),[
  parte('const texOf =','// lo que se sube'),parte('const payToll =','// ---------- casillas que brillan'),
  parte('const putSeal =','G._fzMonk ='),
  'return {stampCine,putSeal,sealSpot,choose,payToll,resolverSello};'
].join('\n'))(...Object.values(A));
st.tween=async(ms,fn)=>{
  if(ms!==620){
    assert.deepEqual(S.pl.map(p=>p.obj.visible),[false,false,false,true]);
    assert.equal(nexo.visible,false);
    if(abortar)throw Error('salida');
    cerradas++;
  }
  fn(1);
};
(async()=>{
  for(let j=0;j<60;j++){
    const anterior=S.marks?.[1],i=j%3;
    await f.stampCine(i,1);
    assert.equal(S.marks[1].i,i);
    if(anterior)for(const o of [anterior.dec,anterior.tag,anterior.ring])assert.equal(o.parent,null);
    assert.deepEqual(S.pl.map(p=>p.obj.visible),[true,true,false,true]);
    assert.equal(st.s.children.length,0);assert(nexo.visible&&st.orbOn);
    assert.equal(st.upd.length,1);
    assert.equal(S.tiles[1].g.children.length,4);
  }
  abortar=true;await assert.rejects(f.stampCine(0,1),/salida/);
  assert(nexo.visible&&st.orbOn);assert.equal(st.s.children.length,0);
  assert.deepEqual(S.pl.map(p=>p.obj.visible),[true,true,false,true]);
  assert.equal(S.marks[1].i,2);
  S.pl[0].pos=0;assert.equal(await f.sealSpot(0),1);
  S.pl[0].pos=1;
  assert.equal(await f.resolverSello(0),true);
  assert.deepEqual(duenos,[2]);assert.equal(S.pl[2].f,30);
  await f.putSeal(1,1);
  S.pl[0].f=3;assert(await f.resolverSello(0));assert(await f.resolverSello(0));
  assert(await f.resolverSello(1));
  assert.deepEqual(duenos,[2,1]);assert.equal(S.pl[0].f,0);
  assert.equal(S.pl[1].f,23);
  assert.deepEqual(S.pl[0].items,['dado2']);
  S.nodes[1].cost=6;S.pl[1].f=0;
  assert.equal(G.FZ_MAPA.rutas(S,1,0)[1].coste,0);
  assert.equal(G.FZ_MAPA.rutas(S,0,0)[1],null);
  await f.payToll(1,1,6);
  S.pl[0].f=20;S.pl[0].pos=0;
  assert.equal(await f.choose(0,0,1),1);
  S.pl[0].pos=1;assert(await f.resolverSello(0));
  assert.deepEqual(duenos,[2,1,1]);assert.equal(S.pl[1].f,6);
  assert.equal(S.pl[0].f,14);
  assert.equal(await f.resolverSello(3),false);
  // Ejecución del turno entero con la misma función del tablero. El
  // zorro no recibe ni una llamada, aunque conserve su casilla de origen.
  let hurtos=0;
  const juego={...G,FZ_CUENTOS:{pintar:noop,usar:noop},FZ_MECA:{land:noop,fox(){hurtos++;}}};
  const mesa={...A,G:juego,resolverSello:f.resolverSello,planoFicha:noop,hud:noop,placeAll:noop,
    saludoVecino:noop,useItem:()=>1,rollDice:()=>({n:1,num:{userData:{}}}),walk:noop};
  const turno=new Function(...Object.keys(mesa),parte('const jugarTurno = async','\n};')+'\n};return jugarTurno;')(...Object.values(mesa));
  S.round=1;S.rounds=10;delete S.nodes[1].cost;
  S.pl[0].sx.bad=0;
  for(const j of [0,1,0,0])await turno(j);
  assert.equal(hurtos,0);
  assert.equal(S.pl[0].f,0);
  assert.equal(S.pl[1].f,20);
  assert.equal(S.pl[0].sx.bad,0);
  assert.deepEqual(S.pl[0].items,['dado2']);
  delete S.marks[1];await turno(0);
  assert.equal(hurtos,1);assert.equal(S.pl[0].sx.bad,1);
  console.log('60 reemplazos, '+cerradas+' fases sin atravesar fichas, salida a mitad de escena, pago único a dos dueños sucesivos, peaje y mapa correctos.');
})().catch(e=>{console.error(e);process.exitCode=1;});
