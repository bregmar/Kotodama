// Desde la raíz del repositorio: node tools/fiesta-despertar.js
// Escenas de Three.js sin GPU. Usa los diez grafos de producción.
'use strict';
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const assert=require('node:assert/strict');
const THREE=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={}, K={games:G}, store={}, win={THREE,localStorage:store,matchMedia:()=>({matches:false})};
for (const modulo of ['mapa','boards','scene','fx2','scene2','nara','shibuya','mecanica','despertar','noche','jizo']) {
  new Function('window','K','localStorage','document',leer('fiesta-'+modulo+'.js'))(win,K,store,{addEventListener(){}});
}
const sistema=G.FZ_DESPERTAR;
G.FZ_MECA.util.bell=()=>{};
function partida(bi,{semilla=0,rondas=25}={}) {
  const {N:nodes,start:startAt,shrine:shrineAt}=G.FZ_LAYOUT[bi]();
  const board=new THREE.Scene(), sol=new THREE.DirectionalLight(0xfff5e3);
  board.add(sol);
  const prv=nodes.map(()=>[]);
  nodes.forEach((n,i)=>n.nx.forEach(j=>prv[j].push(i)));
  const mensajes=[], st={s:board,upd:[],soles:new WeakMap([[board,sol]]),orbOn:true,
    look(){},burst(){},async tween(ms,fn){
      for(let i=0;i<=32;i++) {
        fn(i/32,i/32);
        st.upd.forEach(f=>f(i/32,.03));
      }
    }};
  const S={bi,nodes,prv,rounds:rondas,round:1,startAt,shrineAt,st,board,seed:semilla,
    pl:[{f:26,pos:startAt}],cur:0,mec:{},pts:nodes.map(p=>new THREE.Vector3(p.x,p.y,p.z)),
    bridge:{turn(){return 'puente existente';},place(){return 'tramo existente';}}};
  sistema.setup(st,S);
  return {S,mensajes,sol,async sleep(){},async banner(t){mensajes.push(t);}};
}
function grafo(S) { return JSON.stringify([S.nodes,S.prv]); }
function validarFiguras(S) {
  S.board.updateMatrixWorld();
  let mallas=0;
  S.board.traverseVisible(o=>{
    if(!o.isMesh)return;
    mallas++;
    assert.ok(o.matrixWorld.elements.every(Number.isFinite));
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
    if(o.isInstancedMesh) {
      assert.ok(o.instanceMatrix.array.every(Number.isFinite));
      assert.ok([35044,35048].includes(o.instanceMatrix.usage),'Uso de búfer WebGL válido');
    }
    assert.equal(o.castShadow,false);
  });
  assert.ok(mallas>=5 && mallas<=12,'Presupuesto de dibujo de la escena');
}
function validarPaso(S) {
  const origen=34, meta=23, viajero=S.pl[0];
  assert.equal(S.shrineAt,meta);
  assert.equal(S.nodes[32].cost,6);
  assert.equal(S.bridge.turn(),'puente existente');
  assert.equal(S.bridge.place(S.pts[33],origen,.4,new THREE.Vector3()),'tramo existente');
  for(const [a,b] of [[origen,meta],[meta,origen]]) {
    S.rev=a===meta;
    const nx=S.rev?S.prv[a]:S.nodes[a].nx;
    assert.equal(nx.filter(n=>n===b).length,1);
    assert.ok(sistema.esPaso(S,a,b));
    assert.deepEqual(G.FZ_MAPA.consejo(S,0,a,[b],20),{salida:b,pasos:1,coste:0});
    assert.deepEqual(G.FZ_MAPA.rutas(S,0,a)[b],{pasos:1,coste:0,camino:[b]});
    const p=new THREE.Vector3();
    S._wPrev=S.pts[a].clone();
    for(let i=0;i<=40;i++) {
      const k=i/40;
      p.lerpVectors(S.pts[a],S.pts[b],k);
      p.y+=.3+1.8;
      const base=p.clone();
      S.bridge.place(S.pts[a],b,k,p,1.8);
      assert.ok(Number.isFinite(p.y) && p.y>=base.y-.00001);
      if(i===20)assert.ok(p.y>base.y+2);
      if(!i || i===40)assert.equal(p.distanceTo(base),0);
    }
    assert.ok(S._wPrev.distanceTo(S.pts[b])<4);
  }
  S.rev=false;
  const cruce=S.prv[32][0];
  assert.deepEqual(G.FZ_MAPA.consejo(S,0,cruce,[meta],20),{salida:32,pasos:4,coste:6});
  viajero.f=25;
  assert.notEqual(G.FZ_MAPA.consejo(S,0,cruce,[meta],20)?.salida,32);
  viajero.f=26;
}
(async()=>{
  assert.equal(G.FZ_BOARDS.length,10);
  for(let bi=0;bi<10;bi++) {
    const A=partida(bi), {S,sol}=A, id=G.FZ_BOARDS[bi].id, inicial=grafo(S), antes=sol.color.clone();
    const lago=id==='kinkakuji';
    for(let r=1;r<=25;r++) {
      S.round=r;
      await sistema.round(A);
      if(lago && r>=11 && r<=17) {
        validarPaso(S);
        if(r===13) {
          const otra=partida(bi,{semilla:9});
          otra.S.round=r;
          otra.S.mec=G.FZ_MECA.snap(S);
          sistema.refresh(otra.S); sistema.refresh(otra.S);
          validarPaso(otra.S);
          await sistema.round(otra);
          assert.deepEqual(otra.mensajes,[]);
          assert.equal(otra.S.mec.rito.secreto,true);
          validarFiguras(otra.S);
        }
      } else assert.equal(grafo(S),inicial);
      if(r===13) {
        assert.ok(!antes.equals(sol.color));
        validarFiguras(S);
      }
      assert.equal(S.st.orbOn,true);
    }
    assert.equal(A.mensajes.length,lago?3:2);
    if(lago) assert.match(A.mensajes[0],/entrada 6 fichas.+en 1 paso.+17/);
    assert.equal(grafo(S),inicial);
    if(lago) {
      S.bridge.place(S.pts[23],34,.5,new THREE.Vector3());
      S.bridge.place(S.pts[23],34,1,new THREE.Vector3());
      assert.equal(grafo(S),inicial);
      assert.equal(sistema.esPaso(S,34,23),false);
    }
    console.log(id, A.mensajes.map(t=>t.split('</b>')[0].slice(3)).join(' · '));
  }
  // La semilla se guarda antes de la primera visita. Ni reiniciar en
  // reversa ni cargar tras el cierre sortea una criatura adicional.
  const guardada=partida(3,{semilla:1,rondas:10});
  guardada.S.rev=true;
  guardada.S.round=4;
  await sistema.round(guardada);
  assert.match(guardada.mensajes[0],/Del templo al arco/);
  assert.doesNotMatch(guardada.mensajes[0],/entrada 6/);
  const vuelta=partida(3,{semilla:5,rondas:10});
  vuelta.S.mec=G.FZ_MECA.snap(guardada.S);
  vuelta.S.round=5;
  sistema.refresh(vuelta.S);
  await sistema.round(vuelta);
  assert.equal(vuelta.mensajes.length,0);
  vuelta.S.round=6;
  await sistema.round(vuelta);
  assert.match(vuelta.mensajes[0],/Ryūjin/);
  vuelta.S.round=7;
  sistema.refresh(vuelta.S);
  assert.equal(sistema.esPaso(vuelta.S,34,23),false);
  win.matchMedia=()=>({matches:true});
  const A=partida(3,{semilla:8,rondas:5});
  A.S.st.tween=A.S.st.look=()=>{throw Error('Movimiento reducido');};
  for(let r=1;r<=5;r++){
    A.S.round=r;
    await sistema.round(A);
    assert.equal(sistema.esPaso(A.S,34,23),r===2 || r===3);
  }
  assert.equal(A.mensajes.length,2);
  store.kFzDespertar='0';
  const sin=partida(3); sin.S.round=11;
  await sistema.round(sin);
  assert.deepEqual(sin.mensajes,[]);
  assert.equal(sistema.esPaso(sin.S,34,23),false);
  console.log('Correcto · 10 tableros, 25 rondas simuladas, leyendas, mapa, CPU, peajes, reversa, reanudación y movimiento reducido');
})().catch(e=>{console.error(e);process.exitCode=1;});
