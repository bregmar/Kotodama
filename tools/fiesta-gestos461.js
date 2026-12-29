// node tools/fiesta-gestos461.js
// Recorrer el plano y la emoción completa, incluidos el segundo acento
// de cada actor y el diálogo de gestos anterior a una revancha.
'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict');
const fuente=fs.readFileSync('fiesta-resultados.js','utf8');
const K={games:{}};
const api=new Function('K','window','Math',fuente.replace('G.FZ_RES = { show',
  'K.api={retos,pulsoReto,compasFinal,divisa,abanicoFinal,lazosEquipo};G.FZ_RES = { show')+'\nreturn K.api;')(K,{},
  Object.assign(Object.create(Math),{random(){throw Error('Azar de la partida');}}));
const ids=Object.keys(api.retos);
assert.equal(ids.length,19);
const medidos=['peso','giro','ladeo','cabeza','brazo','antebrazo','mano','palma','segundo'];
const tomas=[...medidos,'orbita','tilt','luz'];
const ctx=new Proxy({globalAlpha:1},{get:(o,n)=>n in o?o[n]:(...a)=>{
  for(const v of a)if(typeof v==='number')assert(Number.isFinite(v),String(n));
}});
let cuadros=0;
for(const pj of ids){
  const perfil=api.retos[pj];
  for(const d of [-1,1]){
    const firmas=new Set();
    for(const resultado of ['gana','animo','empate','remontada','saluda']){
      let movimiento;
      for(const hz of [30,60,120]){
        const f={u:{pj},papel:{perfil,d,voz:{}},sentido:d,
          gesto:['empate','remontada'].includes(resultado)?'gana':resultado,
          igual:resultado==='empate',vuelve:resultado==='remontada'};
        const serie=[];
        let previa;
        for(let k=0;k<=3.2*hz;k++){
          const t=k/hz,r=f.papel;
          api.compasFinal(f,t);
          const valores=tomas.map(clave=>r[clave]).concat(Object.values(r.voz));
          assert(valores.every(Number.isFinite),pj);
          assert(Math.abs(r.orbita)<.18 && Math.abs(r.tilt)<.14);
          assert(Math.abs(r.ladeo)<.11 && Math.abs(r.cabeza)<.19);
          assert(Math.abs(r.palma)<.08 && r.mano<=.26);
          if(resultado==='animo')assert.equal(r.voz.cierre,0);
          if(resultado==='empate')assert(r.voz.ojos*d>=0);
          if(previa)for(let i=0;i<valores.length;i++)
            assert(Math.abs(valores[i]-previa[i])<7.5/hz,pj+' '+resultado+' '+i);
          if(k%(hz/30)===0)serie.push(valores);
          if(hz===30)api.abanicoFinal(ctx,352,f,t);
          previa=valores;
          cuadros++;
        }
        assert(previa.every(v=>Math.abs(v)<.000001));
        if(movimiento)assert.deepEqual(serie,movimiento);
        else movimiento=serie;
      }
      firmas.add(JSON.stringify(movimiento));
    }
    assert.equal(firmas.size,5,pj+' debe interpretar cinco desenlaces distintos');
    const historia=new Set();
    for(const cruces of [0,2,5]){
      const f={perfil,d,voz:{},u:{pj},n:1,j:0,duelo:true,rival:cruces>=2,
        cruces,contrario:'neko',aliados:cruces>2,saldo:d*2};
      const secuencia=[];
      for(let i=0;i<=81;i++){
        api.pulsoReto(f,i/30,false);
        if(f.rival)api.divisa(ctx,352,f,i/30);
        const estado=medidos.map(k=>f[k]).concat(Object.values(f.voz));
        assert(estado.every(Number.isFinite));
        secuencia.push(estado);
        cuadros++;
      }
      historia.add(JSON.stringify(secuencia));
    }
    assert.equal(historia.size,3);
  }
}
for(const eco of [true,false])for(const junto of [true,false])
  for(let i=0;i<43;i++)api.lazosEquipo(ctx,i/30,[{u:{pj:'neko'}},{u:{pj:'tengu'}}],eco,junto);
console.log(ids.length+' perfiles, cinco finales, tres historiales, '+cuadros+' cuadros en ambos lados.');

// Verificar el titular del código de producción por asiento. El nombre
// repetido, otro compañero o una remontada de ayer no deben activarlo.
const nombres=['gemelo','gemelo','tres','cuatro'];
const jugadores=nombres.map((name,i)=>({name,c:{pj:ids[i]}}));
const titulo={},panel={isConnected:true,classList:{add(){}},style:{setProperty(){}},
  querySelector:()=>titulo,querySelectorAll:()=>[]};
const doc={hidden:true,createElement:()=>panel,body:{appendChild(){}}};
const win={matchMedia:()=>({matches:true})};
let azar;
const experiencia={games:{FZK:{pjCut:id=>id+'.png'},FZ_CARACTER:{leer:(s,i)=>s.mec.caracter[i]}}};
new Function('K','window','document','performance','Math',fuente)(
  experiencia,win,doc,{now:()=>0},Object.assign(Object.create(Math),{random(){azar++;return .5;}}));
const probar=(saldo,resurge,i=1,empatado=false)=>{
  const historial=jugadores.map((_,j)=>j===i?{saldo,resurge}:{saldo:-1});
  const s={pl:jugadores,mec:{caracter:historial},round:7};
  const antes=JSON.stringify(s);
  experiencia.games._fz=()=>s;
  const rows=[1,0,2,3].map((n,j)=>({...jugadores[n],rank:empatado?0:j,pts:8-j,total:29-j,color:j+1}));
  azar=0;
  experiencia.games.FZ_RES.show({rows});
  assert.equal(JSON.stringify(s),antes);
  return [titulo.textContent,azar];
};
const normal=probar(1,6);
assert.equal(normal[0],'¡VICTORIA!');
assert.deepEqual(probar(1,7),['¡REMONTADA!',normal[1]]);
assert.deepEqual(probar(1,7,0),normal);
assert.deepEqual(probar(2,7),normal);
assert.equal(probar(1,7,1,true)[0],'¡EMPATE!');
console.log('Remontada verificada por asiento, ronda y saldo. Empate y número de sorteos conservados.');
