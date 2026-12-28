// Desde la raíz, node tools/fiesta-estaciones.js. Solo usa el Three de Kotodama.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const leer=archivo=>fs.readFileSync(archivo,'utf8');
const TH=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const ids='sensoji chureito katsuoji kinkakuji ginkakuji yasaka nara shibuya kasuga zojoji'.split(' ');
const aves=new Function('K','window','localStorage',leer('fiesta-aves.js'));
const fx=new Function('K','window','localStorage','document',leer('fiesta-fx.js'));
// El color se revisa en navegador. Aquí solo necesitamos el lienzo para
// comprobar las referencias y la orientación del cielo de cada escenario.
const ctx=new Proxy({}, {get:(_,k)=>k==='globalAlpha'?1:()=>ctx});
const doc={createElement:()=>({getContext:()=>ctx})};

function tablero(id,opt={},reduce=false){
  const s=new TH.Scene(), cam=new TH.PerspectiveCamera();
  const st={s,cam,camAt:new TH.Vector3(),upd:[],r:{}};
  const S={bi:0,cur:0,who:0,round:1,tiles:[{g:new TH.Group()}],
    pl:[{pos:0,obj:new TH.Group()}],nodes:[{nx:[1]}],st};
  cam.position.set(1,3,7);
  let sonidos=0;
  const G={_fz:()=>S,FZ_BOARDS:[{id}],FZ_OIDO:{fauna(stage,p){
    assert.equal(stage,st);
    assert.ok(p.y<.3 && Math.hypot(p.x,p.z)>.7,'aterrizaje en la casilla');
    sonidos++;
  }}};
  const win={THREE:TH,matchMedia:()=>({matches:reduce})};
  fx({games:G},win,opt,doc);
  aves({games:G},win,opt);
  G.FZ_AVES.visita(st,S,id);
  const tick=(dt=1/60)=>{for(const f of st.upd) f(0,dt);};
  return {G,st,S,s,tick,sonidos:()=>sonidos};
}

const poses=new Set(), motivos=new Set();
for(const id of ids){
  const {st,S,s,tick,sonidos}=tablero(id);
  assert.equal(st.upd.length,1);
  assert.equal(s.children.length,2);
  const adorno=s.children.find(o=>o.isInstancedMesh), ave=s.children.find(o=>o.isGroup);
  assert.ok(adorno.isInstancedMesh && adorno.count<=7);
  // La punta de ambas mitades debe coincidir al cerrarse. Comparar
  // vértices reales en coordenadas locales de la cabeza, antes de cantar.
  const extremo=pieza=>{
    const p=pieza.geometry.attributes.position;
    let k=0;
    for(let i=1;i<p.count;i++) if(p.getZ(i)>p.getZ(k))k=i;
    return new TH.Vector3().fromBufferAttribute(p,k);
  };
  const boca=ave.getObjectByName('fz-pico-inferior');
  assert.ok(extremo(boca).add(boca.position).distanceTo(extremo(boca.parent))<1e-5,id+' pico');
  motivos.add(adorno.name);
  const origen=s.children.slice();
  let firma='';
  for(let ronda=1;ronda<=25;ronda++){
    S.round=ronda;
    const hz=[30,60,120][ronda%3];
    for(let i=1;i<=4*hz;i++){
      tick(1/hz);
      if(i===1.5*hz){
        assert.equal(S.aveTablero,ave);
        assert.ok(ave.visible && adorno.visible);
        assert.ok(adorno.instanceMatrix.array.every(Number.isFinite));
        ave.updateMatrixWorld();
        const valores=[];
        ave.traverse(n=>{
          assert.ok(n.matrixWorld.elements.every(Number.isFinite));
          if(n.isMesh) valores.push(...n.quaternion.toArray().map(x=>x.toFixed(3)));
        });
        if(ronda===1) firma=valores.join(',');
        else if(ronda%2===1) assert.equal(valores.join(','),firma,'independencia de frecuencia '+id);
      }
    }
    assert.equal(sonidos(),ronda);
    assert.ok(!ave.visible && !adorno.visible && !S.aveTablero);
    assert.ok(s.children.length===2 && s.children.every((o,i)=>origen[i]===o));
  }
  poses.add(firma);
  S.round++;
  S.nodes[0].cost=2; tick(); assert.ok(!ave.visible);
  S.nodes[0].cost=0; S.pl.push({pos:0}); tick(); assert.ok(!ave.visible);
  S.pl.pop();
  for(let i=0;i<70;i++)tick();
  assert.ok(ave.visible && adorno.visible);
  S.consultaMapa={};tick();assert.ok(!ave.visible&&!adorno.visible&&!S.aveTablero);
  delete S.consultaMapa;
  S.round++;tick();st.s=new TH.Scene();tick();
  assert.ok(!ave.visible&&!adorno.visible&&!S.aveTablero);
}
assert.equal(poses.size,10);
assert.equal(motivos.size,10);
for(const [opt,reduce] of [[{},true],[{kFzVisita:'0'}],[{kFzAves:'0'}]]){
  const {s,st}=tablero(ids[0],opt,reduce);
  assert.equal(s.children.length,0);
  assert.equal(st.upd.length,0);
}
function espejo(id,opt={},reduce=false){
  const {G,st,S,s}=tablero(id,opt,reduce), FX=G.FZ_FX;
  const paleta={sky:['#124784','#98caff','#ffdada'],sunPos:[12,24,10]};
  FX.mood(st,S,paleta);
  const domo=s.children.find(m=>m.geometry?.type==='SphereGeometry');
  const material=FX.water({},paleta);
  const paso=t=>st.upd.forEach(f=>f(t,0));
  return {FX,material,domo,paso};
}
for(const id of [...ids,'sinPerfil']){
  const {FX,material,domo,paso}=espejo(id);
  const {uDomo,uGiro}=material.uniforms;
  assert.equal(uDomo.value,domo.material.map);
  for(const t of [0,19,357,2704]){
    paso(t);
    assert.equal(uGiro.value,-domo.rotation.y/(2*Math.PI),id);
  }
  assert.equal(uGiro.value===.25,id!=='sinPerfil');
  if(id==='kinkakuji'||id==='ginkakuji'){
    const templo=new TH.Group(), oro=id==='kinkakuji';
    assert.equal(FX.reflejarPabellon({material},templo,oro),true);
    assert.equal(material.defines.PABELLON,oro?1:2);
    assert.equal(material.uniforms.uTemplo.value,templo.position);
    assert.equal(material.uniforms.uMedida.value,templo.scale);
  }
}
for(const [opt,reduce] of [[{},true],[{kFzAgua:'0'}],[{kFzCielo:'0'}]]){
  const {FX,material}=espejo('kinkakuji',opt,reduce);
  assert.equal(FX.reflejarPabellon({material},new TH.Group(),true),false);
}
console.log('10 encuentros en 25 rondas a 30, 60 y 120 Hz, pausas, retirada, sonido y enlace de pabellones verificados.');
