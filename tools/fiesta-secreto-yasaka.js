// node tools/fiesta-secreto-yasaka.js
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const G={FZ_BOARDS:[{id:'yasaka'}],FZ_PRECIO_SELLO:(s,i)=>i===1?18:19};
for(const file of ['fiesta-secreto-yasaka','fiesta-secretos']){
  const codigo=fs.readFileSync(require.resolve('../'+file+'.js'),'utf8');
  new Function('K',codigo)({games:G});
}
const mapa=G.FZ_SECRETOS_MAPAS.yasaka, motor=G.FZ_SECRETOS;
function partido(){
  const S={bi:0,round:2,rounds:25,mec:{},pl:[{f:18,c:{pj:'kitsune'}},{f:18,c:{pj:'neko'}}]};
  return {S,d:mapa.iniciar(S),i:0,p:S.pl[0],r:0,total:3,n:0,prev:4};
}
{
  const {S}=partido();
  assert(!mapa.activar(S));
  motor.evento(S,'katsuoji',1);
  motor.evento(S,'yasaka',2);
  motor.evento(S,'yasaka',2);
  assert(!mapa.activar(S));
  motor.evento(S,'yasaka',4);
  assert(mapa.activar(S));
}
let casos=0;
for(const giro of [true,false])for(let prev=1;prev<=18;prev++)for(const op of [0,1])for(const i of [0,1]){
  const v=partido();
  v.prev=prev;v.d.giro=giro;v.i=i;v.p=v.S.pl[i];
  const txt=JSON.stringify(v);
  const plan=mapa.plan(v);
  assert.equal(JSON.stringify(v),txt);
  assert.equal(plan.opciones.length,2);
  assert.match(plan.titulo,prev%2?/izquierda/:/derecha/);
  assert.match(plan.opciones[plan.auto].detalle,i===0?/fichas/:/pasos/);
  const desenlace=mapa.resolver(v,op);
  assert.equal(v.d.giro,op===1?!giro:giro);
  const lado=prev%2===0;
  const avanza=lado===v.d.giro;
  const n=avanza?desenlace.pasos:desenlace.fichas;
  assert(n>=1&&n<=3);
  assert.equal(n,avanza?(prev<=2?3:2):(prev>=5?3:2));
  const detalle=plan.opciones[op].detalle;
  assert(detalle.includes('+'+n+' '+(avanza?'pasos':'fichas')));
  assert.equal(+!!desenlace.pasos + +!!desenlace.fichas,1);
  casos++;
}
// Los 19 perfiles se pintan en las dos orientaciones. El cambio de
// palanca y de escenario no debe desbalancear transformaciones ni opacidad.
const perfiles='neko kitsune kappa ryu komaa komaun tengu inoshishi zumian raijin geisha buda fenix grulla monje tanuki samurai hakuryu kodama'.split(' ');
const finitos=(...args)=>args.forEach(x=>{if(typeof x==='number')assert(Number.isFinite(x));});
const pila=[];
let cuadros=0;
const g=new Proxy({globalAlpha:1,save(){pila.push(this.globalAlpha);},restore(){this.globalAlpha=pila.pop();}},{
  get:(o,k)=>o[k]??((...args)=>{finitos(...args);return {addColorStop:finitos};})});
global.Path2D=class{constructor(d){assert(!/NaN|undefined/.test(d));}};
for(const pj of perfiles)for(const prev of [3,12])for(const opcion of [0,1]){
  const v=partido();
  v.prev=prev;v.p.c.pj=pj;v.retrato=finitos;
  for(const fase of ['entrada','elegir','resolver']){
    if(fase==='elegir')v.plan=mapa.plan(v);
    if(fase==='resolver')v.resultado=mapa.resolver(v,opcion);
    for(const u of [0,.25,.46,.68,1]){
      mapa.pintar(g,{...v,t:4+u,u,fase,op:fase==='resolver'?opcion:-1});
      assert.equal(pila.length,0);assert.equal(g.globalAlpha,1);cuadros++;
    }
  }
}
(async()=>{
  const {S}=partido();
  const A={S,human:()=>false,addF:(i,n)=>S.pl[i].f+=n,hud:()=>{}};
  motor.evento(S,'yasaka',2);
  await motor.ronda(A);
  assert(!S.mec.secretos.desde);
  S.round=4;
  motor.recordar(S,0,1);motor.recordar(S,1,2);
  motor.evento(S,'yasaka',4);
  await motor.ronda(A);
  assert.equal(S.mec.secretos.total,3);
  assert.equal(await motor.turno(A,0,6),undefined);
  assert.equal((await motor.turno(A,0,0,true)).pasos,0);
  assert.equal(S.pl[0].f,20);
  motor.recordar(S,0,5);
  S.mec=JSON.parse(JSON.stringify(S.mec));
  assert.equal(await motor.turno(A,0,0,true),undefined);
  assert.equal(S.pl[0].f,20);
  assert.equal(S.mec.secretos.d.giro,true);
  assert.equal((await motor.turno(A,1,0,true)).pasos,3);
  S.round++;
  assert.equal((await motor.turno(A,0,0,true)).pasos,2);
  S.round=7;
  assert.equal(await motor.turno(A,1,0,true),undefined);
  console.log('Yasaka OK · '+casos+' premios, dos rugidos, giro persistente, una vez por ronda, '+perfiles.length+' siluetas, '+cuadros+' cuadros');
})().catch(e=>{console.error(e);process.exitCode=1;});
