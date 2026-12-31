// node tools/fiesta-leyendas457.js
'use strict';
const assert=require('node:assert/strict');
global.window=global;global.localStorage={};
let s;
global.K={games:{_fz:()=>s},state:{profiles:{p:{id:'p',fiesta:{}}}},fichas:p=>p.fiesta,save:()=>{}};
const G=K.games;
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const fuente=leer('fiesta.js');
const especiales=new Function('S','G',fuente.slice(fuente.indexOf('const specialTiles ='),fuente.indexOf('// ---------- estado y flujo'))+';specialTiles();');
const TH=global.THREE=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
global.document={addEventListener(){}};
for(const f of ['mapa','boards','scene','fx2','scene2','nara','shibuya','mecanica','despertar','noche','jizo','cuentos','estampas','leyendas'])require('../fiesta-'+f+'.js');
const L=G.FZ_LEYENDAS;
const zojo=G.FZ_BOARDS.findIndex(b=>b.id==='zojoji');
assert(zojo>=0);
async function prueba(bi,n){
  const {N,start,shrine}=G.FZ_LAYOUT[bi]();
  const mapa={nodes:N,bi,startAt:start,shrineAt:shrine};
  especiales(mapa,G);
  const {prv}=mapa;
  if(bi===2)G.FZ_MECA.util.spread(mapa,3,{gap:6}).forEach(i=>{N[i].k='mec';});
  const antes=JSON.stringify([N,prv]);
  const vecino=new TH.Group();vecino.userData.vecino=true;
  const board=new TH.Scene();board.add(vecino);
  const pl=[0,1,2,3].map(i=>({pid:i?'':'p',name:'J'+i,kind:'human',f:5}));
  s={board,pts:N.map(v=>new TH.Vector3(v.x,v.y||0,v.z)),pl,bi,rounds:n,st:{upd:[],s:board},nodes:N,prv,startAt:start,shrineAt:shrine,who:null,mec:{leyenda:{0:"amuleto"},cuentos:{dias:{},nido:{i:0,fase:2,tipo:2}},rito:{semilla:1}}};
  const estaciones=new Set();
  let consultas=0,anuncios=0;
  const A={S:s,human:()=>true,esc:x=>x,ask:async(html,b)=>{
    assert(html.includes('svg')&&!html.includes('NaN'));consultas++;
    return bi===0?1:bi===zojo?(s.round+s.who*2+1)%3:0;
  },banner:async()=>anuncios++,addF:(i,n)=>pl[i].f+=n,hud(){}};
  for(s.round=1;s.round<=n;s.round++){
    await L.ronda(A,false);
    assert.equal(s.who,null);
    const f=s.mec.relatos;
    assert.deepEqual(s.mec.leyenda,{0:'amuleto'});
    if(bi===4||f.tipo===6)assert(f.par);
    if(f.tipo===4){
      assert(!vecino.visible);
      assert(L.premio(s,pl[0],'red'));
      assert(!L.premio(s,pl[0],'red'));
    }else assert(vecino.visible);
    if(bi===4)estaciones.add(f.tipo);
    if(f.par){
      const [a,b]=f.par;
      assert(N[a].nx.includes(b)&&prv[b].includes(a));assert(!N[b].cost);
      assert.equal(board.children.length,2);
      assert(Number.isFinite(board.children[1].geometry.attributes.position.array.reduce((x,y)=>x+y)));
      const dir=L.trayecto(s,a,b),rev=L.trayecto(s,b,a);
      const u=new TH.Vector3(),v=u.clone();
      for(let i=0;i<=20;i++){
        dir(s.pts[a],s.pts[b],i/20,u);rev(s.pts[b],s.pts[a],1-i/20,v);
        assert(u.distanceTo(v)<1e-5);
        if(!i||i===20)assert(u.distanceTo(s.pts[i?b:a])<1e-5);
      }
      assert.equal(dir.altura(.5),.54);
      if(f.tipo===6){await L.cruzar(A,1,a,b);await L.cruzar(A,1,b,a);assert.equal(pl[1].f,6);}
    }
    const cuenta=consultas,avisos=anuncios;
    L.limpiar(s);
    assert.equal(board.children.length,1);assert.equal(antes,JSON.stringify([N,prv]));assert(!s.st.upd.length&&vecino.visible);
    s.mec=JSON.parse(JSON.stringify(s.mec));await L.ronda(A,true);
    assert.equal(consultas,cuenta);assert.equal(anuncios,avisos);
  }
  if(bi===4)assert.equal(estaciones.size,4);
  else assert.equal(consultas,bi===zojo?4:1);
  if(bi===0){
    const e=s.mec.cuentos.nido,c=L.secuencia(s,e);
    assert(c.length===(n>=15?5:4)&&new Set(c).size>=3);
    assert.deepEqual(L.secuencia(s,e),c);
    assert(!e.lazo);
  }
  if(bi===zojo)assert(pl.every(q=>q.f===6));
  L.limpiar(s);
}
(async()=>{
  for(const bi of [0,2,4,5,zojo])for(let n=5;n<=30;n++)await prueba(bi,n);
  console.log('130 calendarios, 2275 rondas con restauración, caminos, topes, secuencias, máscaras y dragón.');
})().catch(e=>{console.error(e);process.exitCode=1;});
