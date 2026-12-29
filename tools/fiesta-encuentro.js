// node tools/fiesta-encuentro.js
// Recorre los gestos y la llegada real de pjStep con un reloj controlado.
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
global.window=global;
global.localStorage={};
let reducir=false, ahora=1000, voz=null;
global.matchMedia=()=>({matches:reducir});
global.K={games:{},VOZ:{intervencion:()=>voz}};
require('../vendor/three.js');
require('../fiesta-anim.js');
require('../fiesta-zancada.js');
const G=K.games, T=THREE;
const fuente=fs.readFileSync(require.resolve('../fiesta.js'),'utf8');
const bloque=(a,b)=>fuente.slice(fuente.indexOf(a),fuente.indexOf(b,fuente.indexOf(a)));
const codigo=bloque('const miradas =','const pjMon =')+bloque('const spot =','const placeAll =')+
  bloque('const angTo =','const hopTo =');
function escenario(id,ritmo=1) {
  const board=new T.Group(), tw=[], sonidos=[], acciones=[];
  const ficha=(pj,x,z)=>{
    const g=new T.Group(); g.position.set(x,.3,z); board.add(g);
    Object.assign(g.userData,{pj,h:1.4,flyer:pj==='hakuryu',viajeCalmo:reducir,viaje:G.FZ_ANIM.viaje(pj)});
    return g;
  };
  const a=ficha(id,0,0),b=ficha(id==='neko'?'kappa':'neko',1.8,1.8);
  const st={s:board,burst(){},look(){},tween(ms,fn,e=t=>t){
    return new Promise(res=>tw.push({ms:ms*ritmo,fn,e,res,inicio:ahora}));
  }};
  const S={cur:0,board,pl:[{obj:a,pos:1},{obj:b,pos:1}],st,tiles:[],_w0:1,
    pts:[new T.Vector3(),new T.Vector3(1.8,0,1.8),new T.Vector3(1.8,0,5)]};
  G.FZ_OIDO={encuentro:(s,i,j)=>{assert.equal(s,S);sonidos.push([i,j]);}};
  const motor=vm.runInNewContext(codigo+'\n({miradas,observar,pjStep,spot,notarPremio})',{
    G,K,S,localStorage,matchMedia,performance:{now:()=>ahora},T:()=>THREE,
    act:(o,n)=>acciones.push(n),RIT:()=>ritmo,eOut:t=>t,sleep:ms=>st.tween(ms,()=>{}),
    sfx:{land(){}},nexts:n=>[n+1]
  });
  const mira=motor.observar(a,id), eco=motor.observar(b,b.userData.pj);
  async function avanzar(dt) {
    ahora+=dt*1000;
    for(let i=tw.length-1;i>=0;i--) {
      const w=tw[i], t=Math.min(1,(ahora-w.inicio)/w.ms);
      w.fn(w.e(t),t);
      if(t===1){tw.splice(i,1);w.res();}
    }
    await Promise.resolve();
    a.userData.viaje?.tick(dt);
    b.userData.viaje?.tick(dt);
  }
  return {...motor,st,S,a,b,mira,eco,tw,sonidos,acciones,avanzar};
}
const ids=Object.keys(escenario('neko').miradas);
const gestos=new Set();
for(const id of ids) for(const hz of [30,60,120]) {
  const {a,b,mira,eco,notarPremio,st,S}=escenario(id);
  const dt=1/hz;
  b.rotation.y=Math.PI;
  voz={k:id,evento:'turno'};
  let responde=0, habla=0;
  for(let n=0;n<2*hz;n++) {
    ahora+=dt*1000;
    const c=mira(dt,true), e=eco(dt,true);
    for(const f of [c,e]) {
      assert(Math.abs(f.giro)<=.4 && Math.abs(f.alto)<=.25 && Math.abs(f.lado)<=.16);
      if (f.recibe) {
        const r=f.recibe;
        assert(r.encuentro && r.dialoga);
        assert(Math.abs(r.brazo)<.86 && Math.abs(r.codo)<.48);
        assert(n<1.38*hz,'El gesto no debe repetirse cada sílaba');
      }
    }
    if (c.recibe) {
      assert(!c.recibe.escucha);
      habla=Math.max(habla,Math.abs(c.recibe.acento));
      if(n===hz*.4)gestos.add(JSON.stringify([c.recibe.alto,c.recibe.lado,c.recibe.brazo,c.recibe.codo].map(v=>v.toFixed(5))));
    }
    if (e.recibe) {
      assert(e.recibe.escucha && n>hz*.1);
      responde=Math.max(responde,Math.abs(e.recibe.acento));
    }
  }
  assert(habla>.05 && responde>.04,id+' no responde');
  voz={k:id,evento:'pierde'};
  assert(mira(dt,true).recibe.penaVoz);
  S.cur=1; b.userData.gaze=1;
  assert(!mira(dt,true).recibe);
  S.cur=0; b.userData.gaze=0;
  a.userData.saludar(b,'llega',900);
  notarPremio(0,'gana');
  ahora+=260;
  assert(mira(dt,true).recibe.propio);
  delete a.userData.premio;
  voz=null;
  st.s=new T.Group();
  assert(!mira(dt,true).recibe);
  st.s=a.parent;
  assert(!mira(dt,true).recibe);
}
assert.equal(gestos.size,ids.length);
// Quien escucha reconoce el gesto de quien habla. Medir el desnivel de
// los ojos reales, no el tamaño nominal de ambos modelos en la casilla.
const dialogar=(recuerdo,dy)=>{
  const {a,b,S,mira,eco}=escenario('neko');
  G._fz=()=>S;
  S.round=6;S.mec={caracter:[recuerdo,{}]};
  b.rotation.y=Math.PI;
  b.userData.ojosMundo=out=>b.getWorldPosition(out).add(new T.Vector3(0,.95+dy,0));
  voz={k:'neko',evento:'turno'};
  mira(.016,true);eco(.016,true);ahora+=320;
  const r=mira(.016,true).recibe,e=eco(.016,true).recibe;
  assert(r&&!r.escucha&&e?.escucha);
  assert.equal(e.memoria,r.memoria);
  delete G._fz;
  return r;
};
const cerca=dialogar({parejas:[0,2]},-.68);
const arriba=dialogar({parejas:[0,2]},.68);
assert.equal(cerca.memoria,'alianza');
assert(arriba.vistaY>cerca.vistaY+.09);
assert(arriba.alto>cerca.alto);
const rival=dialogar({cruces:[0,5]},.19);
assert.equal(rival.memoria,'desafio');assert(rival.desafio>.43);
assert.equal(dialogar({saldo:1,resurge:6},0).memoria,'respiro');
assert.equal(dialogar({saldo:1,resurge:2},0).memoria,undefined);
const reloj=ahora;
const reunion=dialogar({parejas:[0,2],cruces:[0,2],ultimo:4},0);
const revancha=dialogar({parejas:[0,2],cruces:[0,2],ultimo:8},0);
assert.equal(reunion.memoria,'reunion');assert.equal(revancha.memoria,'revancha');
assert(revancha.desafio>reunion.desafio);
assert(reunion.cierre>revancha.cierre);
assert(Math.abs(reunion.lado-revancha.lado)>.03);
ahora=reloj;
voz=null;
assert(!G.FZ_ENCUENTRO(new T.Group(),'tanuki'));
const dragon=escenario('hakuryu');
dragon.a.userData.hold=true;
assert(dragon.a.userData.saludar(dragon.b,'llega',900));
ahora+=310;
assert(dragon.mira(1/60,false).recibe.encuentro);
assert(dragon.a.userData.hold);
ahora+=900;
assert(!dragon.mira(1/60,false).recibe);
localStorage.kFzFirmas='0';assert(!escenario('neko').a.userData.saludar);delete localStorage.kFzFirmas;
async function ruta(hz,final,ritmo,calma) {
  reducir=calma;
  const {a,b,mira,eco,tw,pjStep,avanzar,sonidos,acciones}=escenario('neko',ritmo);
  let hecho=false,antes=false,ecoVisto=false,viaje=false,alto=0,distancia;
  const origen=b.position.clone();
  const promesa=pjStep(0,1,final).then(()=>{hecho=true;});
  let n=0;
  while((!hecho || tw.length) && n++<hz*5){
    await avanzar(1/hz);
    if (!final && distancia==null && Math.hypot(a.position.x-origen.x,a.position.z-origen.z)<.0001)
      distancia=a.position.distanceTo(b.position);
    const c=mira?.(1/hz,false), e=eco?.(1/hz,true);
    if(c?.recibe?.pulso>.04)antes=true;
    if(e?.recibe?.pulso>.04) {
      if(final)assert(antes,'El anfitrión debe esperar al saludo');
      ecoVisto=true;
    }
    if(!final && c?.recibe?.foco>.8)viaje=true;
    alto=Math.max(alto,b.position.y-origen.y);
    assert(a.position.toArray().every(Number.isFinite));
    assert(Math.abs(b.scale.y-1)<1e-8);
  }
  assert(hecho && !tw.length);
  await promesa;
  assert(!b.userData.aparta);
  assert.deepEqual(acciones,[]);
  assert.deepEqual(sonidos,final?[[0,1]]:[]);
  if(final) assert(a.position.distanceTo(b.position)>1);
  else {
    assert(b.position.equals(origen),'La ficha no vuelve a su sitio');
    if (!calma) assert(distancia>.95,'Falta espacio al pasar');
    assert(calma?alto===0:alto>.09 && alto<.14);
    assert.equal(viaje,!calma);
  }
  assert.equal(antes,!calma);
  assert.equal(ecoVisto,!calma);
  return [n,a.position.toArray()];
}
(async()=>{
  for(const hz of [30,60,120]) for(const final of [true,false]) for(const ritmo of [1,.6]){
    const activo=await ruta(hz,final,ritmo,false),calma=await ruta(hz,final,ritmo,true);
    assert.deepEqual(activo[1],calma[1]);
    if(final) assert.equal(activo[0],calma[0]);
  }
  console.log(gestos.size+' gestos distintos y 24 rutas a 30/60/120 Hz, con voz, premio, interrupciones, CPU y movimiento reducido.');
})().catch(err=>{console.error(err);process.exitCode=1;});
