// node tools/fiesta-colas.js · cinemática del extremo y continuidad de la malla.
const fs=require('node:fs'),assert=require('node:assert/strict');
const win={matchMedia:()=>({matches:false})};
const leer=k=>fs.readFileSync(require.resolve('../'+k+'.js'),'utf8');
new Function('window','self',leer('vendor/three'))(win,win);
new Function('window','localStorage',leer('caras').replace('const inercia =','const inercia = window.inercia ='))(win,{});
const T=win.THREE, C=win.K.CARA;
const nombres=['neko','kitsune','komaa','komaun','ryu','grulla'];
const firmas=new Set();
for(const id of nombres) {
  const picos=[];
  for (const hz of [30,60,120]) {
    const actor=new T.Group(),pv=new T.Group(),modelo=new T.Group();
    actor.add(pv);pv.add(modelo);
    const andar=win.inercia(modelo,'fz:'+id),quieto=win.inercia(modelo,'fz:'+id);
    let pico=0,retardo=0,vuelta=0;
    for(let j=0;j<=hz*4;j++) {
      const t=j/hz;
      actor.position.z=Math.min(1,t)*1.8;
      actor.rotation.y=Math.min(1,t)*.92;
      const a=andar(1/hz,t);
      actor.position.z=actor.rotation.y=0;
      const b=quieto(1/hz,t);
      const diferencia=Math.abs(a-b);
      assert(Number.isFinite(a)&&Math.abs(a)<=1);
      pico=Math.max(pico,diferencia);
      if(t>1&&t<1.12)retardo=Math.max(retardo,diferencia);
      if(t>3)vuelta=Math.max(vuelta,diferencia);
    }
    assert(pico>.11 && retardo>.015 && vuelta<.001,id);
    actor.position.z=10;assert.equal(andar(1/hz,4.1),0);
    picos.push(pico);
  }
  assert(Math.max(...picos)-Math.min(...picos)<.042,id);
  firmas.add(picos[1].toFixed(3));
}
assert.equal(firmas.size,6);
console.log('Seis respuestas distintas a 30, 60 y 120 Hz. Inercia al frenar, regreso a reposo y traslado instantáneo correctos.');

// Retirar texturas y animaciones, mantener vértices, índices y pesos de piel.
async function medir(id){
  const b=fs.readFileSync(require.resolve('../img/fiesta/pj3d/'+id+'.glb'));
  const fin=20+b.readUInt32LE(12),datos=JSON.parse(b.toString('utf8',20,fin));
  for(const key of ['images','textures','samplers','materials','animations'])delete datos[key];
  for(const m of datos.meshes)for(const p of m.primitives)delete p.material;
  b.fill(32,20,fin);b.write(JSON.stringify(datos),20);
  const lector=new T.GLTFLoader();lector.setMeshoptDecoder(T.MeshoptDecoder);
  const gl=await new Promise((res,rej)=>lector.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',res,rej));
  const d=require('../img/fiesta/caras.json').pj[id];
  for(const {mesh:o} of C.morph(gl.scene,d,{key:'fz:'+id})){
    const g=o.geometry;
    const matriz=new T.Matrix4(),temporal=new T.Matrix4(),p=new T.Vector3(),delta=new T.Vector3();
    const target=o.morphTargetDictionary.cara_cola??o.morphTargetDictionary.cara_plumas;
    const n=g.attributes.position.count, attr=g.morphAttributes.position[target],x=[],v=[];
    for(let i=0;i<n;i++){
      C._vMat(o,i,matriz,temporal);
      p.fromBufferAttribute(g.attributes.position,i);
      delta.fromBufferAttribute(attr,i).add(p).applyMatrix4(matriz);
      p.applyMatrix4(matriz);delta.sub(p);
      x.push(p.clone());v.push(delta.clone());
    }
    const es=g.index.array;
    let max=0,cuenta=0,extremo=0;
    for(let i=0;i<es.length;i++){
      const a=es[i],b=es[i%3===2?i-2:i+1],largo=x[a].distanceTo(x[b]);
      if(largo<1e-5)continue;
      const cambio=v[a].distanceTo(v[b])/largo;
      if(cambio>0)cuenta++;
      max=Math.max(max,cambio);extremo=Math.max(extremo,v[a].length());
    }
    assert(extremo>.018 && extremo<.06 && max<.30,id);
    console.log(id,cuenta,'lados afectados, diferencia relativa máxima de desplazamiento',max.toFixed(3));
  }
}
(async()=>{for(const id of nombres)await medir(id);})().catch(e=>{console.error(e);process.exitCode=1;});
