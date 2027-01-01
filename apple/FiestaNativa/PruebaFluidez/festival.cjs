// Mide el trabajo recurrente en el puente de lienzos de tvOS, no los FPS.
// El fondo y las texturas deben quedar listos tras el primer dibujo.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const nav=fs.readFileSync(path.join(__dirname,'../App/motor/nav.js'),'utf8');
const ctx=vm.createContext({K:{games:{FZ_TEAM:{},FZ_MINI:{}}},KFJ:{en:true},nMide:(f,s)=>s.length*10,devicePixelRatio:1});
ctx.window=ctx;
const Pincel=vm.runInContext(nav.slice(nav.indexOf('var LID='),nav.indexOf('\n',nav.indexOf('for(const k in EST)')))+'\nPincel',ctx);
let lienzos=0,copias=0;
function lienzo(){
  const cv={_id:++lienzos,width:1280,height:720,clientWidth:1280,clientHeight:720,
    getContext(){return this._c},
    _pinta(){if(this._c.o.length)copias++;this._c.o=[]}
  };
  cv._c=new Pincel(cv);
  return cv;
}
ctx.document={createElement:lienzo};ctx.Image=lienzo;
for(const f of ['impulso','eq-oni','eq-mascaras']){
  const js=fs.readFileSync(path.join(process.argv[2],'fiesta-'+f+'.js'),'utf8');
  vm.runInContext(js.replace('function demostracion(o){','window.carpas={escena,pista,avanzar};function demostracion(o){'),ctx);
}
const pl=['neko','samurai','zumian','kitsune'].map((pj,i)=>({c:{pj},name:'P'+(i+1),kind:'cpu',lvl:i%3}));
function medir(nombre,cv,dibujar,limite){
  let max=0,total=0;
  for(let i=0;i<120;i++){
    const iniciales=lienzos,preparadas=copias;
    dibujar();
    if(i>0){
      assert.equal(lienzos,iniciales,nombre+' crea un lienzo durante el juego');
      assert.equal(copias,preparadas,nombre+' vuelve a dibujar un recurso fijo');
    }
    const {p,o}=cv._c;
    assert.equal(p.length,0);
    let n=0;
    for(let j=0;j<o.length;j+=2+o[j+1]){assert(Number.isInteger(o[j+1])&&o[j+1]>=0);n++}
    assert(n>0);total+=n;max=Math.max(max,n);cv._c.o=[];
  }
  console.log(nombre+' · 120 cuadros, órdenes de dibujo medias y máximas',Math.round(total/120),max);
  assert(total/120<limite,nombre+' supera el presupuesto de dibujo');
}
const A=ctx.K.games.FZ_MASCARAS,cv=lienzo(),t=A.teatro(cv,pl,1);
const s=A.iniciar('esquinas',pl,[[1,2,3],[0]],()=>.08);
for(let j=0;j<6000&&s.fase!=='jugar';j++)A.avanzar(s);
assert.equal(s.fase,'jugar');
medir('Faroles',cv,()=>{t.dibuja(s);A.avanzar(s)},1050);
t.soltar();
const f=ctx.carpas,c=lienzo(),ff=f.escena(c),ss=f.pista(pl);
for(let j=0;j<592;j++)f.avanzar(ss,[]);
medir('Carpas',c,()=>{f.avanzar(ss,[]);ff.ver(ss)},6250);
ff.fin();
