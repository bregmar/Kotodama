// node tools/fiesta-patas458.js
// Leer las mismas posiciones y pesos de Neko que recibe Three.js.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const win={};
new Function('window','self',fs.readFileSync('vendor/three.js','utf8'))(win,win);
const T=win.THREE,K={games:{}};
new Function('window','localStorage','K',fs.readFileSync('fiesta-rig.js','utf8'))(win,{},K);
const fiesta=fs.readFileSync('fiesta.js','utf8');
const prepararPiel=new Function('G','T','localStorage',fiesta.slice(fiesta.indexOf('const seam ='),fiesta.indexOf('// Los huesos se acercan'))+'return (scene,id)=>{PJW=true;PJK=id;pjFix(scene)};')(K.games,()=>T,{});
async function medir(id){
  const b=fs.readFileSync('img/fiesta/pj3d/'+id+'.glb');
  const fin=20+b.readUInt32LE(12),datos=JSON.parse(b.toString('utf8',20,fin));
  for(const key of ['images','textures','samplers','materials','animations'])delete datos[key];
  for(const m of datos.meshes)for(const p of m.primitives)delete p.material;
  b.fill(32,20,fin);b.write(JSON.stringify(datos),20);
  const lector=new T.GLTFLoader();lector.setMeshoptDecoder(T.MeshoptDecoder);
  const gl=await new Promise((res,rej)=>lector.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',res,rej));
  K.games.FZ_RIG(gl,id);
  const {scene}=gl;
  if(gl.rigFixed||id==='geisha')scene.userData.noCut=1;
  prepararPiel(scene,id);
  scene.updateMatrixWorld(true);

  const cadera=scene.getObjectByName('Hips');
  let piel;
  scene.traverse(o=>{if(o.isSkinnedMesh && !piel)piel=o;});
  const {position,skinIndex,skinWeight}=piel.geometry.attributes;
  const B=piel.skeleton.bones;
  const punto=n=>new T.Vector3().setFromMatrixPosition(
    piel.skeleton.boneInverses[B.indexOf(n)].clone().invert());
  const eje=punto(cadera).x;
  const a=punto(scene.getObjectByName('RightFoot'));
  const bIzq=punto(scene.getObjectByName('LeftFoot'));
  const g=piel.geometry.index.array.slice();
  const perfiles={};
  for(const lado of ['Left','Right']){
    const signo=lado==='Left'?1:-1;
    const pata=[];
    let fuera=0,carga=0;
    for(let i=0;i<position.count;i++){
      // Separar por el centro geométrico de la huella, no por el
      // hueso que estamos comprobando. Evaluar cada dedo y talón.
      if(position.getY(i)>-.95 || position.getX(i)*signo<0)continue;
      pata.push(i);
      for(let j=0;j<4;j++){
        const peso=skinWeight.getComponent(i,j);
        if(!peso)continue;
        const n=B[skinIndex.getComponent(i,j)].name;
        if(!n.startsWith(lado))fuera+=peso;
        carga+=peso;
      }
    }
    assert(pata.length>200);
    assert(Math.abs(carga-pata.length)<.01);
    const v=new T.Vector3();
    const muestra=()=>pata.map(i=>piel.applyBoneTransform(i,v.fromBufferAttribute(position,i)).clone());
    const reposo=muestra(),contra=scene.getObjectByName((signo===1?'Right':'Left')+'UpLeg');
    const original=contra.quaternion.clone();
    let max=0;
    for(const grados of [-42,-16,19,39]){
      contra.quaternion.copy(original);
      contra.rotateX(grados*Math.PI/180);scene.updateMatrixWorld(true);
      muestra().forEach((p,i)=>max=Math.max(max,p.distanceTo(reposo[i])));
    }
    contra.quaternion.copy(original);scene.updateMatrixWorld(true);
    perfiles[lado]={vertices:pata.length,pesoAjeno:fuera,deriva:max};
  }
  console.log('Cadera de Neko',eje,'plantas',perfiles);
  for (const perfil of Object.values(perfiles)) {
    assert(perfil.pesoAjeno<.01);
    assert(perfil.deriva<.000001);
  }
  assert(Math.abs(eje)<.05 && Math.abs((a.x+bIzq.x)/2-eje)<.02);
  assert(Math.abs(a.z-bIzq.z)<.04);
  assert.deepEqual(g,piel.geometry.index.array);
}
medir('neko').catch(e=>{console.error(e);process.exitCode=1;});
