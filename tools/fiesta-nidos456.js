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
    ask:(html,btns)=>{cartas.push([s.who,html,...btns]);return seleccion[s.who];},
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
async function perfiles(){
  const p=K.state.profiles={a:perfil('a',[0]),b:perfil('b',[2])};
  datos.kFzNidos='7';
  let A=partida();await ronda(A,1);
  assert.equal(cartas.length,2);assert.match(cartas[0][2],/Equipar/);assert.doesNotMatch(cartas[1][2],/Equipar/);
  assert.doesNotMatch(cartas[0][4],/Equipar/);assert.match(cartas[1][4],/Equipar/);
  assert.equal(s.mec.cuentos.nido.fase,2);assert(!c.bono(s,0,'dado',1,true));
  assert.equal(s.mec.cuentos.otros[0].fase,0);restaurar();await ronda(A,3);
  assert.equal(s.mec.cuentos.otros[0].fase,1);restaurar();await ronda(A,6);
  assert.deepEqual(guardados,['b']);assert.deepEqual(p.a.fiesta.nidos,[0]);assert.deepEqual(p.b.fiesta.nidos,[2,1]);
  assert.deepEqual(album,[[1,'sui']]);assert.equal(datos.kFzNidos,'7');
  assert.deepEqual(fusion(p.b,perfil('b',[1,0])).fiesta.nidos.sort(),[0,1,2]);
  A=partida([3,3]);await ronda(A,1);await ronda(A,6);
  assert(!c.bono(s,0,'dado',1,true));assert.equal(c.pista(s,0),'');assert.equal(guardados.length,0);
  A=partida([1,0]);s.pl[1].dev='mando';await ronda(A,1);
  assert(!/Equipar|Colección/.test(JSON.stringify(cartas)));
  delete s.pl[1].dev;restaurar();await ronda(A,6);assert.equal(guardados.length,0);
  K.state.profiles={a:perfil('a')};A=partida([2,3]);await ronda(A,1);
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
  const A=partida([1,2]);await ronda(A,1);await ronda(A,6);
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
async function tinta(){
  // Ocho combinaciones de los tres retos. Misma prueba con y sin rescatar
  // los colores. Ningún color se obtiene sólo por dejar pasar la ronda.
  for(const rescatar of [false,true])for(let mask=0;mask<8;mask++){
    const A=partida([3,3]);s.nodes=[{k:'red',nx:[1]},{k:'blue',nx:[0]}];
    await ronda(A,1);s.mec.cuentos.dias={tinta:9};
    A.ask=()=>mask&1?2:0;await ronda(A,9);
    let t=s.mec.cuentos.sumi;
    assert.equal(t.azul,true);
    assert.equal(t.colores.length,mask&1);
    assert.match(c.pista(s,0),/azul/);
    assert.equal(c.pintar(s,0),undefined);
    if(mask&2){
      s.pl[1].pos=1;
      assert.match(c.pintar(s,1),/de 3/);
      assert.equal(c.pintar(s,1),undefined);
    }
    restaurar();t=s.mec.cuentos.sumi;
    c.resultado(s,[],'grupo');assert(!t.podio);
    c.resultado(s,mask&4?[1,0]:[1],['grupo','equipo','pixel'][mask%3]);
    c.resultado(s,[0],'grupo');
    const n=Number(!!(mask&1))+Number(!!(mask&2))+Number(!!(mask&4));
    assert.equal(t.colores.length,n);assert.equal(new Set(t.colores).size,n);
    assert.equal(t.podio.primero,!!(mask&4));
    restaurar();t=s.mec.cuentos.sumi;
    const pendientes=t.metas.filter(k=>!t.colores.includes(k));
    A.ask=(_,botones)=>{
      if(botones.length===2)return mask%2;
      const j=pendientes.shift();return rescatar?j:(j+1)%3;
    };
    await ronda(A,10);await ronda(A,10);
    assert.equal(pendientes.length,0);
    const total=rescatar?3:n;
    assert.equal(t.colores.length,total);assert(t.fin);
    assert.equal(album.filter(x=>x[1]==='tinta').length,Number(total===3));
    const p=s.pl[0],accion=total>=2&&mask%2?'red':'dado';
    const premio=c.usar(p,accion);
    assert.equal(!!premio,total>0);
    if(premio&&accion==='dado')assert.equal(premio.extra,total===3?2:1);
    assert(!c.usar(p,'red'));assert(!c.usar(p,'dado'));
    restaurar();await ronda(A,11);assert(!p.tintaEscudo&&!p.tintaPaso);
  }
  // Guardado antiguo con primer pigmento equivocado y sin azul libre.
  const A=partida([3,3]);s.nodes=[{k:'red',nx:[1]},{k:'blue',cost:5,nx:[]}];
  await ronda(A,1);s.round=9;
  s.mec.cuentos.sumi={inicio:9,i:0,reto:2,acierto:false,colores:[1]};
  restaurar();assert.match(c.pista(s,1),/distintas/);
  assert(!c.pintar(s,0));assert(!c.pintar(s,1));
  s.pl[1].pos=1;assert.match(c.pintar(s,1),/2 de 3/);
  restaurar();c.resultado(s,[0],'pixel');
  A.ask=()=>1;await ronda(A,10);assert(s.pl[0].tintaEscudo);
  assert.deepEqual(s.mec.cuentos.sumi.colores,[0,1,2]);
}
(async()=>{
  await perfiles();await equilibrio();await precios();await tinta();await mallas();
  console.log('Perfiles, migración, conexión remota, retirada, fusión, precios y devolución de tinta verificados.');
})().catch(e=>{console.error(e);process.exitCode=1;});
