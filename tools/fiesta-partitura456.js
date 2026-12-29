// node tools/fiesta-partitura456.js
// Prueba los relojes reales del paisaje con un contexto de audio determinista.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const leer=n=>fs.readFileSync(n+'.js','utf8');
const st={s:{},upd:[],camAt:{x:0,y:0,z:0},camP:{x:0,y:1,z:0}};
const s={bi:0,board:st.s,st,mec:{cuentos:{}},round:10,rounds:25};
const ctx={sampleRate:24000,currentTime:0,state:'running'};
const pendientes=new Map(),niveles=[];
let cuenta=0,dialogo=false,suspendido=false;
const p=()=>({setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},
  cancelScheduledValues(){},setTargetAtTime(v){niveles.push(v)}});
const nodo=()=>({playbackRate:p(),Q:p(),gain:p(),frequency:p(),pan:p(),connect(n){return n;},
  start(){cuenta++;},stop(t){pendientes.set(this,t);}});
Object.assign(ctx,{createBiquadFilter:nodo,createGain:nodo,createStereoPanner:nodo,
 createOscillator:nodo,createBufferSource:nodo,createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})});
const G={_fz:()=>s,FZK:{ac:()=>ctx,fxOut:nodo},FZ_BOARDS:[{id:'shibuya'}]};
const K={games:G,sfx:{on:true},VOZ:{hablando:()=>dialogo}},win={K,kPause:{paused:false}};
const doc={querySelector:q=>suspendido&&q.includes('fxa')?{}:null,getElementById(){},addEventListener(){},removeEventListener(){}};
const store={getItem(k){return this[k];}};
for(const src of ['musica','fiesta-oido']){
  new Function('K','window','document','localStorage','setInterval','setTimeout',leer(src))(K,win,doc,store,()=>{},()=>{});
}
const musica={on:true};
function avanzar(n=1){
  for(let i=0;i<n;i++){
    ctx.currentTime+=.15;
    for(const [src,t]of pendientes)if(t<=ctx.currentTime){pendientes.delete(src);src.onended?.();}
    st.upd[0](ctx.currentTime,.15);
    assert(pendientes.size<42,'Se acumularon fuentes de audio');
  }
}
for(let j=0;j<25;j++){
  const o=G.FZ_OIDO;
  o.paisaje(s,musica);assert.equal(st.upd.length,1);avanzar();
  const sumi=s.mec.cuentos.sumi={inicio:10,colores:[]};
  for(const k of [0,1,2]){
    const n=cuenta;avanzar(23);assert.equal(st.partitura,'tinta');
    assert.equal(K.MUS.nivelFiesta(),0);assert(cuenta>n);
    sumi.colores.push(k);
  }
  sumi.fin=true;avanzar();assert.equal(st.partitura,undefined);
  st.neo={};avanzar(30);assert.equal(st.partitura,'pixel');
  dialogo=true;avanzar();assert.equal(K.MUS.planoFiesta(),'frase');assert.equal(K.MUS.nivelFiesta(),0);
  dialogo=false;suspendido=true;avanzar();const n=cuenta;
  avanzar(16);assert.equal(n,cuenta);suspendido=false;
  st.finTravesia=st.render2=()=>{};
  for(const [id,espera]of [['floracion','cielo'],['fuji','cielo'],['espejo','agua'],['mercado',undefined]]){
    st.paisajeViaje=id;avanzar(22);assert.equal(st.partitura,espera);
  }
  st.finTravesia=st.render2=null;
  avanzar(2);assert.equal(st.partitura,'pixel');
  delete st.neo;avanzar();assert.equal(st.partitura,undefined);
  assert.equal(K.MUS.nivelFiesta(),1);
  st.neo={};avanzar(3);
  for(const clave of ['kFzMezcla','kFzPartitura']){
    store[clave]='0';avanzar();assert.equal(st.partitura,undefined);delete store[clave];avanzar();
  }
  musica.on=false;avanzar();assert.equal(st.partitura,undefined);musica.on=true;
  doc.hidden=true;avanzar(4);assert.equal(pendientes.size,0);doc.hidden=false;avanzar();
  o.salir();assert(!st.partitura && !st.upd.length);delete st.neo;
}
console.log('25 ciclos con tinta, ciudad, cielo y agua. Volumen, diálogo, pausa y retorno verificados.');
