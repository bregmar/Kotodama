// Desde la raíz del repositorio, ejecutar node tools/fiesta-cruce.js
'use strict';
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const assert=require('node:assert/strict');
const THREE=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={}, K={games:G}, store={}, win={THREE,localStorage:store,matchMedia:()=>({matches:false})};
for (const modulo of ['mapa','boards','scene','fx2','scene2','nara','shibuya','mecanica','despertar','noche','jizo']) {
  new Function('window','K','localStorage','document',leer('fiesta-'+modulo+'.js'))(win,K,store,{addEventListener(){},createElement:()=>({setAttribute(){},remove(){}}),getElementById:()=>null});
}
G.FZ_MECA.util.bell=()=>{};
const bi=G.FZ_BOARDS.findIndex(b=>b.id==='shibuya');
function partida(seed=0,rev=false,decision=1){
  const {N:nodes,shrine}=G.FZ_LAYOUT[bi](), prv=nodes.map(()=>[]);
  nodes.forEach((n,i)=>n.nx.forEach(j=>prv[j].push(i)));
  const p={pos:nodes.findIndex(n=>n.hub),obj:new THREE.Group(),hist:[],sx:{steps:0},f:10};
  const st={look(){},async tween(ms,fn){fn(1,1);}};
  const S={bi,nodes,shrine,prv,rev,st,sby:{},seed,mec:{rito:{semilla:seed}},pl:[p],
    pts:nodes.map(n=>new THREE.Vector3(n.x,0,n.z))};
  const camino=[],opciones=[];
  return {S,p,camino,opciones,placeAll(){},focus(){},hud(){},banner(){},sleep(){},
    hopTo(i,k){camino.push(k);},human:()=>true,addF(i,n){p.f+=n;},
    ask(html,botones){opciones.push(html);assert.equal(botones.length,2);return decision;}};
}
async function probar(){
  const C=G.FZ_CRUCE;
  for(const rev of [false,true]){
    const destinos=new Set();
    for(let seed=0;seed<10;seed++){
      const A=partida(seed,rev), {S,p}=A, inicio=p.pos;
      const planes=C.calles(S,0,2);
      assert.equal(planes.length,2);
      assert.equal(await C.corriente(0,A),true);
      assert.equal(A.opciones.length,1);
      const plan=planes.find(x=>x.via.at(-1)===p.pos);
      assert.ok(A.opciones[0].includes(plan.rumbo));
      assert.deepEqual(A.camino,plan.via);
      assert.deepEqual(p.hist,[inicio,plan.via[0]]);
      assert.equal(p.f,10);assert.equal(p.sx.steps,2);assert.equal(S.sby.ola,null);
      destinos.add(p.pos);
      const B=partida(seed,rev,0);
      B.S.seed=9-seed;
      await C.corriente(0,B);
      assert.deepEqual(B.opciones,A.opciones);
      assert.equal(B.p.pos,inicio);assert.deepEqual(B.p.hist,[]);
      assert.equal(G.FZ_MECA.snap(S).semaforo,B.S.mec.semaforo);
      B.S.nodes[planes[0].via[0]].cost=3;
      B.S.marks={[planes[1].via[0]]:{i:1}};
      assert.equal(await C.corriente(0,B),false);
    }
    assert.equal(destinos.size,2);
    const A=partida(0,rev);
    A.p.pos=A.S.nodes.findIndex(n=>n.ev==='tren');
    await G.FZ_SCENE.shibuya.event(0,A,A.S.nodes[A.p.pos]);
    const siguiente=k=>rev?A.S.prv[k]:A.S.nodes[k].nx;
    assert.ok(siguiente(A.p.pos).some(k=>siguiente(k).includes(A.S.shrine)));
    assert.equal(A.p.f,12);
    const B=partida(0,rev); B.human=()=>false;
    await C.corriente(0,B);
    assert.equal(B.opciones.length,0);assert.equal(B.p.sx.steps,2);
  }
  const A=partida();A.ask=()=>{A.S.st.dead=true;return 1;};
  await C.corriente(0,A);
  assert.equal(A.camino.length,0);assert.equal(A.S.sby.ola,null);
  console.log('Shibuya OK · ambas salidas, reversa, 10 semillas, peaje, sello, renuncia, CPU, tren y cierre');
}
probar().catch(e=>{console.error(e);process.exitCode=1;});
