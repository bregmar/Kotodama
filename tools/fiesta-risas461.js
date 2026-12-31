// Desde la raíz, node tools/fiesta-risas461.js. El ensayo estéreo con los
// archivos del juego se ejecuta en tools/fiesta-risas461.html?todo.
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
propio.random=()=>{throw Error('No alterar el azar de la partida');};
for(const nombre of ['voces','fiesta-oido']){
  const f=new Function('K','window','document','localStorage','performance','Math','fetch',
    leer(nombre).replace('K.VOZ = {','K.prueba={ecos,buf,reacciones,zorro,fondoGrada}; K.VOZ = {'));
  f(K,ventana,doc,conf,{now:()=>t*1000},propio,()=>{peticiones++;throw Error('Red');});
}
const V=K.VOZ,O=G.FZ_OIDO,P=K.prueba;
function comprobarVoz(k){
  const src=fuentes.at(-1), x=src.buffer.getChannelData(0);
  assert(x.every(Number.isFinite));
  assert(src.fin-t<1.25 && src.fin>t);
  assert.equal(V.intervencion()?.k,k);
  assert(!V.gesto(k,true,'frustracion'));
  const ini=t;
  let max=0;
  for(let i=0;i<30;i++){
    t=ini+(src.fin-ini)*i/30;
    max=Math.max(max,V.mouth(k)||0);
  }
  assert(max>.15);
  t=ini+1.5;
  src.onended();
  assert(src.fuera);
  assert.equal(V.mouth(k),null);
  t+=5;
  return x;
}
const archivo=require('./prueba-voces4.cjs');
// Sin tomas disponibles, ni la grada ni las reacciones deben fabricar voz.
for(const k of V.PJS)for(const m of ['risa','sorpresa','frustracion']){
  V.gesto(k,m==='frustracion',m);
  assert.equal(V.intervencion(),null);
}
assert.equal(V.alientoGrada(true),null);
assert.equal(fuentes.length,0);
assert.equal(muestras,0);
assert.equal(peticiones,0);
conf.kVozNatural='0'; // comprobar también las variantes de compatibilidad
const firmas=new Set();
for(const idioma of ['es','en']){
  conf.kVozLang=idioma;
  for(const nombre of P.fondoGrada.flat())archivo(idioma,nombre);
  for(const fila of Object.values(P.zorro))for(const toma of fila)archivo(idioma,'kitsune/'+toma);
  for(const k of V.PJS){
    for(const [i,m] of ['risa','sorpresa','frustracion'].entries()){
      const nombre=k+'/'+P.reacciones[k][i];
      archivo(idioma,nombre);
      const key=idioma+'/'+nombre;
      const clip=a.createBuffer(1,6800,16000);
      const data=clip.getChannelData(0);
      for(let j=0;j<data.length;j++)data[j]=.125*Math.sin(.098*j)*Math.sin(Math.PI*j/data.length);
      P.buf.set(key,clip);
      assert(V.gesto(k,i===2,m));
      assert.equal(comprobarVoz(k),data);
      assert(V.gesto(k,i===2,m));
      const pcm=comprobarVoz(k);
      assert.notEqual(pcm,data);
      firmas.add(pcm.slice(425,491).toString());
      P.buf.delete(key);
    }
    for(const acierto of [true,false]){
      const conjunto=new Set();
      for(let n=0;n<4;n++){
        assert(V.jugada(k,acierto));
        const pcm=comprobarVoz(k);
        conjunto.add(pcm.slice(470,540).toString());
      }
      assert.equal(conjunto.size,4);
    }
    for(const saldo of [-3,3]){
      for(const gana of [false,true]){
        for(let n=0;n<4;n++){
          assert(V.jugada(k,gana,saldo));
          assert(!V.jugada(k,!gana,-saldo),'Una sola voz por jugada');
          comprobarVoz(k);
        }
      }
    }
    assert(P.ecos.size<=36);
  }
}
assert.equal(firmas.size,108);
for(const accion of ['aw','oh']){
  assert(V.reaccion('neko',accion));
  comprobarVoz('neko');
}
for(const [obj,key,val] of [[ventana,'kPause',{paused:true}],[doc,'hidden',true],[K.sfx,'on',false],
  [conf,'kVoces','0'],[a,'state','suspended']]){
  const old=obj[key];obj[key]=val;
  assert(!V.gesto('neko',false,'risa'));
  obj[key]=old;
}
assert.equal(peticiones,0);
console.log('108 perfiles de reacción con y sin caché, 288 jugadas y dos reacciones del dado sin red ni azar.');
const st={s:{},upd:[]},S={bi:0,st,board:st.s};
assert.equal(O.ovacion('especial'),false);
O.paisaje(S);
for(const m of ['otro','__proto__',null])assert.equal(O.ovacion(m),false);
for(const v of [0,-1,NaN,Infinity,'1'])assert.equal(O.ovacion('record',v),false);
for(const [obj,key,val] of [[ventana,'kPause',{paused:true}],[doc,'hidden',true],[K.sfx,'on',false],
  [conf,'kFzAmbiente','0'],[a,'state','suspended'],[st,'dead',true],[S,'test',true]]){
  const old=obj[key];obj[key]=val;
  assert.equal(O.ovacion('remontada'),false);
  obj[key]=old;
}
function contar(m,n){
  const previo=fuentes.length;
  assert(O.ovacion(m,.97));
  const ultimas=fuentes.slice(previo);
  assert.equal(ultimas.length,n);
  assert(!O.ovacion('record'));
  O.evento('remontada');
  assert.equal(fuentes.length,previo+n);
  for(const f of ultimas){
    assert(f.fin<=t+2);
    assert(f.buffer?.getChannelData(0).every(Number.isFinite));
    f.onended();
    assert(f.fuera);
  }
  t+=2.2;
  return ultimas;
}
contar('remontada',5);
assert(pan.some(p=>p.value>0)&&pan.some(p=>p.value<0));
contar('especial',3);
contar('record',5);
const total=muestras;
for(let ronda=0;ronda<25;ronda++){
  contar('remontada',5);
  contar('especial',3);
  contar('record',5);
}
assert.equal(muestras,total);
conf.kVoces='0';
contar('record',2);
contar('especial',1);
conf.kVoces='1';
O.evento('premio','equipo');
contar('record',2);
assert(O.ovacion('record'));
const n=fuentes.length;
O.evento('premio','racha');
assert.equal(fuentes.length,n);
t+=3;
const clip=a.createBuffer(1,8200,16000);
const onda=clip.getChannelData(0);
for(let i=0;i<onda.length;i++)onda[i]=Math.sin(i*.16)*.16;
P.buf.set('en/kappa/festeja2',clip);
assert(contar('record',5).some(src=>src.buffer===clip));
assert(!V.intervencion());
assert(V.gesto('tengu',false,'risa'));
assert(O.ovacion('remontada'));
assert.equal(niveles.at(-1),.25);
O.salir();
assert.equal(st.upd.length,0);
assert.equal(O.ovacion('record'),false);
assert.equal(peticiones,0);
console.log('25 series de ovaciones sin crear más muestras. Premio en ambos órdenes, silencio, pausa, diálogo y cierre correctos.');
