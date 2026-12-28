// node tools/fiesta-sendas.js · planos y premios, sin WebGL.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.document={addEventListener(){},createElement:()=>({getContext:()=>null})};
global.localStorage={};
global.K={games:{}};
require('../vendor/three.js');
const G=K.games;
for(const f of ['boards','scene','scene2','nara','shibuya','mecanica','noche','jizo','mapa'])require('../fiesta-'+f+'.js');
const R=G.FZ_SENDAS;
let avance=0,reversa=0,pruebas=0,peajes=0;
for(const [bi,B] of G.FZ_BOARDS.entries()){
  const {N:nodes,shrine}=G.FZ_LAYOUT[bi]();
  const prv=nodes.map(()=>[]);
  nodes.forEach((a,k)=>a.nx.forEach(b=>prv[b].push(k)));
  for(const rev of [false,true]){
    let cruces=0;
    for(const [at,n] of nodes.entries()){
      const nx=rev?prv[at]:n.nx;
      if(nx.length<2||n.hub)continue;
      cruces++;
      for(const f of [0,10,60])for(const tideLow of [false,true])for(const llena of [false,true]){
        const p={f,items:llena?['sello','lento','dado2']:[],pos:at,senbei:llena?1:0};
        const s={bi,rev,tideLow,nodes,prv,shrineAt:shrine,round:4,rounds:25,pl:[p]};
        const metas=B.feed?G.FZ_NARA.goals(s,p):[shrine];
        const opts=nx.map(b=>({b,m:nodes[b],blocked:G.FZ_MAPA.cerrado(s,b)||(!rev&&nodes[b].cost>p.f)}));
        const antes=JSON.stringify(p);
        R.comparar(s,0,at,opts,metas);
        assert.equal(antes,JSON.stringify(p));
        assert(opts.every(o=>o.senda?.nombre&&o.senda.detalle),B.id+at);
        assert.notEqual(opts[0].senda.nombre,opts[1].senda.nombre);
        const r=opts.filter(o=>o.senda.don);
        assert(r.length<=1);
        if(opts.every(o=>!o.blocked))assert.equal(r.length,1);
        if(!rev&&tideLow&&f===60&&!llena)for(const o of opts){
          if(!o.m.cost)continue;
          const alt=opts.find(q=>q!==o);
          assert(o.distancia<alt.distancia||o.senda.don==='doble',B.id+at);
          if(B.id==='kasuga')assert.equal(o.distancia,7);
          peajes++;
        }
        if(r.length){
          const o=r[0], k=o.senda.don;
          assert(!o.blocked);
          assert(R.cobrar(p,o.senda));
          assert(!R.cobrar(JSON.parse(JSON.stringify(p)),o.senda));
          assert.equal(p.f,f);
          assert.equal(p.pos,at);
          assert(p.items.length<=3);
          if(k==='doble')assert(!llena&&p.items.includes('dado2'));
          else{
            const t=k==='impulso'?'dado':'red';
            assert(!R.usar(p,'fox'));
            assert(R.usar(p,t));
            assert(!R.usar(p,t));
          }
        }
        pruebas++;
      }
    }
    if(rev)reversa+=cruces;else avance+=cruces;
    assert(cruces,B.id);
  }
}
console.log({tableros:G.FZ_BOARDS.length,avance,reversa,pruebas,peajes});

// El turno real debe premiar después de pagar, nunca al previsualizar.
async function probarCruce(cpu,aceptar) {
  const {N:nodes,shrine}=G.FZ_LAYOUT[3]();
  const p={f:42,items:[],pos:5,sx:{short:0}},prv=nodes.map(()=>[]);
  nodes.forEach((n,k)=>n.nx.forEach(b=>prv[b].push(k)));
  const S={bi:3,round:6,rounds:25,pl:[p],nodes,prv,shrineAt:shrine};
  const opciones=aceptar?[1,0]:[1,1,0], orden=[];
  const api={G,S,feedB:()=>false,KNM:{},human:()=>!cpu,cpuLv:()=>0,
    nexts:k=>nodes[k].nx,distTo:()=>1,ri:()=>1,sello:()=>35,hudIcon:()=>'',focus(){},$(){},
    ask(){assert(!p.items.length);return opciones.shift();},routeLayer:()=>()=>{},
    payToll(i,b,c){assert.equal(b,32);p.f-=c;orden.push('pago');},
    hud(){},sfx:{coin(){}},float(i,txt){orden.push(txt);}};
  const src=require('node:fs').readFileSync(require.resolve('../fiesta.js'),'utf8');
  const elegir=new Function(...Object.keys(api),src.slice(src.indexOf('const puenteCerrado ='),src.indexOf('// ---------- casillas que brillan'))+';return choose;')(...Object.values(api));
  assert.equal(await elegir(0,5,3),aceptar?32:6);
  assert.equal(p.f,aceptar?36:42);
  assert.deepEqual(p.items,aceptar?['dado2']:[]);
  assert.deepEqual(orden,aceptar?['pago','Dado doble']:[]);
}
(async()=>{
  await probarCruce(false,false);
  await probarCruce(false,true);
  await probarCruce(true,true);
  console.log('Peaje confirmado, peaje cancelado y desvío de la CPU correctos.');
})().catch(e=>{console.error(e);process.exitCode=1;});
