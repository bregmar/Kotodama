// node tools/fiesta-expresiones458.js
// Comprueba el controlador de Fiesta y las influencias que se envían a WebGL.
// El reloj y la voz son locales para poder repetir una interrupción exacta.
const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window=global;
require('../vendor/three.js');
const fuente=fs.readFileSync(require.resolve('../caras.js'),'utf8');
const src=fuente
  .replace('  const rasgos = {','  ver({miradaViva,matizar});const rasgos = {')
  .replace('      const SP = CL','      ver({pupila});const SP = CL');
const ctx=new Proxy({}, {get:()=>()=>({addColorStop(){}})});
const doc={createElement:()=>({getContext:()=>ctx})};
function taller(reduce=false){
  const app={K:{},THREE}, estado={}, modo={kFzInercia:'0'};
  let t=3000, voz=null;
  new Function('window','localStorage','performance','document','matchMedia','ver','Math',src)(
    app,modo,{now:()=>t},doc,()=>({matches:reduce}),v=>Object.assign(estado,v),
    Object.assign(Object.create(Math),{random:()=>.56}));
  const C=app.K.CARA;
  app.K.VOZ={mouth(id,d){
    if(d)Object.assign(d,{aire:0,acento:.87,cierre:0,redondeo:.17});
    return voz;
  }};
  const ojos=[-.1,.1].map(x=>({c:[x,.7,0],r:[.03,.05],n:[0,0,1],skin:'#efcfa9'}));
  const crear=id=>{
    const pesos=new Float32Array(16);
    C.morph=()=>[{mesh:{morphTargetInfluences:pesos},idx:0}];
    const cara=C.attach(new THREE.Group(),null,{eyes:ojos,mouth:{}},null,0,
      {key:'fz:'+id,closed:id==='monje'||id==='buda'});
    assert(cara.morph());
    return {cara,pesos,pupila:estado.pupila};
  };
  return {crear,estado,avanzar(dt,nivel=null){t+=dt*1000;voz=nivel;}};
}
const escena=taller(), {matizar,miradaViva}=escena.estado;
const ids=Object.keys(miradaViva);
const guinan=new Set(['neko','kitsune','kappa','kodama','geisha','tengu','fenix']);
const maximo=valores=>Math.max(...valores.map(Math.abs));
for (const id of ids){
  for(const hz of [30,60,120]){
    const dt=1/hz;
    const gesto=matizar(id,123),sellar=matizar(id,31);
    const guinos=[],cejas=[];
    // Una victoria sostenida o un sello detenido a mitad de su recorrido
    // deben dejar terminar el primer guiño y recuperar los dos párpados.
    for(let i=1;i<2*hz;i++){
      const m=gesto(dt,'win');
      guinos.push(m.guino);cejas.push(m.ceja);
      const sello=sellar(dt,'smile',{fase:.46,sello:true,sorpresa:.14,sonrisa:1,propio:true});
      if(i>hz)assert(Math.abs(sello.guino)<.001 && Math.abs(m.guino)<.001,id);
      assert(Object.values(m).every(Number.isFinite),id);
    }
    if(guinan.has(id)){
      assert(maximo(guinos)>.99,id);
      const duracion=guinos.filter(x=>Math.abs(x)>.8).length/hz;
      assert(duracion>.04 && duracion<.19,id);
    }else assert.equal(maximo(guinos),0,id);
    if(id!=='monje'&&id!=='buda')assert(maximo(cejas)>.08,id);
    const voz=matizar(id,876), derrota=matizar(id,876);
    for(let i=0;i<hz;i++){
      const m=voz(dt,'happy',null,false,false,true,{acento:.70,eco:.50});
      const n=derrota(dt,'sad');
      assert.equal(Math.abs(m.guino)+Math.abs(n.guino),0,id);
      if(i===hz/2)assert(m.calor>.07 && n.luz<0 && m.luz>0,id);
    }
  }
}
for(const id of ['neko','fenix','tengu','kodama','kappa']){
  for(const gesto of ['win','wow','ilusion']){
    const {cara,pupila,pesos}=escena.crear(id);
    let cerrados=0,abiertos=0;
    for(let i=0;i<60*7;i++){
      escena.avanzar(1/60);
      cara.tick(1/60,gesto);
      const guino=Math.abs(pupila.guino.value.x);
      assert(pesos.slice(0,8).every(n=>n>=0 && n<=1),id);
      assert(guino+pesos[0]+pesos[1]<1.001,id);
      if(pesos[0]>.94){assert(guino<.001,id);++cerrados;}
      if(i>330 && pesos[0]<.1)++abiertos;
    }
    assert(cerrados>0 && cerrados<20 && abiertos>12,id+' '+gesto);
    cara.dispose();
  }
}
// Hablar tiene prioridad sobre el guiño, incluso en una transición rápida.
// La última sílaba deja la mandíbula en reposo. Con movimiento reducido
// se conserva la voz sin la mirada ni la ceja de acompañamiento.
for(const reducir of [true,false]){
  const s=taller(reducir), {cara,pupila,pesos}=s.crear('neko');
  let maxCeja=0;
  for(let i=0;i<90;i++){
    s.avanzar(1/60,i<40?.79:null);
    cara.tick(1/60,i<40?'win':'idle');
    maxCeja=Math.max(maxCeja,Math.abs(pupila.guino.value.y));
    if(i===31)assert(pesos[7]>.47);
    assert.equal(Math.abs(pupila.guino.value.x),0);
  }
  assert(reducir ? maxCeja===0 : maxCeja>.05);
  assert(pesos[7]<.005);
  cara.dispose();
}
console.log('17 perfiles a 30, 60 y 120 Hz. Guiño, ceja, voz, parpadeo, sello detenido y movimiento reducido correctos.');
// El anfitrión no usa la malla de los jugadores. Asegurar que la
// puntuación viaja hasta sus propios parámetros, sin animar la voz.
function tanuki(signo,reduce=false){
  const win={K:{games:{}},THREE,matchMedia:()=>({matches:reduce})};
  const js=fs.readFileSync(require.resolve('../tanuki-host.js'),'utf8');
  let t=1000;
  new Function('K','window','localStorage','performance',js)(
    win.K,win,{kFzPlush:'0'},{now:()=>t});
  const raiz=new THREE.Group(), cuerpo=new THREE.Group();
  const malla=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial());
  raiz.add(cuerpo);cuerpo.add(malla);
  const rig=win.K.games.FZ_TKRIG.rig(raiz,malla,cuerpo,1.4,[]);
  rig.accent(signo);
  for(let i=0;i<18;i++){
    t+=1000/60;rig.tick();
  }
  return rig.C.U.uKMatiz.value;
}
const afirma=tanuki('.'),pregunta=tanuki('?'),exclama=tanuki('!');
assert(afirma.z>pregunta.z && afirma.z>exclama.z);
assert(exclama.y>pregunta.y && pregunta.y>afirma.y);
assert.equal(tanuki('!',true).lengthSq(),0);
console.log('Tanuki distingue preguntas, afirmaciones y exclamaciones.');
// A ambos lados del centro, el borde superior del ojo nunca cruza el
// inferior, incluso al cerrar el guiño por completo. La esquina cae
// suavemente y un punto fuera del contorno conserva su posición.
function arco(id) {
  const app={K:{},THREE};
  new Function('window','localStorage',fuente)(app,{});
  const raiz=new THREE.Group(), geometria=new THREE.BufferGeometry();
  const ojos=[-.10,.10].map(x=>({c:[x,.7,0],r:[.03,.04],n:[0,0,1]}));
  const puntos=[];
  for(const x of [-.10,-.08])for(const y of [-1,0,1])puntos.push(x,.7+.04*y,0);
  puntos.push(-.10,.48,0);
  geometria.setAttribute('position',new THREE.Float32BufferAttribute(puntos,3));
  const cuerpo=new THREE.Mesh(geometria,new THREE.MeshStandardMaterial());
  raiz.add(cuerpo);
  assert.ok(app.K.CARA.morph(raiz,{eyes:ojos},{key:'fz:'+id,pupila:{}}));
  const cara=cuerpo.geometry.morphAttributes.position[1];
  for(const a of [.1,.5,.75,1]){
    const y=i=>puntos[i*3+1]+a*cara.getY(i);
    assert(y(0)<y(1) && y(1)<y(2) && y(3)<y(4) && y(4)<y(5),id);
    assert(y(1)>y(4),id);
    if(a===1)assert(y(2)-y(0)<.008,id);
  }
  assert.equal(cara.getY(6),0,id);
}
for(const id of guinan)arco(id);
console.log('Siete arcos de pestaña, sin invertir párpados ni arrastrar el cuello.');
