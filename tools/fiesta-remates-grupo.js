// node tools/fiesta-remates-grupo.js
// Reproduce los cierres de equipo y duelos, con el Three recortado y reloj simulado.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={};
let reducir=false;
global.matchMedia=()=>({matches:reducir});
const sellos=new Set();
const host={appendChild(o){sellos.add(o);}};
const nodo=()=>({
  style:{setProperty(){}}, setAttribute(){},
  remove(){sellos.delete(this);}
});
global.document={getElementById:()=>host,createElement:nodo};
const G={};
global.K={games:G};
require('../vendor/three.js');
require('../fiesta-minis.js');
require('../fiesta-minis-vs.js');
require('../fiesta-equipos.js');
const E=G.FZ_EQ, V=G.FZV, T=THREE;
const formatos=[1180/820,820/1180,390/844];
const juegos=['kanabo','ninja','mamoru','taue','mikoshi','kemari'];
const duelos=['avion','mame','tronco','sushi','koma','kaze','zen','oni','maneki','hata','kendo','cuerda','karuta','otoshi','hane'];
const poses=[];
G.FZK={act(mon,n){poses.push(n);},sfx:{fan(){}}};
function escenario(asp,hz,interrumpir) {
  const cam=new T.PerspectiveCamera(45,asp,.1,500);
  cam.position.set(0,10,14);
  let papeles=0;
  return {s:new T.Scene(),cam,camAt:new T.Vector3(),camP:cam.position.clone(),camT:cam.position.clone(),
    confetti(p,n){papeles+=n;}, papeles:()=>papeles,
    async tween(ms,fn){
      const duracion=Math.ceil(ms*.001*hz);
      let foto;
      for(let f=0;f<=duracion;f++){
        if(interrumpir && f===5){foto=this.camP.clone();this.s=new T.Scene();}
        const v=f/duracion;
        fn(v,v);
        if(foto)assert(this.camP.equals(foto),'La cámara se modificó tras abandonar la escena');
        if(f===0)assert(this.camP.distanceTo(cam.position)<.00001);
        assert(this.camP.toArray().every(Number.isFinite));
        assert(this.camP.equals(this.camT));
      }
    }};
}
function frente(st,mon){
  const cam=st.cam;
  cam.position.copy(st.camP); cam.lookAt(st.camAt); cam.updateMatrixWorld();
  const pie=mon.getWorldPosition(new T.Vector3());
  const h=mon.userData.h;
  for(const x of [-.45,.45]) for(const y of [0,mon.userData.flyer?1.52:1.04]){
    const p=pie.clone().add(new T.Vector3(x*h,y*h,0)).project(cam);
    assert(Math.abs(p.x)<1 && Math.abs(p.y)<1 && Math.abs(p.z)<1,'Figura fuera de pantalla');
  }
}
function modelo(st,i,h,x,z){
  const mon=new T.Group();
  mon.userData={pc:{pj:'prueba'+i},h,w:h*(i===0?1.6:.8),flyer:i===0,act:n=>poses.push(n)};
  mon.position.set(x,0,z); st.s.add(mon);return mon;
}
async function equipo(id,asp,hz,n,modo='') {
  const st=escenario(asp,hz,modo==='salir'), escena=st.s;
  const grupo=Array.from({length:n},(_,i)=>modelo(st,i,id==='kanabo' && n===1?4.4:1.23,(i-1)*3,i%2?-4:3));
  const pl=grupo.map(mon=>({name:'<control>',c:mon.userData.pc}));
  G.FZ_CURM=G.FZ_TEAM[id]={};
  E.kit({pl,teams:[pl.map((p,i)=>i),[]],st});
  const desde=st.camP.clone();
  let ultimo=-1;
  await E.cierre(st,grupo,1100,t=>{
    assert.equal(sellos.size,1);
    const html=[...sellos][0].innerHTML;
    assert(!html.includes('<control>'));
    assert(t>=ultimo);
    ultimo=t;
  });
  assert.equal(sellos.size,0);
  if(st.s!==escena){assert(ultimo<.5);return;}
  assert(Math.abs(ultimo-1.10)<1e-6);
  if(!n || modo)assert(st.camP.equals(desde));
  else grupo.forEach(mon=>frente(st,mon));
}
async function duelo(id,asp,w){
  const st=escenario(asp,60,false);
  const P=[0,1].map(i=>({mon:modelo(st,i,1.3,i?2:-2,0),pts:i===w?3:2,tot:33+i,k:2,s:i,got:i,done:i,left:2+i}));
  const orden=G.FZM.rankBy(2,i=>P[i].pts);
  const antes=orden.slice();
  let cierre=0;
  poses.length=0;
  const resultado=await V.cierreDuelo(id,st,P,orden,1250,{recoger:k=>{cierre=k;}});
  assert.equal(cierre,1);
  assert.deepEqual(resultado.slice(),antes);
  assert.equal(sellos.size,0);
  assert.equal(st.papeles(),w>=0?60:0);
  if(w<0){
    assert.deepEqual(poses,['wave','wave']);
    P.forEach(p=>frente(st,p.mon));
  } else frente(st,P[w].mon);
}
(async()=>{
  const codigo=require('fs').readFileSync(require.resolve('../fiesta-eq-taue.js'),'utf8');
  const dibujar=new Function('T',codigo.slice(codigo.indexOf('const bancales ='),codigo.indexOf('const tuftGeo ='))+';return bancales;')(()=>T);
  for(const filas of [7,10]){
    const borde=-filas*1.22/2, s=new T.Scene();
    dibujar(s,borde);
    assert.equal(s.children.length,1);
    const g=s.getObjectByName('fz-tanada').geometry;
    g.computeBoundingBox();
    assert(g.boundingBox.max.z < borde-.7,'Las terrazas deben respetar el dique y el campo');
    assert(g.attributes.position.count<=15000 && g.attributes.position.count===g.attributes.color.count);
    assert(g.attributes.position.array.every(Number.isFinite));
  }
  for(const id of juegos)for(const asp of formatos){
    for(const hz of [30,60,120])for(const n of [0,1,2,3])await equipo(id,asp,hz,n);
    reducir=true; await equipo(id,asp,60,2,'reducido'); reducir=false;
    localStorage.kFzCam='0'; await equipo(id,asp,60,1,'fija'); delete localStorage.kFzCam;
    await equipo(id,asp,60,2,'salir');
  }
  for(const id of duelos)for(const asp of formatos)for(const w of [-1,0,1])await duelo(id,asp,w);
  console.log('216 planos de equipo, 54 casos de salida o cámara fija y 135 cierres de duelo con empates.');
})().catch(err=>{console.error(err);process.exitCode=1;});
