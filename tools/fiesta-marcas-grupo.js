// node tools/fiesta-marcas-grupo.js
'use strict';
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync('fiesta-resultados.js','utf8');
const marca=new Function(src.slice(src.indexOf('const marcaGrupo ='),src.indexOf('const show = ({ rows'))+'return marcaGrupo')();
const pruebas={
  impulso:[2770,'26,11 s'],arbol:[217012,'Rama 22'],buda:[-25.63999,'25,640 s'],caballitos:[-14912,'14,912 s'],
  carritos:[82855,'17,145 s'],zabuton:[99,'Último cojín'],shinkansen:[1799.14,'18 pts'],
  pesca:[19.419,'2 koi'],daruma:[87,'87 toques'],sumo:[109,'1 victoria'],
  kasa:[11603,'3 aciertos'],sensu:[63,'6 abanicos'],temizu:[93,'9 pts'],cucharon:[32,'3 rituales'],
  bola:[-74960,'25,040 s'],matcha:[8230,'82,3 / 100'],campana:[63,'6 gongs'],
  hanabi:[0,'¡Exacto!'],memoria:[104,'Serie 4'],kendama:[12006,'12 pts'],
  toriicielo:[25160603,'25 pts'],ojos:[65.5,'65 pts'],zen:[27,'27 zonas'],taru:[270608,'27 pts'],
  yukigassen:[38,'12 pts'],kusudama:[null,'A salvo']
};
for(const id of 'pulso patio shuriken filo farolhumo gomi kane omikuji onsen tako taiko incienso linternas yukidaruma somen nubes pachinko'.split(' ')) pruebas[id]=[13,'13 pts'];
assert.equal(Object.keys(pruebas).length,43);
for (const [id,[v,texto]] of Object.entries(pruebas)) {
  const lista=Object.assign([1,0],{sc:[v,v],marcas:['26,11 s','26,11 s'],aciertos:[3,3],impactos:[12,12]});
  assert.equal(marca(id,lista,0),texto,id);
  assert.equal(marca(id,lista,1),id==='kusudama'?'Ronda 1':texto,id);
  assert.equal(marca(id,null,1),'');
  assert.equal(marca(id,lista,2),'');
}
assert.equal(marca('desconocido',Object.assign([0],{sc:[99]}),0),'');
console.log('43 modalidades de grupo con plazas, empates y valores ausentes verificados.');
