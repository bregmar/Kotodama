// node tools/fiesta-juegos461.js
'use strict';
const assert=require('node:assert/strict');
const leer=f=>require('node:fs').readFileSync(f,'utf8');
global.K={games:{FZK:{COLS:['#e88','#6ac','#feb','#6ec'],pjCut:id=>id+'.webp'}}};
global.window=global;
global.localStorage={};
global.document={hidden:false,getElementById(){return null},head:{appendChild(){},append(){}},createElement(){return {}}};
const G=K.games,registros={g:'FZ_MINI',e:'FZ_TEAM',d:'FZ_DUEL',s:'FZ_SOLO'};
for(const f of Object.values(registros))G[f]={};
const principal=leer('fiesta.js');
const coche=principal.slice(principal.indexOf('MINI.carritos ='),principal.indexOf('const testReg ='));
new Function('MINI',coche)(G.FZ_MINI);
global.addEventListener=()=>{};global.matchMedia=()=>({matches:false});
require('../vendor/three.js');require('../fiesta-como.js');require('../fiesta-previa.js');
for(const [,file] of leer('index.html').matchAll(/<script src="(fiesta-(?:minis[^"]*|eq-[^"]*|equipos|solo-yabusame|patio|shuriken|filo|pulso|impulso))\.js"/g)){
  require('../'+file+'.js');
}
// Sustituir solo el bucle de cada título para probar la entrada compartida.
// Los simuladores de juego se comprueban aparte (familias, arcade458, etc.).
const todos=Object.values(registros).flatMap(k=>Object.values(G[k]).filter(M=>M?.run));
assert.equal(todos.length,84);
const base=.8,pl=[{kind:'human',pid:'peque'},...Array.from({length:3},()=>({kind:'cpu',lvl:2}))];
const S={st:{pace:base},pl,teams:[[0,1],[2,3]]};
K.state={profiles:{peque:{}}};K.age=()=>8;
G.FZ_CPU=p=>p.kind==='cpu'?1+p.lvl:0;
let error=false;
for(const M of todos){
  assert(G.FZ_FICHA(M)?.meta,M.n+' sin objetivo');
  assert(G.FZ_PISTA(M)?.consejo,M.n+' sin pista');
  M.run=partida=>{
    if(error)throw Error('cancelado');
    return [partida.st.pace,...partida.pl.map(p=>G.FZ_CPU(p))];
  };
}
require('../fiesta-ritmo.js');
for(const suf of ['','-juegos','-mina','-pista','-paisajes','-sala'])require('../fiesta-arcade'+suf+'.js');
const R=G.FZ_RITMO, A=G.FZ_ARCADE;
async function juegos(){
  for(const M of todos){
    G.FZ_CURM=M;
    R.elegirRitmo(M,false);
    assert.deepEqual(await M.run(S),[base,0,3,3,3]);
    R.elegirRitmo(M,true);R.toggle('peque');
    assert.deepEqual(await M.run(S),[base*.84,0,3,2,2]);
    assert.equal(S.st.pace,base);
    error=true;
    await assert.rejects(M.run(S),/cancelado/);
    error=false;R.toggle('peque');
    assert.equal(S.st.pace,base);
    assert.equal(R.pl,null);
  }
  let casos=0;
  assert.equal(A.lista.length,35);
  for(const f of A.lista)for(let n=f.min;n<=f.max;n++){
    const grupo=pl.slice(0,n);
    assert.equal(A.rivales(f,grupo),grupo);
    R.toggle('peque');
    const rival=A.simular(f.id,A.rivales(f,grupo),233);
    for(let i=1;i<n;i++){
      assert.equal(grupo[i].lvl,2);
      assert.equal(rival.p[i].nivel,i===1&&f.modo==='equipos'?2:1);
    }
    // La mesa conserva la misma secuencia de órdenes, también en suave.
    // Cambia la cadencia de presentación, no el número de pasos de física.
    const lento=A.simular(f.id,A.rivales(f,grupo),233);
    function terminar(a,ritmo){
      let reloj=0,tick=0;
      for(let cuadro=0;!a.fin&&cuadro<5000;cuadro++){
        reloj+=.04*ritmo;
        while(reloj>=1/60&&!a.fin){
          a.avanzar(1/60,[{x:Math.sin(tick/22),y:Math.cos(tick/17),a:tick%35<7}]);
          reloj-=1/60;tick++;
        }
      }
      assert(a.fin,f.id+' no termina');
      return {tick,puntos:a.p.map(p=>p.puntos)};
    }
    assert.deepEqual(terminar(lento,.84),terminar(rival,1),f.id);
    R.toggle('peque');casos++;
  }
  assert.equal(casos,87);
  console.log('83 juegos con pista y objetivo, ritmo, ayuda y cancelación. 35 arcade en '+casos+' disposiciones.');
}
async function camaras(){
  let panel=0,vistas=0;
  document.createElement=()=>({appendChild(){},remove(){panel--;}});
  document.getElementById=()=>({appendChild(){panel++;}});
  for(const aspect of [390/844,844/390,820/1180,1180/820]){
    for(const n of [1,2]){
      const cam=new THREE.PerspectiveCamera(47,aspect,.1,200);
      cam.position.set(4,18,5);cam.lookAt(0,0,0);
      const posicion=cam.position.clone(),orientacion=cam.quaternion.clone();
      const piezas=Array.from({length:n},()=>new THREE.Object3D());
      let limpieza=0;
      const normal=()=>{};
      const st={cam,s:{},post:normal,toma:{soltar(){limpieza++;}},async tween(ms,fn){
        assert(ms<=1200);
        for(let i=0;i<=35;i++){
          fn(i/35);this.post();
          for(const p of piezas){
            const v=p.position.clone().project(cam);
            assert(Math.abs(v.x)<1&&Math.abs(v.y)<1&&Math.abs(v.z)<1);
          }
        }
        vistas++;
      }};
      const grabar=()=>G.FZM.contraplano(st,piezas);
      st.ahorro=true;assert(!grabar());st.ahorro=false;
      localStorage.kFzRepetir='0';assert(!grabar());delete localStorage.kFzRepetir;
      document.hidden=true;assert(!grabar());document.hidden=false;
      const c=grabar();
      assert.equal(await c.ver('vacío'),false);
      for(let t=0;t<150;t++){
        piezas.forEach((p,j)=>{
          p.position.set((j-.5)*8,t/100,j*10-t*.05);p.scale.setScalar(1+t/500);
          p.rotation.z=t*.03;
        });
        c.tomar(t/60);
      }
      const antes=piezas.map(p=>p.position.clone());
      st.toma.activa=false;assert.equal(await c.ver('interrumpido'),false);st.toma.activa=true;
      assert.equal(await c.ver('desempate'),true);
      assert.equal(st.post,normal);
      assert.equal(panel,0);assert.equal(limpieza,1);
      assert(cam.position.equals(posicion));assert(cam.quaternion.equals(orientacion));
      piezas.forEach((p,i)=>assert(p.position.distanceTo(antes[i])<1e-5));
    }
  }
  assert.equal(vistas,8);
  console.log('8 encuadres de cámara, reemplazo circular de muestras, límites, interrupción y restauración.');
}
juegos().then(camaras).catch(e=>{console.error(e);process.exitCode=1;});
