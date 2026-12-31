// Reproducir la combinación de relieve y transparencia que usa el pedido
// de Kaiten Sushi. El lienzo simulado solo evita pintar la textura en Node.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]), salida=process.argv[3];
const leer=f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8');
global.window=global;
global.K={games:{}};
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>ctx)});
global.document={getElementById:()=>true,createElement:()=>({getContext:()=>ctx})};
require(path.join(dir,'three.js'));
require(path.join(dir,'fiesta-vs-props.js'));
const trad=vm.runInThisContext(leer('glsl')+'\nGLSL');
const est=vm.runInThisContext(leer('estandar')+'\nESTANDAR');
const fantasma=leer('fiesta-minis-vs').match(/^const ghostOf = .*$/m);
assert(fantasma);
const ghostOf=vm.runInThisContext(fantasma[0]+'\nghostOf');
const pedido=ghostOf(K.games.FZ_VSP.sushi(0));
const arroz=pedido.children.find(o=>o.material?.bumpMap);
assert(arroz && arroz.material.transparent && arroz.material.map);
const src=trad(est(arroz.material,arroz)).src;
let h=0xcbf29ce484222325n;
for(const b of Buffer.from(src))h=BigInt.asUintN(64,(h^BigInt(b))*0x100000001b3n);
const id=h.toString(36),k=id+'-1';
if(salida){
  fs.writeFileSync(path.join(salida,id+'.metal'),src);
  fs.writeFileSync(path.join(salida,k+'.uso'),'');
}else{
  const app=f=>fs.readFileSync(path.resolve(__dirname,'../App/Traducidos.'+f),'utf8');
  const lib=app('metal'),usos=app('swift').split('"')[1].split(' ');
  const cab=lib.slice(lib.indexOf('\n')+1,lib.indexOf('namespace s'));
  const c=src.replace(/\/\/[^\n]*/g,'').replace(/[ \t]*\n[ \t]*/g,'\n').replace(/\n\s*\n+/g,'\n');
  assert(c.startsWith(cab) && lib.includes('namespace s'+id+' {\n'+c.slice(cab.length).trim()+'\n}'),id+' falta en Metal');
  assert(usos.includes(k),k+' sin preparar');
}
console.log(k,'pedido de Kaiten Sushi');
