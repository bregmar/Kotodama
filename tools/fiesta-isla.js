// node tools/fiesta-isla.js
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(f,'utf8');
const THREE=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={FZ_PRECIO_SELLO:()=>20},K={games:G},store={},win={THREE,matchMedia:()=>({matches:false})};
const panel={remove(){},classList:{add(){},remove(){}},style:{setProperty(){}}};
const doc={createElement:()=>({...panel,getContext:()=>({fillRect(){},createLinearGradient:()=>({addColorStop(){}})})})};
for(const f of ['fx2','miyajima'])new Function('window','K','localStorage','document',leer('fiesta-'+f+'.js'))(win,K,store,doc);
async function caso(ruta,compra,saldo,humano=true,cerrar=false){
  const s=new THREE.Scene(),obj=new THREE.Group(),host={closest:()=>({...panel,appendChild(){}})};
  const muestras=[];
  obj.userData={flyer:1,pj:'hakuryu',hold:false,snap(){muestras.push(!!this.pedestal);}};
  const sol=new THREE.HemisphereLight();s.add(sol,obj);obj.position.set(2,1,3);
  const st={s,host,upd:[],orbOn:true,cam:{aspect:.47},async tween(ms,fn){
    for(let i=0;i<5;i++){fn(i/4);for(const f of st.upd)f(0,.04);}
    st.render2?.({render(mundo,cam){
      assert.ok(cam.position.toArray().every(Number.isFinite));
      mundo.updateMatrixWorld();
      mundo.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
    }});
  }};
  const p={obj,sx:{shrine:0},f:saldo,lan:1,pos:30,hist:[17,29]},S={board:s,st,pl:[p],round:9};
  G._fz=()=>S;
  const opciones=[1,ruta,compra],A={S,act(){},sfx:{},human:()=>humano,placeAll(){},hud(){},focus(){},async sleep(){},
    ask(){if(cerrar&&opciones.length===2){st.finTravesia();st.dead=true;return new Promise(()=>{});}return opciones.shift();}};
  assert.equal(await G.FZ_MIYAJIMA.cruzar(0,A),humano||saldo>=20);
  const gana=saldo>=20&&(!humano||compra)&&!cerrar;
  assert.equal(p.f,saldo-(gana?20:0));assert.equal(p.lan,gana?2:1);assert.equal(p.sx.shrine,gana?1:0);
  assert.equal(p.book?.length||0,gana?1:0);
  if(gana)assert.equal(p.book[0].id,'miyajima');
  if(gana)assert.equal(await G.FZ_MIYAJIMA.cruzar(0,A),false);
  assert.equal(obj.userData.hold,false);
  assert(!('pedestal' in obj.userData)&&!('cap' in obj.userData));
  assert.deepEqual(muestras,humano||saldo>=20?[true,false]:[]);
  assert.deepEqual(p.hist,[17,29]);assert.equal(p.pos,30);assert.equal(s.children.length,2);
  assert.equal(obj.parent,s);assert.deepEqual(obj.position.toArray(),[2,1,3]);
  assert.ok(st.orbOn&&!st.render2&&!st.upd.length&&!st.finTravesia);
}
(async()=>{
  for(const ruta of [0,1])for(const compra of [0,1])for(const saldo of [19,20,40])await caso(ruta,compra,saldo);
  await caso(0,1,20,false);await caso(1,1,9,false);await caso(1,1,20,true,true);
  console.log('15 viajes · dos rutas, fondos, sello único, CPU, cancelación, posición, historial y limpieza');
})();
