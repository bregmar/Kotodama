// Prueba el motor y el método real con una escena mínima. Cuenta preparaciones, no fps.
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const path = require('node:path');
const leer = f => fs.readFileSync(path.resolve(__dirname, f==='fiesta'?'../../../':'../App/motor',f+'.js'),'utf8');
const h = vm.createContext({ nDi(){}, TextDecoder,TextEncoder,URL,URLSearchParams,assert });
const usa = t => vm.runInContext(t,h);
for(const f of ['libera','nav','dom'])usa(leer(f));
// Ejecutar el método ya transformado por la exportación de tvOS.
const juego=process.argv[2]?fs.readFileSync(path.resolve(process.argv[2],'fiesta.js'),'utf8'):leer('fiesta'), dib=leer('dibujo');
usa('var etapa={s:{},cam:{},r:{domElement:{width:1920,height:1080,isConnected:true}},'+
    juego.slice(juego.indexOf('  cubierto(now) {'),juego.indexOf('  loop(now) { if (this.dead)'))+'};');
usa('var PANTALLA={vivas:[etapa.r]},MED=[],NT=0,HUL=[],G={_fz:()=>({st:etapa})},MOV=[],nReloj=()=>0,aire=()=>{},vigila=()=>{},tomaDe=()=>pedidos++,LIBERA={cuadro(){}},ENTIBIA=0,CUA=0,TF=0,TU=0,MEDN=10000,pedidos=0,explicito=false; etapa.keep=new Set([etapa.s]); function pulso(dt){AHORA+=dt*1000;etapa.r._dio=explicito}');
// La prueba simula una capa sin posprocesado, pero usa el búfer del motor.
usa(dib.slice(dib.indexOf('var AIRE='),dib.indexOf(';',dib.indexOf('var AIRE='))+1));
assert.equal(h.AIRE.length,36);
usa(dib.slice(dib.indexOf('function cuadro(dt)'),dib.indexOf('// Foto de un lienzo')));
const S=h.etapa, frame=()=>h.cuadro(1/60);
for(const cls of ['fz-mtov','fz-mpov','kc-vs','fq-ov','ru-ov']){
  S.tapado=null;S.r._tvFondo=false; assert.equal(S.cubierto(h.AHORA),false);
  const capa=h.document.createElement('div');
  capa.className=cls; h.document.body.appendChild(capa);
  if(cls==='ru-ov')S.tapado=capa;
  frame(); assert.equal(S.cubierto(h.AHORA),false);
  h.AHORA+=420;
  const a=h.pedidos;
  for(let i=0;i<60;i++)frame();
  assert.equal(h.pedidos-a,0,cls);
  S.r.domElement.width++; frame(); assert.equal(h.pedidos,a+1);
  h.explicito=true; frame(); h.explicito=false; assert.equal(h.pedidos,a+2);
  S.filmando=true; frame(); S.filmando=false; assert.equal(h.pedidos,a+3);
  h.AHORA+=450; frame(); h.AHORA+=450; frame();assert.equal(h.pedidos,a+4);
  capa.classList.add('out'); frame();assert.equal(h.pedidos,a+5);
  capa.remove(); frame();assert.equal(h.pedidos,a+6);
  console.log(cls,'0/60 solicitudes de fondo, entrada, tamaño, toma explícita, foto y regreso correctos');
}
// Un fondo omitido por Metal se vuelve a pedir aunque aparezca una ruleta.
// Mientras tanto, los botones y las reglas siguen recibiendo pulsos.
{
  const o=h.document.createElement('div');
  o.className='ru-ov';h.document.body.appendChild(o);
  S.tapado=o; S.r._tvFondo=true;frame();h.AHORA+=450;frame();
  const a=h.pedidos,inicio=h.AHORA;
  for(let i=0;i<60;i++){h.MED[4]=1;frame();assert.equal(h.MED[4],0)}
  assert.equal(h.pedidos,a+60);
  assert(Math.abs(h.AHORA-inicio-1000)<1e-5);
  frame();assert.equal(h.pedidos,a+60);
  o.remove();frame();
}
S.tapado=null; // El dueño de la Ruleta del Destino libera su referencia al salir.
for(let i=0;i<100;i++){
  const o=h.document.createElement('div');
  o.className='ar-ov fz-mtov ensayo';h.document.body.appendChild(o);
  const a=h.pedidos;
  frame();h.AHORA+=480;frame();assert.equal(h.pedidos,a+2);
  o.classList.remove('ensayo');frame();h.AHORA+=410;frame();
  assert.equal(h.pedidos,a+3);
  if(i%2){o.hidden=true;frame();assert.equal(h.pedidos,a+4)}
  o.remove();frame();assert.equal(h.pedidos,a+4+i%2);
  assert.equal(S.tapa,null);
}
console.log('100 aperturas, ensayo y salida directa de la ruleta sin perder el primer cuadro.');
// La Ruleta del Destino monta el panel 1.530 ms antes de asignar st.tapado.
// Conservar la imagen desde la entrada. La rueda se anima en otra capa.
{
  const o=h.document.createElement('div');
  o.className='ru-ov';h.document.body.appendChild(o);
  const cuenta=()=>{const a=h.pedidos;for(let i=0;i<60;i++)frame();return h.pedidos-a};
  S.r._tvFondo=true;
  const entrada=cuenta();
  S.tapado=o;
  const giro=cuenta();
  S.tapado=null;o.classList.add('out');
  const regreso=cuenta();o.remove();
  console.log('Destino · solicitudes de fondo en 60 cuadros por tramo', {entrada,giro,regreso});
  if(process.argv[2])assert.equal(entrada,0);
  else assert(entrada>=23&&entrada<=25);
  assert.deepEqual([giro,regreso],[0,60]);
  o.className='ru-ov ensayo';h.document.body.appendChild(o);
  assert.equal(cuenta(),60);
  o.classList.remove('ensayo');
  S.free=true;assert.equal(cuenta(),60);S.free=false;
  h.localStorage.kFzTapado='0';assert.equal(cuenta(),60);h.localStorage.removeItem('kFzTapado');
  if(!process.argv[2]){frame();h.AHORA+=450}
  assert.equal(cuenta(),0);
  for (const modo of ['filmando','postal','render2','_upd0']) {
    S[modo]=true;assert.equal(S.cubierto(h.AHORA),false);S[modo]=false;
  }
  h.explicito=true;assert.equal(cuenta(),60);h.explicito=false;
  o.remove();assert.equal(cuenta(),60);
  S.r._tvFondo=false;o.className='ru-ov';h.document.body.appendChild(o);
  frame();assert.equal(S.cubierto(h.AHORA),false);
  o.remove();frame();
}
const tele=leer('tele');
usa('var cobros=[],suelta=()=>{},nBasura=n=>cobros.push(n);'+tele.slice(tele.indexOf('let habia=false'),tele.indexOf('\n};',tele.indexOf('let habia=false'))+3)+'; globalThis.rec=recoge');
const tab=h.document.createElement('div');tab.id='fzov';h.document.body.appendChild(tab);
const cambio=j=>{h.G.FZ_CURM=j;h.rec(h.G)};
const fin=()=>usa('TMO.splice(0).forEach(t=>t.f())');
cambio(true);cambio(false);cambio(true);fin();assert.equal(h.cobros.length,0);
cambio(false);fin();assert.equal(h.cobros.join(','),'700');
cambio(true);cambio(false);tab.remove();cambio(false);fin();assert.equal(h.cobros.join(','),'700,0');
console.log('Sin recogida tardía al reentrar ni dos recogidas al salir.');
const m=leer('mandos');
usa(m.slice(m.indexOf('var REMOTO='),m.indexOf('function enInicio()')));
usa("var señales=[]; addEventListener('gamepadconnected',e=>señales.push('+'+e.gamepad.index)); addEventListener('gamepaddisconnected',e=>señales.push('-'+e.gamepad.index))");
const entrar=(id,x,boton=0)=>h.mandosEntra([0,id,boton,x,0,0,0,228]);
entrar(2,.1);assert.equal(h.PADS.length,0);
entrar(2,.85);assert.equal(h.PADS.length,1);
entrar(2,0);assert.equal(h.PADS.length,1);
entrar(3,0,1);assert.equal(h.señales.join(','),'+0,-0,+0');
h.mandosEntra([]);entrar(3,0);assert.equal(h.PADS.length,0);
const borradas=[]; h.nOlvida=k=>borradas.push(k);
usa("localStorage.uno='1';localStorage.dos='2';localStorage.clear()");
assert.equal(borradas.join(','),'uno,dos');
console.log('Mando por palanca, cambio en la misma plaza, desconexión y borrado correctos.');

