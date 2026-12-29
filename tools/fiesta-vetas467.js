// node tools/fiesta-vetas467.js
// IA, guardianes y recarga en espejo. Mismo calendario para las plazas
// reflejadas. Las partidas normales conservan sus reacciones independientes.
'use strict';
const assert=require('node:assert/strict');
global.K={games:{}};
for(const suf of ['','-mina'])require('../fiesta-arcade'+suf+'.js');
const R=K.games.FZ_ARCADE,reflejo=i=>i+18-2*(i%19);
function espejo(a,b,k){
  assert.equal(a.pos,reflejo(b.pos),'Posición en el paso '+k);
  assert.equal(a.meta,reflejo(b.meta),'Destino en el paso '+k);
  assert(Math.abs(a.x+b.x-320)<1e-6,'Coordenada horizontal en el paso '+k);
  assert.equal(a.y,b.y);
  assert.equal(a.cd,b.cd);assert.equal(a.escudo,b.escudo);assert.equal(a.puntos,b.puntos);
}
let decisiones=0;
for(const seed of [17,53,2004,4702,3107,9032,115,714,63,1003,783,324]){
  const a=R.simular('veta',Array.from({length:4},()=>({kind:'human'})),seed);
  const {celdas,joyas,guardias}=a.veta;
  const p=a.p;
  let mandos=[];
  for(let k=0;!a.fin;k++){
    if(k%(7+seed%10)===0){
      mandos=p.map(q=>a.ai(q));
      for(let i=0;i<2;i++){
        const d=mandos[i],r=mandos[i+2];
        assert((d.x||0)===-(r.x||0)&&(d.y||0)===(r.y||0),
          'Desempate de IA distinto en la semilla '+seed+', paso '+k);
        decisiones++;
      }
    }
    a.avanzar(1/60,mandos);
    espejo(p[0],p[2],k);espejo(p[1],p[3],k);espejo(guardias[0],guardias[1],k);
    if(k%17===0||a.fin){
      for(const j of joyas)assert(joyas.has(reflejo(j)));
      for(let j=0;j<209;j++)assert.equal(celdas[j],celdas[reflejo(j)]);
    }
  }
}
console.log('Doce minas en espejo. '+decisiones+' parejas de decisiones de IA, mismas rutas reflejadas, impactos, vetas y puntos.');

// Los tiempos de decisión de una partida normal pueden diferir por
// jugador. Medir sus medias sin imponer un porcentaje de victorias.
if(process.argv.includes('--muestra')){
  const total=[0,0],victorias=[0,0];
  let empates=0;
  for(let i=0;i<96;i++){
    const seed=(17844778+Math.imul(i,2654435761))>>>0;
    const a=R.simular('veta',Array.from({length:4},()=>({kind:'cpu',lvl:1})),seed);
    while(!a.fin)a.avanzar(1/60,[]);
    const j=a.p[0].puntos,k=a.p[2].puntos;
    total[0]+=j;total[1]+=k;
    if(j===k)empates++;
    else victorias[j>k?0:1]++;
  }
  console.log('96 partidas',total.map(t=>(t/96).toFixed(1)),victorias,empates,'empates');
}
