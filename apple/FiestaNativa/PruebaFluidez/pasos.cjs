// Desde la carpeta de guiones exportados. Se ejecuta en PruebaGuardado/revisa.py.
// Cuenta recursos de Three sin sustituir las funciones de dados ni de pisada.
'use strict';
const fs = require('node:fs'), assert = require('node:assert/strict'), path = require('node:path');
const raiz = path.resolve(__dirname,'../../..');
const win = {matchMedia:()=>({matches:true})};
new Function('window','self',fs.readFileSync(raiz+'/vendor/three.js','utf8'))(win,win);
const TH = win.THREE;
const ids = ['sensoji','chureito','katsuoji','kinkakuji','ginkakuji','yasaka','nara','shibuya','kasuga','zojoji'];
async function serie(dir, carga) {
  const src = f=>fs.readFileSync(path.join(dir,f),'utf8'), js=src('fiesta.js');
  const corte=(a,b)=>{
    const i=js.indexOf(a),j=js.indexOf(b,i);
    assert(i>=0&&j>i,a);
    return js.slice(i,j)+'\n';
  };
  const G={FZ_BOARDS:ids.map(id=>({id}))}, K={games:G};
  let S, caras=0, flechas=0, enTirada=0, nAros=0, pasos=0, partidas=0;
  const vistos=new Map(), aros=new Set();
  const anotar=x=>{
    vistos.set(x,0);x.addEventListener('dispose',()=>vistos.set(x,vistos.get(x)+1));return x;
  };
  const letras=[];
  const ctx = new Proxy({
    createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
    fillText(n){if(/^\d$/.test(n))letras.push(Number(n))}
  },{get:(obj,k)=>obj[k]||(()=>{})});
  function canvasTex(w,h,dibuja) {
    if (w===320) dibuja(ctx);
    if(w===320)caras++;
    if(w===128)flechas++;
    return anotar(new TH.CanvasTexture({width:w,height:h}));
  }
  const entorno = new Function('T','G','window','canvasTex','removeEventListener',
    'let S;const COLS=["#00ffff"],KC={},music={},bell=()=>{};\n'+
    corte('const PJ_TEX =','const mapasModelo =')+
    corte('const texOf =','let upTrack =')+'let upTrack;\n'+
    corte('const vigilarTablero =','const freeScene =')+
    corte('class Stage {','// ---------- tablero (grafo')+
    // El reloj fsF solo existe en web. Ambos motores comparten estos dos límites.
    corte('const roundBox =','const DIE_Q =')+
    corte('const PENT =','// estampa roja estilo')+
    'return {Stage,roundBox,stepBadge,stepFx,depurarTablero,vigilarTablero,inicia:s=>{S=s}}'
  )(()=>TH,G,win,canvasTex,()=>{});
  G._fz=()=>S;
  G.FZK={canvasTex,roundBox:x=>anotar(entorno.roundBox(x))};
  new Function('K','window',src('fiesta-dados.js'))(K,win);
  const D=G.FZ_DADOS;
  function abrir(bi) {
    const s=new TH.Scene(), st=Object.assign(Object.create(entorno.Stage.prototype),{
      s,glow:new TH.CanvasTexture({}),keep:new Set([s]),retiros:new Map(),upd:[],burst(){},tween:()=>Promise.resolve(),
      r:{dispose(){},domElement:{remove(){}}}
    });
    entorno.vigilarTablero(st,s);
    S={bi,st,pts:[],pl:[{obj:new TH.Group()}],tiles:[{k:'blue',g:new TH.Group(),
      top:{material:new TH.MeshStandardMaterial()}}]};
    s.add(S.tiles[0].g);
    entorno.inicia(S);
    return st;
  }
  const comprobar=()=>{
    for(const [obj,n] of vistos)assert.equal(n,1,'liberaciones de '+obj.type);
    vistos.clear();aros.clear();
  };
  for(let bi=0;bi<ids.length;bi++) {
    const st=abrir(bi);
    const subidas=[], lote=[];
    if(carga) {
      await D.cargarTV(st,k=>lote.push(subidas.length),m=>subidas.push(m),()=>{});
      assert.deepEqual(lote,[2,4]);
      assert.equal(subidas.length,6);
      assert.equal(st.moldeDado.th,D.theme());
    }
    const prev=caras;
    for(let turno=0;turno<100;turno++){
      const dados=Array.from({length:1+turno%3},()=>D.make(D.theme(),st));
      for(const dado of dados){
        st.s.add(dado);
        if(carga)dado.material.forEach((m,i)=>assert.equal(m.map,subidas[i]));
        D.retirar(dado);
      }
      const sello=entorno.stepBadge(0,6);
      for(let k=0;k<6;k++) {
        entorno.stepFx(0,0,k,k===5);
        const a=S.tiles[0].g.children.find(c=>c.isMesh).geometry;
        if(!aros.has(a)){aros.add(anotar(a));nAros++}
        pasos++;
        await Promise.resolve();
        assert.equal(S.tiles[0].g.children.length,0);
      }
      await sello.userData.off();
      entorno.depurarTablero(st,st.s);
    }
    enTirada+=caras-prev;
    assert.deepEqual(letras.splice(0),[1,6,2,5,3,4]);
    assert.equal(aros.size,carga?1:600);
    assert.equal(st.upd.length,0);
    st.dispose();st.dispose();comprobar();partidas++;
  }
  assert.equal(caras,60);assert.equal(enTirada,carga?0:60);
  assert.equal(flechas,carga?10:1000);
  console.log(JSON.stringify({partidas,pasos,enTirada,flechas,nAros}));
  if(carga) {
    for(const motivo of ['salida','fallo','interrupción']){
      const st=abrir(3);
      if(motivo==='fallo'){
        await assert.rejects(D.cargarTV(st,()=>{},()=>{throw Error('subida')},()=>{}),/subida/);
        assert(!st.moldeDado);
        const dado=D.make(D.theme(),st);D.retirar(dado);
      } else if(motivo==='salida'){
        await D.cargarTV(st,()=>st.dispose(),()=>{},()=>{});
        assert(!st.moldeDado);
      } else {
        await D.cargarTV(st,()=>{},()=>{},()=>{});
        entorno.stepBadge(0,5);
        entorno.stepFx(0,0,0,false);
        anotar(st.aroTV);
      }
      st.dispose();await Promise.resolve();comprobar();
    }
  }
}
(async()=>{await serie(raiz,false);await serie('.',true)})().catch(e=>{console.error(e);process.exitCode=1});
