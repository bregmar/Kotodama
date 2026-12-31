// El mismo atlas s1 del tablero. El ambiente forma parte de la clave para
// no reutilizar una pose iluminada por otro juego en una partida consecutiva.
const fuentesTV=[
  {x:-.8,y:.7,z:.74,color:[255,220,166],fuerza:.75,ambiente:[169,162,212],clave:'sol'},
  {x:.4,y:1,z:.61,color:[135,231,255],fuerza:.75,ambiente:[166,167,219],clave:'mar'},
  {x:1,y:.6,z:.67,color:[255,164,111],fuerza:.75,ambiente:[159,152,214],clave:'fuego'},
  {x:-.62,y:1,z:.74,color:[238,185,255],fuerza:.75,ambiente:[160,158,211],clave:'noche'}
];
const tonosTV={estanques:1,cuatro:1,perlas:1,velas:1,pozo:1,arco:1,eco:1,
  tunel:2,bomba:2,merienda:2,ambar:2,campanas:2,faros:2,pulso:2,bancos:2,tejas:2,
  palas:3,bici:3,foco:3,espejos:3,fuegos:3,sendas:3,veta:3,dupla:3};
const libreTV=new Set(['futbol','dupla','coronas','bomba','paquetes','murales','foco','estanques']);
function arcade(g,q,x,y,h,pose,t,quieto){
  const id=q.arcadeTV;
  if(!id||!fichas.get(q.pj)?.f)return false;
  const libre=libreTV.has(id),pista=q.suelo!=null;
  let dir=q.mirar||1,vista='0';
  if(libre){
    if(Math.hypot(q.dx,q.dy)>.24){
      const a=Math.atan2(q.dx,q.dy);
      if(q.vistaTV==null||Math.cos(a-q.vistaTV*Math.PI/4)<.879)q.vistaTV=Math.round(a*4/Math.PI);
    }
    const o=q.vistaTV??dir;
    dir=o<0?-1:1;vista=direcciones[Math.abs(o)];
  }else if(pista){
    vista=id==='perlas'?'':'2';dir=1;
  }else if(q.nombreLado||q.meta!=null){
    vista='';
  }
  const pie=t-(q.tiro??-10);
  if(!quieto&&pie>=0&&pie<.35)pose='golpe';
  else if(pose==='idle'&&q.atento)pose='atento';
  if(pose!=='correr'&&pose!=='saltar'&&pose!=='idle')vista='';
  const tiempo=gesto(q,pose,t);
  const luz=fuentesTV[tonosTV[id]||0];
  if(libre||id==='faros'||id==='campanas'){
    // El reflejo recorre el casco sólo al pasar junto a la luz o al acertar.
    luz.x=libre?(160-x)/128:-.56;
    luz.y=libre?(y-70)/104:.75;
    luz.fuerza=quieto ? .75 : q.destello>.18?1:.75;
  }else{
    luz.x=tonosTV[id]===2 ? .7 : -.63;luz.y=.92;luz.fuerza=.75;
  }
  // Reservar sitio lateral para el plumaje y las astas en cada puesto.
  const alto=h>=37?Math.min(44,h):h>=22&&h<30?22:h;
  const ancho=q.bloques?q.anchoTV:320;
  const margen=Math.min(.86*alto,ancho*.45);
  const izq=q.bloques?q.i*ancho:0;
  const u=libre||q.meta!=null||h===40?x:Math.max(izq+margen,Math.min(izq+ancho-margen,x));
  const v=pista&&h<40?Math.max(y,q.suelo+alto+2):y;
  return pintar(g,q.pj,u,v,alto,pose,quieto?0:tiempo,dir,luz,vista);
}
