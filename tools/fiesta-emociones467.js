// node tools/fiesta-emociones467.js. Voces y pausas sin red ni altavoz.
'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict');
const fuente=fs.readFileSync(require.resolve('../voces.js'),'utf8');
const montar=new Function('K','window','document','performance','localStorage','fetch','Math',
  fuente.replace('K.VOZ = {','K.control={escenaCorta,lecturas,interpretar,murmullo,buf,ecos,labios:()=>labios}; K.VOZ = {'));
let tiempo=30,memoria,peticiones=0,filtros=0,creadas=0;
const neutro=()=>{},doc={},ventana={};
const parametro=()=>({setValueAtTime:neutro,linearRampToValueAtTime:neutro,cancelScheduledValues:neutro});
const a={
  get currentTime(){return tiempo;},state:'running',
  createBuffer(numberOfChannels,length,sampleRate){
    creadas++;
    const canal=new Float32Array(length);
    return {numberOfChannels,length,sampleRate,duration:length/sampleRate,getChannelData:()=>canal};
  },
  createBufferSource(){
    const src={context:a,playbackRate:{value:1,setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;}},
      connect:g=>g,start(t,desde){memoria=src;src.inicio=t;src.desde=desde;},stop(t){src.fin=t;},disconnect:neutro};
    return src;
  },
  createBiquadFilter(){filtros++;return {frequency:parametro(),gain:parametro(),Q:{},connect:g=>g,disconnect:neutro};},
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

// El modo normal permite que la cara reaccione, pero no fabrica sílabas
// para rellenar la demora de la red. La caché de murmullos debe quedar vacía.
const archivo=require('./prueba-voces4.cjs');
for(const l of ['es','en']){
  preferencias.kVozLang=l;
  for(const k of V.PJS)for(const accion of ['susto','triunfo','pena','alegria']){
    V.jugada(k,['alegria','triunfo'].includes(accion),0,accion);
    assert.equal(memoria,undefined);
    assert.equal(V.intervencion(),null);
    tiempo+=7;
  }
}
assert.equal(C.ecos.size,0);
assert.equal(peticiones,0);
console.log('144 jugadas sin tomas disponibles, sin voz artificial ni peticiones.');

// El inventario MP3 usa archivos reales. Aquí simulamos el audio ya
// decodificado de cada toma para medir el reloj sin conectar altavoces.
const naturales={sfx:K.sfx,ac:K.ac,games:K.games};
// El reloj del juego arranca cien segundos después del de audio.
montar(naturales,ventana,doc,{now:()=>reloj.now()-100000},preferencias,()=>{peticiones++;throw Error('Red');},azar);
const N=naturales.VOZ, banco=naturales.control.buf;
let respuestas=0;
for(const idioma of ['es','en']){
  preferencias.kVozLang=idioma;
  for(const k of N.PJS){
    const tomas=new Map();
    for(const e of N.EV)for(let i=1;i<=(['objeto','goshuin'].includes(e)?2:3);i++){
      const b=a.createBuffer(1,6400,16000);
      const x=b.getChannelData(0);
      for(let j=0;j<x.length;j++)x[j]=.14*Math.sin(j*.086);
      banco.set(idioma+'/'+k+'/'+e+i,b);
      tomas.set(b,e+i);
    }
    const antes=creadas;
    for(const accion of ['susto','triunfo','pena','alegria','risa','sorpresa','frustracion']){
      memoria=null;
      const ok=['risa','sorpresa','frustracion'].includes(accion)?N.gesto(k,accion==='frustracion',accion):
        N.jugada(k,['alegria','triunfo'].includes(accion),0,accion);
      assert(ok&&memoria,[k,idioma,accion]);
      assert(tomas.has(memoria.buffer),'Usar una toma precargada de este actor e idioma');
      const tipo=['susto','sorpresa'].includes(accion)?/^(wow|auch)/:
        ['pena','frustracion'].includes(accion)?/^(auch|enojo)/:/^(feliz|festeja)/;
      assert.match(tomas.get(memoria.buffer),tipo);
      assert.equal(memoria.playbackRate.value,1);
      assert.equal(memoria.desde,0);
      assert(Math.abs(memoria.fin-memoria.inicio-memoria.buffer.duration)<1e-8);
      tiempo+=.19;
      assert.equal(N.intervencion()?.k,k);
      assert(N.mouth(k)>.15);
      assert(!N.gesto(k,false,'risa'));
      assert(!N.jugada(k,true));
      tiempo+=.4;
      memoria.onended();
      assert.equal(N.intervencion(),null);
      tiempo+=7;
      respuestas++;
    }
    if(k==='neko'){
      assert(N.gesto(k,false,'risa'));
      tiempo+=.2;
      N.abandonar();
      memoria.onended();
      assert.equal(N.intervencion(),null);
      tiempo+=3;
      assert(N.gesto(k,false,'sorpresa'),'El fundido terminó en el reloj de audio');
      tiempo+=.5;
      memoria.onended();
      tiempo+=7;
    }
    assert.equal(creadas,antes);
    banco.clear();
  }
}
// Una toma larga, de otro personaje o en el otro idioma debe descartarse
// íntegra. No dejar programado su inicio ni cortar sus últimas sílabas.
const extensa=a.createBuffer(1,64000,16000);
const ajena=a.createBuffer(1,6400,16000);
for(const b of [extensa,ajena])b.getChannelData(0).fill(.12);
for(const e of N.EV)for(let i=1;i<=3;i++){
  banco.set('en/neko/'+e+i,extensa);
  banco.set('es/neko/'+e+i,ajena);
  banco.set('en/ryu/'+e+i,ajena);
}
memoria=null;
N.gesto('neko',false,'risa');
N.jugada('neko',true);
assert.equal(memoria,null);
assert.equal(N.intervencion(),null);
assert.equal(filtros,0);
assert.equal(naturales.control.ecos.size,0);
assert.equal(peticiones,0);
assert.equal(respuestas,252);
console.log(respuestas,'reacciones con caché simulada, sin recorte, efectos, solapes ni red.');

// Modo de compatibilidad, activado solo para probar la vía anterior.
preferencias.kVozNatural='0';
const gestos=new Set();
for(const l of ['es','en']){
  preferencias.kVozLang=l;
  for(const k of V.PJS){
    for(const id of C.escenaCorta[k])
      archivo(l,k+'/'+id);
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
