// Memoria acotada de la mesa. Solo índices y números en el guardado.
// No conserva actores, fotos ni entradas del mando.
(function(G){
'use strict';
const L=(es,en)=>window.KFJ?.en?en:es;
const id=s=>G.FZ_BOARDS?.[s.bi]?.id;
const carrera=s=>!!G.FZ_POSTAL?.carrera?.(s);
function datos(s){
  if(!s?.pl?.length||s.test||!s.round)return;
  if(!s.album)s.album={origen:[]};
  return s.album.relato||(s.album.relato={pares:{},racha:[],auxilio:0});
}
function tension(s,i,j){
  const a=datos(s);
  if(!a||i===j||!s.pl[i]||!s.pl[j])return;
  const k=i<j?i*4+j:j*4+i,anterior=a.pares[k];
  a.pares[k]={i,j,r:s.round,n:anterior&&s.round-anterior.r<=3?Math.min(5,anterior.n+1):1};
}
function rival(s,pl=s.pl,equipos){
  const a=datos(s);if(!a)return;
  let candidato;
  for(const par of Object.values(a.pares)){
    if(par.n<2||s.round-par.r>3)continue;
    const i=pl.indexOf(s.pl[par.i]),j=pl.indexOf(s.pl[par.j]);
    if(i<0||j<0||equipos?.some(eq=>eq.includes(i)&&eq.includes(j)))continue;
    if(!candidato||candidato.n<par.n)candidato=par;
  }
  return candidato;
}
function robo(s,i,j,n){
  if(i==null||j==null||i===j||!(n>0))return;
  const a=datos(s);if(!a)return;
  tension(s,i,j);
  if(n>(a.robo?.n||0))a.robo={i,j,n,r:s.round};
}
function primerLugar(s){
  const orden=s.pl.map((_,i)=>i).sort((i,j)=>s.pl[j].lan-s.pl[i].lan||s.pl[j].f-s.pl[i].f);
  const [i,j]=orden,p=s.pl[i],q=s.pl[j];
  return q&&p.lan===q.lan&&p.f===q.f?null:i;
}
function puestos(s){
  const a=datos(s);if(!a)return;
  const i=primerLugar(s);
  if(i!=null&&i!==a.lider){
    if(a.lider!=null){
      tension(s,i,a.lider);
      a.cambio={i,j:a.lider,r:Math.min(s.round,s.rounds)};
    }
    a.lider=i;
  }
  if(carrera(s)&&!s.st?.temaTV&&s.pl.some(p=>p.lan>=5))G.FZ_VERBENA?.abrir(s);
}
function ayuda(s,i){
  const a=datos(s),p=s.pl[i];
  if(!a||!p||a.auxilio&(1<<i)||carrera(s)||s.round*2<s.rounds||s.round>s.rounds)return 0;
  // Una vez por partida, sin alterar el resultado del dado ni crear sellos.
  return s.pl.every(q=>q===p||q.lan>p.lan||q.lan===p.lan&&q.f>=p.f+10)&&
    s.pl.some(q=>q.lan>p.lan||q.f>=p.f+15)?2:0;
}
function azul(s,i,n){
  const extra=n===1?ayuda(s,i):0;
  if(extra){
    datos(s).auxilio|=1<<i;
    reaccion(s,i,'remonta');
    G.FZ_OIDO?.ovacion?.('remontada',.7);
  }
  return n+extra;
}
const pista=(s,i)=>ayuda(s,i)?'<small>'+L('Azul normal · +2 extra una vez para remontar','Regular blue · one-time +2 comeback bonus')+'</small>':'';
function reaccion(s,i,t,j){
  const p=s.pl[i],u=p?.obj?.userData;if(!u)return;
  const r=s.album?.relato?.racha?.[i]||0,vence=t==='gana'||t==='sello'||t==='remonta';
  const pena=t==='pierde'||t==='corto',reto=t==='reto';
  const cara=vence?(r>1?'win':'happy'):pena?(p.c?.pj==='neko'?'angry':'sad'):reto?'focus':'wow';
  const rival=s.pl[j]?.obj?.position,origen=p.obj.position;
  const lado=rival&&origen?Math.sign(rival.x-origen.x||rival.z-origen.z):0;
  u.escenaTV={t,edad:0,d:reto?1.35:vence?2.55:2.2,vence,pena,cara,lado,r};
  G.FZ_LATIDOS?.decir(p.obj,t,lado);
  u.expresionMini?.(cara,reto?.8:1.25);
  if(vence&&s.st?.s===s.board&&p.obj.visible&&t==='gana')
    G.FZK?.act?.(p.obj,u.pj==='kabukimaru'?'cheer':r>1?'dance':['wave','cheer','bow'][(s.round+i)%3],1.8);
}
function resultado(s,jugadores,ganan){
  const a=datos(s);
  if(!a||!ganan.length||ganan.length===jugadores.length||jugadores.some(i=>!s.pl[i]))return;
  for(const i of jugadores){
    const v=ganan.includes(i),r=a.racha[i]||0;
    a.racha[i]=v?Math.min(5,Math.max(0,r)+1):Math.max(-5,Math.min(0,r)-1);
  }
  if(jugadores.length===2)tension(s,...jugadores);
  a.ultima={ganan,jugadores,r:s.round};
  s.st.porFestejarTV=true;
}
function marca(t,m,pl,r,eq){
  const s=G._fz?.();
  if(!s||s.test||!s.board||!r||r.cancelado||pl.length<2||t==='a')return;
  const js=pl.map(p=>s.pl.indexOf(p));if(js.includes(-1))return;
  if(t==='e'){
    if(r.win===0||r.win===1)resultado(s,js,eq[r.win].map(i=>js[i]));
  }else if(Array.isArray(r)&&r.length===pl.length){
    const ganan=r.filter((_,n)=>!n||(r.rank?r.rank[n]===0:r.sc&&r.sc[n]===r.sc[0]));
    resultado(s,js,ganan.map(i=>js[i]));
  }
}
function festejo(s){
  const u=s.album?.relato?.ultima;
  if(!u||!s.st.porFestejarTV)return;
  s.st.porFestejarTV=false;
  for(const i of u.jugadores){
    const v=u.ganan.includes(i);
    reaccion(s,i,v?'gana':'pierde',v?u.jugadores.find(j=>!u.ganan.includes(j)):u.ganan[0]);
  }
  G.FZ_VERBENA?.festejo(s,u.ganan[0]);
}
function sello(s,i){
  reaccion(s,i,'sello');
  G.FZ_VERBENA?.festejo(s,i,true);
}
function tirada(s,i,vals,bajo){
  const a=datos(s);if(!a)return;
  if(bajo){
    const n=vals.reduce((a,b)=>a+b,0);
    if(n>0&&n<(a.dado?.n||Infinity))a.dado={i,n,r:s.round};
    reaccion(s,i,'corto');
  }
}
function nivel(s,i){
  const p=s.pl[i];
  return Math.min(2,+(p.sx?.mini1>=1)+ +(p.lan>=1||p.sx?.mini1>=3));
}
function ronda(s){
  if(!datos(s))return;
  puestos(s);
  if(!carrera(s)&&s.round===s.rounds)G.FZ_VERBENA?.abrir(s);
  const par=rival(s);
  if(par){
    reaccion(s,par.i,'reto',par.j);reaccion(s,par.j,'reto',par.i);
  }
}
function escenas(s){
  const b=s.album||{},a=b.relato||{},lista=[];
  const anota=(tipo,e)=>{if(e&&s.pl[e.i])lista.push({...e,tipo})};
  anota('cerca',b.ajustada);
  anota('robo',a.robo);
  anota('subida',b.subida);
  if(b.risa?.tipo==='zorro')anota('zorro',b.risa);
  else anota('dado',a.dado);
  lista.sort((a,b)=>a.r-b.r);
  const i=carrera(s)?s.mec.ganadorDaruma:primerLugar(s);
  if(i!=null)anota(carrera(s)?'daruma':'lider',{i,r:Math.min(s.round,s.rounds),n:s.pl[i].lan,f:s.pl[i].f});
  return lista;
}
async function duelo(s,m,pl,tp){
  if(!s||s.test||tp?.secreto||m?.secreto||pl.length<2||!pl.some(p=>p.kind==='human'))return;
  const a=datos(s),par=rival(s,pl,tp?.teams);
  if(!a||!par||s.round-(a.intro??-3)<3)return;
  if(await G.FZ_BIOMBOS?.ver(s,[{...par,tipo:'reto'}]))a.intro=s.round;
}
async function pelicula(s){
  if(!s||s.test||localStorage.kFzAlbum==='0')return;
  puestos(s);
  const lista=escenas(s);
  if(lista.length)await G.FZ_BIOMBOS?.ver(s,lista);
}
G.FZ_CRONICA_TV={id,datos,robo,puestos,ronda,rival,ayuda,azul,pista,marca,resultado,festejo,reaccion,sello,tirada,nivel,escenas,duelo,pelicula};
})(K.games);

