const fs=require('fs'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(process.argv[2]+'/'+f+'.js','utf8');
const ctx=vm.createContext({imp:console.log,nDi(){},nImg(){return [80,80]},TextDecoder,TextEncoder,URL,URLSearchParams,assert,console});
const usar=t=>vm.runInContext(t,ctx);
for(const f of ['libera','nav','dom'])usar(read(f));
usar(`var pl=[0,1,2,3].map(i=>({c:{pj:'neko'},kind:'human',name:'P'+i})),mesa={pl,st:{cierresMini:new Set()}};
var colores=['#d11','#16e','#fc1','#192'];
var K={games:{FZK:{COLS:colores,pjCut:k=>'img/'+k+'.webp'},_fz:()=>mesa,_fzCOLS:colores,FZ_TEAM:{},FZ_CPU:()=>0}};
var G=K.games;
var ov=document.createElement('div');ov.id='fzov';document.body.appendChild(ov);
var pads=['DualSense','Pro Controller','Siri Remote','Xbox'].map((id,index)=>({id,index,buttons:[],axes:[]}));
navigator.getGamepads=()=>pads;
`);
for(const f of ['gamepad','gamepad-ayuda','fiesta-eq-mikoshi','diamante'])usar(read(f).replace('function panel(S,a){','G.panel=panel;function panel(S,a){'));
usar(`var J=G.FZ_DIAMANTE.iniciar([[0,2,3],[1]],()=>false);
const ui=G.panel(mesa,J);
for(let i=0;i<4;i++){
  const T=G.GP.targetsOf(i);
  assert.equal(T.btns.length,1);
  assert.equal(Boolean(T.stick),i!==1);
  if(T.stick){
    const e=T.stick;
    for(const [tipo,x] of [['pointerdown',20],['pointermove',72]])e.dispatchEvent(new PointerEvent(tipo,{clientX:x}));
    assert.equal(J.eje[i],1);
    e.dispatchEvent(new PointerEvent('pointercancel'));
    assert.equal(J.eje[i],0);
  }
}
ui.quitar();assert.equal(ov.children.length,0);assert.equal(mesa.st.cierresMini.size,0);`)
