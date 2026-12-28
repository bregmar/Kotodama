// node tools/fiesta-momentos.js · Cámaras y reloj del tablero, sin GPU.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={};
let reducir=false,capas=0,pico=0,pintados=0;
global.matchMedia=()=>({matches:reducir});
const ctx=new Proxy({}, {get(o,k){
  if(k==='createRadialGradient')return ()=>({addColorStop(){}});
  return (...args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n));pintados++};
}});
global.document={addEventListener(){},createElement:()=>({
  getContext:()=>ctx,style:{},setAttribute(){},remove(){capas--}
})};
global.K={games:{}};
require('../vendor/three.js');
const G=K.games,T=THREE;
for(const f of ['boards','scene','scene2','mecanica'])require('../fiesta-'+f+'.js');
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function ensayo(bi,aspect,yaw){
  const cam=new T.PerspectiveCamera(45,aspect,.1,400);
  const orb={yaw,zoom:.8,tilt:1.28};
  const st={cam,orb,orbOn:true,portrait:aspect<1,camT:v(),camAt:v(),
    upd:[],glow:null,s:new T.Scene(),host:{appendChild(){capas++;pico=Math.max(pico,capas)}},
    planos:0, burst(){},look(at,d,h){
      this.planos++;
      this.camAt.copy(at);
      const dd=d*(this.portrait?1.3:1)*orb.zoom,hh=h*(this.portrait?1.25:1)*orb.zoom*orb.tilt;
      this.camT.set(at.x+dd*Math.sin(yaw),at.y+hh,at.z+dd*Math.cos(yaw));
      cam.position.copy(this.camT);cam.lookAt(at);cam.updateMatrixWorld();
    },
    async tween(ms,fn,e){for(let j=0;j<=32;j++)fn(e(j/32),j/32)}
  };
  const L=G.FZ_LAYOUT[bi](),def=G.FZ_MECA.defs[G.FZ_BOARDS[bi].id];
  const S={bi,st,nodes:L.N,shrineAt:L.shrine,startAt:L.start,round:2,rounds:10,pl:[{pos:L.start,hist:[]}],
    templeObj:{position:v(1,2,-13),scale:v(1,1,1)},mec:{gold:[],fuji:1},mecX:{h:{},half:999,kg:{userData:{}}}};
  return {S,st,def,A:{S,sleep:async()=>{},banner:async()=>{}}};
}
async function comprobar(){
  let seed=444;
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const aspect of [390/844,1180/820,820/1180,844/390])for(let i=0;i<12;i++){
    const {S,st,A,def}=ensayo(3,aspect,i*Math.PI/6);
    for(let n=0;n<3;n++){
      await def.round(A);
      assert.equal(capas,0);assert.equal(S.mec.gold.length,3);
      assert.equal(st.planos,n+1);
      assert.equal(st.upd.length,3);assert.equal(st.s.children.length,3);
      for(const at of S.mec.gold){
        const p=S.mecX.h[at].position.clone().project(st.cam);
        assert(Math.abs(p.x)<.92 && Math.abs(p.y)<.8 && p.z<1,JSON.stringify(p));
      }
    }
  }
  for(const bi of [1,5]){
    const {A,S,st,def}=ensayo(bi,1.5,.4);
    S.round=bi===1?1:2;
    await def.round(A);assert.equal(capas,0);assert.equal(st.planos,1);
    assert.deepEqual(S.templeObj.scale,v(1,1,1));
  }
  assert(pintados>0);assert.equal(pico,1);
  const roto=ensayo(3,1,0);
  roto.st.tween=async()=>{throw Error('interrupción')};
  await assert.rejects(roto.def.round(roto.A),/interrupción/);
  assert.equal(capas,0);
  reducir=true;pintados=0;
  const quieto=ensayo(3,1,0);
  await quieto.def.round(quieto.A);
  assert.equal(pintados,0);assert.equal(quieto.st.upd.length,3);
  console.log('144 repartos de oro en 4 pantallas y 12 ángulos. Fuji, Yasaka, interrupción y movimiento reducido correctos.');
}
comprobar().catch(e=>{console.error(e);process.exitCode=1});
