// node tools/fiesta-panorama.js. Prueba la entrada de FX.mood y el reloj
// real de los efectos. Las comparativas de dibujo se hacen en WebGL.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const leer=nombre=>fs.readFileSync(nombre,'utf8');
const T=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const fx=new Function('K','window','localStorage','document',leer('fiesta-fx.js'));
const ctx=new Proxy({},{get:(_,k)=>k==='globalAlpha'?1:()=>ctx});
const doc={createElement:()=>({getContext:()=>ctx})};
const ids='sensoji chureito katsuoji kinkakuji ginkakuji yasaka nara shibuya kasuga zojoji'.split(' ');
const op={sky:['#124784','#98caff','#ffdada'],sunPos:[12,24,10],hemi:[0xe8efff,0x554421],fog:[0xadcdee,40,165]};

function escena(id,almacen={},reduce=false){
  const s=new T.Scene(), cam=new T.PerspectiveCamera(43,1180/820,.1,400);
  const st={s,cam,camAt:new T.Vector3(0,.88,0),upd:[],r:{}};
  cam.position.set(0,1.98,5);
  s.fog=new T.Fog(0,40,140);
  s.add(new T.HemisphereLight());
  const S={st,bi:0,round:1,rounds:25,cur:0,who:0,pl:[{obj:new T.Group()}]};
  const sonidos=[];
  const G={FZ_BOARDS:[{id}],_fz:()=>S,FZ_OIDO:{evento:(evento,mapa)=>{
    assert.deepEqual([evento,mapa],['paisaje',id]);sonidos.push(S.round);
  }}};
  fx({games:G},{THREE:T,matchMedia:()=>({matches:reduce})},almacen,doc);
  G.FZ_FX.mood(st,S,op);
  let reloj=0;
  const paso=(n,hz=30)=>{
    const dt=1/hz;
    for(let j=0;j<n;j++){
      reloj+=dt;
      for(const f of st.upd)f(reloj,dt);
    }
  };
  const lote=s.getObjectByName('fz-panorama'),bruma=s.getObjectByName('fz-bruma');
  const registro=s.userData.festival;
  return {G,s,S,st,lote,bruma,registro,paso,sonidos};
}

const siluetas=new Set();
for(const id of ids){
  const almacen={},variantes=new Set(),paletas=new Set();
  for(let partida=0;partida<6;partida++){
    const {G,S,s,paso,lote,bruma,registro,sonidos}=escena(id,almacen);
    const {position,tinta,rama}=lote.geometry.attributes;
    assert.ok(lote.isInstancedMesh && lote.count<=13 && bruma.isMesh);
    assert.equal(position.count,tinta.count);assert.equal(tinta.count,rama.count);
    for(const a of [position,tinta,rama])assert.ok(a.array.every(Number.isFinite));
    siluetas.add(position.count);
    const caras=position.count*lote.count/3+bruma.geometry.attributes.position.count/3;
    assert.ok(caras<8000,id+' presupuesto de triángulos '+caras);
    const luz=s.children.find(o=>o.isHemisphereLight),luces=s.children.filter(o=>o.isLight);
    const inicial=luz.groundColor.clone(), original=s.fog.color.clone(), total=s.children.length;
    const agua=G.FZ_FX.water({},op);
    assert.equal(agua.uniforms.uOla,registro.viento);
    const mat=G.FZ_FX.wind(new T.MeshStandardMaterial(),.065,'pradera');
    const sh={uniforms:{},vertexShader:'#include <begin_vertex>'};mat.onBeforeCompile(sh);
    assert.equal(sh.uniforms.uOla,registro.viento);
    S.who=null;paso(40);assert.equal(sonidos.length,0);
    S.who=0;
    const azar=Math.random;
    try {
      Math.random=()=>{throw new Error('No se puede alterar el azar de la partida');};
      const hz=[30,60,120][partida%3];
      paso(4*hz,hz);
      assert.deepEqual(sonidos,[1]);
      assert.ok(lote.visible && bruma.visible);
      assert.ok(lote.instanceMatrix.array.every(Number.isFinite));
      assert.ok(lote.instanceColor.array.every(Number.isFinite));
      assert.ok(registro.pulso.value>.94 && registro.viento.value[3]>.94);
      assert.ok(!s.fog.color.equals(original) && !luz.groundColor.equals(inicial));
      variantes.add(registro.variante);paletas.add(lote.instanceColor.array.join(','));
      assert.equal(lote.material.uniforms.uGala.value,partida%3===2?1:0);
      paso(9*hz,hz);
      assert.ok(!lote.visible && !registro.pulso.value && !registro.viento.value[3]);
      assert.ok(s.fog.color.equals(original) && luz.groundColor.equals(inicial));
      if(partida<3){
        for(S.round=2;S.round<=25;S.round++){
          paso(244,20);
          assert.ok(!lote.visible && !registro.pulso.value);
          assert.equal(s.children.length,total);
        }
        if(!partida) assert.deepEqual(sonidos,[1,4,7,10,13,16,19,22,25]);
        assert.ok(sonidos.length<=9 && sonidos[sonidos.length-1]===25);
        assert.ok(sonidos.every((r,i)=>!i || r-sonidos[i-1]>=2));
        assert.ok(s.children.filter(o=>o.isLight).every((o,i)=>o===luces[i]));
        if(!partida)console.log(id+' · '+caras+' triángulos adicionales, dos llamadas de dibujo como máximo');
      }
    } finally { Math.random=azar; }
  }
  assert.equal(variantes.size,6);
  assert.equal(paletas.size,6,id+' tintes');
  assert.equal(almacen['kFzEstacion_'+id],6);
}
assert.equal(siluetas.size,10);

// Al mover la cámara al lado contrario, la formación se queda en el
// mundo y desaparece del campo de juego sin seguir al personaje.
{
  const p=escena('chureito');p.paso(90);
  const origen=p.lote.position.clone();
  p.st.cam.position.z=-5;p.paso(1);
  assert.ok(!p.lote.visible && p.lote.position.equals(origen));
  p.st.cam.position.z=5;p.paso(1);
  assert.ok(p.lote.visible && p.sonidos.length===1);
}

for(const bloquea of [p=>p.S.consultaMapa={},p=>p.G.FZ_CURM={},p=>p.st.render2=true,
  p=>p.st.free=true,p=>p.st.dofOff=true,p=>p.st.s=new T.Scene()]){
  const p=escena('chureito');p.paso(90);
  assert.ok(p.lote.visible && p.registro.pulso.value);
  bloquea(p);p.paso(1);
  assert.ok(!p.lote.visible && !p.bruma.visible && !p.registro.pulso.value && !p.registro.viento.value[3]);
}
for(const [opt,reduce] of [[{},true],[{kFzPanorama:'0'}],[{kFzCielo:'0'}],[{kFzAire:'0'}]]){
  const p=escena('zojoji',opt,reduce);
  p.paso(90);assert.ok(!p.lote && !p.bruma && !p.registro && !p.sonidos.length);
}
console.log('Diez panoramas, seis visitas por tablero, 25 rondas de efectos y retirada sin alterar los dados.');