// Las capas expresivas se mezclan con el esqueleto después de muestrear el clip.
// No se modifica la longitud de los huesos ni la posición de la ficha.
(function(G){
'use strict';
const api=G.FZ_CRONICA_TV,lim=x=>Math.max(0,Math.min(1,x));
api.accion=(g,dt,activo)=>{
  const u=g.userData,e=u.escenaTV;
  if(!e)return;
  e.edad+=dt;
  if(e.edad>=e.d||!activo){delete u.escenaTV;return}
  const t=e.edad/e.d,onda=Math.sin(Math.PI*t),eco=Math.sin(t*4*Math.PI)*onda;
  const sam=u.pj==='samurai',gato=u.pj==='neko';
  e.alto=onda*(e.pena?-.135:e.vence?.102:.012)+.028*eco;
  e.inclina=onda*(e.pena?.057:e.vence?-.032:.024)*(e.lado||1);
  e.giro=e.lado*onda*.22+(e.pena&&!sam?.076*eco:0);
  e.cierre=e.pena&&sam?lim((t-.08)*8)*lim((.69-t)*7):0;
  e.pecho=e.pena&&sam?.051*eco:e.vence?.027*eco:-.022*onda;
  e.cola=gato&&e.pena?.83*eco:.22*eco;
  e.oreja=e.pena?-.67*onda:.42*eco;
  e.caraActiva=t<.62?e.cara:e.pena?'focus':e.vence?'smile':undefined;
  if(!e.soplo&&e.pena&&t>.32&&(u.pj==='ryu'||u.pj==='hakuryu')){
    e.soplo=true;
    const s=G._fz?.(),st=s?.st;
    if(!st?.burst||st.s!==s.board||st.ahorro||st.rescate||st.render2||st.lk?.bajoPresion?.())return e;
    const h=u.h||1.3,v=g.position.clone();
    if(u.flyer&&u.retrato)u.retrato(v.clone(),v.clone(),v);
    else {v.set(0,h*.68,h*.38);g.localToWorld(v);}
    st.burst(v,['#fff7b1','#ffa039','#f6451c'],7,{size:.18,life:420,spd:.72,g:-1.7});
    G.FZ_FINAL?.snd?.whoosh?.(0,.17);
  }
  return e;
};
api.aplaudir=(m,H)=>{
  const manos=[];
  for(const lado of ['Left','Right']){
    const brazo=m.getObjectByName(lado+'Arm'),codo=m.getObjectByName(lado+'ForeArm'),mano=m.getObjectByName(lado+'Hand');
    if(!brazo||!codo||!mano)return;
    manos.push({brazo,codo,mano,signo:lado==='Left'?1:-1});
  }
  const a=new H.Vector3(),b=a.clone(),d=a.clone(),centro=a.clone(),objetivo=a.clone(),dir=a.clone(),origen=a.clone(),destino=a.clone();
  const q=new H.Quaternion(),inv=q.clone();
  function girar(bone,de,a,meta,k){
    bone.parent.getWorldQuaternion(inv).invert();
    origen.subVectors(a,de).applyQuaternion(inv).normalize();
    destino.subVectors(meta,de).applyQuaternion(inv).normalize();
    q.setFromUnitVectors(origen,destino).multiply(bone.quaternion);
    bone.quaternion.slerp(q,k);
  }
  return t=>{
    if(!(t>0&&t<1.86))return;
    const k=lim(t*4)*lim((1.86-t)*4);
    manos[0].brazo.getWorldPosition(a);manos[1].brazo.getWorldPosition(b);
    const ancho=a.distanceTo(b);
    if(ancho<.01)return;
    centro.lerpVectors(a,b,.5);
    dir.subVectors(a,b).normalize();
    const espacio=ancho*(.092+.31*(.5+.5*Math.cos(t*17)));
    for(const {brazo,codo,mano,signo} of manos){
      brazo.getWorldPosition(a);codo.getWorldPosition(b);mano.getWorldPosition(d);
      const l=a.distanceTo(b),r=b.distanceTo(d);
      if(l<.001||r<.001)continue;
      objetivo.copy(centro).addScaledVector(dir,signo*espacio);
      objetivo.y-=.46*ancho;
      objetivo.x-=dir.z*ancho*.77;objetivo.z+=dir.x*ancho*.77;
      const z=Math.max(Math.abs(l-r)+.001,Math.min(l+r-.001,a.distanceTo(objetivo)));
      const x=(l*l+z*z-r*r)/(2*z),y=Math.sqrt(Math.max(0,l*l-x*x));
      const eje=origen.subVectors(objetivo,a).normalize();
      destino.copy(dir).multiplyScalar(signo);destino.y-=1.4;
      destino.addScaledVector(eje,-destino.dot(eje)).normalize();
      d.copy(a).addScaledVector(eje,x).addScaledVector(destino,y);
      girar(brazo,a,b,d,k);
      codo.getWorldPosition(b);mano.getWorldPosition(d);girar(codo,b,d,objetivo,k);
    }
  };
};
api.mascota=(m,p,t,v,lado,par,nivel)=>{
  if(!m)return;
  const e=p.userData.escenaTV;
  const siesta=!e&&!par&&v<.06?lim(3*(Math.sin(.52*t)-.65)):0;
  const pulso=e?Math.sin(Math.PI*e.edad/e.d):0;
  const eco=par?.16*Math.sin(5*t):0;
  m.cabeza.rotation.x+=.35*siesta+(e?.pena?.18:0)*pulso;
  m.cabeza.rotation.y+=lado*((e?.pena?.54:.14)*pulso+eco);
  m.cabeza.rotation.z+=(e?.inclina||0)*1.7-.21*siesta;
  m.ojos.scale.y*=1-.97*siesta;
  m.rabo.rotation.z+=eco+(e?.vence?.52* Math.sin(12*t)*pulso:0);
  for(let j=0;j<2;j++){
    const d=j*2-1;
    m.orejas[j].rotation.z+=d*(.26*siesta+(e?.pena?.44:0)*pulso);
    m.alas[j].rotation.z+=d*(nivel*.05+(e?.vence?.43:0)*pulso+eco);
  }
};
})(K.games);

