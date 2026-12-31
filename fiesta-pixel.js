// Viaje temporal por otra versión de Shibuya. Sólo se guardan las fechas,
// la rotación del salón y las visitas. Los lienzos viven en Stage.
(() => {
'use strict';
const G=K.games,F=G.FZ_PIXEL ||= {};
const vivo=s=>!!s&&!s.st.dead&&G._fz()===s;
function agenda(n,tinta=0){
  if(n<3)return;
  const noches=Math.max(2,Math.round(n*.25));
  // El pincel se devuelve al abrir el turno siguiente. Dejar libre su
  // ronda completa y preservar el cierre de la partida siempre que quepa.
  for(let largo=noches;largo>=2;largo--){
    const huecos=[];
    for(let a=2;a+largo-1<=n;a++){
      const b=a+largo-1;
      if(a<=tinta&&tinta<=b)continue;
      huecos.push([a,b]);
    }
    if(!huecos.length)continue;
    const peso=([a,b])=>Math.abs(a-n*.53)+(b===n?n:0)+(a<=Math.floor(n*.6)&&b>=Math.floor(n*.6)?1:0);
    huecos.sort((p,q)=>peso(p)-peso(q));
    return huecos[0];
  }
}
const permitido=s=>s&&!s.test&&s.mec&&s.pl.length>=2&&G.FZ_BOARDS?.[s.bi]?.id==='shibuya'&&
  localStorage.kFzPixel!=='0'&&!s.st.dead&&!s.st.sinPixel;
function inicio(s){
  if(!permitido(s)||!F.capa||!F.pintar)return;
  if(!s.mec.pixel){
    const c=s.mec.cuentos?.dias||G.FZ_CUENTOS?.agenda(s.rounds,s.bi,s.mec.feria?.agenda);
    const fechas=agenda(s.rounds,c?.tinta);
    if(!fechas)return;
    s.mec.pixel={desde:fechas[0],hasta:fechas[1],visitas:[],semilla:((s.mec.rito?.semilla??s.seed??0)>>>0)};
  }
  return s.mec.pixel;
}
function activo(s) {
  const p=s?.mec?.pixel;
  return !!(p&&permitido(s)&&s.round>=p.desde&&s.round<=p.hasta&&
    (!s.mec.cuentos?.sumi||s.mec.cuentos.sumi.fin));
}
function quitar(s){
  const p=s.st.neo;
  if(!p)return;
  delete s.st.neo;
  p.escena.soltar();
  for(const [im,src] of p.originales)if(im.isConnected)im.setAttribute('src',src);
  s.st.host.parentElement?.classList.remove('fp-viaje');
}
function montar(s){
  if(!activo(s)||s.st.neo)return;
  const st=s.st,escena=F.capa(s),originales=[];
  st.neo={escena,originales,cuadro(now){
    try{return escena.dibujar(now);}
    catch(e){console.warn('Shibuya vuelve al tablero',e);st.sinPixel=true;quitar(s);return false;}
  },cerrar(){G.FZ_ARCADE?.cerrar?.();quitar(s);}};
  st.host.parentElement.classList.add('fp-viaje');
  // El marcador conserva nombres, rangos e inventario. Cambia el busto.
  const cv=document.createElement('canvas');cv.width=cv.height=48;
  const g=cv.getContext('2d');
  document.querySelectorAll('#fzhud .fz-pc > img:first-child').forEach((im,i)=>{
    if(!s.pl[i])return;
    originales.push([im,im.getAttribute('src')]);g.clearRect(0,0,48,48);
    F.pintar(g,s.pl[i].c?.pj,24,61,61,'idle',.31,1);
    im.src=cv.toDataURL();
  });
  cv.width=0;
}
function marca(s){
  const p=s.mec.pixel,n=s.round-p.desde+1,largo=p.hasta-p.desde+1;
  return '<span>Shibuya · </span>Arcade '+n+'/'+largo+' · '+s.round+'/'+s.rounds;
}
async function paso(A,mid=false){
  const s=A.S,st=s.st;
  try{
    const p=inicio(s);
    if(!p)return;
    const entra=activo(s),sale=s.round===p.hasta+1&&p.anuncio&&!p.vuelta;
    if(!entra&&!sale){quitar(s);return;}
    if(entra)montar(s);
    if(mid&&entra)p.anuncio=true;
    if(mid&&sale){quitar(s);p.vuelta=true;}
    if(mid||(!sale&&p.anuncio)){A.hud();return;}
    const corto=st.rescate||st.ahorro||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kCine==='0';
    const panel=document.createElement('div');
    panel.className='fp-puerta'+(sale?' vuelta':'');
    const neo=st.neo;
    const invade=!corto&&!sale&&neo?.escena?.cv?.style&&localStorage.kFzInvasion!=='0'&&
      window.CSS?.supports?.('clip-path','polygon(0 0,100% 0,0 100%)');
    if(invade){
      neo.invasion=0;
      neo.escena.cv.style.clipPath='inset(0 100% 0 0)';
      panel.style.opacity='0';
    }
    if(corto||invade)panel.style.animation='none';
    if(st.neo)st.neo.vista=true;
    const cantidad=p.hasta-p.desde+1;
    const presentacion=sale?'¡De vuelta a Tokio!':'Shibuya Arcade';
    const titulo=sale?'Tus sellos, objetos y fichas viajan contigo':cantidad+' rondas · De la ronda '+p.desde+' a la '+p.hasta;
    const guia=sale?'Sigue desde tu casilla':'Mismas casillas · Nuevos minijuegos';
    panel.innerHTML='<div><small>'+guia+'</small><b>'+presentacion+'</b><canvas width="242" height="56"></canvas><strong>'+titulo+'</strong></div>';
    const g=panel.querySelector('canvas').getContext('2d');
    st.host.parentElement.appendChild(panel);
    G.FZ_FINAL?.snd?.chime?.();
    const n=s.pl.length;
    try{
      await st.tween(corto?1250:invade?3920:3050,u=>{
        if(!vivo(s))return;
        if(invade){
          neo.invasion=Math.min(1,u/.46);
          panel.style.opacity=String(Math.max(0,Math.min(1,(u-.397)/.09,(1-u)/.115)));
          if(u<.397)return;
          u=(u-.397)/.603;
        }
        g.clearRect(0,0,242,56);
        s.pl.forEach((q,i)=>{
          const x=(i-(n-1)/2)*54+121;
          const brinco=corto?0:Math.max(0,Math.sin((u-.18-i*.083)*11))**3;
          F.pintar(g,q.c?.pj,x,52-10*brinco,44,brinco>.18?'ganar':'idle',u*2,1);
        });
        if(u>.28&&sale)quitar(s);
      },v=>v);
    }finally{
      if(invade){delete neo.invasion;neo.escena.cv.style.clipPath='';}
      panel.remove();if(st.neo)st.neo.vista=false;
    }
    if(!vivo(s))return;
    if(sale){quitar(s);p.vuelta=true;}
    else p.anuncio=true;
    A.hud();
  }catch(e){console.warn('Shibuya · transición',e);st.sinPixel=true;quitar(s);}
}
function disponibles(s,duelo){
  const n=duelo?2:s.pl.length;
  if(!activo(s)||s.forceTeam||s.forceMini||s.forceSub||s.pl.some(p=>p.dev&&(typeof p.dev!=='string'||!G.FZ_NET?.arcade))||
     !G.FZ_ARCADE?.jugar||localStorage.kFzArcade==='0')return [];
  return G.FZ_ARCADE.lista.filter(m=>n>=m.min&&n<=m.max&&(duelo?m.modo==='duelo':n===2||m.modo!=='duelo'));
}
function opciones(s,duelo){
  const p=s.mec.pixel,n=s.round-p.desde;
  const lista=disponibles(s,duelo);
  let semilla=(p.semilla+Math.imul(s.round,2654435761)+p.visitas.length)>>>0;
  for(let i=lista.length-1;i>0;i--){
    semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;
    const j=Math.floor((semilla/4294967296)*(i+1));
    [lista[i],lista[j]]=[lista[j],lista[i]];
  }
  const afinidad=m=>{
    const especial=duelo?'palas':s.pl.length===4?n%3===1?'parejas':n%3===0?'cuatro':'':s.pl.length===2?'palas':'';
    return (p.visitas.includes(m.id)?2:0)+(m.id===especial?-1:0);
  };
  return lista.sort((a,b)=>afinidad(a)-afinidad(b));
}
async function elegir(A,indices,duelo){
  const s=A.S,lista=opciones(s,duelo);
  if(!lista.length)return;
  if(indices.every(i=>!A.human(i)))return lista[0];
  const n=Math.ceil(lista.length/4);
  let pag=0;
  while(vivo(s)){
    const estante=lista.slice(4*pag,4*pag+4);
    const botones=estante.map((m,j)=>{
      const tipo=m.modo==='equipos'?'2 contra 2':m.modo==='duelo'?'Duelo':'Todos';
      return '<span class="fp-cartucho"><em>'+String(pag*4+j+1).padStart(2,'0')+'</em><b>'+A.esc(m.n)+'</b><small>'+tipo+' · '+m.segs+' s</small></span>';
    });
    if(n>1)botones.push('Anterior','Más juegos');
    const k=await A.ask('<h3>Shibuya Arcade</h3><p>'+(duelo?'Elige un duelo':'Elige un juego')+
      (n>1?' · Página '+(pag+1)+' de '+n:'')+'</p>',botones,[],'fp-estante');
    if(!vivo(s)||!Number.isInteger(k)||k<0)return;
    if(estante[k])return estante[k];
    pag=(pag+(k===estante.length?n-1:1))%n;
  }
}
function puestos(m,res,indices,E){
  const {orden,puntos}=res;
  if(!Array.isArray(orden)||orden.length!==indices.length||new Set(orden).size!==indices.length||
     !orden.every(i=>indices.includes(i))||!Array.isArray(puntos)||puntos.length!==indices.length||!puntos.every(Number.isFinite))return;
  const sc=orden.map(i=>puntos[indices.indexOf(i)]),rank=orden.map((i,j)=>j);
  for(let j=1;j<rank.length;j++)if(sc[j]===sc[j-1])rank[j]=rank[j-1];
  const equipo=m.modo==='equipos';
  const pts=E.premiosGrupo(indices.length);
  E.repartirEmpates(pts,rank);
  const victorias=orden.filter((_,i)=>!rank[i]);
  const ganancias=orden.map((_,j)=>equipo?rank[j]?0:E.premioEquipo(victorias.length===2):pts[rank[j]]*E.multiplicadorMini());
  return {orden,rank,sc,ganancias,victorias,equipo};
}
// El salón devuelve las puntuaciones. Las apuestas se pagan exclusivamente
// en vsSpace/clashSpace y el premio normal se guarda antes del festejo.
async function partida(A,E,duelo){
  const s=A.S;
  if(!disponibles(s,!!duelo).length)return;
  if(!duelo&&s.mec.pixel.cobrado===s.round)return true;
  const indices=duelo||s.pl.map((_,i)=>i);
  let m;
  const anterior=s.who;
  try{
    s.who=indices.find(i=>A.human(i))??anterior;
    m=await elegir(A,indices,!!duelo);
  }finally{s.who=anterior;}
  if(!m||!vivo(s))return;
  if(m.modo==='equipos'){
    const b=(s.round+s.mec.pixel.semilla)%3+1;
    [indices[1],indices[b]]=[indices[b],indices[1]];
  }
  const {st}=s,orb=st.orbOn;
  let res;
  try{
    st.orbOn=false;
    E.music.zona(G.FZ_ARCADE.tema?.(m.id)||(duelo?'duelo':'minijuego'));
    res=await G.FZ_ARCADE.jugar(s,m.id,indices);
  }catch(e){console.warn('Salón de Shibuya',e);}
  finally{
    if(vivo(s)){st.orbOn=orb;E.music.zona(null);}
  }
  if(!vivo(s))return duelo?[]:true;
  if(res?.cancelado)return duelo?[]:true;
  if(!res)return;
  const resultado=puestos(m,res,indices,E);
  if(!resultado)return;
  const {orden,rank,sc,ganancias,victorias,equipo}=resultado;
  const registro=s.mec.pixel.visitas;
  registro.push(m.id);if(registro.length>32)registro.shift();
  if(duelo){
    const lista=orden.map(i=>indices.indexOf(i));
    lista.sc=sc;
    if(victorias.length===1)G.FZ_CARACTER?.anotar(s,victorias,[orden[1]],'duelo');
    return lista;
  }
  s.mec.pixel.cobrado=s.round;
  orden.forEach((i,j)=>{
    const p=s.pl[i],g=ganancias[j];
    p.f+=g;p.sx.miniF+=g;
    if(!rank[j]&&(!equipo||victorias.length===2))p.sx.mini1++;
    if(rank[j]&&rank[j]===rank.at(-1))p.sx.miniL++;
  });
  const pierden=orden.filter((i,j)=>rank[j]);
  if(equipo){
    if(victorias.length===2)G.FZ_ALBUM?.travesura(s,victorias[0],'equipo',victorias[1]);
  }else G.FZ_ALBUM?.reto(s,m.id,Object.assign([...orden],{sc}));
  if(!equipo||victorias.length===2)G.FZ_CARACTER?.anotar(s,victorias,pierden,equipo?'equipo':'grupo',orden.filter((_,j)=>rank[j]===1));
  G.FZ_ALBUM?.puestos(s);
  G.FZ_CUENTOS?.resultado?.(s,victorias,'pixel');
  E.guardarPodio();A.hud();
  if(st.neo)st.neo.festejo=victorias;
  try{
    const saldo=orden.map((i,j)=>'<span class="fp-saldo"><b>'+A.esc(s.pl[i].name)+'</b> +'+ganancias[j]+'</span>').join('');
    await A.banner('<b>Fichas del Arcade</b><small>'+saldo+'</small>',2450,'nb gold');
  }finally{if(st.neo)delete st.neo.festejo;}
  return true;
}
Object.assign(F,{agenda,inicio,activo,montar,paso,marca,disponibles,opciones,partida,puestos});
})();
