const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const d=path.resolve(process.argv[2]),leer=f=>fs.readFileSync(path.join(d,f+'.js'),'utf8');
global.window=global;global.localStorage={};global.addEventListener=()=>{};
const s={fastCpu:true,pl:[{kind:'cpu'},{kind:'human'}]},G={_fz:()=>s};
global.K={games:G};
require(path.join(d,'fiesta-ritmo.js'));
assert.equal(G.FZ_RITMO.autoMs(),0);
assert.equal(G.FZ_RITMO.cpuK,.84);
s.pl.pop();assert.equal(G.FZ_RITMO.autoMs(),3400);
s.pl.push({kind:'human'});
const gp=leer('gamepad');
const boton=new Function('G','k','jefe','B','edge','c','pressed',gp.slice(gp.indexOf('    if (!G.FZ_CURM && !window.kPause?.paused && G.FZ_LECTURA'),gp.indexOf('    // Al volver de la práctica, la palanca')));
let n=0;
G.FZ_LECTURA.activa={click(){n++}};
for(const [k,j,ok] of [[0,1,1],[1,1,0],[1,1,1],[0,0,1]]){
 boton(G,k,()=>j,[],()=>ok,{});
}
assert.equal(n,2);
const f=leer('fiesta');
const reglas=new Function('G','S','feedB','sello',f.slice(f.indexOf('const rectaEN='),f.indexOf('await host(window.KFJ?.en?rectaEN:'))+'return rectaEN[1]');
for(const lago of [true,false])for(const galletas of [true,false]){
 const r=reglas({FZ_PASAJES:{espejo:()=>lago}},s,()=>galletas,()=>15);
 assert(!/casillas|rojas|quitan|Las spaces/.test(r));
 assert(r.includes(galletas?'crackers':'15 coins'));
 assert.equal(r.includes('mirror'),lago);
}
console.log('Turnos TV · cuatro variantes de la recta final y confirmación del mando principal.');
