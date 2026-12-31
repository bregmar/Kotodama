// Usa los materiales reales del paquete de la tele. Con un segundo argumento
// deja los programas y modos en la carpeta que consume Exportar/sombras.sh.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]), salida=process.argv[3];
global.window=global;global.K={games:{}};global.localStorage={};
const leer=f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8');
require(path.join(dir,'three.js'));
const trad=vm.runInThisContext(leer('glsl')+'\nGLSL');
require(path.join(dir,'fiesta-minis-nubes.js'));
require(path.join(dir,'fiesta-zancada.js'));
const G=K.games,viajes=G.FZ_DESPLAZA;
const app=f=>fs.readFileSync(path.resolve(__dirname,'../App/Traducidos.'+f),'utf8');
const lib=app('metal'),usos=new Set(app('swift').split('"')[1].split(' '));
const cab=lib.slice(lib.indexOf('\n')+1,lib.indexOf('namespace s'));
function firma(s){
  // Mismo FNV-1a sobre UTF-8 que Sombras.firma en Swift.
  let h=0xcbf29ce484222325n;
  for(const b of Buffer.from(s))h=BigInt.asUintN(64,(h^BigInt(b))*0x100000001b3n);
  return h.toString(36);
}
const programas=new Map();
for(const id of Object.keys(viajes.perfiles)){
  viajes.soporte(id,1.4,false)?.traverse(o=>{
    const m=o.material;
    if(!m?.isShaderMaterial)return;
    const s=trad(m).src,h=firma(s),k=h+'-'+(m.blending===2?2:m.transparent?1:0);
    if(!programas.has(k))programas.set(k,{h,s,pj:new Set()});
    programas.get(k).pj.add(id);
  });
}
const vistos=new Set();
for(const [k,{h,s,pj}] of programas){
  for(const id of pj)vistos.add(id);
  if(salida){
    fs.writeFileSync(path.join(salida,h+'.metal'),s);
    fs.writeFileSync(path.join(salida,k+'.uso'),'');
  }else{
    // La cabecera y el cuerpo han de ser idénticos al traductor, no basta el nombre.
    const c=s.replace(/\/\/[^\n]*/g,'').replace(/[ \t]*\n[ \t]*/g,'\n').replace(/\n\s*\n+/g,'\n');
    assert(c.startsWith(cab),'Cambió la cabecera de los programas Metal');
    assert(lib.includes('namespace s'+h+' {\n'+c.slice(cab.length).trim()+'\n}'),k+' no está compilado');
    assert(usos.has(k),k+' no se prepara al inicio');
  }
  console.log(k,[...pj].join(', '));
}
for(const id of ['raijin','tengu','grulla','fenix','kitsune','ryu'])assert(vistos.has(id),id);
