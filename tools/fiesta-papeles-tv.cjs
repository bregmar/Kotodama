const path=require('node:path'),assert=require('node:assert/strict');
global.window=global;global.K={games:{FZ_TEAM:{}}};
require(path.resolve(process.argv[2],'fiesta-eq-oni.js'));
const M=K.games.FZ_MASCARAS;
const jugar=(solo,humano)=>M.iniciar('guino',[0,1,2,3].map(i=>({kind:humano(i)?'human':'cpu',name:'J'+i})),[[0,1,2,3].filter(i=>i!==solo),[solo]]);
const pasa=(s,seg)=>{for(let i=0;i<Math.ceil(seg*60);i++)M.avanzar(s)};
for(let participantes=1;participantes<16;participantes++){
 const s=jugar(2,i=>participantes&(1<<i));
 for(const i of s.humanos){
  assert.equal(s.fase,'ojos');assert(!s.ver);assert.equal(s.humanos[s.turno],i);
  M.accion(s,i,true);assert(!s.ver);pasa(s,3.7);assert.equal(s.fase,'ojos');
  pasa(s,.34);assert.equal(s.fase,'papel');
  for(let k=0;k<4;k++)if(k!==i){M.accion(s,k,true);assert(!s.ver)}
  M.accion(s,i,true);assert(s.ver);pasa(s,.1);M.accion(s,i,false);
  assert(!s.ver);assert.equal(s.fase,'ocultar');pasa(s,1.69);
 }
 assert.equal(s.fase,'inicio');pasa(s,2.12);assert.equal(s.fase,'jugar');
}
const s=jugar(3,()=>true);
for(let i=0;i<4;i++){
 pasa(s,4.05);
 if(i%2===0){M.accion(s,i,true);pasa(s,5.1)}else pasa(s,10.1);
 assert.equal(s.fase,'ocultar');assert(!s.ver);pasa(s,1.7);
}
pasa(s,2.2);
for(let i=0;i<3;i++){
 M.orientar(s,3,i===0?-1:i===2?1:0,-(i===1));M.accion(s,3,true);
 if(i<2){pasa(s,4.23);assert(s.ps[i].fuera)}
}
assert.equal(s.reloj,1.75);pasa(s,1.2);M.orientar(s,2,0,1);M.accion(s,2,true);pasa(s,.65);
assert.equal(s.win,0);
console.log('BIEN · Reparto privado en 15 configuraciones, aviso, caducidad, liberación, acusación final.');
