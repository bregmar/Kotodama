// node tools/fiesta-interpretes457.js
// Comprobar las seis bocas calibradas directamente contra la piel del GLB.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const leer=k=>fs.readFileSync(require.resolve('../'+k+'.js'),'utf8');
const win={};
new Function('window','self',leer('vendor/three'))(win,win);
const T=win.THREE, K=win.K={games:{}};
new Function('window','localStorage','K',leer('fiesta-rig'))(win,{},K);
const fiesta=leer('fiesta');
const piel=new Function('G','T','localStorage',
  fiesta.slice(fiesta.indexOf('const seam ='),fiesta.indexOf('// Los huesos se acercan'))+
  'return (scene,id)=>{PJW=true;PJK=id;pjFix(scene)};')(K.games,()=>T,{});
const reloj={now:()=>t};
let t=0;
const proxy=new Proxy({},{get:()=>()=>({addColorStop(){}})});
const doc={createElement:()=>({getContext:()=>proxy})};
new Function('window','localStorage','performance','document','matchMedia',leer('caras'))(
  win,{},reloj,doc,()=>({matches:false}));
const C=K.CARA;
C.load=()=>require('../img/fiesta/caras.json');
K.VOZ={mouth(id,d){
  Object.assign(d,{aire:0,acento:.74,cierre:0,redondeo:0});
  return .86;
}};
async function medir(id){
  const b=fs.readFileSync('img/fiesta/pj3d/'+id+'.glb');
  const fin=20+b.readUInt32LE(12),datos=JSON.parse(b.toString('utf8',20,fin));
  for(const k of ['images','textures','samplers','materials','animations'])delete datos[k];
  for(const m of datos.meshes)for(const p of m.primitives)delete p.material;
  b.fill(32,20,fin); b.write(JSON.stringify(datos),20);
  const lector=new T.GLTFLoader();lector.setMeshoptDecoder(T.MeshoptDecoder);
  const gl=await new Promise((res,rej)=>lector.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',res,rej));
  K.games.FZ_RIG(gl,id);
  const {scene}=gl;
  const cara=await C.fiesta(id,scene);
  assert(cara,id);
  if(gl.rigFixed)scene.userData.noCut=1;
  piel(scene,id);
  scene.updateMatrixWorld(true);
  assert(cara.morph(),id);
  for(let i=0;i<15;i++){t+=1000/60;cara.tick(1/60,'idle');}
  let vertices=0,recorrido=0,extremo=0;
  scene.traverse(o=>{
    if(!o.isSkinnedMesh || o.geometry.userData.caraM==null)return;
    const g=o.geometry, i=g.userData.caraM+7;
    const fuerza=o.morphTargetInfluences[i];
    assert(fuerza>.43 && fuerza<.85,id+' '+fuerza);
    const base=g.attributes.position, boca=g.morphAttributes.position[i];
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3();
    for(let j=0;j<boca.count;j++){
      const paso=c.fromBufferAttribute(boca,j).length()*fuerza;
      if(!paso)continue;
      vertices++;
      recorrido=Math.max(recorrido,paso);
    }
    const indice=g.index.array;
    for(let j=0;j<indice.length;j+=3)for(let p=0;p<3;p++){
      const u=indice[j+p],v=indice[j+(p+1)%3];
      c.fromBufferAttribute(boca,u);d.fromBufferAttribute(boca,v);
      if(!c.lengthSq() && !d.lengthSq())continue;
      a.fromBufferAttribute(base,u); b.fromBufferAttribute(base,v);
      const inicial=a.distanceTo(b);
      if(inicial<1e-5)continue;
      const final=a.addScaledVector(c,fuerza).distanceTo(b.addScaledVector(d,fuerza));
      extremo=Math.max(extremo,Math.abs(final/inicial-1));
    }
  });
  assert(vertices>6 && recorrido>0,id);
  assert(extremo<.48,id+' '+extremo);
  assert(scene.userData.fraseFiesta.acento>.2);
  assert(scene.userData.fraseFiesta.eco>.25);
  console.log(id,vertices,'vértices, desplazamiento',recorrido.toFixed(4),'máxima variación relativa de aristas',extremo.toFixed(3));
  cara.dispose();
}
async function probar(){
  for(const id of ['buda','grulla','fenix','kappa','tengu','inoshishi'])await medir(id);
}
probar().catch(e=>{console.error(e);process.exitCode=1;});

// Las sílabas de Tanuki respetan la latencia de salida, el silencio y la
// pausa. Repetir el texto debe reutilizar los búferes de las vocales.
function tanuki(){
  const fuentes=[],conf={},doc={},win={};
  let cantidad=0;
  const reloj={currentTime:2,state:'running',outputLatency:.11,
    createBuffer(numberOfChannels,length,sampleRate){
      const x=new Float32Array(length);
      cantidad++;
      return {numberOfChannels,length,sampleRate,duration:length/sampleRate,getChannelData:()=>x};
    },
    createBufferSource(){
      const src={connect(){},disconnect(){},start(){}};
      fuentes.push(src);
      return src;
    }
  };
  const k={sfx:{on:true},ac:()=>reloj};
  new Function('K','localStorage','performance','window','document',leer('voces'))(
    k,conf,{now:()=>reloj.currentTime*1000},win,doc);
  const v=k.VOZ;
  // Modo normal: el texto se presenta en silencio hasta la grabación.
  for(const [i,c] of [...'aeiou!?'].entries()){
    v.silabaTanuki(c,i);
    assert.equal(v.bocaTanuki(),null);
    reloj.currentTime+=.2;
  }
  assert.equal(fuentes.length,0);
  assert.equal(cantidad,0);
  console.log('Tanuki natural sin balbuceo, búferes de vocales ni labios residuales.');
  conf.kVozNatural='0'; // la vía anterior aún ofrece sincronización opcional
  v.silabaTanuki('a',0);
  assert.equal(v.bocaTanuki(),0);
  reloj.currentTime+=.137;
  assert(v.bocaTanuki()>.23);
  reloj.currentTime+=.11;
  assert.equal(v.bocaTanuki(),null);
  conf.kVoces='0';v.silabaTanuki('e',1);conf.kVoces='1';
  win.kPause={paused:true};v.silabaTanuki('i',2);win.kPause.paused=false;
  doc.hidden=true;v.silabaTanuki('o',3);doc.hidden=false;
  assert.equal(fuentes.length,1);
  const sonidos=new Set();
  for(let i=0;i<4;i++)for(const c of 'aeiou')for(const [n,p] of [[0,''],[1,''],[1,'!'],[1,'.']]){
    v.silabaTanuki(c+p,n);
    const b=fuentes.at(-1).buffer, x=b.getChannelData(0);
    assert(b.duration<.1 && x.every(Number.isFinite));
    assert(Math.max(...x.map(Math.abs))<.3);
    assert(Math.abs(x[0])+Math.abs(x.at(-1))<.0001);
    sonidos.add(x.slice(370,400).toString());
    reloj.currentTime+=.072;
  }
  assert.equal(sonidos.size,20);
  assert.equal(cantidad,20);
  reloj.state='closed';
  assert.equal(v.bocaTanuki(),null);
  console.log('Tanuki, 20 articulaciones, pausa, caché y salida con latencia correctas.');
}
tanuki();

// Un énfasis llega hasta el codo libre. La mano ocupada y los dedos de
// ambos modelos conservan el agarre y la longitud de cada falange.
function palmas(){
  win.matchMedia=()=>({matches:false});
  new Function('K','localStorage','window',leer('fiesta-anim'))(K,{},win);
  const idle={getEffectiveWeight:()=>1};
  function ensayo(id,conVoz,ocupado){
    const g=new T.Group(),p=new T.Group(),m=new T.Group();
    g.add(p);p.add(m);
    const brazo=new T.Group(),codo=new T.Group(),mano=new T.Group(),dedo=new T.Group();
    for(const [b,padre,n,x] of [[brazo,m,'LeftArm',.21],[codo,brazo,'LeftForeArm',.19],
       [mano,codo,'LeftHand',.13],[dedo,mano,'LeftIndex1',.034]]){
      b.name=n;b.position.x=x;b.isBone=true;padre.add(b);
    }
    const anim=K.games.FZ_ANIM.porte(m,id,{idle,triunfoL:{}});
    if(conVoz)m.userData.fraseFiesta={tono:.8,acento:.7,eco:.6,mano:1};
    if(ocupado)g.userData.post=()=>{};
    for(let i=0;i<24;i++){
      anim.undo();anim.tick(1/60,[idle],false);
      assert(mano.quaternion.equals(new T.Quaternion()));
      assert(dedo.quaternion.equals(new T.Quaternion()));
      assert.equal(dedo.position.length(),.034);
    }
    const fin=codo.quaternion.clone();
    anim.undo();assert(codo.quaternion.equals(new T.Quaternion()));
    return fin;
  }
  for(const id of ['neko','kitsune','kappa','geisha','samurai','raijin']){
    const firme=['geisha','samurai','raijin'].includes(id);
    assert.equal(ensayo(id,true,false).equals(ensayo(id,false,false)),firme,id);
    assert(ensayo(id,true,true).equals(ensayo(id,false,true)),id);
  }
  console.log('Palmas libres articuladas. Armas, abanico y contacto sin cambios.');
}
palmas();
