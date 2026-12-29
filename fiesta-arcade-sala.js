// El salón es modal. Nunca toma prestado el WebGL del tablero ni crea otro.
(function(G){
'use strict';
const R=G.FZ_ARCADE,{pincel,fondo,simular,resultado,limitar:L,W,H,blanco,oro,aqua,tinta}=R;
const soloPalanca=new Set(['pozo','veta','ambar','palas','parejas','cuatro','murales','foco','coronas','paquetes','bomba','bici','cesta','espejos','fuegos','sendas']);
const dosManos=new Set(['cometa','astros','futbol','estanques','setas']);
const eje=x=>Math.abs(x)<=.145?0:Math.sign(x)*Math.min(1,(Math.abs(x)-.145)/.8);
const tecla=(g,i)=>!!g.buttons[i]?.pressed||g.buttons[i]?.value>.45;
function entrada(g){
  const x=Number(tecla(g,15))-Number(tecla(g,14)),y=Number(tecla(g,13))-Number(tecla(g,12));
  return {x:x||eje(g.axes[0]||0),y:y||eje(g.axes[1]||0),a:tecla(g,0)||tecla(g,2)||tecla(g,3)};
}
function controlTactil(el,q,id,estado){
  const boton=el.querySelector('.fxa-a'), palanca=el.querySelector('.fxa-palo');
  palanca.hidden=!soloPalanca.has(id)&&!dosManos.has(id);
  boton.hidden=soloPalanca.has(id);
  let dedo=null,toque=null;
  const mover=e=>{
    if(dedo!==e.pointerId)return;
    const box=palanca.getBoundingClientRect();
    const x=(e.clientX-box.left-box.width/2)/(box.width*.38);
    const y=(e.clientY-box.top-box.height/2)/(box.height*.38);
    const k=Math.max(1,Math.hypot(x,y));
    estado.x=eje(x/k);estado.y=eje(y/k);
    palanca.firstElementChild.style.transform='translate('+Math.round(x/k*61)+'%,'+Math.round(y/k*61)+'%)';
  };
  const enganchar=(b,e)=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){}};
  palanca.onpointerdown=e=>{if(dedo==null){dedo=e.pointerId;enganchar(palanca,e);mover(e);}};
  palanca.onpointermove=mover;
  const suelta=e=>{
    if(!e||dedo===e.pointerId){
      dedo=null;estado.x=estado.y=0;palanca.firstElementChild.style.transform='';
    }
    if(!e||toque===e.pointerId){toque=null;estado.a=false;boton.classList.remove('fxa-down');}
  };
  boton.onpointerdown=e=>{
    if(toque!=null)return;
    toque=e.pointerId;enganchar(boton,e);estado.a=estado.toque=true;
    boton.classList.add('fxa-down');K.tacto?.buzz?.('game','down');
  };
  for(const b of [boton,palanca])b.onpointerup=b.onpointercancel=b.onlostpointercapture=suelta;
  return ()=>{suelta();estado.toque=false;};
}

// Aviso durante el saque y recordatorio cuando quedan cinco segundos.
// Cada pista describe la acción que decide esa prueba.
const claves={
  pozo:['Excava con la palanca','Recoge el oro +4'],
  veta:['Busquen cristales','Caven bajo los sacos'],
  ambar:['Excava y recoge +1','Esquiva a los oni'],
  palas:['Cubre tu lado','Cada gol resta uno'],
  parejas:['Cubre tu mitad','Defiendan juntos'],
  cuatro:['Sigue tu borde','Apunta con la punta'],
  cometa:['Dispara al más cercano','Impacto +2'],
  astros:['Rompe la roca','Esquiva los trozos'],
  murales:['Pisa para pintar','Recupera tu color'],
  coronas:['Atrapa la gema','Consérvala para sumar'],
  bomba:['Pasa el tambor','Al sonar pierdes 1'],
  paquetes:['Busca una gema','Llévala a casa +3'],
  foco:['Entra en la luz','Comparte el círculo'],
  estanques:['Perla dentro del aro','Lanza la red'],
  futbol:['Chuta al ver tu aro','Arriba o abajo para apuntar'],
  tejas:['Salta los barriles','Mantén para subir más'],
  tunel:['Salta el barril','Techo rojo por abajo'],
  cometas:['Mantén para subir','Centro +3'],
  perlas:['Mantén para bucear','Perla dorada +3'],
  estacion:['Frena con la flecha','Centro +3'],
  velas:['Mantén para correr','Suelta antes del rojo'],
  bici:['Cambia de carril','Centro libre +2'],
  merienda:['Salta las cruces','Arroz +2'],
  cesta:['Recoge las gemas','En el centro +1 extra'],
  torre:['Alinea y suelta','Mantén la base ancha'],
  arco:['Dispara en dorado','Centro +3'],
  setas:['Apunta al brote','Golpea al abrirse'],
  faros:['Pulsa solo con gema','Espera con la cruz'],
  campanas:['Mantén para cargar','Suelta en dorado'],
  pulso:['Espera que cierre','Golpe exacto +3'],
  fuegos:['Izq. I · Arriba II · Der. III','Centra al terminar'],
  espejos:['Ve al lado contrario','Centra tras la flecha'],
  bancos:['Guarda antes del rayo','3 juntas dan +2 extra'],
  eco:['Toca solo en «¡Tú!»','Al empezar +3'],
  sendas:['Memoriza la puerta','Espera «¡Elige!»']
};
for(const f of R.lista)f.claves=claves[f.id]||[f.d,f.d];

