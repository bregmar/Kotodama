'use strict';
const path=require('node:path'),assert=require('node:assert/strict');
global.K={games:{}};global.window=global;global.localStorage={};
for(const f of ['latidos','paseo','pistas'])require(path.resolve(process.argv[2],f+'.js'));
const {FZ_PASEO:p,FZ_LATIDOS:l,FZ_PISTAS:cartas}=K.games;
for(const id of Object.keys(cartas.perfiles))for(const en of [true,false]){
  const par=cartas.ejemplo(id,en);assert(par&&par.length===2&&par.every(x=>x.length&&x.length<55),id);
  assert(!par.join('').includes('DEDO'));
}
assert.equal(Object.keys(cartas.perfiles).length,131);
assert.deepEqual(Object.keys(l.andares).sort(),Object.keys(l.reparto).sort());
for(const pj of Object.keys(l.andares)){
  for(const hz of [20,30,60]){
    const g={userData:{pj}};
    for(let i=0;i<4*hz;i++){
      const marcha=i<hz*2;
      const a=l.cuadro(g,1/hz,false,marcha,marcha?1.3:0,marcha?.32:0,0,false);
      for(const k of ['alto','giro','ladea','cola','pecho','ojos'])assert(Number.isFinite(a[k]),pj+' '+k);
      if(i===hz)assert(a.avance>1);
      if(i===4*hz-1)assert(a.avance<.00001&&Math.abs(a.cola)<.001,pj);
    }
  }
}
const vec=()=>({set(x,y,z){Object.assign(this,{x,y,z})},setScalar(x){this.esc=x}});
const g={position:vec(),scale:vec(),rotation:vec()};
const guia={s:.93,g,u:{uTail:{},uTilt:{},uBow:{},uYaw:{},cvPaso:{value:[0,0,0,0]}}};
require(path.resolve(process.argv[2],'three.js'));
const st={sikaTV:{guia,H:()=>0},s:new THREE.Scene(),upd:[]},s={board:st.s,st,pts:[{x:0,y:0,z:0},{x:0,y:0,z:4}]};
K.games.FZ_VERBENA={tema:()=>[0,0,0,0xffeeaa]};
p.preparar(s);
assert.equal(st.upd.length,1);
for(let i=0;i<150;i++){
 const cerrar=p.abrir(s,0,[{b:1,blocked:i%2}],1,false),q=st.cruceTV;
 if(i%2)assert.equal(q.meta,undefined);
 else{
  assert.equal(q.meta,1);
  let x,z;
  for(let j=0;j<240;j++){
    q.t=j/60;
    p.guiar(st.sikaTV,q,...s.pts);
    assert(g.position.y>=0&&g.position.y<.24);
    if(j)assert(Math.hypot(g.position.x-x,g.position.z-z)<.05);
    x=g.position.x;z=g.position.z;
  }
  assert(g.visible&&g.scale.x===.93&&z>1.8);
 }
 cerrar();for(let j=0;j<17;j++)st.upd[0](j/60,1/60);
 assert(!g.visible&&!st.cruceTV);
}
console.log('Cruces · 150 aperturas, caminos abiertos y bloqueados, 19 andares y 131 guías en ambos idiomas.');
// Recorrer las bifurcaciones reales, incluidas la ladera de Wakakusa y
// las linternas de Kasuga. H procede de la misma malla de terreno del juego.
const G=K.games;G.FZ_BOARDS=[];G.FZ_LAYOUT=[];G.FZ_SCENE={};
global.document={addEventListener(){}};
for(const f of ['fiesta-scene2','fiesta-nara','fiesta-mapa'])require(path.resolve(process.argv[2],f+'.js'));
const {N,shrine}=G.FZ_LAYOUT[0]();
const partida={nodes:N,pts:N,pl:[{f:16}],st,prv:N.map(()=>[]),shrineAt:shrine};
N.forEach((n,k)=>n.nx.forEach(j=>partida.prv[j].push(k)));
const H=(x,z)=>G.FZ_S2.H(G.FZ_S2.W.nara,x,z);
let ensayos=0;
for(const rev of [false,true])for(const senbei of [false,true]){
  partida.rev=rev;partida.pl[0].senbei=senbei;
  N.forEach((a,k)=>{
    const rutas=rev?partida.prv[k]:a.nx;
    if(rutas.length<2)return;
    const sug=G.FZ_MAPA.consejo(partida,0,k,G.FZ_NARA.goals(partida,partida.pl[0]),senbei?0:6);
    if(!sug)return;
    ensayos++;
    const cerrar=p.abrir(partida,k,rutas.map(b=>({b})),sug.salida,false);
    const b=N[sug.salida],q=st.cruceTV;
    let anterior;
    for(let j=1;j<180;j++){
      q.t=j/60;
      p.guiar({guia,H},q,a,b);
      assert(g.visible,'Falta el guía en '+k+' → '+sug.salida+' en '+j);
      const {x,y,z}=g.position;
      assert(y>=H(x,z)-.001&&y-H(x,z)<=.231);
      if(anterior)assert(Math.hypot(anterior.x-x,anterior.y-y,anterior.z-z)<.106);
      for(const n of N)assert(Math.hypot(n.x-x,n.z-z)>1.16,'Cruza una base en '+k);
      anterior={x,y,z};
    }
    cerrar();
  });
}
assert(ensayos>=15);
console.log('Nara ·',ensayos,'indicaciones sobre el terreno, en ambos sentidos, con y sin galletas');

