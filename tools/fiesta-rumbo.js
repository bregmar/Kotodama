// node tools/fiesta-rumbo.js · Decisiones reales del cruce, con cobro observado.
const assert=require('node:assert/strict'), vm=require('node:vm');
global.K={games:{}}; global.window=global;
require('../fiesta-boards.js');
global.document={addEventListener(){},createElement:()=>({getContext:()=>null})};global.localStorage={};
require('../vendor/three.js');
for (const f of ['scene','scene2','nara','shibuya','mecanica','noche','jizo']) require('../fiesta-'+f+'.js');
require('../fiesta-mapa.js');
const G=K.games, E=G.FZ_ECONOMIA;
const archivo=require('node:fs').readFileSync(require.resolve('../fiesta.js'),'utf8');
const S={bi:0,rounds:10,shrineAt:3,
  pl:[{f:25,lan:0,lvl:2,items:[],sx:{short:0}}],
  nodes:[{nx:[1,2]},{nx:[3],cost:3,k:'red'},{nx:[4],tide:true},{nx:[0],k:'shrine'},{nx:[3]}],
  prv:[[3],[0],[0],[1,4],[2]],marks:{}};
const p=S.pl[0];
const cobros=[];
const choose=vm.runInNewContext(archivo.slice(archivo.indexOf('const puenteCerrado ='),archivo.indexOf('// ---------- casillas que brillan'))+'choose',{
 S,G,feedB:()=>false,nexts:k=>S.rev?S.prv[k]:S.nodes[k].nx,human:()=>false,ri:()=>0,
 distTo:k=>k===1?1:2,sello:()=>20,cpuLv:()=>p.lvl,payToll:(i,k,c)=>{cobros.push([i,k,c]);p.f-=c}
});
(async()=>{
 assert.equal(await choose(0,0),1);
 assert.deepEqual(cobros,[[0,1,3]]);
 S.tideLow=true;
 p.f=28;
 assert.equal(await choose(0,0),2); // a un paso más y sin la roja
 p.f=21;
 assert.equal(await choose(0,0),2); // reservar el sello
 S.rev=true;
 assert.deepEqual(E.tramo(S,1,5),[1,0,3]);
 S.rev=false;
 assert.deepEqual(E.tramo(S,1,6),[1,3,0]);
 S.marks[2]={i:1};
 assert.equal(E.riesgo(S,0,2,1),5);
 for(const [bi,b] of G.FZ_BOARDS.entries()){
   S.bi=bi;
   for(const f of [0,1,4,10,19,20,25,70]){
     p.f=f;
     for(const senbei of [false,true]){
       p.senbei=senbei;
       assert.equal(E.ayuda(S,0,5),Math.min(5,Math.max(0,(b.feed&&senbei?0:E.precio(S))-f)));
     }
   }
 }
 const rueda=require('node:fs').readFileSync(require.resolve('../fiesta-ruleta.js'),'utf8');
 const gajos=vm.runInNewContext(rueda.slice(rueda.indexOf('const pago='),rueda.indexOf('const TOT ='))+'SEG',{G});
 const creditos=[];
 const aplicar=vm.runInNewContext(archivo.slice(archivo.indexOf('const evApply ='),archivo.indexOf('const eventSpace ='))+'evApply',{
   S,G,addF:(i,c)=>creditos.push(c),sleep:async()=>{},hud(){},act(){},ovl:()=>({remove(){}}),
   ri:()=>0,esc:x=>x,sfx:{event(){}},templeArt:()=>'',photoInto(){},$:()=>null,human:()=>false,K:{}
 });
 S.st={burst(){}};p.obj={position:{clone:()=>({setY(){}})}};
 G.FZ_POSTALES=[{n:'postal'}];
 for(const [k,v] of Object.entries(E.ruleta)){
   const g=gajos.find(s=>s.k===k);
   assert(g.t.endsWith('+'+v));
   assert(v<9);
   for(const x of [1,2,4,8]){
     assert(g.d(x).includes(v*x+' fichas'));
     await aplicar(0,k,x);
     assert.equal(creditos.pop(),v*x);
   }
 }
 console.log('Peaje, reserva, trayectos, rival y remontada en '+G.FZ_BOARDS.length+' tableros');
})().catch(e=>{console.error(e);process.exitCode=1});
