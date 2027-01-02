// Ejecutar desde la raíz. El argumento opcional es la carpeta exportada para tvOS.
// Se comprueba la tabla a partir del catálogo, sin duplicar su lista de pruebas.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const base=path.resolve(process.argv[2]||'.');
const leer=f=>fs.readFileSync(f,'utf8');
global.K={games:{FZK:{COLS:['#e88','#6ac','#feb','#6ec'],pjCut:id=>id+'.webp'}}};
global.window=global;
global.localStorage={};
global.document={hidden:false,getElementById(){return null},head:{appendChild(){},append(){}},createElement(){return {}}};
require(path.join(base,"three.js"));
const G=K.games,T=THREE,registros=['FZ_MINI','FZ_TEAM','FZ_DUEL','FZ_SOLO'];
for(const id of registros)G[id]={};
const principal=leer(path.join(base,'fiesta.js'));
new Function('MINI',principal.slice(principal.indexOf('MINI.carritos ='),principal.indexOf('const testReg =')))(G.FZ_MINI);
for(const [,file] of leer('index.html').matchAll(/<script src="(fiesta-(?:minis[^"]*|eq-[^"]*|equipos|solo-yabusame|patio|shuriken|filo|pulso|impulso))\.js"/g))
  require(path.join(base,file+'.js'));
