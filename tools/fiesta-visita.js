// node tools/fiesta-visita.js · Probar el mismo enganche usado al aterrizar.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const leer=k=>fs.readFileSync(require.resolve('../'+k+'.js'),'utf8');
let t=0, habla=false, ox=false, inactivo=false;
const frases=[], citas=[];
const st={s:{}}, S={st,board:st.s,pl:['neko','hakuryu','tanuki'].map(pj=>({pos:5,c:{pj}}))};
const G={_fz:()=>inactivo?null:S};
const K={games:G,sfx:{on:true}};
const ctx={K,window:{kPause:{}},document:{},localStorage:{},performance:{now:()=>t}};
vm.runInNewContext(leer('voces').replace('  const takes =','  K.visitas=visitas; const takes ='),ctx);
assert.equal(Object.keys(K.visitas).length,18);
for(const pj of K.VOZ.PJS){
  const lista=K.visitas[pj];
  assert(lista.length>=2);
  assert.equal(new Set(lista).size,lista.length);
  for(const toma of lista)assert.match(toma,/^(feliz|wow|festeja)[123]$/);
}
vm.runInNewContext(leer('fiesta-oido'),ctx);
K.VOZ.visita=(k,otro,responde,sigue)=>{frases.push([k,otro,responde]);citas.push(sigue)};
K.VOZ.hablando=()=>habla;
K.VOZ.off=()=>ox;
const turno=()=>{t+=2700;G.FZ_OIDO.encuentro(S,0,1)};
turno();G.FZ_OIDO.encuentro(S,0,1);turno();
assert.deepEqual(frases,[['neko','hakuryu',false],['hakuryu','neko',true]]);
for(const [obj,campo,valor] of [[st,'dead',true],[S,'test',true],[ctx.document,'hidden',true],
  [ctx.window.kPause,'paused',true],[K.sfx,'on',false],[S.pl[1],'pos',2],
  [G,'FZ_CURM',{}],[st,'render2',true],[st,'s',{}]]) {
  const antes=obj[campo];obj[campo]=valor;
  turno();assert(!citas[0]());obj[campo]=antes;assert(citas[0]());
}
habla=true;turno();habla=false;ox=true;turno();ox=false;inactivo=true;turno();inactivo=false;
assert.equal(frases.length,2);
G.FZ_OIDO.encuentro(S,2,1);
assert.deepEqual(frases.at(-1),['hakuryu','tanuki',true]);
console.log('18 voces con tomas alternas, pausa, salida, silencio, prioridades y vecino sin banco.');
