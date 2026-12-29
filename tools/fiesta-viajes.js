// node tools/fiesta-viajes.js · grafos, cámara, decisiones y liberación sin GPU.
'use strict';
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const assert=require('node:assert/strict');
const T=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={FZ_PRECIO_SELLO:()=>25},K={games:G},store={},win={THREE:T,K,localStorage:store,matchMedia:()=>({matches:false})};
const grad=()=>({addColorStop(){}});
const dibujo=new Proxy({createRadialGradient:grad,createLinearGradient:grad},{get:(o,k)=>o[k]||(()=>{})});
const panel={remove(){},classList:{add(){},remove(){}},style:{setProperty(){}},appendChild(){}};
const doc={createElement:()=>({...panel,getContext:()=>dibujo}),addEventListener(){}};
for(const nombre of ['mapa','boards','scene','fx2','scene2','nara','shibuya','mecanica','noche','jizo','miyajima','viajes','alturas','procesion','estaciones','album']){
  new Function('window','K','localStorage','document',leer('fiesta-'+nombre+'.js'))(win,K,store,doc);
}
const V=G.FZ_VIAJES;
const caso=(bi,op,modo,rev=false)=>{
  const {N:nodes,shrine:shrineAt}=G.FZ_LAYOUT[bi]();
  const prv=nodes.map(()=>[]);
  nodes.forEach((n,j)=>n.nx.forEach(b=>prv[b].push(j)));
  const board=new T.Scene(),obj=new T.Group();
  board.add(obj);
  obj.position.set(3,4,5);obj.rotation.y=1.3;
  obj.userData={h:1.6,flyer:true,pj:'hakuryu',snap(){},hold:false};
  const p={pos:nodes.findIndex(n=>n.k==='bev'),obj,lan:0,f:33,senbei:1,hist:[],items:[],sx:{shrine:0,steps:0,spent:0}};
  const st={s:board,cam:{aspect:.46},host:{closest:()=>panel},orbOn:true,async tween(ms,fn){
    for(let j=0;j<=12;j++){
      fn(j/12);
      st.cam.aspect=[.46,.69,1.44,2.17][j%4];
      st.render2?.({render(s,c){
        s.updateMatrixWorld();
        assert.ok(c.position.toArray().every(Number.isFinite));
        assert.ok(c.projectionMatrix.elements.every(Number.isFinite));
        s.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
        assert.notEqual(s,board);
      }});
    }
  }};
  const S={mec:{hat:{},lit:{},ob:0},mecX:{J:{},L:{}},pl:[p],board,st,bi,prv,nodes,shrineAt,round:5,rounds:10,rev,scn:{rope:{to:12}}};
  const [at]=G.FZ_MECA.util.spread({...S,startAt:0},1);
  if(bi===8)S.mecX.L[at]=new T.Group();
  if(bi===9)S.mecX.J[at]={g:G.FZ_JIZO({pin:false,cap:null})};
  G._fz=()=>S;
  let pregunta=0;
  return {S,act(){},sfx:{},addF(i,n){p.f+=n;},placeAll(){},hud(){},focus(){},hopTo(){},
    human:()=>modo!=='cpu',ask(h,botones,bloqueos){
      if(!pregunta++)return modo==='habitual'?0:1;
      if(modo==='cancelar'){st.finTravesia();st.dead=true;return new Promise(()=>{});}
      assert.ok(!bloqueos[op]);return op;
    }};
};
(async()=>{
  let n=0,tramos=0;
  for(const bi of [1,2,3,4,5,6,7,8,9])for(const rev of [false,true]){
    for(const modo of ['habitual','cancelar','cpu','elige','calma']){
      for(const op of [0,1]){
        const A=caso(bi,op,modo,rev),S=A.S,p=S.pl[0],st=S.st,at=p.pos;
        const antes=JSON.stringify(S.nodes);
        win.matchMedia=()=>({matches:modo==='calma'});
        assert.ok(V.pista(S,0));
        assert.equal(await V.visitar(0,A),modo!=='habitual');
        assert.deepEqual(p.obj.position.toArray(),[3,4,5]);
        assert.equal(p.obj.parent,S.board);
        assert.equal(p.obj.userData.hold,false);assert.equal(p.obj.userData.gaze,undefined);
        assert.equal(p.obj.userData.aparta,undefined);assert.equal(p.obj.userData.pedestal,undefined);
        assert.equal(st.orbOn,true);assert.ok(!st.finTravesia&&!st.render2);
        assert.equal(JSON.stringify(S.nodes),antes);
        assert.equal(st.paisajeViaje,undefined);assert.equal(st.instanteViaje,undefined);
        if(['habitual','cancelar'].includes(modo)){
          assert.deepEqual([p.pos,p.lan,p.f,p.excursion,p.senbei],[at,0,33,undefined,1]);
        }else if(modo!=='cpu'){
          if(bi===6)assert.deepEqual([p.pos,p.senbei,p.f,p.lan],[at,op,33,1-op]);
          if(bi===1)assert.deepEqual([p.pos,p.lan,p.f],[op?(rev?14:12):at,1-op,op?33:8]);
          if(bi===7){
            const w=G.FZ_S2.W.shibuya;
            assert.deepEqual([p.pos,p.lan,p.f],[op?at:rev?w.trainBack:w.trainTo,0,op?37:33]);
          }
          if(bi===2){
            assert.deepEqual(p.items,op?[]:['dado2']);assert.equal(p.f,op?36:29);
          }
          if(bi===5){
            assert.equal(!!p.escudoFarol,!!op);
            assert.equal(p.hist.length,p.sx.steps);
            assert.equal(V.proteger(p,'fox'),undefined);
            if(op)assert.ok(V.proteger(p,'rev'));
            assert.equal(V.proteger(p,'rev'),undefined);
          }
          if(bi===8||bi===9){
            const ocupacion=bi===8?'lit':'hat';
            assert.equal(S.nodes.filter(n=>n.ev==='ruleta'&&n.k==='bev').length,2);
            assert.deepEqual(Object.values(S.mec[ocupacion]),op?[]:[0]);
            assert.equal(p.f,op?36:bi===8?33:29);
            const copia=G.FZ_MECA.snap(S);
            assert.deepEqual(copia[ocupacion],S.mec[ocupacion]);
          }
          if([3,4].includes(bi)){
            assert.equal(!!p.escudoFarol,false);
            assert.equal(p.f,op?36:33);
            // Una partida de la versión anterior puede traer este amparo.
            if(op)p.escudoFarol=true;
            assert.equal(p.hist.length,p.sx.steps);
            assert.equal(V.proteger(p,'blue'),undefined);
            if(op)assert.ok(V.proteger(p,rev?'fox':'red'));
            assert.equal(V.proteger(p,'red'),undefined);
          }
        }
        if(p.excursion){
          assert.equal(await V.visitar(0,A),false);
          const lug=JSON.parse(JSON.stringify(S.album.lugares));
          assert.deepEqual(lug,[{id:p.excursion,i:0,r:5,bi}]);
        }
        n++;
      }
    }
    if([3,4,5].includes(bi)){
      const {S}=caso(bi,0,'elige',rev);
      for(const tideLow of [false,true])for(const [k,node] of S.nodes.entries()){
        S.tideLow=tideLow;
        const camino=V.camino(S,{pos:k});
        assert.ok(camino.length<=3);
        let at=k;
        for(const b of camino){
          assert.ok((rev?S.prv[at]:S.nodes[at].nx).includes(b));
          assert.ok(!G.FZ_MAPA.cerrado(S,b)&&b!==S.shrineAt&&(rev||!S.nodes[b].cost));
          at=b;
        }
        tramos++;
      }
    }
  }
  for(const [bi,id] of [[6,'nara'],[1,'fuji']]){
    const {S}=caso(bi,1,'elige'),p=S.pl[0];p.senbei=0;p.f=24;
    const plan=V.planes(S,0,id);assert.ok(plan.bloqueos[0]);assert.equal(plan.auto,1);
    assert.equal(V.aplicar(p,id,plan,0),false);
    assert.equal(p.lan,0);
    store.kFzViajes='0';assert.equal(await V.visitar(0,{S}),false);delete store.kFzViajes;
  }
  for(const [bi,id] of [[2,'daruma'],[8,'hotaru'],[9,'yuki']]){
    const A=caso(bi,0,'elige'),{S}=A,p=S.pl[0];
    S.round=S.rounds;
    assert.ok(V.planes(S,0,id).bloqueos[0]);S.round=1;
    if(bi===2)p.items=['sello','dado2','dado3'];
    else {
      const k=bi===9?'hat':'lit',at=V.planes(S,0,id).at;
      S.mec[k][at]=1;
    }
    const plan=V.planes(S,0,id);
    assert.ok(plan.bloqueos[0]);assert.equal(plan.auto,1);
    assert.equal(V.aplicar(p,id,plan,0,S,0),false);
    assert.equal(p.f,33);
  }
  console.log(n,'viajes,',tramos,'rutas con marea y reversa, recursos insuficientes y desactivación correctos');
})().catch(e=>{console.error(e);process.exitCode=1;});
