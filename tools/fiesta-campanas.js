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
  const S={st:{},round:4,rounds:25,bi,pl:Array.from({length:n},()=>({lan:1,f:12})),
    mec:{feria:{agenda:{4:'guardian',5:'puesto',6:'deseo',7:'faroles'}}}};
  const f=S.mec.feria;
  G._fz=()=>S;
  const A={S,esc:v=>v,sfx:{},sleep(){},human:()=>true,act(){},hud(){},banner(){},
   addF(i,v){S.pl[i].f+=v;},ask(txt,botones){
    if(S.round===4){const j=botones.findIndex(x=>x.includes('fz-listo'));assert(j>=0);return j;}
    if(S.round===5)return 3;
    if(S.round===6)return 1;
    const nombre=txt.includes('Duerme')?'luna':txt.includes('Nada contra')?'carpa':'grulla';
    return botones.findIndex(x=>x.includes(nombre));
   }};
  await F.ronda(A);assert(f.victoria&&f.cadena===n);
  S.round++;await F.ronda(A);const p=S.pl.find(q=>q.feria);
  assert(p);assert.equal(F.usar(S,p,'dado',2)?.extra||0,pasos[1]);assert(!F.usar(S,p,'dado',2));
  S.round++;await F.ronda(A);assert(F.insignia(S,S.pl[f.estrella]).includes('ff-estrella'));
  S.round++;await F.ronda(A);assert(f.faroles.every(x=>x===f.tesoro));
  S.round++;assert(!F.insignia(S,S.pl[f.estrella]).includes('ff-estrella'));
 }
}
assert.equal(planes.size,10);assert.equal(piezas.size,10);
console.log('60 encuentros. Diez partituras, diez objetos, deseo y acertijo de los faroles.');
})().catch(e=>{console.error(e);process.exitCode=1;});
