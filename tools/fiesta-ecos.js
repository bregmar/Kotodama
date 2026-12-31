// Desde la raíz, node tools/fiesta-ecos.js. No carga voces ni abre altavoces.
const fs=require('node:fs'), assert=require('node:assert/strict');
const leer=k=>fs.readFileSync(require.resolve('../'+k+'.js'),'utf8');
const nada=()=>{}, param={setValueAtTime:nada,linearRampToValueAtTime:nada,cancelScheduledValues:nada};
const fuentes=[], reloj={now:()=>a.currentTime*1000}, conf={};
let bytes=0;
const a={currentTime:3,state:'running',destination:{},
  createBuffer(numberOfChannels,length,sampleRate){
    const datos=new Float32Array(length);
    bytes+=datos.byteLength;
    return {getChannelData:()=>datos,length,sampleRate,numberOfChannels,duration:length/sampleRate};
  },
  createBufferSource(){
    const src={context:a,connect:g=>g,start:nada,stop:nada,disconnect:nada};
    fuentes.push(src);
    return src;
  },
  createGain:()=>({gain:param,connect:nada,disconnect:nada})
};
const st={s:{}}, s={st,board:st.s,pl:['neko','ryu'].map(pj=>({c:{pj}}))};
const K={ac:()=>a,sfx:{on:true},games:{_fz:()=>s}}, win={}, doc={};
for(const js of ['voces','fiesta-oido'])
  new Function('K','localStorage','performance','window','document',leer(js))(K,conf,reloj,win,doc);
const v=K.VOZ, lista=new Set();
// No mover la boca ni crear búferes en gestos sin voz grabada.
for(const k of v.PJS)for(const r of [false,true]){
  v.gesto(k,r,'saludo');
  assert.equal(v.mouth(k),null);
  assert.equal(v.intervencion(),null);
}
assert.equal(fuentes.length,0);
assert.equal(bytes,0);
console.log('36 gestos naturales sin voz improvisada ni movimiento de boca fantasma.');
conf.kVozNatural='0'; // cobertura del modo de compatibilidad
for(const k of v.PJS)for(const r of [false,true]){
  assert(v.gesto(k,r));
  assert(!v.gesto(k,!r));
  const src=fuentes.at(-1), b=src.buffer, x=b.getChannelData(0);
  assert(x.every(Number.isFinite));
  assert(Math.max(...x.map(Math.abs))<.45);
  assert(Math.abs(x[0])+Math.abs(x[x.length-1])<.0001);
  lista.add(x.slice(5,45).toString());
  a.currentTime+=b.duration*.5;
  assert.deepEqual(v.intervencion(),{k,evento:'gesto'});
  assert(v.mouth(k)>.1);
  a.currentTime+=.6;src.onended();
  assert(!v.intervencion());
}
assert.equal(lista.size,36);
assert(bytes<700*1024);
const gesto=()=>K.games.FZ_OIDO.gesto(s,0,1);
conf.kVoces='0';gesto();conf.kVoces='1';win.kPause={paused:true};gesto();
win.kPause=null;K.games.FZ_CURM={};gesto();K.games.FZ_CURM=null;
assert.equal(fuentes.length,36);
gesto();a.currentTime+=.1;
assert.equal(v.intervencion().k,'neko');
fuentes.at(-1).onended();a.currentTime+=1;gesto();assert.equal(fuentes.length,37);
a.currentTime+=7;gesto();a.currentTime+=.1;
assert.equal(v.intervencion().k,'ryu');
v.reserva(600);assert(!v.intervencion());
assert(!v.gesto('neko',false));
console.log({variantes:lista.size,bytes});
// Alternar las cinco inflexiones de una sola garganta. Una llamada
// de dado respeta el silencio tras conversación, pausa y consulta del mapa.
const timbres=new Set(), invitar=m=>K.games.FZ_OIDO.esperaDado(s,0,m);
a.currentTime+=9;
for(const matiz of ['soplo','trino','salto','grave','aire']) {
  const antes=fuentes.length;
  st.free=true;invitar(matiz);st.free=false;
  win.kPause={paused:true};invitar(matiz);win.kPause=null;
  assert.equal(fuentes.length,antes);
  invitar(matiz);assert.equal(fuentes.length,antes+1);
  const src=fuentes.at(-1),x=src.buffer.getChannelData(0);
  assert(x.every(Number.isFinite) && Math.max(...x.map(Math.abs))<.45);
  assert(Math.abs(x[0])+Math.abs(x[x.length-1])<.0001);
  timbres.add(x.slice(525,600).toString());
  a.currentTime+=.1;assert(v.mouth('neko')>.1);
  a.currentTime+=.5;src.onended();invitar(matiz);
  assert.equal(fuentes.length,antes+1);
  a.currentTime+=9;
}
assert.equal(timbres.size,5);
console.log('Cinco inflexiones distintas, sincronización de labios y descanso compartido correctos.');
// Para comparar el timbre se conserva la misma emoción y la misma
// duración de pausa. Se comprueba también la respuesta de la otra ficha.
const expresiones=new Set();
for(const k of v.PJS)for(const matiz of ['risa','aliento','duelo','firme','saludo','pregunta','alivio','alianza','desafio','respiro','apoyo','reunion','revancha'])for(const r of [false,true]){
  const n=fuentes.length;
  assert(v.gesto(k,r,matiz));
  assert.equal(fuentes.length,n+1);
  const src=fuentes.at(-1), b=src.buffer, x=b.getChannelData(0);
  assert(x.every(Number.isFinite));
  assert(Math.abs(Math.max(...x.map(Math.abs))-.43)<.001);
  assert(Math.abs(x[0])+Math.abs(x[x.length-1])<.0001);
  assert(b.duration>.13 && b.duration<.68);
  expresiones.add(x.slice(725,815).toString());
  a.currentTime+=b.duration*.23;
  assert.deepEqual(v.intervencion(),{k,evento:'gesto'});
  const labios={};
  assert(v.mouth(k,labios)>.02);
  assert(labios.redondeo>=0&&labios.redondeo<=1);
  assert(labios.cierre>=0&&labios.cierre<=1);
  if(matiz==='saludo')assert(labios.redondeo>.28);
  assert.equal(v.mouth('otro'),null);
  a.currentTime+=1;src.onended();
  assert.equal(v.mouth(k),null);
}
assert.equal(expresiones.size,v.PJS.length*26);
conf.kVozLang='es';
for(const k of v.PJS)for(const matiz of ['risa','aliento','duelo','firme','saludo','pregunta','alivio','alianza','desafio','respiro','apoyo','reunion','revancha'])for(const r of [false,true]){
  assert(v.gesto(k,r,matiz));
  const src=fuentes.at(-1), b=src.buffer, x=b.getChannelData(0);
  assert(x.every(Number.isFinite));
  assert(Math.abs(Math.max(...x.map(Math.abs))-.43)<.001);
  assert(Math.abs(x[0])+Math.abs(x[x.length-1])<.0001);
  expresiones.add(x.slice(725,815).toString());
  let mejor=0;
  const frase=v.intervencion(), inicio=a.currentTime;
  for(let i=0;i<40;i++){
    a.currentTime=inicio+b.duration*i/40;
    const f=v.inflexionFrase(frase);
    assert(f>=0&&f<=1);
    mejor=Math.max(mejor,f);
  }
  assert(mejor>.18,k+' '+matiz);
  a.currentTime+=1;src.onended();
  assert.equal(v.inflexionFrase(frase),0);
}
assert.equal(expresiones.size,v.PJS.length*52);
delete conf.kVozLang;
console.log(expresiones.size+' gestos de voz distintos, sin clips ni frase residual.');

