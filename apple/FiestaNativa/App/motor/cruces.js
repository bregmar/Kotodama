// La geometría conserva un solo segmento por calle. Las elecciones y el
// plano usan la misma red orientada, sin duplicar casillas ni sus premios.
(function(G){
'use strict';
const redes=new WeakMap();
function red(s){
  if(G.FZ_BOARDS?.[s.bi]?.id!=='shibuya' || !s.nodes?.[48]?.hub)return;
  let r=redes.get(s.nodes);
  if(r)return r;
  const vias=s.nodes.map(n=>n.nx.slice());
  // Salida, curva de las tiendas y atajo: no abrir el carril de vuelta.
  for(const [a,n] of s.nodes.entries())for(const b of n.nx){
    if(a>=3&&a<15 || a>=63)continue;
    if(!vias[b].includes(a))vias[b].push(a);
  }
  r={vias,unicas:s.nodes.map((_,k)=>[k]),entrada:vias[3].filter(b=>b!==2)};
  redes.set(s.nodes,r);
  return r;
}
function salidas(s,k,desde,i=s.cur){
  const r=red(s);
  if(!r)return;
  const p=s.pl?.[i],ant=desde===undefined&&p?.pos===k?p.hist?.at(-1):desde;
  const v=r.vias[k];
  // Volver hacia la esquina del templo solo es legal al SALIR del brazo
  // este. Ni la salida inicial ni un portal permiten saltarse el recorrido.
  if(k===3)return ant===62?v:r.entrada;
  if(k===48||k===15||k===27||k===39)return v;
  if(k>3&&k<15||k>=63)return s.nodes[k].nx;
  // Mantener el sentido al reanudar una tirada que acabó a media avenida.
  if(v.length===2&&v.includes(ant))return r.unicas[ant===v[0]?v[1]:v[0]];
  return s.rev&&k!==0?s.prv[k]:s.nodes[k].nx;
}
function vias(s,k){return red(s)?.vias[k]}
function letra(s,k,b){
  if(!red(s))return;
  const a=s.nodes[k],z=s.nodes[b],dx=z.x-a.x,dz=z.z-a.z;
  return Math.abs(dx)>Math.abs(dz)?dx>0?'E':window.KFJ?.en?'W':'O':dz>0?'S':'N';
}
function distancia(s,anterior,inicio,meta){
  if(!red(s))return;
  const cola=[[anterior,inicio,0]],vistos=new Set();
  for(const [prev,k,n] of cola){
    if(k===meta)return n;
    // La llegada al brazo este por la plaza sí permite el giro al templo.
    const clave=k===3&&prev===62?-1:k;
    if(vistos.has(clave))continue;
    vistos.add(clave);
    for(const b of salidas(s,k,prev))cola.push([k,b,n+1]);
  }
  return 99;
}
G.FZ_CALLES={vias,salidas,letra,distancia};
})(K.games);
