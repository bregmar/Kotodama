'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]),leer=f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8');
const G={FZ_TEAM:{}};
global.window=global;global.localStorage={};global.K={games:G,state:{}};
for(const f of ['three','fiesta-cuentos','fiesta-eq-oni'])require(path.join(dir,f+'.js'));
const f=leer('fiesta'),T=THREE;
function entre(a,b){
  const i=f.indexOf(a),j=f.indexOf(b,i+1);
  assert(i>=0&&j>i,a);return f.slice(i,j);
}
function dados(){
  const st={glow:null,cam:new T.PerspectiveCamera()},dado=new T.Object3D();
  let seed=103;
  const ri=n=>Math.floor(n*((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const {rotarTV,resultadoTV,deFrente,vueltaTV}=new Function('ri','TH','st',
    entre('const DIE_Q =','// Una trayectoria para el objetivo')+
    entre('const vueltaTV=','const rollDice0 =')+
    entre('const miraTV=new TH.Object3D()', '// El filtro de fiesta-scene2')+
    'return {rotarTV,resultadoTV,deFrente,vueltaTV}')(ri,T,st);
  const normales=[[1,0,0],[0,1,0],[0,0,1],[0,0,-1],[0,-1,0],[-1,0,0]];
  for(const x of [0,-4,4]){
    st.cam.position.set(x,2,8);dado.position.set(-x*.18,3.6,0);
    const dir=st.cam.position.clone().sub(dado.position).normalize();
    const caras=new Set();
    for(let j=0;j<6;j++){
      rotarTV(dado,j,deFrente);
      const cara=normales.findIndex(a=>new T.Vector3(...a).applyQuaternion(dado.quaternion).dot(dir)>.99999)+1;
      assert.equal(cara,vueltaTV[j]);caras.add(cara);assert.equal(resultadoTV(true,cara),cara);
    }
    assert.equal(caras.size,6);
  }
  // Mantener siempre el mismo número a la vista no fija el resultado.
  const bins=Array(6).fill(0);
  for(let j=0;j<60000;j++)bins[resultadoTV(false,6)-1]++;
  assert(bins.every(n=>n>9500&&n<10500));
  return bins;
}
// Recorrer la secuencia de salto y aterrizaje completa. Se sustituyen solo
// la presentación, el jugador y los relojes por dobles de prueba.
async function tiradas(){
  const st={glow:null,cam:new T.PerspectiveCamera(45,16/9,.1,200),upd:[],s:new T.Scene(),burst(){},look(){}};
  const S={st,pl:[{obj:new T.Group()}]},sin=()=>{},entero=n=>Math.floor(n*.66);
  const caras=[],impactos=[],rotando=[];
  st.cam.position.set(0,2,8);
  let frames=0,tiempo=0;
  const tick=()=>{
    tiempo+=1/60;frames++;
    for(const u of st.upd)u(tiempo,1/60);
    for(const d of rotando)assert(Math.abs(d.quaternion.lengthSq()-1)<1e-6);
  };
  st.tween=async(ms,f,e=x=>x)=>{
    const n=Math.ceil(ms*.06);
    for(let k=0;k<=n;k++){f(e(k/n),k/n);tick()}
  };
  const G={FZ_JUICE:{voice:sin,emote:sin,drum:()=>sin,waitHit:async()=>{for(let k=0;k<111;k++)tick()},
        reveal:v=>caras.push(v),sad:sin,dust:sin,shatter:d=>d.removeFromParent()},
    FZ_DADOS:{theme:()=>({glow:0xffffff}),clack:sin,kickOff:sin,
      make:()=>{const o=new T.Group();rotando.push(o);return o},
      impact:d=>impactos.push(d.userData.finTV.n),burst:sin}};
  const deps={S,G,COLS:['red'],T:()=>T,calmMini:()=>false,planoDado:()=>({}),ri:entero,
    sfx:{beep:sin,land:sin},tone:sin,act:sin,dieFontLoad:sin,DIE_COL:{},human:()=>true,sleep:tick,
    miniEase:x=>x,stepBadge:()=>({userData:{set:sin}}),walkCam:()=>[6,4],enlaceCamara:sin,banner:sin};
  const tirar=new Function(...Object.keys(deps),entre('const DIE_Q =','// Una trayectoria para el objetivo')+
     entre('const separacionDado =','const planoDado =')+entre('const alturaRegreso =','// tienda\nconst BAG')+
     'return rollDice;')(...Object.values(deps));
  for(const nd of [1,2,3,-1]){
    caras.length=impactos.length=rotando.length=0;
    const r=await tirar(0,nd);
    assert.deepEqual(caras,impactos);assert.equal(caras.length,Math.abs(nd));
    assert.equal(caras.reduce((a,b)=>a+b,0),r.n);
    assert.equal(st.upd.length,0);assert.equal(st.s.children.length,0);
  }
  return frames;
}
function escalones(){
  const tramo=new Function(entre('const escaleraTV=','const pjStep =')+'return escaleraTV')();
  for(const [l,y,h] of [[4.50193,.146175,4.170182],[4.4867,.11619,4.170182]]){
    const a=new T.Vector3(1,y,1),b=new T.Vector3(1+l*.6,h,1+l*.8);
    const s={nodes:[a,b],scn:{E:[{a,b,len:l,stairs:true}]}};
    const v=new T.Vector3(0,.30,0);
    for(const sentado of [0,.63])for(const lado of [-.78,0,.78]){
      const ini=a.clone().add(v).add(new T.Vector3(.6,0,.8).multiplyScalar(lado)),fin=b.clone().add(v);
      const subir=tramo(s,ini,1),bajar=tramo(s,fin,0);
      let ant=-Infinity;
      for(let i=0;i<=250;i++){
        const t=i/250,p=ini.clone().lerp(fin,t),q=p.clone();
        subir(p,t,sentado);bajar(q,1-t,sentado);
        assert(p.distanceTo(q)<1e-6);assert(p.y>=ant-1e-6);ant=p.y;
        if(!i||i===250)assert(p.clone().setY(p.y-sentado).distanceTo(i?fin:ini)<1e-6);
        const d=(p.x-1)*.6+(p.z-1)*.8;
        const nivel=Math.max(0,Math.min(20,Math.ceil((d-1)*20/(l-2))));
        assert(p.y>=y+(h-y)*nivel/20-1e-6);
      }
    }
  }
}
function faroles(){
  const m=G.FZ_MASCARAS,pl=Array.from({length:4},()=>({kind:'human'}));
  const s=m.iniciar('esquinas',pl,[[1,2,3],[0]],()=>.36);
  for(let k=0;k<200&&s.fase!=='jugar';k++)m.avanzar(s);
  assert.equal(s.fase,'jugar');
  m.accion(s,0,true);m.orientar(s,0,.95,1);assert(!s.ps[0].listo);
  const flechas=[[-1,0],[0,-1],[1,0],[0,1]];
  for(let i=0;i<4;i++){
    m.orientar(s,i,...flechas[i]);assert(s.ps[i].listo);
    m.orientar(s,i,...flechas[(i+1)%4]);assert.equal(s.ps[i].eleccion,i);
  }
  for(let k=0;k<400&&s.ronda<2;k++)m.avanzar(s);
  assert.equal(s.ronda,2);
  m.orientar(s,0,1,0);assert(!s.ps[0].listo);
  m.orientar(s,0,0,0);m.orientar(s,0,1,0);assert.equal(s.ps[0].eleccion,2);
}
async function nido(rounds,en){
  global.KFJ={en};
  const c={dias:{}},mensajes=[],pl=['A','B','C','D'].map(name=>({name,kind:'human',sx:{},lan:0,f:10}));
  const S={st:{ahorro:true},mec:{cuentos:c},bi:0,rounds,round:1,who:2,pl},F=G.FZ_CUENTOS;
  G._fz=()=>S;
  const A={S,esc:t=>t,focus(){},act(){},human:()=>true,hud(){},banner:async(t,n,k)=>mensajes.push([t,k])};
  await F.ronda(A);await F.ronda(A);
  assert.equal(mensajes.length,0);assert.equal(S.who,2);assert(!c.nido);
  pl[0].f=0;assert(!F.comprar(S,0,1));pl[0].f=10;
  assert(!F.comprar(S,0,3));
  for(let i=0;i<3;i++){
    assert(F.comprar(S,i,i));assert(!F.comprar(S,i,0));assert.equal(pl[i].f,9);
    assert(F.pista(S,i).includes((en?'round ':'ronda ')+2));
    pl[i].sx.blue=40;
  }
  assert(!F.bono(S,0,'dado',2,true));
  S.round=2;await F.ronda(A);
  assert.equal(mensajes.length,1);assert.match(mensajes[0][1],/nidoTV/);
  for(const k of ['Kohi','Sui','Mugi'])assert(mensajes[0][0].includes(k));
  assert(F.comprar(S,3,2));assert(!F.bono(S,3,'tienda',5));
  assert(!F.bono(S,0,'dado',3));assert(!F.bono(S,0,'tienda',5));
  assert.equal(F.bono(S,0,'dado',1).extra,1);assert(!c.nido.usos);
  assert.equal(F.bono(S,0,'dado',2,true).compa,0);
  assert(!F.bono(S,0,'dado',1,true));
  assert(F.bono(S,1,'blue',1));assert(F.bono(S,1,'red',3));
  assert(!F.bono(S,2,'tienda',1));assert(F.bono(S,2,'sello',15));
  assert(F.bono(S,2,'tienda',10,true));assert(!F.bono(S,2,'sello',15));
  S.round++;await F.ronda(A);assert(!F.bono(S,0,'dado',1));assert(F.bono(S,3,'tienda',5));
  S.round++;assert(F.bono(S,0,'dado',1,true));
  S.round+=2;assert(!F.bono(S,0,'dado',1));
  delete c.nido.abre;delete c.nido.usos;delete c.nido.ultima;
  S.round=Math.min(6,rounds-1);assert(F.bono(S,0,'dado',1,true));
  S.round+=6;assert.equal(!!F.bono(S,0,'dado',1),rounds>=15);
  c.otros=[];S.round=rounds;assert(!F.comprar(S,1,2));

}
(async()=>{
  const bins=dados();escalones();faroles();const cuadros=await tiradas();
  for(const n of [5,10,15,25])for(const en of [false,true])await nido(n,en);
  console.log('Tirada normal, doble, triple y lenta ·',cuadros,'cuadros');
  console.log('Familia TV · caras y tiradas',bins,'· peldaños en ambos sentidos, cuatro mandos, huevos ES/EN y ayudas');
})().catch(e=>{console.error(e);process.exitCode=1;});
