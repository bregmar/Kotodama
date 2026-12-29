// node tools/fiesta-zorro463.js
// Ejercita el flujo real de robo y el montaje de los refugios sin GPU.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={};
let calma=false;
global.matchMedia=()=>({matches:calma});
const nada=()=>{};
const ctx=new Proxy({},{get:()=>()=>({addColorStop:nada})});
global.document={addEventListener:nada,createElement:()=>({getContext:()=>ctx,style:{}})};
global.K={games:{}};
require('../vendor/three.js');
const G=K.games,T=THREE;
for(const f of ['mapa','boards','scene','fx2','scene2','nara','shibuya','mecanica','noche','jizo','miyajima'])require('../fiesta-'+f+'.js');
const v=()=>new T.Vector3();
let pruebas=0,cuadros=0;
async function ensayo(bi,f,aspect,modo='normal'){
  const {N,shrine,start}=G.FZ_LAYOUT[bi]();
  const jugador={obj:new T.Group(),name:'J1',pos:start,f};
  const S={bi,pl:[jugador],nodes:N,shrineAt:shrine,startAt:start,mec:{zorro:3},mecX:{}};
  const X=S.mecX;
  let montaje=false,guardia,veces=0,t=0,resultado=false,marcas=0;
  const voces=[];
  K.VOZ={zorro:e=>voces.push(e)};
  calma=modo==='calma';
  const st=S.st={s:new T.Scene(),cam:new T.PerspectiveCamera(aspect<.8?60:45,aspect,.1,400),
    camP:v(),camT:v(),camAt:v(),portrait:aspect<.86,ahorro:modo==='ahorro',upd:[],glow:null,
    look(at){this.camAt.copy(at);this.camP.copy(at).add(v().set(2,3,9));},
    burst:nada,async tween(ms,fn,e=x=>x){
      for(let n=0;n<=16;n++){
        cuadros++;
        t+=ms/16000;fn(e(n/16),n/16);
        this.upd.forEach(f=>f(t,ms/16000));
        const carga=X.den?.getObjectByName('ofrenda-zorro');
        if(!carga)continue;
        if(modo==='salir'&&n===6)throw Error('interrumpir');
        montaje=true;
        assert.equal(X.fsign.visible,false);
        assert(X.keeper.visible&&guardia.visible);
        assert.equal(carga.children.length,Math.min(3,f)*(calma||st.ahorro?1:5));
        this.cam.position.copy(st.camP);this.cam.lookAt(st.camAt);this.cam.updateMatrixWorld();
        for(const o of carga.children){
          if(!o.visible)continue;
          const p=o.getWorldPosition(v()).project(this.cam);
          assert(Math.abs(p.x)<.981&&Math.abs(p.y)<.95&&p.z<1,'Ficha fuera del plano');
        }
      }
    }
  };
  const A={S,sleep:nada,focus:()=>{resultado=true;},act:nada,banner:nada,flowF(i,dst,n){
    assert.equal(i,0);assert.equal(dst,null);veces++;
    const pago=Math.min(n,jugador.f);jugador.f-=pago;return pago;
  }};
  G.FZ_MECA.fox0.setup(st,S);
  await Promise.resolve();
  assert(X.den&&X.kf&&X.keeper,'Refugio del tablero '+bi);
  const inicio=st.upd.length,antes=st.s.children.length,postura=X.keeper.position.clone();
  guardia=X.kf;
  if(modo==='espera'){X.kf=null;guardia=X.thief;}
  jugador.pos=N.findIndex(n=>n.k==='fox');
  jugador.obj.position.copy(G.FZ_MECA.util.tilePos(S,jugador.pos));
  G.FZ_JUICE={coin:{mallet(){marcas++;}}};
  if(modo==='salir')await assert.rejects(G.FZ_MECA.fox(0,A),/interrumpir/);
  else await G.FZ_MECA.fox(0,A);
  const pago=Math.min(f,3);
  assert.equal(veces,pago?1:0);
  assert.equal(S.mec.zorro,3+pago);assert.equal(jugador.f,f-pago);
  assert.deepEqual(voces,['entrada',pago?'botin':'vacio']);
  if(modo!=='salir')assert.equal(marcas,pago);
  assert.equal(montaje,pago>0);
  assert.equal(resultado,modo!=='salir');
  assert(X.keeper.position.equals(postura)&&X.keeper.visible&&X.fsign.visible);
  assert.equal(X.den.getObjectByName('ofrenda-zorro'),undefined);
  assert.equal(X.thiefOut,0);assert.equal(X.thief.parent,null);
  assert.equal(X.den.userData.jw.scale.x,1);
  assert.equal(st.s.children.length,antes);assert.equal(st.upd.length,inicio);
  pruebas++;
}
(async()=>{
  for(let bi=0;bi<G.FZ_BOARDS.length;bi++)for(const f of [0,1,2,7])
    await ensayo(bi,f,[1180/820,390/844,844/390,820/1180][Math.min(3,f)]);
  for(const modo of ['salir','ahorro','calma','espera'])await ensayo(3,3,390/844,modo);
  console.log(pruebas+' robos y '+cuadros+' cuadros. Datos, cámara y retirada correctos.');
})().catch(e=>{console.error(e);process.exitCode=1;});
