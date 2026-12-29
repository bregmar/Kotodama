// node tools/fiesta-filo456.js
'use strict';
const fs=require('fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('fiesta-filo.js','utf8');
const html=fs.readFileSync('index.html','utf8');
assert(html.includes('<script src="fiesta-filo.js"></script>\n<script src="fiesta-veladores.js"></script>'));
const G={FZ_MINI:{},FZ_DUEL:{},FZ_SOLO:{},FZ_GPMAP:{},FZ_COMO:{},FZ_CLIP:()=>111,
 FZ_PREVIA:Object.assign(()=>84,{ready:()=>50}),FZM:{rankBy(n,s){
   const r=Array.from({length:n},(_,i)=>i).sort((a,b)=>s(b)-s(a));r.sc=r.map(s);return r;
 }}};
let motor;
new Function('K','ver',src.replace('const propios=new Set();',
 'ver({feria,jugador,campos,paso,toca,barrer,abrir,katana,resultado,finDeJuego});const propios=new Set();'))({games:G},m=>motor=m);
const {feria,jugador,campos,paso,toca,barrer,abrir,katana,resultado,finDeJuego}=motor;
for(const [m,reg] of [['g',G.FZ_MINI],['d',G.FZ_DUEL],['s',G.FZ_SOLO]]) {
  const juego=reg.filo;
  assert.equal(typeof juego.run,'function');
  assert.equal(G.FZ_CLIP(juego),'');
  assert(G.FZ_COMO[m+':filo'][1].includes('{A}'));
  assert(G.FZ_GPMAP[m+':filo'].b.length===1);
}
assert.equal(G.FZ_CLIP({}),111);assert.equal(G.FZ_PREVIA({}),84);assert.equal(G.FZ_PREVIA.ready(),50);
for(const n of [1,2,3,4]){
  for(const [w,h] of [[390,710],[844,250],[820,1000],[1180,670]]){
    const areas=campos(Array(n).fill({}),w,h);
    for(const a of areas){
      assert(a.x>=0&&a.y>=0&&a.x+a.w<=w&&a.y+a.h+a.cab<=h);
      for(const b of areas)if(a!==b)assert(a.x+a.w<b.x||b.x+b.w<a.x||a.y+a.h+a.cab<b.y||b.y+b.h+b.cab<a.y);
      const p=jugador(0,0);
      for(const v of feria(4)){
        paso(p,v.inicio,v,a);const t=v.inicio+Math.round(v.pico*v.dur);paso(p,t,v,a);
        katana(p,t,a);
      }
      assert.equal(p.puntos,60);assert.equal(p.dobles,10);assert.equal(p.aciertos,20);
    }
  }
}
const a={w:600,h:400,r:40},p=jugador(0,4);
function iniciar(){
  p.cosas=[{u:.23,v:.45,id:0},{u:.67,v:.45,id:1},{u:.86,v:.45,id:3}];
}
iniciar();p.puntos=10;
assert(abrir(p,10,{u:0,v:.45}));
barrer(p,14,{u:.42,v:.45},a);assert.equal(p.puntos,12);
barrer(p,15,{u:.72,v:.45},a);assert.equal(p.puntos,16);
barrer(p,16,{u:.99,v:.45},a);assert.equal(p.puntos,7);
barrer(p,25,{u:.1,v:.45},a);assert.equal(p.puntos,7);
assert(!abrir(p,27,{u:0,v:.45}));assert.equal(p.dobles,0);assert.equal(p.aciertos,0);assert.equal(p.tocados,0);
iniciar();katana(p,80,a);assert.equal(p.puntos,4);
assert(!abrir(p,155,{u:1,v:.4}));
for(const n of [0,20,21,41,42,60]){
  const r=resultado('s',[{puntos:n}]);
  assert.equal(r>=.35,n>=21);assert.equal(r>=.7,n>=42);
  assert.equal(finDeJuego('s',[{puntos:n}],0,1).gana,n>=21);
}
assert.deepEqual(resultado('d',[{puntos:6},{puntos:6}]).sc,[6,6]);
assert.deepEqual(resultado('g',[{puntos:6},{puntos:9},{puntos:9},{puntos:4}]).sc,[9,9,6,4]);
const medias=[];
for(let nivel=1;nivel<=3;nivel++){
  let suma=0;
  for(let n=0;n<250;n++){
    const cpu=jugador(nivel,n*7043+18),humano=jugador(0,700);
    for(const v of feria(9833*n)){
      for(let t=v.inicio;t<v.inicio+v.dur;t++){
        paso(cpu,t,v,a);paso(humano,t,v,a);
        if(cpu.ultimo===t)katana(humano,t,a);
      }
      assert.equal(humano.puntos,cpu.puntos);
      assert(cpu.cortes<=2&&cpu.puntos<=60&&cpu.puntos>=0);
    }
    suma+=cpu.puntos;
  }
  medias.push(suma/250);
}
assert(medias[1]>medias[0]+3&&medias[2]>medias[1]+6&&medias[2]<56);
console.log('16 distribuciones, controles, empates, premios, 750 secuencias idénticas con CPU y humano. Medias de 60',medias);