// Cada tarjeta recuerda su propio gesto. Solo lee la simulación, incluso en
// la demo. Sin consumir azar, añadir relojes ni cambiar las físicas.
function enGuardia(A,q){
  const b=A.pelota;
  if(b&&q.nombreLado){
    if(b.espera>0)return false;
    const v=q.vertical?b.vx:b.vy;
    const hacia=q.lado===0||q.lado===3?1:-1;
    if(v*hacia<=0)return false;
    const fondo=q.vertical?W:H, pos=q.vertical?b.x:b.y;
    const dist=hacia>0?fondo-12-pos:pos-12;
    const t=dist/(b.v*Math.abs(v));
    if(t<0||t>.46)return false;
    // La primera pared manda. En parejas se concentra el que cubre esa mitad.
    const cruce=(q.vertical?b.y:b.x)+t*b.v*(q.vertical?b.vy:b.vx);
    return cruce>=Math.max(12,q.min)&&cruce<Math.min((q.vertical?H:W)-12,q.max);
  }
  if(A.veta&&!q.cd&&!q.escudo)
    return A.veta.guardias.some(j=>!j.cd&&Math.abs(q.x-j.x)+Math.abs(q.y-j.y)<29);
  return q.cargando||q.carga||A.id==='velas'&&q.vel>108||A.id==='bancos'&&q.contador>=3;
}
function gesto(c,A,q,modo,final){
  if(modo==='resultado')return final;
  if(modo!=='juego'){
    c.base=q.puntos;c.hasta=0;c.parada=false;c.tocado=false;
    return 'idle';
  }
  const delta=q.puntos-c.base,parada=!!q.nombreLado&&q.golpe>0,tocado=!!A.veta&&q.cd>0;
  c.base=q.puntos;
  const golpe=tocado&&!c.tocado, salvada=parada&&!c.parada;
  c.parada=parada;c.tocado=tocado;
  // En los murales hay varios cambios por segundo. Agrupar los trazos
  // evita alternar entre sonrisa y tristeza a cada baldosa.
  if(golpe||salvada||delta&&(A.id!=='murales'||A.t>=c.hasta)){
    c.reaccion=golpe||delta<0?'perder':salvada?'alivio':'ganar';
    // Dejar leer cada tanto. Una parada se disipa antes de que el
    // rival devuelva la pelota y vuelva a necesitarse la señal de alerta.
    c.hasta=A.t+(c.reaccion==='perder'?1.02:salvada?.5:.84);
  }
  if(A.t<c.hasta)return c.reaccion;
  return enGuardia(A,q)?'atento':'idle';
}
function retratos(c,A,q,modo,final,reducido){
  const pose=gesto(c,A,q,modo,final);
  const parpadeo=!reducido&&modo==='juego'&&pose==='idle'&&(A.t+q.i*.83)%3.73>3.62;
  const clave=parpadeo?'parpadeo':pose;
  if(c.clave===clave)return;
  c.clave=clave;
  if(modo==='juego'&&!q.cpu&&K.sfx?.on!==false&&(pose==='ganar'||pose==='perder'))
    K.VOZ?.jugada?.(q.pj,pose==='ganar');
  const acerca=c.cara,entero=c.entero;
  acerca.clearRect(0,0,36,41);entero.c.clearRect(0,0,48,50);
  const tiempo=parpadeo?1.75:0;
  // Acercar el rostro y compensar la posición al agachar la cabeza.
  // El cuerpo entero sigue visible en la galería, a su escala habitual.
  if(G.FZ_PIXEL?.pintar)G.FZ_PIXEL.pintar(acerca,q.pj,17,56-(pose==='perder'?3:0),56,pose,tiempo);
  else pincel(acerca).pj(q,18,46,40,pose,tiempo);
  entero.pj(q,24,46,40,pose,tiempo);
  c.el.dataset.gesto=pose;
}

