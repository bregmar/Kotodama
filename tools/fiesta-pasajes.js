'use strict';
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const assert=require('node:assert/strict');
const T=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={FZ_PRECIO_SELLO:()=>25},K={games:G},store={},win={THREE:T,K,localStorage:store,matchMedia:()=>({matches:false})};
const grad=()=>({addColorStop(){}});
const dibujo=new Proxy({createRadialGradient:grad,createLinearGradient:grad},{get:(o,k)=>o[k]||(()=>{})});
const panel={remove(){},classList:{add(){},remove(){}},style:{setProperty(){}},appendChild(){}};
const doc={createElement:()=>({...panel,getContext:()=>dibujo}),addEventListener(){}};
for(const nombre of ['mapa','boards','scene','fx2','scene2','nara','shibuya','mecanica','noche','jizo','miyajima','despertar','viajes','pasajes','horizonte','rutas','alturas','procesion','estaciones','album']){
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
  let preguntas=0;
  const a={S,act(){},sfx:{},addF(i,n){pl[i].f+=n;pagos.push(i);},hud(){},focus(){},banner(){},
    human:i=>modo==='cpu'?false:i===0,
    ask(h,botones,bloqueos){
      preguntas++;
      if(modo==='calma'&&bi===7&&preguntas===1)assert.match(h,/Billete de la luna/);
      const ampliado=bi===1 || bi===3 || preguntas===2;
      assert.equal(botones.length,ampliado?(preguntas===2&&bi!==3?4:3):2);
      const indice=preguntas===1?op:0;
      assert.ok(!bloqueos[indice]);assert.ok(preguntas<=3);
      if(modo==='salir'){st.finTravesia();st.dead=true;return new Promise(()=>{});}
      return indice;
    }};
  return {S,a,libre(){assert.equal(retirados.size,propios.size);},verificar(){
    assert.equal(preguntas,modo==='cpu'?0:modo==='salir'||bi===3?1:2);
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
    assert.ok(['espejo','floracion','nocturno'].includes(id));
    assert.ok(G.FZ_ALBUM.lista(S).some(x=>x.k===id));
    if(modo!=='cpu')assert.equal(op,k);
    if(id==='espejo'&&!k)assert.ok(pl.every(q=>q.abrigoRuta));
    assert.equal(pagos.length,(id==='espejo'&&k||id==='nocturno')?4:0);
  }};
}
(async()=>{
  for(const bi of [1,3,7])for(const modo of ['persona','calma','cpu','rescate','salir'])for(const op of [0,1]){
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
  // Cambiar de sala sin confirmar, volver sin compra ni pena y comprar
  // una única vez antes de enlazar con otra estrella durante el mismo turno.
  for(const [bi,pasos,resultado] of [
    [1,[0,1,0],1],[3,[0],0],[7,[1,1,0],0],
    [4,[0,1,0],1],[8,[1,1,0],0],[4,[1,2],2],[4,[2],2]
  ]){
    win.matchMedia=()=>({matches:false});
    const {S,a}=caso(bi,0,'persona');
    S.pl[0].sx.spent=0;
    const cola=pasos.slice();
    a.ask=(_,opciones,bloqueos)=>{
      const q=cola.shift();assert.ok(opciones[q]&&!bloqueos[q]);return q;
    };
    await P.turno(0,a);
    assert.equal(cola.length,0);
    assert.equal(S.mec.pasajes.op,resultado);
    assert.equal(S.mec.pasajes.viajero,0);
    assert.equal(S.mec.pasajes.itinerario.visitas.length,pasos[0]===2?0:pasos[1]===1?2:1);
    if(bi===4||bi===8){
      const coste=[7,14,0][resultado];
      assert.equal(S.pl[0].f,18-coste);assert.equal(S.pl[0].sx.spent,coste);
      assert.deepEqual(S.pl[0].items,resultado===2?[]:[[ 'dado2','lento'][resultado]]);
      S.nodes[S.pl[0].pos].k='bev';
      assert.equal(await G.FZ_VIAJES.visitar(0,a),false);
      assert.ok(!G.FZ_VIAJES.pista(S,0));
      S.round++;assert.ok(G.FZ_VIAJES.pista(S,0));
      await P.turno(0,a);assert.equal(S.pl[0].f,18-coste);
      const otro=S.pl[1];otro.sx.spent=0;otro.f=39;
      a.human=j=>j<2;let veces=0;
      a.ask=(_,opciones)=>{assert.equal(opciones.length,4);veces++;return 1;};
      for(let n=0;n<3;n++)await P.turno(1,a);
      assert.equal(veces,1);assert.equal(otro.f,25);
      assert.deepEqual(otro.items,['lento']);assert.equal(otro.sx.spent,14);
      const cpu=S.pl[2];cpu.sx.spent=0;cpu.f=32;
      await P.turno(2,a);await P.turno(2,a);
      assert.deepEqual(cpu.items,['dado2']);assert.equal(cpu.f,25);
      assert.equal(S.mec.pasajes.compras[1],1);
      assert.equal(S.mec.pasajes.compras[2],0);
      assert.equal(S.mec.pasajes.compras[0],resultado);
    }
    if(bi===7)assert.equal(S.mec.pasajes.itinerario.muelle,'bahía');
    assert.deepEqual(G.FZ_MECA.snap(S).pasajes,S.mec.pasajes);
    pasajes++;
  }
  for(const tipo of ['llena','saldo','salida','cpu','simple','apagado']){
    const {S,a}=caso(4,0,tipo);
    const p=S.pl[0];p.sx.spent=0;
    if(tipo==='llena')p.items=['dado2','lento','dado2'];
    if(tipo==='saldo')p.f=4;
    if(tipo==='simple')S.st.rescate=true;
    if(tipo==='apagado')store.kFzRutas='0';
    let n=0;
    a.ask=(_,opciones,bloqueos)=>{
      assert.equal(opciones.length,4);n++;
      if(tipo==='salida'&&n===2){S.st.finTravesia();return new Promise(()=>{});}
      if(tipo==='simple')return 2;
      if(n===1)return 0;
      assert.ok(bloqueos[0]);return 2;
    };
    await P.turno(0,a);
    delete store.kFzRutas;
    assert.equal(p.f,tipo==='saldo'?4:18);assert.equal(p.sx.spent,0);assert.ok(!S.st.render2);
    if(tipo==='apagado'||tipo==='salida')assert.equal(S.mec.pasajes,undefined);
    else assert.equal(S.mec.pasajes.op,2);
    pasajes++;
  }
  // Rutas nuevas. Ejercitar las transacciones con la misma interfaz de
  // preguntas sin saltar la restauración del renderer al salir o cancelar.
  async function excursion(bi,semilla,acciones,configurar=()=>{}){
    const {S,a,libre}=caso(bi,0,'persona',semilla);
    const cola=acciones.slice();
    let fallo;
    configurar(S);
    a.ask=(h,botones,bloqueos)=>{
      const k=cola.shift();
      if(k===-1){S.st.finTravesia();return new Promise(()=>{});}
      try{
        assert.ok(botones[k]&&!bloqueos[k],h+' '+k);
      }catch(e){fallo=e;S.st.finTravesia();return new Promise(()=>{});}
      return k;
    };
    await P.turno(0,a);
    if(fallo)throw fallo;
    libre();
    assert.ok(!S.st.finTravesia&&!S.st.render2);
    assert.ok(S.pl.every(p=>p.obj.parent===S.board));
    assert.equal(cola.length,0);
    if(acciones.includes(-1)){
      assert.equal(S.mec.pasajes,undefined);
      assert.ok(S.pl.every((p,i)=>p.f===18+i&&!p.abrigoRuta&&!p.impulsoRuta));
    }else{
      assert.ok(S.mec.pasajes);
      const antes=JSON.stringify(S.mec.pasajes);
      await P.turno(0,a);
      assert.equal(JSON.stringify(G.FZ_MECA.snap(S).pasajes),antes);
    }
    pasajes++;
    return {S,a};
  }
  for(const op of [0,1,2]){
    const {S}=await excursion(3,1,[op]);
    assert.ok(S.pl.every((p,i)=>!!p.impulsoRuta===(op===2)&&!!p.abrigoRuta===(op===0)&&p.f===18+i+(op===1?2:0)));
  }
  await excursion(3,0,[-1]);
  store.kFzAcertijos='1';
  for(const [semilla,[ultimo,medio]] of [[2,1],[1,0],[0,2],[1,2],[0,1],[2,0]].entries()){
    const {S}=await excursion(3,semilla,[0,2,3,1,2,(ultimo+1)%3,ultimo,medio,0]);
    assert.ok(S.pl.every((p,i)=>p.impulsoRuta&&p.f===18+i&&!p.abrigoRuta));
    assert.equal(S.mec.pasajes.op,2);
    assert.deepEqual(S.mec.pasajes.itinerario.reflejo,{clave:semilla,intentos:3,acierto:true});
    assert.equal(G.FZ_SENDAS.usar(S.pl[0],'dado').extra,2);
    assert.equal(G.FZ_SENDAS.usar(S.pl[0],'dado'),undefined);
  }
  const rechazo=await excursion(3,0,[1,2,2,1,1,0]);
  assert.ok(rechazo.S.pl.every((p,i)=>!p.impulsoRuta&&p.f===20+i));
  await excursion(3,1,[0,2,-1]);
  delete store.kFzAcertijos;
  for(const op of [0,1])for(const clave of [0,1])for(const abandona of [false,true]){
    const {S}=await excursion(7,clave,[op,2,1-clave,abandona?2:clave]);
    assert.equal(S.mec.pasajes.itinerario.muelle,op?'faros':'flores');
    assert.equal(S.mec.pasajes.itinerario.auxilio,!abandona);
    const premio=op===clave?2:abandona?0:1;
    assert.ok(S.pl.every((p,i)=>p.f===18+i+premio));
  }
  await excursion(7,1,[0,2,-1]);
  for(const pasos of [[2,0],[1,2,0],[0,2,1,0],[1,2,2,0]]){
    const {S}=await excursion(1,1,pasos);
    const d=S.mec.pasajes;
    assert.equal(d.op,pasos.length<4?2:pasos[2]===1?0:1);
    assert.deepEqual(d.itinerario.puentes,[d.op,...[0,1,2].filter(k=>k!==d.op)]);
    const vuelta=caso(1,0,'persona').S;
    vuelta.mec=G.FZ_MECA.snap(S);
    for(let j=0;j<7;j++){
      vuelta.round=d.ronda+j;
      P.restaurar(vuelta);P.restaurar(vuelta);
      const k=d.itinerario.puentes[Math.floor(j/2)];
      for(const [n,[u,v]] of [[2,6],[14,18],[19,23]].entries()){
        assert.equal(vuelta.nodes[u].nx.filter(b=>b===v).length,+(k===n));
        assert.equal(vuelta.prv[v].filter(b=>b===u).length,+(k===n));
        if(n!==k)continue;
        for(const [i,m] of [[u,v],[v,u]]){
          vuelta.rev=i===v;
          assert.equal(G.FZ_MAPA.rutas(vuelta,0,i)[m].pasos,1);
          assert.equal(P.esPuente(vuelta,i,m),true);
        }
      }
    }
  }
  await excursion(1,0,[2,-1]);
  for(const bi of [4,8]){
    const noche=bi===8,precio=noche?3:4,atributo=noche?'abrigoRuta':'impulsoRuta';
    const {S,a}=await excursion(bi,0,[3,1,0,3,0],S=>S.pl[0].items=['lento','lento','dado2']);
    const p=S.pl[0];
    assert.equal(p.f,18-precio);
    assert.equal(p.sx.spent,precio);
    assert.equal(p.items.length,3);
    assert.equal(p[atributo],true);
    assert.equal(G.FZ_RUTAS.mercado(S,0,G.FZ_BOARDS[bi].id).comprar(3),false);
    assert.ok(G.FZ_SENDAS.usar(p,noche?'red':'dado'));
    assert.equal(p[atributo],undefined);
    a.human=()=>true;
    let veces=0;
    a.ask=()=>{veces++;return 3;};
    await P.turno(1,a);await P.turno(1,a);
    assert.equal(veces,1);
    assert.equal(S.pl[1][atributo],true);
    assert.equal(S.pl[1].f,19-precio);
    await excursion(bi,0,[3,-1]);
    const gratis=await excursion(bi,0,[3,2],s=>s.pl[0].f=0);
    assert.equal(gratis.S.pl[0].f,0);
    assert.ok(!gratis.S.pl[0][atributo]);
  }
  for(const [bi,pasos,op] of [[1,[2,0],2],[3,[2],2],[7,[1,2,0],1],[8,[3,0],3],[3,[-1],null]]){
    const {S}=await excursion(bi,0,pasos,s=>{
      s.st.ahorro=true;
      s.st.tween=()=>{throw Error('No se debe dibujar el pasaje con ahorro activo');};
    });
    assert.equal(S.mec.pasajes?.op??null,op);
  }
  // Una partida v452 ya iniciada conserva sus dos puentes y su caducidad.
  const anterior=caso(1,0,'persona').S;
  anterior.mec.pasajes={id:'floracion',ronda:2,op:1,itinerario:{visitas:[0,1]}};
  for(const [edad,puente] of [1,1,0,0,-1,-1].entries()){
    anterior.round=2+edad;P.restaurar(anterior);
    for(const [j,[u,v]] of [[2,6],[14,18],[19,23]].entries())assert.equal(P.esPuente(anterior,u,v),j===puente);
  }
  // El viento se entrega al cerrar, una sola vez, sin duplicar aristas.
  const rumbos=[[0,1,0],[1,0,1],[1,1,0],[0,0,1],[0,1,1],[1,0,0]];
  for(const [k,rumbo] of rumbos.entries()){
    const inicio=k%3,otros=[0,1,2].filter(n=>n!==inicio);
    if(k%2)otros.reverse();
    const {S}=await excursion(1,k,[inicio,3,...rumbo,k%2]);
    const d=S.mec.pasajes.itinerario;
    assert.deepEqual(d.puentes,[inicio,...otros]);assert.deepEqual(d.ballena,{rumbos:rumbo,aciertos:3});
    assert(S.pl.every((p,i)=>p.impulsoRuta&&p.f===18+i));
    for(const p of S.pl){
      assert.equal(G.FZ_SENDAS.usar(p,'dado').extra,2);
      assert(!G.FZ_SENDAS.usar(p,'dado'));
    }
    for(let n=0;n<6;n++){
      S.round=6+n;P.restaurar(S);P.restaurar(S);
      for(const [j,[u,v]] of [[2,6],[14,18],[19,23]].entries()){
        assert.equal(S.nodes[u].nx.filter(b=>b===v).length,+(j===d.puentes[Math.floor(n/2)]));
      }
    }
  }
  for(const [pasos,n] of [[[1,3,2,1],0],[[2,3,0,2,1],1],[[0,3,0,1,1,0],2]]){
    const {S}=await excursion(1,0,pasos);
    assert.equal(S.mec.pasajes.itinerario.ballena.aciertos,n);
    assert(S.pl.every(p=>!p.impulsoRuta));
  }
  for(const pasos of [[0,3,-1],[1,3,0,1,0,-1]])await excursion(1,0,pasos);
  // Salir con o sin un acierto y elegir entre tres recompensas mutuamente
  // excluyentes. Los pedidos se pueden servir en ambos órdenes.
  for(const k of [0,1])for(const premio of [0,1,2]){
    const pasos=k?[0,3,1,1,0,1,premio]:[0,3,0,0,1,1,premio];
    const {S}=await excursion(7,k,pasos);
    const d=S.mec.pasajes.itinerario;
    assert.deepEqual(d.gatos,{tiendas:[k,1-k],aciertos:2,premio:[1,2,0][premio]});
    assert.equal(d.muelle,'gatos');
    assert(S.pl.every((p,i)=>p.f===18+i+(premio===2?2-k:0)&&!!p.impulsoRuta===(premio===0)&&!!p.abrigoRuta===(premio===1)));
  }
  // Los tres bordados y las tres posiciones del dango se combinan.
  for(const semilla of [2,16,17,18,32,33,34]){
    const {S}=await excursion(7,semilla,[0,3,0,semilla%3,1,(1+(semilla>>>4))%3,0]);
    assert.equal(S.mec.pasajes.itinerario.gatos.aciertos,2);
  }
  for(const [pasos,n] of [[[0,3,2],0],[[0,3,0,0,2],0],[[0,3,0,1,2],1],[[0,3,0,1,1,2],1]]){
    const {S}=await excursion(7,1,pasos);
    assert.equal(S.mec.pasajes.itinerario.gatos.aciertos,n);
    assert(S.pl.every((p,i)=>!p.impulsoRuta&&!p.abrigoRuta&&p.f===18+i+n));
  }
  for(const pasos of [[0,3,-1],[0,3,1,1,-1],[1,3,0,0,1,1,-1]])await excursion(7,0,pasos);
  for(const bi of [4,8])for(const k of [0,1,2]){
    const precio=bi===4?3:2;
    const {S,a}=await excursion(bi,k,[3,3,k,0],s=>s.pl[0].f=precio);
    assert.equal(S.pl[0].f,0);assert.equal(S.pl[0].sx.spent,precio);
    assert(S.mec.pasajes.itinerario.canje);
    a.human=()=>true;
    a.ask=(_,botones)=>{assert(botones[3].endsWith(' '+precio));return 3;};
    await P.turno(1,a);await P.turno(1,a);
    assert.equal(S.pl[1].f,19-precio);assert.equal(S.pl[1].sx.spent,precio);
  }
  await excursion(4,1,[3,3,1,-1]);
  const perdio=await excursion(8,1,[3,3,2,0]);assert.equal(perdio.S.pl[0].f,15);
  store.kFzAcertijos='1';
  const mixta=await excursion(3,0,[0,2,2,1,2,0,0],s=>s.pl[0].lan=2);
  assert(mixta.S.pl.every((p,i)=>i===0?p.abrigoRuta&&!p.impulsoRuta:p.impulsoRuta&&!p.abrigoRuta));
  const desandar=await excursion(3,0,[0,2,2,1,2,3,0]);
  assert.equal(desandar.S.mec.pasajes.op,0);
  const simple=await excursion(3,0,[0,2,2,1,2,0,1]);
  assert(simple.S.pl.every(p=>p.impulsoRuta&&!p.abrigoRuta));
  await excursion(3,0,[0,2,2,1,2,0,-1]);
  for(const [bi,pasos] of [[1,[0,3,0,1,0,1]],[7,[0,3,0,0,1,1,1]],[3,[0,2,2,1,2,0,0]],[4,[3,3,0,0]]]){
    const {S}=await excursion(bi,0,pasos,s=>{
      s.st.ahorro=true;
      s.st.tween=()=>{throw Error('El modo ligero no usa mallas adicionales');};
    });
    assert(S.mec.pasajes.itinerario);
  }
  store.kFzHorizonte='0';
  for(const [bi,pasos] of [[1,[0,0]],[7,[0,0]],[3,[0,2,2,1,0]],[8,[3,0]]])await excursion(bi,0,pasos);
  delete store.kFzHorizonte;
  console.log(pasajes,'viajes,',cuadros,'cuadros. Rutas reversibles, controles, CPU, premios, memoria, álbum, cancelación y guardado verificados.');
})().catch(e=>{console.error(e);process.exitCode=1;});
