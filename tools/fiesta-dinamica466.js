// node tools/fiesta-dinamica466.js
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const codigo=fs.readFileSync(require.resolve('../voces.js'),'utf8');
const storage={},K={};
new Function('K','window','localStorage','document',codigo.replace('K.VOZ = {',
 'K.ensayo={dinamica,nivelAlCortar,intencion}; K.VOZ = {'))(K,{},storage,{});
const {dinamica,nivelAlCortar,intencion}=K.ensayo;
const inf={puntos:Array.from({length:13},(_,j)=>j/12),paso:1/12,end:1,acentoVocal:{ancla:.42}};
const env={levels:Array(13).fill(1),aire:Array(13).fill(0),tonica:Array(13).fill(144),hz:12,inicio:0};
env.aire[4]=255;env.levels[7]=0;
const firmas=new Set();
for(const k of Object.keys(intencion)){
  for(const e of ['gana','pierde','turno','visita','enojo']){
    const c=dinamica(k,e,env,inf);
    if(e==='turno')firmas.add(c.tramos.join());
    for(const j of [0,4,7,12])assert.equal(c.tramos[j],1);
    for(let j=0;j<=300;j++){
      const x=nivelAlCortar(c,j/300);
      assert(x>=.689&&x<=1.083);
    }
    for(let j=1;j<12;j++)assert(Math.abs(nivelAlCortar(c,j/12)-c.tramos[j])<1e-10);
  }
  assert(dinamica(k,'gana',env,inf).tramos[10]>dinamica(k,'pierde',env,inf).tramos[10]);
}
assert.equal(firmas.size,Object.keys(intencion).length);
storage.kFzDiccion='0';
assert.equal(dinamica('neko','gana',env,inf),undefined);
console.log(firmas.size+' perfiles, cinco emociones, aire, pausas y corte de voz correctos.');
