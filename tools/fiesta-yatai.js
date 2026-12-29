// node tools/fiesta-yatai.js desde la raíz. Partidas enteras con el Three de
// la app, controles simulados y sin WebGL. Las capturas sí usan WebGL.
'use strict';
const assert = require('node:assert/strict');
global.window=global;
global.localStorage={};
const G={};
global.K={games:G};
require('../vendor/three.js');
const TH=THREE;
require('../fiesta-fx2.js');
require('../fiesta-minis3.js');
const nada=()=>{};
const pincel=new Proxy({}, {get:(_,key)=>key==='createRadialGradient'||key==='createLinearGradient'?
  ()=>({addColorStop:nada}):nada});
global.document={createElement:()=>({getContext:()=>pincel})};
const vistas=[[1180,820],[390,844],[820,1180],[844,390]];
const metas={shateki:6,kingyo:3,takoyaki:7,kakigori:7};

async function partida(id,fps,modo) {
  let semilla=733;
  Math.random=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296);
  let tap, texto, apto=false, p=0, progreso=0, cierres=0, humano;
  const vivo=modo==='jugar';
  localStorage.kFzAgua=vivo?'1':'0';
  G.FZ_DRESS={on:vivo,key:()=>'s:'+id};
  G.FZ_PAIS=Object.assign(()=>true,{set:nada});
  const compartido=new TH.MeshStandardMaterial({envMap:new TH.CanvasTexture({})});
  G.FZ_DARUMA3D=()=>new TH.Mesh(new TH.SphereGeometry(.22),compartido);
  G.FZK={
    makeMon:async()=>humano=new TH.Group(), countdown:async()=>{},
    pads:(_,tipo,f)=>{assert.equal(tipo,'tap'); tap=f; return ()=>{tap=null};},
    canvasTex:(w,h,fn)=>{fn(pincel,w,h); return new TH.CanvasTexture({});},
    tone:nada, sfx:{coin:nada,lose:nada,hit:nada}
  };
  const st={
    upd:[],glow:new TH.CanvasTexture({}),cam:new TH.PerspectiveCamera(), camT:new TH.Vector3(),camP:new TH.Vector3(),
    newScene:()=>new TH.Scene(), setScene(sc){this.s=sc;},
    look(at,d,h){
      this.camT.copy(at).add(new TH.Vector3(0,h*(this.portrait?1.25:1),d*(this.portrait?1.3:1)));
      this.cam.position.copy(this.camT); this.cam.lookAt(at); this.cam.updateMatrixWorld();
    },
    tween:async(ms,fn)=>fn(1,1),burst:nada
  };
  function vista(i) {
    const [w,h]=vistas[i%vistas.length];
    st.cam.aspect=w/h; st.portrait=w/h<.8;
    st.cam.fov=st.portrait?60:45; st.cam.updateProjectionMatrix();
  }
  vista(0);
  G.FZM={
    M:(color,opts)=>new TH.MeshStandardMaterial({color,...opts}),
    mesh:(geo,m)=>new TH.Mesh(geo,m),floor:nada,
    tags:()=>({set:nada,place:nada,rm:nada}),clock:()=>({set:nada,rm:nada}),
    runLoop:async(_,f)=>{
      if(id==='shateki'){
        const juguetes=st.s.children.filter(o=>o.userData.row===0 || o.userData.row===1);
        assert.equal(juguetes.length,9);
        for(const juguete of juguetes){
          const caja=new TH.Box3().setFromObject(juguete);
          const base=juguete.userData.row ? 2.47 : 1.67;
          assert.ok(Math.abs(caja.min.y-base)<1e-4,'juguete flotante');
          assert.ok(caja.max.y<(juguete.userData.row ? 3.63 : 2.18),'juguete atraviesa el estante');
        }
      }
      for(let i=1;i<=46*fps;i++){
        if(i%fps===0) vista(i/fps);
        for(const actualizar of st.upd)actualizar(i/fps,1/fps);
        if(f(i/fps,1/fps)) return;
        if(i%fps===0||i===1){
          const pie=humano.position.clone().project(st.cam);
          assert.ok(Math.abs(pie.x)<.98 && Math.abs(pie.y)<.98, id+' fuera del plano '+JSON.stringify(pie));
          assert.ok(Math.abs(pie.x)>.12 || pie.y>-.6,id+' tras el botón');
          st.s.traverse(o=>assert.ok(Number.isFinite(o.position.lengthSq()+o.scale.lengthSq()),id+' transformación'));
        }
        if(id==='kakigori') {
          // Los bordes de la pieza que viaja deben poder verse al girar el móvil.
          const mov=st.s.children.filter(o=>o.isMesh&&Array.isArray(o.material)&&o.geometry.parameters?.height===.38).at(-1);
          for(const lado of [-1,1]) {
            const punta=mov.position.clone();
            punta.x+=lado*mov.geometry.parameters.width*.5;
            punta.z+=.6;
            assert.ok(Math.abs(punta.project(st.cam).x)<1,'hielo fuera del plano');
          }
        }
        if(vivo&&apto&&(id!=='kakigori'||texto==='¡Exacto!')){
          // Dos pulsaciones en el mismo cuadro nunca dan dos premios.
          tap(); tap(); await Promise.resolve();
        }
      }
      assert.fail(id+' sin cierre');
    }
  };
  function premio(score,txt,activo){
    texto=txt; apto=activo;
    const tantos=score*({shateki:8,kingyo:4,takoyaki:10,kakigori:9}[id]);
    assert.ok(tantos>=progreso && tantos<=progreso+1.00001,id+' salto de marcador');
    progreso=tantos;
  }
  premio.cierre=async(mon,score)=>{cierres++; p=score; return Math.min(1,score);};
  const r=await G.FZ_SOLO[id].run({st,pl:[{c:{},kind:'human'}]},premio);
  assert.equal(compartido.emissive.getHex(),0,'el puesto no debe teñir los darumas del tablero');
  assert.equal(tap,null);
  assert.equal(cierres,1);
  assert.equal(r,Math.min(1,p));
  if(vivo) assert.ok(progreso>=metas[id],id+' premio mayor inalcanzable '+progreso);
  else assert.equal(r,0);
}
(async()=>{
  let casos=0;
  for(const id in metas) for(const fps of [30,60]) for(const modo of ['jugar','esperar']){
    await partida(id,fps,modo); casos++;
  }
  console.log(casos+' partidas de premio, cuatro orientaciones, dobles toques y cierres correctos.');
})().catch(err=>{console.error(err); process.exitCode=1;});
