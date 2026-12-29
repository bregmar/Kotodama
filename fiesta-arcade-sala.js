// El salón es modal. Nunca toma prestado el WebGL del tablero ni crea otro.
(function(G){
'use strict';
const R=G.FZ_ARCADE,{pincel,fondo,simular,resultado,limitar:L,W,H,blanco,oro,aqua,tinta}=R;
const soloPalanca=new Set(['palas','parejas','cuatro','murales','foco','coronas','paquetes','bomba','bici','cesta','espejos','fuegos','sendas']);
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

let cerrarActiva;
R.jugar=async function(S,id,indices,opciones={}) {
  const ficha=R.lista.find(j=>j.id===id);
  if(!ficha)throw Error('Juego no disponible');
  indices=indices||S.pl.map((_,i)=>i).slice(0,ficha.max);
  const grupo=indices.map(i=>S.pl[i]);
  if(new Set(indices).size!==indices.length || grupo.some(q=>!q))throw Error('Plazas repetidas o ausentes');
  const seed=opciones.semilla??Math.floor(Math.random()*4294967295);
  let modo='guia',trans=0,ultimoSonido=-1;
  const sonido=f=>{
    if(modo!=='juego'||K.sfx?.on===false||performance.now()-ultimoSonido<60)return;
    ultimoSonido=performance.now();
    G.FZK?.tone?.(f,0,.09,'triangle',.042,f*1.24);
  };
  const partida=simular(id,grupo,seed,sonido);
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
    '<div class="fxa-pie"><div class="fxa-texto"><b></b><span></span></div><button class="fxa-entrar" type="button"></button></div>'+
    '<div class="fxa-controles"></div></div>';
  const $=s=>root.querySelector(s),lienzo=$('canvas'),continuar=$('.fxa-entrar');
  const ctx=lienzo.getContext('2d',{alpha:false});
  const fondoFijo=document.createElement('canvas');fondoFijo.width=W;fondoFijo.height=H;
  fondo(pincel(fondoFijo.getContext('2d',{alpha:false})),ficha.clima);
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
    d.innerHTML='<small></small><strong></strong><b></b>';
    d.querySelector('small').textContent='J'+(q.i+1);
    d.querySelector('strong').textContent=q.nombreLado||q.nombre;
    const retrato=document.createElement('canvas');
    retrato.width=48;retrato.height=50;
    const dibujo=pincel(retrato.getContext('2d'));
    dibujo.pj(q,24,46,40,'idle',0);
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
    return {el:d,pts:d.querySelector('b')};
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
  const instruccion=()=>{
    const acc=soloPalanca.has(id)?'Palanca o cruceta':dosManos.has(id)?'Palanca y '+botonTexto().toLowerCase():botonTexto();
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
  const cambiar=m=>{
    modo=m;trans=0;acum=0;root.dataset.m=m;cuenta.textContent='';
    ocultar();instruccion();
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
  const atajos=new Set(['Escape','Enter','KeyP',...mapa.flat()]);
  const plazas=partida.p.filter(q=>!q.cpu).map(q=>q.i);
  function keyboard(e){
    if(!atajos.has(e.code))return;
    e.stopImmediatePropagation();e.preventDefault();
    if(e.type==='keyup'){teclas.delete(e.code);return;}
    if(e.repeat)return;
    if(e.code==='Escape'||e.code==='KeyP'){if(modo==='resultado')accion();else pausa();return;}
    if(modo!=='juego'&&(e.code==='Enter'||e.code==='Space')){accion();return;}
    teclas.add(e.code);retenido.add(e.code);
  }
  const mando=(gp,k)=>{
    if(window.kPause?.paused)return false;
    const datos=entrada(gp),plus=tecla(gp,9),volver=tecla(gp,1);
    const old=lectores.get(gp.index);
    lectores.set(gp.index,{a:datos.a,plus,volver});
    const asignado=G.GP?.playerOf?.(k);
    const i=asignado!=null?indices.indexOf(asignado):plazas[k];
    if(old){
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
  const dibujar=A=>{
    ctx.drawImage(fondoFijo,0,0);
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
      g.texto(res.empate?'¡Empate!':'¡Ronda completa!',160,24,oro,17);
    }else A.dibujar(g);
    for(const q of A.p){
      const c=tarjetas[q.i];
      const puntos=String(q.puntos);
      if(c.pts.textContent!==puntos)c.pts.textContent=puntos;
      if((q.destello>.26)!==c.el.classList.contains('fxa-brilla'))c.el.classList.toggle('fxa-brilla',q.destello>.26);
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
        acum+=dt;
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
