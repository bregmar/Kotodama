// node tools/fiesta-retos451.js
// Prueba las funciones que se cargan en la partida, sin copiar los algoritmos.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const leer = nombre => fs.readFileSync(require.resolve('../fiesta-'+nombre+'.js'),'utf8');
const M=leer('minis3'), P=leer('minis-premio'), Y=leer('solo-yabusame');
const sacar=(texto,desde,hasta,retorno,contexto={})=>{
  const a=texto.indexOf(desde), b=texto.indexOf(hasta,a);
  assert(a>=0 && b>a,desde+' sin definición');
  return vm.runInNewContext(texto.slice(a,b)+'\n'+retorno,contexto);
};
let seed=924;
const azar=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const cerca=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' / '+b);

// Kendo. Los dos cronómetros usan la misma escala, sin dar ventaja a la CPU por un fotograma.
for (const pace of [.8,1]) {
  let t=100;
  const reloj=sacar(M,'const relojDuelo =','const cierre =','relojDuelo({pace:1})',{performance:{now:()=>t}});
  const marcar=sacar(M,'const t=sim/','times.forEach((when','t',
    {st:{pace},sim:.302*pace,reloj,plano(){}});
  cerca(marcar,.302); t+=12; cerca(reloj.leer(),.314);
  t+=400; cerca(reloj.leer(),.352);
}
// Karuta. No se repite una palabra dentro de la partida, ni cambia el mazo para el siguiente duelo.
const {KARUTA,repartirKaruta}=sacar(M,'const KARUTA =','DUEL.karuta =','({KARUTA,repartirKaruta})');
const mazo=JSON.stringify(KARUTA);
for(let i=0;i<100;i++){
  const mano=repartirKaruta(KARUTA,azar);
  assert.equal(new Set(mano.slice(0,12).map(c=>c[0])).size,12);
  assert.equal(JSON.stringify(KARUTA),mazo);
}
// Shateki. La recarga se decide en el instante del tiro: centro, lateral o al vacío.
for(const [x,espera] of [[.04,.18],[.33,.32],[.54,.57]]){
  const ctx={items:[{userData:{},visible:true,position:{x,y:0}}],aim:{position:{x:0,y:0}}};
  ctx.target=sacar(M,'const target = () => {\n      let best = null, dist = .46','// Dos carriles','target',ctx);
  ctx.centro=sacar(M,'const centro = o => Math.hypot','const entradas =','centro',ctx);
  assert.equal(sacar(M,'const blanco=target(), pleno=','C.tone(520,0,.06','cool',ctx),espera);
}
// Kingyo. Peces en ambos sentidos y viraje tangente sin saltos al cruzar el origen angular.
const nadar=sacar(M,'const nadarKingyo','// SOLO 2)','nadarKingyo');
for(const s of [-1.1,.5]) {
  let x,z;
  const o={s,a:5.9,desfase:.2,r:1.12,f:{position:{set:(a,_,c)=>{x=a;z=c;}},rotation:{}}};
  nadar(o,0);
  for(let n=0;n<800;n++){
    const a=x, b=z;
    nadar(o,1/60);
    assert(Math.abs(o.r-Math.hypot(x,z))<=.21001);
    const dy=o.f.rotation.y;
    assert((Math.cos(dy)*(x-a)-Math.sin(dy)*(z-b))/Math.hypot(x-a,z-b)>.999);
  }
}
// Takoyaki. Nueve huecos diferentes. Cada paso entre filas es contiguo.
const {plancha,puntoTako}=sacar(M,'const plancha = [','// SOLO 3)','({plancha,puntoTako})');
assert.equal(new Set(plancha).size,9);
for(let i=1;i<9;i++) assert([1,3].includes(Math.abs(plancha[i]-plancha[i-1])));
assert.deepEqual([.44,.45,.79,.8].map(puntoTako),['cruda','lista','lista','quemada']);
// Kakigori. La previsión de cuánto hielo queda respeta la base, también al rozarla por la izquierda.
const corte=sacar(M,'const corteHielo','// SOLO 4)','corteHielo');
for(let n=0;n<9;n++) for(const w of [.081,.3,1.4,2.3]) {
  const b={x:1,w};
  assert(corte(1,b,n).pleno);
  for(const d of [0,.03,.2,.7,1.8,3]){
    const a=corte(1+d,b,n);
    cerca(a.queda,corte(1-d,b,n).queda); assert(a.queda>=0 && a.queda<=w);
    if(a.pleno) cerca(a.queda,w);
  }
}
// Suzu. Misma velocidad final a tres frecuencias y frenado de recuperación.
const suzu=sacar(P,'const pasoSuzu','SOLO.suzu =','pasoSuzu');
let medida;
for(const hz of [30,60,120]) {
  let v=2.44;
  for(let t=0;t<hz;t++)v=suzu(v,4,false,1/hz);
  if(medida)cerca(v,medida);
  medida=v; assert(v>3 && suzu(v,4,true,1/hz)<v);
}
// Temizu. Dejar pasar una estación tres veces no obliga a esperar una vuelta completa.
// Se puede volver a pulsar y encadenar los 18 pasos a tres frecuencias diferentes.
for(const hz of [30,60,120]) {
  const ctx={st:{},ST:[0,1,2,3].map(x=>({x,y:x})),path:0,laps:0,spd:.72,volver:false,
    repetir:false,want:0,taken:-1,ok:0,repetido:-1,busy:false};
  const tramo=sacar(P,'const SEQ = [0,1,0,2,0,3]','// La siguiente estación','({at,SEQ})',ctx);
  ctx.at=tramo.at; ctx.near=()=>ctx.at(ctx.path)[2];
  ctx.rutaTemizu=sacar(P,'const rutaTemizu','SOLO.temizu =','rutaTemizu');
  ctx.avanzar=sacar(P,'const avanzar = dt => {','const off = X().pads','avanzar',ctx);
  const ruta=P.slice(P.indexOf('if (!busy) path = avanzar(dt);'),P.indexOf('const [x,y]=at(path);'));
  const paso=vm.runInNewContext('(dt)=>{'+ruta+'}',ctx);
  for(let i=0;i<18;i++) {
    let pasadas=0;
    for(let j=0;j<6*hz;j++){
      const antes=ctx.volver;
      paso(1/hz);
      assert(ctx.path<=i+.281);
      if(!antes && ctx.volver)pasadas++;
      if(pasadas>=3 && ctx.near()===ctx.want && ctx.taken!==Math.round(ctx.path))break;
    }
    assert(pasadas>=3); assert.equal(ctx.near(),ctx.want); assert.notEqual(ctx.taken,Math.round(ctx.path));
    ctx.taken=Math.round(ctx.path);
    ctx.ok++; ctx.want=tramo.SEQ[ctx.ok%6]; ctx.laps=Math.floor(ctx.ok/6);
    ctx.repetir=ctx.volver=false;
  }
}
// Mochimaki. Primera tanda segura, luego una trampa aislada y una moneda por lote.
const {sorteoMochi,aposentoMochi}=sacar(P,'const sorteoMochi','SOLO.mochimaki =','({sorteoMochi,aposentoMochi})');
for(let n=0;n<150;n++) {
  const lote=sorteoMochi(n,azar);
  assert.equal(lote.filter(x=>x==='gold').length,1);
  assert.equal(lote.filter(x=>x==='spark').length,n<4?0:1);
  if(n>=4)assert([1,2,3].includes(lote.indexOf('spark')));
}
for(let i=0;i<=4;i++)for(let tl=0;tl<=4;tl++){
  const l=aposentoMochi(i,{kind:'spark',tl:i},{tl});
  assert(l>=0 && l<=4 && l!==i && Math.abs(l-i)===1);
}
// Toro. El río solo ralentiza los virajes dobles y retorna suavemente al pasar bajo el torii.
const rio=sacar(P,'const ritmoRio','SOLO.toro =','ritmoRio');
for(let giro=1;giro<=2;giro++){
  const o=[{kind:'torii',z:-22,giro}];
  cerca(rio(o,-17),giro===1?1:.69);
  for(const z of [-22,-12,0]) cerca(rio(o,z),1);
  o[0].done=true; cerca(rio(o,-17),1);
}
// Grulla. Sin triples y sin repetir ninguna dirección en la primera hoja.
const papel=sacar(P,'const patronOrigami','SOLO.grulla =','patronOrigami');
for(let n=0;n<100;n++)[3,4,4,5,6].forEach((l,r)=>{
  const s=papel(r,l,azar); assert.equal(s.length,l);
  if(!r) assert.equal(new Set(s).size,3);
  s.forEach((d,j)=>{assert(d>=0 && d<=3); if(j>=2)assert(d!==s[j-1] || d!==s[j-2]);});
});
// Bonsái. Tocar un tallo inclinado, sus extremos o una flor de longitud cero.
const poda=sacar(P,'const distanciaBonsai','SOLO.bonsai =','distanciaBonsai');
const a={x:10,y:20},b={x:40,y:60};
cerca(poda(25,40,a,b),0); cerca(poda(43,64,a,b),5); cerca(poda(13,24,a,a),5);
// Yabusame. La punta de flecha queda dentro de la zona señalada en ambos lados de cada diana.
const tiro=sacar(Y,'const punteriaYabusame','SOLO.yabusame =','punteriaYabusame');
for(const s of [.66,.76,.9,1]) for(let k=-110;k<=110;k++){
  const d=k/100, t=tiro(s,d), p=Math.abs(t.contacto);
  assert.equal(t.perfecto,p<=.45*s*17/128+1e-10);
  assert.equal(t.dentro,p<=.45*s);
  assert.equal(Math.sign(t.contacto),Math.sign(d));
}
console.log('13 juegos verificados. Relojes, controles, rutas, impactos, dificultad y señales.');
