// Desde la raíz, node tools/fiesta-matices462.js. El ensayo estéreo con los
// archivos del juego se ejecuta en tools/fiesta-matices462.html?todo.
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs');
const leer=k=>fs.readFileSync(require.resolve('../'+k+'.js'),'utf8');
const doc={addEventListener(){},removeEventListener(){},querySelector(){}};
const ventana={},conf={},fuentes=[],niveles=[],pan=[];
let t=7,peticiones=0,muestras=0;
const nada=()=>{};
const parametro=()=>({setValueAtTime:nada,exponentialRampToValueAtTime:nada,
  linearRampToValueAtTime:nada,cancelScheduledValues:nada,setTargetAtTime(v){niveles.push(v);}});
function nodo(){
  return {context:a,frequency:parametro(),gain:parametro(),playbackRate:parametro(),Q:{},pan:{},
    connect:n=>n,disconnect(){this.fuera=true;},
    start(inicio){this.inicio=inicio;fuentes.push(this);},stop(fin){this.fin=fin;}};
}
const a={
  get currentTime(){return t;},state:'running',sampleRate:24000,
  createBuffer(numberOfChannels,length,sampleRate){
    const x=new Float32Array(length);
    muestras++;
    return {numberOfChannels,length,sampleRate,duration:length/sampleRate,getChannelData:()=>x};
  },
  createBufferSource:nodo,createGain:nodo,createBiquadFilter:nodo,createOscillator:nodo,
  createStereoPanner(){const p=nodo();pan.push(p.pan);return p;}
};
const G={FZ_BOARDS:[{id:'kinkakuji'}],FZK:{ac:()=>a,fxOut:nodo}};
const K={sfx:{on:true},ac:()=>a,games:G};
const propio=Object.create(Math);
propio.random=()=>{throw Error('El sonido no debe consumir el azar de la partida');};
const modelo=new Function('K','window','document','localStorage','performance','Math','fetch','navigator',
  leer('voces').replace('K.VOZ = {','K.prueba={ecos,oficios,voz:()=>live,labios:()=>labios}; K.VOZ = {'));
modelo(K,ventana,doc,conf,{now:()=>t*1000},propio,async()=>{peticiones++;return {ok:false};},{onLine:false});
const V=K.VOZ,P=K.prueba;
const matices=['reunion','alianza','respiro','apoyo','firme','revancha','desafio','saludo'];
const s={pl:[],round:5};
let matiz,duos=0,max=0;
G.FZ_CARACTER={matiz:()=>matiz,leer:()=>({})};
G._fz=()=>s;
const segunda=.068;
a.outputLatency=.112;
// En natural, la lectura del texto de Tanuki no sintetiza sílabas y
// los narradores reproducen su toma sin cambiar el reloj del archivo.
const sinEfectos=nodo();
sinEfectos.buffer=a.createBuffer(1,24000,24000);
const creadas=muestras;
for(const papel of Object.keys(P.oficios))
  assert.equal(V.narrar(sinEfectos,papel,t,0,.74,1),undefined);
