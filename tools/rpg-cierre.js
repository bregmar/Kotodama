// Ejecución local con node tools/rpg-cierre.js. El reloj es simulado.
'use strict';
const fs = require('node:fs');
const fuente = nombre => fs.readFileSync(require.resolve('../'+nombre+'.js'),'utf8');
const comprobar = (ok,mensaje) => { if (!ok) throw Error(mensaje); };
async function probar() {
  let id=0, ahora=0, pintadas=0, raices=0;
  const tareas=new Map(), eventos=new Set();
  const programar=fn=>{ tareas.set(++id,fn); return id; };
  const cancelar=n=>tareas.delete(n);
  const tick=limite=>{
    const [n,fn]=tareas.entries().next().value;
    cancelar(n); fn(limite);
  };
  const reloj={now:()=>ahora};
  const ventana={performance:reloj, setTimeout:programar, clearTimeout:cancelar,
    requestAnimationFrame:programar, cancelAnimationFrame:cancelar, devicePixelRatio:2};
  const elemento=()=>({
    style:{},classList:{toggle(){}},clientWidth:1180,clientHeight:820,
    querySelector:elemento, addEventListener(){}, appendChild(){}, insertAdjacentHTML(){},
    remove(){raices--;},getContext:()=>({putImageData(){},scale(){},translate(){},drawImage(){}})
  });
  const doc={body:{appendChild(){raices++;}},createElement:elemento,hidden:false};
  const iniciar = (archivo) => {
    const cargar = new Function('window','document','localStorage','performance','ImageData',
      'addEventListener','removeEventListener','setTimeout','clearTimeout','matchMedia',fuente(archivo));
    cargar(ventana,doc,{},reloj,class {},(tipo,fn)=>eventos.add(fn),
      (tipo,fn)=>eventos.delete(fn),programar,cancelar,()=>({matches:false}));
  };
  iniciar('rpg-pixel'); iniciar('rpg-mapa'); iniciar('rpg-mapa-caras');
  const M=ventana.K.rpgMapa, fijos=eventos.size;
  const agregar=()=>M.caras.faces({},12,()=>{ahora+=1; pintadas++; return {};});
  // Preparación de caras durante pausas, giros y falta de tiempo libre.
  const sprite=agregar();
  doc.hidden=true; tick(); doc.hidden=false;
  M._dbg={view:{t:.5}}; tick(); M._dbg=null;
  comprobar(!pintadas,'Pintó en segundo plano o al girar');
  tick(); comprobar(pintadas===2,'Superó el presupuesto simulado');
  tick(); comprobar(pintadas===3 && !tareas.size,'No drenó la cola');
  void sprite.caras[1]; comprobar(pintadas===3,'Redibujó una cara preparada');
  ventana.requestIdleCallback=programar; ventana.cancelIdleCallback=cancelar;
  agregar(); tick();
  tick({timeRemaining:()=>0,didTimeout:false});
  comprobar(pintadas===5,'Ignoró el plazo de espera');
  const tardia=tareas.values().next().value;
  M.caras.cancelarPreparacion(); tardia();
  comprobar(!tareas.size && pintadas===5,'Quedó una tarea huérfana');
  // Cierre inmediatamente después de abrir. Es el caso anterior al primer
  // fotograma, cuando todavía se puede cancelar la construcción del mundo.
  for(let n=0;n<30;n++){
    const posicion={x:815,y:529,giro:n%4};
    const resultado=M.open({posicion,state:{}});
    if(!M._dbg) await resultado;
    comprobar(M._dbg && M._close,'No abrió el mapa');
    agregar();
    M._close(); M._close();
    const fin=await resultado;
    comprobar(fin.posicion.giro===posicion.giro && fin.posicion.x===815,'Perdió la posición');
    comprobar(!M._dbg && !tareas.size && eventos.size===fijos && !raices,'Retención tras cerrar');
  }
  const uno=M.open({state:{}}), cerrarUno=M._close;
  const dos=M.open({state:{}}), debugDos=M._dbg;
  cerrarUno(); await uno;
  comprobar(M._dbg===debugDos,'Un cierre antiguo soltó la sesión actual');
  M._close(); await dos;
  comprobar(!raices && !tareas.size && !M._dbg && eventos.size===fijos,'Cierre incompleto');
  console.log('RPG · 30 cierres tempranos, dos mapas solapados y cola de caras correctos');
}
probar().catch(e=>{console.error(e);process.exitCode=1;});
