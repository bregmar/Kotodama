// Salón de Shibuya. Sólo la pantalla central simula la partida, lleva el
// marcador y paga el premio. El aparato invitado manda su propia palanca.
(function(G){
'use strict';
let serie=0;
const eje=x=>Number.isFinite(x)?Math.min(1,Math.max(-1,x)):0;
function central({grupo,lienzo,id,modo,accion}){
  const plazas=new Map(), mandos=new Map();
  grupo.forEach((q,i)=>{if(q.dev&&q.kind==='human')plazas.set(q.dev,i);});
  let sesion=++serie;
  return {lienzo,
    vista(dev){
      const i=plazas.get(dev);
      return {id,sesion,modo:modo(),jugador:i==null?0:i+1};
    },
    limpiar(){mandos.clear();sesion=++serie;},
    soltar(dev){mandos.delete(plazas.get(dev));},
    recibir(dev,m){
      const i=plazas.get(dev);
      if(i==null||m.sesion!==sesion||document.hidden||window.kPause?.paused)return;
      if(m.seguir===true){
        if(['guia','repeticion','resultado','pausa'].includes(modo()))accion();
        return;
      }
      if(modo()!=='juego')return;
      const a=m.a===true, previo=mandos.get(i);
      mandos.set(i,{x:eje(m.x),y:eje(m.y),a,toque:previo?.toque||m.toque===true||(a&&!previo?.a),t:performance.now()});
    },
    leer(i,d){
      const u=mandos.get(i);
      if(!u)return;
      // Una pérdida de señal no debe dejar una dirección o disparo pegados.
      if(performance.now()-u.t>560){mandos.delete(i);return;}
      d.x=u.x||d.x;d.y=u.y||d.y;d.a=!!(u.a||u.toque||d.a);u.toque=false;
    }
  };
}
function telefono(ov,link,m){
  const R=G.FZ_ARCADE,f=R.lista.find(q=>q.id===m.id);
  if(!f)return;
  const el=document.createElement('section');
  el.className='fp-control';
  el.innerHTML='<div class="fp-titulo"><strong></strong><b></b><span></span></div>'+
    '<div class="fxa-jugador"><button class="fxa-palo" aria-label="Palanca"><i></i></button>'+
    '<button class="fxa-a"></button></div><button class="fp-listo"></button>';
  const $=s=>el.querySelector(s), btn=$('.fp-listo');
  const jugando=m.modo==='juego'&&m.jugador, listo=m.jugador&&['guia','pausa','repeticion','resultado'].includes(m.modo);
  const estado={repeticion:'Omitir repetición',guia:'Jugar',pausa:'Continuar',cuenta:'Prepárate',resultado:'Volver al tablero'};
  $('strong').textContent=m.jugador?'J'+m.jugador:'Público';
  $('b').textContent=f.n;
  $('span').textContent=m.jugador?(m.modo==='repeticion'?'La jugada del partido':m.modo==='cuenta'?estado.cuenta:f.d):'Mira el duelo en la pantalla central';
  $('.fxa-a').textContent=f.boton;
  $('.fxa-jugador').hidden=!jugando;
  btn.hidden=!listo;btn.textContent=estado[m.modo]||'';
  ov.append(el);ov.classList.add('fp-remoto');ov.classList.remove('mine-cam','mine-on','big');
  const touch={}, soltar=R.controlTactil(el,{},m.id,touch);
  const enviar=datos=>link.send({t:'pixel',sesion:m.sesion,...datos});
  btn.onclick=()=>{if(listo)enviar({seguir:true});};
  let pad={},anterior,ultimo=0,clave='',raf=0;
  const previo=G.GP_SEL;
  function mando(g,k){
    if(k)return true;
    const d=R.entrada(g);
    if(anterior===false&&d.a){
      if(listo)btn.click();
      else pad.toque=true;
    }
    anterior=d.a;Object.assign(pad,d);return true;
  }
  function soltarTodo(){
    soltar();pad={};anterior=undefined;clave='';
    if(jugando)enviar({a:false,x:0,y:0});
  }
  function cuadro(t){
    raf=requestAnimationFrame(cuadro);
    if(document.hidden)return;
    const x=Math.round(100*(touch.x||pad.x||0))/100,y=Math.round(100*(touch.y||pad.y||0))/100;
    const a=!!(touch.a||pad.a),toque=!!(touch.toque||pad.toque),k=x+'|'+y+'|'+a;
    if(!toque&&k===clave&&(!(x||y||a)||t-ultimo<160))return;
    if(!toque&&(x||y)&&t-ultimo<25&&clave.endsWith('|'+a))return;
    enviar({x,y,a,toque});clave=k;ultimo=t;touch.toque=pad.toque=false;
  }
  G.GP_SEL=mando;
  if(jugando)raf=requestAnimationFrame(cuadro);
  document.addEventListener('visibilitychange',soltarTodo);
  window.addEventListener('gamepaddisconnected',soltarTodo);
  window.addEventListener('blur',soltarTodo);
  return ()=>{
    cancelAnimationFrame(raf);soltar();
    document.removeEventListener('visibilitychange',soltarTodo);
    window.removeEventListener('gamepaddisconnected',soltarTodo);
    window.removeEventListener('blur',soltarTodo);
    if(G.GP_SEL===mando)G.GP_SEL=previo;
    el.remove();ov.classList.remove('fp-remoto');
  };
}
G.FZ_ARCADE_RED={central,telefono};
})(K.games);
