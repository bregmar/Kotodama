// node tools/fiesta-mirada456.js
// Ensaya las reacciones de tablero contra el mismo receptor que anima
// las manos y los mismos objetivos de párpado que recibe el material.
const assert=require('node:assert/strict');
const fs=require('node:fs');
global.window=global;
global.localStorage={};
global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-anim.js');
const recibir=K.games.FZ_ANIM.recibir;
const nada=()=>{}, ctx=new Proxy({},{get:()=>()=>({addColorStop:nada})});
const doc={createElement:()=>({getContext:()=>ctx})};
const src=fs.readFileSync(require.resolve('../caras.js'),'utf8')
  .replace('  const rasgos = {','  ver({miradaViva,matizar});const rasgos = {')
  .replace('      const SP = CL','      ver({pupila});const SP = CL');
function escenario(reducir=false){
  const motor={K:{},THREE}, estado={};
  let tiempo=6000;
  const modo={kFzInercia:'0'};
  new Function('window','localStorage','performance','document','matchMedia','ver',src)(
    motor,modo,{now:()=>tiempo},doc,()=>({matches:reducir}),v=>Object.assign(estado,v));
  const C=motor.K.CARA;
  const ojos=[-.1,.1].map(x=>({c:[x,.7,0],r:[.03,.05],n:[0,0,1],skin:'#efcfa9'}));
  function crear(id){
    const pesos=new Float32Array(16);
    C.morph=()=>[{mesh:{morphTargetInfluences:pesos},idx:0}];
    const cara=C.attach(new THREE.Group(),null,{eyes:ojos,mouth:{}},null,0,
      {key:'fz:'+id,closed:id==='monje'||id==='buda'});
    assert(cara && cara.morph());
    return {cara,pesos,pupila:estado.pupila};
  }
  return {estado,crear,pasar:dt=>tiempo+=dt*1000};
}
const escena=escenario(),{matizar,miradaViva}=escena.estado;
const ids=Object.keys(miradaViva);
assert.equal(ids.length,17);
function reaccion(toma,tipo,t,propio=true){
  const r=toma(tipo,t,propio,1);
  assert(r);
  return Object.assign(r,{fase:t,pierde:tipo==='pierde',objeto:tipo==='objeto',sello:tipo==='sello'});
}
const firmas=new Set();
for(const id of ids){
  const toma=recibir(id);
  const {cara,pesos,pupila}=escena.crear(id);
  const cerrado=id==='monje'||id==='buda';
  assert.equal(!pupila,cerrado);
  const firma=[];
  for(const tipo of ['sello','pierde','objeto','moneda']){
    const curva=[];
    for(const hz of [30,60,120]){
      const mira=matizar(id,7), testigo=matizar(id,7);
      for(let i=1;i<hz;i++){
        const dt=1/hz, fase=i*dt;
        const recibe=reaccion(toma,tipo,fase);
        const cur=recibe.pierde?'sad':fase<.38?'ilusion':'smile';
        const m=mira(dt,cur,recibe,false,false,false);
        escena.pasar(dt);
        cara.tick(dt,cur,{giro:.2,alto:-.01,recibe});
        assert(pesos.slice(0,8).every(p=>p>=0 && p<=1),id);
        if(pupila){
          const {x,y,z}=pupila.ojo.value;
          assert(Math.abs(x)<=.176 && Math.abs(y)<=.171 && z>=0 && z<=1);
          assert(Math.abs(pupila.foco.value)<=.151);
          assert(pupila.animo.value.toArray().every(Number.isFinite));
        }
        const eco=testigo(dt,cur,reaccion(toma,tipo,fase,false),false,false,false);
        assert(Object.values(m).every(Number.isFinite));
        if(i===hz/2){
          assert(m.calor>eco.calor && m.calor<=.44);
          assert.equal(m.mirada>0,tipo==='objeto');
          assert.equal(m.luz<0,tipo==='pierde');
          if(cerrado)assert.equal(m.parpado,0);
          curva.push({...m});
          if(hz===60)firma.push(m.y,m.calor,m.parpado);
        }
      }
    }
    for(const k in curva[0])assert(Math.abs(curva[0][k]-curva[2][k])<.018,id+' '+tipo+' '+k);
  }
  firmas.add(firma.join(','));
  cara.dispose();
}
assert.equal(firmas.size,ids.length);
// Cada copia guarda su propia secuencia. Un acontecimiento prolongado no
// vuelve a producir una sorpresa, otro cobro de la misma clase sí.
const toma=recibir('neko');
const m1=matizar('neko',41),m2=matizar('neko',42);
const secuencia=new Set();
for(let intento=0;intento<6;intento++){
  for(let i=1;i<60;i++){
    const r=reaccion(toma,'pierde',i/60);
    const a=m1(1/60,'sad',r), b=m2(1/60,'sad',r);
    if(i===21){assert.notEqual(a.x,b.x);secuencia.add(a.x);}
  }
}
assert.equal(secuencia.size,6);
const quieto=escenario(true),a=quieto.crear('neko');
for(let i=1;i<60;i++){
  quieto.pasar(1/60);
  a.cara.tick(1/60,'smile',{giro:.21,recibe:reaccion(toma,'sello',i/60)});
  assert.deepEqual(a.pupila.animo.value.toArray(),[0,0,0]);
}
a.cara.dispose();
console.log('17 perfiles, 4 reacciones, 3 frecuencias, testigos, repetición y movimiento reducido correctos.');
