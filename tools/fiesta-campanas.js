// Regresión de respuestas, turnos, compras y faroles con la implementación real.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const mapas='sensoji chureito katsuoji kinkakuji ginkakuji yasaka nara shibuya kasuga zojoji'.split(' ');
const G={FZ_BOARDS:mapas.map(id=>({id})),FZK:{ovl:()=>({remove(){}})},
 FZ_NOCHE:{abrir(){},ver(){},ficha:()=>['Guardián',0,0,'Reliquia'],cortejo(){}}};
new Function('K','localStorage',fs.readFileSync('fiesta-feria.js','utf8'))({games:G},{});
const F=G.FZ_FERIA;
const planes=new Set(),piezas=new Set();
(async()=>{
for(let bi=0;bi<10;bi++){
 const id=mapas[bi];
 const pasos=[1,2,3,4,5,6].map(n=>F.pieza({bi})[1](n));
 piezas.add(pasos.join('-'));
 assert(pasos.every(k=>k>=0&&k<=5));
 for(const n of [2,3,4])for(const lado of [false,true]){
  const plan=[0,1].map(k=>F.oleada(id,n,k,lado).notas);
  if(n===4&&!lado)planes.add(plan.flat().join(''));
  for(const notas of plan){
    assert(notas.includes(0)&&notas.some(Boolean));
    assert.equal(F.resolver(notas,notas).max,n);
    assert.equal(F.resolver(notas,notas.map(a=>(a+1)%3)).puntos,0);
  }
  for(const rio of [false,true]){
    const ritmo=F.rondaLuz(id,n,rio);
    assert.equal(ritmo.length,rio?2:3);
    for(const p of ritmo){
      assert.ok(p.ms>=1500&&p.ms*p.ancho*2>510);
      assert.deepEqual([0,.37,.5,.63,1].map(u=>F.medir(u,p.ancho)),[0,1,2,1,0]);
    }
  }
  const S={st:{},round:4,rounds:25,bi,pl:Array.from({length:n},()=>({lan:1,f:12})),
    mec:{feria:{agenda:{4:'guardian',5:'puesto',6:'deseo',7:'faroles'}}}};
  const f=S.mec.feria;
  G._fz=()=>S;
  const A={S,esc:v=>v,sfx:{},sleep(){},human:()=>true,act(){},hud(){},banner(){},
   addF(i,v){S.pl[i].f+=v;},ask(){assert.fail('La feria ya no hace preguntas');}};
  await F.ronda(A);assert(f.victoria&&f.perfecto&&f.cadena===n);
  S.round++;await F.ronda(A);assert(S.pl.every(q=>!q.feria),'El bazar guardado se salta');
  const p=S.pl[0];p.feria={r:S.round,k:3};assert.equal(F.usar(S,p,'dado',2)?.extra||0,pasos[1]);assert(!F.usar(S,p,'dado',2));
  S.round++;await F.ronda(A);assert.equal(f.estrella,undefined,'El deseo guardado se salta');
  S.round++;await F.ronda(A);assert(f.faroles.every(x=>x===f.tesoro));
 }
}
assert.equal(planes.size,10);assert.equal(piezas.size,10);
console.log('60 encuentros. Diez partituras, diez objetos y pulsos de los faroles.');
})().catch(e=>{console.error(e);process.exitCode=1;});
