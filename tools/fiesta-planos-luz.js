// Desde la raíz, node tools/fiesta-planos-luz.js. No requiere un contexto WebGL.
const fs=require('fs'), read=n=>fs.readFileSync(n,'utf8');
const TH=new Function('window',read('vendor/three.js')+';return window.THREE;')({});
const fx=read('fiesta-fx.js').replace('  // cúpula de cielo','  return; // cúpula de cielo');
const fx2=read('fiesta-fx2.js');
const check=(ok,msg)=>{if(!ok)throw Error(msg);};
const ids='sensoji chureito katsuoji kinkakuji ginkakuji yasaka nara shibuya kasuga zojoji'.split(' ');
const escenas=['scene','scene2','nara','shibuya','noche','jizo'];
const paletas=escenas.flatMap(f=>[...read('fiesta-'+f+'.js').matchAll(/\{ sky: \[.*?\], sun: 0x.*?sunPos: \[.*?\]/g)]
  .map(m=>new Function('return '+m[0]+'};')()));
check(paletas.length===10,'configuraciones de tablero');
function escena(id, off=false, reduced=false) {
  const opt=paletas[ids.indexOf(id)], antes=JSON.stringify(opt);
  const G={FZ_BOARDS:[{id}]}, K={games:G};
  const win={THREE:TH,matchMedia:()=>({matches:reduced})};
  for(const mod of [fx,fx2]) new Function('K','window','localStorage',mod)(K,win,off?{kFzPlanos:'0'}:{});
  const s=new TH.Scene(), sun=new TH.DirectionalLight(), sky=new TH.HemisphereLight();
  s.userData.sun=sun; s.add(sun,sky); s.fog=new TH.Fog(0,40,140);
  const st={s,upd:[],camAt:new TH.Vector3(),cam:new TH.PerspectiveCamera(),r:{}};
  st.cam.position.z=10;
  G.FZ_FX.mood(st,{bi:0},opt);
  const agua=G.FZ_FX2.waterMat(st,{});
  const tick=d=>{st.cam.position.z=d; st.upd.forEach(f=>f(1,1/60));};
  tick(10);
  const fill=s.children.find(o=>o!==sun && o.isDirectionalLight);
  check(antes===JSON.stringify(opt),id+' no modifica la paleta original');
  return {st,sun,sky,fill,agua,tick,fog:s.fog,G};
}
for (const id of ids) {
  const {st,sun,fill,agua,tick,fog,G}=escena(id);
  const base=escena(id,true), quieto=escena(id,false,true);
  check(st.s.children.length===3 && !fill.castShadow,id+' sin luces extra');
  check(fill.position.x*sun.position.x+fill.position.z*sun.position.z<0,id+' contraluz');
  check(base.fill.position.x===-20,id+' apagado');
  const luz=quieto.fill.intensity;
  quieto.tick(14); check(quieto.fill.intensity===luz,id+' luz estable');
  for(const d of [5,10,12,22,36,52]) {
    tick(d);
    check(fog.near>=d+4 && fog.far>fog.near+60,id+' plano del grupo');
    check(agua.uniforms.uFogN.value===fog.near && agua.uniforms.uFogF.value===fog.far,id+' agua');
    if(id==='chureito' || id==='sensoji') check(fog.far>175,id+' margen del Fuji');
  }
  st.dofOff=true; fog.near=180; fog.far=320; tick(15);
  check(fog.near===180 && agua.uniforms.uFogF.value===320,id+' consulta del mapa');
  st.dofOff=false; G.FZ_CURM={}; tick(17); check(fog.near===180,id+' minijuego');
  G.FZ_CURM=null; tick(10); check(fog.near===14.5,id+' regreso');
  console.log(id+' · plano de 10 unidades hasta '+fog.far);
}
