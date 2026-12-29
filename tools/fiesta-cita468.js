// node tools/fiesta-cita468.js
// Llegar por todos los lados, también a una casilla ocupada por tres.
// El reloj, la curva y el cambio de mirada son los mismos de la partida.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;global.K={games:{}};global.localStorage={};
global.matchMedia=()=>({matches:false});
require('../vendor/three.js');
require('../fiesta-anim.js');
require('../fiesta-zancada.js');
const T=THREE,G=K.games,V=T.Vector3;
const src=fs.readFileSync(require.resolve('../fiesta.js'),'utf8');
const parte=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const bloque=parte('const spot =','const focus =')+parte('const angTo =','const hopTo =');
const TIPO=['neko','kitsune','tengu','fenix'];
const fabrica=new Function('T','S','RIT','sleep','sfx','act','G','K',bloque+';return {placeAll,pjStep};');
const plano=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
let muestras=0,peor=5,final=5,nCaso,cercanos=0;
async function escena(n,j,d,hz,rapido){
  const board=new T.Scene(),trabajos=[],pl=[];
  const st={s:board,burst(){},look(){},tween(ms,fn,e=x=>x){
    return new Promise(fin=>trabajos.push({ms:ms*rapido,fn,e,fin,t:0}));
  }};
  for(let i=0;i<n;i++){
    const obj=new T.Group();
    Object.assign(obj.userData,{pj:TIPO[i],h:1.47,viajeCalmo:false,saludar:()=>true});
    board.add(obj);pl.push({obj,pos:i===j?0:1});
  }
  const ang=d*Math.PI/8;
  const S={st,board,pl,tiles:[],pts:[new V(Math.sin(ang)*3,0,Math.cos(ang)*3),new V()],_w0:1};
  const {placeAll,pjStep}=fabrica(()=>T,S,()=>rapido,ms=>st.tween(ms,()=>{}),{land(){}},()=>{},G,K);
  placeAll();pl[j].pos=1;
  let fin=false;
  const promesa=pjStep(j,1,true).then(()=>{fin=true;});
  const principal=trabajos.at(-1);
  let frames=0;
  while((trabajos.length||!fin)&&frames++<hz*5){
    for(let k=trabajos.length-1;k>=0;k--){
      const w=trabajos[k];
      w.t=Math.min(1,w.t+1000/(w.ms*hz));w.fn(w.e(w.t),w.t);
      if(w.t===1){trabajos.splice(k,1);w.fin();}
    }
    await Promise.resolve();
    for(let i=0;i<n;i++){
      const {obj:a}=pl[i];
      assert(a.position.toArray().every(Number.isFinite));
      assert(a.scale.equals(new V(1,1,1)));
      if(principal.t===1)assert(Math.abs(a.position.y-.3)<1e-6);
      for(let l=i+1;l<n;l++){
        const dif=plano(a.position,pl[l].obj.position);
        if(dif<peor){peor=dif;nCaso=[n,j,d,hz,rapido,i,l,principal.t];}
        if(dif<.75)cercanos++;
        if(principal.t===1)final=Math.min(final,dif);
      }
    }
  }
  assert(fin);
  await promesa;
  const posturas=pl.map(p=>p.obj.position.clone());
  placeAll();
  pl.forEach((p,i)=>assert(p.obj.position.distanceTo(posturas[i])<1e-6));
  muestras++;
}
// Probar ambas voces de la cita y los matices compartidos, incluso si
// cambia el marcador durante el gesto o uno de los dos desaparece.
function voces(){
 const elenco='neko kitsune kappa komaa komaun inoshishi raijin kodama ryu grulla fenix tengu samurai zumian geisha monje buda hakuryu'.split(' ');
 const recuerdos={
   alianza:{parejas:[0,2]}, desafio:{cruces:[0,4]}, apoyo:{}, firme:{saldo:-2},
   reunion:{parejas:[0,1],cruces:[0,1],ultimo:4},
   revancha:{parejas:[0,1],cruces:[0,1],ultimo:8}
 };
 const firmas=new Set();
 for(const [k,id] of elenco.entries()){
   const a=new T.Group(),b=new T.Group(),s=new T.Scene();s.add(a,b);
   a.position.x=-.6;b.position.x=.6;
   const x=G.FZ_ENCUENTRO(a,id),y=G.FZ_ENCUENTRO(b,elenco[(k+1)%elenco.length]);
   for(const [motivo,datos] of Object.entries(recuerdos)){
     const estado={pl:[{obj:a},{obj:b}],mec:{caracter:[{saldo:0,...datos},{saldo:motivo==='apoyo'?-2:0}]}};
     G._fz=()=>estado;
     assert(x.citar(b,'llega',900,100));assert(y.citar(a,'responde',900,100));
     estado.mec.caracter=[];
     for(let t=100;t<1000;t+=20){
       const r=x.paso(t,true),v=y.paso(t,true);
       for(const z of [r,v]){
         assert(z.visita);assert.equal(z.memoria,motivo);
         for(const val of Object.values(z))if(typeof val==='number')assert(Number.isFinite(val));
         assert(Math.abs(z.giro)<=.36 && Math.abs(z.alto)<=.19);
         assert(z.cierre<=1 && z.risa<=1);
       }
       if(t===460){
         assert(r.giro>0 && v.giro<0);
         if(motivo==='alianza'){
           assert(r.cierre>.5);firmas.add([r.cierre,r.oreja,r.alto].join('/'));
         }
         if(motivo==='desafio')assert(r.desafio>.25 && r.cierre<.14);
         if(motivo==='apoyo')assert(r.consuelo>.15);
       }
     }
     assert(!x.paso(1000,true));s.remove(a);assert(!y.paso(992,true));s.add(a);
   }
 }
 assert.equal(firmas.size,elenco.length);
 console.log('Perfiles distintos',firmas.size,'situaciones por perfil',Object.keys(recuerdos).length);
 delete G._fz;
}
(async()=>{
 voces();
 for(const n of [2,3,4])for(let j=0;j<n;j++)for(let d=0;d<16;d++)
  for(const hz of [30,60,120])for(const rapidez of [1,.6])await escena(n,j,d,hz,rapidez);
 console.log({muestras,peor,final,nCaso,cercanos});
 assert(final>1.10);assert(peor>.84);
})().catch(e=>{console.error(e);process.exitCode=1;});
