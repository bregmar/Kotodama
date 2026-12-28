// Desde la raíz del repositorio, ejecutar node tools/fiesta-visitas.js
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
async function validar(){
  const vistos=new Set(),elecciones=new Set();
  for(const [bi,b] of G.FZ_BOARDS.entries())for(const eleccion of [0,1,'cpu','salida']){
    const A=partida(bi),{S}=A,p=S.pl[0];
    p.pos=S.nodes.findIndex(n=>n.k==='blue'&&!n.mec);
    p.obj=new THREE.Group(); p.obj.position.copy(S.pts[p.pos]);
    S.mec.azules=3;
    const original=JSON.stringify(S.nodes), mallas=S.board.children.length, bucle=S.st.upd.length;
    let veces=0;
    Object.assign(A,{
      human:()=>eleccion!=='cpu', focus(){}, hud(){},
      ask(html,botones){
        veces++;
        assert.equal(botones.length,2);
        assert.ok(botones.every(b=>b.includes('fz-regalo')));
        const grupo=S.board.children.at(-1);
        vistos.add(grupo.name);
        grupo.updateMatrixWorld();
        grupo.traverse(o=>{
          assert.ok(o.matrixWorld.elements.every(Number.isFinite));
          if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
        });
        if(eleccion==='salida')S.st.dead=true;
        return eleccion;
      }
    });
    for(const r of [1,2,S.rounds]){
      S.round=r;await sistema.encuentro(A,0);assert.equal(veces,0);
    }
    S.round=6;
    S.marks={[p.pos]:{i:1}};await sistema.encuentro(A,0);assert.equal(veces,0);
    S.marks={};await sistema.encuentro(A,0);
    assert.equal(S.board.children.length,mallas);
    assert.equal(S.st.upd.length,bucle);assert.equal(S.st.orbOn,true);
    assert.equal(JSON.stringify(S.nodes),original);assert.equal(p.f,26);
    if(eleccion==='salida'){assert.equal(S.mec.visitas,undefined);continue;}
    const k=S.mec.visitas[0];
    elecciones.add(k);
    assert.ok(sistema.ficha(S,0).includes('svg'));
    S.mec=G.FZ_MECA.snap(S);
    await sistema.encuentro(A,0);
    assert.equal(veces,eleccion==='cpu'?0:1);
    assert.equal(sistema.usar(S,1,'dado',1),undefined);
    if(k==='abrigo'||k==='zorro'){
      assert.equal(sistema.usar(S,0,'dado',3),undefined);
      if(k==='zorro')assert.equal(sistema.usar(S,0,'red'),undefined);
      assert.ok(sistema.usar(S,0,k==='abrigo'?'red':'fox'));
      assert.equal(sistema.usar(S,0,'fox'),undefined);
    }else{
      assert.equal(sistema.usar(S,0,'fox'),undefined);
      let suma=0;
      for(let n=1;n<=6;n++){
        S.mec.visitas[0]=k;
        const extra=sistema.usar(S,0,'dado',n).extra;
        assert.ok(extra>=0 && extra+n<=9);
        suma+=extra;
        assert.equal(sistema.usar(S,0,'dado',n),undefined);
      }
      assert.ok(suma>=9 && suma<=12,b.id+' · media de 1,5 a 2 pasos');
    }
    assert.equal(sistema.ficha(S,0),'');
    await sistema.encuentro(A,0);
    assert.equal(S.mec.visitas[0],'usado');
  }
  assert.equal(vistos.size,10);assert.equal(elecciones.size,7);
  console.log('Visitas OK · 10 guardianes, 7 amuletos, 40 escenas, guardado y consumo únicos');
}
validar().catch(e=>{console.error(e);process.exitCode=1;});
