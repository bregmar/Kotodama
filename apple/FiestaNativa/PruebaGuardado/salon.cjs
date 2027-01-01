'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const d=path.resolve(process.argv[2]),archivo=k=>path.join(d,k+'.js');
global.window=global;global.localStorage={};
const profiles=Object.fromEntries(['j1','j2','j3','j4'].map(id=>[id,{fiesta:{}}]));
global.K={games:{},state:{profiles,current:'j1'},save:()=>true};
const G=K.games;
for(const k of ['three','fiesta-boards','fiesta-scene2','fiesta-shibuya','fiesta-mapa','cruces','familia'])require(archivo(k));
const bi=G.FZ_BOARDS.findIndex(b=>b.id==='shibuya'),{N,start,shrine}=G.FZ_LAYOUT[bi]();
assert.equal(start,0);assert.equal(shrine,47);assert.equal(N.length,66);
const prv=N.map(()=>[]);N.forEach((n,k)=>n.nx.forEach(b=>prv[b].push(k)));
const p={hist:[],pos:0,f:27},s={nodes:N,bi,prv,pl:[p],cur:0,round:1,shrineAt:shrine};
const C=G.FZ_CALLES,ruta=k=>C.salidas(s,k).slice().sort((a,b)=>a-b);
assert.equal(C.salidas({...s,bi:-1},0),undefined);
for(const rev of [false,true]){
  s.rev=rev;
  assert.deepEqual(ruta(0),[1]);assert.deepEqual(ruta(3),[4,62]);
  assert.deepEqual(ruta(6),[7,63]);assert.deepEqual(ruta(12),[13]);
  assert.deepEqual(ruta(15),[16,58]);assert.deepEqual(ruta(27),[26,28,52]);
  assert.deepEqual(ruta(39),[38,40,49]);assert.deepEqual(ruta(48),[51,55,56,59]);
  assert(!G.FZ_SEMAFORO.fase(s));
  assert.deepEqual(G.FZ_ECONOMIA.tramo(s,51,10,48),[51,50,49,39]);
  assert.deepEqual(G.FZ_ECONOMIA.tramo(s,59,10,48),[59,60,61,62,3]);
}
s.rev=false;
p.pos=3;p.hist=[2];assert(!ruta(3).includes(2));
p.hist=[62];assert.deepEqual(ruta(3),[2,4,62]);
assert.deepEqual(G.FZ_ECONOMIA.tramo(s,2,5,3),[2,1,0,47,46]);
p.pos=18;p.hist=[17];
const alTemplo=G.FZ_MAPA.rutas(s,0,18)[47];
assert.equal(alTemplo.pasos,23);
assert.equal(G.FZ_MAPA.consejo(s,0,18,[47],15).pasos,23);
assert.deepEqual(alTemplo.camino.slice(-10),[48,59,60,61,62,3,2,1,0,47]);
let probadas=0;
for(const [k] of N.entries()){
  for(const desde of C.vias(s,k).concat(prv[k],null)){
    p.pos=k;p.hist=desde===null?[]:[desde];
    const rutas=G.FZ_MAPA.rutas(s,0,k);
    for(const r of rutas){
      if(!r)continue;
      assert.equal(r.pasos,r.camino.length);
      let a=k,de;
      for(const b of r.camino){
        assert(C.salidas(s,a,de).includes(b),[k,desde,a,de,b]);de=a;a=b;
      }
      probadas++;
    }
  }
}
const js=fs.readFileSync(archivo('fiesta'),'utf8');
const carrusel=new Function(js.slice(js.indexOf('const separacionDado ='),js.indexOf('const planoDado ='))+';return carruselDado')();
const vector={set:(...v)=>v};
let minimo=Infinity;
for(const n of [2,3])for(let paso=0;paso<=(n-1)*1000;paso++){
  const dados=Array.from({length:n},(_,i)=>carrusel(n,i,paso/1000,0,vector));
  if(!(paso%1000))assert(Math.hypot(...dados[paso/1000])<1e-8);
  for(const [j,a] of dados.entries())for(const b of dados.slice(j+1))minimo=Math.min(minimo,Math.hypot(...a.map((x,i)=>x-b[i])));
}
assert(minimo>1.2,minimo);
console.log('Shibuya ·',probadas,'rutas · 23 pasos desde la foto · dados a distancia mínima',minimo.toFixed(3));
const F=G.FZ_FAMILIA;
assert(F.activar('j2'));assert.equal(F.orden()[0],'j2');assert(F.nombrar('j1','Eva'));
assert(!F.nombrar('j2','Eva'));assert(!F.nombrar('j1','<x>'));
const pl=[{kind:'cpu',pid:'j3'},{kind:'human',pid:'j1'}],orden=()=>Object.assign([1,0],{sc:[54,34]});
assert(F.guardar('g','sensu',pl,orden()).nuevo);assert.equal(F.mejor('g:sensu').v,5);
assert(!F.guardar('g','sensu',pl,orden()).nuevo);
assert(!profiles.j3.fiesta.marcasTV);
assert.equal(F.medir('g','carritos',78895).v,21.105);assert.equal(F.medir('g','caballitos',-5020).v,5.02);
assert(!F.medir('g','buda',-99));
assert(F.guardar('s','reto',pl.slice(1),.71).nuevo);assert.equal(F.mejor('s:reto').v,71);
assert(F.guardar('a','astro',pl,{puntos:[12,4]}).nuevo);assert.equal(F.mejor('a:astro').v,4);
assert(F.guardar('e','carro',pl,{sc:[500,27]},[[0],[1]]).nuevo);assert.equal(F.mejor('e:carro:1v1').v,27);
K.save=()=>false;assert(!F.activar('j4'));assert.equal(K.state.current,'j2');
assert(!F.guardar('a','astro',pl,{puntos:[15,9]}));assert.equal(F.mejor('a:astro').v,4);
console.log('Salón · alias, CPU, récord, repetición, crono, equipos y error de guardado correctos');

