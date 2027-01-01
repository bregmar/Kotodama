'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const leer=f=>fs.readFileSync(__dirname+'/../App/motor/'+f+'.js','utf8');
for(const activar of [false,true]){
  const inscritos=new Map(), lotes=[];
  let fin;
  const c=vm.createContext({nSuelta:l=>lotes.push(l),FinalizationRegistry:activar?class{
    constructor(f){fin=f}
    register(o,v,t){assert.equal(o,t);inscritos.set(o,v)}
    unregister(o){inscritos.delete(o)}
  }:undefined});
  vm.runInContext(leer('libera'),c);
  const R=c.LIBERA;
  for(let ronda=0;ronda<25;ronda++){
    const n=lotes.length;
    for(let i=0;i<5000;i++){const g={};R.mira(g,0,i);R.fin(g,0,i)}
    assert.equal(inscritos.size,0);
    R.cuadro();R.ya(2,86);R.cuadro();
    assert.equal(lotes.length,n);
    R.cuadro();assert.equal(lotes[n].length,10000);
    assert.equal(lotes[n][9999],4999);
    R.cuadro();assert.deepEqual([...lotes[n+1]],[2,86]);
  }
  const antes=lotes.length;
  R.ya(2,81);R.cuadro();
  R.reutiliza(81);R.ya(2,81);R.ya(2,81);R.ya(2,82);R.ya(1,82);
  R.cuadro();R.reutiliza(82);R.cuadro();
  assert.equal(lotes.length,antes);
  R.cuadro();assert.deepEqual([...lotes.at(-1)],[2,81,1,82]);
  if(!activar)continue;
  const d=leer('dibujo');
  vm.runInContext('var AHORA=1,CUA=1,NH=0,HUE=new Float32Array(4096*16),nInversas=()=>{};'+
    d.slice(d.indexOf('const HUL='),d.indexOf('const copiasDe='))+';globalThis.pose=huesos;',c);
  const m={elements:Array(16).fill(1)},o={skeleton:{bones:[{matrixWorld:m}],boneInverses:[m]},bindMatrix:m,bindMatrixInverse:m};
  c.pose(o);c.CUA++;c.pose(o);assert.equal(inscritos.size,1);
  fin(inscritos.get(o.skeleton));R.cuadro();R.cuadro();R.cuadro();
  assert.deepEqual([...lotes.at(-1)],[4,1]);
}
console.log('25 transiciones con y sin finalizadores. 250.000 bajas explícitas, descanso de tres cuadros y retiro de matrices.');
