// Comprobar el giro de muñeca contra los triángulos de las manos del reparto.
// El dragón largo ofrece el hocico y tiene su prueba en fiesta-parejas.js.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const win={};
new Function('window','self',fs.readFileSync('vendor/three.js','utf8'))(win,win);
const T=win.THREE,K={games:{}};
new Function('window','localStorage','K',fs.readFileSync('fiesta-rig.js','utf8'))(win,{},K);
const fiesta=fs.readFileSync('fiesta.js','utf8');
const prepararPiel=new Function('G','T','localStorage',fiesta.slice(fiesta.indexOf('const seam ='),fiesta.indexOf('// Los huesos se acercan'))+'return (scene,id)=>{PJW=true;PJK=id;pjFix(scene)};')(K.games,()=>T,{});
const ids='neko kitsune komaa komaun kappa kodama ryu inoshishi grulla fenix raijin tengu buda samurai monje geisha zumian'.split(' ');
const texto=fs.readFileSync('fiesta-resultados.js','utf8');
const preparar=new Function('v',texto.slice(texto.indexOf('  const preparar=(modelo'),texto.indexOf('  const proyectar=(a,h)'))+'return preparar;')(()=>new T.Vector3());
const margen=new Function(texto.slice(texto.indexOf('  const margenPalma='),texto.indexOf('  const palmaAbierta='))+'return margenPalma;')();
const giro=new Function('T','const nudo=new T.Vector3(),eje=nudo.clone(),inversa=new T.Quaternion(),rot=inversa.clone();'+texto.slice(texto.indexOf('  const palmaAbierta='),texto.indexOf('  const foco = (x,y,R,color)'))+'return palmaAbierta;')(T);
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
  let max=0,total=0;
  for(const d of [-1,1]){
    const m=preparar(scene,d);
    if(!m?.muestra?.length){assert.equal(id,'zumian');continue;}
    assert(m.muestra.length<=65,id);
    const {palma,piel}=m,antes=palma.quaternion.clone(),vertices=piel.geometry.attributes.position;
    const indices=piel.geometry.index.array,ids=new Set(m.muestra.map(x=>x.id));
    const muestra=[];
    for(let i=0;i<indices.length;i+=3){
      for(let j=0;j<3;j++){
        const a=indices[i+j],b=indices[i+(j+1)%3];
        if(ids.has(a)||ids.has(b))muestra.push([a,b]);
      }
    }
    assert(muestra.length>0,id);
    const va=new T.Vector3(),vb=va.clone();
    const largo=([a,b])=>{
      piel.applyBoneTransform(a,va.fromBufferAttribute(vertices,a));
      piel.applyBoneTransform(b,vb.fromBufferAttribute(vertices,b));
      return va.distanceTo(vb);
    };
    const base=muestra.map(largo);
    for(const angulo of [-.075,.16]){
      palma.quaternion.copy(antes);
      giro(m,angulo*margen(id));scene.updateMatrixWorld(true);
      for(let j=0;j<muestra.length;j++){
        if(base[j]<1e-5)continue;
        const delta=Math.abs(largo(muestra[j])/base[j]-1);
        assert(Number.isFinite(delta));
        max=Math.max(max,delta);total++;
      }
    }
    palma.quaternion.copy(antes);scene.updateMatrixWorld(true);
    for(let j=0;j<muestra.length;j++)assert(Math.abs(largo(muestra[j])-base[j])<1e-7,id);
  }
  console.log(id,total,max.toFixed(4));
  return {max,total};
}
(async()=>{
  let total=0,max=0;
  for(const id of ids){
    const resultado=await medir(id);
    assert(resultado.max<.15,id+" "+resultado.max);
    total+=resultado.total;max=Math.max(max,resultado.max);
  }
  console.log(total,'aristas comprobadas, diferencia relativa máxima',max.toFixed(4));
})().catch(e=>{console.error(e);process.exitCode=1;});