// Ejecutar el reloj de producción en un entorno aparte con el mismo DOM.
const ctx=vm.createContext({TextDecoder,TextEncoder,URL,URLSearchParams,assert,nDi(){},console});
const evalua=t=>vm.runInContext(t,ctx);
for(const f of ['libera','nav','dom'])evalua(leer(f));
evalua(dib.slice(dib.indexOf('function pulso(dt)'),dib.indexOf('// Con la cortina')));
evalua([
'const vistos=[];let segundo=0;',
'setTimeout(()=>{vistos.push(2);clearTimeout(segundo);setTimeout(()=>vistos.push(3),0)},20);',
'segundo=setTimeout(()=>vistos.push(99),20);setTimeout(()=>vistos.push(1),10);',
'const f=requestAnimationFrame(()=>vistos.push(98));cancelAnimationFrame(f);',
'pulso(.005);assert.equal(vistos.length,0);pulso(.027);assert.equal(vistos.join(","),"1,2,3");',
'let vuelta=0;const ciclo=()=>{if(++vuelta<9)setTimeout(ciclo,0)};setTimeout(ciclo,0);',
'pulso(.05);assert.equal(vuelta,3);pulso(.05);pulso(.05);assert.equal(vuelta,9);',
'for(let r=0;r<25;r++){',
'  const c=setInterval(()=>vistos.push(-1),50);',
'  for(let t=0;t<3600;t++){',
'    const i=requestAnimationFrame(()=>vistos.push(4));',
'    if(t%2)cancelAnimationFrame(i);pulso(1/60);cancelAnimationFrame(i);',
'  }',
'  clearInterval(c);assert.equal(TMO.length+RAF.length+LISTOS_TV.length,0);',
'}',
'assert.equal(vistos.filter(x=>x===4).length,45000);assert(vistos.includes(-1));',
].join('\n'));
console.log('Reloj de TV. 90.000 cuadros simulados, 45.000 callbacks, sin temporizadores huérfanos.');