for(const k of ['','-juegos','-pista','-mina'])require(path.join(base,'fiesta-arcade'+k+'.js'));
require(path.join(base,process.argv[2]?'vestuario.js':'apple/FiestaNativa/App/motor/vestuario.js'));
require(path.join(base,process.argv[2]?'cometa.js':'apple/FiestaNativa/App/motor/cometa.js'));
for(const f of ['farol','diamante','kabuki-juegos'])require(path.join(base,f+'.js'));
const juegos=registros.flatMap((r,j)=>Object.entries(G[r]).filter(([,m])=>m?.run).map(([k,m])=>['geds'[j]+':'+k,m.n,m.d]));
for(const m of G.FZ_ARCADE.lista)juegos.push(['a:'+m.id,m.n,m.d])
const narrador=G.FZ_RELATO={contar(){},callar(){}};
for(const f of ['relatos','biombos','verbena','pistas'])require(path.join(base,f+'.js'));
assert.equal(narrador,G.FZ_RELATO);
const C=G.FZ_CRONICA_TV,B=G.FZ_BIOMBOS,V=G.FZ_VERBENA,P=G.FZ_PISTAS;
const orden=leer(path.join(base,'guiones.txt')).split('\n');
for(const f of ['relatos','biombos','verbena','pistas'])assert(orden.includes(f));
assert.equal(orden.filter(x=>x==='relatos').length,1);
assert.equal(juegos.length,131);
assert.deepEqual(Object.keys(P.perfiles).sort(),juegos.map(x=>x[0]).sort());
for(const [key] of juegos){
  const f=P.perfiles[key];
  if(key[0]!=='a')assert.equal(P.perfil(G[registros['geds'.indexOf(key[0])]][f.id]),f);
  assert(P.margen[f.plano]);
  assert(f.ritmo>=20&&f.ritmo<=90);
  for(const en of [true,false]){
    global.KFJ={en};
    assert.equal(P.rotulo(f),en?f.en:f.es);assert(P.rotulo(f).length<42);
  }
}
const noop=()=>{},context=new Proxy({},{get(o,k){return k in o?o[k]:()=>context}});
const host={appendChild(e){e.isConnected=true}};
document.querySelector=()=>null;
document.createElement=()=>({remove(){this.isConnected=false},getContext(){return context}});
global.Image=class{constructor(){this.width=128;this.height=128}};
G.FZ_POSTAL={carrera:s=>!!s.mec?.carreraDaruma};
G.FZ_BOARDS=['sensoji','nara','chureito','katsuoji','shibuya','ginkakuji','zojoji','kinkakuji','kabuki','yasaka','kasuga'].map(id=>({id}));
assert.deepEqual(Object.keys(V.temas).sort(),G.FZ_BOARDS.map(b=>b.id).sort());
function partida(bi=0){
  const scene=new T.Scene();
  const st={s:scene,camAt:new T.Vector3(),cam:new T.PerspectiveCamera(),host:{parentElement:host},tw:[],
    burst:noop,tween:async(_,fn)=>{for(let j=0;j<=100;j++)fn(j/100)}};
  const pl=['samurai','neko','hakuryu','kappa'].map((pj,i)=>{
    const obj=new T.Group();obj.userData.pj=pj;scene.add(obj);
    return {c:{pj},name:pj,kind:'human',lan:0,f:15,obj,sx:{mini1:0}};
  });
  const s={pl,st,board:scene,round:1,rounds:25,bi,mec:{}};
  G._fz=()=>s;
  return s;
}
const t=leer(path.join(base,'fiesta-previa.js'));
const catalogo=new Function('G','window',t.slice(t.indexOf('  const planos='),t.indexOf('  const BUSTO = '))+'\nreturn plano;')(G,global);
let n=0;
for(const reg of registros)for(const m of Object.values(G[reg])){
  if(!m?.run)continue;
  const f=catalogo(m);
  assert(f&&f.titulo,m.n);
  n++;
}
assert.equal(n,95);
function comprobarTomas(){
  let reloj=0,unidos=0;
  const estilo={setProperty(){}};
  const doc={
    getElementById:()=>({appendChild:()=>unidos++}),
    createElement(tag){
      if(tag!=='div')return {style:estilo,getContext:()=>context};
      return {style:estilo,querySelector:k=>k==='canvas'?doc.createElement(k):{style:{}},remove(){unidos--}};
    }
  };
  const ventana={matchMedia:()=>({matches:false})};
  new Function('G','window','document','performance','ficha',t.slice(t.indexOf('  const planos='),t.indexOf('  const BUSTO = ')))(G,ventana,doc,{now:()=>reloj},()=>null);
  const {pl,st}=partida();
  st.r={domElement:{width:1920,height:1080}};st.s=new T.Scene();
  st._fzGo=true;
  let cuentas=0;
  for(const reg of registros)for(const m of Object.values(G[reg])){
    if(!m?.run||!catalogo(m).tv)continue;
    const r=G.FZ_TOMA(st,m,pl);assert(r,m.n);
    for(let j=0;j<10;j++)r.cuadro(reloj+=67);
    r.preparar(1500);
    for(let j=0;j<15;j++)r.cuadro(reloj+=67);
    r.cerrar(320);
    for(let j=0;j<22;j++)r.cuadro(reloj+=82);
    assert(r.mostrar([0],[]),m.n);assert.equal(unidos,1);r.cuadro(reloj+=422);r.soltar();assert.equal(unidos,0);
    cuentas++;
  }
  assert.equal(cuentas,7);
  console.log(n,'guiones de repetición ·',cuentas,'tomas nuevas reproducidas y liberadas');
}
comprobarTomas();
async function pruebas(){
  const s=partida(),p=s.pl;
  C.ronda(s);assert.equal(C.rival(s),undefined);
  C.robo(s,0,1,3);C.robo(s,1,0,5);
  assert(C.rival(s));assert(!C.rival(s,p,[[1,0],[2,3]]));
  await C.duelo(s,{secreto:true},p);assert(!s.album.relato.intro);
  await C.duelo(s,{},p);assert.equal(s.album.relato.intro,1);
  s.round=5;assert(!C.rival(s));
  C.marca('e',{},p,{win:-1},[[1,0],[2,3]]);assert(!s.album.relato.ultima);
  C.marca('d',{},[p[1],p[3]],[1,0]);assert.deepEqual(s.album.relato.ultima.ganan,[3]);
  C.marca('g',{},p,Object.assign([2,3,1,0],{sc:[9,9,8,4]}));assert.deepEqual(s.album.relato.ultima.ganan,[2,3]);
  C.festejo(s);assert(p[2].obj.userData.escenaTV.vence);assert(p[0].obj.userData.escenaTV.pena);
  const animo=C.accion(p[0].obj,.8,true);assert.equal(animo.cierre,1);
  const crias=leer(path.join(base,'fiesta-cuentos.js'));
  const criar=new Function(crias.slice(crias.indexOf('const ladosNido='),crias.indexOf('function cascaronNido'))+';return figuraNido')();
  for(let k=0;k<3;k++)for(let nivel=0;nivel<3;nivel++){
    const m=criar(T,k,nivel>0,nivel);
    for(let f=0;f<180;f++){
      const t=f/60; m.animar(t,0,.04,false);C.mascota(m,p[0].obj,t,0,1,f>120,nivel);
      m.raiz.updateMatrixWorld(true);
      m.raiz.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
    }
    m.raiz.traverse(o=>{
      if(!o.geometry)return;
      assert(o.geometry.attributes.position.array.every(Number.isFinite));o.geometry.dispose();o.material.dispose();
    });
  }
  assert.equal(C.accion(p[0].obj,2,true),undefined);
  p[1].sx.mini1=1;assert.equal(C.nivel(s,1),1);p[1].lan=1;assert.equal(C.nivel(s,1),2);
  C.tirada(s,1,[1],true);C.tirada(s,1,[2],true);
  p[3].f=0;assert.equal(C.ayuda(s,3),0);
  s.round=14;assert.equal(C.azul(s,3,2),2);assert.equal(C.azul(s,3,1),3);
  s.album=JSON.parse(JSON.stringify(s.album));assert.equal(C.azul(s,3,1),1);
  s.album.subida={i:0,antes:4,lugar:1,r:9};s.album.ajustada={i:1,j:2,ms:44,diferencia:.004,r:3};
  assert.deepEqual(C.escenas(s).map(e=>e.tipo),['robo','cerca','dado','subida','lider']);
  await C.pelicula(s);assert(!s.st.viajeActivo);
  let conectado=false;
  G.FZ_LECTURA={mostrar(b){conectado=b.isConnected; b.onclick()},soltar(b){assert(b.isConnected)}};
  s.st.tween=(ms,fn)=>new Promise(res=>s.st.tw.push({fn,res}));
  await C.pelicula(s);assert(conectado);assert(!s.st.viajeActivo);assert.equal(s.st.tw.length,0);
  s.st.rescate=true;assert.equal(await B.ver(s,C.escenas(s)),false);
  s.st.rescate=false;
  const daruma=partida(3);daruma.mec.carreraDaruma=1;daruma.pl[1].lan=4;
  C.ronda(daruma);assert(!daruma.st.temaTV);daruma.pl[1].lan=5;C.puestos(daruma);assert(daruma.st.temaTV);
  daruma.mec.ganadorDaruma=1;daruma.pl[1].lan=6;
  assert.equal(C.escenas(daruma).at(-1).tipo,'daruma');assert(!C.ayuda(daruma,0));
  assert(!C.escenas(partida()).length);
  const inter=partida(1),D={g:new T.Group(),home:new T.Vector3(3,0,4),tgt:{}};
  D.g.position.copy(D.home);
  V.festejo(inter,0,true);V.ciervo(inter,D);inter.st.vivaTV.t=2;V.ciervo(inter,D);
  inter.pl[0].obj.position.x=70;
  assert(D.g.position.length()<5);inter.st.vivaTV.t=5;V.ciervo(inter,D);
  assert(D.g.position.distanceTo(D.home)<.001);
  const k=partida(8);
  k.tablas={telones:[new T.Group(),new T.Group()]};
  V.montar(k);V.abrir(k);
  k.st.verbenaTV(.05);assert(k.tablas.telones[0].scale.x>1.8);
  for(let j=0;j<210;j++)k.st.verbenaTV(1/60);
  assert.equal(k.tablas.telones[0].scale.x,1);assert.equal(k.tablas.telones[1].position.x,19);
  assert.equal(C.podio(daruma,1).gesto,'bow');
  const a=k.pl[0].obj;
  for(const name of ['LeftHand','RightHand']){
    const h=new T.Group();a.add(h);h.name=name;h.position.set(1,1,1);
  }
  const impacto=C.puno(a,T,{position:new T.Vector3(0,2,0)});
  assert.equal(impacto.y,1.46);assert.equal(impacto.x,.39);
  let juegosTV=0;
  for(const f of G.FZ_ARCADE.lista){
    const js=Array.from({length:f.max},()=>({kind:'cpu',lvl:0}));
    const m=G.FZ_ARCADE.simular(f.id,js,939+f.max);
    for(let j=0;!m.fin&&j<60*(f.segs+5);j++)m.avanzar(1/60,[]);
    assert(m.fin&&m.p.every(q=>Number.isFinite(q.puntos)),f.id);
    juegosTV++;
  }
  console.log('Arcade nivel inicial ·',juegosTV,'partidas completas');
  let bytes=0,cuadros=0,guardados=0,series=0,mayor=0;
  const lapsos=[];
  for(let bi=0;bi<11;bi++){
    const s=partida(bi),st=s.st;
    V.montar(s);
    for(s.round=1;s.round<=25;s.round++){
      C.ronda(s);
      if(s.round<25)assert(!st.temaTV);
      for(let i=0;i<4;i++){
        V.turno(s,i);C.tirada(s,i,[1],true);C.robo(s,i,(i+1)%4,(s.round+i)%7);
        s.pl[i].f+=2;C.puestos(s);
        const t0=performance.now();
        for(let j=0;j<60;j++){
          st.verbenaTV(1/60);
          for(const p of s.pl)C.accion(p.obj,1/60,true);
          cuadros++;
        }
        lapsos.push((performance.now()-t0)/60);
        const cadena=JSON.stringify(s.album);s.album=JSON.parse(cadena);guardados++;
        bytes=Math.max(bytes,cadena.length);assert(cadena.length<1500);
      }
      C.resultado(s,[0,1,2,3],[s.round%4]);C.festejo(s);series++;
    }
    assert.equal(st.temaTV,'festival');
    const lote=s.board.children.filter(n=>n.isInstancedMesh);
    const meshes=lote.filter(n=>n.name.startsWith('Faroles · '));assert.equal(meshes.length,1);
    assert.equal(lote.length,G.FZ_BOARDS[bi].id==='ginkakuji'?2:1);
    const m=meshes[0];assert(m.instanceMatrix.array.every(Number.isFinite));
    mayor=Math.max(mayor,m.count);
    assert(m.count>=38&&m.count<=112);
    st.lk={bajoPresion:()=>true};st.verbenaTV(.2);assert(m.count<=24);
    st.rescate=true;st.verbenaTV(.2);assert(!m.visible);
    assert(Object.keys(s.album.relato.pares).length<=6);
    assert(C.escenas(s).length<=5);
  }
  console.log('Crónica TV · perfiles '+juegos.length+' · turnos guardados '+guardados+' · rondas simuladas '+series+' · cuadros de lógica '+cuadros+' · bytes máx. '+bytes+' · instancias máx. '+mayor);
  console.log('p95 de medias por turno (solo JS nuevo, sin GPU ni red)',lapsos.sort((a,b)=>a-b)[Math.floor(.95*lapsos.length)].toFixed(4),'ms por cuadro');
}
pruebas().catch(e=>{console.error(e);process.exitCode=1});
