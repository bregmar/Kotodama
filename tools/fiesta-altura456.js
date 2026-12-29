// Ejecutar en la raíz con node tools/fiesta-altura456.js.
'use strict';
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const assert=require('node:assert/strict');
const THREE=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={},K={games:G},store={},win={THREE,localStorage:store,matchMedia:()=>({matches:false})};
for(const modulo of ['mapa','boards','scene','fx2','scene2','nara','shibuya','mecanica','despertar','noche','jizo']){
  const src=leer('fiesta-'+modulo+'.js').replace('G.FZ_CRUCE={corriente,calles};','G.FZ_CRUCE={occlude,tapa,buildingPlan};');
  const ctx=new Proxy({},{get:()=>()=>({addColorStop(){}})});
  new Function('window','K','localStorage','document',src)(win,K,store,{addEventListener(){},createElement:()=>({setAttribute(){},remove(){},getContext:()=>ctx}),getElementById:()=>null});
}
const {N:nodes}=G.FZ_LAYOUT[G.FZ_BOARDS.findIndex(b=>b.id==='shibuya')]();
const {occlude,tapa,buildingPlan}=G.FZ_CRUCE;
const pts=nodes.map(n=>new THREE.Vector3(n.x,.3,n.z));
const m=leer('fiesta.js');
const parte=(a,b)=>m.slice(m.indexOf(a),m.indexOf(b,m.indexOf(a)));
const hacer=new Function('T','localStorage','S',`
  const calmMini=()=>false,LIFT=1.15,nexts=i=>S.nodes[i].nx;
  class Stage{${parte('  camStep(dt) {','  despejarRuta() {')} despejarRuta(){} }
  Object.setPrototypeOf(S.st,Stage.prototype);
  ${parte('const rutaAutomatica =','const cloudOn =')}
  return planoRuta;
`);
const v=()=>new THREE.Vector3();
const casas=buildingPlan().filter(b=>b.occ).map(({x,z,r,w,d,h})=>{
  const a=(r||w/2)+.9,f=(r||d/2)+.9;
  return {g:{},b:[x-a,x+a,z-f,z+f,h+2.5]};
});
casas.push({g:{},b:[-20,-13.4,-4,4,8.4,4]});
let casos=0;
for(const [w,h] of [[390,844],[844,390],[820,1180],[1180,820]]){
  const vertical=w/h<.8;
  const st={camAt:v(),camT:v(),camP:v(),calm:()=>true,orbOn:true,portrait:vertical,
    cam:new THREE.PerspectiveCamera(vertical?60:45,w/h,.05,400)};
  const plano=hacer(()=>THREE,store,{nodes,sby:{},st});
  const obj={position:v(),userData:{h:1.5}};
  occlude(st,casas);
  for(const [i,n] of nodes.entries())for(const b of n.nx)for(const llegada of [true,false]){
    const tangente=pts[b].clone().sub(pts[i]).normalize();
    obj.position.copy(pts[i]);
    const p=plano(obj,true,llegada,pts[b],[],b);
    st._cp=null;st._lift=0;
    for(let j=0;j<=30;j++){
      obj.position.lerpVectors(pts[i],pts[b],j/30);
      assert(p.sigue(j/30,tangente));
      if(j===0){st.camP.copy(st.camT);st._la=st.camAt.clone();}
      st.camStep(1/60);st.cam.updateMatrixWorld();st.despejarCiudad();
      const q=obj.position.clone().project(st.cam);
      assert(Math.abs(q.x)<.96&&Math.abs(q.y)<.9,[w,i,b,j,q.x,q.y]);
      assert(Math.abs(st.cam.position.x-st._la.x)<1e-6);
      for(const o of casas)if(o.g.visible)assert(!tapa(o.b,st.cam.position,pts[b]));
      casos++;
    }
    st.orb={yaw:1,tilt:1,zoom:1};assert(!p.sigue(1,tangente));st.orb=null;
  }
  st._last={trazado:[new THREE.Vector3(-17,0,0)]};st.cam.position.set(-17,15,0);
  st.despejarCiudad();assert.equal(casas.at(-1).g.visible,false);
  st.free=()=>{};st.despejarCiudad();assert(casas.every(o=>o.g.visible));
}
console.log(casos,'muestras de vuelo y parada. Comprobadas la vía elevada y la cámara manual.');