// Los atributos de una malla pueden cambiar sin que cambie el otro canal.
{
  const envios=[], eventos=new Map();
  const entorno=vm.createContext({nIns:(...args)=>envios.push(args),LIBERA:{mira(){},fin(){}}});
  const envia=vm.runInContext('const INS=new WeakMap();let iid=0;'+
    dib.slice(dib.indexOf('const copiasDe='),dib.indexOf('// Camino corto'))+'copiasDe',entorno);
  const atributo=n=>({array:new Float32Array(n),version:0});
  const o={count:2,instanceMatrix:atributo(32),instanceColor:atributo(6),
    addEventListener:(t,f)=>eventos.set(t,f),removeEventListener:t=>eventos.delete(t)};
  const id=envia(o);
  for(let i=0;i<600;i++)envia(o);
  assert.equal(envios.length,1);
  o.instanceColor.version++;envia(o);
  assert.equal(envios.at(-1)[2],null);
  o.instanceMatrix.version++;envia(o);
  assert.equal(envios.at(-1)[3],null);
  o.instanceMatrix={...atributo(32),version:1};envia(o);
  assert.equal(envios.at(-1)[2],o.instanceMatrix.array);
  o.instanceColor=null;envia(o);assert.equal(envios.at(-1)[4],1);
  o.count=1;envia(o);assert.equal(envios.at(-1)[2],o.instanceMatrix.array);
  eventos.get('dispose')();assert.equal(eventos.size,0);assert.notEqual(envia(o),id);
  console.log('Mallas estables, solo color, solo movimiento, sustitución, tamaño y baja correctos.');
}
// En un atasco simulado de 60 pulsos, la CPU sigue recibiendo el reloj.
// No preparar otra lista hasta que Metal vuelva a aceptar la imagen.
h.G._fz=()=>({st:S,board:S.s});
{
  h.MED[6]=1;
  S.r._tvFondo=true;
  const antes=h.pedidos,inicio=h.AHORA;
  for(let i=0;i<60;i++){
    h.MED[4]=1;frame();
    assert.equal(h.MED[5],1);
  }
  const extra=h.pedidos-antes;
  assert(Math.abs(h.AHORA-inicio-1000)<1e-5);
  console.log('Saturación · pulsos atendidos 60, preparaciones sin superficie',extra);
  assert.equal(extra,0);
  h.MED[6]=0;h.MED[4]=1;frame();assert.equal(h.pedidos,antes+extra+1);
  h.MED[6]=1;h.MED[4]=1;S.filmando=true;frame();S.filmando=false;
  assert.equal(h.pedidos,antes+extra+2);h.MED[6]=0;
}
if(dib.includes('retornoRuletaTV')){
  h.NT=0;h.nEnsayoMetal=()=>false;
  let envios=0;
  h.ensayaVistaTV=(st,cam,dado)=>{assert.equal(cam,S.cam);assert(!dado);envios++};
  usa(dib.slice(dib.indexOf('function retornoRuletaTV('),dib.indexOf('// Mientras se abre un tablero')));
  for(const clase of ['ru-ov','fz-mtov kt-azar']){
    const panel=h.document.createElement('div');
    panel.className=clase;h.document.body.appendChild(panel);
    S.tapado=panel;frame();h.AHORA+=430;
    const agenda=()=>S.retornoTV={capa:panel,desde:h.AHORA+110};
    const inicio=h.pedidos, directa=clase==='ru-ov';
    envios=0;agenda();frame();assert.equal(envios,0);
    for(let i=0;i<90;i++)frame();
    assert.equal(envios,directa?0:1);
    assert.equal(h.pedidos-inicio,directa?1:0);
    agenda();panel.remove();h.AHORA+=150;frame();
    assert.equal(envios,directa?0:1);S.tapado=null;
  }
  console.log('Retorno de ambas ruletas · una preparación por premio y ninguno tras salir');
}

