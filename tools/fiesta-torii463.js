// node tools/fiesta-torii463.js
// Recorre la meta con las mallas reales de la calle, varas y santuario.
// La caja de cada portador reserva 1,90 m de ancho, incluidas las orejas.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
const G={FZ_BOARDS:[]};
global.K={games:G};
global.localStorage={};
const nada=()=>{};
const ctx=new Proxy({},{get:()=>()=>({addColorStop:nada})});
const nodo=()=>({
  getContext:()=>ctx,style:{},dataset:{},classList:{toggle:nada},
  appendChild:nada,remove:nada,replaceChildren:nada,querySelectorAll:()=>[nodo(),nodo()]
});
global.document={createElement:nodo,getElementById:nodo};
require('../vendor/three.js');
require('../fiesta-scene2.js');
require('../fiesta-equipos.js');
require('../fiesta-eq-mikoshi.js');
const T=THREE,E=G.FZ_EQ;
E.env=()=>null; E.pop=nada; E.sello=nada;
E.tapPads=()=>({el:{},off:nada});
G.FZ_CPU=()=>0;
G.FZK={img:nada,countdown:nada,tone:nada,sfx:{fan:nada},
  makeMon(pc){const mon=new T.Group();mon.userData={h:1.28,w:1.03,pc};return mon;}
};
const pl=['neko','kitsune','kodama','kappa'].map(pj=>({c:{pj}}));
const juego=G.FZ_CURM=G.FZ_TEAM.mikoshi;
let cuadros=0;
async function correr(ancho,alto,hz,ventaja,arces){
  const asp=ancho/alto,v=()=>new T.Vector3();
  const st={cam:new T.PerspectiveCamera(asp<.8?60:45,asp,.1,500),
    camP:v(),camT:v(),camAt:v(),upd:[],confetti:nada,burst:nada,
    newScene:()=>new T.Scene(), setScene(s){this.s=s;},
    edicion:arces?'e:mikoshi':'',
    tween(ms,fn){for(let i=0;i<=hz;i++){fn(i/hz);medir(true);}}
  };
  let P,TM,pilares,umbral;
  function medir(cierre){
    cuadros++;
    const cerca=pilares.find(p=>p.poste.position.z>0).poste;
    assert.equal(cerca.visible,asp<.9,'El poste del primer plano debe quedar fuera de la foto lateral');
    for(const tm of TM){
      const caja=new T.Box3().setFromObject(tm.m);
      assert(caja.min.y>=.009,'El mikoshi atraviesa el adoquín');
      assert(!caja.intersectsBox(umbral),'El fénix choca con el dintel');
      for (const {base,farol} of pilares){
        assert(!farol.intersectsBox(caja),'Contacto del santuario con el farol');
        assert(!base.intersectsBox(caja),'Contacto del santuario con el torii');
        for (const i of tm.mem) {
          const p=P[i].mon.position;
          const cuerpo=new T.Box3(v().set(p.x-.95,0,p.z-.95),v().set(p.x+.95,2,p.z+.95));
          assert(!farol.intersectsBox(cuerpo),'Contacto del portador con el farol');
          assert(!base.intersectsBox(cuerpo),'Contacto del portador con el torii');
        }
      }
      if(cierre)assert.equal(tm.ring.visible,false);
    }
  }
  let impulso;
  G.FZM={clock:()=>({rm:nada,set:nada}),runLoop(_,paso){
    ({P,TM}=global._mkD);
    // Un solo dibujo une poste y farol. El segundo cuelga sobre la calle,
    // por lo que su caja se mide aparte. Comprobar todos los vértices.
    pilares=st.s.children.filter(e=>e.name==='pilar-mikoshi').map(poste=>{
      const pos=poste.geometry.attributes.position,base=new T.Box3(),farol=new T.Box3();
      for(let i=0;i<pos.count;i++){
        const p=v().fromBufferAttribute(pos,i),caja=Math.abs(p.z)>.63 ? farol : base;
        caja.expandByPoint(p.add(poste.position));
      }
      assert(!farol.isEmpty()&&!base.isEmpty());
      return {poste,base,farol};
    });
    assert.deepEqual(pilares.map(p=>p.poste.position.z),[3,-9]);
    umbral=new T.Box3().setFromObject(st.s.getObjectByName('dintel-mikoshi'));
    const tap=global._mkD.tap;
    const turno=TM[0],otra=TM[1];
    assert.equal(turno.clave,otra.clave);
    const pulso=(n,i)=>{paso(n*.2,.2);bolsa.add(turno.clave);tap(i,turno.clave);};
    tap(1,turno.clave);
    assert.equal(turno.steps,0);
    tap(0,'L'===turno.clave?'U':'L');
    assert.equal(turno.steps,0);
    const bolsa=new Set();
    paso(.2,.2);for(let j=0;j<3;j++)pulso(2+j,j%2);
    paso(1,.2);turno.v=2.2;const prev=turno.v;
    bolsa.add(turno.clave);tap(1,turno.clave);
    assert.equal(bolsa.size,4);
    assert.equal(turno.steps,4);
    impulso=TM[0].v-prev;
    assert(impulso>0);
    TM[0].x=134;TM[1].x=134+ventaja;
    for (const tm of TM)tm.v=6;
    const dt=1/hz;
    for(let n=1;n<5*hz;n++){
      const fin=paso(n*dt,dt);
      medir();
      if(fin)return;
    }
    assert.fail('La llegada no terminó');
  }};
  const r=await juego.run({pl,st,teams:[[0,1],[2,3]]});
  assert.equal(r.win,ventaja===0?-1:ventaja>0?1:0);
  assert(Math.abs(impulso-(arces?3.68:3.22))<.0001);
  for(const p of P){
    const o=p.mon;
    const giro=Math.atan2(st.camP.x-o.position.x,st.camP.z-o.position.z);
    assert(Math.cos(giro-o.rotation.y)>.99,'Los portadores deben girar al público');
  }
  assert.equal(global._mkD,undefined);
}
(async()=>{
 for(const [w,h] of [[390,844],[1180,820],[820,1180],[844,390]])
   for(const fps of [30,60,120]) for(const distancia of [-.21,0,.21])
     await correr(w,h,fps,distancia,fps===60);
 console.log('36 llegadas, cuatro formatos, arces, victorias, empates y '+cuadros+' cuadros sin contacto.');
})().catch(e=>{console.error(e);process.exitCode=1;});
