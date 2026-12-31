// Sin cuentas ni red. Perfiles sintéticos, copia de turno y mecánicas reales.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(f+'.js','utf8'),core=leer('core2'),fiesta=leer('fiesta');
const fusion=new Function('K',core.slice(core.indexOf('const mergeP0 ='),core.indexOf('\n};',core.indexOf('const mergeP0 ='))+3)+'return mergeP0')({unionFixes(){}});
let s;const datos={},guardados=[],cartas=[],album=[];
const G={_fz:()=>s,FZK:{ovl(){return {remove(){}};}},FZ_ALBUM:{descubrir:(s,i,id)=>album.push([i,id])}};
global.window=global;global.document={addEventListener(){},createElement:()=>({getContext(){}})};global.localStorage=datos;
require('../vendor/three.js');
const K=global.K={games:G,state:{profiles:{}},fichas:q=>q.fiesta,save:id=>guardados.push(id)};
for(const f of ['fiesta-boards','fiesta-scene','fiesta-scene2','fiesta-nara','fiesta-shibuya','fiesta-mecanica','fiesta-noche','fiesta-jizo','fiesta-fx2','fiesta-cuentos'])require('../'+f+'.js');
const snap=new Function('G',fiesta.slice(fiesta.indexOf('const fzPlain ='),fiesta.indexOf('const fzRestore ='))+'return fzSnap;')(G);
const c=G.FZ_CUENTOS,perfil=(id,nidos=[])=>({id,fiesta:{nidos}});
const plaza=(pid,kind='human')=>({pid,kind,name:pid,f:20,lan:0,pos:0,items:[],sx:{lost:0,shrine:0,spent:0}});
const partida=(seleccion=[0,1],rounds=25)=>{
  cartas.length=album.length=guardados.length=0;
  s={pl:[plaza('a'),plaza('b'),plaza('n','cpu')],st:{ahorro:true},bi:2,round:1,rounds,who:1,fastCpu:true,mec:{}};
  return {S:s,esc:t=>t,human:i=>s.pl[i].kind==='human',
    ask(){assert.fail('El nido ya no pregunta');},
    focus(){},act(){},banner(){},sleep(){},hud(){}};
};
const ronda=async(A,r)=>{
  s.round=r;await c.ronda(A);s.mec.cuentos.dias={};
  assert.equal(s.who,1);assert(s.fastCpu);
};
function restaurar(){
  const copia=JSON.stringify(snap(s,{ph:"t",i:0}).mec);
  assert(!/profiles|nidos|[Cc]olección|pid|camara/.test(copia));
  s.mec=JSON.parse(copia);c.restaurar(s);
}
// Azar que entrega a la plaza 0 y a la 1 el huevo pedido (solo cuenta entre los que le faltan).
const reparte=(...veces)=>{let k=0;Math.random=()=>((veces[k++%veces.length]+.01)/3);};
async function perfiles(){
  const p=K.state.profiles={a:perfil('a',[0]),b:perfil('b',[2])};
  datos.kFzNidos='7';
  let A=partida();reparte(0);await ronda(A,1);
  const crias=[s.mec.cuentos.nido,...s.mec.cuentos.otros];
  const suyo=i=>crias.find(e=>e.i===i);
  assert.equal(suyo(0).fase,0);assert.equal(suyo(1).fase,0);
  assert.notEqual(suyo(0).comida,0,'Primero sale un amigo que falta');assert.notEqual(suyo(1).comida,2);
  assert(!c.bono(s,0,'dado',1,true));restaurar();await ronda(A,3);restaurar();await ronda(A,6);
  assert.deepEqual(guardados.slice().sort(),['a','b']);
  assert.equal(p.a.fiesta.nidos.length,2);assert.equal(p.b.fiesta.nidos.length,2);assert.equal(datos.kFzNidos,'7');
  assert.deepEqual(fusion(p.b,perfil('b',[1,0])).fiesta.nidos.sort(),[0,1,2]);
  A=partida();s.pl[1].dev='mando';await ronda(A,1);
  delete s.pl[1].dev;restaurar();await ronda(A,6);assert.equal(guardados.length,0);
  K.state.profiles={a:perfil('a')};A=partida();await ronda(A,1);
  assert.deepEqual(K.state.profiles.a.fiesta.nidos,[0,1,2]);assert.equal(datos.kFzNidos,undefined);
  assert.deepEqual(guardados,['a']);K.state.profiles={};
}
async function equilibrio(){
  let casos=0,ayudas=0;
  for(let bi=0;bi<G.FZ_BOARDS.length;bi++)for(let n=5;n<=25;n++)for(let k=0;k<3;k++){
    const A=partida([k,k],n);s.bi=bi;await ronda(A,1);
    const usadas=[0,0,0],ultima=[0,0,0];
    for(let r=1;r<=n;r++){
      s.fin5=r>n-5?{cheap:true,red:true}:null;
      await ronda(A,r);
      for(let i=0;i<3;i++){
        for(const [accion,precio] of [['dado',6],['dado',2],['blue',0],['red',0],['sello',20],['tienda',5]]){
          if(accion==='dado'&&precio===6)assert(!c.bono(s,i,accion,precio));
          if(s.fin5&&['red','sello'].includes(accion))assert(!c.bono(s,i,accion,precio));
          const previo=JSON.stringify(s.mec),oferta=c.bono(s,i,accion,precio);
          assert.equal(JSON.stringify(s.mec),previo);
          const real=c.bono(s,i,accion,precio,true);
          assert.deepEqual(real,oferta);
          if(!real)continue;
          assert(r>=Math.min(n-1,6)&&(!ultima[i]||r-ultima[i]>=6));
          assert.equal(real.extra,1);usadas[i]++;ultima[i]=r;
          restaurar();assert(!c.bono(s,i,accion,precio,true));
        }
      }
    }
    assert.deepEqual(usadas,Array(3).fill(n<15?1:2));
    casos++;ayudas+=usadas.reduce((x,y)=>x+y);
  }
  console.log(casos+' combinaciones y '+ayudas+' ayudas verificadas tras guardado. Límites iguales para personas y CPU.');
}
async function precios(){
  reparte(2);const A=partida();await ronda(A,1);await ronda(A,6);
  s.pl[0].f=1;assert(!c.bono(s,0,'red',0,true));s.pl[0].f=3;
  assert(c.bono(s,0,'red',0,true));assert(!c.bono(s,0,'blue',0,true));
  let confirma=0,solicitud;
  const entorno={S:s,G,SELLO:20,K,focus(){},tone(){},esc:t=>t,human:i=>true,
    ask:html=>{solicitud=html;return confirma;},addF:(i,n)=>{s.pl[i].f+=n;},hud(){},sealCine(){}};
  const ejecutar=texto=>new Function(...Object.keys(entorno),texto)(...Object.values(entorno));
  const santuario=ejecutar(fiesta.slice(fiesta.indexOf('const sello = i =>'),fiesta.indexOf('const mecA ='))+
    fiesta.slice(fiesta.indexOf('const shrineStop ='),fiesta.indexOf('const evApply ='))+'return shrineStop');
  const coste=G.FZ_ECONOMIA.precio(s);
  assert.equal(G.FZ_PRECIO_SELLO(s),coste);assert.equal(G.FZ_PRECIO_SELLO(s,1),coste-1);
  s.pl[1].f=coste-1;
  await santuario(1);assert.match(solicitud,/Mugi/);assert.equal(s.pl[1].f,coste-1);
  confirma=1;await santuario(1);assert.equal(s.pl[1].f,0);assert.equal(s.pl[1].lan,1);
  assert.equal(G.FZ_PRECIO_SELLO(s,1),coste);
  s.round=12;s.pl[1].f=50;
  const it=G.FZ_ITEMS={prueba:{cost:8,n:'prueba'}};
  const reacciones=[];
  Object.assign(entorno,{notarPremio:(i,tipo)=>reacciones.push([i,tipo]),human:()=>false,cpuLv:()=>2,Math:{random:()=>0},sfx:{coin(){}},banner(){}});
  G.FZ_HOJU=null;G.FZ_ICO=()=>'';G.FZ_ECONOMIA.disponible=()=>7;
  const tienda=ejecutar(fiesta.slice(fiesta.indexOf('const shopStop ='),fiesta.indexOf('// santuario:'))+'return shopStop');
  await tienda(1);assert.equal(s.pl[1].f,43);assert.equal(it.prueba.cost,8);assert.equal(s.pl[1].sx.spent,7);
  await tienda(1);assert.equal(s.pl[1].f,43);assert.deepEqual(s.pl[1].items,['prueba']);
  assert.deepEqual(reacciones,[[1,'objeto']],'Solo se festeja la compra realizada');
}
async function mallas(){
  const A=partida([0,1]);
  s.board=new THREE.Group();
  s.st={s:s.board,cam:new THREE.PerspectiveCamera(),upd:[]};
  for(const p of s.pl)p.obj=new THREE.Group();
  for(const r of [1,3,6]){
    await ronda(A,r);
    for(let j=0;j<30;j++){
      c.montar(s,j%3);
      for(const fn of [...s.st.upd])fn(j,.016);
      assert.equal(s.board.children.filter(g=>g.visible).length,1);
      assert.equal(s.st.upd.length,Math.min(3,s.board.children.length));
      if(j>2)assert.equal(s.board.children.length,3);
    }
    restaurar();
  }
  s.st.ahorro=true;
  for(const fn of [...s.st.upd])fn(1,.016);
  assert.equal(s.st.upd.length,0);assert.equal(s.board.children.length,0);
}
(async()=>{
  await perfiles();await equilibrio();await precios();await mallas();
  console.log('Perfiles, migración, conexión remota, retirada, fusión, y precios verificados.');
})().catch(e=>{console.error(e);process.exitCode=1;});
