// node tools/fiesta-huellas-tv.js /ruta/al/paquete/para/tvos
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const dir=path.resolve(process.argv[2]),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
global.window=global;global.K={games:{}};global.localStorage={};
global.document={addEventListener(){},createElement(){return {}},head:{appendChild(){}},getElementById(){}};
require('../vendor/three.js');
for(const f of read('guiones.txt').trim().split(/\s+/))
  if(/^(fiesta-(boards|jizo|scene|scene2|mecanica|noche|shibuya|nara|minis-nubes)|huellas)$/.test(f))require(path.join(dir,f+'.js'));
const G=K.games,H=G.FZ_HUELLAS,T=THREE;
G.FZ_ITEMS={sello:{}};G.FZ_REVES={};
require(path.join(dir,'fiesta-trazado.js'));
const nombres=Object.keys(H.encargo);
assert.equal(nombres.length,18);
assert.equal(G.FZ_LAYOUT.length,10);
const f=read('fiesta.js'),snap=new Function('G',f.slice(f.indexOf('const fzPlain ='),f.indexOf('const fzRestore ='))+'return fzSnap;')(G);
const p=(pj,pos)=>({c:{pj},pos,sx:{spent:0,lost:0,short:0},f:10,hist:[]});
const datos=(pj,bi,rounds=25)=>{
  const {N,start,shrine}=G.FZ_LAYOUT[bi](),pl=[p(pj,start),p('neko',start)];
  const S={nodes:N,pl,shrineAt:shrine,bi,round:1,rounds,mec:{}};
  G.FZ_TRAZADO.aplicar(S);
  N.forEach(a=>a.nx.forEach(k=>{if(a.br||N[k].br)H.puente(S,a,N[k])}));
  return S;
};
for(const id of nombres){
  const S=datos(id,0),a=S.pl[0];let cobros=0;
  const pagar=(i,v,_,motivo)=>{assert.equal(i,0);assert.equal(v,1);assert.equal(motivo,'Viaje');cobros++};
  H.abrir(S,0);H.evento(S,1,H.encargo[id][0]);H.cerrar(S,0,pagar);assert.equal(cobros,0,id);
  H.abrir(S,0);
  const paso=(at,fin=true)=>{const desde=a.pos;a.pos=at;H.paso(S,0,desde,at,fin)};
  switch(id){
    case 'ryu':H.puente(S,S.nodes[0],S.nodes[1]);paso(1);break;
    case 'hakuryu':paso(S.nodes.findIndex(n=>n.k==='bev'));break;
    case 'buda':paso(S.shrineAt);break;
    case 'komaa':S.pl[1].pos=1;paso(1,false);paso(2);break;
    case 'neko':S.pl[1].pos=1;paso(1);break;
    case 'grulla':paso(1);H.evento(S,0,'blue');break;
    case 'raijin':H.dado(S,0,6);break;
    case 'monje':H.dado(S,0,1);break;
    case 'geisha':a.sx.spent++;break;
    case 'fenix':a.sx.lost++;break;
    case 'kodama':a.sx.short++;break;
    case 'inoshishi':for(let k=1;k<=5;k++)paso(k,k===5);break;
    default:H.evento(S,0,H.encargo[id][0]);
  }
  H.cerrar(S,0,pagar);H.cerrar(S,0,pagar);assert.equal(cobros,1,id);
  S.pl=snap(S).pl;assert.equal(S.pl[0].viajeCobrado,1);
  H.abrir(S,0);H.evento(S,0,H.encargo[id][0]);H.cerrar(S,0,pagar);assert.equal(cobros,1);
}
let semilla=103,npartidas=0,total=0;
const rnd=n=>Math.floor(((semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)/4294967296)*n);
const cobro={};
for(let b=0;b<10;b++)for(const id of nombres){
  const cuenta=cobro[id]??={turnos:0,veces:0};
  for(const rounds of [1,4,5,7,10,13,25,25,25,25]){
    const S=datos(id,b,rounds),N=S.nodes;
    S.rev=!!rnd(2);S.mec.lago={turnos:4};
    const prev=N.map(()=>[]);N.forEach((a,k)=>a.nx.forEach(j=>prev[j].push(k)));
    const addF=(i,n)=>{assert.equal(n,1);S.pl[i].f+=n;cuenta.turnos+=(S.round-1)%5+1;cuenta.veces++};
    for(S.round=1;S.round<=rounds;S.round++){
      const a=S.pl[0],pasos=1+rnd(6);H.abrir(S,0);H.dado(S,0,pasos);
      S.pl[1].pos=rnd(N.length);
      if(rnd(8)===0)H.evento(S,0,'portal');
      for(let n=0;n<pasos;n++){
        const desde=a.pos,op=S.rev?prev[desde]:N[desde].nx;
        if(!op.length)break;
        if(op.length>1)H.evento(S,0,'cruce');
        const k=rnd(op.length);if(k)a.sx.short++;
        a.pos=op[k];const t=N[a.pos];
        if(t.cost&&!S.rev)H.evento(S,0,'peaje');
        if(t.k==='shop'&&rnd(2))a.sx.spent++;
        H.paso(S,0,desde,a.pos,n===pasos-1);
      }
      const k=N[a.pos].k;if(k==='red')a.sx.lost++;H.evento(S,0,k==='vs'?'duelo':k);
      H.cerrar(S,0,addF);
      if(S.round%3===0)S.pl=snap(S).pl;
      total++;
      assert(S.pl[0].f<=10+Math.ceil(S.round/5));
    }
    assert.equal(S.pl[0].f,10+Math.ceil(rounds/5));npartidas++;
  }
}
console.log(npartidas,'rutas simuladas,',total,'turnos, 10 mapas, 18 personajes. Sin diferencias en el ingreso final.');
const medias=Object.values(cobro).map(x=>x.turnos/x.veces);
const diferencia=Math.max(...medias)-Math.min(...medias);
console.log('Diferencia entre medias',diferencia.toFixed(3));
assert(diferencia<1.2);
console.log('Turno medio del cobro en estos recorridos',Object.entries(cobro).map(([id,x])=>id+' '+(x.turnos/x.veces).toFixed(2)).join(', '));
const S=datos('kappa',0);S.board=new T.Scene();S.st={upd:[]};S.tiles=S.nodes.map(()=>({g:new T.Group()}));
S.pl.push(p('raijin',1),p('ryu',1));localStorage.kFzVentajas='0';
const shader=new Function(read('glsl.js')+';return GLSL')();
for(let k=0;k<2500;k++){
  const i=[2,0,3][k%3];S.round=5;
  H.abrir(S,i);H.paso(S,i,0,k%S.nodes.length,true);H.cerrar(S,i,()=>assert.fail('desactivado'));
  S.st.upd[0](k/60,1/60);
  assert(S.board.children.filter(o=>o.visible).length<=6);
}
assert.equal(new Set(S.board.children.map(o=>o.geometry)).size,2);
assert.equal(S.st.upd.length,1);
for(const o of S.board.children)if(o.material.uniforms)assert(shader(o.material).src.includes('fragment float4'));
S.st.upd[0](10,5);assert(S.board.children.every(o=>!o.visible));
console.log('2500 pasos, dos geometrías, seis marcas visibles como máximo, sin temporizadores. Traductor de Metal correcto.');
