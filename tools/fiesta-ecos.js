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
