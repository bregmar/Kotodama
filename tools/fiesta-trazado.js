// node tools/fiesta-trazado.js · reparto de casillas de los diez tableros, sin WebGL.
'use strict';
const assert=require('node:assert/strict');
global.window=global;global.localStorage={};global.K={games:{}};
global.document={addEventListener(){},createElement:()=>({getContext:()=>null})};
require('../vendor/three.js');
const G=K.games;
for(const f of ['boards','reves','scene','scene2','nara','shibuya','mecanica','noche','jizo','mapa'])require('../fiesta-'+f+'.js');
let retomado;
G.FZ_RESUME=()=>{retomado=G.FZ_TRAZADO.aplicar(plano(0));};
require('../fiesta-trazado.js');
function plano(bi){const L=G.FZ_LAYOUT[bi]();return {bi,nodes:L.N,shrineAt:L.shrine,startAt:L.start};}
const fijas=['start','shrine','jct','senbei'],T=G.FZ_TRAZADO;
G.FZ_BOARDS.forEach((B,bi)=>{
  const S=plano(bi),N=S.nodes,antes=N.map(n=>[n.x,n.z,n.y,...n.nx].join()),p=T.planos[B.id],usadas=new Set();
  for(const [k,v] of Object.entries(p)){
    if(k==='gratis'||k==='peaje')continue;
    for(const at of [].concat(v)){
      assert(N[at]&&!usadas.has(at)&&!fijas.includes(N[at].k),B.id+' '+k+' '+at);
      usadas.add(at);
    }
  }
  assert(T.aplicar(S));
  assert.deepEqual(N.map(n=>[n.x,n.z,n.y,...n.nx].join()),antes); // el recorrido no se mueve
  const c={};N.forEach(n=>c[n.k]=(c[n.k]||0)+1);
  const azul=c.blue+(c.jct||0)+(c.start||0);
  assert(azul>c.red*2&&azul+c.red>N.length*.5,B.id);
  assert.equal(c.shop,2);assert.equal(c.prz,1);
  assert(N.every(n=>n.k!=='bev'||n.ev));
  const dist=(a,b)=>{const d=new Map([[a,0]]);for(const k of d.keys()){if(k===b)return d.get(k);for(const j of N[k].nx)if(!d.has(j))d.set(j,d.get(k)+1);}return Infinity;};
  const cruces=N.map((n,k)=>k).filter(k=>N[k].nx.length>1&&dist(k,p.solo)<9);
  const rodeo=Math.max(...cruces.map(k=>dist(k,p.solo)+dist(p.solo,S.shrineAt)-dist(k,S.shrineAt)));
  assert(rodeo>=2,B.id+' el puesto debe quedar en un desvío');
  S.round=1;S.rounds=10;S.pl=[{pos:p.solo,items:[]}];
  const venta=()=>Object.keys(G.FZ_ITEMS).filter(k=>G.FZ_REVES.enVenta(S,0,k)).sort().join();
  assert.equal(venta(),'dado2,maneki,sello');
  S.pl[0].pos=p.tienda;assert(!/maneki|sello/.test(venta()));
});
G.FZ_RESUME({mec:{}});assert.equal(retomado,false);
G.FZ_RESUME({mec:{trazado:1}});assert.equal(retomado,true);
console.log('10 tableros: reparto, desvíos, catálogo y partidas anteriores correctos.');
