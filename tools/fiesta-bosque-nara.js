// node tools/fiesta-bosque-nara.js · geometría de Three y retirada de producción.
'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict');
global.window={};global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-bosque-nara.js');
const T=window.THREE,G=K.games;
const fiesta=fs.readFileSync(__dirname+'/../fiesta.js','utf8');
const parte=(a,b)=>{
  const i=fiesta.indexOf(a),j=fiesta.indexOf(b,i+1);
  assert(i!==-1&&j>i);return fiesta.slice(i,j);
};
const {resOf,freeScene}=new Function('G',
  parte('const texOf =','let upTrack =')+parte('const freeScene =','let loopErrN =')+
  ';return {resOf,freeScene}')(G);
const pts=Array.from({length:13},(_,j)=>{
  const x=-11+22*j/12;return new T.Vector3(x,.15,1.6*Math.cos(x*.58));
});
const crear=G.FZ_BOSQUES.nara;
const tablero=new T.Scene(),grupo=new T.Group();
const piel=new T.CanvasTexture({width:1,height:1});
const ciervo=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({map:piel}));
grupo.add(ciervo);tablero.add(grupo);
let liberados=0;
for(const pieza of [ciervo.geometry,ciervo.material,piel])
  pieza.addEventListener('dispose',()=>{liberados++;});
const st={keep:new Set([tablero]),s:tablero};
let ciclos=0,pico=0,ligera=0;
const normal={geo:ciervo.geometry,map:piel};
function ensayo(ligero,ver){
  const s=new T.Scene();st.s=s;
  const piso=new T.Mesh(new T.PlaneGeometry(76,76),new T.MeshStandardMaterial());
  s.add(piso);
  const nt=G.FZ_CIERVO.list.length;
  const f=crear({s,T,pts,st,piso,ligero});
  assert.equal(nt,G.FZ_CIERVO.list.length);
  const actores=[],temporales=[];
  let triangulos=0;
  s.traverse(o=>{
    assert(!o.isLight);
    if(!o.isMesh||o===piso)return;
    if(o.geometry===ciervo.geometry){
      assert(o.material.map===piel);
      assert.notEqual(o.material,ciervo.material);
      const sh={uniforms:{},vertexShader:'',fragmentShader:''};
      o.material.onBeforeCompile(sh);
      assert(sh.uniforms.gestoNara&&sh.uniforms.orejasNara);
      actores.push(sh.uniforms);
    }else{
      const a=o.geometry.attributes;
      assert.equal(a.position.count,a.uv.count);
      assert.equal(a.position.count,a.normal.count);
      assert.equal(a.position.count,a.color.count);
      const lista=o.geometry.index.array;
      if(ver){
        for(const indice of lista)assert(indice<a.position.count);
        for(const atributo of Object.values(a))assert(atributo.array.every(Number.isFinite));
      }
      triangulos+=lista.length/3;
      temporales.push(o.geometry);
    }
    temporales.push(o.material);
  });
  assert.equal(actores.length,pts.huellas&&!ligero?3:2);
  assert(actores[0].gestoNara!==actores[1].gestoNara);
  const parpadeos=actores.map(()=>0),movimientos=actores.map(()=>0);
  const antes=resOf(s,new Set());
  for(let j=0;j<=600;j++){
    f.animar(j/60,j/600,j%2,{});
    for(const [i,actor] of actores.entries()){
      const gesto=actor.gestoNara.value,orejas=actor.orejasNara.value;
      if(gesto[3]>.99)parpadeos[i]++;
      if(Math.abs(orejas[0])>.12)movimientos[i]++;
      assert(orejas.every(Number.isFinite)&&gesto.every(Number.isFinite));
    }
  }
  assert(parpadeos.every(n=>n>0)&&movimientos.every(n=>n>0));
  assert.equal(resOf(s,new Set()).size,antes.size);
  assert(triangulos<85000);
  if(ligero)ligera=triangulos;else pico=triangulos;
  const retirados=new Set();
  for(const r of temporales)r.addEventListener('dispose',ev=>retirados.add(ev.target));
  st.s=tablero;
  freeScene(st,s);
  f.cerrar();f.cerrar();
  assert.equal(retirados.size,new Set(temporales).size);
  assert.equal(liberados,0);
  assert.equal(ciervo.parent,grupo);
  assert.equal(ciervo.material.map,piel);
  ciclos++;
}
async function comprobar(){
  G.FZ_CIERVO={list:[{g:grupo,m:ciervo}],load(){throw Error('ya está en memoria');}};
  for(let k=0;k<12;k++)ensayo(k%2===0,k<2);
  const base=pts.map(p=>p.clone());
  crear.sendero(pts,{r:0,total:3});assert(!pts.huellas);
  crear.sendero(pts,{r:1,total:3});assert(pts.huellas);
  assert(pts[6].distanceTo(base[6])>1);
  for(const j of [0,3,4,5,7,8,9,12])assert(pts[j].equals(base[j]));
  ensayo(false,true);ensayo(true,true);
  assert(pico>ligera);
  // La carga tardía nunca debe añadir un ciervo a una escena cerrada.
  let completar;
  G.FZ_CIERVO={list:[],load:()=>new Promise(res=>{completar=res;})};
  const s=new T.Scene();st.s=s;
  const f=crear({s,T,pts,st,ligero:true});
  const antes=resOf(s,new Set());
  st.s=tablero;freeScene(st,s);
  f.cerrar();completar(normal);
  await Promise.resolve();
  assert.equal(resOf(s,new Set()).size,antes.size);
  assert(!resOf(s,new Set()).has(piel));
  assert.equal(liberados,0);
  console.log('Nara · '+ciclos+' visitas · '+pico+'/'+ligera+' triángulos de paisaje · retirada íntegra y sin liberar el ciervo compartido.');
}
comprobar().catch(e=>{console.error(e);process.exitCode=1;});
