// Fiesta · Sora. La ficha conserva su casilla del Fuji como amarre.
// El viaje se guarda en mec con la plaza, nunca con el mando ni el personaje.
(() => {
'use strict';
const G=K.games, total=14;
const casillas=Object.freeze(Array.from({length:total+1},(_,j)=>
  j===0?'salida':j===total?'goshuin':j%3===0?'objeto':'fichas'));
const ocupados=new WeakSet();
const fuji=S=>G.FZ_BOARDS[S?.bi]?.id==='chureito';
const datos=S=>S?.mec?.sora&&fuji(S)?S.mec.sora:null;
const vivo=S=>!S.st.dead&&G._fz()===S;
const posicion=(S,i)=>{
  const j=datos(S)?.viajes?.[i]?.losa;
  return Number.isInteger(j)&&j>=0&&j<total?j:-1;
};
const activo=(S,i)=>posicion(S,i)>=0;
function portal(S){
  const d=datos(S);
  if(!d||!S.nodes[d.pos])return null;
  const viajeros=S.pl.map((_,i)=>posicion(S,i));
  const disponible=S.pl.some((_,i)=>!d.viajes[i]);
  const restante=disponible?Math.max(0,d.hastaRonda-S.round+1):0;
  return restante||viajeros.some(j=>j>=0)?{pos:d.pos,hastaRonda:d.hastaRonda,restante,total,viajeros}:null;
}
function actualizar(S){
  if(!datos(S))return;
  try{G.FZ_CIELO?.portal?.(S,portal(S));}catch(e){console.warn('Portal de Sora',e);}
}
const precio=S=>Math.max(1,(G.FZ_PRECIO_SELLO(S)||20)-4);
function entrar(S,i){
  const d=datos(S);
  if(!d||d.viajes[i]||d.hastaRonda<S.round)return false;
  d.viajes[i]={losa:0,ronda:S.round,ultima:0};
  actualizar(S);
  return true;
}
function abrir(S,i,subir){
  if(!fuji(S)||!S.mec||datos(S)||S.round>=S.rounds)return false;
  // Casillas de reunión tras los desvíos y fuera de tiendas, templo y
  // estrellas. Se elige la más próxima al primer viajero.
  const cerca=S.pts[S.pl[i].pos];
  const comunes=[1,11,12,14].filter(j=>S.pts[j]&&S.nodes[j]?.k==='blue');
  if(!cerca||!comunes.length)return false;
  const distancia=j=>Math.hypot(S.pts[j].x-cerca.x,S.pts[j].z-cerca.z);
  const pos=comunes.sort((a,b)=>distancia(a)-distancia(b))[0];
  // El último turno se reserva al regreso de quienes ya están arriba.
  S.mec.sora={pos,ronda:S.round,hastaRonda:Math.min(S.round+6,S.rounds-1),
    viajes:S.pl.map(()=>null),avisos:S.pl.map(()=>0)};
  if(subir)entrar(S,i);
  else {S.mec.sora.avisos[i]=S.round;actualizar(S);}
  return true;
}
function puede(S,i,at){
  const d=datos(S);
  return !!d&&d.pos===at&&d.hastaRonda>=S.round&&!d.viajes[i]&&
    d.avisos[i]!==S.round&&!S.pl[i].out;
}
async function ofrecer(A,i,pasos){
  const {S}=A,p=S.pl[i],d=datos(S);
  if(!puede(S,i,p.pos)||!vivo(S))return false;
  d.avisos[i]=S.round;
  const quedan=d.hastaRonda-S.round+1;
  const pista=pasos==null?'Tira el dado en las nubes.':pasos
    ? 'Te llevas '+pasos+(pasos===1?' paso.':' pasos.'):'Tirarás arriba en tu próximo turno.';
  const entrarYa=A.human(i)?await A.ask('<h3>El portal de Sora</h3><p>14 losas entre las nubes. Gana fichas y objetos. Al volver, el sello cuesta 4 fichas menos.</p>',
    ['Seguir en el Fuji<small>'+(quedan===1?'Última oportunidad':'Portal abierto · '+quedan+' rondas')+'</small>',
      'Subir a la ballena<small>'+pista+'</small>'],[],'fz-encuentro fz-viaje-elige')===1:
    p.f>=precio(S)-6||S.rounds-S.round>=3;
  if(!entrarYa||!vivo(S)||!entrar(S,i))return false;
  G.FZ_ALBUM?.descubrir?.(S,i,'ballena');
  A.hud();
  return true;
}
async function llegada(A,i,v){
  const {S}=A,p=S.pl[i],coste=precio(S);
  const comprar=p.f>=coste&&(!A.human(i)||await A.ask(
    '<h3>El goshuin del cielo</h3><p>Tienes '+p.f+' fichas. El sello de Sora cuenta para ganar la partida.</p>',
    ['Guardar las fichas<small>Regalo de Sora · +3 fichas</small>',
      'Pedir el sello · '+coste+' fichas<small>Ahorras 4 · Te quedan '+(p.f-coste)+'</small>'],[],'fz-encuentro fz-viaje-elige')===1);
  if(!vivo(S)||v.losa===total)return;
  v.losa=total;
  if(comprar&&p.f>=coste){
    v.sello=true;
    A.addF(i,-coste,'sello');p.sx.lost-=coste;
    p.sx.shrine++;p.lan++;
    S.st.rostrosMesa?.marcar(i,'sello');
    A.hud();
    return 'Goshuin del cielo · +1 sello';
  }
  A.addF(i,3);
  const faltan=coste+3-p.f;
  return faltan>0?(faltan===1?'Faltaba 1':'Faltaban '+faltan)+' para el sello · +3 fichas':'Regalo de Sora · +3 fichas';
}
async function regalo(A,i,v,losa){
  const p=A.S.pl[i];
  // Ni una mochila llena ni la última ronda convierten un premio en un
  // botón inútil. Dos objetos como máximo incluso con catorce unos.
  const favores=(v.objetos||0)+(v.envios||0);
  if(casillas[losa]==='objeto'&&A.S.rounds-A.S.round>1&&p.items.length<3&&favores<2){
    const k=losa%2?'dado2':'lento';
    if(G.FZ_ITEMS?.[k]){
      // Las tres primeras postas tienen correo de grullas. Cada envío
      // sustituye un objeto, nunca se suma a él. La última ya es el puerto.
      if(losa<12){
        const pago=v.envios?3:2,coste=precio(A.S);
        const enviar=A.human(i)?await A.ask(
          '<h3>Correo de las grullas</h3><p>Tienes '+p.f+' fichas. El sello del cielo cuesta '+coste+'.</p>',
          [A.esc(G.FZ_ITEMS[k].n)+'<small>Llévalo al Fuji</small>',
            'Enviar el regalo<small>+'+pago+' fichas ahora · Quedas con '+(p.f+pago)+'</small>'],
          [],'fz-encuentro fz-viaje-elige')===1:p.f<coste&&p.f+pago+3>=coste;
        if(!vivo(A.S))return;
        if(enviar){
          v.envios=(v.envios||0)+1;
          A.addF(i,pago);
          return 'Correo de las grullas · +'+pago+' fichas';
        }
      }
      p.items.push(k);v.objetos=(v.objetos||0)+1;
      A.hud();
      return G.FZ_ITEMS[k].n+' para el Fuji';
    }
  }
  const cantidad=losa%3===1||casillas[losa]==='objeto'?2:1;
  A.addF(i,cantidad);
  return cantidad===1?'+1 ficha':'+'+cantidad+' fichas';
}
// Los pasos heredados son únicamente los que quedaban al atravesar el
// portal. Una tirada normal en el cielo usa los mismos controles del Fuji.
async function turno(A,i,heredados){
  const {S}=A,p=S.pl[i],d=datos(S),v=d?.viajes[i],desde=posicion(S,i);
  if(desde<0||!vivo(S)||v.ultima===S.round||ocupados.has(S))return;
  ocupados.add(S);
  let escena,num,fin=false;
  const subir=v.ronda===S.round;
  try{
    const info={desde,total,casillas,subida:subir,viajeros:portal(S).viajeros,hastaRonda:d.hastaRonda};
    try{escena=await G.FZ_CIELO?.abrir?.(A,i,info);}catch(e){console.warn('Cielo de Sora',e);}
    if(!vivo(S))return;
    const tirar=heredados==null;
    if(tirar)S.st.rostrosMesa?.marcar(i,'turno');
    const nombre=A.esc(p.name);
    await A.banner('<b>'+nombre+' · '+(subir?'Sube a Sora':'Turno en el cielo')+'</b><small>'+
      (subir?'14 losas · Sello por '+precio(S)+' fichas':desde+' de 14 · Faltan '+(total-desde))+'</small>',1280,'nb turno');
    if(!vivo(S))return;
    let n=heredados;
    if(tirar){
      if(!p.obj){
        // Rescate al reanudar antes de cargar la malla del viajero.
        if(A.human(i))await A.ask('<h3>Turno de Sora</h3>',['Tirar el dado']);
        if(!vivo(S))return;
        n=1+Math.floor(Math.random()*6);
        await A.banner('<b>Dado · '+n+'</b>',980,'nb');
      }else{
        const r=await A.rollDice(i,1);
        num=r?.num;
        if(!vivo(S)||!r)return;
        n=r.n;
      }
    }
    if(n>0&&v.reserva){
      n+=v.reserva;
      await A.banner('<b>Sora guardó '+v.reserva+' pasos</b><small>'+n+' pasos en total</small>',1250,'gold nb');
    }
    if(!vivo(S))return;
    // Ni la triple tirada permite entrar y volver en el mismo turno.
    // La última ronda, una corriente completa el resto tras el lanzamiento.
    const tope=subir?total-1:total;
    let hasta=Math.min(tope,desde+n);
    if(S.round===S.rounds&&hasta<total){
      await A.banner('<b>Último vuelo</b><small>'+n+' del dado + '+(total-hasta)+' de viento hasta la meta</small>',1610,'gold nb');
      hasta=total;
    }
    if(!vivo(S))return;
    if(hasta>desde){
      if(escena&&p.obj&&!num)num=A.stepBadge?.(i,hasta-desde);
      num?.userData.set?.(hasta-desde);
      try{await escena?.caminar?.(desde,hasta,num);}catch(e){console.warn('Pasos de Sora',e);}
      if(!vivo(S))return;
      await num?.userData.off?.();
      num=null;
    }
    if(!vivo(S))return;
    let premio;
    fin=hasta===total;
    if(fin)premio=await llegada(A,i,v);
    else {
      if(hasta>desde){
        const envios=v.envios||0;
        // Dejar el amarre intacto si se abandona durante la decisión.
        premio=await regalo(A,i,v,hasta);
        if(!vivo(S))return;
        v.losa=hasta;
        if(v.envios>envios)escena?.enviar?.();
      }
    }
    if(!vivo(S))return;
    v.ultima=S.round;
    v.reserva=subir?Math.max(0,desde+n-hasta):0;
    p.sx.steps+=Math.min(hasta-desde,n);
    A.hud();
    if(premio){
      A.act(p.obj,'cheer',1.35);
      A.sfx.event?.();
      const linea=fin?'De vuelta al Fuji':v.reserva?'Sora guarda '+v.reserva+' pasos':hasta+' de 14 · Sigues en las nubes';
      if(escena?.premio)await escena.premio(premio,linea);
      else await A.banner('<b>'+premio+'</b><small>'+linea+'</small>',1620,'gold nb');
    }else await A.banner('<b>Tu próximo dado se tira en el cielo</b>',1330,'nb');
  }finally{
    try{
      if(vivo(S))await num?.userData.off?.();
    }finally{
      try{await escena?.cerrar?.(fin);}finally{
        ocupados.delete(S);
        if(vivo(S)){S.fastCpu=false;if(p.obj)A.placeAll();actualizar(S);A.hud();}
      }
    }
  }
}
G.FZ_SORA={abrir,portal,actualizar,activo,posicion,puede,ofrecer,turno,total};
})();
