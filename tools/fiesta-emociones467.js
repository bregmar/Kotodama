// node tools/fiesta-emociones467.js. Voces y pausas sin red ni altavoz.
'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict');
const fuente=fs.readFileSync(require.resolve('../voces.js'),'utf8');
const montar=new Function('K','window','document','performance','localStorage','fetch','Math',
  fuente.replace('K.VOZ = {','K.control={escenaCorta,lecturas,interpretar,murmullo,buf,ecos,labios:()=>labios}; K.VOZ = {'));
let tiempo=30,memoria,peticiones=0;
const neutro=()=>{},doc={},ventana={};
const parametro=()=>({setValueAtTime:neutro,linearRampToValueAtTime:neutro,cancelScheduledValues:neutro});
const a={
  get currentTime(){return tiempo;},state:'running',
  createBuffer(numberOfChannels,length,sampleRate){
    const canal=new Float32Array(length);
    return {numberOfChannels,length,sampleRate,duration:length/sampleRate,getChannelData:()=>canal};
  },
  createBufferSource(){
    const src={context:a,playbackRate:parametro(),connect:g=>g,start(){memoria=src;},stop:neutro,disconnect:neutro};
    return src;
  },
  createBiquadFilter:()=>({frequency:parametro(),gain:parametro(),Q:{},connect:g=>g,disconnect:neutro}),
  createGain:()=>({gain:parametro(),connect:neutro,disconnect:neutro})
};
const jugador={c:{pj:'neko'},lan:1,f:0};
const segundo={c:{pj:'monje'},lan:1,f:1};
const escena={round:9,pl:[jugador,segundo]}, recuerdo={saldo:0};
const K={sfx:{on:true},ac:()=>a,games:{_fz:()=>escena,FZ_CARACTER:{leer:()=>recuerdo}}};
const reloj={now:()=>tiempo*1000},preferencias={};
const azar=Object.create(Math);
let sorteos=0;
azar.random=()=>{sorteos++;return .5;};
montar(K,ventana,doc,reloj,preferencias,()=>{peticiones++;throw Error('No se esperaba la red');},azar);
const V=K.VOZ, C=K.control;
assert.equal(V.PJS.length,18);

const gestos=new Set();
for(const l of ['es','en']){
  preferencias.kVozLang=l;
  for(const k of V.PJS){
    for(const id of C.escenaCorta[k])
      assert(fs.existsSync('snd/voces2'+(l==='es'?'-es':'')+'/'+k+'/'+id+'.mp3'));
    for(const voz of Object.keys(C.lecturas)){
      for(const toma of [true,false]){
        const [,notas]=C.interpretar(k,voz,toma);
        assert(notas.length>1&&notas.length<=4);
        assert.equal(notas[0][0],0);
        assert.equal(notas.at(-1)[1],1);
        for(const sil of notas)assert(sil.every(Number.isFinite));
        const b=C.murmullo(a,k,false,voz),x=b.getChannelData(0);
        assert(b.duration<.8&&b.duration>.17);
        assert(x.every(Number.isFinite));
        assert(Math.abs(x[0])+Math.abs(x.at(-1))<1e-5);
        const firma=x.slice(420,545).join();
        assert(!gestos.has(firma),[k,l,voz,toma]);
        gestos.add(firma);
      }
    }
    for(const accion of ['susto','triunfo','pena','alegria']){
      const distintas=new Set();
      for(let i=0;i<4;i++){
        assert(V.jugada(k,['alegria','triunfo'].includes(accion),0,accion));
        distintas.add(memoria.buffer.getChannelData(0).slice(424,551).join());
        assert(!V.jugada(k,true));
        tiempo+=1;
        memoria.onended();
        tiempo+=5;
      }
      assert.equal(distintas.size,4,k+' '+accion);
    }
    assert(C.ecos.size<=36);
  }
}
assert.equal(sorteos,0);
assert.equal(peticiones,0);
assert.equal(gestos.size,576);
console.log('18 voces, 8 gestos, 2 interpretaciones y 2 idiomas. '+gestos.size+' señales distintas. Cuatro respuestas por estado sin red, solapes ni sorteos de la partida.');
