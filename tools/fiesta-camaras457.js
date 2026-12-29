// node tools/fiesta-camaras457.js
// Proyectar pies, cabeza y costuras con la versión de Three que usa la aplicación.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;
require('../vendor/three.js');
const T=THREE;
const fragmento=(archivo,de,hasta)=>{
  const src=fs.readFileSync(archivo,'utf8');
  const ini=src.indexOf(de),fin=src.indexOf(hasta,ini);
  assert.ok(ini>=0&&fin>ini,archivo);
  return src.slice(ini,fin);
};
const {montura,lomoSora}=new Function('mezcla','vuelta','cos','sin','oro','noche',
  fragmento('fiesta-horizonte.js','const perfilSora=','function ballena(a)')+'return {montura,lomoSora}')(
  (a,b,t)=>a+(b-a)*t,2*Math.PI,Math.cos,Math.sin,0xffb739,0x25203f);
let geo;
montura(T,{addG(g){geo=g;return this;},add(){return this;},seg(){return this;}});
const {position:pos,color}=geo.attributes;
assert.equal(pos.count,color.count);
assert.ok(pos.array.every(Number.isFinite)&&color.array.every(Number.isFinite));
for(let tramo=0;tramo<64;tramo++){
  const fin=(tramo+1)*48-1, ini=tramo*48;
  const altura=k=>pos.getY(k)-lomoSora(pos.getX(k),pos.getZ(k));
  assert.ok(altura(ini)>0 && altura(fin)<-.09,'el borde de la tela cruza la piel');
  const junta=((tramo+1)%64)*48;
  assert.ok(Math.abs(pos.getX(ini+1)-pos.getX(junta))<1e-5);
  assert.ok(Math.abs(pos.getZ(ini+1)-pos.getZ(junta))<1e-5);
}
const {planoEstrella,retratoFinal}=new Function(
  fragmento('fiesta-final.js','function planoEstrella','// Partir de la posición real')+'return {planoEstrella,retratoFinal}')();
const posarDragon=new Function(
  fragmento('fiesta-final.js','function posarDragon','// personajes del escenario')+'return posarDragon')();
const invitado=new T.Group(),dragon=new T.Group();
const escena=new T.Scene();escena.add(invitado,dragon);
let pasos=0;
dragon.userData={flyer:true,snap(dt){assert.equal(dt,1/60);pasos++;}};
posarDragon(invitado);
posarDragon(dragon);
assert.equal(pasos,1);
assert.ok(dragon.userData.cap&&dragon.userData.hold&&dragon.userData.pedestal);
assert.ok(dragon.scale.x===dragon.scale.y&&dragon.scale.y===dragon.scale.z&&dragon.scale.x<1);
assert.ok(invitado.scale.x===1&&!invitado.userData.hold);
const pie=new T.Vector3(0,1.8,0),actor={userData:{h:1.47}};
let casos=0;
for(const pj of ['samurai','neko','fenix','grulla','hakuryu'])for(const [w,h] of [[844,390],[390,844],[820,1180],[1180,820]]){
  for(const fps of [20,30,60,120])for(const girar of [false,true])for(const calma of [false,true]){
    const cam=new T.PerspectiveCamera(45,w/h,.1,100);
    const st={cam,camP:new T.Vector3(0,4,9),camAt:pie.clone(),camT:new T.Vector3(),
      tween(ms,f,ease){
        assert.equal(ms,calma?660:1110);
        const n=Math.ceil(ms*fps/1000);
        for(let i=0;i<=n;i++){
          const rota=girar&&i===Math.floor(n/2);
          if(rota)cam.aspect=h/w;
          const a=st.camP.clone();
          f(ease(i/n));
          assert.ok(st.camP.distanceTo(a)<(rota?1e-5:1.85),'continuidad del plano');
          assert.ok(st.camP.equals(st.camT));
        }
      }};
    retratoFinal(st,pie,actor,pj,calma,false);
    const fin=planoEstrella(st,pie,actor,pj);
    assert.ok(st.camP.distanceTo(fin.pos)<1e-5&&st.camAt.distanceTo(fin.at)<1e-5);
    cam.position.copy(st.camP);cam.lookAt(st.camAt);cam.updateMatrixWorld();cam.updateProjectionMatrix();
    const suelo=pie.clone().project(cam),cima=pie.clone().add(new T.Vector3(0,1.47,0)).project(cam);
    assert.ok(suelo.y>-.88&&cima.y<.61&&cima.y-suelo.y>.34,'aire para la cabecera y el apoyo');
    casos++;
  }
}
console.log('Sora, 64 costuras cerradas y '+casos+' recorridos de cámara en ambas orientaciones.');