V.silabaTanuki('Ha!',0);
assert.equal(V.bocaTanuki(),null);
assert.equal(muestras,creadas);
assert.equal(fuentes.length,0);
conf.kVozNatural='0'; // validar también las inflexiones opcionales
for(const idioma of ['es','en']){
  conf.kVozLang=idioma;
  for(const [i,k] of V.PJS.entries()){
    const otro=V.PJS[(i+1)%V.PJS.length];
    s.pl=[k,otro].map((pj,j)=>({c:{pj},lan:j,f:10}));
    for(matiz of matices){
      const antes=t;
      V.visita(k,otro,i%2,()=>true);
      const v=P.voz();
      assert.deepEqual(v.map(f=>f.k),[k,otro]);
      const [uno,dos]=v;
      assert.ok(Math.abs(dos.start-uno.end-segunda)<1e-6);
      max=Math.max(max,dos.end-antes);
      assert.ok(dos.end-antes<.9,k+' '+otro+' '+matiz+' '+(dos.end-antes));
      assert.equal(V.intervencion(),null,'El altavoz aún no ha empezado');
      for(const voz of v){
        const p=voz.src.buffer.getChannelData(0);
        assert.ok(p.every(Number.isFinite) && p.some(x=>Math.abs(x)>.006));
        const oyente=voz.k===k?otro:k;
        let pico=0;
        for(let i=1;i<12;i++){
          t=voz.start+(voz.end-voz.start)*i/12+a.outputLatency;
          assert.equal(V.intervencion()?.k,voz.k);
          pico=Math.max(pico,V.mouth(voz.k));
          assert.equal(V.mouth(oyente),null);
        }
        assert.ok(pico>.08,voz.k+' sin articulación');
        t=voz.end+a.outputLatency+.001;
        assert.equal(V.intervencion(),null);
        voz.src.onended();
        assert(voz.src.fuera);
      }
      t=antes+1.2;
      assert.equal(P.voz().length,0);
      duos++;
    }
  }
}
assert.equal(peticiones,0);
assert.equal(duos,288);
assert.ok(P.ecos.size<=36);
console.log(duos,'encuentros sin solape, sin red y con latencia. Máximo',Math.ceil(max*1000),'ms.');
const b=a.createBuffer(1,24000,24000);
const x=b.getChannelData(0);
for(let i=0;i<x.length;i++)x[i]=Math.sin(i*.135)*Math.cos(i*.001)*.16;
const estilos=new Set();
for(const papel of Object.keys(P.oficios)){
  const src=nodo();src.buffer=b;
  const c=V.narrar(src,papel,t,.12,.82,1.06);
  assert.ok(Math.abs(c.puntos.at(-1)-.82)<1e-8,papel);
  assert.ok(c.valores.every(x=>x>.9&&x<1.2));
  estilos.add(c.valores.join());
}
assert.equal(estilos.size,14);
const antes=fuentes.length;
V.silabaTanuki('Oh!',0);V.silabaTanuki('Ha',0);
assert.equal(fuentes.length-antes,1);
let tienda=0,premio=0;
V.reserva(500,'tienda',()=>{tienda++;V.reserva(0,'tienda');});
V.reserva(820,'premio',()=>{premio++;V.reserva(0,'premio');});
assert.equal(tienda,1);
V.reserva(0,'tienda');
V.visita('neko','kappa',false,()=>true);
assert.equal(P.voz().length,0);
V.abandonar();
assert.equal(premio,1);
V.visita('neko','kappa',false,()=>true);
assert.equal(P.voz().length,2);
V.abandonar();
assert.equal(P.voz().length,0);
assert.equal(P.labios().length,0);
assert.equal(V.bocaTanuki(),null);
console.log('14 inflexiones de presentación, duración exacta, Tanuki y relevos de canal correctos.');

// El anuncio de cada nueva ronda se puede pedir desde el cartel y
// desde la precarga. Conservar una sola copia, incluso tras 25 rondas.
async function rondas(){
  const oyentes={};
  const documento={addEventListener:(k,fn)=>{oyentes[k]=fn;}};
  const f=new Function('K','window','document','fetch',leer('fiesta-ronda').replace(
    'const key =','K.pruebaRonda={buf,load,get,play}; const key ='));
  let n=0;
  f(K,ventana,documento,async()=>{n++;return {ok:true,arrayBuffer:async()=>b};});
  const R=K.pruebaRonda;
  a.decodeAudioData=(b,ok)=>ok(b);
  for(let i=1;i<=25;i++){
    const clave='r'+i;
    await Promise.all([R.get(clave),R.get(clave)]);
    assert.equal(n,i);
    assert.equal(R.load.size,0);
    assert.equal(R.buf.size,Math.min(i,3));
    const dur=R.play(clave);
    assert(Math.abs(dur-(.031+1/1.075))<1e-7);
    t+=dur;
    fuentes.at(-1).onended();
    assert(fuentes.at(-1).fuera);
  }
  await R.get('ult');
  R.play('ult');
  documento.hidden=true;
  oyentes.visibilitychange();
  assert.equal(R.buf.size,0);
  assert.equal(R.play('r25'),0);
  console.log('25 rondas, máximo tres anuncios en memoria y cero en segundo plano.');
}
rondas().catch(e=>{console.error(e);process.exitCode=1;});
