// Una medición alta aislada no recorta la calidad.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('fiesta.js','utf8');
const localStorage={},tablero={},orden=[];
const medir=new Function('localStorage','return class {\n'+src.slice(src.indexOf('  aligerar(motivo)'),src.indexOf('  cerrarRetratos()'))+'}')(localStorage);
function ronda(st,r,g,t,sc=tablero){
  st.r.info.memory={geometries:g,textures:t};st.s=sc;
  st.margen({round:r,bi:3,board:tablero,pl:[{name:'PRIVADO'}]},'tablero');
}
const st=Object.assign(new medir(),{movil:true,r:{info:{},domElement:{width:800,height:600}},
  retiros:new Map(),lk:{reposo(){orden.push('soltar');}},cerrarRetratos(){orden.push('podio');},resize(){orden.push('ajuste');}});
ronda(st,1,250,76);ronda(st,2,365,100);ronda(st,3,250,78);
ronda(st,4,400,130,{});ronda(st,5,401,130);ronda(st,5,401,130);
assert(!st.ahorro);
for(let i=6;i<=25;i++)ronda(st,i,380,122);
assert(st.ahorro);assert.deepEqual(orden,['soltar','podio','ajuste']);
assert(!localStorage.kFzMargenUltimo.includes('PRIVADO'));
assert.equal(JSON.parse(localStorage.kFzMargenUltimo).historia.length,12);
console.log('25 rondas simuladas, sin recorte aislado, doble medición ni datos de jugadores');
