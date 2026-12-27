// node tools/fiesta-bolsa.js. Ejecuta las funciones del juego con punteros
// y reloj controlados, sin depender de un navegador ni de un mando conectado.
'use strict';
const fs = require('node:fs');
const leer = path => fs.readFileSync(require.resolve('../'+path), 'utf8');
const ok = (cond, msg) => { if (!cond) throw new Error(msg); };
const parte = (src, ini, fin) => {
  const x = src.indexOf(ini), y = src.indexOf(fin,x);
  ok(x>=0 && y>x,ini);
  return src.slice(x,y);
};
function boton(k) {
  const handlers = {};
  return { dataset:{k}, isConnected:true, disabled:false, eventos:[],
    addEventListener(tipo,fn){ handlers[tipo] = fn; },
    emitir(tipo,x=10,id=3,real=true){ handlers[tipo]?.({pointerId:id,clientX:x,clientY:10,isTrusted:real,isPrimary:true,pointerType:'touch'}); },
    contains(el){ return el === this; }, click(){this.onclick?.();},
    getBoundingClientRect:()=>({left:0,top:0,width:40,height:30}),
    classList:{add(){},remove(){}}
  };
}
async function bolsa() {
  const f = leer('fiesta.js');
  const cola = [];
  let botones, encima, retiradas = 0, pausa = false;
  const jugador = {items:[], sx:{items:0}};
  const S = {pl:[jugador]}, G = {FZ_ICO:()=>'', FZ_MANDO:{busy:()=>pausa},
    FZ_ITEMS:{dado2:{n:'Dos dados',d:'Tira dos'},dado3:{n:'Tres dados',d:'Tira tres'}}};
  const ovl = () => {
    botones = [boton(0),...jugador.items.map((_,k)=>boton(k+1))];
    return {remove(){ retiradas++; botones.forEach(b=>b.isConnected=false); }};
  };
  const doc = {hidden:false,elementFromPoint:()=>encima};
  const usar = new Function('S','G','window','document','setTimeout','ovl','$$','human','hud',
    parte(f,'const toqueBolsa =','const human =')+
    parte(f,'const useItem =',"  if (k === 'azar')")+'}; return useItem;')(
    S,G,{},doc,fn=>cola.push(fn),ovl,()=>botones,()=>true,()=>{});
  const tick = ()=>{while(cola.length)cola.shift()();};
  for(let n=0;n<100;n++){
    jugador.items = ['dado2','dado3'];
    const r = usar(0), indice = n%3, b = botones[indice];
    encima=b;
    const bajar = ()=>b.emitir('pointerdown'), subir = ()=>b.emitir('pointerup');
    bajar(); b.emitir('pointercancel'); subir();
    bajar(); b.emitir('pointermove',44); subir();
    bajar(); b.emitir('pointerup',10,7);
    b.emitir('pointerdown',10,3,false); subir();
    tick();
    bajar(); subir(); pausa=true; tick(); pausa=false;
    bajar(); subir(); doc.hidden=true; tick(); doc.hidden=false;
    bajar(); subir(); encima=null; tick(); encima=b;
    ok(retiradas===n,'Elección accidental');
    bajar(); subir();
    if(n%2) b.click();
    tick();
    botones[2].click();
    ok(retiradas===n+1,'Más de una confirmación o toque perdido');
    ok(await r===indice+1,'Dado elegido');
    ok(jugador.items.join()===(indice===0?'dado2,dado3':indice===1?'dado3':'dado2'),'Consumo del artículo');
  }
  ok(jugador.sx.items===66,'Conteo de artículos');
  console.log('100 elecciones de inventario y 66 artículos usados una sola vez');
}
function mandos() {
  const f = leer('gamepad.js');
  const juego = {pl:[{kind:'human'},{kind:'human'}]}, st=[], doc={querySelector:q=>q==='#fzov',body:{contains:b=>b.isConnected}};
  let pausa = false, panel = false;
  const G = {FZ_MANDO:{busy:()=>pausa,pad:()=>false,pause(){panel=true;}}};
  const botonA=boton(1), stick=boton(2), targets = {btns:[botonA],stick,arw:{}};
  const codigo = parte(f,'  const locals =','  // palancas y botones') +
    parte(f, '  const cancelarToque =', '  document.addEventListener(\'visibilitychange\'') +
    parte(f,'  const run =','  const loop = (now)') +
    'return {run,routeTV,seatOf,cancelPad,clearPads};';
  const env = {G,st,window:{},document:doc,S:()=>juego,focus:null,performance:{now:()=>1},
    ptr:(el,t,x,y,pid)=>el.eventos.push(t+pid),mid:()=>[50,50,{width:100}],
    pressed:b=>!!b?.pressed,targetsOf:()=>targets, btnFor:()=>botonA};
  const m = new Function(...Object.keys(env),codigo)(...Object.values(env));
  const gp = i => ({index:i,buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0]});
  const a=gp(1), b=gp(3);
  m.routeTV([a,b]);
  m.run(a,0,2,0);
  for(let i=0;i<100;i++){
    a.buttons[0].pressed=true; a.axes[0]=1; m.run(a,0,2,1);
    pausa=true; m.run(a,0,2,2); m.run(a,0,2,3);
    pausa=false; m.run(a,0,2,4);
    ok(!st[0].stick && !Object.keys(st[0].act).length,'Entrada retenida al reanudar');
    a.buttons[0].pressed=false; a.axes[0]=0; m.run(a,0,2,5);
  }
  ok(botonA.eventos.filter(e=>e==='pointercancel80').length===100,'Botón colgado');
  ok(stick.eventos.filter(e=>e==='pointercancel70').length===100,'Palanca colgada');
  ok(!botonA.eventos.some(e=>e.startsWith('pointerup')),'Confirmación al pausar');
  a.buttons[0].pressed=true; m.run(a,0,2,6); m.cancelPad(0); m.routeTV([b]);
  ok(panel && m.seatOf(0)===1,'Desconexión cambia al compañero');
  m.routeTV([b,a]); m.run(a,1,2,7);
  ok(m.seatOf(1)===0 && !Object.keys(st[1].act).length,'Reconexión con A pulsado');
  a.buttons[0].pressed=false; m.run(a,1,2,8);
  a.buttons[0].pressed=true; m.run(a,1,2,9);
  ok(botonA.eventos.at(-1)==='pointerdown88','Siguiente toque');
  m.clearPads();
  ok(botonA.eventos.at(-1)==='pointercancel88','Pantalla oculta');
  console.log('100 pausas, desconexión, regreso en otro orden y pantalla oculta correctos');
}
bolsa().then(mandos).catch(e=>{console.error(e);process.exitCode=1;});
