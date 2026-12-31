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
const archivo=require('./prueba-voces4.cjs');
// En ambos idiomas deben existir todas las variantes que sortea el juego.
// Vaciar cada bolsa como después de reproducir una toma completa.
const rutas=new Set();
for(const idioma of ['es','en']){
  preferencias.kVozLang=idioma;
  for(const k of V.PJS)for(const e of V.EV){
    const n=['objeto','goshuin'].includes(e)?2:3;
    for(let j=0;j<n;j++){
      const {take,id,bag}=C.choose(k,e);
      assert.equal(id,idioma+'/'+k+'/'+e+take);
      const ruta=archivo(idioma,k+'/'+e+take);
      assert(!rutas.has(ruta),ruta);
      rutas.add(ruta);
      bag.left=bag.left.filter(i=>i!==take);
      bag.last=take;
      if(j===n-1){ assert.equal(bag.left.length,0); bag.last=0; }
    }
  }
}
assert.equal(rutas.size,1116);
console.log('1116 rutas voces4 distintas, 18 personajes y 11 situaciones en español e inglés.');
preferencias.kVozNatural='0'; // comprobar también la rotación del modo anterior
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
      archivo(idioma,ruta);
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

// Una referencia sintética de un MiB por toma permite comprobar los
// límites sin reservar decenas de MiB ni realizar peticiones externas.
async function memoriaDeVoz(){
  const K={sfx:{on:true},ac:()=>a},precargas=[];
  let ocultar,contador=0;
  const document={hidden:false,addEventListener(evento,fn){if(evento==='visibilitychange')ocultar=fn;}};
  const fetch=async u=>{
    precargas.push(u);
    return {ok:true,arrayBuffer:()=>u};
  };
  const fuente2=fuente.replace('K.VOZ = {','K.estado={get,buf,cola,total:()=>total}; K.VOZ = {');
  const crear=new Function('K','document','fetch','localStorage',fuente2);
  a.decodeAudioData=(id,ok)=>ok({id,contador:contador++,length:262144,numberOfChannels:1});
  crear(K,document,fetch,{});
  const V=K.VOZ,{buf,total,get,cola}=K.estado;
  const espera=()=>new Promise(ok=>setImmediate(ok));
  const MiB=1024*1024;
  for(const k of V.PJS.slice(0,4))V.pre(k);
  for(let i=0;i<30;i++)await espera();
  assert(total()>=13*MiB && total()<=16*MiB);
  assert.equal(cola.size,0);
  assert(precargas.length<=16);
  for(let i=0;i<120;i++)await get('en/prueba/'+i);
  assert.equal(total(),16*MiB);
  const reciente=await get('en/prueba/104');
  document.hidden=true;ocultar();
  assert.equal(total(),4*MiB);
  assert.equal(await get('en/prueba/104'),reciente);
  const previas=precargas.length;
  V.pre('tengu');
  await espera();
  assert.equal(precargas.length,previas);
  document.hidden=false;
  V.pre('neko');
  document.hidden=true;ocultar();
  await espera();
  assert.equal(total(),4*MiB);
  document.hidden=false;
  V.setLang('es');
  assert.equal(buf.size,0);assert.equal(total(),0);
  assert.equal((await get('es/ejemplo/1')).id,'snd/voces4-es/ejemplo/1.mp3');
  V.setLang('off');assert.equal(buf.size,0);
  console.log('Caché PCM limitada a 16 MiB y 4 MiB en segundo plano. Pausa en plena descarga y cambio de idioma correctos.');
}
memoriaDeVoz().catch(e=>{console.error(e);process.exitCode=1;});

async function tienda(){
  const comercio=fs.readFileSync(require.resolve('../fiesta-tienda.js'),'utf8');
  let idioma='es',tiempo=0,fuentes=0,ganancias=0,pedidos=0;
  const estado={},win={},doc={},disparos=[];
  const reloj={currentTime:1,state:'running',decodeAudioData:(d,ok)=>ok({duration:d.includes('hola')?4.968:2.345}),
    createBufferSource:()=>({connect:n=>n,playbackRate:{},disconnect:()=>fuentes++,
      start(t,desde,dur){disparos.push({desde,dur,src:this});},stop(){this.paro=true;this.onended();}}),
    createGain:()=>({gain:{...parametro(),setTargetAtTime:neutro},connect:neutro,disconnect:()=>ganancias++})
  };
  const K={sfx:{on:true},ac:()=>reloj,VOZ:{lang:()=>idioma,off:()=>estado.kVoces==='0'}};
  const fetch=async url=>{pedidos++;return {ok:true,arrayBuffer:()=>url};};
  new Function('K','window','document','localStorage','fetch','performance',comercio)(K,win,doc,estado,fetch,{now:()=>tiempo});
  const T=K.games.FZ_TIENDA;
  for(const [obj,clave,v] of [[estado,'kVoces','0'],[estado,'kFzTienda','0'],[doc,'hidden',true],[win,'kPause',{paused:true}],[K.sfx,'on',false]]){
    const antes=obj[clave];obj[clave]=v;await T.say('hola');await T.thanks();obj[clave]=antes;
  }
  assert.equal(pedidos,0);
  const tarde=T.say('hola');tiempo+=600;await tarde;
  assert.equal(disparos.length,0);
  for(let j=0;j<4;j++){
    if(j===2)idioma='en';
    await T.say('hola');
    await T.thanks();
  }
  assert.equal(pedidos,2);
  assert.equal(disparos.length,8);
  assert(disparos[2].desde>0 && disparos[3].desde>0);
  for(let j=0;j<disparos.length;j++){
    const {desde,dur,src}=disparos[j];
    if(j!==2 && j!==3)assert.equal(desde,0);
    assert(desde+dur<=src.buffer.duration && dur/src.playbackRate.value<1.45);
    if(j<7)assert(src.paro);
  }
  disparos.at(-1).src.onended();
  assert.equal(fuentes,8);assert.equal(ganancias,8);
  console.log('Tanuki, ocho saludos y despedidas sin solape. Silencio, pausa, demora y desconexión correctos.');
}
tienda().catch(e=>{console.error(e);process.exitCode=1;});
