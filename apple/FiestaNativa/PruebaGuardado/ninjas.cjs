// Comparar las reglas con las mismas rutas, sin cargar la escenografía.
// El guardia 'quieto' se coloca junto al pergamino y dispara al ver peligro.
// 'movil' persigue al más próximo a la meta cada 300 ms y pulsa el destello.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(process.argv[2],f+'.js'),'utf8');
const s=read('fiesta-eq-ninja'),f=read('fiesta');
function entre(t,a,b){let i=t.indexOf(a),j=t.indexOf(b,i+1);if(i<0||j<0)throw Error(a);return t.slice(i,j);}
const G={};
new Function('G',entre(f,'const LVL = [[','// habilidad, rapidez'))(G);
const cuerpo=entre(s,'const rnd =','const act =')+entre(s,s.includes('function patioTV')?'function patioTV':'const D = 15','TEAM.ninja =')+
(s.includes('function patioTV')?'const {D,R0,RFLASH,META,EXPOSICION,RECARGA,HUMO,RECARGA_HUMO,distancia,correr,vigilar,avanzar,resolver,residuo}=patioTV(true);':'')+
`return (cpu,nivel,dt,especial)=>{
 const st={edicion:especial?'e:ninja':''},tall=false,ninjas=[0,1,2],guard={x:0,z:-2.6,ix:0,iz:0,flash:0,cd:0,cpu:typeof cpu==='number'?cpu:0};
 `+entre(s,'const luzLista','const ninjas =')+entre(s,'const HW =','// cámara')+entre(s,'const carrilX =',';')+
 ';'+entre(s,'const avance =','for (let k = 0;')+
 `for(let k=0;k<3;k++){
 const i=k,cpu=nivel,mon=null,mats=null,base=null,meter=null;
 `+entre(s,'const x = (k -','mon.position.set(x, 0, ZS)')+entre(s,'N.push({ i, mon','const byI =')+`
 let caught=0,elapsed=0;
 const atrapar=p=>{p.out=true;caught++;if(guard.sigue===p){guard.think=guard.recuperar;guard.tx=guard.x;guard.tz=guard.z;}};
 const humo=p=>{if(p.cd)return;`+entre(s,'p.fuga =','st.burst(V3(p.x, .6')+`};
 const flash=()=>{if(guard.cd)return;`+entre(s,'guard.cd = luzLista;', 'C.tone(784')+`};
 let mirar=.26;
 while(elapsed<D&&caught<3){
 elapsed+=dt;
 `+entre(s,'guard.cd = Math.max','pads.cd(gI')+`
 if(!guard.cpu&&(mirar-=dt)<=0){
   mirar+=.30;
   let p=N.filter(p=>!p.out).sort((a,b)=>Math.hypot(a.x,a.z-ZG)-Math.hypot(b.x,b.z-ZG))[0];
   if(!p)break;
   const dx=cpu==='quieto'?-guard.x:p.x-guard.x,dz=cpu==='quieto'?ZG+.65-guard.z:p.z-guard.z;
   const d=Math.hypot(dx,dz);
   guard.ix=d<.56?0:dx/d;guard.iz=d<.56?0:dz/d;
   if(distancia(p,guard)<RFLASH-.08&&(p.smoke||p.z-ZG<3))flash();
 }
 avanzar(guard,dt,HW,ZG,ZS);
 for(const p of N)if(!p.out){
 `+entre(s,'p.cd = Math.max(0, p.cd - dt)','pads.cd(p.i')+entre(s,'const impulso =','if (seMueve)')+`
 const res=resolver(p,guard,dt,ZG);
 if(res==='fuera')atrapar(p);
 if(res==='meta')return 0;
 }
 }
 return 1;
}`;
const n=+(process.argv[3]||200);
let seed=739;
const juego=new Function('G','Math',cuerpo)(G,Object.assign(Object.create(Math),{
  random:()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
}));
const series=[];
for(const cpu of ['quieto','movil',1,2,3]){
  let ganadas=0;seed=739;
  for(let i=0;i<n;i++)ganadas+=juego(cpu,typeof cpu==='number'?cpu:2,1/(i%2?60:30),i%5===0);
  series.push(100*ganadas/n);
}
console.log('Ninjas TV · '+n+' partidas por estrategia. % del guardia (quieto, persecución, CPU 1/2/3)',series);
if(n>=200&&(series[1]<36||series[1]>67||series.slice(2).some(x=>x<32||x>68)))throw Error('Revisar el equilibrio de la luz');
