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
  let origen;const o=new THREE.Group(),board=new THREE.Scene(),S={st:{s:board,upd:[]},pl:[{c:{pj:id}}],board};
  for(let k=0;k<280;k++){
    o.position.set(.12*k,.3+Math.sin(k*.1),.23*k);
    H.trazar(S,0,o,0);assert.equal(S.st.upd.length,1);
    S.st.upd[0](k/60,1/60);
    assert.equal(board.children.length,1);
    assert.equal(board.children[0].children.length,1);
    const m=board.children[0].children[0],{color:c,position:p}=m.geometry.attributes;
    if(!k)origen=p;
    assert.equal(p,origen);
    assert(c.itemSize===4&&c.array.every(Number.isFinite)&&p.array.every(Number.isFinite),id);
    assert(p.count===840&&m.geometry.index.count===4212);
    if(k>9)assert(c.getW(3)>.1&&c.getW(10)>.1&&c.getW(0)===0,id);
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

// Los efectos deben apagarse sin borrar el reloj y los artículos al guardar.
G.FZ_CRONICA_TV={id:s=>s.mapa};
carga('verbena');
const fiesta=G.FZ_VERBENA,puesto=fiesta.nocturno,TH=THREE;
for(const rounds of [5,10,15,20,25]){
 for(const mapa of ['ginkakuji','yasaka','sensoji']){
  const board=new TH.Scene(),cam=new TH.PerspectiveCamera(),st={s:board,cam,upd:[],glow:null};
  const s={mapa,rounds,round:1,st,board,mec:{},pl:Array.from({length:4},()=>{
    const obj=new TH.Group();board.add(obj);return {obj,f:20,sx:{spent:0,lost:0}};
  })};
  const luz=new TH.DirectionalLight(),amb=new TH.HemisphereLight();
  const inicial={value:2},agua={uT:inicial};board.userData.aguaTV=[agua];
  const farol=new TH.Sprite();board.userData.farolesTV=[farol];
  const tick=fiesta.calendario(s,TH,luz,amb,false);
  if(mapa==='sensoji'){assert(!tick&&!fiesta.noche(s));continue;}
  const estados=new Set();let previo=-1,arco=false,vapor=false;
  const objetos=board.children.length;
  for(;s.round<=rounds;s.round++){
    for(let j=0;j<4;j++){
      estados.add(fiesta.estacion(s));fiesta.turno(s,j);
      const v=fiesta.instante(s,j);assert(v>previo&&v<=1);previo=v;
      assert.equal(fiesta.noche(s),mapa==='yasaka'&&s.round>Math.floor(rounds*2/3));
      for(let i=0;i<90;i++){
        const ant=board.userData.estacionesTV||0;
        tick(1/30);
        assert.equal(board.children.length,objetos);
        if(mapa==='ginkakuji'){
          const [a,b]=board.children.slice(-2);
          arco||=a.visible;vapor||=b.visible;
          assert(Math.abs(ant-board.userData.estacionesTV)<.02);
          if(b.visible)assert(b.instanceMatrix.array.every(Number.isFinite));
        }
      }
    }
  }
  if(mapa==='ginkakuji'){
    assert(arco&&vapor);assert.equal(estados.size,4);
    assert.equal(inicial.value,2);assert.notEqual(inicial,agua.uT);
    assert(board.userData.hieloTV>.97&&board.userData.huidaTV===1);
    st.ahorro=true;tick(.2);assert(!board.children.at(-1).visible);
  }else{
    assert.equal(estados.size,3);assert(luz.position.x<0&&farol.material.opacity>.69);
    s.round=Math.floor(rounds*2/3);assert(!puesto.permiso(s,0,0));
    s.round++;assert(puesto.permiso(s,0,0));
    const original=JSON.stringify({pl:s.pl.map(({sx,f})=>({sx,f})),mapa,rounds,round:s.round,mec:{}});
    for(let k=0;k<5;k++){
      const a=JSON.parse(original);const entrega=puesto.adquirir(a,0,k);assert(entrega);
      assert.equal(a.pl.reduce((v,p)=>v+p.f,0),80-puesto.luna[k][4]);
      assert(!puesto.adquirir(a,0,0));assert(!puesto.adquirir(a,0,k));
      const reanuda=JSON.parse(JSON.stringify(a));reanuda.round++;
      if(k){
        assert(puesto.usar(reanuda,0,k,false));assert(puesto.usar(reanuda,0,k));
        if(k===2)assert(puesto.usar(reanuda,0,k));
        assert(!puesto.usar(reanuda,0,k));
      }else assert.deepEqual(entrega,[0,3,3,3]);
    }
    s.pl[2].f=0;s.pl[3].f=1;assert(!puesto.permiso(s,0,0));
  }
 }
}
console.log('Dos ciclos y un tablero de control · 5 duraciones, cinco artículos, reanudación y ahorro');
