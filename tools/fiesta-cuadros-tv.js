// node tools/fiesta-cuadros-tv.js apple/FiestaNativa/Datos/juego
// Examina los esqueletos a 60 Hz en marcha, al girar, al pasar a carrera,
// al detenerse y al encadenar gestos de prueba. No estima FPS de hardware.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2],read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const {construir,G,T}=require('./fiesta-apoyos-tv.js');
require(path.resolve(dir,'fiesta-minis-nubes.js'));
const shader=new Function(read('glsl.js')+';return GLSL')();
const V=G.FZ_DESPLAZA;
let cuadros=0,programas=0;
// El rastro debe recordar el suelo al doblar y desaparecer al detenerse.
const guia=new T.Group(),rast=V.rastro(guia,'geisha',1.4,false);
const pos=guia.children[0].geometry.attributes.position;
const anterior=new T.Vector3(),actual=new T.Vector3();
for(let f=0;f<120;f++){
  if(f<26){guia.position.z=Math.min(f,13)*.027;guia.position.x=Math.max(f-13,0)*.027;rast.avance=.1;}
  guia.rotation.y=Math.min(Math.PI/2,f*.083);
  rast.pulso(1/60,null,false);
  guia.updateMatrixWorld();
  if(f===10)anterior.fromBufferAttribute(pos,9).applyMatrix4(guia.matrixWorld);
  if(f===23)assert(actual.fromBufferAttribute(pos,9).applyMatrix4(guia.matrixWorld).distanceTo(anterior)<.033);
}
assert(!guia.children[0].visible);
for(const id of Object.keys(V.perfiles)){
  const s=V.soporte(id,1.14,false);
  if(!s)continue;
  for(const o of s.children)if(o.material.uniforms){
    const p=shader(o.material);assert(p.src.includes('fragment float4'),id);programas++;
  }
  const geos=s.children.map(o=>o.geometry);
  for(let i=0;i<360;i++){
    s.userData.animar(i/60);s.updateMatrixWorld(true);
    for(const [j,o] of s.children.entries()){
      assert(o.geometry===geos[j]);assert(o.matrixWorld.elements.every(Number.isFinite));
      for(const q of Object.values(o.material.uniforms||{}))if(typeof q.value==='number')assert(Number.isFinite(q.value));
    }
    cuadros++;
  }
}
console.log('Efectos',cuadros,'cuadros sin reemplazar geometrías,',programas,'programas traducidos para Metal');
(async()=>{
  for(const id of Object.keys(V.perfiles)){
    if(id==='hakuryu')continue; // Cadena propia, se prueba con el render del selector.
    const o=await construir(id,1.4),u=o.userData,lista=[];
    const sc=new T.Scene();sc.add(o);
    if(id==='buda')u.loto=V.loto(o,1.4,false);
    u.rastro=V.rastro(o,id,1.4,false);
    o.traverse(b=>{if(b.isBone)lista.push({b,q:b.quaternion.clone()})});
    assert(lista.length,id);
    let max=0,mayor='',f=0;
    for(let i=0;i<360;i++){
      if(i>=30&&i<156){
        const v=.027+.029*Math.sin((i-30)/126*Math.PI);
        if(u.loto)u.loto.avance=.1;
        if(u.rastro)u.rastro.avance=.1;
        o.rotation.y=Math.min(1.57,Math.max(0,(i-58)/30));
        o.position.x+=Math.sin(o.rotation.y)*v;o.position.z+=Math.cos(o.rotation.y)*v;
      }
      if(i===180)u.force('listo');
      if(i===210)u.force('hurt');
      if(i===247)u.force('idle');
      if(i===281)u.force('cheer');
      if(i===341)u.force('idle');
      u.avanza(1/60);
      o.updateMatrixWorld(true);
      for(const {b,q} of lista){
        assert(b.matrixWorld.elements.every(Number.isFinite),id+' '+i);
        const giro=b.quaternion.angleTo(q);
        assert(Number.isFinite(giro)&&b.scale.length()<4,id+' '+b.name);
        if(i>5&&giro>max){max=giro;mayor=b.name;f=i}
        q.copy(b.quaternion);
      }
      cuadros++;
    }
    assert(max<.43,id+' cambio brusco '+mayor+' en '+f);
    console.log(id,'360 f',Math.round(max*180/Math.PI),'grados',mayor,f);
  }
  console.log('Total de cuadros',cuadros);
})().catch(e=>{console.error(e);process.exitCode=1});
