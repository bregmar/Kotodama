// Desde la raíz del repositorio, ejecutar node tools/fiesta-cruce.js
'use strict';
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const assert=require('node:assert/strict');
const THREE=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={}, K={games:G}, store={}, win={THREE,localStorage:store,matchMedia:()=>({matches:false})};
for (const modulo of ['mapa','boards','scene','fx2','scene2','nara','shibuya','mecanica','despertar','noche','jizo']) {
  const src=leer('fiesta-'+modulo+'.js').replace('G.FZ_CRUCE={corriente,calles};','G.FZ_CRUCE={corriente,calles,traffic};');
  const ctx=new Proxy({},{get:()=>()=>({addColorStop(){}})});
  new Function('window','K','localStorage','document',src)(win,K,store,{addEventListener(){},createElement:()=>({setAttribute(){},remove(){},getContext:()=>ctx}),getElementById:()=>null});
}
G.FZ_MECA.util.bell=()=>{};
const bi=G.FZ_BOARDS.findIndex(b=>b.id==='shibuya');
function partida(seed=0,rev=false,decision=1){
  const {N:nodes,shrine}=G.FZ_LAYOUT[bi](), prv=nodes.map(()=>[]);
  nodes.forEach((n,i)=>n.nx.forEach(j=>prv[j].push(i)));
  const p={pos:nodes.findIndex(n=>n.hub),obj:new THREE.Group(),hist:[],sx:{steps:0},f:10};
  const st={look(){},async tween(ms,fn){fn(1,1);}};
  const S={bi,nodes,shrine,prv,rev,st,sby:{},seed,mec:{rito:{semilla:seed}},pl:[p],
    pts:nodes.map(n=>new THREE.Vector3(n.x,0,n.z))};
  const camino=[],opciones=[];
  return {S,p,camino,opciones,placeAll(){},focus(){},hud(){},banner(){},sleep(){},
    hopTo(i,k){camino.push(k);},human:()=>true,addF(i,n){p.f+=n;},
    ask(html,botones){opciones.push(html);assert.equal(botones.length,2);return decision;}};
}
async function semaforos(){
  const fiesta=leer('fiesta.js');
  const funcion=(a,b)=>fiesta.slice(fiesta.indexOf(a),fiesta.indexOf(b,fiesta.indexOf(a)));
  const siguiente=funcion('const nexts =','const distTo =');
  const cruce=funcion('const puenteCerrado =','  const ok = opts.filter')+'};';
  const eleccion=new Function('S','G','feedB','distTo',siguiente+cruce+'return choose');
  let casos=0;
  for(const rev of [false,true])for(const ord of [[1,0],[1,2,0],[3,0,2,1]]){
    const A=partida(3,rev),{S,p}=A;
    S.ord=ord;
    S.pl=ord.map(()=>({...p}));
    S.tideLow=true;
    const elegir=eleccion(S,G,()=>false,()=>0);
    for(let ronda=1;ronda<=25;ronda++)for(const [j,cur] of ord.entries()){
      Object.assign(S,{cur,round:ronda});
      const f=G.FZ_SEMAFORO.fase(S);
      const vertical=(ronda-1+j)%2===0;
      assert.equal(f.rumbo,vertical?(rev?'Norte':'Sur'):(rev?'Oeste':'Este'));
      assert.equal(await elegir(cur,p.pos),f.verde);
      assert.equal(G.FZ_MAPA.cerrado(S,f.rojo),true);
      assert.equal(G.FZ_MAPA.cerrado(S,f.verde),false);
      const plan=G.FZ_MAPA.rutas(S,cur,p.pos);
      assert.equal(plan[f.verde].pasos,1);
      assert.equal(plan[f.rojo],null);
      const ofertas=G.FZ_CRUCE.calles(S,cur,2);
      assert.equal(ofertas.length,1);
      assert.equal(ofertas[0].via[0],f.verde);
      assert.equal(G.FZ_ECONOMIA.tramo(S,p.pos,2)[1],f.verde);
      const cargar={...S,cur:ord[j],ord:ord.slice(),mec:{semaforo:casos}};
      assert.equal(G.FZ_SEMAFORO.fase(cargar).verde,f.verde);
      // Quien ya está al otro lado de la luz roja siempre puede continuar.
      assert.equal(G.FZ_MAPA.rutas(S,cur,f.rojo).filter(Boolean).length>2,true);
      casos++;
    }
  }
  return casos;
}
function trafico(){
  const {S,p}=partida();
  const st={s:new THREE.Scene(),upd:[]};
  S.cur=0;S.round=1;
  G.FZ_CRUCE.traffic(st,S);
  const autos=S.sby.cars;
  assert.equal(autos.length,12);
  let cuadros=0;
  function avanzar(n){
    for(let j=0;j<n;j++){
      cuadros++;
      for(const fn of st.upd)fn(cuadros/24,1/24);
      for(const c of autos) {
        if(!c.m.visible)continue;
        const eje=c.ln.ax,lado=eje==='x'?'z':'x';
        for(const q of S.pl){
          const d=q.obj.position;
          if(!q.out && Math.abs(c.m.position[lado]-d[lado])<2.1)
            assert.ok(Math.abs(c.m.position[eje]-d[eje])>=c.len/2+1.45);
        }
      }
    }
  }
  for(const c of autos) {
    // Restauración de una casilla ocupada con el vehículo justo debajo.
    const eje=c.ln.ax,lado=eje==='x'?'z':'x';
    const k=S.nodes.findIndex(o=>Math.abs(o[lado]-c.ln.o)<1.5&&Math.abs(o[eje])>18&&o[eje]*c.ln.dir<0);
    assert.ok(k>=0);
    p.pos=k;p.obj.position.copy(S.pts[k]);
    c.s=p.obj.position[eje]*c.ln.dir;c.v=5;
    avanzar(1);assert.equal(c.m.visible,false);
    p.pos=0;p.obj.position.copy(S.pts[0]);avanzar(1);assert.equal(c.m.visible,true);
  }
  // Los doce deben frenar al acercarse a una ficha parada en cada carril.
  for(const ln of new Set(autos.map(c=>c.ln))){
    const eje=ln.ax,lado=eje==='x'?'z':'x';
    p.pos=S.nodes.findIndex(o=>Math.abs(o[lado]-ln.o)<1.5 && o[eje]*ln.dir < -18);
    p.obj.position.copy(S.pts[p.pos]);
    const a=p.obj.position[eje]*ln.dir;
    for(const [j,c] of ln.fila.entries()){c.s=a-9-j*7;c.v=8;}
    avanzar(130);
    const c=ln.fila[0];
    assert.ok(c.m.visible && c.s+c.len/2<=a-2.19 && c.v<.15);
    p.pos=0;p.obj.position.copy(S.pts[0]);avanzar(70);assert.ok(c.s>a);
  }
  // Cruces a pie, casillas compartidas y desplazamientos antes y después del centro.
  S.pl=[p,...[1,2,3].map(i=>({pos:i,obj:new THREE.Group()}))];
  for(const k of [39,40,27,28,48,56,57,58,15,16,3,4,55,48,59,60,61,62,3]){
    const orig=p.obj.position.clone();
    p.pos=k;
    for(let f=0;f<20;f++){p.obj.position.lerpVectors(orig,S.pts[k],(f+1)/20);avanzar(1);}
    S.pl.forEach((q,j)=>{q.pos=k;q.obj.position.copy(S.pts[k]);q.obj.position.x+=.55*Math.cos(j*1.57);});
    avanzar(36);
  }
  return cuadros;
}
async function probar(){
  console.log(await semaforos(),'turnos y',trafico(),'fotogramas de tráfico');
  const C=G.FZ_CRUCE;
  for(const rev of [false,true]){
    const destinos=new Set();
    for(let seed=0;seed<10;seed++){
      const A=partida(seed,rev), {S,p}=A, inicio=p.pos;
      const planes=C.calles(S,0,2);
      assert.equal(planes.length,2);
      assert.equal(await C.corriente(0,A),true);
      assert.equal(A.opciones.length,1);
      const plan=planes.find(x=>x.via.at(-1)===p.pos);
      assert.ok(A.opciones[0].includes(plan.rumbo));
      assert.deepEqual(A.camino,plan.via);
      assert.deepEqual(p.hist,[inicio,plan.via[0]]);
      assert.equal(p.f,10);assert.equal(p.sx.steps,2);assert.equal(S.sby.ola,null);
      destinos.add(p.pos);
      const B=partida(seed,rev,0);
      B.S.seed=9-seed;
      await C.corriente(0,B);
      assert.deepEqual(B.opciones,A.opciones);
      assert.equal(B.p.pos,inicio);assert.deepEqual(B.p.hist,[]);
      assert.equal(G.FZ_MECA.snap(S).semaforo,B.S.mec.semaforo);
      B.S.nodes[planes[0].via[0]].cost=3;
      B.S.marks={[planes[1].via[0]]:{i:1}};
      assert.equal(await C.corriente(0,B),false);
    }
    assert.equal(destinos.size,2);
    const A=partida(0,rev);
    A.p.pos=A.S.nodes.findIndex(n=>n.ev==='tren');
    await G.FZ_SCENE.shibuya.event(0,A,A.S.nodes[A.p.pos]);
    const siguiente=k=>rev?A.S.prv[k]:A.S.nodes[k].nx;
    assert.ok(siguiente(A.p.pos).some(k=>siguiente(k).includes(A.S.shrine)));
    assert.equal(A.p.f,12);
    const B=partida(0,rev); B.human=()=>false;
    await C.corriente(0,B);
    assert.equal(B.opciones.length,0);assert.equal(B.p.sx.steps,2);
  }
  const A=partida();A.ask=()=>{A.S.st.dead=true;return 1;};
  await C.corriente(0,A);
  assert.equal(A.camino.length,0);assert.equal(A.S.sby.ola,null);
  console.log('Shibuya OK · ambas salidas, reversa, 10 semillas, peaje, sello, renuncia, CPU, tren y cierre');
}
probar().catch(e=>{console.error(e);process.exitCode=1;});
