// node tools/fiesta-reparto460.js
// Reacciones conectadas con el inventario, la mesa y las miradas de Fiesta.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;
let tiempo=0,reducir=false,diario={};
const sonidos=[];
global.K={games:{},VOZ:{mood:(id,tipo)=>sonidos.push(id+' '+tipo)}};
global.localStorage={};
global.matchMedia=()=>({matches:reducir});
require('../vendor/three.js');
require('../fiesta-anim.js');
const T=THREE,G=K.games,A=G.FZ_ANIM;
const fuente=fs.readFileSync(require.resolve('../fiesta.js'),'utf8');
const entre=(a,b)=>fuente.slice(fuente.indexOf(a),fuente.indexOf(b));
const reparto=Object.keys(vm.runInNewContext(entre('const PJ = {','const PJ_READY =')+';PJ',{G}));
const board=new T.Group();
const jugador=(id,x)=>{
  const obj=new T.Group();
  obj.position.x=x;
  obj.rotation.y=x>0?-.6:.6;
  obj.userData.pj=id;
  obj.userData.mood=tipo=>sonidos.push('pose '+tipo);
  board.add(obj);
  return {obj,sx:{lost:0},f:25};
};
const S={st:{s:board},board,cur:0,who:0,round:1,
  pl:[jugador('neko',0),jugador('kappa',1.5),jugador('ryu',2.3)]};
const [a,b,c]=S.pl.map(p=>p.obj);
G.FZ_CARACTER={leer:()=>diario};
G.FZ_JUICE={coin:{burst(){},drop(){sonidos.push('caída');}},coinsTo(){}};
const {observar,interlocutor,addF}=vm.runInNewContext(
  entre('const miradas =','const pjMon =')+entre('const coinFx =','const bumpPc =')+
  ';({observar,interlocutor,addF})',
  {T:()=>T,S,K,G,performance:{now:()=>tiempo},localStorage,matchMedia,
   document:{getElementById:()=>null},hud(){},float(){},sfx:{coin:()=>sonidos.push('compra')}});
