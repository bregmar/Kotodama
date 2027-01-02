'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;global.K={games:{}};global.localStorage={};
const dir=path.resolve(process.argv[2]),G=K.games,carga=k=>require(path.join(dir,k+'.js'));
const leer=k=>fs.readFileSync(path.join(dir,k+'.js'),'utf8');
const voz=leer('voces').replace('  const say = (k, e, o = {}) => {',
 'globalThis.tomaPrueba={tomasTV,prepararBocaTV,envelopes,hablar(v){labios=[v]}};const say = (k, e, o = {}) => {');
vm.runInThisContext(voz);
const T=global.tomaPrueba;
let frases=0,poses=0;
for(const idioma of ['es','en'])for(const id of K.VOZ.PJS){
  const carpeta=path.join(__dirname,'../../../snd/voces5'+(idioma==='es'?'-es':''),id);
  for(const mp3 of fs.readdirSync(carpeta).filter(f=>f.endsWith('.mp3'))){
    const k=idioma+'/'+id+'/'+mp3.slice(0,-4),fila=T.tomasTV[k];
    assert(fila,k);
    const b={duration:fila[0]/1000};
    T.prepararBocaTV(k,b);
    const env=T.envelopes.get(b);
    assert(env&&env.fin>env.inicio,k);
    const a={state:'running',currentTime:0,outputLatency:frases%2?.021:.147};
    const len=env.fin-env.inicio,diccion={};
    T.hablar({k:id,a,start:2,offset:env.inicio,env,end:2+len,paso:len,puntos:[0,len],valores:[1,1]});
    a.currentTime=2+a.outputLatency-.01;assert.equal(K.VOZ.mouth(id),null);
    let pico=0;
    for(let n=0;n<len;n+=.0167){
      a.currentTime=2+a.outputLatency+n;
      const q=K.VOZ.mouth(id,diccion)??0;
      assert(Number.isFinite(q)&&q<=1&&q>=0,k);pico=Math.max(pico,q);poses++;
      for(const v of Object.values(diccion))assert(Number.isFinite(v)&&v>=0&&v<=1,k);
    }
    assert(pico>.12,k);
    a.currentTime=2+a.outputLatency+len+.01;assert.equal(K.VOZ.mouth(id),null);frases++;
  }
}
assert(frases>=1116);
console.log(frases,'tomas ES/EN ·',poses,'muestras a dos latencias');
carga('three');carga('huellas');
const H=G.FZ_HUELLAS;
for(const id of Object.keys(H.encargo)){
  const o=new THREE.Group(),board=new THREE.Scene(),S={st:{s:board,upd:[]},pl:[{c:{pj:id}}],board};
  for(let k=0;k<280;k++){
    o.position.set(.12*k,.3+Math.sin(k*.1),.23*k);
    H.trazar(S,0,o,0);assert.equal(S.st.upd.length,1);
    S.st.upd[0](k/60,1/60);
    assert.equal(board.children.length,1);
    assert.equal(board.children[0].children.length,3);
    for(const m of board.children[0].children){
      assert(m.instanceColor.itemSize===4&&m.instanceColor.array.every(Number.isFinite),id);
      assert(m.count<=36&&m.instanceMatrix.array.every(Number.isFinite),id);
    }
  }
  const [capa]=board.children[0].children;assert(capa.visible,id+' '+capa.count);
  for(let k=0;k<360;k++){
    S.st.upd[0](k/60,1/60);
    if(id==='kappa'&&k===180)assert(capa.visible,id+' '+capa.count);
  }
  assert(board.children[0].children.every(m=>!m.visible));
}
console.log('Huellas de',Object.keys(H.encargo).length,'personajes · mallas fijas y secado');
carga('fiesta-pasajes');carga('fiesta-rutas');
G.FZ_BOARDS=[{id:'chureito'}];G.FZ_VIAJES={};G.FZ_LUZ_VIAJE={};G.FZ_HORIZONTE={};
(async()=>{
  for(const en of [false,true])for(const op of [0,1,2])for(const subir of [false,true]){
    global.KFJ={en};
    let peticiones=0;
    const board={},S={rounds:10,round:1,st:{ahorro:true,s:board},board,mec:{},bi:0,pl:[{pos:0},{name:'Ana',pos:2}],nodes:[{x:1},{},{x:2}]};
    G._fz=()=>S;G.FZ_SORA={actualizar(){},abrir(s,i,sube){assert.equal(sube,subir);},activo(){return false}};
    const A={S,human:i=>i===1,esc:x=>x,ask:async(h,b)=>{
      peticiones++;
      if(peticiones===1){assert(h.includes('Ana'));return 0;}
      if(peticiones===2){assert.equal(b.length,3);return op;}
      assert(h.includes(['Cascada','Lago','Pagoda'].map((x,i)=>en?['Waterfall','Lake','Pagoda'][i]:x)[op]));return +subir;
    },hud(){},focus(){},banner(){}};
    await G.FZ_PASAJES.turno(1,A);assert.equal(peticiones,0);
    S.round++;await G.FZ_PASAJES.turno(0,A);assert.equal(peticiones,0);
    await G.FZ_PASAJES.turno(1,A);assert.equal(peticiones,3);
    const k=[0,2,1][op];
    assert.equal(S.mec.pasajes.op,k);assert.equal(S.mec.pasajes.viajero,1);
    const puentes=S.mec.pasajes.itinerario.puentes;
    assert.equal(puentes[0],k);assert.equal(new Set(puentes).size,3);
    for(let r=0;r<6;r++){
      S.round=r+2;
      assert(G.FZ_PASAJES.esPuente(S,...[[2,6],[14,18],[19,23]][puentes[r>>1]]));
    }
    assert(!S.st.finTravesia);
  }
  console.log('Arakurayama · 12 rutas, dos idiomas, tres flores, seis rondas, con y sin ballena');
})().catch(e=>{console.error(e);process.exitCode=1});
