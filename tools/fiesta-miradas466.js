// node tools/fiesta-miradas466.js. Reloj, prioridades, pupilas y respuesta a un saludo.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
global.window=global;
global.localStorage={};
let quieto=false;
global.matchMedia=()=>({matches:quieto});
global.K={games:{}};
class Nodo{
  constructor(){
    this.children=[];this.dataset={};this.classList=new Set();
    this.style={setProperty(){}};
    this.classList.remove=k=>this.classList.delete(k);
  }
  append(n){n.parent=this;this.children.push(n);}
  remove(){this.parent.children=this.parent.children.filter(n=>n!==this);}
  setAttribute(){}
}
global.document={createElement:()=>new Nodo()};
require('../fiesta-minis.js');
require('../fiesta-zancada.js');
const G=K.games;
const elenco=fs.readdirSync('img/fiesta/gestos458').filter(f=>f.endsWith('.webp')).map(f=>f.slice(0,-5));
assert.equal(elenco.length,18);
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
for(const id of elenco)for(const hz of [30,60,120]){
  const st={s:{},upd:[],ahorro:true},caja=new Nodo();
  const pl=[id,'neko','tengu','hakuryu'].map(pj=>({c:{pj}}));
  const s={board:st.s,st,pl,ord:[0,2,1,3],mec:{}};
  G._fz=()=>s;
  for(const p of pl)caja.append(new Nodo());
  const dt=1/hz,paso=t=>{for(let k=0;k<Math.round(t*hz);k++)st.upd[0](k*dt,dt);};
  const pose=i=>caja.children[i].dataset.actitud;
  const aro=i=>caja.children[i].children[0].dataset;
  for(quieto of [false,true]){
    G.FZ_ROSTROS_MESA(s,caja);
    const {marcar,conversar,soltar}=st.rostrosMesa;
    for(let turno=0;turno<25;turno++){
      conversar(0,1,'alianza');
      assert.equal(pose(0),quieto?'reposo':'atento');
      assert.equal(pose(1),'reposo');
      assert.equal(!!aro(1).busca,!quieto);
      G.FZ_CURM={};paso(1);G.FZ_CURM=null;
      assert.equal(pose(1),'reposo');
      paso(.5);
      assert.equal(pose(0),quieto?'reposo':'alegria');
      assert.equal(pose(1),quieto?'reposo':'alegria');
      if(turno%2){
        marcar(0,'pierde');conversar(0,1,'alianza');
        assert(!aro(0).busca);assert.equal(!!aro(0).primer,!quieto);
        paso(.6);assert.equal(pose(0),'pena');
      }
      paso(1.93);
      assert(!aro(0).primer&&!aro(0).busca&&!aro(1).busca);
      assert.equal(st.upd.length,1);
    }
    soltar();assert.equal(st.upd.length,0);
  }
  quieto=false;
  if(!ids.includes(id))continue; // Hakuryū tiene un controlador de cabeza propio.
  const {cara,pesos,pupila}=escena.crear(id);
  const actor=new THREE.Group(),otro=new THREE.Group();
  otro.position.x=1;
  const gesto=G.FZ_ANIM.relevo(id,actor,otro);
  let asombro=0,sonrisa=0;
  for(let i=0;i<hz;i++){
    const recibe=gesto(i*dt,.22);
    escena.pasar(dt);
    cara.tick(dt,recibe.cara,{giro:recibe.giro,alto:recibe.alto,recibe});
    assert(pesos.slice(0,8).every(x=>x>=0&&x<=1),id);
    if(pupila)assert(Number.isFinite(pupila.ojo.value.x+pupila.ojo.value.y),id);
    asombro=Math.max(asombro,pesos[4]);sonrisa=Math.max(sonrisa,pesos[5]);
  }
  if(pupila)assert(asombro>.1,id+' mira al compañero');
  assert(sonrisa>.12,id+' sonríe tras el saludo');
}
console.log('18 retratos, 17 caras, 3 frecuencias, 25 rondas con y sin movimiento reducido, prioridades y limpieza.');