assert.equal(interlocutor(0,0),1);
diario={parejas:{2:1}};
assert.equal(interlocutor(0,0),2);
c.visible=false;
assert.equal(interlocutor(0,0),1);
c.visible=true;
c.position.y=1;
b.rotation.y=.6;
assert.equal(interlocutor(0,0),-1);
b.rotation.y=-.6;
const mirar=observar(a,'neko'),consuelo=observar(b,'kappa');
assert.equal(addF(0,-3),-3);
assert.equal(S.pl[0].f,22);
assert.deepEqual(sonidos.splice(0),['caída','neko sad']);
assert.equal(a.userData.premio.vecino,1);
tiempo=465;
assert(mirar(1/60,true).recibe.parpado>.95);
tiempo=835;
assert(mirar(1/60,true).recibe.vistaX>0);
const ayuda=consuelo(1/60,true).recibe;
assert(ayuda.brazo>0 && ayuda.mano===1 && ayuda.ofrece>.8 && !ayuda.sonrisa);
a.userData.gaze=1;
assert(!consuelo(1/60,true).recibe);
a.userData.gaze=0;
for(const compra of ['sello','objeto']){
  tiempo+=2000;
  assert.equal(addF(0,-6,compra),-6);
  assert.equal(a.userData.premio.tipo,compra);
  assert.deepEqual(sonidos.splice(0),['compra']);
  tiempo+=685;
  assert(mirar(1/60,true).recibe.sonrisa>.95);
}
assert.equal(S.pl[0].f,10);
reducir=true;
assert(!observar(a,'neko'));
assert.equal(addF(0,1),1);
assert.deepEqual(sonidos.splice(0),['pose happy']);
reducir=false;
assert.equal(addF(0,-14),-11);
assert.deepEqual(sonidos.splice(0),['caída','pose shock']);
assert.equal(addF(0,-3),0);
assert.equal(sonidos.length,0);
console.log('Vecinos, compras, fichas, reducción de movimiento e interrupciones correctas.');
const espera=(id,ronda,memoria)=>{
  S.round=ronda;
  diario=memoria;
  const testigo=A.testigo(id),salida=[];
  for(let t=0;t<170;t++){
    const p=testigo(1/60,S,b,true,-.25);
    if(p)salida.push([p.giro,p.ceja,p.izq,p.der,p.sonrisa,p.vistaY]);
  }
  return salida;
};
const firmas=new Set();
for(const id of reparto){
  const premio=A.recibir(id),gestos=[];
  const primero=espera(id,1,{});
  assert.notDeepEqual(primero,espera(id,3,{}),id+' cambia de actitud entre rondas');
  assert.notDeepEqual(primero,espera(id,1,{cruces:{0:1}}),id+' recuerda el duelo');
  for(const tipo of ['gana','pierde','objeto','sello']){
    for(const propio of [true,false]){
      for(const lado of [-1,0,1]){
        let cierre=0;
        for(let t=1;t<120;t++){
          const r=premio(tipo,t/120,propio,1,lado);
          for(const n of Object.values(r))assert(typeof n==='boolean'||Number.isFinite(n),id);
          if(tipo==='pierde')assert.equal(r.sonrisa+r.risa,0);
          if(propio || tipo!=='pierde' || !lado || ['geisha','samurai','raijin','grulla','fenix','tengu','buda','monje','hakuryu'].includes(id))
            assert.equal(r.mano,0,id);
          cierre=Math.max(cierre,r.parpado);
          if(tipo==='gana' && propio && lado===0 && !(t%24))
            gestos.push([r.giro,r.alto,r.lado,r.brazo,r.codo,r.decision].map(x=>x?.toFixed(2)));
        }
        if(tipo==='pierde' && propio)assert(cierre>.97,id);
        assert(!premio(tipo,1,propio,1,lado));
      }
    }
  }
  firmas.add(JSON.stringify(gestos));
}
assert.equal(firmas.size,reparto.length);
console.log(reparto.length+' gestos distintos, esperas y recuerdos, cuatro sucesos y tres orientaciones.');
// Tanuki usa su propio controlador de uniforme y sigue un punto del tablero.
function anfitrion(reduce){
  let t=0;
  const win={K:{games:{}},THREE,matchMedia:()=>({matches:reduce})};
  const js=fs.readFileSync(require.resolve('../tanuki-host.js'),'utf8');
  new Function('K','window','localStorage','performance',js)(
    win.K,win,{kFzPlush:'0'},{now:()=>t});
  const raiz=new T.Group(),cuerpo=new T.Group();
  const malla=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
  raiz.add(cuerpo);cuerpo.add(malla);
  const rig=win.K.games.FZ_TKRIG.rig(raiz,malla,cuerpo,1.4,[]);
  const avanzar=n=>{
    for(let i=0;i<n;i++){t+=1000/60;rig.tick();}
    return rig.C.U.uKMatiz.value.y;
  };
  rig.look(new T.Vector3(.7,1,1.5));
  const ofrece=avanzar(43);
  avanzar(84);
  rig.look(new T.Vector3(.7,1,1.5));
  const termina=avanzar(43);
  rig.look(new T.Vector3(-1,1,1.4));
  return [ofrece,termina,avanzar(43)];
}
const [saludo,descanso,cambio]=anfitrion(false);
assert(saludo>.2 && descanso<.02 && cambio>.2);
assert.deepEqual(anfitrion(true),[0,0,0]);
console.log('Tanuki ofrece el farol una sola vez al cambiar el foco y puede descansar.');
// Recorrer los pesos que consume la malla. La decisión de cerrar los
// párpados debe sobrevivir al mezclador y al pulso de la ceja o la voz.
const lienzo=new Proxy({}, {get:()=>()=>({addColorStop(){}})});
const doc={createElement:()=>({getContext:()=>lienzo})};
const js=fs.readFileSync(require.resolve('../caras.js'),'utf8')
  .replace('      const SP = CL','      ver(pupila);const SP = CL');
const ojos=[-.1,.1].map(x=>({c:[x,.7,0],r:[.03,.05],n:[0,0,1],skin:'#efcfa9'}));
let pupila;
new Function('window','localStorage','performance','document','matchMedia','ver','Math',js)(
  {K,THREE},{kFzInercia:'0'},{now:()=>tiempo},doc,matchMedia,v=>pupila=v,
  Object.assign(Object.create(Math),{random:()=>.56}));
for(const id of ['tengu','fenix','neko','inoshishi','kappa']){
  for(const hz of [30,60,120]){
    const pesos=new Float32Array(16);
    K.CARA.morph=()=>[{mesh:{morphTargetInfluences:pesos},idx:0}];
    const cara=K.CARA.attach(new T.Group(),null,{eyes:ojos,mouth:{}},null,0,{key:'fz:'+id});
    assert(cara.morph());
    const pulso=A.recibir(id);
    let cerrados=0;
    for(let i=1;i<=hz*1.5;i++){
      tiempo+=1000/hz;
      const recibe=pulso('pierde',i/hz,true,1,1);
      if(recibe)recibe.pierde=true;
      cara.tick(1/hz,recibe?'sad':'idle',{recibe});
      assert(pesos.slice(0,8).every(n=>n>=0 && n<=1),id);
      assert.equal(Math.abs(pupila.guino.value.x),0,id);
      if(pesos[0]>.95)cerrados++;
    }
    assert(cerrados/hz>.04 && cerrados/hz<.25,id+' '+hz+' Hz '+cerrados);
    assert(pesos[0]<.07,id);
    cara.dispose();
  }
}
console.log('Cierre y apertura bilateral a 30, 60 y 120 Hz en Tengu, Fénix, Neko, Inoshishi y Kappa.');
