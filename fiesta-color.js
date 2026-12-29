// Fiesta · El jardín de plata. La regla de Ginkaku-ji trabaja sobre los
// caminos, sin depender de la cámara, la calidad del agua o el dispositivo.
(() => {
'use strict';
const G=K.games;
const tablero=S=>!!S&&!S.test&&G.FZ_BOARDS?.[S.bi]?.id==='ginkakuji';
const estado=S=>S?.mec?.color;
const activo=S=>tablero(S)&&!!estado(S)?.activo;
const vivo=S=>!S.st?.dead&&(!G._fz||G._fz()===S);
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const cantidad=n=>n===1?'1 zona':n+' zonas';
const nombre=(A,i)=>A.esc(A.S.pl[i].name);

// Una sola visita por zona. Dos casillas cercanas del mismo camino
// comparten premio. La geometría no se vuelve a sortear al reanudar.
function jardin(S){
  const zonas=[],indice=[];
  for(const p of S.nodes){
    let mejor=-1,d=6;
    for(const [j,z] of zonas.entries()){
      const r=distancia(z,p);
      if(r<=d){mejor=j;d=r;}
    }
    if(mejor<0){
      mejor=zonas.length;
      zonas.push({x:p.x,z:p.z,radio:6,pintada:false,dueno:-1});
    }
    indice.push(mejor);
  }
  // Con todas las mareas se puede terminar sin pagar peaje.
  const total=zonas.length,meta=Math.ceil(total*.65);
  return {activo:true,vez:(estado(S)?.vez||0)+1,total,meta,hechas:0,zonas,indice,puntos:S.pl.map(()=>0)};
}
function ruta(S,camino){
  if(!activo(S))return 0;
  const c=estado(S),grises=new Set();
  for(const k of camino){
    const j=c.indice[k];
    if(c.zonas[j]&&!c.zonas[j].pintada)grises.add(j);
  }
  return Math.min(c.meta-c.hechas,grises.size);
}
function lideres(c){
  const mejor=Math.max(...c.puntos);
  return mejor>0?c.puntos.flatMap((n,i)=>n===mejor?[i]:[]):[];
}
async function mostrar(metodo,...args){
  try{await G.FZ_PIGMENTO?.[metodo]?.(...args);}
  catch(e){console.warn('Jardín de plata',metodo,e);}
}
function restaurar(S){
  if(!tablero(S))return;
  try{G.FZ_PIGMENTO?.restaurar?.(S);}
  catch(e){console.warn('Restaurar el jardín',e);}
}
// Solo se llama después de una venta cobrada en el templo. Los sellos
// ganados y las compras durante un período no inician otra búsqueda.
async function comprar(A,i){
  const S=A.S;
  if(!tablero(S)||!vivo(S)||activo(S)||!S.mec||S.mec.cuentos?.sumi&&!S.mec.cuentos.sumi.fin)return;
  const c=S.mec.color=jardin(S);
  G.FZ_SENDAS_SECRETAS?.actualizar(S);
  await mostrar('abrir',A,i);
  if(!vivo(S)||estado(S)!==c)return;
  const mensaje=c.vez===1?'¡El jardín perdió su color!':'¡Otra vez en plata!';
  await A.banner('<b>'+mensaje+'</b><small>Pasa por zonas grises. Al pintar '+c.meta+' entre todos, quien más pinte gana un sello.</small>',c.vez===1?3520:2400,'gold nb');
}
function marcar(c,j,i){
  const z=c.zonas[j];z.pintada=true;z.dueno=i;
  c.hechas++;
  if(i>=0)c.puntos[i]++;
}
// La tinta viaja desde los tramos ya pintados hasta los más cercanos.
// El impulso final no otorga a quien cierra todas las zonas restantes.
function ola(c){
  const pintadas=c.zonas.filter(z=>z.pintada);
  const vecinos=[];
  c.zonas.forEach((z,j)=>{
    if(!z.pintada)vecinos.push({j,d:Math.min(...pintadas.map(p=>distancia(p,z)))});
  });
  vecinos.sort((a,b)=>a.d-b.d);
  const indices=vecinos.slice(0,4).map(v=>v.j);
  for(const j of indices)marcar(c,j,-1);
  return indices;
}
async function premio(A,c,final){
  const S=A.S;
  if(!c.activo||!vivo(S)||estado(S)!==c)return;
  const ganan=lideres(c);
  // Resolver antes de cualquier espera. Si se carga el punto de control
  // del podio se parte siempre de las puntuaciones previas a los premios.
  c.activo=false;
  G.FZ_SENDAS_SECRETAS?.actualizar(S);
  c.ganadores=ganan;
  c.incompleto=final;
  for(const j of ganan){
    const p=S.pl[j];p.lan++;
    p.prize=(p.prize||[]).concat(final?'Último color':'Jardín de plata');
  }
  A.hud();
  if(final)restaurar(S);
  else await mostrar('cerrar',A,c.ultimo);
  if(!ganan.length||!vivo(S)||estado(S)!==c)return;
  const plural=ganan.length>1;
  const premio=plural?'1 sello para cada uno':'1 sello extra';
  const titulo=final?'Premio al último color':'¡El jardín vuelve a brillar!';
  const nombres=ganan.map(j=>nombre(A,j)).join(' · ');
  for(const j of ganan)if(S.pl[j].obj)A.act(S.pl[j].obj,'cheer',2.3);
  await A.banner('<b>'+titulo+'</b><small>'+nombres+' · '+cantidad(c.puntos[ganan[0]])+' · '+premio+'</small>',3000,'gold nb');
}
async function paso(A,i,at){
  const S=A.S;
  if(!activo(S)||!vivo(S)||!S.pl[i])return;
  const c=estado(S),j=c.indice[at];
  if(!c.zonas[j]||c.zonas[j].pintada||c.hechas>=c.meta)return;
  marcar(c,j,i);c.ultimo=i;
  await mostrar('pintar',A,i,[j]);
  if(!vivo(S)||estado(S)!==c||!c.activo||c.hechas<c.meta)return;
  while(c.hechas<c.total){
    const indices=ola(c);
    if(!indices.length)break;
    await mostrar('pintar',A,i,indices);
    if(!vivo(S)||estado(S)!==c||!c.activo)return;
  }
  await premio(A,c,false);
}
async function final(A){
  const S=A.S;
  if(!activo(S)||S.round<S.rounds)return;
  await premio(A,estado(S),true);
}
G.FZ_COLOR={tablero,estado,activo,comprar,paso,restaurar,final,ruta};
})();
