// node tools/fiesta-arcade456.js
// Ejercita la misma simulación a 60 pasos por segundo del salón de Shibuya.
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const ctx={K:{games:{}}};
for(const suf of ['','-juegos','-pista','-mina','-sala']){
  const ruta=require.resolve('../fiesta-arcade'+suf+'.js');
  vm.runInNewContext(fs.readFileSync(ruta,'utf8'),ctx,{filename:ruta});
}
const R=ctx.K.games.FZ_ARCADE;
assert.equal(R.lista.length,35);
assert.equal(new Set(R.lista.map(m=>m.id)).size,35);
assert.equal(R.lista.filter(m=>m.modo==='equipos').length,2);
function personas(n,nivel,cpu=true) {
  return Array.from({length:n},(_,i)=>({name:'J'+(i+1),kind:cpu?'cpu':'human',lvl:nivel}));
}
const dt=1/60;
let partidas=0,empates=0;
for(const f of R.lista) {
  assert(f.nombre && f.d && f.boton && f.segs>=18 && f.segs<=35,f.id);
  for(let n=f.min;n<=f.max;n++)for(const nivel of [0,1,2]){
    const plazas=Array.from({length:n},(_,i)=>3-i);
    const A=R.simular(f.id,personas(n,nivel),317+n);
    for(let i=0;i<f.segs*60+600&&!A.fin;i++)A.avanzar(dt,[]);
    assert(A.fin,'Salida '+f.id);
    const res=R.resultado(A,plazas);
    assert(res.puntos.every(Number.isFinite));
    assert.equal(res.orden.length,n);
    assert.equal(new Set(res.orden).size,n);
    const puntos=r=>res.puntos[plazas.indexOf(r)];
    for(let i=1;i<n;i++)assert(puntos(res.orden[i])<=puntos(res.orden[i-1]));
    for(const j of res.ganadores)assert.equal(puntos(j),Math.max(...res.puntos));
    if(f.modo==='equipos'){
      assert.equal(res.puntos[0],res.puntos[1]);assert.equal(res.puntos[2],res.puntos[3]);
      assert.equal(res.ganadores.length,res.empate?4:2);
    }
    A.avanzar(dt,[]);
    assert.deepEqual(R.resultado(A,plazas),res);
    assert(A.p.every(q=>Number.isFinite(q.x+q.y+q.puntos)));
    partidas++;
    if(res.empate)empates++;
  }
}
for(const n of [2,4]){
  const A=R.simular(n===2?'palas':'parejas',personas(n,0,false));
  const b=A.pelota;
  const lanzamiento=()=>Object.assign(b,{x:90,y:175,v:230,espera:0,vx:0,vy:1});
  const gol=()=>Object.assign(b,{x:16,y:175,v:230,espera:0,vx:0,vy:1});
  lanzamiento();b.x=A.p[0].pos;
  A.avanzar(dt,[]);
  assert(b.v>230&&b.v<=283&&b.vy<0,'Aceleración');
  Object.assign(b,{x:12,y:85,espera:0,vx:-1,vy:0});A.avanzar(dt,[]);
  assert(b.vx>0 && A.p.every(q=>q.puntos===7),'Rebote lateral');
  for(let i=0;i<7;i++){
    gol();A.avanzar(dt,[]);
    // El gol congela la pista un instante. El reloj también espera.
    const t=A.t;A.avanzar(dt,[]);assert.equal(A.t,t);
    for(let k=0;k<8&&!A.fin;k++)A.avanzar(dt,[]);
  }
  assert(A.fin&&A.p[0].puntos===0&&A.p[n-1].puntos===7);
}
const cuatro=R.simular('cuatro',personas(4,0,false));
Object.assign(cuatro.pelota,{x:12,y:24,vx:-1,vy:0,espera:0});cuatro.avanzar(dt,[]);
assert.equal(cuatro.p[2].puntos,6);
const A=R.simular('astros',personas(2,0,false));
const roca=A.piedras[0];
A.tiros.push({dueno:A.p[0],x:roca.x,y:roca.y,vx:0,vy:0});
A.avanzar(dt,[]);
assert.equal(A.p[0].puntos,1);
assert.equal(A.piedras.length,5);
assert.equal(A.piedras.filter(b=>b.t===8).length,2);
const gp={axes:[.08,-.08],buttons:[]};
assert.equal(R.entrada(gp).x,0);
gp.axes[0]=.6;assert(R.entrada(gp).x>.45&&R.entrada(gp).x<.75);
gp.buttons[14]={pressed:true};assert.equal(R.entrada(gp).x,-1);
gp.buttons[0]={pressed:true};assert(R.entrada(gp).a);
console.log(partidas+' rondas con CPU, '+empates+' empates, tres pistas de palas, división de rocas y mandos correctos.');
