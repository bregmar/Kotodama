// Dos abanicos de Tanuki. Los pendientes viajan en la ficha de cada jugador.
// El sentido que leen el mapa, el semáforo y las flechas sigue siendo s.rev.
(function(G){
'use strict';
const fichas={
  giroUno:{n:'Reversa para uno',cost:16,e:'逆',d:'Elige quién va al revés un turno. Volver sobre tus pasos no da otro sello.'},
  giroTodos:{n:'Reversa total',cost:32,e:'風',d:'Todos al revés un turno cada uno. Volver sobre tus pasos no da otro sello.'}
};
for(const [id,v] of Object.entries(fichas))G.FZ_ITEMS[id]={...v,soloTienda:true};
const es=k=>Object.prototype.hasOwnProperty.call(fichas,k);
// Durante el movimiento rev ya está invertido. Una casilla de cambio de
// sentido altera la dirección permanente, incluso si el objeto estaba activo.
const base=s=>s.giroActual==null?!!s.rev:!s.rev;
function proxima(s,i){
  return base(s)!==!!s.pl[i]?.giroUna;
}
function empezar(s,i){
  const p=s.pl[i];
  if(!p.giroUna||s.giroActual!=null)return false;
  delete p.giroUna;
  s.giroActual=i;
  s.rev=!s.rev;
  return true;
}
function terminar(s,i){
  if(s.giroActual!==i)return false;
  s.rev=!s.rev;
  delete s.giroActual;
  return true;
}
// En la última ronda no se promete un turno que ya pasó.
function opciones(s,i){
  const ord=s.ord?.length===s.pl.length?s.ord:s.pl.map((_,k)=>k);
  return ord.filter(j=>!s.pl[j].giroUna&&s.giroActual!==j&&
    (s.round<s.rounds||ord.indexOf(j)>=ord.indexOf(i)));
}
function aplicar(s,i,k,j){
  const libres=opciones(s,i),todos=k==='giroTodos';
  if(todos?libres.length!==s.pl.length:k!=='giroUno'||!libres.includes(j))return false;
  for(const a of todos?libres:[j])s.pl[a].giroUna=true;
  empezar(s,i);
  return true;
}
// Cada compra del santuario deja su posición en el historial real. Si un
// abanico deshace la salida y se cruza de vuelta por el mismo lado, ambos
// cruces son parte de la misma visita. Una vuelta completa entra por el
// otro lado. Un portal o un cambio de lugar comienza un historial limpio.
function marcar(s,i){
  const p=s.pl[i];
  if(!p.hist)return;
  p.visitaGiro={paso:p.hist.length,templo:p.pos,inversa:s.giroActual===i};
}
function repetido(s,i){
  const p=s.pl[i],v=p.visitaGiro,h=p.hist;
  if(!h||!v||(!v.inversa&&s.giroActual!==i)||v.templo!==p.pos||h[v.paso]!==p.pos)return false;
  if(h.length<v.paso+2)return false;
  // Hay templos con dos entradas por un mismo lado. Cambiar de rama
  // al desandar el trayecto tampoco cuenta como una vuelta completa.
  const lado=s.nodes[p.pos].nx;
  if(lado.includes(h[v.paso+1])!==lado.includes(h.at(-1)))return false;
  marcar(s,i);
  p.visitaGiro.inversa=true;
  return true;
}
function enVenta(s,i,k){
  if(!es(k))return true;
  if(s.round>=s.rounds)return false;
  // Si en la última ronda ya habrán tirado otros, no vender un abanico
  // colectivo que nadie podrá llegar a usar.
  return k!=='giroTodos'||s.round<s.rounds-1||(s.ord?.[0]??0)===i;
}
function utiles(s,i,k){
  if(!es(k))return true;
  const p=s.pl[i];
  if(p.items.some(es)||!enVenta(s,i,k))return false;
  // Reserva de fichas idéntica a la de cualquier otro artículo. Para
  // comprar el colectivo, la CPU exige un motivo y una ventaja del líder.
  return k==='giroUno'?s.pl.some(q=>q.lan>p.lan)||p.sx?.shrine===0:
    s.pl.length>=3&&s.pl.some(q=>q.lan>=p.lan+2);
}
function cerca(s,j,rev){
  const p=s.pl[j];
  if(p.out||!s.nodes[p.pos]||p.pos===s.shrineAt)return false;
  let ruta=[p.pos];
  const vistos=new Set(ruta);
  for(let paso=1;paso<=6;paso++){
    const prox=[];
    for(const k of ruta)for(const v of (rev?s.prv[k]:s.nodes[k].nx)){
      if(vistos.has(v)||(!rev&&s.nodes[v].cost>p.f))continue;
      if(v===s.shrineAt)return true;
      vistos.add(v);prox.push(v);
    }
    ruta=prox;
  }
  return false;
}
function estrategia(s,i,k){
  const p=s.pl[i],libres=opciones(s,i);
  const adelanta=j=>cerca(s,j,!base(s))&&!cerca(s,j,base(s));
  const lider=libres.filter(j=>j!==i&&!adelanta(j)&&s.pl[j].lan>=p.lan)
    .sort((a,b)=>s.pl[b].lan-s.pl[a].lan||s.pl[b].f-s.pl[a].f)[0];
  const reciente=p.visitaGiro&&p.hist?.[p.visitaGiro.paso]===s.shrineAt;
  const yo=libres.includes(i)&&!reciente&&adelanta(i);
  if(k==='giroTodos')return libres.length===s.pl.length&&
    (yo||lider!=null&&!cerca(s,i,base(s))||s.round===s.rounds)?i:null;
  return yo?i:lider;
}
function aviso(k){
  return k==='giroTodos'?'Todos cambian de sentido una vez.':'Elige quién cambia de sentido.';
}
async function elegir(s,i,k,a){
  const todos=k==='giroTodos',libres=opciones(s,i);
  if(!libres.length||todos&&libres.length!==s.pl.length){
    await a.banner('<b>Conservas el abanico</b><small>Se necesita un turno libre por jugador. Las reversas no se suman.</small>',2100,'nb');
    return null;
  }
  const h='<h3>'+G.FZ_ICO(k,'sm')+' '+aviso(k)+'</h3><p>'+(todos?'Tú giras ahora. Los demás, en su turno.':'El efecto dura un turno.')+'<br>Volver sobre tus pasos no da otro sello.</p>';
  const tarjeta=(j)=>{
    const p=s.pl[j];
    const foto=p.c?.pj&&G.FZK?.pjCut?.(p.c.pj);
    const cara=foto?'<img src="'+a.esc(foto)+'" alt="" style="--equipo:'+G.FZK.COLS[j]+'">':'';
    return cara+'<span class="fz-regalo"><b>J'+(j+1)+' · '+a.esc(p.name)+'</b><small>'+(i===j?'Tú · Ahora':'Su próximo turno')+'</small></span>';
  };
  const resp=await a.ask(h,[...(todos?['Girar todos']:libres.map(tarjeta)),'Volver'],[],'fz-encuentro fz-abanico');
  if(G._fz()!==s||resp==null||resp<0||resp>=(todos?1:libres.length))return null;
  const j=todos?i:libres[resp];
  return aplicar(s,i,k,j)?j:null;
}
function icono(k,cls){
  const todos=k==='giroTodos',f= todos?'#b53637':'#236db2',brillo=todos?'#ff7652':'#4fe3e5';
  let varillas='';
  for(let j=-3;j<=3;j++){
    varillas+='<path transform="rotate('+(j*21)+' 48 75)" d="M48 74V20" stroke="#582235" stroke-width="5"/><path transform="rotate('+(j*21)+' 48 75)" d="M47 74V20" stroke="#ffdb77" stroke-width="2"/>';
  }
  const marfil='<path d="M6 58L36 37V48H51Q64 48 65 39Q68 50 59 56Q55 60 36 60V70Z" fill="#702342" transform="translate(12 -10) scale(.84)"/><path d="M6 58L36 37V48H51Q64 48 65 39Q68 50 59 56Q55 60 36 60V70Z" fill="#fff6c3" transform="translate(12 -13) scale(.84)"/>';
  const banda='M4 51L11 34L24 20L40 14L56 14L72 20L85 34L92 51L67 63Q48 42 29 63Z';
  return '<svg class="fz-ii '+cls+'" viewBox="0 0 96 96" role="img" aria-label="'+fichas[k].n+'">'+
    '<path d="M48 72Q42 83 62 86L80 86" stroke="#ad3a40" stroke-width="9" fill="none"/>'+
    '<path d="M48 72Q42 81 62 84L80 84" stroke="#ff8b45" stroke-width="3" fill="none"/>'+
    varillas+'<path d="'+banda+'" fill="'+f+'" stroke="#582235" stroke-width="7" stroke-linejoin="round"/>'+
    '<path d="'+banda+'" fill="none" stroke="#ffdb77" stroke-width="3"/>'+
    '<path d="M9 49L14 35L25 23L36 21L24 37L56 16L72 22L84 35L64 24L48 38L42 29L20 48Z" fill="'+brillo+'"/>'+
    '<path d="M18 42L29 27L42 22L56 22L70 28L78 39" fill="none" stroke="#fff4bc" stroke-width="2.5"/>'+
    (todos?'<path d="M19 26L34 10V17H52Q67 17 69 9Q67 27 34 25V33Z" fill="white" stroke="#703745" stroke-width="2"/>':'')+
    marfil+'<circle cx="48" cy="74" r="7" stroke="#752e28" stroke-width="3" fill="#ffc64a"/><circle cx="46" cy="72" r="3" fill="#fff4af"/></svg>';
}
const ico=G.FZ_ICO;
G.FZ_ICO=(k,cls='')=>es(k)?icono(k,cls):ico(k,cls);
G.FZ_REVES={es,proxima,empezar,terminar,aplicar,opciones,marcar,repetido,enVenta,utiles,estrategia,elegir};
})(K.games);
