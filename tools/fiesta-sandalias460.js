// node tools/fiesta-sandalias460.js
// Comprobar las plantas reales de la lámina de reacciones del tablero.
// En Tengu no basta con medir el tobillo. Parte de la sandalia sigue
// otro hueso al agacharse, por eso se miden los vértices de la huella.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
global.window=global;
global.localStorage={};
global.matchMedia=()=>({matches:false});
global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-rig.js');
require('../fiesta-anim.js');
require('../fiesta-zancada.js');
const G=K.games,A=G.FZ_ANIM,T=THREE;
const codigo=fs.readFileSync('fiesta.js','utf8');
const preparar=new Function('G','T','localStorage',
  codigo.slice(codigo.indexOf('const seam ='),codigo.indexOf('// Anclar el eje del abanico'))+
  'return (m,id)=>{PJW=true;PJK=id;return {rest:pjFix(m),relax}};')(G,()=>T,localStorage);
const datos=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
global.fetch=async ruta=>({ok:true,arrayBuffer:async()=>datos(fs.readFileSync(ruta))});
async function comprobar(id,tipo){
  const b=fs.readFileSync('img/fiesta/pj3d/'+id+'.glb');
  const fin=20+b.readUInt32LE(12),json=JSON.parse(b.toString('utf8',20,fin));
  for(const k of ['images','textures','samplers','materials'])delete json[k];
  for(const m of json.meshes)for(const p of m.primitives)delete p.material;
  b.fill(32,20,fin);
  b.write(JSON.stringify(json),20);
  const lector=new T.GLTFLoader();
  lector.setMeshoptDecoder(T.MeshoptDecoder);
  const gl=await new Promise((ok,fail)=>lector.parse(datos(b),'',ok,fail));
  G.FZ_RIG(gl,id);
  const m=gl.scene;
  if(gl.rigFixed)m.userData.noCut=1;
  assert(await A.apply(gl,id));
  const grupo=new T.Group(),pivote=new T.Group();
  pivote.rotation.y=-Math.PI/2;
  const caja=new T.Box3().setFromObject(m),escala=1/caja.getSize(new T.Vector3()).y;
  const centro=caja.getCenter(new T.Vector3());
  m.scale.setScalar(escala);
  m.position.set(-centro.x*escala,-caja.min.y*escala,-centro.z*escala);
  pivote.add(m);grupo.add(pivote);grupo.updateMatrixWorld(true);
  const {relax,rest}=preparar(m,id);
  let mesh;
  grupo.traverse(o=>{if(o.isSkinnedMesh && !mesh)mesh=o;});
  const P=mesh.geometry.attributes.position,pt=new T.Vector3();
  const pos=i=>mesh.applyBoneTransform(i,pt.fromBufferAttribute(P,i)).applyMatrix4(mesh.matrixWorld);
  const pies=[[],[]];
  grupo.updateMatrixWorld(true);
  for(let i=0;i<P.count;i++){
    const p=pos(i);
    if(p.y<.045 && Math.abs(p.x)>=.005)pies[p.x<0 ? 0 : 1].push(i);
  }
  assert(pies.every(a=>a.length>200));
  // Repetir el muestreo de 2.54 y cubrir además todas las aristas únicas.
  // Medir antes de animar permite detectar un tirón del tejido al recolocar
  // el eje corporal, aunque la separación de las patas sea correcta.
  const aristas=[],punto=new T.Vector3(),todas=[];
  if(id==='tengu'){
    const indices=mesh.geometry.index.array;
    const vistos=new Set();
    for(let i=0;i<indices.length;i++){
      const a=indices[i],b=indices[i%3===2?i-2:i+1];
      const clave=Math.min(a,b)*P.count+Math.max(a,b);
      if(vistos.has(clave))continue;
      vistos.add(clave);
      const largo=punto.copy(pos(a)).distanceTo(pos(b));
      if(largo>=.006)todas.push({a,b,largo});
    }
    for(let i=0;i<indices.length;i+=24){
      const a=indices[i],b=indices[i+1],largo=punto.copy(pos(a)).distanceTo(pos(b));
      if(largo>=.006)aristas.push({a,b,largo});
    }
  }
  const mix=new T.AnimationMixer(m);
  const idle=mix.clipAction(gl.animations.find(a=>a.name==='idle'));
  const activos=new Set([idle]);
  const marcha=G.FZ_ZANCADA(grupo,pivote,{idle},1,id);
  assert(marcha,id);
  const recibir=A.recibir(id);
  let distancia=Infinity,desnivel=0;
  idle.play();
  for(let j=0;j<75;j++){
    const dt=1/30;
    marcha.undo();
    mix.update(dt);
    relax(rest);
    const pulso=recibir(tipo,j/30,true,1,1);
    if(pulso)pulso.pierde=tipo==='pierde';
    marcha.tick(dt,activos,0,0,pulso);
    grupo.updateMatrixWorld(true);
    let izq=-Infinity,der=Infinity,fondoI=Infinity,fondoD=Infinity;
    for(const i of pies[0]){
      const p=pos(i);
      izq=Math.max(izq,p.x);
      fondoI=Math.min(fondoI,p.y);
    }
    for(const i of pies[1]){
      const p=pos(i);
      der=Math.min(der,p.x);
      fondoD=Math.min(fondoD,p.y);
    }
    distancia=Math.min(distancia,der-izq);
    desnivel=Math.max(desnivel,Math.abs(fondoI-fondoD));
  }
  assert(distancia>.065,id+' separación mínima '+distancia);
  assert(desnivel<(id==='tengu' ? .008 : .018),id+' desnivel '+desnivel);
  console.log(id,'desnivel máximo entre las suelas',desnivel.toFixed(4));
  console.log(id,'distancia mínima entre las suelas en proporción a la altura',distancia.toFixed(3));
  marcha.undo();
  mix.stopAllAction();
  if(id!=='tengu')return;
  const clips=['idle','walk','run','punch','wave','jump','triunfoL','triunfoR','orgullo','hurt','fall','dance'];
  const vertices=Array.from({length:P.count},()=>new T.Vector3());
  let tirones=0,maximo=0;
  const medir=conjunto=>{
    let cuantos=0;
    for(const {a,b,largo} of conjunto){
      const d=vertices[a].distanceTo(vertices[b]);
      if(d-largo>.014 && d/largo>1.5)cuantos++;
      maximo=Math.max(maximo,d-largo);
    }
    return cuantos;
  };
  // Cinco muestras históricas, cinco veces más instantes en toda la
  // malla. La victoria de producción modifica la relajación del rig.
  const verificar=(lista,pasos,victoria)=>{
    let total=0;
    for(const nombre of lista){
      const pista=gl.animations.find(c=>c.name===nombre);
      assert(pista,nombre);
      mix.clipAction(pista).play();
      for(let k=0;k<pasos;k++){
        mix.setTime(pista.duration*k/pasos);
        relax(rest,1,victoria);
        grupo.updateMatrixWorld(true);
        for(let i=0;i<P.count;i++)vertices[i].copy(pos(i));
        if(!victoria && k%5===0)tirones+=medir(aristas);
        total+=medir(todas);
      }
      mix.stopAllAction();
    }
    console.log(id,total,'estiramientos de',todas.length*pasos*lista.length,
      victoria?'muestras en victoria':'muestras ampliadas');
    assert.equal(total,0);
  };
  verificar(clips,25,0);
  rest.amplitud=1;
  verificar(['triunfoL','triunfoR','orgullo'],25,1);
  console.log(id,clips.length,'clips,',tirones,'estiramientos de',aristas.length*5*clips.length,'muestras');
  console.log(id,'máximo',maximo.toFixed(5));
  assert.equal(aristas.length*5*clips.length,205380);
  assert(todas.length*5*clips.length>=2711940);
  assert(maximo<.022 && !tirones,id+' tensión de la malla');
}
(async()=>{
  await comprobar('tengu','pierde');
  await comprobar('samurai','objeto');
})().catch(e=>{console.error(e); process.exitCode=1;});
