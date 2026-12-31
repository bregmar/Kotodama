// node tools/fiesta-apoyos-tv.js apple/FiestaNativa/Datos/juego
// Mezclador real y vértices de la mitad inferior de los GLB. Sólo omitimos las texturas.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const dir=process.argv[2]||'.',read=f=>fs.readFileSync(path.join(dir,f),'utf8');
global.window=global;global.localStorage={};global.K={games:{}};
const G=K.games;global.matchMedia=()=>({matches:false});
global.HORNO=(_,__,f)=>f();
global.fetch=async f=>({ok:true,arrayBuffer:async()=>new Uint8Array(fs.readFileSync(f)).buffer});
for(const file of ['vendor/three.js','geo.js','fiesta-rig.js','fiesta-anim.js','fiesta-zancada.js']){
 new Function(file==='vendor/three.js'?fs.readFileSync(file,'utf8'):read(file))();
}
const T=THREE,src=read('fiesta.js');
async function abrir(id){
 const b=fs.readFileSync('img/fiesta/pj3d/'+id+'.glb');
 const fin=20+b.readUInt32LE(12),datos=JSON.parse(b.toString('utf8',20,fin));
 for(const key of ['images','textures','samplers','materials'])delete datos[key];
 for(const m of datos.meshes)for(const p of m.primitives)delete p.material;
 b.fill(32,20,fin);b.write(JSON.stringify(datos),20);
 const lector=new T.GLTFLoader();lector.setMeshoptDecoder(T.MeshoptDecoder);
 return new Promise((res,rej)=>lector.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',res,rej));
}
const construir=new Function('G','pjParse',`
  const T=()=>THREE, S=null, FACE=null, ENMINI=true, rnd=(a,b)=>(a+b)/2;
  ${src.slice(src.indexOf('const seam ='),src.indexOf('const observar ='))}
  const observar=()=>null;
  ${src.slice(src.indexOf('const pjCrudo ='),src.indexOf('const act = (o, n, secs)')).replace('g.userData.pose =','g.userData.avanza=A.tick;g.userData.pose =')}
  return pjMon;
`)(G,abrir);
(async()=>{
 for(const id of ['fenix','kitsune']){
   const g=await construir(id,1.55),u=g.userData,pt=new T.Vector3();
   let body;g.traverse(m=>{if(m.isSkinnedMesh && !body)body=m});
   const {position}=body.geometry.attributes;
   const a=[];for(let i=0;i<position.count;i++)if(position.getY(i)<-.14)a.push(i);
   const minimo=()=>{g.updateMatrixWorld(true);let m=Infinity;for(const i of a){
     body.getVertexPosition(i,pt);pt.applyMatrix4(body.matrixWorld);
     m=Math.min(m,pt.y);
   }return +(m/1.55*100).toFixed(2)};
   function verificar(act,ys){
     assert(ys.every(Number.isFinite));
     const bajo=Math.min(...ys),alto=Math.max(...ys);
     assert(bajo>-.65,id+' '+act+' cruza el suelo '+bajo+'%');
     if(act==='jump')assert(alto>7,id+' no despega');
     if(act==='push'||act==='fall')assert(alto<2,id+' flota en '+act);
   }
   for(const act of ['idle','walk','run','push','fall','hurt','jump','dance','cheer','listo','punch','orgullo','triunfoR']){
    assert(u.has(act),id+" sin "+act);
    const ys=[];
    for(let t=0;t<20;t++){
     assert(u.pose(act,t/20));ys.push(minimo());
    }
    verificar(act,ys);
   }
   for(const act of ['idle','push','hurt','fall','jump','run']){
     u.force(act);const ys=[];
     for(let t=0;t<60;t++){
       u.avanza(1/60);
       ys.push(minimo());
     }
     verificar(act,ys);
   }
   u.force('idle');
   for(let i=0;i<20;i++)u.avanza(1/60);
   const v=u.viaje=G.FZ_ANIM.viaje(id);
   assert(v);
   u.ride={};
   for(let i=0;i<26;i++){
     v.paso(.74,.2,.03,.1);u.avanza(1/60);
     assert.equal(g.children[0].position.y,0);
   }
   u.ride=null;v.apoyar();
   for(let i=0;i<40;i++){u.avanza(1/60);assert(minimo()>-.65);}
   assert(g.position.length()<.001);
   console.log(id, '13 poses, 6 transiciones, viaje y aterrizaje correctos');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
