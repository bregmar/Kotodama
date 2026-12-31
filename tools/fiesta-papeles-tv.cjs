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
 if(i<2){pasa(s,8.65);assert(s.ps[i].fuera)}
}
assert(s.reloj>6);
for(const demora of [0,.05,.18,.60,1,1.22]){
 const copia=JSON.parse(JSON.stringify(s));copia.evento=()=>{};copia.azar=Math.random;
 pasa(copia,demora);M.orientar(copia,2,0,1);M.accion(copia,2,true);pasa(copia,7.1);
 assert.equal(copia.win,Number(demora<.1||demora>1.15));
}
pasa(s,.40);M.orientar(s,2,0,1);M.accion(s,2,true);pasa(s,7);
assert.equal(s.win,0);
console.log('BIEN · Reparto privado en 15 configuraciones, aviso, caducidad, liberación, acusación final.');
// Ventana mínima con distintas fases entre el botón y el fotograma.
const fs=require('node:fs');
const fuente=fs.readFileSync(path.resolve(process.argv[2],'fiesta-eq-mascaras.js'),'utf8');
const ritmo=new Function(fuente.slice(fuente.indexOf('function ritmoTV'),fuente.indexOf('function rostro('))+';return ritmoTV;')();
const duracion=+fuente.match(/ritmoTV\(esta,(\.\d+)\)/)[1];
for(const hz of [30,60]){
 for(let offset=0;offset<100;offset++){
  const cierre=Array.from({length:hz},(_,i)=>ritmo((i+offset/100)/hz,duracion));
  const n=cierre.filter(x=>x===1).length;
  assert(hz===30?n>=3&&n<=4:n>=7&&n<=8);
  assert(cierre.every(x=>x>=0&&x<=1));
 }
}
assert(fuente.includes("k==='hakuryu'?'-frente489':'-luz'"));
console.log('BIEN · Guiño de 290 ms con 100 desfases a 30 y 60 Hz.');