for(const k of [0,.25,.5,.75,1]){
  p.patas(guia,k);
  const [x,z]=guia.u.cvPaso.value;
  assert(Math.max(Math.abs(x),Math.abs(z))<.5);
  if(k===0||k===1)assert(!x&&!z);
  if(k===.5)assert(x>0&&z<0);
}

// El mono sólo debe tocar el suelo en los dos extremos de cada salto,
// también si la víctima y quien recibe las monedas comparten espacio.
async function probarMono(){
  G.FZ_BOARDS=['sensoji','chureito','katsuoji'].map(id=>({id,rules:[]}));
  require(path.resolve(process.argv[2],'fiesta-scene.js'));
  const v=(...xyz)=>new THREE.Vector3(...xyz);
  const objeto=x=>{const o=new THREE.Group();o.position.set(x,0,0);return o};
  for(const hz of [20,30,60])for(const lejos of [0,14])for(const reducido of [false,true]){
    localStorage.kFzCam=reducido?'0':'1';
    const mono=objeto(0),ruta=[],pl=[{f:0,obj:objeto(lejos)},{f:23,obj:objeto(0)}];
    const saltos=[];
    mono.userData.act=nombre=>{if(nombre==='jump')saltos.push(nombre)};
    G.FZ_GENTE={load:async()=>mono};
    const st={s:new THREE.Scene(),look(pt){assert(pt.toArray().every(Number.isFinite))},
      async tween(ms,fn,ease){
        const cuadros=Math.ceil(ms*hz/1000);
        let distancia=-1;
        for(let i=0;i<=cuadros;i++){
          fn(ease(i/cuadros));
          const m=mono.position;
          assert(m.y>=0 && mono.quaternion.toArray().every(Number.isFinite));
          if(!i)ruta.push(m.clone());
          const d=Math.hypot(m.x-ruta.at(-1).x,m.z-ruta.at(-1).z);
          assert(d>=distancia-.00001);distancia=d;
        }
        ruta.push(mono.position.clone());
      }};
    const A={S:{pl,st},banner:async()=>{},sleep:async()=>{},act(){},addF(i,n){pl[i].f+=n}};
    await G.FZ_SCENE.katsuoji.event(0,A,{ev:'monkey'});
    assert.equal(saltos.length,reducido?0:3);
    assert.equal(mono.parent,null);assert.deepEqual(pl.map(p=>p.f),[6,17]);
    assert.equal(ruta.length,6);assert(ruta[1].distanceTo(v(.8,0,.6))<.0001);
    assert(ruta[3].distanceTo(v(lejos+.8,0,.6))<.0001);
  }
  console.log('Minoh · 36 saltos con y sin movimiento reducido a 20, 30 y 60 Hz.');
}
probarMono().catch(e=>{console.error(e);process.exitCode=1});
