// node tools/fiesta-sendas465.js
'use strict';
const assert=require('node:assert/strict');
global.window=global;global.localStorage={};global.document={addEventListener(){}};
global.K={games:{}};
require('../vendor/three.js');
for(const k of ['boards','scene','fx2','scene2','mecanica','shibuya','pasajes','color','pixel','sendas-secretas'])require('../fiesta-'+k+'.js');
const G=K.games,F=G.FZ_SENDAS_SECRETAS;
let comprobaciones=0,recursos=0;
for(const [id,tipo] of [['kinkakuji','lago'],['ginkakuji','color'],['shibuya','pixel']]){
  const bi=G.FZ_BOARDS.findIndex(b=>b.id===id);
  const {N:nodes,start:startAt}=G.FZ_LAYOUT[bi]();
  const S={bi,nodes,startAt,round:4,rounds:25,cur:0,st:{upd:[]},marks:{},mec:{},board:new THREE.Scene(),
    pl:[0,1,2,3].map(()=>({pos:startAt,f:0}))};
  S.st.s=S.board;
  S.mec[tipo]={desde:4,hasta:9,activo:true};
  const A={S,addF(i,n){S.pl[i].f+=n;},hud(){},float(){}};
  const grafo=JSON.stringify(nodes);
  for(let k=0;k<6;k++){
    const z=F.actualizar(S);assert(z&&z.plazas.length>=2,id);
    assert.equal(new Set(z.plazas).size,z.plazas.length);
    assert.equal(S.st.upd.length,tipo==='pixel'?0:1);
    assert.equal(S.board.children.length,tipo==='pixel'?0:z.plazas.length);
    if(S.board.children.length)S.board.children[0].traverse(m=>{
      for(const v of [m.material,m.geometry])v?.addEventListener('dispose',()=>recursos++);
    });
    assert.equal(F.actualizar(S),z);
    for(const f of S.st.upd)f(0,.035);
    for(let i=0;i<4;i++){
      S.cur=i;
      const [a,b]=z.plazas;
      const p=S.pl[i];p.pos=a;
      if(k===0){
        S.marks[a]={i:1};assert(!F.paso(A,i,a));delete S.marks[a];
        assert(F.paso(A,i,a));assert(!F.paso(A,i,a));
        p.pos=b;assert(!F.paso(A,i,b));assert.equal(p.f,0);
      }else if(k===1){
        assert(!F.paso(A,i,a));
        p.pos=b;assert(F.paso(A,i,b));assert.equal(p.f,3);
      }else{
        assert(!F.paso(A,i,a));assert.equal(p.f,3);assert.equal(F.titulo(S),'');
      }
      comprobaciones++;
    }
    S.mec=G.FZ_MECA.snap(S);S.round++;
  }
  S.mec[tipo].activo=false;F.actualizar(S);
  assert.equal(S.st.upd.length,0);assert.equal(S.board.children.length,0);assert.equal(JSON.stringify(nodes),grafo);
  assert.equal(F.titulo(S),'');
}
console.log({comprobaciones,recursos});
