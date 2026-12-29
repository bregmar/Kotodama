// node tools/fiesta-timbres460.js. La prueba de audio en el navegador es
// tools/fiesta-tomas460.html?todo&jugadas y usa las tomas reales del juego.
'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict');
const fuente=fs.readFileSync(require.resolve('../voces.js'),'utf8');
const montar=new Function('K','window','document','performance','localStorage','fetch','Math',
  fuente.replace('K.VOZ = {','K.control={papel,choose,breves,buf,ecos,labios:()=>labios}; K.VOZ = {'));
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
let frases=0,gestos=0;
for(const idioma of ['es','en']){
  preferencias.kVozLang=idioma;
  for(const k of V.PJS){
    jugador.c.pj=k;
    const toma=e=>{
      const n=C.papel(k,e);
      assert([1,2,3].includes(n));
      const elegida=C.choose(k,e);
      assert.equal(elegida.take,n);
      assert.equal(elegida.id,idioma+'/'+k+'/'+e+n);
      elegida.bag.left=elegida.bag.left.filter(i=>i!==n);
      assert.notEqual(C.choose(k,e).take,n);
      frases++;return n;
    };
    jugador.lan=segundo.lan;
    jugador.f=segundo.f;
    assert.equal(C.papel(k,'turno'),undefined);
    jugador.f++;
    const cabeza=toma('turno');
    jugador.lan--;
    assert.notEqual(toma('turno'),cabeza);
    recuerdo.saldo=2;
    recuerdo.resurge=1;
    const lider=toma('gana');
    recuerdo.saldo=1;recuerdo.resurge=escena.round;
    assert.notEqual(toma('gana'),lider);
    recuerdo.saldo=-1;
    const baja=toma('pierde');
    recuerdo.saldo=-2;
    assert.notEqual(toma('pierde'),baja);
    for(const exito of [true,false]){
      const ruta=k+'/'+C.breves[k][exito?0:1];
      assert(fs.existsSync('snd/voces2'+(idioma==='es'?'-es':'')+'/'+ruta+'.mp3'));
      const id=idioma+'/'+ruta;
      const clip=a.createBuffer(1,7200,16000);
      const x=clip.getChannelData(0);
      for(let i=0;i<x.length;i++)x[i]=.12*Math.sin(i*.07)*Math.sin(Math.PI*i/x.length);
      C.buf.set(id,clip);
      for(const cache of [true,false]){
        const anterior=memoria,conteo=sorteos;
        assert(V.jugada(k,exito));
        assert(memoria && memoria!==anterior);
        assert.equal(sorteos,conteo);
        assert.equal(memoria.buffer===clip,cache);
        const b=memoria.buffer;
        assert(b.duration<1 && b.getChannelData(0).every(Number.isFinite));
        assert.equal(V.intervencion().k,k);
        assert(!V.jugada(k,!exito));
        tiempo+=1;
        memoria.onended();
        assert(!V.hablando() && !V.jugada('hakuryu',!exito));
        tiempo+=5;
        gestos++;
      }
      C.buf.delete(id);
    }
  }
}
assert(!V.jugada('otro',true));
for(const [obj,k,v] of [[doc,'hidden',true],[ventana,'kPause',{paused:true}],
  [K.sfx,'on',false],[preferencias,'kVoces','0'],[preferencias,'kFzTimbre','0'],[a,'state','suspended']]){
  const valor=obj[k];obj[k]=v;
  assert(!V.jugada('neko',true));
  obj[k]=valor;
}
V.reserva(2000);
assert(!V.jugada('neko',true));
tiempo+=3;
assert(V.jugada('neko',true));
assert.equal(peticiones,0);
assert(C.ecos.size<=36);
assert.equal(gestos,144);
assert.equal(frases,216);
console.log(frases+' selecciones de voz y '+gestos+' jugadas, con y sin caché. Pausas, reservas, silencio y límite de voces correctos.');
