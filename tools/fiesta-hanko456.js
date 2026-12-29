// El sello de peaje y el libro del monje son dos recorridos independientes.
// Este ensayo ejecuta la cinemática de la tienda con geometría real y reloj manual.
'use strict';
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync('fiesta.js','utf8');
global.window=global;
require('../vendor/three.js');
const T=window.THREE;
const parte=(inicio,fin)=>src.slice(src.indexOf(inicio),src.indexOf(fin,src.indexOf(inicio)));
const st={s:new T.Group(),upd:[],camP:new T.Vector3(),look(){},burst(){},
  async tween(ms,f,e=x=>x){for(let j=0;j<=12;j++)f(e(j/12));}};
const S={st,tiles:[],pl:[{name:'Sora'}]};
const probar=new Function('S','THREE',`
 const T=()=>THREE,K={},COLS=['#5272ad'],esc=String;
 const sleep=async()=>{},focus=sleep,bell=sleep,fxNoise=sleep,tone=sleep,act=sleep,banner=sleep,sfx={fan:sleep};
 const sealTex=()=>null;
 ${parte('const texOf =','// lo que se sube')}
 ${parte('const putSeal =','const sealSpot =')}
 return {stampCine,resOf};`)(S,T);
const liberados=new Map();
st.s.addEventListener('childadded',({child})=>{
 for(const obj of probar.resOf(child,new Set())){
   liberados.set(obj,0);
   obj.addEventListener('dispose',()=>liberados.set(obj,liberados.get(obj)+1));
 }
});
(async()=>{
 for(let k=0;k<25;k++){
   const g=new T.Group();
   S.tiles.push({g});
   await probar.stampCine(0,k);
   assert(st.orbOn);
   assert.equal(st.s.children.length,0);
   assert.equal(g.children.length,3);
   const marca=S.marks[k];
   assert(marca.tag.visible);
   assert.equal(marca.dec.material.opacity,1);
   assert.equal(marca.ring.scale.x,1);
   assert.equal(st.upd.length,k+1);
 }
 assert.equal(liberados.size,25*7);
 for(const n of liberados.values())assert.equal(n,1);
 console.log('25 peajes, 175 recursos temporales liberados una vez, 25 marcas y cámara recuperada.');
})().catch(e=>{console.error(e);process.exitCode=1;});