// Las parejas de palas y de mina ocupan los asientos consecutivos del
// salón. Las plazas pueden llegar en un orden distinto al del tablero.
R.rivales=(ficha,grupo)=>{
  const apoyo=grupo.map(p=>G.FZ_RITMO?.ayuda?.(p));
  if(!apoyo.some(Boolean))return grupo;
  return grupo.map((q,i)=>{
    const aliado=ficha.modo==='equipos' && apoyo[i^1];
    return q.kind==='cpu'&&!aliado?{...q,lvl:Math.max(0,(q.lvl??1)-1)}:q;
  });
};

let cerrarActiva;
R.jugar=async function(S,id,indices,opciones={}) {
  const ficha=R.lista.find(j=>j.id===id);
  if(!ficha)throw Error('Juego no disponible');
  indices=indices||S.pl.map((_,i)=>i).slice(0,ficha.max);
  const grupo=indices.map(i=>S.pl[i]);
  if(new Set(indices).size!==indices.length || grupo.some(q=>!q))throw Error('Plazas repetidas o ausentes');
  const seed=opciones.semilla??Math.floor(Math.random()*4294967295);
  let modo='guia',trans=0,ultimoSonido=-1,suave=false;
  const sonido=f=>{
    if(modo!=='juego'||K.sfx?.on===false||performance.now()-ultimoSonido<60)return;
    ultimoSonido=performance.now();
    G.FZK?.tone?.(f,0,.09,'triangle',.042,f*1.24);
  };
  const partida=simular(id,R.rivales(ficha,grupo),seed,sonido);
  let vista=simular(id,grupo,seed+1);
  cerrarActiva?.();
  const root=document.createElement('section');
  const cuantos=grupo.filter(q=>q.kind!=='cpu').length;
  const reducido=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || localStorage.kFzCam==='0';
  partida.reducido=vista.reducido=reducido;
  root.className='fxa'; root.setAttribute('role','dialog');
  root.setAttribute('aria-modal','true');root.setAttribute('aria-label',ficha.n);
  root.dataset.m=modo;root.dataset.n=cuantos;root.dataset.clima=ficha.clima;
  root.innerHTML='<div class="fxa-cuerpo">'+
    '<header><div class="fxa-sello"><i></i><b></b></div><h2></h2><div class="fxa-reloj"></div>'+
    '<button class="fxa-pausa" type="button" aria-label="Pausar"><svg viewBox="0 0 20 20"><path d="M6 3v14M14 3v14"/></svg></button></header>'+
    '<div class="fxa-marcador"></div>'+
    '<div class="fxa-galeria" aria-hidden="true"></div>'+
    '<div class="fxa-zona"><div class="fxa-filo"><canvas width="320" height="188"></canvas>'+
    '<div class="fxa-cuenta" aria-live="polite"></div></div></div>'+
    '<div class="fxa-pista"></div>'+
    '<div class="fxa-pie"><button type="button" class="fxa-ritmo" aria-pressed="false" hidden></button><div class="fxa-texto"><b></b><span></span></div><button class="fxa-entrar" type="button"></button></div>'+
    '<div class="fxa-controles"></div></div>';
  const $=s=>root.querySelector(s),lienzo=$('canvas'),continuar=$('.fxa-entrar');
  const ctx=lienzo.getContext('2d',{alpha:false});
  const fondoFijo=document.createElement('canvas');fondoFijo.width=W;fondoFijo.height=H;
  const decorado=pincel(fondoFijo.getContext('2d',{alpha:false}));
  fondo(decorado,ficha.clima);
  R.paisaje?.(decorado,partida);
  const g=pincel(ctx);
  const sello=String(R.lista.indexOf(ficha)+1).padStart(2,'0');
  $('.fxa-sello b').textContent=sello; $('h2').textContent=ficha.n;
  lienzo.setAttribute('aria-label',ficha.d);lienzo.setAttribute('role','img');
  $('.fxa-texto span').textContent=ficha.d;
  const reinicios=[], tactiles=grupo.map(()=>({x:0,y:0,a:false})),manuales=grupo.map(()=>({}));
  const teclas=new Set(), retenido=new Set(),lectores=new Map(),segundos=$('.fxa-reloj'),cuenta=$('.fxa-cuenta');
  const tarjetas=partida.p.map(q=>{
    const d=document.createElement('div');
    d.style.setProperty('--px',q.color);d.className='fxa-ficha';
    d.innerHTML='<small></small><strong></strong><b></b><em hidden></em>';
    d.querySelector('small').textContent='J'+(q.i+1);
    d.querySelector('strong').textContent=q.nombreLado||q.nombre;
    d.querySelector('b').textContent='0';
    const retrato=document.createElement('canvas');
    retrato.width=48;retrato.height=50;
    const dibujo=pincel(retrato.getContext('2d'));
    const aro=document.createElement('span'),cara=document.createElement('canvas');
    aro.className='fxa-cara';aro.setAttribute('aria-hidden','true');
    cara.width=36;cara.height=41;aro.append(cara);d.prepend(aro);
    const tarjeta={el:d,pts:d.querySelector('b'),cambio:d.querySelector('em'),entero:dibujo,cara:cara.getContext('2d')};
    retratos(tarjeta,partida,q,'cuenta',null,reducido);
    $('.fxa-galeria').append(retrato);
    $('.fxa-marcador').append(d);
    if(!q.cpu){
      const el=document.createElement('div');
      el.style.setProperty('--px',q.color);el.style.setProperty('--borde',q.borde);
      el.className='fxa-jugador';
      el.innerHTML='<strong>J'+(q.i+1)+'</strong><button type="button" class="fxa-palo" aria-label="Palanca del jugador '+(q.i+1)+'"><i></i></button><button class="fxa-a" type="button"></button>';
      const btn=el.querySelector('.fxa-a');
      btn.textContent=ficha.boton;
      $('.fxa-controles').append(el);
      reinicios.push(controlTactil(el,q,id,tactiles[q.i]));
    }
    return tarjeta;
  });
  const prev=G.GP_SEL,st=S.st||{},viejo=st.retoFiesta;
  const destino=document.getElementById('fzov')||document.body;
  const faltaba=!destino.classList.contains('fz-mini-on');
  let raf,fin=false,resolver,ultimo=0,acum=0,res,antes;
  const hecho=new Promise(resolve=>{resolver=resolve;});
  const botonTexto=()=>{
    const gp=(()=>{try{return [...(navigator.getGamepads?.()||[])].find(Boolean);}catch(_){return null;}})();
    if(!gp)return 'Toca';
    const fam=G.GP?.famOf(gp);
    return fam==='ps'?'Pulsa ×':fam==='gen'?'Pulsa 1':'Pulsa A';
  };
  const ritmo=$('.fxa-ritmo');
  function elegirRitmo(){
    if(!cuantos||modo!=='guia')return;
    suave=!suave;ritmo.setAttribute('aria-pressed', String(suave));
    ritmo.textContent=suave?'Ritmo suave':'Ritmo normal';
  }
  ritmo.textContent='Ritmo normal';ritmo.hidden=!cuantos;
  ritmo.onclick=elegirRitmo;
  const instruccion=()=>{
    if(modo==='resultado'&&res)return;
    const acc=soloPalanca.has(id)?'Palanca o cruceta':dosManos.has(id)?'Palanca y '+botonTexto().toLowerCase():botonTexto();
    ritmo.hidden=modo!=='guia'||!cuantos;
    $('.fxa-texto b').textContent=acc+' · '+ficha.boton;
    $('.fxa-pista').textContent=modo==='juego'||modo==='cuenta'?ficha.d:ficha.modo==='equipos'?'Dos contra dos':ficha.modo==='duelo'?'Duelo':'Todos contra todos';
    continuar.textContent=modo==='pausa'?'Continuar':modo==='resultado'?'Volver al mapa':cuantos?'Jugar':'Ver partida';
  };
  let red;
  const ocultar=()=>{
    red?.limpiar();
    reinicios.forEach(f=>f());teclas.clear();retenido.clear();
    for(const e of manuales)Object.assign(e,{a:false,x:0,y:0,toque:false});
  };
  // El saque es fijo. La demo puede haber terminado en otra esquina.
  const sitios=()=>partida.p.map(q=>{
    const color=q.color;
    // En la mina cada salida está en una esquina. Desplazar el rótulo
    // hacia dentro, manteniendo el extremo del túnel a la vista.
    if(partida.veta)return {x:q.x<W/2?19:81,y:q.y<H/2?19:81,
      dir:q.x<W/2?'izquierda':'derecha',color};
    if(q.nombreLado){
      const dir=['abajo','arriba','izquierda','derecha'][q.lado];
      return q.vertical?{x:q.lado===2?17:83,y:50,dir,color}:
        {x:q.pos/W*100,y:q.lado===0?76:24,dir,color};
    }
    if(q.suelo!=null)return {x:33,y:100*(q.i+.5)/partida.n,dir:'izquierda',color};
    if(q.bloques)return {x:100*(q.i+.5)/partida.n,y:30,dir:'abajo',color};
    return {x:q.x<W/2?24:76,y:q.y/H*100,dir:q.x<W/2?'izquierda':'derecha',color};
  });
  let quitarSitios;
  const cambiar=m=>{
    modo=m;trans=0;acum=0;root.dataset.m=m;cuenta.textContent='';
    ocultar();instruccion();
    quitarSitios?.();quitarSitios=null;
    if(m==='cuenta'&&partida.t===0&&claves[id])
      quitarSitios=G.FZ_UBICAR?.($('.fxa-filo'),grupo,sitios);
    if(m==='pausa')cuenta.textContent='Pausa';
    if(m==='resultado'){
      res=resultado(partida,indices);continuar.disabled=true;
      const titulo=res.empate?'¡Empate!':ficha.modo==='equipos'?'¡Victoria en pareja!':'¡Victoria!';
      $('.fxa-texto b').textContent=titulo;
      $('.fxa-texto span').textContent=res.ganadores.map(i=>S.pl[i].name).join(' · ');
      for(const q of partida.p)tarjetas[q.i].el.classList.toggle('fxa-gana',res.ganadores.includes(indices[q.i]));
    }
  };
  function salir(cancelado=false){
    if(fin)return;
    quitarSitios?.();
    fin=true;cancelAnimationFrame(raf);observador.disconnect();
    if(G.GP_SEL===mando)G.GP_SEL=prev;
    red?.cerrar();
    if(st.retoFiesta===root)st.retoFiesta=viejo;
    if(faltaba)destino.classList.remove('fz-mini-on');
    removeEventListener('keydown',keyboard,true);removeEventListener('keyup',keyboard,true);
    removeEventListener('gamepadconnected',instruccion);
    removeEventListener('gamepaddisconnected',desconectado);
    document.removeEventListener('visibilitychange',visibilidad);
    root.querySelectorAll('canvas').forEach(c=>{c.width=c.height=0;});
    root.remove();fondoFijo.width=0;
    cerrarActiva=null;
    resolver(cancelado?{orden:[],ganadores:[],puntos:[],empate:false,cancelado:true}:res);
  }
  const accion=()=>{
    if(modo==='guia')cambiar('cuenta');
    else if(modo==='resultado'&&trans>.44)salir();
    else if(modo==='pausa')cambiar(antes==='guia'?'guia':'cuenta');
  };
  function pausa() {
    if(modo==='pausa')accion();
    else if(modo!=='resultado'){antes=modo;cambiar('pausa');}
  }
  function visibilidad(){if(document.hidden&&modo!=='pausa'&&cuantos)pausa();ultimo=0;}
  function desconectado(e){
    lectores.delete(e.gamepad.index);ocultar();instruccion();
    if(modo==='juego'&&cuantos)pausa();
  }
  const mapa=[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'],['KeyA','KeyD','KeyW','KeyS','KeyF'],['KeyJ','KeyL','KeyI','KeyK','KeyH'],['Numpad4','Numpad6','Numpad8','Numpad5','Numpad0']];
  const atajos=new Set(['KeyR','Escape','Enter','KeyP',...mapa.flat()]);
  const plazas=partida.p.filter(q=>!q.cpu).map(q=>q.i);
  function keyboard(e){
    if(!atajos.has(e.code))return;
    e.stopImmediatePropagation();e.preventDefault();
    if(e.type==='keyup'){teclas.delete(e.code);return;}
    if(e.repeat)return;
    if(modo==='guia'&&e.code==='KeyR'){elegirRitmo();return;}
    if(e.code==='Escape'||e.code==='KeyP'){if(modo==='resultado')accion();else pausa();return;}
    if(modo!=='juego'&&(e.code==='Enter'||e.code==='Space')){accion();return;}
    teclas.add(e.code);retenido.add(e.code);
  }
  const mando=(gp,k)=>{
    if(window.kPause?.paused)return false;
    const datos=entrada(gp),cambio=tecla(gp,4),plus=tecla(gp,9),volver=tecla(gp,1);
    const old=lectores.get(gp.index);
    lectores.set(gp.index,{a:datos.a,plus,volver,cambio});
    const asignado=G.GP?.playerOf?.(k);
    const i=asignado!=null?indices.indexOf(asignado):plazas[k];
    if(old){
      if(modo==='guia'&&cambio&&!old.cambio&&i>=0){elegirRitmo();return true;}
      if(plus&&!old.plus || volver&&!old.volver){if(modo==='resultado')accion();else pausa();return true;}
      if(datos.a&&!old.a&&modo!=='juego'){accion();return true;}
      if(i>=0&&manuales[i]&&modo==='juego'){
        if(datos.a&&!old.a)manuales[i].toque=true;
        Object.assign(manuales[i],datos);
      }
    }
    return true;
  };
  function leer(){
    const input=[];
    for(const [j,i] of plazas.entries()){
      const a=tactiles[i], b=manuales[i], [iz,de,ar,ab,pulsa]=mapa[j];
      input[i]={
        x:a.x||b.x||Number(teclas.has(de))-Number(teclas.has(iz)),
        y:a.y||b.y||Number(teclas.has(ab))-Number(teclas.has(ar)),
        a:a.a||a.toque||b.a||b.toque||teclas.has(pulsa)||retenido.has(pulsa)
      };
      red?.leer(i,input[i]);
      b.toque=a.toque=false;
    }
    retenido.clear();
    return input;
  }
  const titulo=$('h2');
  let notaFinal='';
  const dibujar=A=>{
    let mayor=-Infinity,menor=Infinity;
    for(const q of A.p){
      mayor=Math.max(mayor,q.puntos);menor=Math.min(menor,q.puntos);
    }
    const jugando=modo==='juego',cierre=jugando&&ficha.segs-A.t<=5;
    const aviso=cierre?1:modo==='cuenta'||jugando&&A.t<3.6?0:-1;
    const nombre=aviso<0?ficha.n:ficha.claves?.[aviso]||ficha.d;
    if(titulo.textContent!==nombre)titulo.textContent=nombre;
    titulo.classList.toggle('fxa-consigna',aviso!==-1);
    segundos.classList.toggle('fxa-ultimos',cierre);
    ctx.drawImage(fondoFijo,0,0);
    if(modo==='guia'&&A.leccion){A.leccion(g);return;}
    if(modo==='resultado'){
      g.r(0,0,W,H,'#17113268');
      const y=137;
      for(const q of A.p){
        const gana=res.ganadores.includes(indices[q.i]),x=(q.i+.5)*W/A.n;
        const salto=gana&&!reducido?10*Math.max(0,Math.sin(Math.min(trans,2.1)*9)):0;
        g.r(x-31,y,62,50,q.borde);g.r(x-31,y,62,4,q.color);
        g.pj(q,x,y-salto,53,gana?'ganar':'idle',trans);
        if(gana)g.gema(x,56-salto,oro,8);
        g.texto(q.puntos+' pts',x,156,blanco,14);
        g.texto(q.nombre,x,176,blanco,9,70);
      }
      if(!notaFinal){
        const segundo=A.p.reduce((v,q)=>q.puntos<mayor?Math.max(v,q.puntos):v,-Infinity);
        const dif=mayor-segundo;
        notaFinal=res.empate?'Empate con '+mayor+(Math.abs(mayor)===1?' punto':' puntos'):
          dif===1?'¡Por un punto!':dif+' puntos de ventaja';
      }
      g.r(48,8,224,27,tinta);g.r(51,8,218,2,oro);g.r(51,33,218,2,oro);
      g.texto(notaFinal,160,22,oro,14,214);
    }else A.dibujar(g);
    for(const q of A.p){
      const c=tarjetas[q.i];
      const final=modo==='resultado'?(res.ganadores.includes(indices[q.i])?
        res.empate?'alivio':'ganar':'perder'):null;
      retratos(c,A,q,modo,final,reducido);
      // El tanteo de la demo no arranca en cero en las palas. Calcular la
      // variación desde la entrada al juego y reunir aciertos consecutivos.
      if(jugando && c.antes!==undefined && q.puntos!==c.antes){
        const delta=q.puntos-c.antes;
        c.suma=(A.t<c.seVe&&c.suma*delta>0?c.suma:0)+delta;
        c.seVe=A.t+.95;
        c.cambio.textContent=(c.suma>0?'+':'−')+Math.abs(c.suma);
        c.cambio.classList.toggle('baja',c.suma<0);
      }
      c.antes=modo==='guia'?undefined:q.puntos;
      const oculto=!jugando||!(A.t<c.seVe);
      if(c.cambio.hidden!==oculto)c.cambio.hidden=oculto;
      const puntos=String(q.puntos);
      if(c.pts.textContent!==puntos){
        c.pts.textContent=puntos;
        c.el.classList.toggle('fxa-resta',q.ultimoCambio<0);
      }
      c.el.classList.toggle('fxa-brilla',q.destello>.18);
      c.el.classList.toggle('fxa-lider',jugando&&mayor!==menor&&q.puntos===mayor);
    }
  };
  function paso(ahora) {
    if(fin)return;
    if(!root.isConnected||st.dead){salir(true);return;}
    const dt=ultimo?L((ahora-ultimo)/1000,0,.1):0;
    ultimo=ahora;
    if(!window.kPause?.paused&&!document.hidden&&modo!=='pausa'){
      trans+=dt;
      if(modo==='guia'){
        if(!reducido){
          acum+=dt;
          while(acum>=1/60){vista.avanzar(1/60,[],true);acum-=1/60;}
          if(vista.t>7||vista.fin)vista=simular(id,grupo,seed+1);
        }
        if(cuantos===0&&trans>3.25)cambiar('cuenta');
      }else if(modo==='cuenta'){
        const num=Math.ceil(2.12-trans);
        const dato=num>0?String(num):'¡Ya!';
        if(cuenta.textContent!==dato)cuenta.textContent=dato;
        if(trans>=2.39)cambiar('juego');
      }else if(modo==='juego'){
        // Se conservan las 60 muestras de física por segundo de juego.
        acum+=dt*(suave?.84:1);
        while(acum>=1/60&&!partida.fin){
          partida.avanzar(1/60,leer());acum-=1/60;
        }
        if(partida.fin)cambiar('resultado');
      }else if(!cuantos&&trans>2.6){salir();return;}
      if(modo==='resultado'&&continuar.disabled&&trans>.44)continuar.disabled=false;
      const texto=modo==='guia'?'Demo':modo==='resultado'?'Fin':Math.max(0,Math.ceil(ficha.segs-partida.t))+' s';
      if(texto!==segundos.textContent)segundos.textContent=texto;
      dibujar(modo==='guia'?vista:partida);
    }
    raf=requestAnimationFrame(bucle);
  }
  function bucle(t){
    try { paso(t); }
    catch(e){salir(true);console.error('Salón de Shibuya',e);}
  }
  const observador=new MutationObserver(()=>{if(!root.isConnected)salir(true);});
  cerrarActiva=()=>salir(true);
  destino.append(root);st.retoFiesta=root;destino.classList.add('fz-mini-on');
  observador.observe(destino,{childList:true});
  if(destino!==document.body)observador.observe(document.body,{childList:true});
  if(S.pl.some(p=>p.dev))red=G.FZ_NET?.arcade?.({grupo,indices,lienzo,id,modo:()=>modo,accion});
  continuar.onclick=accion;$('.fxa-pausa').onclick=pausa;
  root.oncontextmenu=e=>e.preventDefault();
  addEventListener('keydown',keyboard,true);addEventListener('keyup',keyboard,true);
  addEventListener('gamepadconnected',instruccion);
  addEventListener('gamepaddisconnected',desconectado);
  document.addEventListener('visibilitychange',visibilidad);
  G.GP_SEL=mando;instruccion();bucle(performance.now());
  return hecho;
};
R.cerrar=()=>cerrarActiva?.();
R.entrada=entrada;
R.controlTactil=controlTactil;
})(K.games);
