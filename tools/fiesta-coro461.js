// El coro espera al tablero y reutiliza el mismo lote durante toda la partida.
const assert=require('node:assert/strict');
global.window=global;
global.document={addEventListener(){}};
global.localStorage={};
const quieto={matches:false},sonidos=[];
global.matchMedia=()=>quieto;
const G={FZ_FX:{},FZ_OIDO:{ovacion:m=>sonidos.push(m)}};
global.K={games:G};
require('../vendor/three.js');
require('../fiesta-reacciona.js');
const T=THREE,todos=new Set();
for(const id of 'sensoji chureito katsuoji kinkakuji ginkakuji yasaka nara shibuya kasuga zojoji'.split(' ')){
  const board=new T.Scene(),st={s:board,cam:new T.PerspectiveCamera(),upd:[]};
  const obj=new T.Group(),vecino=new T.Group(),lejos=new T.Group();
  board.add(obj,vecino,lejos);
  st.cam.position.set(0,7,11);
  vecino.userData.vecino=lejos.userData.vecino=true;
  lejos.position.x=22;
  const s={pl:[{obj}],st,board,round:1};
  G.FZ_REACT(st,s,{id});
  const lote=board.children.find(o=>o.name.startsWith('fz-coro-'));
  todos.add(lote.name);
  const n=board.children.length,datos=lote.instanceMatrix;
  const avanzar=k=>{for(let j=0;j<k;j++)st.upd[0](j/60,1/60);};
  for(let i=0;i<25;i++){
    s.round++;sonidos.length=0;
    st.s=new T.Scene();
    for(const m of ['especial','remontada','record'])G.FZ_REACT.aplauso(s,m,0);
    avanzar(10);assert(!lote.visible && !sonidos.length);
    st.s=board;if(i%2)s.round++;
    avanzar(55);
    assert(lote.visible && lote.count<=12 && datos.array.every(Number.isFinite));
    assert(vecino.userData.ovacion && !lejos.userData.ovacion);
    avanzar(100);
    assert.deepEqual(sonidos,['remontada']);
    assert(!lote.visible && board.children.length===n && datos===lote.instanceMatrix);
  }
  quieto.matches=true;
  G.FZ_REACT.aplauso(s,'especial',0);avanzar(1);
  assert(!lote.visible && sonidos.at(-1)==='especial');
  quieto.matches=false;
  G.FZ_REACT.aplauso(s,'record',0);avanzar(1);
  assert(lote.visible && sonidos.at(-1)==='record');
  st.ahorro=true;avanzar(1);assert(!lote.visible);
}
assert.equal(todos.size,10);
console.log('OK · 10 motivos, 250 regresos, prioridad, distancia, ahorro y movimiento reducido');
