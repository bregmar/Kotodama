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
  astros:['Rompe las rocas','Cometa dorado +5'],
  murales:['Pisa para pintar','Busca el bote de pintura'],
  coronas:['Atrapa la gema','Consérvala para sumar'],
  bomba:['Pasa el tambor y huye','Aléjate de la explosión'],
  paquetes:['Junta hasta tres gemas','Llévalas a tu casa'],
  foco:['Entra en la luz','En el centro sumas doble'],
  estanques:['Lanza la red en dorado','Carpa dorada +3'],
  futbol:['Lejos, el botón corre','Cerca, el botón chuta'],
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
  bancos:['Guarda antes del rayo','Franja dorada +1'],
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
    // En la pista de parejas también cuenta el rebote en la pared.
    let cruce=(q.vertical?b.y:b.x)+t*b.v*(q.vertical?b.vy:b.vx);
    if(A.id!=='cuatro'){
      if(cruce<12)cruce=24-cruce;
      else if(cruce>W-12)cruce=2*(W-12)-cruce;
    }
    return cruce>=Math.max(12,q.min)&&cruce<Math.min((q.vertical?H:W)-12,q.max);
  }
  if(A.veta)return !q.cd&&!q.escudo&&(q.atento||
    A.veta.guardias.some(j=>!j.cd&&Math.abs(q.x-j.x)+Math.abs(q.y-j.y)<29));
  return q.atento||q.cargando||q.carga||A.id==='bancos'&&q.contador>=3;
}
function gesto(c,A,q,modo,final){
  if(modo==='resultado')return final;
  if(modo!=='juego'){
    c.base=q.puntos;c.hasta=0;c.parada=false;c.tocado=false;c.alerta=0;c.racha=0;c.prev=0;c.inicio=c.voz=undefined;
    return 'idle';
  }
  const delta=q.puntos-c.base,parada=!!q.nombreLado&&q.golpe>0;
  const tocado=A.veta?q.cd>0:A.t-q.impacto<.34||A.t-q.fallo<.32||A.t-q.rayo<.54;
  c.base=q.puntos;
  const golpe=tocado&&!c.tocado, salvada=parada&&!c.parada;
  // En las palas el siguiente rebote puede volver antes de acabar
  // el gesto de alivio. La trayectoria actual manda en ambos sentidos.
  const peligro=enGuardia(A,q);
  if(!q.nombreLado&&peligro)c.alerta=A.t+.24;
  const atento=q.nombreLado?peligro:A.t<c.alerta;
  c.parada=parada;c.tocado=tocado;
  // En los murales hay varios cambios por segundo. Agrupar los trazos
  // evita alternar entre sonrisa y tristeza a cada baldosa.
  if(golpe||salvada||delta&&(A.id!=='murales'||A.t>=c.hasta)){
    const anterior=c.reaccion;
    c.reaccion=golpe||delta<0?'perder':salvada?'alivio':'ganar';
    if(c.reaccion!==anterior||A.t>=c.hasta){
      c.prev=c.racha||0;
      const signo=c.reaccion==='perder'?-1:1;
      c.racha=Math.sign(c.prev)===signo?signo*Math.min(6,Math.abs(c.prev)+1):signo;
      c.inicio=A.t;
    }
    // Con puntos cada medio segundo, dejar que se recupere el rostro
    // entre dos sonrisas en lugar de fijar el mismo fotograma toda la ronda.
    c.hasta=Math.min(c.inicio+1.7,A.t+(c.reaccion==='perder'?1.62:salvada ? .52 : 1.42));
  }
  if(A.t<c.hasta){
    if(atento&&(c.reaccion==='alivio'||A.t-c.inicio>.46))return 'atento';
    return c.reaccion;
  }
  return atento?'atento':'idle';
}
function retratos(c,A,q,modo,final,reducido){
  const pose=gesto(c,A,q,modo,final);
  const parpadeo=!reducido&&modo==='juego'&&pose==='idle'&&(A.t+q.i*.83)%3.73>3.62;
  // Dos dibujos existentes por gesto con una transición de recuperación.
  // La misma tarjeta y sus lienzos sirven también para la repetición.
  const movimiento=!reducido&&modo==='juego';
  const sube=movimiento&&pose==='ganar'&&A.t-c.inicio<.34;
  const respira=movimiento&&(pose==='idle'||pose==='atento')&&(A.t+q.i*.32)%2.1<.72;
  const clave=parpadeo?'parpadeo':sube?'salto':respira?pose+'-aire':pose;
  if(c.clave===clave)return;
  c.clave=clave;
  if(modo==='juego'&&!q.cpu&&K.sfx?.on!==false&&c.voz!==c.inicio&&(pose==='ganar'||pose==='perder')){
    c.voz=c.inicio;
    K.VOZ?.jugada?.(q.pj,pose==='ganar',c.prev);
  }
  const acerca=c.cara,entero=c.entero;
  acerca.clearRect(0,0,36,41);entero.c.clearRect(0,0,48,50);
  const tiempo=parpadeo?1.75:sube ? .25:respira ? .75:0;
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

// Dirección por cartucho. Encuadre, ritmo del acercamiento y nombre del
// lance. Solo se anuncia un logro si ocurrió en la simulación compartida.
const planos={
  pozo:['Tesoro de luna',2.10,'oro'],veta:['Relevo en la mina',1.88,'oro'],ambar:['Brillo de ámbar',2.03,'oro'],
  palas:['Duelo en el puerto',1.54,'rebote'],parejas:['La pareja al rescate',1.46,'rebote'],cuatro:['De orilla a orilla',1.40,'rebote'],
  cometa:['Ráfaga estelar',1.61,'chispa'],astros:['Lluvia de astros',1.79,'chispa'],
  murales:['Un mar de color',1.75,'hojas'],coronas:['La gema del ciervo',1.83,'oro'],
  bomba:['Retumba el trueno',1.80,'chispa'],paquetes:['Entrega especial',1.94,'hojas'],
  foco:['Bajo la luna',1.60,'luna'],estanques:['Perla en la red',1.89,'agua'],futbol:['Camino del gol',1.44,'rebote'],
  tejas:['Sobre los tejados',1.86,'hojas'],tunel:['Paso en la gruta',1.92,'oro'],
  cometas:['Entre dos postes',1.72,'hojas'],perlas:['Bajo las olas',1.91,'agua'],
  estacion:['Llegada al andén',1.81,'luna'],velas:['Viento en popa',1.84,'agua'],
  bici:['Cambio de carril',1.66,'hojas'],merienda:['Pícnic a la carrera',1.81,'oro'],
  cesta:['Caída de gemas',1.65,'oro'],torre:['Una viga más',1.45,'hojas'],
  arco:['El vuelo de la flecha',1.46,'luna'],setas:['Mazo en acción',1.60,'hojas'],
  faros:['La señal del faro',1.44,'agua'],campanas:['El bronce canta',1.48,'luna'],
  pulso:['El golpe del tambor',1.55,'rebote'],fuegos:['El cielo se enciende',1.51,'chispa'],
  espejos:['La mirada del zorro',1.58,'luna'],bancos:['Antes del rayo',1.61,'chispa'],
  eco:['El segundo salto',1.48,'rebote'],sendas:['La puerta secreta',1.52,'oro']
};
// Texto que se lee en el propio campo, también en la pantalla de un
// invitado. El sufijo depende del contacto y nunca del ganador al final.
const acciones={
  pozo:'Cristal',veta:'En pareja',ambar:'Ámbar',
  palas:'Rebote',parejas:'Relevo',cuatro:'Defensa',
  cometa:'Impacto',astros:'Asteroide',murales:'Baldosa',
  coronas:'Custodia',bomba:'Trueno',paquetes:'Entrega',
  foco:'Luz de luna',estanques:'Pesca',futbol:'Gol',
  tejas:'Salto',tunel:'Paso libre',cometas:'Entre postes',
  perlas:'Perla',estacion:'Parada',velas:'Viento',
  bici:'Esquiva',merienda:'Bocado',cesta:'Gema',torre:'Viga',
  arco:'Diana',setas:'Golpe',faros:'Señal',campanas:'Campana',
  pulso:'Compás',fuegos:'Destello',espejos:'Reflejo',
  bancos:'Cosecha',eco:'Respuesta',sendas:'Memoria'
};
function motivo(A,v){
  if(v<0)return A.pelota?'Por poco':A.id==='bomba'?'Trueno':A.id==='torre'?'Caída':'¡Uy!';
  if(v>0&&A.id==='bomba')return 'Paso perfecto';
  if(!v&&A.pelota&&A.pelota.v>191)return '¡A toda prisa!';
  if(A.veta&&v===4)return 'Moneda';
  if(A.id==='bici'&&v===2)return 'Por el centro';
  if(A.id==='cesta'&&v===4)return 'Oro al centro';
  if(A.id==='velas'&&v===3)return '¡A toda vela!';
  if(A.id==='torre'&&v>=2)return v===3?'Viga perfecta':'Apoyo firme';
  if(A.id==='astros'&&v===5)return 'Cometa dorado';
  if(A.id==='estanques'&&v===3)return 'Carpa dorada';
  if(A.id==='perlas'&&v===3)return 'Perla de oro';
  if(A.id==='arco'&&v===3)return '¡Diana!';
  if(A.id==='estacion'&&v===3)return 'Al andén';
  if(A.id==='sendas'&&v===3)return '¡Qué reflejos!';
  if(A.id==='campanas'&&v===3)return '¡Resuena!';
  if(A.id==='pulso'&&v===3)return '¡Al compás!';
  if(A.id==='eco'&&v===3)return '¡Justo!';
  if(A.id==='setas'&&v===3)return 'Al brotar';
  if(A.id==='faros'&&v===3)return 'Al encender';
  if(A.id==='cometas'&&v===3)return 'Vuelo preciso';
  return acciones[A.id]||'Jugada';
}
const tintas={oro:'#ffd158',rebote:'#80ffe5',chispa:'#ff9eba',hojas:'#b8f578',agua:'#81e4ff',luna:'#edb8ff'};
function permitido(st,movimiento){
  return !(st.dead||st.ahorro||st.rescate||st.filmando||st.postal||st.toma?.activa||st.lk?.bajoPresion?.()||
    window.KCINE?.off?.()||movimiento?.matches||
    localStorage.kFzCam==='0'||localStorage.kFzRepetir==='0'||localStorage.kFzRepeticion==='0');
}
// 16 celdas de 640×376. Hasta diez quedan protegidas para la mejor jugada
// y seis guardan la aproximación a la siguiente. Sin leer píxeles a JS,
// volver a simular, redibujar una escena ni reservar un segundo atlas.
R.repeticion=(A,fuente)=>{
  const [titulo,zoom,estilo]=planos[A.id]||[A.ficha.n,1.5,'luna'];
  let atlas,copia,ultimo=-1,lenta=0,mejor,pendiente,fin=false;
  const libres=[],cola=[],elegida=[];
  for(let j=0;j<16;j++)libres.push({x:j%4*W*2,y:(j>>2)*H*2,puntos:new Float64Array(A.n)});
  function soltar(){
    if(fin)return;
    fin=true;
    if(A.jugada===evento)delete A.jugada;
    if(atlas)atlas.width=atlas.height=0;
    atlas=copia=mejor=pendiente=null;
    libres.length=cola.length=elegida.length=0;
  }
  // Un hueco por participante, aunque la simulación ejecute varios pasos
  // antes del siguiente dibujo. Valorar el marcador una vez resueltos todos
  // los contactos. Así dos aciertos simultáneos no inventan una remontada.
  const candidatos=A.p.map(()=>({activo:false}));
  let hay=false;
  function evento(q,v,x,y){
    if(fin||cola.length<4||!Number.isFinite(x+y))return;
    const c=candidatos[q.i];
    if(c.activo&&c.v>v)return;
    c.activo=hay=true;c.x=L(x,0,W);c.y=L(y,0,H);c.v=v;
    c.antes=q.puntos-v;c.tras=q.puntos;
    c.rapida=v===0&&A.pelota?.v>191;
    c.base=v/(A.veces||1);c.accion=motivo(A,c.base);
  }
  function elegir(){
    hay=false;
    const previos=cola[cola.length-1].puntos;
    for(const q of A.p){
      const c=candidatos[q.i];
      if(!c.activo)continue;
      c.activo=false;
      let rival=-Infinity,anterior=-Infinity;
      for(const p of A.p)if(p!==q&&(A.ficha.modo!=='equipos'||(q.i>>1)!==(p.i>>1))){
        rival=Math.max(rival,p.puntos);
        anterior=Math.max(anterior,previos[p.i]);
      }
      const {v,x,y,antes,tras,accion,base}=c;
      const remonta=v>0&&q.puntos>rival&&previos[q.i]<anterior&&q.puntos===tras;
      const peso=(q.cpu?0:1.3)+(remonta?2.1:0)+(v<0?1:v===0?c.rapida?4:2:3+Math.min(4,v))+
        3.8*A.t/A.ficha.segs+(Math.abs(q.puntos-rival)<=1?1:0);
      if(peso<=((pendiente||mejor)?.peso??-1))continue;
      pendiente={i:q.i,v,x,y,peso,antes,tras,accion,remonta,base};
    }
  }
  A.jugada=evento;
  function cuadro(){
    if(!fin&&hay)elegir();
    if(fin||(!pendiente&&!A.fin&&A.t-ultimo<.0832))return;
    try {
      if(!atlas){
        atlas=document.createElement('canvas');atlas.width=W*8;atlas.height=H*8;
        copia=atlas.getContext('2d',{alpha:false});
        if(!copia)return soltar();
      }
      if(pendiente){
        // La cola de otro lance no se mezcla con éste si está demasiado lejos.
        libres.push(...elegida);elegida.length=0;
        while(cola.length&&A.t-cola[0].t>.77)libres.push(cola.shift());
        elegida.push(...cola);cola.length=0;
        mejor=pendiente;pendiente=null;mejor.contacto=elegida.length;
      }
      const q=libres.pop()||cola.shift(),inicio=performance.now();
      copia.drawImage(fuente,q.x,q.y);
      const coste=performance.now()-inicio;
      if(coste>11||coste>3&&++lenta>=2)return soltar();
      q.t=ultimo=A.t;
      for(const p of A.p)q.puntos[p.i]=p.puntos;
      // En juegos de pelota, conservar también la posición anterior al
      // contacto. Al marcar gol el siguiente saque ya estará en el centro.
      const balon=A.pelota||A.balon;
      if(balon){q.bx=balon.x;q.by=balon.y;}
      if(mejor&&elegida.length<mejor.contacto+4)elegida.push(q);
      else{
        cola.push(q);
        if(cola.length>6)libres.push(cola.shift());
      }
    }catch(_){soltar();}
  }
  function cerrar(){
    if(fin)return;
    if(A.jugada===evento)delete A.jugada;
    // Si no hubo acierto, enseñar los últimos movimientos sin inventar un punto.
    if(!mejor){
      elegida.push(...cola);cola.length=0;
      const foco=A.pelota||A.balon;
      mejor={x:foco?.x??W/2,y:foco?.y??H/2,t:A.t,contacto:elegida.length-1};
    }
    if(elegida.length<5){soltar();return;}
    const {i,v,contacto,base}=mejor;
    let nombre=titulo;
    if(i==null)nombre=A.ficha.n;
    if(base===4&&A.veta)nombre='¡Moneda de oro!';
    if(base===3&&A.id==='arco')nombre='¡En el centro!';
    if(base===3&&A.id==='estacion')nombre='¡Frenada perfecta!';
    if(v>0&&A.id==='futbol')nombre='¡Gol de bambú!';
    if(A.pelota&&v<0)nombre='Al borde de la pista';
    if(v<0&&A.id==='torre')nombre='La torre se inclina';
    if(v<0&&A.id==='astros')nombre='Cruce de rocas';
    const detalle=v===undefined?'Último tramo':v===0?'¡Devolución!':
      (v>0?'+':'−')+Math.abs(v)+(Math.abs(v)===1?' punto':' puntos');
    const color=tintas[estilo];
    const equipo=A.id==='parejas'&&v<0;
    return {i,v,x:mejor.x,nombre,detalle,color,estilo,equipo,contacto,n:elegida.length,
      ms:estilo==='rebote'?1660:estilo==='luna'?1920:1810};
  }
  function pintar(g,u){
    const {contacto,x,y,i}=mejor,ultimo=elegida.length-1;
    // Abrir el campo, seguir el gesto, sostener el contacto y volver al plano
    // general. Una fracción de segundo extra para leer el cambio de puntos.
    const centro=contacto===ultimo ? .8 : .59;
    const paso=u<centro?contacto*u/centro:
      contacto+Math.max(0,u-centro-.13)*(ultimo-contacto)/(1-centro-.13);
    const f=elegida[L(Math.round(paso),0,ultimo)];
    const suave=t=>{t=L(t,0,1);return t*t*(3-2*t);};
    const k=suave(u/centro)*suave((1-u)/.23);
    const z=1+((i==null?1.15:zoom)-1)*k;
    const ancho=Math.round(W/z),alto=Math.round(H/z);
    const seguir=f.bx!=null&&u<centro ? .56*(1-suave(u/centro)) : 0;
    const px=seguir?x+(f.bx-x)*seguir:x,py=seguir?y+(f.by-y)*seguir:y;
    const a=L(Math.round(px-ancho/2),0,W-ancho),b=L(Math.round(py-alto/2),0,H-alto);
    g.c.drawImage(atlas,f.x+a*2,f.y+b*2,ancho*2,alto*2,0,0,W,H);
    // En las pruebas por calles resaltar la pista completa del participante.
    // No ampliar la mitad de un personaje de la calle contigua como protagonista.
    const p=A.p[i];
    if(p&&(p.suelo!=null||p.bloques)){
      const horizontal=p.suelo!=null;
      const paso=horizontal?H/A.n:W/A.n;
      const limite=horizontal?H:W,escala=horizontal?H/alto:W/ancho,desde=horizontal?b:a;
      const ini=L(Math.round((i*paso-desde)*escala),0,limite);
      const fin=L(Math.round(((i+1)*paso-desde)*escala),0,limite);
      const tono=tinta+Math.round(176*k).toString(16).padStart(2,'0');
      if(horizontal){g.r(0,0,W,ini,tono);g.r(0,fin,W,H-fin,tono);}
      else{g.r(0,0,ini,H,tono);g.r(fin,0,W-fin,H,tono);}
    }
    const t=(u-centro+.035)/.34;
    if(i!=null&&t>0&&t<1)destacar(g,(x-a)*W/ancho,(y-b)*H/alto,t,estilo,mejor.v);
    if(p&&u>=centro-.1&&u<=.99&&g.c.fillText){
      // La cartela entra por la esquina opuesta al choque. No tapa la
      // acción, la barra inferior ni el letrero del invitado.
      const progreso=Math.min(suave((u-centro+.10)/.09),suave((1-u)/.085));
      const izq=x>W/2,arriba=y>H/2;
      const dx=Math.round((izq?7:223)+(izq?-1:1)*98*(1-progreso));
      const dy=arriba?23:145;
      const color=mejor.v<0?R.coral:tintas[estilo];
      const {r,texto}=g;
      r(dx+2,dy+3,88,31,'#110c29aa');r(dx,dy,90,31,tinta);
      r(dx+2,dy-1,86,33,tinta);r(dx+3,dy,84,1,color);
      r(dx+3,dy+29,84,1,color);r(dx+3,dy+3,4,24,p.color);
      r(dx+9,dy+3,78,11,'#493061');
      texto(mejor.remonta?'¡Remontada!':mejor.accion,dx+48,dy+9,color,10,74);
      if(mejor.v===0)texto('¡Devuelta!',dx+48,dy+22,blanco,11,74);
      else{
        texto(String(mejor.antes),dx+26,dy+22,blanco,11,26);
        texto(String(mejor.tras),dx+70,dy+22,color,13,27);
        r(dx+40,dy+21,12,2,color);
        for(let i=0;i<5;i++)r(dx+50+i,dy+17+i,2,10-2*i,color);
      }
    }
    return f;
  }
  return {cuadro,cerrar,pintar,soltar,get activa(){return !fin;}};
};
function destacar(g,x,y,t,estilo,v){
  const c=v<0?R.coral:tintas[estilo],ciclo=t*(2-t),radio=24+25*ciclo;
  const a=estilo==='agua' ? .56 : 1;
  // Los trazos se abren sobre la copia. Una acción fallida nunca recibe
  // el oro ni la corona de los aciertos.
  const k=Math.sin(Math.PI*t);
  for(let j=0;j<12;j++){
    const d=j*Math.PI/6+(estilo==='hojas'?t*.6:0);
    const dx=Math.cos(d),dy=Math.sin(d)*a;
    const px=x+dx*radio,py=y+dy*radio;
    const col=j%3?c:blanco;
    if(v<0){
      if(j%2===0)g.linea(px+dx*4,py+dy*4,px+dx*13*k,py+dy*13*k+9*t,col);
    }else if(estilo==='oro'){
      const l=Math.round((j%2?4:7)*k);
      g.luz(px,py,col,l);
      if(j%2===0&&l>3){
        g.r(px-1,py-1,3,3,blanco);
        g.r(px-1,py-l-3,2,2,c);
      }
    }else if(estilo==='hojas'){
      const y0=py-10*k+10*t,ancho=(j%2?3:5)*k,der=dx>0?1:-1;
      g.linea(px-ancho,y0+der*ancho,px+ancho,y0-der*ancho,col,2);
      g.r(px-2*k,y0-2*k,5*k,5*k,j%2?oro:c);g.r(px,y0,2*k,2*k,blanco);
    }else if(estilo==='agua'||estilo==='luna'){
      const l=10*k;
      g.linea(px-l*dy,py+l*dx*a,px+l*dy,py-l*dx*a,col,j%3?1:2);
      if(!(j%2))g.luz(px+dx*8,py+dy*8-k*6,blanco,Math.round(3*k));
    }else{
      const l=(estilo==='chispa'?17:9)*k;
      g.linea(px,py,px+l*dx,py+l*dy,col,j%2?1:2);
      if(j%2)g.linea(px+dy*4,py-dx*4,px+l*.6*dx+dy*4,py+l*.6*dy-dx*4,blanco);
    }
  }
}

let cerrarActiva;
R.jugar=async function(S,id,indices,opciones={}) {
  const ficha=R.lista.find(j=>j.id===id);
  if(!ficha)throw Error('Juego no disponible');
  indices=indices||S.pl.map((_,i)=>i).slice(0,ficha.max);
  const grupo=indices.map(i=>S.pl[i]);
  if(new Set(indices).size!==indices.length || grupo.some(q=>!q))throw Error('Plazas repetidas o ausentes');
  const seed=opciones.semilla??Math.floor(Math.random()*4294967295);
  let modo='guia',trans=0,suave=false,tictac=0,ultimaCuenta=0;
  R.son?.prepara();
  const suena=(k,vol,tono)=>R.son?.toca(k,vol,tono);
  const sonido=(k,vol,tono)=>{if(modo==='juego')suena(k,vol,tono);};
  const partida=simular(id,R.rivales(ficha,grupo),seed,sonido);
  let vista=simular(id,grupo,seed+1);
  cerrarActiva?.();
  const reparto3=id==='pozo'?G.FZ_PIXEL?.luz3?.abrir(grupo):null;
  const root=document.createElement('section');
  const cuantos=grupo.filter(q=>q.kind!=='cpu').length;
  const movimiento=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const reducido=movimiento?.matches || localStorage.kFzCam==='0';
  partida.reducido=vista.reducido=reducido;
  root.className='fxa'; root.setAttribute('role','dialog');
  root.setAttribute('aria-modal','true');root.setAttribute('aria-label',ficha.n);
  root.dataset.m=modo;root.dataset.n=cuantos;root.dataset.clima=ficha.clima;
  root.innerHTML='<div class="fxa-cuerpo">'+
    '<header><div class="fxa-sello"><i></i><b></b></div><h2></h2><div class="fxa-reloj"></div>'+
    '<button class="fxa-pausa" type="button" aria-label="Pausar"><svg viewBox="0 0 20 20"><path d="M6 3v14M14 3v14"/></svg></button></header>'+
    '<div class="fxa-marcador"></div>'+
    '<div class="fxa-galeria" aria-hidden="true"></div>'+
    '<div class="fxa-zona"><div class="fxa-filo"><canvas width="640" height="376"></canvas>'+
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
  // Dos puntos de pantalla por píxel del juego. Las reglas no cambian.
  ctx.scale(2,2);
  const g=pincel(ctx,2);
  const sello=String(R.lista.indexOf(ficha)+1).padStart(2,'0');
  $('.fxa-sello b').textContent=sello; $('h2').textContent=ficha.n;
  lienzo.setAttribute('aria-label',ficha.d);lienzo.setAttribute('role','img');
  $('.fxa-texto span').textContent=ficha.d;
  const reinicios=[], tactiles=grupo.map(()=>({x:0,y:0,a:false})),manuales=grupo.map(()=>({}));
  const teclas=new Set(), retenido=new Set(),lectores=new Map(),segundos=$('.fxa-reloj'),cuenta=$('.fxa-cuenta');
  const tarjetas=partida.p.map(q=>{
    const d=document.createElement('div');
    d.style.setProperty('--px',q.color);d.className='fxa-ficha';
    // El impulso sigue la personalidad del retrato, sin consumir azar.
    const aplomo=['zumian','buda','monje','hakuryu','geisha'].includes(q.pj);
    const brio=['ryu','neko','raijin','fenix','kodama'].includes(q.pj);
    d.style.setProperty('--salto',aplomo?'-4%':brio?'-12%':'-8%');
    d.style.setProperty('--ritmo',aplomo?'1.05s':brio?'.78s':'.9s');
    d.style.setProperty('--perfil',['neko','kappa','monje','kitsune','tengu','komaun','grulla'].includes(q.pj)?'-6deg':'6deg');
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
  let raf,fin=false,resolver,ultimo=0,acum=0,res,antes,cinta,lance;
  const grabable=cuantos&&!reducido&&!opciones.practica&&!opciones.demo&&!opciones.ensayo;
  const abrir=()=>{
    if(grabable&&!cinta&&permitido(st,movimiento))cinta=R.repeticion(partida,lienzo);
  };
  const liberar=()=>{cinta?.soltar();cinta=lance=null;};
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
    if(modo==='repeticion'){
      ritmo.hidden=true;
      const actor=lance.i==null?'':lance.equipo?partida.p.filter(q=>(q.i>>1)===(lance.i>>1))
        .map(q=>q.nombre).join(' · '):partida.p[lance.i].nombre;
      $('.fxa-pista').textContent=ficha.n;
      $('.fxa-texto b').textContent=lance.detalle;
      $('.fxa-texto span').textContent=actor;
      continuar.textContent='Omitir';
      continuar.setAttribute('aria-label','Omitir repetición');
      return;
    }
    continuar.removeAttribute('aria-label');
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
    if(modo==='repeticion'&&lance?.i!=null&&!lance.equipo){
      const c=tarjetas[lance.i];
      c.entero.c.canvas.classList.remove('fxa-prota');
      $('.fxa-galeria').insertBefore(c.entero.c.canvas,tarjetas[lance.i+1]?.entero.c.canvas||null);
    }
    modo=m;trans=0;acum=0;root.dataset.m=m;cuenta.textContent='';
    ocultar();instruccion();
    quitarSitios?.();quitarSitios=null;
    if(m==='cuenta'&&partida.t===0&&claves[id])
      quitarSitios=G.FZ_UBICAR?.($('.fxa-filo'),grupo,sitios);
    if(m==='juego')abrir();
    if(m==='cuenta'){ultimaCuenta=0;suena('listo');}
    if(m==='pausa')cuenta.textContent='Pausa';
    if(m==='repeticion'){
      root.style.setProperty('--destello',lance.color);
      if(lance.i!=null&&!lance.equipo){
        const c=tarjetas[lance.i];
        // La misma ficha pasa de la galería al panel lateral en apaisado.
        // Reutilizar su lienzo evita duplicar el dibujo o la textura.
        c.entero.c.canvas.classList.add('fxa-prota');
        $('.fxa-pie').prepend(c.entero.c.canvas);
      }
      titulo.textContent=lance.nombre;
      titulo.classList.remove('fxa-consigna');
      segundos.classList.remove('fxa-ultimos');
      segundos.textContent='Repetición';
      for(const c of tarjetas){
        c.cambio.hidden=true;
        c.el.classList.remove('fxa-brilla','fxa-resta','fxa-lider');
      }
    }
    if(m==='resultado'){
      liberar();
      root.style.removeProperty('--destello');
      for(const c of tarjetas)c.el.classList.remove('fxa-enfocado');
      res=resultado(partida,indices);continuar.disabled=true;
      suena(res.empate?'empate':'victoria',.9);
      const titulo=res.empate?'¡Empate!':ficha.modo==='equipos'?'¡Victoria en pareja!':'¡Victoria!';
      $('.fxa-texto b').textContent=titulo;
      $('.fxa-texto span').textContent=res.ganadores.map(i=>S.pl[i].name).join(' · ');
      for(const q of partida.p)tarjetas[q.i].el.classList.toggle('fxa-gana',res.ganadores.includes(indices[q.i]));
    }
  };
  function salir(cancelado=false){
    if(fin)return;
    quitarSitios?.();liberar();reparto3?.soltar();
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
    root.remove();if(fondoFijo.tira)fondoFijo.tira.width=0;fondoFijo.width=0;
    cerrarActiva=null;
    resolver(cancelado?{orden:[],ganadores:[],puntos:[],empate:false,cancelado:true}:res);
  }
  const accion=()=>{
    if(fin||window.kPause?.paused||document.hidden)return;
    if(modo==='guia')cambiar('cuenta');
    else if(modo==='repeticion')cambiar('resultado');
    else if(modo==='resultado'&&trans>.44)salir();
    else if(modo==='pausa')cambiar(antes==='repeticion'?'resultado':antes==='guia'?'guia':'cuenta');
  };
  function pausa() {
    if(modo==='pausa')accion();
    else if(modo!=='resultado'){antes=modo;cambiar('pausa');liberar();}
  }
  function visibilidad(){if(document.hidden&&modo!=='pausa'&&cuantos)pausa();ultimo=0;}
  function desconectado(e){
    lectores.delete(e.gamepad.index);ocultar();instruccion();
    if((modo==='juego'||modo==='repeticion')&&cuantos)pausa();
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
    if(modo==='repeticion'&&e.code==='Escape'){accion();return;}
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
      if(modo==='repeticion'&&volver&&!old.volver){accion();return true;}
      if(plus&&!old.plus || volver&&!old.volver){if(modo==='resultado')accion();else pausa();return true;}
      if(datos.a&&!old.a&&modo!=='juego'){accion();return true;}
      if(i>=0&&manuales[i]&&modo==='juego'){
        if(datos.a&&!old.a)manuales[i].toque=true;
        Object.assign(manuales[i],datos);
      }
    }
    return true;
  };
  // Reutilizar las cuatro entradas durante los 60 pasos de cada segundo.
  const input=grupo.map(()=>({x:0,y:0,a:false}));
  function leer(){
    for(let j=0;j<plazas.length;j++){
      const i=plazas[j],e=input[i];
      const a=tactiles[i], b=manuales[i], [iz,de,ar,ab,pulsa]=mapa[j];
      e.x=a.x||b.x||Number(teclas.has(de))-Number(teclas.has(iz));
      e.y=a.y||b.y||Number(teclas.has(ab))-Number(teclas.has(ar));
      e.a=a.a||a.toque||b.a||b.toque||teclas.has(pulsa)||retenido.has(pulsa);
      red?.leer(i,input[i]);
      b.toque=a.toque=false;
    }
    retenido.clear();
    return input;
  }
  const titulo=$('h2');
  let notaFinal='',ticFinal=-1;
  const dibujar=A=>{
    let mayor=-Infinity,menor=Infinity;
    for(const q of A.p){
      mayor=Math.max(mayor,q.puntos);menor=Math.min(menor,q.puntos);
    }
    const jugando=modo==='juego',cierre=jugando&&ficha.segs-A.t<=5;
    const aviso=cierre?1:modo==='cuenta'||jugando&&A.t<3.6?0:-1;
    const nombre=A.doble&&jugando?'¡Puntos dobles!':aviso<0?ficha.n:ficha.claves?.[aviso]||ficha.d;
    if(titulo.textContent!==nombre)titulo.textContent=nombre;
    titulo.classList.toggle('fxa-consigna',aviso!==-1||!!A.doble&&jugando);
    segundos.classList.toggle('fxa-ultimos',cierre);
    A.telon=fondoFijo;
    ctx.drawImage(fondoFijo,0,0);
    if(modo==='guia'&&A.leccion){A.leccion(g);return;}
    if(modo==='resultado'){
      g.r(0,0,W,H,'#17113268');
      const y=137;
      // El tanteo sube contando con un tic, y al terminar cae el confeti.
      const cuentaU=reducido?1:Math.min(1,trans/.8),tic=Math.floor(trans*11);
      if(cuentaU<1&&tic!==ticFinal){ticFinal=tic;suena('tic',.7,.9+cuentaU*.7);}
      if(!reducido)for(let i=0;i<34;i++){
        const v=34+i%5*11,cy=(i*37%60)-60+trans*v;
        if(cy<H)g.r((i*53+i*i*7)%W+Math.sin(trans*3+i)*7,cy,i%3+2,Math.abs(Math.sin(trans*6+i))*4+1,i%4?R.colores[i%4]:oro);
      }
      for(const q of A.p){
        const gana=res.ganadores.includes(indices[q.i]),x=(q.i+.5)*W/A.n;
        const salto=gana&&!reducido?10*Math.max(0,Math.sin(Math.min(trans,2.1)*9)):0;
        g.r(x-31,y,62,50,q.borde);g.r(x-31,y,62,4,q.color);
        g.pj(q,x,y-salto,gana&&A.n<4?66:44,gana?'ganar':'idle',trans);
        if(gana)g.gema(x,(A.n<4?56:78)-salto,oro,8);
        g.texto(Math.round(q.puntos*cuentaU)+' pts',x,156,blanco,14);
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
      const brilla=q.destello>.18,lider=jugando&&mayor!==menor&&q.puntos===mayor;
      if(c.brilla!==brilla){c.brilla=brilla;c.el.classList.toggle('fxa-brilla',brilla);}
      if(c.lider!==lider){c.lider=lider;c.el.classList.toggle('fxa-lider',lider);}
    }
  };
  function repetir(){
    if(!permitido(st,movimiento))return false;
    const u=Math.min(1,trans*1000/lance.ms);
    if(u>=1)return false;
    const cuadro=cinta.pintar(g,u);
    for(const q of partida.p){
      const c=tarjetas[q.i], activo=lance.i===q.i||lance.equipo&&(lance.i^1)===q.i;
      const marca=String(cuadro.puntos[q.i]);
      if(c.pts.textContent!==marca)c.pts.textContent=marca;
      c.el.classList.toggle('fxa-enfocado',activo);
      const contacto=lance.contacto===lance.n-1 ? .8 : .59;
      const gesto=activo?u<contacto?'atento':lance.v<0?'perder':lance.v?'ganar':'alivio':'idle';
      retratos(c,partida,q,'resultado',gesto,reducido);
    }
    // El canal de invitados solo comparte el lienzo. Señal mínima en la
    // esquina opuesta al lance para distinguir el vídeo de otra ronda.
    if(red){
      const x=lance.x>W/2?5:W-69;
      g.r(x,5,64,14,tinta);g.r(x,5,2,14,lance.color);
      g.texto('Repetición',x+33,12,blanco,10,58);
    }
    g.r(0,H-2,W,2,tinta);g.r(0,H-2,W*u,2,lance.color);
    const m=W*(lance.contacto===lance.n-1 ? .8 : .59);
    for(let d=0;d<4;d++)g.r(m-3+d,H-6+d,7-2*d,1,blanco);
    return true;
  }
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
        if(num!==ultimaCuenta){ultimaCuenta=num;suena(num>0?'cuenta':'ya');}
        if(trans>=2.39)cambiar('juego');
      }else if(modo==='juego'){
        // Se conservan las 60 muestras de física por segundo de juego.
        acum+=dt*(suave?.84:1);
        while(acum>=1/60&&!partida.fin){
          partida.avanzar(1/60,leer());acum-=1/60;
        }
        const quedan=Math.ceil(ficha.segs-partida.t);
        if(quedan!==tictac){tictac=quedan;if(quedan>0&&quedan<=5)suena('tic',.8,quedan===1?1.35:1);}
        if(partida.fin)suena('fin',.8);
        if(cinta?.activa&&!permitido(st,movimiento))liberar();
        if(partida.fin){
          if(cinta?.activa){
            dibujar(partida);cinta.cuadro();lance=cinta.cerrar();
          }
          cambiar(lance?'repeticion':'resultado');
        }
      }else if(!cuantos&&trans>2.6){salir();return;}
      if(modo==='repeticion'){
        let visible=false;
        try{visible=repetir();}catch(_){/* si falla la copia conservar el resultado */}
        if(visible){raf=requestAnimationFrame(bucle);return;}
        cambiar('resultado');
      }
      if(modo==='resultado'&&continuar.disabled&&trans>.44)continuar.disabled=false;
      const texto=modo==='guia'?'Demo':modo==='resultado'?'Fin':Math.max(0,Math.ceil(ficha.segs-partida.t))+' s';
      if(texto!==segundos.textContent)segundos.textContent=texto;
      dibujar(modo==='guia'?vista:partida);
      if(modo==='juego')cinta?.cuadro();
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
  lienzo.onclick=()=>{if(modo==='repeticion')accion();};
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