(function(G){
'use strict';
const C=G.FZ_CRONICA_TV;
C.podio=(s,i)=>{
  const a=s.album?.relato,p=s.pl[i],j=s.pl.findIndex((q,k)=>k!==i&&q.lan===p.lan&&q.f===p.f);
  if(j>=0)return {gesto:'wave',voz:'alianza'};
  const remonta=a?.cambio?.i===i&&a.cambio.r>=s.rounds-1;
  const serie=a?.racha?.[i]>=2;
  const templo=p.c?.pj==='samurai'||p.c?.pj==='monje'||p.c?.pj==='buda';
  if(s.mec?.ganadorDaruma===i)return {gesto:'bow',voz:'alivio'};
  if(remonta)return {gesto:templo?'bow':p.obj?.userData.flyer?'cheer':'jump',voz:'alivio'};
  if(serie)return {gesto:templo?'cheer':'dance',voz:'risa'};
};
// La malla ya coloca las manos por captura. Desplazar sólo la zona de impacto
// hacia los nudillos sin arrastrar al actor ni sesgar el resultado de la tirada.
C.puno=(g,H,die)=>{
  const u=g.userData;
  if(!u.nudillosTV){
    const izq=g.getObjectByName('LeftHand'),der=g.getObjectByName('RightHand');
    u.nudillosTV={izq,der,a:new H.Vector3(),b:new H.Vector3(),v:new H.Vector3()};
  }
  const {izq,der,a,b,v}=u.nudillosTV;
  if(izq&&der){
    izq.getWorldPosition(a);der.getWorldPosition(b);
    if(b.y>a.y)a.copy(b);
  }else if(u.flyer&&u.retrato)u.retrato(v,b,a);
  else return;
  const arriba=a;
  const p=die.position;
  v.set(p.x+Math.max(-.39,Math.min(.39,arriba.x-p.x)),p.y-.54,p.z+Math.max(-.39,Math.min(.39,arriba.z-p.z)));
  return v;
};
})(K.games);
