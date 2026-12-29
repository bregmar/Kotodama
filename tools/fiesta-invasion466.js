// node tools/fiesta-invasion466.js
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../fiesta-pixel.js'),'utf8');
const nada=()=>{},clases={add:nada,remove:nada},paneles=new Set();
const mesa={classList:clases,appendChild:q=>paneles.add(q)};
const doc={querySelectorAll:()=>[],createElement:()=>({
  style:{},getContext:()=>({clearRect:nada}),querySelector(){return this;},
  remove(){paneles.delete(this);}
})};
const storage={},win={CSS:{supports:()=>true},matchMedia:()=>({matches:false})};
const G={FZ_BOARDS:[{id:'shibuya'}]};
new Function('K','window','localStorage','document',src)({games:G},win,storage,doc);
const F=G.FZ_PIXEL;
F.pintar=nada;
async function comprobar(estado){
  let escenas=0,ms=0;
  F.capa=()=>{escenas++;return {cv:{style:{}},soltar:()=>escenas--};};
  const st={host:{parentElement:mesa},ahorro:estado==='ahorro'};
  const s={bi:0,pl:[{},{}],round:6,rounds:25,st,mec:{pixel:{desde:6,hasta:10}}};
  const A={S:s,hud:nada};G._fz=()=>s;
  win.matchMedia=()=>({matches:estado==='quieto'});
  storage.kFzInvasion=estado==='apagado'?'0':'1';
  let anterior=-1;
  st.tween=async(dur,f)=>{
    ms=dur;
    for(let j=0;j<=120;j++){
      f(j/120);
      if(estado==='normal'&&s.round===6){
        const u=st.neo.invasion;
        assert(u>=anterior&&u<=1);anterior=u;
      }else assert.equal(st.neo?.invasion,undefined);
    }
  };
  await F.paso(A,estado==='reanudar');
  assert.equal(ms,({normal:3920,ahorro:1250,quieto:1250,apagado:3050,reanudar:0})[estado]);
  assert.equal(paneles.size,0);assert.equal(escenas,1);assert.equal(st.neo.invasion,undefined);
  assert(!st.neo.escena.cv.style.clipPath);
  assert(s.mec.pixel.anuncio);
  await F.paso(A);assert.equal(escenas,1);
  s.round=11;await F.paso(A);
  assert(s.mec.pixel.vuelta);assert.equal(paneles.size,0);assert.equal(escenas,0);
}
(async()=>{
  for(let j=0;j<20;j++)for(const modo of ['normal','ahorro','quieto','apagado','reanudar'])await comprobar(modo);
  console.log('100 transiciones de ida y vuelta. Sin paneles ni lienzos retenidos.');
})().catch(e=>{console.error(e);process.exitCode=1;});