// Extraer la función de acierto que realmente emplean el pad y la CPU.
const fuente=fs.readFileSync(archivo('fiesta-minis3'),'utf8');
const martillo=fuente.slice(fuente.indexOf('DUEL.otoshi ='),fuente.indexOf('// ===================== SOLO:',fuente.indexOf('DUEL.otoshi =')));
assert(martillo.includes('left:42.5%;right:42.5%')&&martillo.includes('#29c797 57.5%'));
assert(martillo.includes("const centro = Math.abs(val(p)-.5) < .03"));
const prueba=Function(martillo.match(/const val = p => .*?ok = .*?;/)[0]+'return ph=>[val({ph}),ok({ph})]')();
let prev=0,hoy=0;
for(let j=0;j<10000;j++){
  const [x,bien]=prueba(Math.PI*j/10000);
  assert.equal(bien,x>.425&&x<.575);
  if(bien)hoy++;
  if(Math.abs(x-.5)<.085)prev++;
}
assert(hoy<prev&&hoy>prev*.85);
console.log('Hammer Time · ventana de fase',prev,'→',hoy,'sobre 10000 muestras');
for(const k of ['fiesta-hoju','feria-tv','fiesta-viajes'])require(archivo(k));
const H=G.FZ_HOJU,R=G.FZ_REGALOS;
const idsTablero=['sensoji','chureito','katsuoji','kinkakuji','ginkakuji','yasaka','nara','shibuya','kasuga','zojoji','kabuki'];
assert.deepEqual([...new Set(H.list.map(x=>x.b))].sort(),idsTablero.sort());
assert.equal(new Set(H.list.map(x=>x.id)).size,11);
assert.equal(H.PRICE,20);
const q={kind:'human',pid:'j1',items:[],f:12,obj:new THREE.Object3D()};
const partida={bi,pl:[q],st:{},round:2,rounds:10,hojuAt:2,hojuStatue:true};
assert(H.canBuy(partida,q));assert(!H.canBuy(partida,{...q,kind:'cpu'}));
assert(!H.canBuy(partida,{...q,hoju:'ruri'}));
const hoja={};H.save(partida,{hoju:'ruri'},hoja);H.save(partida,{hoju:'ruri'},hoja);
assert.deepEqual(H.owned(hoja),['ruri']);
profiles.j1.fiesta.hoju=H.list.slice(0,7).map(x=>x.id);
assert(H.at(partida,2,q));profiles.j1.fiesta.hoju.pop();assert(!H.at(partida,2,{...q,hoju:'ruri'}));
assert(!Object.keys(G.FZ_ITEMS).includes('neonTV'));
assert(G.FZ_ICO('neonTV').includes('svg'));
for(const cara of [1,2,3,4,5,6]){
  assert.deepEqual(R.opciones('espejoTV',cara,cara,1),[cara,7-cara]);
  assert.deepEqual(R.opciones('espejoTV',cara,cara*2+1,2),[cara*2+1,2*(7-cara)+1]);
  assert.deepEqual(R.opciones('getaTV',cara,cara,1),[cara+2]);
  assert(R.opciones('neonTV',cara,cara,1).every(v=>v>0));
}
G.FZ_PRECIO_SELLO=()=>15;
G._fz=()=>partida;
(async()=>{
  for(const op of [0,1])for(const final of [false,true])for(const lleno of [false,true]){
    q.items=lleno?['sello','azar','dado2']:[];q.f=12;partida.round=final?10:2;
    const plan=G.FZ_VIAJES.planes(partida,0,'shibuya');
    assert.equal(plan.billete,!final&&!lleno);
    const nada=()=>{},A={S:partida,sleep:nada,focus:nada,hud:nada,act:nada,itemFx:nada,banner:nada,
      flowF:(_,i,n,opt)=>{assert(opt.src.position.y>0);q.f+=n}};
    await R.premio(0,A,op,plan);await R.premio(0,A,op,plan);
    assert.equal(q.f,12+(op&&!plan.billete?8:5));
    assert.equal(q.items.includes('neonTV'),!!op&&plan.billete);
    assert(q.items.length<=3);
  }
  console.log('Esferas, objetos y mirador · misión original, ocho desenlaces y cobro único correctos');
})().catch(e=>{console.error(e);process.exitCode=1});
{
const shibu=fs.readFileSync(archivo('fiesta-shibuya'),'utf8');
const estorba=Function(shibu.slice(shibu.indexOf('const estorbaTV='),shibu.indexOf('const occlude ='))+';return estorbaTV')();
const cam=new THREE.PerspectiveCamera(45,16/9,.1,100),obj=new THREE.Object3D();
const st={cam,despejarCiudad(){},camT:new THREE.Vector3(),look(a){this.camAt=a.clone();this._last=[];}};
const planos=Function('S','angTo','enlaceCamara',js.slice(js.indexOf('const planoDado ='),js.indexOf('// Velocidad de caída parabólica'))+';return planoDado')({st,pl:[{obj}],sby:true},()=>0,async()=>{});
for(const [k,n] of N.entries())for(const nd of [1,2,3]){
  obj.position.set(n.x,.3,n.z);
  planos(0,nd,false);cam.position.copy(st.camT);cam.lookAt(st.camAt);cam.updateMatrixWorld(true);
  const pies=obj.position.clone().project(cam);
  assert(pies.y>-.66&&pies.y<0,'pies bajo el HUD '+pies.y);
  for(let j=0;j<nd;j++)for(let paso=0;paso<=100;paso++){
    const v=carrusel(nd,j,paso/100*(nd-1),0,new THREE.Vector3()).add(obj.position);
    v.y+=4.65;v.project(cam);
    assert(v.y<.79&&Math.abs(v.x)<.82,'fuera de cuadro '+[k,nd,j,v.x,v.y]);
  }
  const t=st._last.tiroTV;
  assert(estorba([t.x-.5,t.x+.5,t.z,t.z+1,5],cam.position,t));
  assert(!estorba([t.x+12,t.x+14,t.z,t.z+2,7],cam.position,t));
  if(k===32)assert(estorba([-25,-18.6,-18.3,-6.1,11],cam.position,t),'fachada VS');
  if(k===21)assert(estorba([-23.15,-19.65,21.4,24.18,3.45],cam.position,t),'puesto');
}
console.log('Shibuya · cámara en 66 casillas con 1, 2 y 3 dados y oclusiones de la plaza.');
}