const previa=v.gesto;
const matices=[];
v.gesto=(k,r,m)=>matices.push(m);
let saldos,duelos;
K.games.FZ_CARACTER={leer:(s,i)=>({saldo:saldos[i]}),frecuencia:()=>duelos};
for(const caso of [[[-2,0],0],[[0,-3],0],[[0,0],3],[[4,0],0]]){
  [saldos,duelos]=caso;
  const partida={...s};
  K.games._fz=()=>partida;
  K.games.FZ_OIDO.gesto(partida,0,1);
}
assert.deepEqual(matices,['firme','aliento','duelo','risa']);
saldos=[0,0];duelos=0;
for(const round of [1,2]){
  const partida={...s,round};
  K.games._fz=()=>partida;
  K.games.FZ_OIDO.gesto(partida,0,1);
  a.currentTime+=2;
  K.games.FZ_OIDO.gesto(partida,0,1);
  a.currentTime+=6;
  K.games.FZ_OIDO.gesto(partida,0,1);
}
assert.deepEqual(matices.slice(4),['saludo','alivio','pregunta','alivio']);
v.gesto=previa;

// El timbre de la conversación utiliza el asiento del hablante real.
new Function('K',leer('fiesta-zancada'))(K);
const elegidos=[];
v.gesto=(k,r,m)=>elegidos.push(m);
for(const [A,B] of [[{saldo:1,resurge:4},{}],[{parejas:[0,2]},{}],
    [{cruces:[0,4]},{}],[{},{saldo:-3}]]){
  const partida={...s,round:5,mec:{caracter:[A,B]}};
  K.games._fz=()=>partida;
  K.games.FZ_OIDO.gesto(partida,0,1);
}
assert.deepEqual(elegidos,['respiro','alianza','desafio','apoyo']);
v.gesto=previa;
