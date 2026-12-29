// node tools/fiesta-secreto-nara.js
'use strict';
const assert=require('node:assert/strict');
const K=global.K={games:{FZ_BOARDS:[{id:'nara'},{id:'kasuga'}],FZ_ITEMS:{dado2:{}},FZ_LOOK:{on:true}}};
require('../fiesta-secreto-nara.js');
require('../fiesta-secretos.js');
const G=K.games, f=G.FZ_SECRETOS_MAPAS.nara;
const jugador=i=>({pos:10+i,items:[],senbei:i===2?1:0,sx:{shrine:i>0?1:0},f:2+i*2,lan:i});
const partida=()=>({bi:0,pl:[0,1,2,3].map(jugador),st:{},round:4,rounds:10,mec:{}});
const copiar=obj=>JSON.parse(JSON.stringify(obj));
let viajes=0, fotogramas=0;
function combinaciones(){
  for(let total=1;total<=3;total++){
    const meta=4*total-1;
    // Completo y abreviado. Cada combinación de dado y ruta se prueba con
    // hueco en la bolsa, bolsa llena y la entrega en la última ronda.
    for(let variante=0;variante<3;variante++)for(let j=0;j<12**total;j++){
      const S=partida(), p=S.pl[0], i=0;
      if(variante===1)p.items=['sello','dado3','lento'];
      if(variante===2)S.rounds=S.round+total-1;
      const intactos=copiar(S.pl);
      let d=f.iniciar(S),opciones=j,g=0,pos=0;
      for(let r=0;r<total;r++){
        const n=opciones%6+1, op=opciones%12>=6?1:0;
        opciones=Math.floor(opciones/12);
        d=copiar(d);
        const c={S,p,i,n,r,total,d};
        const antes=copiar(d), plan=f.plan(c);
        assert.deepEqual(d,antes,'la vista previa debe ser inerte');
        assert.equal(plan.opciones.length,2);
        assert([0,1].includes(plan.auto));
        const x=f.resolver(c,op);
        pos=Math.min(meta,pos+(op?2:4)+(n>3?1:0));
        g+=op?(n>3?2:3):0;
        assert.equal(d.viajeros[i].gotas,g);
        assert.equal(d.viajeros[i].pos,pos);
        assert.deepEqual(d.viajeros.slice(1),antes.viajeros.slice(1));
        assert.deepEqual(S.pl,intactos,'no mover fichas ni gastar objetos');
        if(r<total-1){
          assert(pos<meta);
          assert.equal(x.fichas,undefined);
          assert.equal(x.objeto,undefined);
        }else if(g===0&&variante===0){
          assert.equal(pos,meta);
          assert.equal(x.objeto,'dado2');
          assert.match(plan.opciones[op].detalle,/Dado doble/);
        }else{
          assert.equal(x.objeto,undefined);
          const valor=pos<meta?g:g?Math.min(11,5+g*2):8;
          assert.equal(x.fichas,valor);
          assert(plan.opciones[op].detalle.includes('+'+valor+' fichas'));
        }
        const salvado=copiar(d),doble=f.resolver(c,op);
        assert.equal(doble.fichas,undefined);
        assert.equal(doble.objeto,undefined);
        assert.deepEqual(d,salvado);
        S.round++;
      }
      viajes++;
    }
  }
}
async function mesa(){
  let S=partida();
  const motor=G.FZ_SECRETOS,humano=()=>false;
  const A=()=>({S,human:humano,hud(){},addF(i,n){S.pl[i].f+=n;}});
  S.pl[3].sx.shrine=0;
  await motor.ronda({S});
  assert(!motor.sustituye(S),'dos galletas no activan el viaje');
  S.pl[0].lan=9;
  assert(!f.activar(S),'los sellos extra no cuentan como galletas');
  S.pl[1].sx.shrine++;
  S.bi=1;
  await motor.ronda({S});
  assert(!motor.sustituye(S),'la aventura no puede salir en otro mapa');
  S.bi=0;
  for(let r=0;r<3;r++){
    await motor.ronda({S});
    assert.equal(motor.sustituye(S),true);
    for(const j of [3,1,0,2]){
      const x=await motor.turno(A(),j,6);
      assert.equal(x.sustituye,true);
      assert(!x.pasos);
      S=copiar(S);
      assert.equal(await motor.turno(A(),j,6),undefined);
      assert.equal(S.pl[j].pos,10+j);
      assert.equal(S.pl[j].senbei,j===2?1:0);
    }
    S.round++;
  }
  for(const [j,p] of S.pl.entries())assert(p.items.includes('dado2')||p.f>2+j*2);
  await motor.ronda({S});
  assert.equal(motor.sustituye(S),false,'sin segunda activación ni turnos de más');
}
// Sin navegador se comprueba la alternativa sin imágenes ni capa auxiliar.
function secuencia(){
  let profundidad=0;
  const grad={addColorStop(){}};
  function validar(...xs){assert(xs.every(Number.isFinite),'coord. inválida');}
  const g={beginPath(){},save(){profundidad++;},restore(){assert(--profundidad>=0);},
    ellipse:validar,scale:validar,rotate:validar,translate:validar,fillRect:validar,rect:validar,
    moveTo:validar,quadraticCurveTo:validar,lineTo:validar,stroke(){},fill(){},clip(){},
    createRadialGradient(){return grad;},createLinearGradient(){return grad;}};
  const S=partida(),p=S.pl[0];
  const retrato=(x,y,r,j)=>{validar(x,y,r);assert(r>0&&j>=0&&j<4);};
  for(const ops of [[0,0,0],[1,1,1],[1,0,0]]){
    const d=f.iniciar(S);
    for(let r=0;r<3;r++){
      const c={S,p,i:0,n:5,d,r,total:3,retrato};
      for(const fase of r===0?['entrada','elegir','resolver']:['elegir','resolver']){
        const op=fase==='resolver'?ops[r]:-1;
        if(op!==-1)f.resolver(c,op);
        const antes=copiar(d);
        for(let j=0;j<=20;j++){
          G.FZ_LOOK.on=j%2!==0;
          f.pintar(g,{...c,fase,op,u:j/20,t:r+j/12});
          assert.equal(profundidad,0);
          fotogramas++;
        }
        assert.deepEqual(d,antes);
      }
    }
  }
}
(async()=>{
  combinaciones();
  await mesa();
  secuencia();
  console.log('Nara · '+viajes+' rutas y '+fotogramas+' fotogramas. Guardado, premios y regreso correctos.');
})().catch(e=>{console.error(e);process.exitCode=1;});
