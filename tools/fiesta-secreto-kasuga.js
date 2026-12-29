// node tools/fiesta-secreto-kasuga.js
'use strict';
const assert=require('node:assert/strict');
global.K={games:{FZ_BOARDS:[{id:'kasuga'}],FZ_ITEMS:{dado2:{}}}};
require('../fiesta-secreto-kasuga.js');
require('../fiesta-secretos.js');
const {FZ_SECRETOS_MAPAS:{kasuga:M},FZ_SECRETOS:viajes}=K.games;
function partida(){
  return {round:3,rounds:15,bi:0,st:{},mec:{lit:{3:0,21:0}},
    pl:[0,1,2,3].map(()=>({items:[],f:8}))};
}
const S=partida();
assert.equal(M.activar(S),false);
S.mec.lit[3]=1;S.mec.lit[18]=null;
assert.equal(M.activar(S),false);
S.mec.lit[18]=0;
assert.equal(M.activar(S),true);
for(let n=1;n<=18;n++){
  const d=M.iniciar(S);
  const v={S,d,p:S.pl[0],i:0,n,total:3,r:0};
  const plan=M.plan(v);
  const a=M.resolver(v,0);
  assert.equal(a.pasos,n<=2?3:2);
  assert(!a.objeto&&!a.fichas);
  assert(plan.opciones[0].detalle.includes(n+' + '+a.pasos));
  assert.match(plan.opciones[1].detalle,/dado doble/);
  assert.equal(M.resolver(v,1).objeto,'dado2');
  const guardado=JSON.parse(JSON.stringify(v));
  assert.equal(M.resolver(guardado,1).fichas,2);
  assert.equal(M.resolver({...guardado,i:1,p:S.pl[1]},1).objeto,'dado2');
  const sinBolsa={...v,d:M.iniciar(S),p:{items:['azar','azar','dado2'],f:4}};
  assert.match(M.plan(sinBolsa).opciones[1].detalle,/Bolsa llena/);
  assert.equal(M.resolver(sinBolsa,1).fichas,2);
  const final={...v,d:M.iniciar(S),S:{...S,round:S.rounds}};
  assert.equal(M.resolver(final,1).fichas,3);
}
// Comprobar también los caminos de dibujo en ambos tamaños. El simulador
// sólo comprueba los comandos, las imágenes se verifican en Chromium.
function lienzo(w){
  const c={width:w,height:w*9/16};
  let profundidad=0;
  const num=(...args)=>{if(args.some(x=>typeof x==='number'&&!Number.isFinite(x)))throw Error('Coordenada no válida');};
  const ctx=new Proxy({canvas:c,save(){profundidad++;},restore(){profundidad--;},
    createLinearGradient(){return {addColorStop:num};},createRadialGradient(){return {addColorStop:num};},
    roundRect:w===624?null:num
  },{get:(o,k)=>k in o?o[k]:num});
  c.getContext=()=>ctx;
  c.equilibrado=()=>assert.equal(profundidad,0);
  return c;
}
function pintar(){
  for(const w of [960,624]){
    const canvas=lienzo(w),capas=[];
    global.document={createElement(){const f=lienzo(w);capas.push(f);return f;}};
    const d=M.iniciar(S);
    const v={S,d,i:0,p:S.pl[0],t:2.4,n:2,total:3,r:0,ultimo:false,retrato(){}};
    const dibuja=()=>{
      for(const u of [0,.23,.47,.61,.79,1]){
        M.pintar(canvas.getContext(),{...v,u});
        canvas.equilibrado();
      }
    };
    v.fase='entrada';v.op=-1;dibuja();
    for(let r=0;r<3;r++){
      v.r=r;v.ultimo=r===2;v.op=-1;v.fase='elegir';dibuja();
      v.op=r===1?0:1;v.resultado=M.resolver(v,v.op);v.fase='resolver';dibuja();
    }
    assert.equal(capas.length,1);
    capas[0].equilibrado();assert.equal(capas[0].width,w);
    M.soltar(canvas);M.soltar(canvas);
    assert.equal(capas[0].width,1);assert.equal(capas[0].height,1);
    delete global.document;
  }
}
pintar();
async function validar(){
  // Una única elección por turno, incluso si se vuelve a cargar el tablero.
  for(const total of [1,2,3]){
    const s=partida();s.rounds=s.round+total-1;
    const A={S:s,human:()=>false,hud(){},addF(i,f){s.pl[i].f+=f;}};
    await viajes.ronda(A);
    assert(!s.mec.secretos?.desde);
    s.mec.lit[9]=0;
    await viajes.ronda(A);
    assert.equal(s.mec.secretos.total,total);
    for(let r=0;r<total;r++){
      await viajes.ronda(A);
      for(let i=0;i<s.pl.length;i++){
        const efecto=await viajes.turno(A,i,2);
        assert.equal(efecto.sustituye,false);
        assert.equal(efecto.pasos,r||total===1?3:0);
        const guardado=JSON.stringify(s.mec);
        s.mec=JSON.parse(guardado);
        assert.equal(await viajes.turno(A,i,2),undefined);
        assert.equal(JSON.stringify(s.mec),guardado);
        assert.equal(s.pl[i].items.length,total===1?0:1);
      }
      s.round++;
    }
    assert.equal(await viajes.turno(A,0,3),undefined);
  }
  console.log('Kasuga correcto. Tres faroles distintos, 18 tiradas, mochila, último turno y guardado en 24 turnos.');
}
validar().catch(e=>{console.error(e);process.exitCode=1;});
