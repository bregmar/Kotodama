// node tools/fiesta-salida460.js · Salir durante una espera y abrir otra partida.
'use strict';
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(__dirname+'/../fiesta.js','utf8');
const tramo=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j)};
const play=tramo('const play = async ()','const ceremonia =');
const walk=tramo('const walk = async (i, n, num)','const useItem =');
const prueba=Function('paso','nueva',`
  const inicial=()=>({round:1,rounds:2,bi:0,st:{},pts:[{clone(){}}],startAt:0,
    nodes:[{k:'blue'},{k:'shrine'}],pl:[0,1].map(()=>({pos:0,hist:[],sx:{steps:0}}))});
  let S=inicial(),siguiente=nueva?inicial():null,estado=JSON.stringify(siguiente);
  let salida=false;
  const marcar=k=>{
    if(salida)throw Error('Continuó '+k+' tras salir en '+paso);
    if(paso===k){S=siguiente;salida=true;}
  };
  const G={FZ_BOARDS:[{}],FZ_ECONOMIA:{expreso:()=>false}};
  const hud=()=>marcar('HUD'),placeAll=hud,focus=hud,act=hud,boardTour=hud;
  const sleep=ms=>marcar('espera'+ms),host=()=>marcar('intro'),banner=()=>marcar('ronda');
  const hcIntro=()=>marcar('entrada'),whoFirst=()=>marcar('orden');
  const fzSave=()=>marcar('guardar'),miniRound=()=>marcar('minijuego');
  const finalStretch=()=>marcar('recta'),ceremonia=()=>marcar('final');
  const choose=()=>{marcar('cruce');return 1},hopTo=()=>marcar('salto'),stepFx=()=>marcar('efecto');
  const shrineStop=()=>marcar('templo');
  ${walk}
  const turnOf=async i=>{marcar('turno');if(!salida)await walk(i,2,{userData:{}})};
  ${play}
  return play().then(()=>{if(!salida||JSON.stringify(siguiente)!==estado)throw Error('Salida no aislada en '+paso);});
`);
(async()=>{
  for(const paso of ['espera400','intro','entrada','orden','ronda','turno','cruce','salto','templo','espera420','minijuego','recta'])
    for(const nueva of [true,false])await prueba(paso,nueva);
  console.log('24 salidas seguras durante la partida y al cambiar de sesión.');
})().catch(e=>{console.error(e);process.exitCode=1});
