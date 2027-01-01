// Arranque de la edición de tele y prueba automática.
// Retratos en vivo de los resultados: con pintor propio, no con el del tablero prestado (interruptor del juego original).
try{localStorage.kFzEstudio='0'}catch(e){}
var PRUEBA=null;
function abre(o){ if(o&&o.tablero){const t=document.querySelector('.kt');if(t)t.remove();const pj=['zumian','inoshishi','samurai','kitsune'];G._fzOpen(pj.map((k,i)=>({name:G.PJ?.[k]||k,c:{pj:k,nick:k},kind:o.humanos>i?'human':'cpu',lvl:1})),o.rondas||10,o.donde||0)} if(o&&o.auto)PRUEBA=setInterval(()=>{const b=document.querySelector('.fz-hskip')||document.querySelector('.fz-host button')||[...document.querySelectorAll('.ar-ov button')].filter(x=>!x.disabled).slice(-1)[0];b&&b.click()},900) }
// Comprobación (--pausa): abre un duelo, piensa la apuesta 20 s y mira si el rival sigue siendo quien era. Ver «Funciones en pausa» en LEEME.md.
function pruebaPausa(){ const ds=ms=>new Promise(r=>{const t=nReloj(),f=()=>nReloj()-t>=ms?r():requestAnimationFrame(f);f()}); (async()=>{ abre({tablero:true,humanos:1}); while(!G._fz())await ds(200); await ds(1000); while(window.CARGANDO)await ds(200); await ds(2500); G._fz().pl.forEach(p=>p.f=30);
  const P=G.FZ_PREVIA; let dicho=false; G.FZ_PREVIA=Object.assign(function(M,pl,...r){dicho=true;nDi('PAUSA '+(pl.every(p=>p&&p.c)?'BIEN':'MAL: el rival se perdió'));return P.call(this,M,pl,...r)},P); G._vs(3).catch(e=>nDi('PAUSA MAL '+e));
  for(let i=0,ya=false;i<200&&!dicho;i++){const o=[...document.querySelectorAll('.ap-c:not(.ya) .ap-v:not(.no),.fzq-bets button')].filter(b=>!b.disabled);if(o.length&&!ya){ya=true;for(let k=0;k<40;k++){nBasura(0);await ds(500)}}if(o.length)o.forEach(b=>b.click());else [...document.querySelectorAll('button')].filter(b=>/^(Next|Seguir)/.test(b.textContent.trim())).forEach(b=>b.click());await ds(300)} if(!dicho)nDi('PAUSA sin respuesta') })() }
// En la tele se juega siempre «en este aparato»: esa pregunta se contesta sola.
// Una vez por cuadro: lienzos 2D que cambiaron, cuál es el 3D visible y lo demás de la página.
var LVIVOS=[],LCAM=-1,GLVE='-';
// Confirmar personaje dos veces seguidas abría dos partidas: cada botón confirma una sola vez mientras festeja.
function unaVez(){ const b=document.getElementById('ok'); if(!b||b._una||!b.onclick)return; const ov=b.closest('.fz-cs'); if(!ov)return; b._una=true; ov.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('.fz-card'))b._va=0}); const f=b.onclick; b.onclick=function(e){ const t=performance.now(); if(b._va&&t-b._va<6000||document.querySelector('.kc-wipe'))return; const r=f.call(b,e); if(!ov._rolling)b._va=performance.now(); return r } }
// Cuando el último jugador dice «¡Listo!», el foco pasa solo a «¡Empezar!»: en la tele no hay que buscarlo.
var LISTOS=0,REVLISTOS=-1;
function alEmpezar(){
  // kForma cambia al insertar o retirar un nodo o al cambiar una clase.
  // No volver a buscar los botones por cada cambio de reloj o estilo.
  const forma=window.kForma?.();
  if(forma!=null&&forma===REVLISTOS)return;
  REVLISTOS=forma;
  const L=document.querySelectorAll('.fz-ready'); if(!L.length){LISTOS=0;return} const n=[...L].filter(b=>b.classList.contains('on')).length; if(n===LISTOS)return; const antes=LISTOS; LISTOS=n; if(n===L.length&&n>antes){const g=document.getElementById('go'),P=K.games.GP;if(g&&P)setTimeout(()=>{if(g.isConnected||document.getElementById('go'))P.setFocus(document.getElementById('go'))},120)} }
