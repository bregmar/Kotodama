// node tools/fiesta-ediciones453.js
// Contratos de las 74 ediciones, práctica, mandos y desmontaje sin WebGL.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
global.window=global;
global.localStorage={};
global.K={games:{}};
global.document={createElement:()=>({style:{},setAttribute(){},remove(){this.quitado=true}}),head:{appendChild(){}}};
require('../fiesta-ediciones.js');
require('../fiesta-como.js');
const G=K.games, E=G.FZ_ESTACION;
const ss={st:{host:{appendChild(el){this.el=el;}},cierresMini:new Set(),upd:[]}};
G._fz=()=>ss;
const ramas={
  MINI:'arbol bola buda caballitos campana carritos cucharon daruma farolhumo gomi hanabi incienso kane kasa kendama kusudama linternas matcha memoria nubes ojos omikuji onsen pachinko pesca sensu shinkansen somen sumo taiko tako taru temizu toriicielo yukidaruma yukigassen zabuton zen',
  DUEL:'avion cuerda hane hata karuta kaze kendo koma mame maneki mochi oni otoshi sushi tronco zen',
  TEAM:'kanabo kemari mamoru mikoshi ninja taue',
  SOLO:'bandeja bonsai grulla kakigori kingyo mochimaki omikuji shateki shodo suzu takoyaki temizu toro yabusame'
};
const juegos=[];
const leer=f=>fs.readFileSync(f+'.js','utf8');
const reales=fs.readdirSync('.').filter(f=>/^fiesta(-eq-.*|-solo-.*|-minis.*)?\.js$/.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n');
for(const [rama,nombres] of Object.entries(ramas)){
  const registro=G['FZ_'+rama]={};
  for(const n of nombres.split(' ')){
    assert(reales.includes(rama+'.'+n+' ='),n);
    juegos.push(registro[n]={n,how:()=>''});
  }
}
const nombres=new Set(), climas=new Set();
for(const m of juegos){
  delete localStorage.kFzVariantes;
  E.elegir(ss,m);
  const primera=E.actual(m);
  ss.mec=JSON.parse(JSON.stringify(ss.mec));
  E.elegir(ss,m);
  assert.notEqual(!!E.actual(m),!!primera);
  E.elegir(ss,m);
  assert.equal(E.actual(m),primera);
  localStorage.kFzVariantes='1';
  E.elegir(ss,m);
  const id=G.FZ_COMO_KEY(m), f=E.actual(m);
  assert.equal(ss.st.edicion,id);
  assert(f?.nombre && f.luz && f.pista,id);
  nombres.add(f.nombre);
  if(f.clima) {
    climas.add(f.clima);
    assert(reales.includes("st.edicion==='"+id+"'"),id);
  }
  for(const pad of [null,'xbox','switch','ps']){
    G.FZ_GPFAM=()=>pad;
    const html=G.FZ_COMO_HTML(m);
    assert(html.includes(f.regla || f.meta),id);
    assert(!html.includes('undefined'),id);
    assert.equal(G.FZ_PISTA(m).consejo,f.pista);
    if(['e:kanabo','e:mamoru','e:ninja'].includes(id)){
      const roles=G.FZ_COMO_BANDOS(m,{teams:[[0,1,2],[3]]});
      assert.equal(roles.length,2);
      for(const papel of roles) assert(papel.html.includes(f.regla),id);
    }
    assert.equal(E.actual(m),f);
  }
  if(f.clima){
    const {st}=ss,tablero={children:[]};
    st.s=tablero;
    for(const quieto of [true,false]){
      global.matchMedia=()=>({matches:quieto});
      G.FZ_EDICIONES.vestir(st,tablero,m);
      const capa=st.host.el;
      assert.equal(capa.className,'fz-clima');
      assert.equal(capa.innerHTML.includes('<svg'),!quieto);
      st.upd[0]();assert.equal(st.upd.length,1);
      st.s={children:[]};st.upd[0]();assert.equal(st.upd.length,0);
      assert.equal(st.cierresMini.size,1);
      for(const cerrar of st.cierresMini) cerrar();
      assert(capa.quitado);
      st.cierresMini.clear();
      st.s=tablero;
    }
  }
  localStorage.kFzVariantes='0';
  E.elegir(ss,m);
  assert(!E.actual(m));
  assert(!G.FZ_COMO_HTML(m).includes(f.regla || f.meta));
}
assert.equal(juegos.length,74);
assert.equal(nombres.size,74);
assert.equal(climas.size,7);
assert.equal(Object.keys(G.FZ_EDICIONES.fichas).length,70);

// Ejecutar tramos reales de los juegos. El modo clásico sigue siendo la
// referencia. El control de entrada y el reparto de monedas no se alteran.
function regla(f,id,a,b,r,ctx={}){
  const src=leer('fiesta-'+f),i=src.indexOf(a),j=src.indexOf(b,i);
  assert(i>=0 && j>i,f+' '+a);
  return vm.runInNewContext(src.slice(i,j)+'\n'+r,{st:{edicion:id},...ctx});
}
for(const especial of [true,false]){
  const modo=id=>especial?id:null;
  const kemari=()=>regla('eq-kemari',modo('e:kemari'),'const ae = Math.abs(e)','tm.pts += pts;', 'pts', {e:.01,tm:{streak:3}});
  assert.equal(kemari(),especial?4:3);
  const cd=regla('eq-taue',modo('e:taue'),'p.poza = pozas.some','pads.cd(p.i','p.cd',
    {p:{x:0,z:0,cd:3},CS:1,pozas:[{x:0,z:0}],dt:.5});
  assert.equal(cd,especial?1.5:2);
  const notas=regla('minis2',modo('g:taiko'),'const bpm = 116','// materiales compartidos','chart');
  assert.equal(notas.length,especial?30:35);
  assert(notas.every((t,k)=>!k||t-notas[k-1]>.25));
  const sec=regla('minis6',modo('g:sensu'),'const seq = [];','const PAP =','seq',{ri:()=>0});
  for(let i=0;i<sec.length;i+=2)assert.equal(sec[i]===sec[i+1],especial && i>=6);
  const objetivos=regla('minis-vs2',modo('d:zen'),'const goals =','for (let r = 0;','goals');
  assert.deepEqual([...objetivos],especial?[5,9,11]:[10,7,12]);
  const peces=regla('minis3',modo('s:kingyo'),'curso += dt * (busy','poi.position.set(','curso',{curso:0,dt:1,busy:false,pezCerca:()=>true});
  assert.equal(peces,especial ? .42 : .64);
  const canales=regla('minis7',modo('g:pachinko'),'const espejos =','// El canal de salida','SL',{BW:4});
  assert.deepEqual([...canales],especial?[3,10,1,10,3]:[1,3,10,3,1]);
  const viento=regla('eq-kanabo',modo('e:kanabo'),'const WIND =',';','WIND()', {O:{tt:0,hits:1}});
  assert.equal(viento,especial ? .49 : .62);
}
console.log('74 ediciones, 7 climas nuevos, mandos, desmontaje, alternancia y mecánicas correctas.');
