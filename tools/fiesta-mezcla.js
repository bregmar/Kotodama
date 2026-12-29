// node tools/fiesta-mezcla.js. Comprueba los parámetros de Web Audio sin cargar audio.
'use strict';
const fs = require('node:fs'), assert = require('node:assert/strict');
const src = fs.readFileSync(require.resolve('../musica.js'), 'utf8');
function ensayo(activa) {
  let panel, voz, dialogo, prisa, visibilidad, estado, escrituras = 0;
  const st = {free:false, s:{}, camAt:{x:10,z:0}};
  const S = {st,board:st.s,rounds:25,round:1,shrineAt:0,pts:[{x:0,z:0}]};
  const K = {games:{_fz:()=>S}, VOZ:{hablando:()=>voz}, sfx:{on:true}};
  const win = {K,kPause:{paused:false}};
  const doc = {
    querySelector:()=>panel && {classList:{contains:x=>panel===x}},
    getElementById:()=>({querySelector:x=>x.includes('host') ? dialogo : prisa}),
    addEventListener:(k,fn)=>{ if(k==='visibilitychange') visibilidad=fn; }
  };
  const c = {k:'kinkakuji',g:{context:{currentTime:3}},eq:{gain:{setTargetAtTime(){}}},
    ambiente:{gain:{setTargetAtTime(v,t,d){ escrituras++; estado = [v,t,d]; }}}};
  const run = new Function('window','document','localStorage','setInterval','setTimeout','clearTimeout',
    src.replace('const M = K.MUS = {','window.probar = mezclar; const M = K.MUS = {'));
  run(win,doc,{getItem:k=>k==='kFzMezcla' && !activa ? '0' : null},()=>{},()=>{},()=>{});
  const probar = (nombre, nivel) => {
    assert.equal(win.probar(c),nombre);
    assert.equal(estado[0],nivel);
    if (activa) assert.equal(K.MUS.nivelFiesta(),nivel);
    const n = escrituras;
    win.probar(c);
    assert.equal(escrituras,n);
  };
  probar('paseo',1);
  st.camAt.x=3;
  if (!activa) { probar('paseo',1); voz=true; probar('frase',.58); return; }
  for(const especial of ['agua','cielo','pixel','tinta']){
    st.partitura=especial;probar(especial,0);
    voz=true;probar('frase',0);voz=false;
    assert.equal(K.MUS.nivelMundo(),1);
    delete st.partitura;probar('templo',.78);
  }
  probar('templo',.78);
  st.camAt.x=4.8; probar('templo',.78);
  st.camAt.x=6; probar('paseo',1);
  st.camAt.x=4.8; probar('paseo',1);
  panel='fz-fork'; probar('elegir',.69);
  st.free=true; probar('mapa',.64);
  st.free=false; panel='fz-bolsa'; probar('elegir',.69);
  panel='fz-mpov'; probar('reglas',.61);
  panel='fzr-ov'; probar('podio',.82);
  panel=null; S.round=24; probar('final',1);
  c.k='duelo'; probar('paseo',1);
  prisa=true; probar('reloj',.83);
  voz=true; probar('frase',.58); assert.equal(estado[2],.025);
  dialogo=true; probar('dialogo',.42);
  win.kPause.paused=true; probar('pausa',.21);
  win.kPause.paused=dialogo=voz=false;
  probar('reloj',.83); assert.equal(estado[2],.25);
  prisa=false; probar('paseo',1);
  K.MUS.duck(2000,.2); assert.equal(K.MUS.nivelFiesta(),.2);
  doc.hidden=true; visibilidad(); assert.equal(K.MUS.nivelFiesta(),0);
}
ensayo(true);
ensayo(false);
console.log('11 planos, histéresis, pausa, prioridad de voz, atenuación, pestaña oculta y modo clásico correctos.');