function refresca(){ alEmpezar(); if(window.barraTele){barraTele();mandoTele();decideTele()} {const u=document.getElementById('ft1');if(u&&!u._ya){u._ya=true;u.click()}} unaVez(); cintas(); const c=window.kForma?.()??kCambio(); if(c!==LCAM){LCAM=c;LVIVOS=[...document.querySelectorAll('canvas')]} vuelca(); let g=''; const I=[]; for(const r of PANTALLA.vivas){const d=r.domElement;if(d.isConnected&&d._i){I.push(d._i);g+=d._i+','}} if(g!==GLVE){GLVE=g;nGL(I)} for(const l of LVIVOS){if(l._gl)continue;const c=l._c||l._viejo&&l._viejo._c;if(c&&(c.o.length||l._vi!==l._ver)){l._pinta();l._vi=l._ver;nLienzoVivo(l._i,l._id)}} }
// Copia de la página con el número de cada nodo; los lienzos van como cajas vacías.
function volcado(){ const f=n=>{ if(n.nodeType===3)return n.parentNode.localName==='style'?n.data:n.data.replace(/&/g,'&amp;').replace(/</g,'&lt;'); if(n.nodeType!==1||n.localName==='script'||n.localName==='link')return ''; let a=''; for(const k in n._a)if(!/^(_|on|data-n$)/.test(k)&&k!=='style'||k==='data-n')a+=' '+k+'="'+String(n._a[k]).replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"'; const c=n.style.cssText; if(c)a+=' style="'+c.replace(/"/g,'&quot;')+'"'; if(n.localName==='canvas')a+=' width="'+n.width+'" height="'+n.height+'"'; if(n._st)a+=' data-st="'+n._st+'"'; return '<'+n.localName+a+' data-kid="'+n._i+'">'+(/^(img|br|input|hr|source|meta)$/.test(n.localName)?'':n.childNodes.map(f).join('')+'</'+n.localName+'>') }; return f(document.documentElement) }
// Mandos: cada uno llega como lugar, si es control remoto, botones y palancas; se entregan como los de un navegador.
var REMOTO=null,MARCAS=['Extended Gamepad (STANDARD GAMEPAD)','Siri Remote (STANDARD GAMEPAD)','DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)','Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)','Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)'],PADS=[],VISTOS=new Set();
// Con una partida abierta el menú de atrás queda inactivo: ninguna cinemática lo deja al alcance del control.
// También mientras se abre la pantalla de personajes: un segundo toque no debe llegar al menú que queda detrás.
var ABRE=0;
function ocupado(){ if(document.getElementById('fzov')||document.querySelector('.fz-cs')){ABRE=0;return true} if(ABRE&&performance.now()-ABRE<8000&&!document.querySelector('.fz-ov,.kt,[role=dialog]'))return true; ABRE=0; return false }
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#fjJ,#ft1,#ft2');if(b)ABRE=performance.now()},true);
function mandosEntra(a){ {const z=document.getElementById('app'),v=ocupado();if(z&&z.hasAttribute('inert')!==v)v?z.setAttribute('inert',''):z.removeAttribute('inert')} const L=[]; for(let q=0;q+7<a.length;q+=8){const i=a[q],m=a[q+2],g=a[q+7]; if(m||Math.max(Math.abs(a[q+3]),Math.abs(a[q+4]))>.6)VISTOS.add(i+'-'+a[q+1]); if(!VISTOS.has(i+'-'+a[q+1]))continue; L[i]={id:MARCAS[a[q+1]]||MARCAS[0],index:i,connected:true,mapping:'standard',timestamp:performance.now(),axes:[a[q+3],a[q+4],a[q+5],a[q+6]],buttons:Array.from({length:17},(_,k)=>({pressed:!!(m>>k&1),touched:!!(m>>k&1),value:m>>k&1})),vibrationActuator:null,kG:g===228?null:[g&3,g>>2&3,g>>4&3,g>>6&3]}} if(L.length){const r=/Siri/.test((L.find(Boolean)||{}).id);if(r!==REMOTO){REMOTO=r;document.body.classList.toggle('remoto',r);document.body.classList.toggle('tele-en',!!(window.KFJ&&KFJ.en))}} const antes=PADS; PADS=kMandos=L; for(let i=0;i<Math.max(L.length,antes.length);i++){
    const nuevo=L[i],anterior=antes[i];
    if(nuevo&&anterior&&nuevo.id===anterior.id)continue;
    if(anterior){
      anterior.connected=false;
      VISTOS.delete(i+'-'+MARCAS.indexOf(anterior.id));
      window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:anterior}));
    }
    if(nuevo)window.dispatchEvent(Object.assign(new Event('gamepadconnected'),{gamepad:nuevo}));
  }
}
function enInicio(){ return !document.getElementById('fzov')&&!!document.querySelector('#fjJ')&&!document.querySelector('.fz,.fz-cs,.kt,.ar-ov,.fz-ov,[role=dialog]') }
function aFondo(si){ if(si)window.kCorteTV=(window.kCorteTV||0)+1; kOculta=si; document.dispatchEvent(new Event('visibilitychange')); if(si)window.dispatchEvent(new Event('pagehide')) }