// Anticipar sólo el tablero completo. Una foto o el propio minijuego
// no deben heredar la solicitud de la toma anterior.
{
  const toma=h.tomaDe;
  h.PT=80;h.TOMAS=new Float32Array(80);
  h.tomaDe=()=>{h.NT++};
  h.MED[4]=h.MED[6]=0;
  frame();assert.equal(h.MED[7],1);
  for(const prop of ['filmando','postal','free']){
    S[prop]=true;frame();assert.equal(h.MED[7],0);S[prop]=false;
    frame();assert.equal(h.MED[7],1);
  }
  h.G.FZ_CURM={};frame();assert.equal(h.MED[7],0);h.G.FZ_CURM=null;
  h.tomaDe=toma;
  console.log('Sólo la vista completa del tablero anticipa su superficie.');
}
// Tres pulsos en una presentación de la tele. La instalación del lienzo
// sigue una sola vez y se conservan lecturas, copias y redimensionados.
{
  const recibidos=[];
  h.LIBERA.mira=()=>{};h.nLienzo=()=>{};h.nTexto=()=>{};
  h.nPinta=(id,m,n)=>recibidos.push([id,...m.slice(0,n)]);
  const lienzo=()=>h.document.createElement('canvas').getContext('2d');
  const c=lienzo(),estable=lienzo(),viejo=lienzo(),final=lienzo(),lector=lienzo();
  const dibujar=(x,img)=>{
    c.cuadroCompletoTV();
    c.save();c.translate(x,1);c.drawImage(img.canvas,4,7);c.restore();
  };
  c.scale(2,2);c.drawImage(estable.canvas,0,0);
  dibujar(41,viejo);dibujar(42,viejo);dibujar(43,final);
  assert.equal(viejo.canvas._viejo._dep.size,0);
  assert(estable.canvas._viejo._dep.has(c.canvas));
  assert(final.canvas._viejo._dep.has(c.canvas));
  c.canvas._pinta();
  const ultimo=recibidos.at(-1);
  assert.deepEqual(ultimo,[c.canvas._id,21,2,2,2,27,3,estable.canvas._id,0,0,17,0,19,2,43,1,27,3,final.canvas._id,4,7,18,0]);
  assert.equal(final.canvas._viejo._dep.size,0);
  dibujar(44,final);
  lector.drawImage(c.canvas,0,0);
  dibujar(45,final);
  assert.deepEqual(recibidos.slice(-2).map(x=>x[0]),[c.canvas._id,lector.canvas._id]);
  assert(recibidos.at(-2).includes(44));
  c.canvas._pinta();assert(recibidos.at(-1).includes(45));
  dibujar(51,estable);c.canvas.width+=1;dibujar(52,final);c.canvas._pinta();
  assert(recibidos.at(-1).includes(51)&&recibidos.at(-1).includes(52));
  console.log('Lienzo · 3 dibujos en 1 presentación, lecturas y tamaños conservados.');
}
