// Tres expediciones sobre el grafo que se está transformando. Las estaciones
// marcan espacios ya transitables, nunca cambian el tipo ni las conexiones.
(() => {
'use strict';
const G=K.games;
const temas={
  lago:{nombre:'Abanicos de oro',claro:0xffe672},
  color:{nombre:'Lirios del jardín',claro:0xffc1f9},
  pixel:{nombre:'Pases de neón'}
};
function modo(S){
  if(!S?.mec||S.test||S.st?.dead)return;
  try{if(localStorage.kFzEstaciones==='0')return;}catch{}
  if(G.FZ_PASAJES?.espejo?.(S))return 'lago';
  if(G.FZ_COLOR?.activo(S))return 'color';
  if(G.FZ_PIXEL?.activo(S))return 'pixel';
}
function libre(S,j){
  const n=S.nodes[j];
  return n?.k==='blue'&&!n.mec&&!n.hub&&!n.cost&&!S.marks?.[j]&&!S.mec.gold?.includes(j);
}
function abrir(S,tipo){
  const v=S.mec[tipo];
  if(v.estaciones)return v.estaciones;
  // No anunciar un reto imposible si el mundo se estrena en la final.
  if(S.round>=S.rounds||tipo==='pixel'&&v.hasta<=S.round||tipo==='lago'&&v.hasta<=S.round)return;
  // Repartir las paradas en los distintos barrios, sin depender del azar
  // ni del orden en que un dispositivo haya cargado las texturas.
  const candidatas=[];
  for(let j=0;j<S.nodes.length;j++)if(libre(S,j))candidatas.push(j);
  if(candidatas.length<2)return;
  const plazas=[],distancia=(a,b)=>Math.hypot(S.nodes[a].x-S.nodes[b].x,S.nodes[a].z-S.nodes[b].z);
  const centro=S.pl.find(p=>S.nodes[p.pos])?.pos??candidatas[0];
  let cerca=Infinity;
  for(const j of candidatas){
    const d=distancia(j,centro);
    if(d>1&&d<cerca){cerca=d;plazas[0]=j;}
  }
  if(!plazas.length)plazas.push(candidatas[0]);
  while(plazas.length<Math.min(8,candidatas.length)){
    let max=-1,siguiente;
    for(const j of candidatas){
      if(plazas.includes(j))continue;
      const d=Math.min(...plazas.map(k=>distancia(j,k)));
      if(d>max){max=d;siguiente=j;}
    }
    plazas.push(siguiente);
  }
  v.estaciones={plazas,visitas:S.pl.map(()=>[]),ultima:S.pl.map(()=>-1),meta:2};
  return v.estaciones;
}
function figura(T,tipo){
  const d=temas[tipo],b=G.FZ_FX2.B();
  const vertices=[],color=[],c=new T.Color();
  function cara(a,b,p,tinta){
    vertices.push(...a,...b,...p);c.set(tinta);
    for(let j=0;j<3;j++)color.push(c.r,c.g,c.b);
  }
  if(tipo==='lago'){
    // Pliegue en acordeón, varillas de bambú y disco solar lacado.
    const punto=(j,r)=>[r*Math.sin((j-8)*.155),r*Math.cos((j-8)*.155)-.43,(j%2?.07:-.06)*r];
    for(let j=0;j<16;j++){
      for(const [a,h,tinta] of [[.27,.38,0xb34d25],[.38,.81,j%2?0xffe686:0xffae31],[.81,.88,0xfff6de],[.88,.94,0xcc3125]]){
        cara(punto(j,a),punto(j+1,a),punto(j+1,h),tinta);
        cara(punto(j,a),punto(j+1,h),punto(j,h),tinta);
      }
      if(!(j%2))b.seg([0,-.47,0],punto(j,.83),.009,.01,0x7e382c);
    }
    b.seg([0,-.47,0],punto(16,.83),.011,.011,0x7e382c);
    b.add('cyl12',0,.14,.088,.34,.028,.34,0xd42e36,0,Math.PI/2);
    b.add('box',0,-.46,0,.12,.16,.1,0x231336);
    for(let j=-1;j<=1;j++)b.add('box',j*.04,-.67,0,.036,.27,.04,j?0xe34043:0xffb13b,0,0,.13*j);
  }else{
    // Lirio japonés. Tres pétalos caídos y tres abiertos, con nervio central.
    for(let j=0;j<6;j++){
      const alto=!!(j%2),a=j*Math.PI/3;
      const p=(u,v)=>{
        const r=u*(alto?.34:.88),h=alto?.86*u:.39*Math.sin(Math.PI*u)-.22*u;
        const w=.29*v*Math.sin(Math.PI*u);
        return [r*Math.cos(a)-w*Math.sin(a),h-.22-Math.abs(w)*.45,r*Math.sin(a)+w*Math.cos(a)];
      };
      for(let k=0;k<6;k++)for(const signo of [-1,1]){
        const t=k/6,u=(k+1)/6,tono=k<=1?0xffc847:k===5?0xffe5ff:signo===1?0xac56fd:0xe694fa;
        cara(p(t,0),p(t,signo),p(u,signo),tono);cara(p(t,0),p(u,0),p(u,signo),tono);
      }
      b.seg([0,-.59,0],[.37*Math.cos(a),-.19,.37*Math.sin(a)],.021,.065,0x43bb96);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
  m.add(b.mesh({cast:false}));
  // Un halo abierto deja visible el símbolo del tablero y la ficha del jugador.
  const borde=new T.Mesh(new T.RingGeometry(1.06,1.16,48),
    new T.MeshBasicMaterial({color:d.claro,side:T.DoubleSide,toneMapped:false}));
  borde.rotation.x=-Math.PI/2;
  const raiz=new T.Group();raiz.add(m,borde);
  return raiz;
}
function montar(S,tipo,z){
  const st=S.st,T=window.THREE;
  if(!S.board||!T||!G.FZ_FX2||!st.upd||tipo==='pixel')return;
  const modelo=figura(T,tipo),piezas=[];
  const reducir=st.rescate||st.ahorro||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  for(const j of z.plazas){
    const pieza=modelo.clone(),n=S.nodes[j];
    pieza.position.set(n.x,(n.y||0)+.34,n.z);
    S.board.add(pieza);piezas.push(pieza);
  }
  let t=0;
  function dibujar(_,dt){
    if(st.s!==S.board)return;
    t+=reducir?0:Math.min(.07,dt||0);
    const i=S.who??S.cur??0,v=z.visitas[i];
    for(let k=0;k<piezas.length;k++){
      const pieza=piezas[k],j=z.plazas[k];
      pieza.visible=!!v&&v.length<z.meta&&!v.includes(j)&&libre(S,j);
      if(!pieza.visible)continue;
      const cartel=pieza.children[0];
      const y=S.tiles?.[j]?.g.position.y??S.nodes[j].y??0;
      pieza.position.y=y+.34;
      cartel.visible=!S.pl.some(p=>p.pos===j);
      cartel.scale.setScalar(.79);
      cartel.position.y=1.11+.13*Math.sin(t*2+k);
      cartel.rotation.y=tipo==='color'?t*.58+k:Math.sin(t*1.25+k)*.48;
      cartel.rotation.x=-.33;
    }
  }
  st.upd.push(dibujar);
  st.finEstaciones=()=>{
    const j=st.upd.indexOf(dibujar);if(j>=0)st.upd.splice(j,1);
    for(const pieza of piezas)S.board.remove(pieza);
    modelo.traverse(m=>{m.material?.dispose();m.geometry?.dispose();});
    delete st.finEstaciones;
  };
  dibujar(0,0);
}
const sesiones=new WeakMap();
function actualizar(S){
  const tipo=modo(S),z=tipo&&abrir(S,tipo);
  if(sesiones.get(S)===z)return z;
  S.st?.finEstaciones?.();sesiones.delete(S);
  if(!z)return;
  try{montar(S,tipo,z);}catch(e){console.warn('Paradas del tablero',e);}
  sesiones.set(S,z);
  return z;
}
function estado(S){
  const tipo=modo(S),z=tipo&&S.mec[tipo].estaciones;
  if(!z)return;
  const i=S.who??S.cur??0,v=z.visitas[i];
  if(v&&v.length<z.meta)return {tipo,v};
}
function paso(A,i,j){
  const {S}=A,tipo=modo(S),z=tipo&&S.mec[tipo].estaciones;
  if(!z||!z.plazas.includes(j)||!libre(S,j)||S.pl[i]?.pos!==j||z.ultima[i]===S.round)return;
  const v=z.visitas[i];
  if(!v||v.length>=z.meta||v.includes(j))return;
  v.push(j);z.ultima[i]=S.round;
  const completo=v.length===z.meta;
  if(completo)A.addF(i,3);
  const texto=completo?temas[tipo].nombre+' · +3 fichas':'1/2 · Busca otra en tu próximo turno';
  if(!completo)A.float?.(i,'1 de 2 · Otra ronda','gold');
  G.FZK?.tone?.(completo?880:660,0,.22,'sine',.044,completo?1350:840);
  if(!completo)A.hud();
  return texto;
}
function pixel(S,j){
  if(!sesiones.has(S))return false;
  const z=S.mec?.pixel?.estaciones,i=S.who??S.cur??0,v=z?.visitas[i];
  return !!(v&&v.length<z.meta&&!v.includes(j)&&z.plazas.includes(j)&&libre(S,j));
}
function titulo(S){
  const e=estado(S);
  if(!e)return '';
  const falta=e.v.length?'1 de 2 · Busca otra':'Visita 2 en rondas distintas';
  return '<small class="fc-ayuda">'+temas[e.tipo].nombre+' · '+falta+' · +3 fichas</small>';
}
G.FZ_SENDAS_SECRETAS={actualizar,paso,pixel,titulo};
})();
