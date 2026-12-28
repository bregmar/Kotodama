// node tools/fiesta-descanso.js
const fs=require('node:fs'),assert=require('node:assert/strict');
const win={};
new Function('window','self',fs.readFileSync('vendor/three.js','utf8'))(win,win);
const T=win.THREE,src=fs.readFileSync('fiesta.js','utf8');
const extrae=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const Stage=new Function('T','G','localStorage',extrae('const texOf =','let loopErrN =')+
  extrae('class Stage {','// ---------- tablero (grafo')+'return Stage;')(()=>T,{},{});
let borrados=0,compartidos=0,libres=0,cuentas=0;
const tablero=new T.Scene(),geo=new T.BoxGeometry();
tablero.add(new T.Mesh(geo));
geo.addEventListener('dispose',()=>compartidos++);
const st=Object.assign(Object.create(Stage.prototype),{movil:true,keep:new Set([tablero]),
  retiros:new Map(),lk:{reposo(){libres++}},r:{renderLists:{dispose(){cuentas++}}}});
const panel={isConnected:true,classList:new Set()};
panel.classList.contains=panel.classList.has;
panel.classList.add('fzr-ov');
let dato;
const S={pl:[{f:0}],rounds:25,mec:{},round:1};
const guardar=new Function('S','K','G','elegirPremios',extrae('const fzPlain =','const fzRestore =')+
  extrae('const fzSave =','// ventaja al empezar')+extrae('const guardarPodio =','const awards =')+
  'return guardarPodio;')(S,{partidas:{auto:(j,s,x)=>dato=x}},{},()=>[]);
for(let i=1;i<=25;i++){
  st.setScene(new T.Scene());
  const m=new T.Mesh(geo);st.s.add(m);
  m.material.addEventListener('dispose',()=>borrados++);
  st.descansoPodio({isConnected:false},tablero);
  assert.notEqual(st.s,tablero);
  st.descansoPodio(panel,tablero);
  assert.equal(st.s,tablero);
  assert.deepEqual([borrados,libres,cuentas,compartidos,st.retiros.size],[i,i,i,0,0]);
  S.round=i; S.pl[0].f+=4; guardar();
  assert.equal(S.round,i);
  assert.equal(dato.ph,i===25?'podio':'r');
  const snap=new Function('s','x','G',extrae('const fzPlain =','const fzRestore =')+'return fzSnap(s,x)')(S,dato,{});
  assert.equal(snap.round,Math.min(i+1,25));
  assert.equal(snap.pl[0].f,i*4);
}
console.log('25 podios, ninguna retirada pendiente ni geometría compartida destruida. Premios conservados.');
