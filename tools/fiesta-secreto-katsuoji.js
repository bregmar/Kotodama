// node tools/fiesta-secreto-katsuoji.js
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const G={FZ_BOARDS:[{id:'katsuoji'}],FZ_ITEMS:{dado2:{n:'Dado doble'}}};
for(const file of ['fiesta-mapa','fiesta-secreto-katsuoji','fiesta-secretos']){
  const codigo=fs.readFileSync(require.resolve('../'+file+'.js'),'utf8');
  new Function('K',codigo)({games:G});
}
const mapa=G.FZ_SECRETOS_MAPAS.katsuoji, motor=G.FZ_SECRETOS;
function partido(jugadores){
  const S={bi:0,round:2,rounds:25,mec:{},pl:Array.from({length:jugadores},()=>({items:[],f:5,pos:0})),
    nodes:Array.from({length:15},(_,j)=>({nx:[(j+1)%15]})),shrineAt:6};
  return {S,d:mapa.iniciar(S),i:0,p:S.pl[0],r:0,total:3,n:4};
}
{
  const v=partido(4),{S,d}=v;
  assert(!mapa.activar(S));
  motor.evento(S,'yasaka',2);
  assert(!mapa.activar(S));
  motor.evento(S,'katsuoji',2);
  assert(mapa.activar(S));
  const {opciones,auto}=mapa.plan(v);
  assert.equal(opciones.length,3);
  assert.equal(auto,1);
  assert.match(opciones[0].detalle,/Dado doble/);
  assert.match(opciones[1].detalle,/4 \+ 2 pasos/);
  for(let j=0;j<3;j++)assert(!mapa.resolver(v,2).pasos);
  assert.equal(d.caras,0);
  assert.equal(mapa.resolver(v,0).objeto,'dado2');
  assert.equal(mapa.resolver(v,0).fichas,2);
  assert.equal(d.caras,2);
  v.n=5;
  assert.equal(mapa.resolver(v,1).pasos,1);
  assert.equal(d.caras,3);
  v.i=1;v.p=S.pl[1];v.p.items=['lento','dado3','azar'];
  assert.equal(mapa.resolver(v,0).fichas,2);
  assert.equal(d.caras,5);
  v.p.items=[];S.round=S.rounds;
  assert.match(mapa.plan(v).opciones[0].detalle,/2 fichas/);
  const cierre=mapa.resolver(v,0);
  assert.equal(cierre.fichas,2);
  assert(cierre.cerrar);
  assert.equal(d.caras,7);
  assert.equal(mapa.resolver(v,0),undefined);
}
// Todas las mesas pueden abrir las siete caras si entran, incluso con
// tiradas de 1 punto. Los datos se copian como lo haría el guardado.
for(const total of [1,2,3])for(const plazas of [2,3,4])for(const n of [1,2,3,4,5,6,12,18]){
  const v=partido(plazas);
  let cierres=0;v.total=total;
  for(let turno=0;turno<plazas*total;turno++){
    v.i=turno%plazas;v.p=v.S.pl[v.i];v.r=Math.floor(turno/plazas);v.n=n;
    v.d=JSON.parse(JSON.stringify(v.d));
    const plan=mapa.plan(v);
    assert(plan.opciones[plan.auto]);
    const resultado=mapa.resolver(v,plan.auto);
    if(cierres){assert.equal(resultado,undefined);continue;}
    if(resultado.pasos)assert(resultado.pasos>0&&resultado.pasos<=3);
    assert(v.d.caras<=7);
    if(resultado.cerrar)cierres++;
  }
  assert.equal(cierres,1);
}
// Curvas válidas y pila de lienzo en equilibrio durante el barrido del
// pincel y la reverencia. No se requiere Canvas ni un navegador en CI.
const finitos=(...args)=>args.forEach(x=>{if(typeof x==='number')assert(Number.isFinite(x));});
let nivel=0,cuadros=0;
const g=new Proxy({save:()=>nivel++,restore:()=>assert(nivel-->0)},{
  get:(o,k)=>o[k]??((...args)=>{finitos(...args);return {addColorStop:finitos};})});
global.Path2D=class{constructor(d){assert(!/NaN|undefined/.test(d));}};
for(const op of [0,1,2]){
  const v=partido(3);
  v.d.caras=5;v.n=6;v.retrato=finitos;
  for(const fase of ['entrada','elegir','resolver']){
    if(fase==='elegir')v.plan=mapa.plan(v);
    if(fase==='resolver')v.resultado=mapa.resolver(v,op);
    for(let j=0;j<=22;j++){
      mapa.pintar(g,{...v,t:j/4,u:j/22,fase,op:fase==='resolver'?op:-1});
      assert.equal(nivel,0);cuadros++;
    }
  }
}
(async()=>{
  const {S}=partido(4);
  S.shrineAt=13;
  const A={S,human:()=>false,addF:(i,n)=>S.pl[i].f+=n,hud:()=>{}};
  motor.evento(S,'katsuoji',2);
  S.round=3;
  await motor.ronda(A);
  assert.equal(S.mec.secretos.total,3);
  for(let j=0;j<4;j++){
    assert.equal(await motor.turno(A,j,3,true),undefined);
    assert.equal((await motor.turno(A,j,3)).pasos,0);
    assert.deepEqual(S.pl[j].items,['dado2']);
    S.mec=JSON.parse(JSON.stringify(S.mec));
    assert.equal(await motor.turno(A,j,3),undefined);
  }
  assert.equal(S.mec.secretos.d.caras,4);
  S.round++;
  for(let j=0;j<3;j++)assert.equal((await motor.turno(A,j,3)).pasos,3);
  assert(S.mec.secretos.cerrado);
  assert.equal(await motor.turno(A,3,3),undefined);
  assert.equal(S.mec.secretos.d.caras,7);
  console.log('Katsuō-ji OK · 72 mesas de 2–4 jugadores, 7 caras, bolsa, ruta normal, guardado, '+cuadros+' cuadros');
})().catch(e=>{console.error(e);process.exitCode=1;});
