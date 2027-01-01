'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
global.K={games:{}};global.window=global;global.localStorage={};
const d=path.resolve(process.argv[2]),leer=k=>fs.readFileSync(path.join(d,k+'.js'),'utf8');
for(const f of ['umbral','fiesta-arcade','fiesta-arcade-juegos','fiesta-arcade-pista','fiesta-arcade-mina','fiesta-cuentos'])require(path.join(d,f+'.js'));
const {FZ_PIXEL:F,FZ_ARCADE:R,FZ_CUENTOS:C}=K.games;
let sem=8891;
const azar=()=>((sem=Math.imul(1664525,sem)+1013904223>>>0)/4294967296);
for(const n of [1,2,3]){
  const dado=F.giroTV(n,azar);
  for(let j=0;j<n;j++){
    dado.turno(j);dado.paso(.1);
    const cara=dado.caras[j]%6+1;
    assert.equal(dado.parar(cara),cara);dado.impacto();dado.paso(.5);
    assert.equal(dado.caras[j],cara);
  }
  const hist=Array(6).fill(0);
  for(let k=0;k<10000;k++){
    const t=F.giroTV(n,azar);
    for(let j=0;j<n;j++){
      t.turno(j);t.paso(azar()*2);
      const antes=t.caras[j];
      assert.equal(t.parar(),antes);t.paso(.19);t.impacto();t.paso(.23);
      assert.equal(t.caras[j],antes);hist[antes-1]++;
    }
    assert.equal(t.completos,n);
  }
  for(const m of hist)assert(Math.abs(m*6/(10000*n)-1)<.09);
}
for(const [x,r] of [[14,0],[15,1],[25,1],[26,2],[32,2]])assert.equal(C.nota(x,32),r);
for(let i=0;i<11;i++)assert.equal(C.compas(i).length,8);
const a=R.simular('sendas',Array(2).fill({kind:'human'}),457),q=a.p[0];
const dirs=[{y:-1},{x:1},{y:1},{x:-1}];
const tick=(n,d)=>{for(let j=0;j<n;j++)a.avanzar(1/60,[dirs[d],{}]);};
const espera=()=>{for(let i=0;i<420&&q.fase!=='repite';i++)tick(1);assert.equal(q.fase,'repite');};
espera();const antes=q.serie.slice();tick(1,(antes[0]+1)%4);tick(114);assert.equal(q.fase,'fallo');
espera();assert.deepEqual(q.serie,antes);
for(let n=1;n<=5;n++){
  espera();assert.equal(q.serie.length,n);
  for(const d of q.serie){tick(3,d);tick(2);}
  assert.equal(q.puntos,n);
}
for(const [m,n] of [['ambar',4],['veta',4],['pozo',2]]){
  const s=R.simular(m,Array(n).fill({kind:'human'}),1753);
  const {sacos,celdas,guardias}=s.veta;
  for(const g of guardias)g.cd=10;
  for(let i=0;i<180;i++)s.avanzar(1/60,[]);
  assert.equal(sacos.length,6);
  assert(sacos.every(z=>!z.abierto&&!z.alerta&&celdas[z.i+15]===1));
  const p=s.p[0];
  Object.assign(p,{pos:32,meta:32,x:65,y:62});
  for(let i=0;i<155;i++)s.avanzar(1/60,[i>0&&i<12?{x:-1}:{}]);
  assert.equal(p.puntos,4,m);
}
// Solapamiento de etiquetas con una coordenada proyectada que antes no terminaba.
const g=leer('fiesta-mando'),hueco=new Function(g.slice(g.indexOf('function huecoTV'),g.indexOf('function proyectarTV'))+'return huecoTV')();
const y=-480.46462013012416;
assert(y-(y-39)<39);
const exacto=[];
assert.equal(hueco(exacto,10,y,91,39)-hueco(exacto,10,y,91,39),39);
assert(!g.includes('y = put[q][1] - hh; q = -1'));
{
  const MP={box:{appendChild(){}}},el=()=>({appendChild(){}});
  const faros=new Function('MP','document','T',g.slice(g.indexOf('function prepararFaros'),g.indexOf('function huecoTV'))+'return prepararFaros')(MP,{createElement:el},()=>({Vector3:class{}}));
  const S={cur:0,pl:[{pos:1}],pts:Array.from({length:5},()=>({clone:()=>({y:0})}))};
  for(const en of [false,true]){
    window.KFJ={en};
    faros(S,{at:0,rem:2,opts:[{letter:'A',path:[1,2],land:2},{letter:'B',path:[3],land:3,cost:2},{blocked:true,land:4,path:[4]}]});
    assert.deepEqual(MP.faros.map(x=>[x.k,x.tipo,x.t]),[[0,'aqui',en?'You':'Aquí'],[2,'fin',en?'A · Land':'A · Caes'],[3,'cruce',en?'B · Fork +1 · −2':'B · Cruce +1 · −2']]);
    faros(S,{});
    assert.deepEqual(MP.faros.map(x=>x.k),[1]);
  }
  delete window.KFJ;
}
for(let i=0;i<20000;i++){
  const put=[];
  for(let k=0;k<8;k++){
    const r=hueco(put,200,300+azar()*50,50,39);
    assert(Number.isFinite(r));
    assert(put.slice(0,-1).every(z=>Math.abs(z.y-r)>=39));
  }
}
(async()=>{
  const S={st:{neo:{},tween:async(ms,cb)=>cb(1)},mec:{zorro:3},pl:[{f:2,name:'J'}]};
  K.games._fz=()=>S;
  const A={S,act(){},addF(i,x){S.pl[i].f+=x},banner(){},esc:x=>x};
  for(const joya of [false,true]){
    await F.roboTV(A,0,3,joya,()=>{},()=>{});
    assert.equal(S.pl[0].f,joya?5:0);assert.equal(S.mec.zorro,joya?0:5);assert(!S.st.neo.zorro);
  }
  console.log('TV · 60 000 dados, minas, secuencias, tambor, zorro y 160 000 proyecciones.');
})().catch(e=>{console.error(e);process.exitCode=1});
