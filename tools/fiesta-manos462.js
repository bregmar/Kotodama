// Desde la raíz, node tools/fiesta-manos462.js revisa la pareja Zumian y Neko.
// Con --completa cubre las 136 parejas y las aristas de 17 modelos. Para comparar
// con la publicación 2.55 usar --base ../entrega461 --completa.
// --parejas comprueba los 136 contactos con modelos reales sin recorrer las costuras de cada clip.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;global.matchMedia=()=>({matches:false});global.localStorage={};global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-rig.js');require('../fiesta-anim.js');
const T=THREE,G=K.games;
const control=process.argv.includes('--base'), completa=process.argv.includes('--completa');
const parejas=completa||process.argv.includes('--parejas');
const raiz=control?process.argv[process.argv.indexOf('--base')+1]:'.';
const codigo=fs.readFileSync(raiz+'/fiesta.js','utf8'),codigo2=fs.readFileSync(raiz+'/fiesta-resultados.js','utf8');
const tramo=(a,b)=>codigo.slice(codigo.indexOf(a),codigo.indexOf(b,codigo.indexOf(a)));
const preparar=new Function('G','T','TH','K',tramo('const seam =','// Anclar el eje del abanico')+
  tramo('const NPC3D =','const miradas =')+
  'return async (k,gl)=>{G.FZ_RIG(gl,k);const h=1;const cc0=await G.FZ_ANIM.apply(gl,k);const g=new TH.Group(), m=gl.scene;const CA=null;'+
  tramo("  if (k === 'monje') pjMonkIdle", '  const ONCE =') +
  'return {g,m,mixer,acts,rest,relax,victorias,ranges};}')(G,()=>T,T,K);
const datos=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
global.fetch=async ruta=>({ok:true,arrayBuffer:async()=>datos(fs.readFileSync(ruta))});
const prepararMano=new Function('v',codigo2.slice(codigo2.indexOf('  const preparar=(modelo'),codigo2.indexOf('  const proyectar=(a,h)'))+'return preparar;')(()=>new T.Vector3());
const ids='zumian neko kitsune komaa komaun kappa kodama ryu inoshishi grulla fenix raijin tengu buda samurai monje geisha'.split(' ');
const v=()=>new T.Vector3();
// El arco se acorta cuando el vecino se aproxima. Un brazo sujeto a
// un accesorio conserva su pose incluso si la mano queda más cerca.
if(!control){
  const guia=new T.Group(),otro=new T.Group();
  guia.userData.h=1.46;otro.userData.h=.95;
  otro.position.x=2.1;
  const relevo=G.FZ_ANIM.relevo('neko',guia,otro);
  const largo=relevo(.40,.27).presenta;
  otro.position.x=.68;
  const corto=relevo(.40,.27).presenta;
  assert(corto>0&&largo>corto*2);
  assert(relevo(.72,.27).presenta<0);
  for(const id of ['tengu','samurai','monje','geisha','raijin','fenix','grulla','hakuryu'])
    assert.equal(G.FZ_ANIM.relevo(id,guia,otro)(.40,.27).presenta,0,id);
  otro.position.x=-.68;
  assert.equal(G.FZ_ANIM.relevo('kappa',guia,otro)(.40,-.27).presenta,0);
}
async function cargar(id){
  const b=fs.readFileSync('img/fiesta/pj3d/'+id+'.glb');
  const fin=20+b.readUInt32LE(12),json=JSON.parse(b.toString('utf8',20,fin));
  for(const k of ['images','textures','samplers','materials'])delete json[k];
  for(const m of json.meshes)for(const p of m.primitives)delete p.material;
  b.fill(32,20,fin);b.write(JSON.stringify(json),20);
  const lector=new T.GLTFLoader();lector.setMeshoptDecoder(T.MeshoptDecoder);
  const gl=await new Promise((ok,fail)=>lector.parse(datos(b),'',ok,fail));
  return await preparar(id,gl);
}
const lista=[],base=new T.Scene();
const vacio=()=>{};
const ctx=new Proxy({
  createLinearGradient:()=>({addColorStop:vacio}),
  createRadialGradient:()=>({addColorStop:vacio})
},{get:(o,n)=>o[n]||vacio});
const panel={querySelector:()=>({append:vacio})};
const doc={createElement:()=>({style:{},setAttribute:vacio,getContext:()=>ctx,remove:vacio})};
const vista={sol:new T.DirectionalLight(),borde:new T.DirectionalLight(),escena:new T.Scene(),
  cam:new T.PerspectiveCamera(24,1,.01,200),
  r:{domElement:{},getContext:()=>({isContextLost:()=>false}),setSize:vacio,
    render(s,c){s.updateMatrixWorld(true);c.updateMatrixWorld(true);}}};
new Function('K','window','document',codigo2.replace('G.FZ_RES = { show','K.encuentro=encuentro;G.FZ_RES = { show')
  .replace('return {pintar,cerrar};','return {pintar,cerrar,actores,conjunto,junto};'))(K,global,doc);
let aristas=0,excesos=0,brazos=0,palmas=0,duos=0,abrazos=0,pico=0;
const restantes=[];

