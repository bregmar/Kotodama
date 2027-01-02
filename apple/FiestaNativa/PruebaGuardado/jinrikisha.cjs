'use strict';
const path=require('node:path'),assert=require('node:assert/strict');
global.window=global;global.document={addEventListener(){}};global.localStorage={};global.K={games:{},sfx:{on:true}};
const G=K.games;
for(const f of ['three','fiesta-mecanica'])require(path.resolve(process.argv[2],f+'.js'));
let leer=0,arranca=0,frena=0,fotogramas=0;
const audio=()=>({value:0,setTargetAtTime(x){assert(x>=0&&x<1.1);this.value=x}});
K.ac=()=>({
  destination:{},currentTime:0,decodeAudioData:async b=>b,
  createGain:()=>({connect(){},gain:audio()}),
  createBufferSource:()=>({start(){arranca++},stop(){frena++},playbackRate:audio(),connect(){}})
});
global.fetch=async src=>{assert.equal(src,'snd/jinrikisha.mp3');leer++;return {arrayBuffer:async()=>({})}};
const g=()=>new THREE.Group();
async function viaje(hz,templo,corte,on){
  K.sfx.on=on;
  const nodos=Array.from({length:9},(_,k)=>({x:Math.max(0,k-2)*4,y:k===1?1:0,z:Math.min(2,k)*4,nx:[(k+1)%9]}));
  const traccion=g(),pasajero=g(),carro=g(),W=[g(),g()];
  let trote=0,paradas=0,tramo=0,sube=0;
  traccion.position.z=2.5;
  traccion.userData.run=(p,v)=>{
    assert(Number.isFinite(p)&&v>=0&&v<=1);
    if(v>0&&v<.4)sube++;
    trote=v;
  };
  carro.add(traccion,...W);carro.userData={W,pl:traccion,seat:new THREE.Vector3()};
  carro.position.set(2.5,.043,-1);carro.scale.setScalar(.95);
  const R={at:0,g:carro,home:carro.position.clone(),pie:0,inclinacion:0,ry:0};
  const pl={pos:0,name:'Yui',obj:pasajero,sx:{steps:0},hist:[]};
  const st={look(){},dead:false,async tween(ms,fn){
    const n=Math.ceil(hz*ms/1000);
    tramo++;
    for(let i=0;i<=n;i++){
      const t=i/n;
      fn(t,t);fotogramas++;
      for(const a of [traccion,pasajero,carro,...W]){
        assert(a.position.toArray().every(Number.isFinite));
        assert(a.quaternion.toArray().every(Number.isFinite));
      }
      if(tramo===1&&t>=.41&&t<=.61)assert(pasajero.position.y>=carro.position.y+1.16);
      if(tramo>1&&tramo<=1+Math.min(6,templo)){
        assert.equal(pasajero.userData.pasajeroTV,1);
        assert(carro.position.y>=.042);
      }
      if(corte===tramo&&i>n*.5){st.dead=true;return;}
    }
  }};
  const S={st,nodes:nodos,pl:[pl],mecX:{rk:[R]},shrineAt:templo,
    scn:{ground:()=>0,E:[{a:nodos[0],b:nodos[1],stairs:true},{a:nodos[1],b:nodos[2],stairs:true}]}};
  G._fz=()=>S;
  const inicial=arranca;
  await G.FZ_MECA.defs.sensoji.land(0,{S,sleep:async()=>{},focus(){},act(){},
    placeAll(){},shrineStop:async()=>paradas++,banner:async()=>{await new Promise(r=>setImmediate(r))}});
  assert(!R.busy);assert(!trote);assert(!('pasajeroTV' in pasajero.userData));
  assert(carro.position.equals(R.home));assert.equal(frena,arranca);
  assert.equal(arranca-inicial,on?1:0);
  if(corte)return;
  assert(sube>0);assert.equal(pl.sx.steps,Math.min(6,templo));assert.equal(pl.pos,pl.sx.steps);
  assert.equal(paradas,templo<=6?1:0);assert(W[0].rotation.z>0);
}
(async()=>{
  for(const hz of [20,30,60])for(const corte of [0,1,2])for(const templo of [1,4,8])for(const on of [true,false])
    await viaje(hz,templo,corte,on);
  assert.equal(leer,1);
  console.log('Jinrikisha · 54 recorridos con giros, escaleras, templo, salida y silencio ·',fotogramas,'cuadros, una lectura');
})().catch(e=>{console.error(e);process.exitCode=1});
