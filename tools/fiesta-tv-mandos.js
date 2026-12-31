// node tools/fiesta-tv-mandos.js [carpeta de guiones ya exportados]
// Sin SDK de Apple. Usa el mismo corte de juego.sh que Exportar/revisa.sh.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');

function exportar(tmp) {
  const cwd = path.resolve(__dirname,'..');
  const fuente = fs.readFileSync(path.join(cwd,'apple/FiestaNativa/Exportar/juego.sh'),'utf8');
  const corte = fuente.indexOf('\nmkdir -p "$D/modelos";');
  const inicio = 'cd "$(dirname "$0")/../../.." && D=apple/FiestaNativa/Datos/juego';
  assert(corte > 0 && fuente.slice(0,corte).includes(inicio));
  const dir = path.join(tmp,'juego');
  execFileSync('bash',['-e','-c',fuente.slice(0,corte).replace(inicio,'D="$1"'),'prueba',dir],{cwd,stdio:'inherit'});
  return dir;
}
async function probar(dir) {
  const leer = nombre => fs.readFileSync(path.join(dir,nombre+'.js'),'utf8');
  const nada = () => {};
  const mesa = {pl:['human','cpu','human','human'].map((kind,i)=>({kind,name:'P'+i}))};
  let pads = [], textos = [], pulsar;
  const cambios = new Set();
  const G = {FZ_ESTACION:{actual:()=>null},FZ_MINI:{},FZ_DUEL:{},FZ_TEAM:{},FZ_SOLO:{},
    FZ_CPU:p=>p.kind==='human'?0:1,_fz:()=>mesa,FZM:{rankBy:n=>n},
    FZK:{COLS:['red','green','blue','yellow'],countdown:nada,tone:nada,fxNoise:nada,
      pads:(pl,modo,f)=>{pulsar=f;return nada;}}};
  const dibujo = new Proxy({fillText:s=>textos.push(s),createLinearGradient:()=>({addColorStop:nada}),
    createRadialGradient:()=>({addColorStop:nada})},{get:(obj,k)=>obj[k]||nada});
  const nodo = () => ({style:{},dataset:{},remove:nada,addEventListener:nada,appendChild:nada,
    getContext:()=>dibujo,querySelector:nodo});
  const caja={...nodo(),offsetTop:644,children:[]};
  const ov={...nodo(),querySelector:s=>s.includes('fz-pads')?caja:null};
  const doc={addEventListener:nada,getElementById:()=>true,querySelector:s=>s==='#fzov'?ov:null,querySelectorAll:()=>[],
    createElement:nodo,documentElement:{classList:{toggle:nada},style:{removeProperty:nada}}};
  const ctx = vm.createContext({K:{games:G},document:doc,navigator:{getGamepads:()=>pads},KFJ:{en:false},
    setInterval:nada,setTimeout:nada,requestAnimationFrame:nada,devicePixelRatio:1,Path2D:class {},matchMedia:()=>({matches:true}),
    addEventListener:(t,f)=>{if(t==='kotodama-pad')cambios.add(f);},
    removeEventListener:(t,f)=>{if(t==='kotodama-pad')cambios.delete(f);}});
  ctx.window=ctx;
  for(const nombre of ['fiesta-minis3','fiesta-minis-ojos','fiesta-minis-somen','fiesta-minis-premio','fiesta-minis-vs2','gamepad','gamepad-ayuda',
      'fiesta-como','fiesta-filo','fiesta-eq-ecos']){
    vm.runInContext(leer(nombre),ctx,{filename:nombre});
  }
  // La traducción de tvOS se aplica también al lienzo, justo antes de pintar.
  const dic = leer('fiesta-japon-en');
  vm.runInContext(dic.slice(0,dic.indexOf('  const ATR ='))+'KFJ.tr=tr;KFJ.faltan=faltan;})();',ctx);
  const pad=(index,id,kG)=>({index,id,kG,buttons:[],axes:[]});
  const siri=pad(1,'Siri Remote'), xbox=pad(5,'Xbox'), ps=pad(2,'DualSense');
  const alterno=pad(8,'Xbox',[1,0,2,3]), ns=pad(6,'Pro Controller'), gen=pad(3,'gamepad');
  const ejemplos=[siri,xbox,ps,alterno,ns,gen];
  vm.runInContext(leer('fiesta-eq-mikoshi'),ctx);
  const carrera=G.FZ_TEAM.mikoshi;
  const T={pos:['L','U','R','D'],btns:['L','U','R','D']};
  // Una misma tanda. Índices de hardware discontinuos, CPU intercalada y cambio de control.
  mesa.pl[1].kind='human';
  for(const tanda of [[ns,ps,xbox,siri],[alterno,siri,gen,ps]]){
    pads=tanda;
    for(let k=0;k<4;k++){
      const gp=pads[k], fam=G.GP.famOf(gp);
      assert.equal(G.GP.playerOf(k),k);
      for(const P of T.pos){
        const pos=fam==='sr'&&P==='D'?'*':P;
        assert.equal(carrera.teclaDe(gp,P),G.FZ_GPSVG.pos(pos,fam,gp));
        if(fam==='sr'&&P!=='D')assert.equal(G.GP.srCod(T.pos,false)[T.pos.indexOf(P)],P);
        else {
          const j=[0,1,2,3].find(q=>G.GP.posOf(gp,q)===pos);
          assert.equal(G.GP.btnFor(T,gp,j),P);
        }
      }
    }
  }
  mesa.pl[1].kind='cpu';
  pads=[ps,xbox,siri];
  assert.deepEqual(pads.map((_,k)=>G.GP.playerOf(k)),[0,2,3]);
  console.log('Mikoshi tvOS: 32 avisos en dos combinaciones, control reasignado y CPU.');
  assert.deepEqual(ejemplos.map(G.FZ_GPSVG.principal),['centro','A','×','B','A','botón inferior']);
  assert.notEqual(G.FZ_GPSVG.pos('*','xb',xbox),G.FZ_GPSVG.pos('*','xb',alterno));
  pads=[xbox,siri];
  const ventanas=G.FZ_DUEL.mame={};
  assert.deepEqual([...G.FZ_GPPOS(ventanas,'xb')],['D','R','L']);
  assert.deepEqual([...G.FZ_GPPOS(ventanas,'sr')],['*','R','L']);
  const fichas=[G.FZ_MINI.filo,G.FZ_DUEL.filo,G.FZ_SOLO.filo,G.FZ_MINI.ojos,G.FZ_TEAM.ecos,
    G.FZ_DUEL.kaze,G.FZ_DUEL.karuta,G.FZ_DUEL.maneki,G.FZ_SOLO.bonsai,G.FZ_SOLO.shodo,G.FZ_SOLO.omikuji,G.FZ_MINI.somen];
  for(const m of fichas){
    const texto=[m.how(),m.d,m.d.replace(/<[^>]*>/g,'')];
    for(const s of texto){
      const traducido=ctx.KFJ.tr(s);
      assert.doesNotMatch(traducido,/swipe|touch the screen|drag|finger|desliza|tócala/i);
      assert.notEqual(traducido,s);
    }
  }
  assert.equal(ctx.KFJ.faltan.size,0);
  for(const gp of ejemplos){
    pads=[gp];
    for(const m of fichas){
      const guia=G.FZ_COMO_HTML(m)+G.FZ_PRIMER_GESTO(m)+G.FZ_COMO_CONTROLES(m);
      assert.doesNotMatch(guia,/dedo|táctil|desliza|arrastra|tócala|\{DEDO\}/i);
      if(gp===siri)assert.doesNotMatch(guia,/aria-label="(cruceta|palanca|A)"/);
    }
  }
  // ¿Dónde está Tanuki? Los tres indicadores se liberan al salir, sin
  // depender de que llegue otro evento del mando ni dejar temporizadores.
  const escuchas=cambios.size;
  ctx.THREE={Sprite:class {constructor(){this.scale={set:nada};}},SpriteMaterial:class {},CanvasTexture:class {}};
  ctx.Image=class {};
  for(let turno=0;turno<25;turno++){
    mesa.st={cierresMini:new Set()};
    for(const j of [2,0,1])G.FZ_GPSPRITE(j);
    assert.equal(cambios.size,escuchas+3);
    for(const cerrar of mesa.st.cierresMini)cerrar();
    assert.equal(cambios.size,escuchas);
  }
  for(const en of [false,true])for(const [grupo,orden] of [['MINI',[0,1,2,3]],['DUEL',[3,0]],['SOLO',[2]]]){
    ctx.KFJ.en=en;
    pads=[xbox,null,siri,ps];
    const st={host:nodo(),upd:[],newScene:()=>({userData:{sun:{}}}),setScene:nada,viewW:1280,viewH:720,cierresMini:new Set()};
    const S=Object.assign(Object.create(mesa),{pl:orden.map(i=>mesa.pl[i]),st});
    const partida=G['FZ_'+grupo].filo.run(S);
    await Promise.resolve();
    const avanzar=t=>{
      textos=[];st.upd[0](0,t/120);
      return en?textos.map(v=>ctx.KFJ.tr(v)):textos;
    };
    const botones=['A','',en?'center':'centro','×'];
    const verbos=en?['Slice','Double']:['Corta','Doble'];
    for(const [k,t] of [68,61].entries()){
      const letreros=avanzar(t).filter(x=>x.includes(' · '));
      assert.deepEqual(letreros,orden.filter(i=>botones[i]).map(i=>verbos[k]+' · '+botones[i]));
    }
    pulsar(0);
    assert(avanzar(1).includes('6 pts'));
    [...st.cierresMini][0]();
    await partida;
    assert.equal(cambios.size,escuchas);assert.equal(st.upd.length,0);
  }
  console.log('BIEN · 12 fichas, 5 familias, reasignación, 25 cierres de sombreros y 3 modalidades de katana en español e inglés.');
}
(async()=>{
  const tmp=process.argv[2]?null:fs.mkdtempSync(path.join(os.tmpdir(),'ktv-mandos-'));
  try{await probar(tmp?exportar(tmp):process.argv[2]);}
  finally{if(tmp)fs.rmSync(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