function comprobar(a,b) {
 const duo=K.encuentro(panel,[a,b],vista,T);
 if(!duo.conjunto){
   restantes.push([a.u.pj,b.u.pj]);
   duo.cerrar();
   return;
 }
 const nombres=duo.actores.map(a=>a.u.pj);
 duos++;
 if(duo.junto)abrazos++;
 const huesos=duo.actores.flatMap(j=>j.original.map(([h])=>[h,h.position.clone(),h.scale.clone(),h.quaternion.clone()]));
 for(const t of [.6,.64,.81,.94,1,1.08,1.28]) {
  duo.pintar(t);
  const [p,q]=duo.actores;
  for(const [h,pos,escala,rot] of huesos) {
    assert(h.quaternion.equals(rot) && h.scale.equals(escala) && h.position.equals(pos),h.name);
  }
  assert(p.modelo.parent===base&&q.modelo.parent===base);
  if(t===.6||t===.64){
    const puntos=duo.actores.map(a=>{
      const h=a.manos[0],muestra=h.muestra;
      const traslado=v().set(a.pieX,a.pieY,a.raiz.elements[14]);
      return muestra.map(({p})=>p.clone().add(traslado));
    });
    let menor=Infinity;
    for(const x of puntos[0])for(const y of puntos[1])menor=Math.min(menor,x.distanceTo(y));
    // Distancia entre dos vértices reales tras la traslación y no
    // solamente entre los objetivos nominales del director de la toma.
    assert(Number.isFinite(menor));
    pico=Math.max(pico,menor);
    if(!control){
      assert(menor<.025,nombres.join(' y ')+' separación '+menor);
      assert(p.contacto.distanceTo(q.contacto)<.005,nombres.join(' y '));
    }
  }
 }
 duo.cerrar();
 assert.equal(vista.escena.children.length,0);
}
// La misma altura de una unidad y los umbrales de fiesta-sandalias460.
// Un triángulo muy pequeño necesita superar también el umbral absoluto.
function costuras(id,{g,mixer,acts,rest,relax,victorias,ranges}) {
  let mesh;g.traverse(o=>{if(o.isSkinnedMesh&&!mesh)mesh=o;});
  g.updateMatrixWorld(true);
  const A=mesh.geometry.attributes,B=mesh.skeleton.bones,P=A.position;
  const pt=v(),pos=i=>mesh.applyBoneTransform(i,pt.fromBufferAttribute(P,i)).applyMatrix4(mesh.matrixWorld);
  const V=Array.from({length:P.count},()=>v()),I=mesh.geometry.index.array;
  const lados=[],hechas=new Set(),zona=[];
  for(let i=0;i<P.count;i++){
    const n=B[A.skinIndex.getX(i)].name;
    zona.push(/Arm|Hand|Shoulder/.test(n)?(/Left/.test(n)?1:2):0);
    V[i].copy(pos(i));
  }
  for(let i=0;i<I.length;i++){
    const a=I[i],b=I[i%3===2?i-2:i+1],k=Math.min(a,b)*P.count+Math.max(a,b);
    if(hechas.has(k))continue;hechas.add(k);
    const l=V[a].distanceTo(V[b]);
    if(l>=.006)lados.push({a,b,l,z:zona[a]||zona[b]});
  }
  const cuadros=5;
  const clips=['idle','walk','run','wave','jump','punch','fall','triunfoR','triunfoL','orgullo'];
  let muestras=0,fallos=[0,0,0],mayor=0;
  const ver=()=>{
   g.updateMatrixWorld(true);
   for(let k=0;k<P.count;k++)V[k].copy(pos(k));
   for(const {a,b,l,z} of lados){
     const d=V[a].distanceTo(V[b]);
     assert(Number.isFinite(d));
     if(d-l>.014 && d/l>1.5){
       fallos[z]++;
       mayor=Math.max(mayor,d-l);
     }
   }
   muestras+=lados.length;
  };
  for(const nombre of clips){
    const a=acts[nombre];if(!a)continue;
    a.play();
    for(let j=0;j<cuadros;j++){
      mixer.setTime(a.getClip().duration*j/cuadros);
      relax(rest,ranges.get(a),victorias.has(a)?1:0);
      ver();
    }
    mixer.stopAllAction();
  }

  aristas+=muestras;
  brazos+=fallos[1]+fallos[2];
  const total=fallos.reduce((s,v)=>s+v,0);
  excesos+=total;
  console.log(id,muestras,total,fallos[1]+fallos[2],mayor.toFixed(5));
  if(id==='tengu')assert.equal(total,0);
  if(!control && id==='geisha')assert(total<=400,'mangas y bajo de Geisha');
}
(async()=>{
 for(const k of parejas||control ? ids : ids.slice(0,2)){
   const r=await cargar(k);
   const {g,mixer,acts,rest,relax,victorias,ranges}=r;
   if(completa)costuras(k,r);
   for(const d of [-1,1]){
     const mano=prepararMano(g,d);
     if(mano?.muestra.length)palmas++;
     if(!control)assert(mano?.muestra.length>0&&mano.muestra.length<=64,k);
   }
   const a=acts.orgullo;
   a.reset().play();mixer.setTime(.6);
   relax(rest,ranges.get(a),victorias.has(a)?1:0);
   lista.push({modelo:g,u:g.userData,gesto:'gana'});
   base.add(g);g.position.set(lista.length,0,1);g.rotation.y=.3*lista.length;
 }
 base.updateMatrixWorld(true);
 for(const [i,a] of lista.entries())for(const b of lista.slice(i+1))comprobar(a,b);
 console.log({palmas,duos,abrazos,separacionMaxima:pico,aristas,excesos,brazos});
 if(!control){
   assert.equal(palmas,parejas?34:4);
   assert.equal(duos,parejas?136:1,JSON.stringify(restantes));
   assert.equal(abrazos,parejas?45:1);
   if(completa){
     assert(aristas>34000000);
     assert(excesos<4200);
     assert(brazos<1000);
   }
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
