// Desde la raíz del repositorio, ejecutar node tools/fiesta-leyendas.js
// Escenas de Three.js sin GPU. Usa los diez grafos de producción.
'use strict';
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const assert=require('node:assert/strict');
const THREE=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={}, K={games:G}, store={}, win={THREE,localStorage:store,matchMedia:()=>({matches:false})};
for (const modulo of ['mapa','boards','scene','fx2','scene2','nara','shibuya','mecanica','despertar','noche','jizo']) {
  new Function('window','K','localStorage','document',leer('fiesta-'+modulo+'.js'))(win,K,store,{addEventListener(){}});
}
const sistema=G.FZ_DESPERTAR;
G.FZ_MECA.util.bell=()=>{};
function partida(bi,{semilla=0,rondas=25}={}) {
  const {N:nodes,start:startAt,shrine:shrineAt}=G.FZ_LAYOUT[bi]();
  const board=new THREE.Scene(), sol=new THREE.DirectionalLight(0xfff5e3);
  board.add(sol);
  const prv=nodes.map(()=>[]);
  nodes.forEach((n,i)=>n.nx.forEach(j=>prv[j].push(i)));
  const mensajes=[], st={s:board,upd:[],soles:new WeakMap([[board,sol]]),orbOn:true,
    look(){},burst(){},async tween(ms,fn){
      for(let i=0;i<=32;i++) {
        fn(i/32,i/32);
        st.upd.forEach(f=>f(i/32,.03));
      }
    }};
  const S={bi,nodes,prv,rounds:rondas,round:1,startAt,shrineAt,st,board,seed:semilla,
    pl:[{f:26,pos:startAt}],cur:0,mec:{},pts:nodes.map(p=>new THREE.Vector3(p.x,p.y,p.z)),
    bridge:{turn(){return 'puente existente';},place(){return 'tramo existente';}}};
  sistema.setup(st,S);
  return {S,mensajes,sol,async sleep(){},async banner(t){mensajes.push(t);}};
}
(async()=>{
  const mapas=new Set(),premios=new Set();
  for(const [bi,b] of G.FZ_BOARDS.entries())for(const elige of [0,1,'cpu','salida']){
    if(['sensoji','shibuya'].includes(b.id))continue;
    const A=partida(bi),{S}=A,p=S.pl[0];
    p.pos=S.nodes.findIndex(n=>n.k==='blue'&&!n.mec);
    p.obj=new THREE.Group();p.obj.position.copy(S.pts[p.pos]);
    const antes=[S.board.children.length,S.st.upd.length,JSON.stringify(S.nodes)];
    let veces=0;
    Object.assign(A,{human:()=>elige!=='cpu',focus(){},hud(){},
      ask(html,botones){
        veces++;assert.equal(botones.length,2);
        const o=S.board.children.at(-1);
        o.updateMatrixWorld();
        o.traverse(m=>{
          assert.ok(m.matrixWorld.elements.every(Number.isFinite));
          if(m.isMesh)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
        });
        if(elige==='salida')S.st.dead=true;
        return elige;
      }});
    S.mec.visitas={0:'usado'};
    for(const r of [1,10,24,25]){
      S.round=r;await sistema.encuentro(A,0);assert.equal(veces,0);
    }
    S.round=13;S.marks={[p.pos]:{i:1}};
    await sistema.encuentro(A,0);assert.equal(veces,0);
    S.marks={};await sistema.encuentro(A,0);
    assert.deepEqual([S.board.children.length,S.st.upd.length,JSON.stringify(S.nodes)],antes);
    assert.equal(p.f,26);assert.ok(S.st.orbOn);
    if(elige==='salida'){assert.equal(S.mec.leyenda,undefined);continue;}
    const k=S.mec.leyenda[0];mapas.add(b.id);premios.add(k);
    S.mec=G.FZ_MECA.snap(S);assert.equal(S.mec.leyenda[0],k);
    for(let n=1;n<=6;n++){
      S.mec.visitas[0]=k;
      const regalo=sistema.usar(S,0,'dado',n)||sistema.usar(S,0,'fox');
      assert.ok(regalo&&regalo.extra>=0&&regalo.extra<=5);
      assert.equal(sistema.usar(S,0,'dado',n),undefined);
    }
    await sistema.encuentro(A,0);assert.equal(veces,elige==='cpu'?0:1);
  }
  assert.equal(mapas.size,8);
  console.log([...mapas],[...premios]);
})();
