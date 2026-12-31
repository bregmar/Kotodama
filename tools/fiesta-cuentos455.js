// Prueba de calendario, entradas simultáneas, guardado y límites del atajo.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
let s;const prefs={},album=[];
const G={_fz:()=>s,FZK:{ovl(){return {remove(){}};}},FZ_ALBUM:{descubrir:(s,i,id)=>album.push(id)}};
for(const name of ['feria','cuentos'])new Function('K','localStorage','window',fs.readFileSync('fiesta-'+name+'.js','utf8'))({games:G},prefs,{});
const f=G.FZ_FERIA,c=G.FZ_CUENTOS;
for(let bi=0;bi<10;bi++)for(let n=5;n<=25;n++)for(let h=0;h<6;h++){
  const dias=f.agenda(n,h);f.noches(n,dias);
  const plan=c.agenda(n,bi,dias);
  if(n>=12)assert(plan.tambor&&plan.tinta&&plan.tambor!==plan.tinta);
  for(const j of Object.values(plan))if(j)assert(!dias[j]&&j!==n-4&&j!==n-2&&j>1&&j<n);
  const compas=c.compas(bi);assert.equal(compas.length,8);
  for(const m of compas){
    assert(!c.acertar(m,m.t-211,0));assert(!c.acertar(m,m.t+211,0));
    for(let i=0;i<4;i++)assert(c.acertar(m,m.t+210,i)&&!c.acertar(m,m.t+210,i));
  }
}
assert.deepEqual([0,14,15,25,26,32].map(k=>c.nota(k,32)),[0,0,1,1,2,2]);
const nuevo=()=>({sx:{mini1:0,evt:0,blue:0,short:0},pos:0,lan:0,f:8});
const nodos=()=>Array.from({length:6},(_,i)=>({k:'blue',nx:[(i+1)%6]}));
for(const [k,v] of Object.entries({k:'red',cost:1,mec:1,hub:1,k2:'foo'})){
  const nodes=nodos();nodes[2][k]=v;
  assert.equal(c.atajo({nodes},nuevo()).length,k==='k2'?3:1);
}
const nodes=nodos();
assert.deepEqual(c.atajo({nodes,pl:[{pos:2}]},nuevo()),[1]);
assert.deepEqual(c.atajo({nodes,shrineAt:2},nuevo()),[1]);
G.FZ_MAPA={cerrado:(s,k)=>k===2};
assert.deepEqual(c.atajo({nodes},nuevo()),[1]);delete G.FZ_MAPA;
assert.deepEqual(c.atajo({nodes,marks:{2:true}},nuevo()),[1]);
assert.deepEqual(c.atajo({nodes,rev:true,prv:[[5],[0],[1],[2],[3],[4]]},nuevo()),[5,4,3]);
nodes[1].nx.push(3);assert.deepEqual(c.atajo({nodes},nuevo()),[1]);
(async()=>{
  let pulsos=0;
  for(let comida=0;comida<3;comida++)for(let especie=0;especie<3;especie++){
    s={pl:[nuevo(),nuevo()],st:{ahorro:true},bi:2,round:1,rounds:25,who:1,fastCpu:true,mec:{},nodes:nodos()};
    const A={S:s,esc:()=>'',human:i=>!i,ask(){assert.fail('Los cuentos ya no preguntan');},focus(){},act(){},banner(){},sleep(){},hud(){},walk(i,x){assert.equal(x,3);s.pl[i].pos+=x;pulsos++;}};
    prefs.kFzNidos='0';Math.random=()=>((comida-s.bi+3)%3)/3+.01; // el huevo sale al azar: aquí toca el que se prueba
    await c.ronda(A);
    assert.equal(s.who,1);assert(s.fastCpu);
    const d=s.mec.cuentos;d.dias={tinta:8,tambor:15};
    assert.equal(c.especie(s.pl[0],d.nido),comida);
    s.round=3;await c.ronda(A);assert.equal(d.nido.fase,1);
    s.pl[0].sx[['mini1','short','blue'][especie]]=2;
    s.round=6;await c.ronda(A);assert.equal(d.nido.tipo,especie);
    assert.equal(d.nido.fase,2);
    s.round=8;await c.ronda(A);assert(!s.mec.cuentos.sumi,'La tormenta de tinta ya no aparece');
    // Una partida guardada con la tormenta a medias la cierra sin preguntar.
    s.mec.cuentos.sumi={inicio:8,i:0,reto:0,acierto:false,colores:[]};s.round=9;await c.ronda(A);assert(s.mec.cuentos.sumi.fin);
    s.mec=JSON.parse(JSON.stringify(s.mec));c.restaurar(s);
    s.round=15;A.ask=()=>1;await c.ronda(A);assert(s.mec.cuentos.paso);
  }
  assert.equal(pulsos,0);assert.equal(album.length,9);assert.equal(prefs.kFzNidos,'4');
  const p={tintaEscudo:true,tintaPaso:2};
  assert(c.usar(p,'red')&&!c.usar(p,'red'));
  assert.equal(c.usar(p,'dado').extra,2);assert(!c.usar(p,'dado'));
  console.log('1260 calendarios, 40320 toques válidos, nueve historias restauradas y tres criaturas.');
})().catch(e=>{console.error(e);process.exitCode=1;});
