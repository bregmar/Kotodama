// node tools/fiesta-diccion.js
// Comprobar desde la solicitud de la toma hasta los pesos que recibe la malla.
// Las muestras son sintéticas, con pausas y dos bandas de igual amplitud.
// No abre altavoces, descarga tomas ni necesita un navegador.
const fs=require('node:fs'), assert=require('node:assert/strict');
global.window=global;
require('../vendor/three.js');
const leer=k=>fs.readFileSync(require.resolve('../'+k+'.js'),'utf8');
const nada=()=>{};
const ctx=new Proxy({},{get:()=>()=>({addColorStop:nada})});
const doc={createElement:()=>({getContext:()=>ctx})};

async function ensayo(hz,sampleRate,latencia,reducir) {
  const muestras=new Float32Array(sampleRate);
  for(let i=0;i<muestras.length;i++) {
    const t=i/sampleRate;
    const f=t<.30 || (t>=.70 && t<.90) ? 400 : t>=.40 && t<.60 ? 3600 : 0;
    muestras[i]=.15*Math.sin(2*Math.PI*t*f);
  }
  const b={numberOfChannels:2,duration:1,length:sampleRate,sampleRate,
    getChannelData:i=>i?muestras:new Float32Array(sampleRate)};
  const param={setValueAtTime:nada,linearRampToValueAtTime:nada,cancelScheduledValues:nada};
  const a={currentTime:1,outputLatency:latencia,state:'running',destination:{},
    decodeAudioData:(_,ok)=>ok(b),
    createBufferSource:()=>({playbackRate:param,context:a,connect:g=>g,start:nada,stop:nada}),
    createGain:()=>({gain:param,connect:nada})};
  const K={ac:()=>a,sfx:{on:true}};
  const reloj={now:()=>1000*a.currentTime};
  const storage={kFzInercia:'0', kFzBrillo:'0'};
  const fetchSimulado=()=>Promise.resolve({ok:true,arrayBuffer:nada});
  new Function('K','localStorage','performance','fetch','setTimeout',leer('voces'))(
    K,storage,reloj,fetchSimulado,fn=>fn());
  const win={K,THREE};
  new Function('window','localStorage','performance','document','matchMedia',leer('caras'))(
    win,storage,reloj,doc,()=>({matches:reducir}));
  const pesos=new Float32Array(12);
  K.CARA.morph=()=>[{mesh:{morphTargetInfluences:pesos},idx:0}];
  const ojos=[-.1,.1].map(x=>({c:[x,.7,0],r:[.03,.05],n:[0,0,1],skin:'#efcfa9'}));
  const cara=K.CARA.attach(new THREE.Group(),null,{eyes:ojos,mouth:{}},null,0,{key:'fz:neko'});
  assert(cara && cara.morph());
  K.VOZ.say('neko','gana',{rate:1});
  for(let i=0;i<20;i++)await Promise.resolve();
  const traza=[];
  for(let i=0;i<=1.3*hz;i++) {
    const t=i/hz;
    a.currentTime=1+t;
    const detalle={};
    const nivel=K.VOZ.mouth('neko',detalle);
    assert.equal(nivel,K.VOZ.mouth('neko'));
    assert.equal(K.VOZ.mouth('geisha'),null);
    cara.tick(1/hz);
    assert(pesos.every(x=>Number.isFinite(x)&&x>=0&&x<=1));
    if(t<latencia)assert.equal(nivel,null);
    traza.push({t:t-latencia,nivel,boca:pesos[7],mirada:pesos[4],...detalle});
  }
  cara.dispose();
  const en=t=>traza.find(p=>p.t>=t);
  assert(en(.21).nivel>.79 && en(.51).nivel>.79);
  assert(en(.21).aire<.05 && en(.51).aire>.9);
  assert(en(.21).boca>.58 && en(.35).boca<.22);
  if(reducir)assert(en(.54).boca>.55);
  else {
    assert(en(.54).boca<en(.21).boca*.57);
    assert(en(.76).mirada>en(.86).mirada);
  }
  assert(en(1.1).boca<.03);
  return traza;
}
(async()=>{
  for(const hz of [30,60,120]) for(const sr of [24000,44100,48000]){
    await ensayo(hz,sr,0,false);
    await ensayo(hz,sr,.13,false);
  }
  await ensayo(60,44100,.08,true);
  console.log('19 pruebas de voz y gesto con tres frecuencias de render y de muestreo, pausa, latencia y movimiento reducido.');
})().catch(e=>{console.error(e);process.exitCode=1;});