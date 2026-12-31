// node tools/fiesta-kitsune.js
// Golpe frontal de Kitsune en los minijuegos. Medidas en alturas del modelo.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;global.matchMedia=()=>({matches:false});global.localStorage={};global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-rig.js');
require('../fiesta-anim.js');
const T=THREE,G=K.games;
const datos=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
global.fetch=async ruta=>({ok:true,arrayBuffer:async()=>datos(fs.readFileSync(ruta))});

async function prueba(){
  const glb=fs.readFileSync('img/fiesta/pj3d/kitsune.glb');
  const fin=20+glb.readUInt32LE(12),json=JSON.parse(glb.toString('utf8',20,fin));
  for(const k of ['images','textures','samplers','materials'])delete json[k];
  for(const m of json.meshes)for(const p of m.primitives)delete p.material;
  glb.fill(32,20,fin);glb.write(JSON.stringify(json),20);
  const lector=new T.GLTFLoader();lector.setMeshoptDecoder(T.MeshoptDecoder);
  const gl=await new Promise((ok,fallo)=>lector.parse(datos(glb),'',ok,fallo));
  G.FZ_RIG(gl,'kitsune');
  assert(await G.FZ_ANIM.apply(gl,'kitsune'));
  // Igual que en fiesta-manos462, montar la pose con sus límites reales.
  const codigo=fs.readFileSync('fiesta.js','utf8');
  const tramo=(a,b)=>codigo.slice(codigo.indexOf(a),codigo.indexOf(b,codigo.indexOf(a)));
  const preparar=new Function('G','T','TH','K','gl',
    tramo('const seam =','// Anclar el eje del abanico')+tramo('const NPC3D =','const miradas =')+
    "const h=1,k='kitsune',cc0=true,g=new TH.Group(),m=gl.scene,CA=null;"+
    tramo("  if (k === 'monje') pjMonkIdle",'  const ONCE =')+
    'return {g,mixer,acts,rest,relax,ranges};');
  const {g,mixer,acts,rest,relax,ranges}=preparar(G,()=>T,T,K,gl);
  const gesto=acts.punch,clip=gesto.getClip();
  assert.equal(clip.duration,.62);
  assert(!clip.tracks.some(p=>p.name.endsWith('.scale')));
  let m;g.traverse(o=>{if(o.isSkinnedMesh)m=o;});
  const P=m.geometry.attributes.position,I=m.geometry.index.array;
  const puntos=Array.from({length:P.count},()=>new T.Vector3());
  function medir(){
    g.updateMatrixWorld(true);
    puntos.forEach((p,i)=>m.applyBoneTransform(i,p.fromBufferAttribute(P,i)).applyMatrix4(m.matrixWorld));
    return g.getObjectByName('RightHand').getWorldPosition(new T.Vector3());
  }
  medir();
  const aristas=[],vistas=new Set();
  for(let i=0;i<I.length;i++){
    const a=I[i],b=I[i%3===2?i-2:i+1],k=Math.min(a,b)*P.count+Math.max(a,b);
    if(vistas.has(k))continue;
    vistas.add(k);
    const d=puntos[a].distanceTo(puntos[b]);
    if(d>=.006)aristas.push([a,b,d]);
  }
  gesto.reset().play();
  const muestras=[];
  // Las 20 claves y sus puntos medios, incluida la vuelta a la guardia.
  for(let i=0;i<=38;i++){
    mixer.setTime(clip.duration*i/38);
    rest.accion=1;relax(rest,ranges.get(gesto),1);
    muestras.push(medir());
    for(const [a,b,l] of aristas){
      const d=puntos[a].distanceTo(puntos[b]);
      assert(Number.isFinite(d)&&(d-l<=.014||d<=l*1.5),'estiramiento en '+i);
    }
  }
  const guardia=muestras[0],carga=muestras[8],impacto=muestras[16];
  assert(guardia.distanceTo(muestras[38])<.001,'no recupera la guardia');
  assert(impacto.z-carga.z>.15,'alcance de perfil');
  for(const p of muestras.slice(16,22)){
    assert(p.x<-.135&&p.y-guardia.y>.045,'la pata se oculta sobre el pecho');
  }
  console.log('Kitsune, alzada', (impacto.y-guardia.y).toFixed(3), 'recorrido frontal',
    (impacto.z-carga.z).toFixed(3), 'aristas revisadas',aristas.length*muestras.length);
}
prueba().catch(e=>{console.error(e);process.exitCode=1;});
