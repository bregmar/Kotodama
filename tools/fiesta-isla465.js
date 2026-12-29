// node tools/fiesta-isla465.js
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(require.resolve('../'+f+'.js'),'utf8');
const T=new Function('window',leer('vendor/three')+';return window.THREE;')({});
const G={FZ_PRECIO_SELLO:()=>20},K={games:G},store={};
const win={THREE:T,matchMedia:()=>({matches:false})};
let paneles=0,visitas=0,retirados=0,bajamares=0;
const doc={createElement:()=>({
  remove(){if(this.montado){this.montado=false;paneles--;}},
  classList:{add(){},remove(){}},style:{setProperty(){}},
  getContext:()=>({fillRect(){},createLinearGradient:()=>({addColorStop(){}})})
})};
for(const f of ['fx2','miyajima'])new Function('window','K','localStorage','document',leer('fiesta-'+f))(win,K,store,doc);
const ruta=G.FZ_MIYAJIMA;
function juego(turnos,saldo=20,rama=0,compra=1,cpu=false){
  const s=new T.Scene(),host={closest:()=>({classList:{add(){},remove(){}},appendChild(p){p.montado=true;paneles++;}})};
  const vistos=new Set();
  const st={s,host,upd:[],orbOn:true,cam:{aspect:.47},async tween(ms,fn){
    for(const t of [0,.5,1]){fn(t);for(const f of st.upd)f(0,.04);}
    st.render2?.({render(mundo,cam){
      assert.ok(cam.position.toArray().every(Number.isFinite));
      mundo.updateMatrixWorld();
      const paso=mundo.getObjectByName('Bajamar · Itsukushima');
      if(paso?.visible){
        bajamares++;
        let piezas=0;
        paso.traverse(m=>{
          if(m.geometry){
            piezas++;
            assert(m.geometry.attributes.position.count>0);
          }
        });
        assert(piezas<=6);
      }
      mundo.traverse(o=>{
        assert(o.matrixWorld.elements.every(Number.isFinite));
        for(const pieza of [o.geometry,o.material]){
          if(pieza&&!vistos.has(pieza)){
            vistos.add(pieza);
            pieza.addEventListener('dispose',()=>{vistos.delete(pieza);retirados++;});
          }
        }
      });
    }});
  }};
  s.add(new T.HemisphereLight());
  const pl=[0,1].map(i=>{
    const obj=new T.Group();s.add(obj);obj.position.set(i,1,3);
    return {obj,sx:{shrine:0},f:saldo,lan:0,pos:30,hist:[17,29]};
  });
  const S={st,board:s,pl,round:1,rounds:turnos,mec:{}};
  G._fz=()=>S;
  const A={S,act(){},sfx:{},human:()=>!cpu,placeAll(){},addF(i,n){pl[i].f+=n;},hud(){},focus(){},async sleep(){},
    ask(html){return html.includes('Elige tu camino')?rama:html.includes('<h3>Sello')?compra:1;}};
  const paso=async(i=0)=>{
    visitas++;
    await ruta.cruzar(i,A);
    S.mec=JSON.parse(JSON.stringify(S.mec));
    assert(st.orbOn&&!st.render2&&!st.upd.length&&!st.finTravesia);
    assert.equal(paneles,0);
    assert.equal(vistos.size,0);
    assert.equal(pl[i].obj.parent,s);
    assert.deepEqual(pl[i].obj.position.toArray(),[i,1,3]);
    assert.equal(pl[i].pos,30);assert.deepEqual(pl[i].hist,[17,29]);
  };
  return {S,A,paso};
}
(async()=>{
  for(const turnos of [1,2,3])for(const rama of [0,1]){
    const {S,paso}=juego(turnos,20,rama),p=S.pl[0];
    for(let r=1;r<=turnos;r++){
      S.round=r;
      await paso();
      if(r===turnos)break;
      assert.equal(S.mec.isla[0].fase,3-turnos+r);
      assert(ruta.activo(S,0));
      assert(!ruta.activo(S,1));
      const previo=[p.f,p.lan,JSON.stringify(S.mec)];
      await paso();
      assert.deepEqual([p.f,p.lan,JSON.stringify(S.mec)],previo);
    }
    assert.equal(p.f,rama?5:3);assert.equal(p.lan,1);assert.equal(p.sx.shrine,1);
    assert.equal(p.book.length,1);
    assert(!ruta.activo(S,0));
    await paso();
    assert.equal(p.lan,1);assert.equal(p.f,rama?5:3);
  }
  {
    const {S,paso}=juego(3,14,1);
    await paso();await paso(1);
    S.round=2;await paso();
    assert.equal(S.mec.isla[1].fase,1);
    S.round=3;await paso(1);await paso();
    assert(!ruta.activo(S,1)&&!ruta.activo(S,0));
    S.pl.forEach(p=>{assert.equal(p.lan,0);assert.equal(p.f,14);});
  }
  {
    const {S,paso}=juego(2,20,0,0);
    await paso();S.round++;await paso();
    assert.equal(S.pl[0].f,23);assert.equal(S.pl[0].lan,0);
  }
  {
    const {S,paso}=juego(3,20,0,0,true);
    store.kFzCam='0';
    for(let j=1;j<=3;j++){S.round=j;await paso();}
    assert.equal(S.pl[0].lan,1);assert.equal(S.pl[0].f,5);
  }
  {
    const {S,A,paso}=juego(3);
    await paso();S.round=2;
    A.ask=()=>{S.st.dead=true;S.st.finTravesia();return new Promise(()=>{});};
    await paso();
    assert.equal(S.mec.isla[0].fase,1);assert.equal(S.pl[0].f,20);
    store.kFzIsla='0';S.st.dead=false;
    assert.equal(await ruta.cruzar(0,A),false);assert(!ruta.activo(S,0));
  }
  delete store.kFzIsla;delete store.kFzCam;
  assert(bajamares>0);
  {
    const {S,paso}=juego(10,20,1);
    const p=S.pl[0];
    for(const r of [1,2,3]){S.round=r;await paso();}
    assert(p.tesoroMarea&&p.abrigoRuta);
    assert.equal(p.f,5);
    const guardado=JSON.parse(JSON.stringify({...p,obj:null}));
    delete guardado.abrigoRuta;
    assert.equal(ruta.marea(S,guardado),'');
    assert(!guardado.abrigoRuta&&!guardado.impulsoRuta);
    for(const final of [true,false])for(const abrigoRuta of [true,false]){
      const q={abrigoRuta,lan:2,f:20};
      S.round=final?S.rounds:3;
      assert(ruta.marea(S,q));
      assert.equal(q.f,20);assert.equal(q.lan,2);
      assert.equal(!!q.impulsoRuta,!final&&abrigoRuta);
      assert.equal(q.abrigoRuta,abrigoRuta||!final);
    }
  }
  {
    const {S,paso}=juego(1,20,1);
    store.kFzMarea='0';const antes=bajamares;
    await paso();delete store.kFzMarea;
    assert.equal(antes,bajamares);
    assert(!S.pl[0].tesoroMarea);
  }
  console.log('Miyajima OK · '+visitas+' entradas y reanudaciones · '+retirados+' recursos retirados · 1–3 turnos, dos viajeros, compras, CPU, cierre y ahorro');
})().catch(e=>{console.error(e);process.exitCode=1;});
