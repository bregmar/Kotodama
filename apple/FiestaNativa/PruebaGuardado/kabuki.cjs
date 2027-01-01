const path=require('node:path'),assert=require('node:assert/strict');
const d=path.resolve(process.argv[2]);
global.window=global;global.localStorage={};
const G={FZ_BOARDS:[],FZ_LAYOUT:[],FZ_SCENE:{},FZ_MECA:{
  defs:{},emblem(){},markTile(S,k,mec){Object.assign(S.nodes[k],{k:'mec',mec})}
}};
global.K={games:G};
require(path.join(d,'kabuki.js'));
require(path.join(d,'huellas.js'));
const teatro=G.FZ_MECA.defs.kabuki;
async function jugar(n,rondas){
 const S={nodes:G.FZ_LAYOUT[0]().N,rounds:rondas,round:1,mec:{},st:{},pl:Array.from({length:n},()=>({f:10,sx:{mini1:0},lan:0,c:{pj:'kabukimaru'}}))};
 const A={S,act(){},esc:x=>x,addF(i,x){S.pl[i].f+=x},hud(){},banner(){},human:()=>true,ask:()=>1,teleport(i,at){S.pl[i].pos=at}};
 teatro.setup(S.st,S);
 const K=G.FZ_KABUKI;
 assert.equal(S.nodes.length,42);
 for(const at of [2,2,8,13])await teatro.pass(0,A,at);
 assert.equal(S.mec.teatro.vistas.length,3);
 S.pl[0].pos=11;await teatro.land(0,A);
 assert.equal(K.proteger(S,0,3),3);assert.equal(K.proteger(S,0,3),0);
 S.pl[0].pos=4;await teatro.land(0,A);assert.equal(S.pl[0].pos,38);
 const f=S.pl[0].f;await teatro.pass(0,A,39);assert.equal(S.pl[0].f,f);
 for(let r=2;r<=rondas;r++){
   S.round=r;await teatro.round(A);
   S.mec=JSON.parse(JSON.stringify(S.mec));teatro.refresh(S);
   assert.equal(S.nodes[33].nx[0],Math.floor((r-1)/3)%2?40:36);
   for(const rev of [true,false]){
     const vistos=new Set([0]);
     for(const k of vistos)for(const j of rev?S.prv[k]:S.nodes[k].nx)vistos.add(j);
     assert.equal(vistos.size,S.nodes.length);
   }
   const t=S.mec.teatro;
   assert.equal(t.activo,r<=6);
   await teatro.pass(1,A,2);await teatro.pass(1,A,8);
   const marcas=S.pl.map(p=>p.sx.mini1);
   S.pl[0].sx.mini1++;
   const saldo=S.pl[0].f;
   G.FZ_HUELLAS.aplauso(S,marcas,A.addF);G.FZ_HUELLAS.aplauso(S,marcas,A.addF);
   assert.equal(S.pl[0].f-saldo,+(r===2||r%5===1));
   await K.cierre(A,marcas);await K.cierre(A,marcas);
   assert.equal(t.puntos[1],Math.min(5,r-1));
   assert.equal(t.puntos[0],Math.min(5,r-1)*2);
 }
 assert.deepEqual(S.pl.map(p=>p.lan),S.pl.map((_,i)=>+(i===0)));
}
(async()=>{for(const n of [2,3,4])for(const r of [3,5,10,25])await jugar(n,r);
console.log('Kabuki · 12 partidas lógicas, giros, guardado, palco, protección y premio único.')})();
