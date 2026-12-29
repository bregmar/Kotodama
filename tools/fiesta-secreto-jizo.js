// node tools/fiesta-secreto-jizo.js
'use strict';
const assert=require('node:assert/strict');
global.K={games:{FZ_BOARDS:[{id:'zojoji'}]}};
require('../fiesta-secreto-jizo.js');
require('../fiesta-secretos.js');
const {FZ_SECRETOS_MAPAS:{zojoji:M},FZ_SECRETOS:viajes}=K.games;
const S={bi:0,round:6,rounds:10,st:{},mec:{hat:{3:0,12:0}},
  pl:[0,1,2,3].map(()=>({f:7,items:[]}))};
assert.equal(M.activar(S),false);
S.mec.hat[12]=2;S.mec.hat[19]=null;
assert.equal(M.activar(S),false);
S.mec.hat[19]=0;
assert.equal(M.activar(S),true);
// Todas las secuencias de cuatro jugadores durante las tres rondas.
// Una bufanda ilumina una escama. Su impulso dura hasta la próxima salida.
for(let caso=0;caso<4096;caso++){
  let d=M.iniciar(S);
  const bufandas=[0,0,0,0],bonus=[false,false,false,false],tejido=[];
  for(let k=0;k<12;k++){
    const i=k%4,r=Math.floor(k/4),op=(caso>>k)&1;
    const v={S,d,p:S.pl[i],i,r,n:1+k,total:3,ultimo:k===11};
    const plan=M.plan(v),resultado=M.resolver(v,op);
    if(op){
      assert.equal(resultado.fichas,bufandas[i]?3:2);
      assert(!resultado.pasos&&!resultado.objeto);
      assert(plan.opciones[1].detalle.includes(resultado.fichas+' fichas'));
      bufandas[i]++;tejido.push(i);bonus[i]=true;
    }else{
      assert.equal(resultado.pasos,bonus[i]?3:2);
      assert(!resultado.fichas&&!resultado.objeto);
      assert(plan.opciones[0].detalle.includes(v.n+' + '+resultado.pasos));
      bonus[i]=false;
    }
    assert.equal(resultado.texto.includes('vuelo'),k===11);
    if(i===3)d=JSON.parse(JSON.stringify(d));
  }
  assert.deepEqual(d.escamas,tejido);assert.deepEqual(d.entregas,bufandas);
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
  const A={S,human:()=>false,hud(){},addF(i,n){S.pl[i].f+=n;}};
  await viajes.ronda(A);
  for(let r=0;r<3;r++){
    await viajes.ronda(A);
    for(let i=0;i<4;i++){
      const res=await viajes.turno(A,i,4);
      assert.equal(res.sustituye,false);
      assert.equal(res.pasos,[0,3,2][r]);
      S.mec=JSON.parse(JSON.stringify(S.mec));
      assert.equal(await viajes.turno(A,i,4),undefined);
      assert.equal(S.pl[i].f,9);
    }
    S.round++;
  }
  await viajes.ronda(A);
  assert.equal(await viajes.turno(A,0,1),undefined);
  assert.equal(S.mec.secretos.d.escamas.length,4);
  console.log('Zōjō-ji correcto. 4096 secuencias, 49152 elecciones y 12 turnos reanudados.');
}
validar().catch(e=>{console.error(e);process.exitCode=1;});
