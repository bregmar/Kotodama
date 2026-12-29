// node tools/fiesta-sora463.js · portal y circuito, con el grafo real del Fuji.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const leer=f=>fs.readFileSync(__dirname+'/../fiesta'+(f?'-'+f:'')+'.js','utf8');
const G={},K={games:G},win={K};
new Function("window",fs.readFileSync(__dirname+"/../vendor/three.js","utf8"))(win);
for(const f of ['boards','scene','fx2','scene2','mecanica','sora'])
  new Function('window','K','localStorage','document',leer(f))(win,K,{},{addEventListener(){}});
const C=G.FZ_SORA;
const bi=G.FZ_BOARDS.findIndex(b=>b.id==='chureito');
let s,frames=0,tiradas=0,total=0;
G._fz=()=>s;G.FZ_PRECIO_SELLO=S=>G.FZ_ECONOMIA.precio(S);
G.FZ_ITEMS={dado2:{n:'Doble'},lento:{n:'Lento'}};
const vacio=()=>{};
function ficha(){
  return {userData:{set(){},off(){this.fin=true;}}};
}
function caso(round=6,rounds=25){
  const {N:nodes}=G.FZ_LAYOUT[bi]();
  const pl=[1,18,11,16].map((pos,j)=>({
    pos,lan:0,name:'Jugador '+j,obj:{userData:{}},f:25,hist:[],items:[],sx:{steps:0,lost:0,shrine:0}
  }));
  s={bi,nodes,round,rounds,mec:{},pts:nodes,st:{},pl};
  const S=s,orden=[],preguntas=[];
  const A={S,human:i=>i===0,act:vacio,hud:vacio,placeAll:vacio,esc:t=>t,sfx:{},
    banner:t=>orden.push(t),stepBadge:ficha,ask(t){preguntas.push(t);return 1;},
    rollDice(i,n){assert.equal(n,1);tiradas++;orden.push('dado');return {n:4,num:ficha()};},
    addF(i,n){pl[i].f+=n;if(n<0)pl[i].sx.lost-=n;}
  };
  G.FZ_CIELO={
    portal(a,b){assert.equal(a,S);if(b)assert.equal(b.viajeros.length,4);},
    async abrir(a,i,d){
      assert.equal(a.S,S);assert.equal(d.desde,C.posicion(S,i));assert.equal(d.total,14);
      assert.equal(d.casillas[d.total],'goshuin');assert.equal(d.viajeros[i],d.desde);
      orden.push('abrir');
      return {async caminar(de,a,n){assert(de>=0&&a<=14&&a>de);assert(n);frames+=a-de;orden.push('pasos');},
        async premio(t,l){assert(t&&l);orden.push('premio');},
        async cerrar(fin){orden.push('cerrar');if(fin&&S===s)assert.equal(C.posicion(S,i),-1);}};
    }
  };
  return {S,A,pl,orden,preguntas};
}
const src=leer('');
const tramo=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const walk=new Function('S','A','G','noop',`
const choose=i=>(S.pl[i].pos+(S.rev?-1:1)+26)%26,stepFx=noop,hopTo=noop,sealToll=noop;
const mecA=()=>A,soraA=mecA;
${tramo('const walk = async (i, n, num)','const useItem =')}
return walk`);
(async()=>{
  {
    const {S,A,pl,orden,preguntas}=caso();
    assert(C.abrir(S,0,true));assert(!C.abrir(S,0,true));
    const inicio=C.portal(S);
    assert.equal(inicio.restante,7);
    assert.deepEqual(inicio.viajeros,[0,-1,-1,-1]);
    await Promise.all([C.turno(A,0),C.turno(A,0)]);
    assert.equal(tiradas,1);assert.equal(C.posicion(S,0),4);assert.equal(pl[0].sx.steps,4);
    assert.deepEqual(orden.filter(t=>!t.includes('<')),['abrir','dado','pasos','premio','cerrar']);
    S.mec=G.FZ_MECA.snap(S);
    const saldo=pl[0].f;
    await C.turno(A,0);assert.equal(tiradas,1);assert.equal(pl[0].f,saldo);
    S.round+=6;assert.equal(C.portal(S).restante,1);
    pl[1].pos=inicio.pos;assert(await C.ofrecer(A,1,2));await C.turno(A,1,2);
    assert.equal(tiradas,1);assert.deepEqual(C.portal(S).viajeros,[4,2,-1,-1]);
    S.round++;pl[2].pos=inicio.pos;
    assert.equal(C.portal(S).restante,0);assert(!await C.ofrecer(A,2));
    assert(!await C.ofrecer(A,1));S.rev=true;
    while(C.activo(S,0)||C.activo(S,1)){
      await C.turno(A,0);await C.turno(A,1);
      S.round++;S.mec=G.FZ_MECA.snap(S);assert(S.round<25);
    }
    assert.equal(C.portal(S),null);
    assert.equal(pl[0].lan,1);assert.equal(pl[1].lan,1);assert.equal(pl[1].pos,inicio.pos);
    assert.equal(pl[0].sx.steps,14);assert.equal(pl[1].sx.steps,14);assert.equal(pl[0].sx.lost,0);
    assert.equal(preguntas.length,1);assert.match(preguntas[0],/goshuin/);
    assert(!await C.ofrecer(A,1));
    const fin=pl[0].f;
    await C.turno(A,0);assert.equal(pl[0].lan,1);assert.equal(pl[0].f,fin);
  }
  for(const rev of [false,true])for(const quedan of [0,1,4,16])for(const aceptar of [false,true]){
    const {S,A,pl}=caso();S.rev=rev;
    C.abrir(S,1,true);const at=C.portal(S).pos;
    pl[0].pos=at+(rev?1:-1);
    let invitaciones=0;
    A.ask=()=>{invitaciones++;return +aceptar;};
    S.nodes.forEach(n=>n.k='blue');
    const num=ficha();num.userData.rutaSora=true;
    await walk(S,A,G,vacio)(0,quedan+1,num);
    assert.equal(invitaciones,1);assert.equal(C.activo(S,0),aceptar);
    assert.equal(pl[0].sx.steps,1+(aceptar?Math.min(13,quedan):quedan));
    if(aceptar){
      assert.equal(pl[0].pos,at);assert.equal(C.posicion(S,0),Math.min(13,quedan));
      assert.equal(pl[0].lan,0);assert(num.userData.fin);
    }else{
      pl[0].pos=at;assert(!await C.ofrecer(A,0));
      assert.equal(invitaciones,1);
    }
  }
  for(const anticipo of [0,1,2,3,4,5,6])for(const turno of [2,6,12])
    for(const cara of [1,2,3,4,5,6])for(const saldo of [0,25])for(const comprar of [0,1]){
      const {S,A,pl}=caso(turno);
      pl[0].f=saldo;pl[0].items=['lento','lento','lento'];
      C.abrir(S,1,true);S.round+=anticipo;pl[0].pos=C.portal(S).pos;
      A.rollDice=()=>({n:cara,num:ficha()});
      assert(await C.ofrecer(A,0));
      A.ask=()=>comprar;
      const inicio=S.round;
      while(C.activo(S,0)){
        S.rev=!S.rev;
        if(S.round>20)S.fin5={cheap:true};
        const antes=pl[0].f;
        await C.turno(A,0);
        if(pl[0].lan)assert.equal(antes-pl[0].f,G.FZ_PRECIO_SELLO(S)-4);
        const partida=JSON.stringify(S.mec);
        S.mec=G.FZ_MECA.snap(S);await C.turno(A,0);
        assert.equal(partida,JSON.stringify(S.mec));
        assert(pl[0].f>=0);assert.equal(pl[0].items.length,3);
        if(!C.activo(S,0))break;
        S.round++;assert(S.round<=S.rounds);
      }
      assert(S.round>inicio);
      assert.equal(pl[0].sx.shrine,pl[0].lan);
      if(!comprar)assert.equal(pl[0].lan,0);
      else if(saldo===25)assert.equal(pl[0].lan,1);
      total++;
    }
  {
    const {S,A,pl}=caso(9,10);
    C.abrir(S,0,true);assert.equal(C.portal(S).restante,1);
    G.FZ_CIELO.abrir=()=>undefined;
    await C.turno(A,0);assert.equal(C.posicion(S,0),4);
    S.round++;S.fin5={cheap:true};await C.turno(A,0);
    assert.equal(pl[0].lan,1);assert.equal(pl[0].f,25+2-16);
    const otro=caso(10,10);assert(!C.abrir(otro.S,0,true));
  }
  {
    const {S,A,pl}=caso();C.abrir(S,0,true);
    A.rollDice=()=>{s=null;return {n:6,num:ficha()};};
    await C.turno(A,0);assert.equal(C.posicion(S,0),0);assert.equal(pl[0].f,25);
  }
  {
    const {S,A,pl}=caso();C.abrir(S,0,true);
    G.FZ_CIELO.abrir=()=>undefined;pl[0].obj=null;
    await C.turno(A,0);assert(C.posicion(S,0)>0);
  }
  console.log('Sora · '+total+' circuitos, '+frames+' pasos, 16 cruces, cierre del portal, CPU, reversa, carga, salida y rescate.');
})().catch(e=>{console.error(e);process.exitCode=1;});
