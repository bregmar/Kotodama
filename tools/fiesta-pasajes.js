'use strict';
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const assert=require('node:assert/strict');
const T=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={FZ_PRECIO_SELLO:()=>25},K={games:G},store={},win={THREE:T,K,localStorage:store,matchMedia:()=>({matches:false})};
const grad=()=>({addColorStop(){}});
const dibujo=new Proxy({createRadialGradient:grad,createLinearGradient:grad},{get:(o,k)=>o[k]||(()=>{})});
const panel={remove(){},classList:{add(){},remove(){}},style:{setProperty(){}},appendChild(){}};
const doc={createElement:()=>({...panel,getContext:()=>dibujo}),addEventListener(){}};
for(const nombre of ['mapa','boards','scene','fx2','scene2','nara','shibuya','mecanica','noche','jizo','miyajima','despertar','viajes','pasajes','horizonte','sora','rutas','alturas','procesion','estaciones','album']){
  new Function('window','K','localStorage','document',leer('fiesta-'+nombre+'.js'))(win,K,store,doc);
}
const P=G.FZ_PASAJES;
let pasajes=0,cuadros=0;
function caso(bi,op,modo,semilla=0){
  const {N:nodes,start:startAt,shrine:shrineAt}=G.FZ_LAYOUT[bi]();
  const prv=nodes.map(()=>[]),pts=nodes.map(n=>new T.Vector3(n.x,n.y||0,n.z));
  nodes.forEach((n,j)=>n.nx.forEach(b=>prv[b].push(j)));
  const board=new T.Scene(),pagos=[],retirados=new Set(),propios=new Set();
  const pl=Array.from({length:4},(_,i)=>{
    const obj=new T.Group();board.add(obj);obj.position.set(1,2,i+2);
    obj.userData={h:1.6,flyer:true,pj:'hakuryu',snap(){},hold:false};
    return {pos:i+1,obj,lan:0,f:18+i,items:[],sx:{steps:0}};
  });
  const st={s:board,cam:{aspect:.46},host:{closest:()=>panel},orbOn:true,upd:[],rescate:modo==='rescate',
    async tween(ms,fn){
      for(let j=0;j<=16;j++){
        fn(j/16);
        st.cam.aspect=[.46,.69,1.44,2.17][j%4];
        st.render2?.({render(s,c){
          s.updateMatrixWorld();
          assert.notEqual(s,board);cuadros++;
          assert.ok(c.position.toArray().every(Number.isFinite));
          assert.ok(c.projectionMatrix.elements.every(Number.isFinite));
          s.traverse(o=>{
            assert.ok(o.matrixWorld.elements.every(Number.isFinite));
            for(const r of [o.isSprite?null:o.geometry,o.material,o.material?.map,s.background?.isTexture?s.background:null]){
              if(!r||propios.has(r))continue;
              propios.add(r);r.addEventListener('dispose',()=>retirados.add(r));
            }
          });
        }});
      }
    }};
  const S={mec:{azules:3,rito:{semilla}},pl,board,pts,st,bi,prv,nodes,shrineAt,startAt,round:6,rounds:10};
  G._fz=()=>S;
  const a={S,act(){},sfx:{},addF(i,n){pl[i].f+=n;pagos.push(i);},hud(){},focus(){},banner(){},
    human:i=>modo==='cpu'?false:i===0,
    ask(){assert.fail('Los pasajes ya no preguntan');}};
  return {S,a,libre(){assert.equal(retirados.size,propios.size);},verificar(){
    if(modo!=='rescate')assert.ok(propios.size>8);
    assert.equal(retirados.size,propios.size);
    assert.equal(st.orbOn,true);assert.ok(!st.finTravesia&&!st.render2);
    assert.equal(st.paisajeViaje,undefined);assert.equal(st.instanteViaje,undefined);
    pl.forEach((p,i)=>{
      assert.equal(p.obj.parent,board);
      assert.deepEqual(p.obj.position.toArray(),[1,2,i+2]);
      assert.deepEqual([p.obj.userData.hold,p.obj.userData.aparta,p.obj.userData.gaze],[false,undefined,undefined]);
      assert.ok(!p.excursion);
    });
    if(modo==='salir'){assert.equal(S.mec.pasajes,undefined);assert.equal(pagos.length,0);return;}
    const {id,op:k}=S.mec.pasajes;
    assert.ok(['floracion','nocturno'].includes(id));
    assert.ok(G.FZ_ALBUM.lista(S).some(x=>x.k===id));
    assert.ok(k>=0);
    assert.equal(pagos.length,id==='nocturno'?4:0);
  }};
}
(async()=>{
  for(const bi of [1,7])for(const modo of ['persona','calma','cpu','rescate'])for(const op of [0,1]){
    win.matchMedia=()=>({matches:modo==='calma'});
    const {S,a,verificar}=caso(bi,op,modo,bi===7?2:1);
    if(modo!=='cpu')await P.turno(1,a);
    assert.ok(!S.mec.pasajes);
    await P.turno(0,a);
    await P.turno(0,a);
    verificar();pasajes++;
    if(modo==='salir')continue;
    const vuelta=caso(bi,op,'persona').S;
    vuelta.mec=G.FZ_MECA.snap(S);
    if(bi===1)vuelta.scn={arboleda:[[2,6],[14,18]].map(([a,b])=>({
      ...vuelta.pts[a].clone().lerp(vuelta.pts[b],.18),s:1
    }))};
    P.restaurar(vuelta);P.restaurar(vuelta);
    assert.equal(JSON.stringify(vuelta.nodes),JSON.stringify(S.nodes));
    if(bi!==1)continue;
    for(let j=0;j<7;j++){
      vuelta.round=6+j;
      P.restaurar(vuelta);P.restaurar(vuelta);
      for(const [n,[u,v]] of [[2,6],[14,18],[19,23]].entries()){
        const abre=j<=3?(j<2?S.mec.pasajes.op:1-S.mec.pasajes.op)===n:j<6&&n===2;
        if(n!==2)assert.equal(!!vuelta.scn.arboleda[n].pasaje,abre);
        assert.equal(vuelta.nodes[u].nx.filter(t=>t===v).length,+abre);
        assert.equal(vuelta.prv[v].filter(t=>t===u).length,+abre);
        for(const [a,b] of [[u,v],[v,u]]){
          vuelta.rev=a===v;
          assert.equal(P.esPuente(vuelta,a,b),abre);
          const rutas=G.FZ_MAPA.rutas(vuelta,0,a);
          if(abre)assert.equal(rutas[b].pasos,1);
          const desde=vuelta.pts[a],hasta=vuelta.pts[b];
          for(let q=0;q<=16;q++){
            const p=desde.clone().lerp(hasta,q/16);p.y+=.3;
            const base=p.clone();vuelta.bridge.place(desde,b,q/16,p);
            if(q===8)assert.ok(p.y>base.y+4.4);
            if(!q||q===16)assert.ok(p.equals(base));
          }
        }
      }
    }
  }
  for(const bi of [1,3,7]){
    const {S,a}=caso(bi,0,'persona');
    S.round=1;S.mec.azules=2;await P.turno(0,a);
    assert.ok(!S.mec.pasajes);
    S.round=8;S.mec.azules=3;
    for(const campo of ['kFzPasajes','kFzViajes','kFzMec']){
      store[campo]='0';await P.turno(0,a);delete store[campo];assert.ok(!S.mec.pasajes);
    }
  }
  // La tercera carpa ya no abre el corredor de acertijos ni adjudica
  // premios exclusivos. El giro compartido se ejercita en fiesta-lago463.
  for(const modo of ['persona','calma','cpu','rescate','salir'])for(const acertijos of ['0','1']){
    store.kFzAcertijos=acertijos;
    const {S,a}=caso(3,0,modo);
    a.ask=()=>assert.fail('No se debe abrir el acertijo');
    a.banner=()=>{};
    assert.equal(P.preparar(S,0),undefined);
    await P.rondaLago(a);
    assert.equal(P.espejo(S),5);
    for(let i=0;i<4;i++)await P.turno(i,a);
    assert.equal(S.mec.pasajes,undefined);
    assert(S.pl.every((p,i)=>!p.abrigoRuta&&!p.impulsoRuta&&p.f===18+i));
    assert(G.FZ_ALBUM.lista(S).some(x=>x.k==='espejo'));
    S.round=11;await P.rondaLago(a);
    assert.equal(P.espejo(S),0);
  }
  delete store.kFzAcertijos;
  console.log(pasajes,'viajes,',cuadros,'cuadros. Rutas reversibles, controles, CPU, premios, memoria, álbum, cancelación y guardado verificados.');
})().catch(e=>{console.error(e);process.exitCode=1;});
