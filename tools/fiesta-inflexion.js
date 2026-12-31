// node tools/fiesta-inflexion.js. No abre la salida de sonido.
const assert = require('node:assert/strict');
const codigo = require('node:fs').readFileSync(require.resolve('../voces.js'),'utf8');
global.window = global;
require('../vendor/three.js');
const esperar = () => new Promise(ok=>setImmediate(ok));
const nada = ()=>{};
async function prueba(hueco, x, izq, rate, faltan, evento='gana', saldo=0, natural=true) {
  const peticiones=[], valores=[], paneos=[];
  let final, inicio;
  const dato = Float32Array.from({length:24000},(_,i)=>
    .12*Math.sin(i*Math.PI/34)*(Math.abs(i/24000-hueco)<.115 ? 1 : .095));
  const b={length:dato.length,numberOfChannels:1,sampleRate:24000,duration:1,getChannelData:()=>dato};
  const param={setValueAtTime:nada,linearRampToValueAtTime:nada};
  const put=(v,t)=>valores.push([v,t]);
  const a={currentTime:1,state:'running',destination:{},decodeAudioData:(_,ok)=>ok(b),
    createBufferSource:()=>({context:a,connect:g=>g,playbackRate:{setValueAtTime:put,linearRampToValueAtTime:put},
      start:t=>{inicio=t;},stop:t=>{final=t;}}),
    createGain:()=>({gain:param,connect:nada}),
    createStereoPanner:()=>{const pan={value:null};paneos.push(pan);return {pan,connect:nada};}};
  const board=new THREE.Scene(), cam=new THREE.PerspectiveCamera(60,1,.1,10);
  const obj=new THREE.Group(); obj.position.set(x,0,-2);board.add(obj);
  const K={ac:()=>a,sfx:{on:true},games:{_fz:()=>({board,st:{cam,s:board},pl:[{c:{pj:'neko'},obj}]})}};
  const fetch=async path=>{peticiones.push(path);return {ok:peticiones.length>faltan,arrayBuffer:nada};};
  const math=Object.create(Math); math.random=()=>.5;
  new Function('K','localStorage','fetch','setTimeout','Math',codigo)(K,natural?{}:{kVozNatural:'0'},fetch,fn=>fn(),math);
  K.games.FZ_CARACTER={leer:()=>({saldo})};
  K.VOZ.say('neko',evento,{rate});
  await esperar();
  assert.equal(peticiones.length,Math.min(3,faltan+1));
  assert.equal(new Set(peticiones).size,peticiones.length);
  if(faltan===3){assert.equal(inicio,undefined);return;}
  assert.equal(paneos.length,1);
  assert.equal(paneos[0].value<0,izq);
  assert(Math.abs(paneos[0].value)<.33);
  assert(peticiones.every(u=>u.startsWith('snd/voces4/neko/'+evento)));
  if(natural){
    assert.deepEqual(valores,[],'No debe acelerarse la grabación ni al pasar rate');
    assert.equal(final-inicio,b.duration);
  }else{
    let area=0;
    for(let i=1;i<valores.length;i++){
      const [v,t]=valores[i], [u,s]=valores[i-1];
      area+=(v+u)*(t-s)/2;
      assert(t>s && Math.abs(v-u)<.15);
      if(rate)assert.equal(v,rate);
    }
    assert(Math.abs(area-1)<1e-6);
    assert.equal(final,valores.at(-1)[1]);
  }
  for(let i=0;i<60;i++){
    a.currentTime=inicio+(final-inicio)*i/60;
    assert(Number.isFinite(K.VOZ.mouth('neko')));
    assert.equal(K.VOZ.intervencion()?.k,'neko');
    assert.equal(K.VOZ.intervencion()?.evento,evento);
  }
  a.currentTime=final+.01;
  assert.equal(K.VOZ.intervencion(),null);
  assert.equal(K.VOZ.mouth('neko'),null);
  return valores;
}
(async()=>{
  await prueba(.25,-1,true,0,2);
  await prueba(.75,1,false,1.05,1,'turno',-3);
  await prueba(.25,1,false,0,3);
  console.log('Grabaciones naturales sin cambios de velocidad, labios y estéreo sincronizados.');
  // Comparación con el modo anterior de entonación opcional.
  const primera=await prueba(.25,-1,true,0,2,'gana',0,false);
  const segunda=await prueba(.75,1,false,0,0,'gana',0,false);
  assert(primera[3][0]>segunda[3][0] && segunda[10][0]>primera[10][0]);
  const segura=await prueba(.25,-1,true,0,0,'turno',3,false);
  const atenta=await prueba(.25,-1,true,0,0,'turno',-3,false);
  assert(Math.abs(segura.at(-1)[1]-atenta.at(-1)[1])<1e-6);
  assert(atenta[3][0]>segura[3][0]);
  await prueba(.25,-1,true,1.05,1,'gana',0,false);
  await prueba(.25,1,false,0,3,'gana',0,false);
  let activas=0, pico=0, total=0;
  const fetch=async()=>{total++; pico=Math.max(++activas,pico);await esperar();activas--;return {ok:false};};
  const K={ac:()=>({}),sfx:{on:true}};
  new Function('K','localStorage','fetch',codigo)(K,{},fetch);
  for(const k of ['ryu','neko','kodama','zumian']) K.VOZ.pre(k);
  for(let i=0;i<60;i++)await esperar();
  assert.equal(total,124); assert.equal(pico,3);
  K.VOZ.pre('ryu'); K.VOZ.setLang('off'); await esperar();
  assert.equal(total,127);
  console.log('Fraseo, duración, labios, estéreo, tomas ausentes y 124 precargas con límite de tres correctos.');
})().catch(err=>{console.error(err);process.exitCode=1;});
