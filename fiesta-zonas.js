// Los cinco mundos pequeños comparten los turnos, el dado y el reloj de Fiesta.
// La cámara y las mallas viven un turno. El recorrido y el paisaje viven en mec.
(() => {
'use strict';
const G=K.games;
const lugares={
  nara:{cielo:['#51b5fa','#b7f4ee','#fff1ac'],niebla:0xdbefbc,piso:0x83b953,
    etapas:['Los helechos del ciervo','El estanque de los nenúfares','La campanilla del bosque']},
  yasaka:{cielo:['#212048','#ff955c','#f7b65d'],niebla:0xae5861,piso:0x903339,
    etapas:['La sombra del león','El escenario giratorio','El último acto']},
  katsuoji:{cielo:['#443f87','#fda899','#ffe3a1'],niebla:0xffbf96,piso:0x943551,
    etapas:['La calle de los pinceles','La plaza de los deseos','El gran daruma']},
  kasuga:{cielo:['#130f35','#354ea0','#a8a7e5'],niebla:0x425183,piso:0x134d72,
    etapas:['Las luces del río','El puente de las estrellas','La orilla de la luna']},
  zojoji:{cielo:['#5064b2','#ffcec9','#fffaf6'],niebla:0xf8ddd9,piso:0xc0d4fa,
    etapas:['El primer copo','El jardín de los jizō','La carpa de las bufandas']}
};
const ocupados=new WeakSet();
const vivo=S=>!S.st?.dead&&(!G._fz||G._fz()===S);
function iniciar(S){
  const b=S.mec.secretos,id=G.FZ_BOARDS[S.bi].id;
  if(!lugares[id]||!G.FZ_BOSQUES?.[id]||!S.st?.newScene||b.total<2)return false;
  try{if(localStorage.kFzZonas==='0')return false;}catch{}
  b.zona={id,pos:S.pl.map(()=>0),cobrado:S.pl.map(()=>0)};
  return true;
}
function activo(S){
  const b=S?.mec?.secretos;
  return !!(b?.zona&&!b.cerrado&&S.round>=b.desde&&S.round<b.desde+b.total);
}
function contexto(S,i,n){
  const b=S.mec.secretos,{total,d,zona:z}=b,r=S.round-b.desde;
  return {S,i,p:S.pl[i],d,r,total,n,z,prev:b.prev[i]||1,ultimo:r===total-1};
}
// Dos rutas por etapa. Las paradas doradas de los dos primeros tramos
// conservan la ventaja de avanzar. El último salto es siempre de llegada.
function rutas(c){
  const {S,p,i,d,r,n,prev,ultimo,z}=c,id=z.id;
  const desde=z.pos[i],meta=4*(r+1);
  const doble=ultimo&&p.items.length<3&&S.round<S.rounds&&G.FZ_ITEMS?.dado2;
  const rapido=n>=4,eco=(prev%2===0)!==!!d.giro;
  // Cada viaje ofrece hasta ocho fichas. En la última etapa se puede
  // elegir progreso (doble), o liquidez (fichas) y, si se ha reunido
  // bastante, una protección. El inventario lleno nunca anula la elección.
  const opciones=[];
  const ganado=z.cobrado?.[i]||0;
  const hayVuelta=ultimo&&S.round<S.rounds;
  const rezagado=ultimo&&S.pl.some(q=>q.lan>p.lan);
  const falta=rezagado?G.FZ_ECONOMIA?.ayuda?.(S,i,6)||0:0;
  function ruta(nombre,modo,fichas,accion,detalle=''){
    const vel=modo===0, avance=id==='zojoji'&&d.impulso[i]?1:0;
    // Los ritmos nunca empatan antes de la meta. El atajo deja una losa
    // de ventaja al menos, incluso si llegaste adelantado del turno anterior.
    const base=meta-1+Number(rapido);
    const pos=ultimo?12:base+Number(vel);
    const objeto=ultimo&&vel&&doble?'dado2':null;
    // La ventaja del turno anterior sobrevive al cambio de tramo.
    const ventaja=+(desde===4*r+1);
    const bonus=ventaja+avance+(ultimo?Number(rapido):+(pos>meta));
    const bruto=fichas+bonus;
    const recolectado=id==='kasuga'?d.faroles[i]>=2:id==='nara'?d.viajeros[i].gotas>=4:bruto>=5;
    const defensa=hayVuelta&&!vel&&!p.abrigoRuta&&recolectado;
    const impulso=hayVuelta&&vel&&!objeto&&!p.impulsoRuta;
    const limite=ultimo?(objeto?2:impulso?4:6):3;
    const efectivo=Math.min(bruto,limite);
    const ayuda=vel?0:Math.min(2,Math.max(0,falta-efectivo));
    const paga=Math.max(0,Math.min(8-ganado,efectivo+ayuda));
    const premio=[defensa?'Protege de una roja':'',impulso?'+2 al dado normal':'',objeto?'Dado doble':'',paga?'+'+paga+(paga===1?' ficha':' fichas'):'',detalle].filter(Boolean).join(' · ');
    opciones.push({nombre,pos,paga,objeto,premio,accion,defensa,impulso});
  }
  const fin=doble?0:4;
  switch(id){
    case 'nara':{
      const gotas=d.viajeros[i].gotas;
      ruta(ultimo?'Tocar la campana':'Saltar sobre la hoja',0,ultimo?fin+gotas:1,'hoja');
      ruta(ultimo?'Regar la flor':'Recoger rocío',1,ultimo?3+gotas:0,'gota',ultimo?'':'+2 gotas');
      break;
    }
    case 'yasaka':
      for(let a=0;a<2;a++){
        const avanza=!!a===eco;
        ruta(a?'Girar el teatro':'Seguir la sombra',+!avanza,avanza?(ultimo?fin:1):(ultimo?4:2)+(prev>=5?1:0),a?'gira':'sombra');
      }
      break;
    case 'katsuoji':{
      const quedan=7-d.caras,ojos=Math.min(quedan,rapido||S.pl.length===2?2:1);
      ruta(quedan?'Pintar un ojo':'Tocar el tambor',0,ultimo?fin:1,'pincel',quedan?'+1 ojo':'');
      ruta(quedan?'Pedir un deseo':'Abrir el cofre',1,ultimo?(quedan<=ojos?6:4):2,'deseo',quedan?'+'+ojos+(ojos===1?' ojo':' ojos'):'');
      break;
    }
    case 'kasuga':
      ruta(ultimo?'Cruzar la luna':'Seguir las estrellas',0,ultimo?fin:2,'estrella');
      ruta(ultimo?'Soltar los faroles':'Encender un farol',1,ultimo?3+d.faroles[i]:0,'luz',ultimo?'':'+1 farol');
      break;
    case 'zojoji':
      ruta(ultimo?'Subir a la carpa':'Tomar el trineo',0,ultimo?fin+d.entregas[i]:1,'trineo');
      ruta('Entregar bufanda',1,ultimo?4+d.entregas[i]:1,'abrigo',ultimo?'':'Impulso +1');
      break;
  }
  return opciones;
}
function pista({d,z,i,prev,ultimo}){
  switch(z.id){
    case 'nara':return 'Rocío · '+d.viajeros[i].gotas+' gotas'+(ultimo?'':' para la flor final');
    case 'katsuoji':return d.caras===7?'¡Aldea despierta!':'Despertad la aldea · '+d.caras+' de 7 ojos';
    case 'yasaka':return 'Eco del dado · '+prev+' · '+(d.giro?'Teatro invertido':'Teatro de frente');
    case 'kasuga':return 'Faroles encendidos · '+d.faroles[i]+(ultimo?'':' · Alumbran la salida');
    case 'zojoji':return 'Bufandas · '+d.escamas.length+(d.impulso[i]?' · Impulso +1':' · Ayuda a los jizō');
  }
}
function resolver(A,c,x){
  const {S,z,p,d,i,n}=c,b=S.mec.secretos;
  if(!x||b.hecho[i]===S.round||!activo(S))return false;
  b.hecho[i]=S.round;b.prev[i]=n;z.pos[i]=x.pos;
  switch(z.id){
    case 'nara':d.viajeros[i].pos=x.pos;if(x.accion==='gota'&&!c.ultimo)d.viajeros[i].gotas+=2;break;
    case 'kasuga':if(x.accion==='luz'&&!c.ultimo)d.faroles[i]++;break;
    case 'yasaka':if(x.accion==='gira')d.giro=!d.giro;break;
    case 'katsuoji':d.caras=Math.min(7,d.caras+(x.accion==='deseo'&&(n>=4||S.pl.length===2)?2:1));break;
    case 'zojoji':
      d.impulso[i]=x.accion==='abrigo';
      if(d.impulso[i]){d.escamas.push(i);d.entregas[i]++;}
      break;
  }
  if(x.objeto)p.items.push(x.objeto);
  if(x.impulso)p.impulsoRuta=true;
  if(x.defensa)p.abrigoRuta=true;
  z.cobrado||=S.pl.map(()=>0);
  z.cobrado[i]+=x.paga;
  if(x.paga)A.addF(i,x.paga);
  A.hud();
  return true;
}
function preparar({s,T,pts,id}){
  const piso=new T.Mesh(new T.PlaneGeometry(76,76),new T.MeshStandardMaterial({color:lugares[id].piso}));
  piso.rotation.x=-Math.PI/2;piso.position.y=id==='kasuga'?-.70:0;
  piso.receiveShadow=true;s.add(piso);
  // Un atlas de esmalte para las trece losas, con filetes, marcas de rumbo
  // y numerales orientados al jugador. Sin trece texturas o luces distintas.
  const lienzo=document.createElement('canvas');lienzo.width=lienzo.height=512;
  const g=lienzo.getContext('2d'),datos=[],uv=[],norm=[],indices=[];
  const atlas=new T.CanvasTexture(lienzo);
  atlas.colorSpace=T.SRGBColorSpace;
  const molde=new T.CylinderGeometry(.78,.75,.15,40),a=molde.attributes;
  const arco=(r,col,w)=>{g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle=col;g.lineWidth=w;g.stroke();};
  pts.forEach((p,j)=>{
    const x=j%4,y=j>>2,dorado=j===12||j===5||j===9;
    g.save();g.translate(x*128+64,y*128+64);
    const grad=g.createLinearGradient(0,-64,0,64);
    grad.addColorStop(0,dorado?'#ffef9b':'#81f6fe');grad.addColorStop(1,dorado?'#ed8414':'#1962bd');
    g.fillStyle=grad;g.fillRect(-64,-64,128,128);
    arco(60,'#703123',9);arco(56,'#ffe798',6);arco(47,'#fff8d0',2);
    g.font='900 65px sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=8;
    const texto=j?String(j):'';
    g.strokeStyle=dorado?'#96491c':'#123970';g.strokeText(texto,0,23);g.fillStyle='#fffde4';g.fillText(texto,0,23);
    g.restore();
    const base=datos.length/3;
    for(let h=0;h<a.position.count;h++){
      const dx=a.position.getX(h),dz=a.position.getZ(h);
      datos.push(p.x+dx,p.y-.075+a.position.getY(h),p.z+dz);
      norm.push(a.normal.getX(h),a.normal.getY(h),a.normal.getZ(h));
      uv.push((x+.5+dx*.62)/4,1-(y+.5+dz*.62)/4);
    }
    for(const k of molde.index.array)indices.push(base+k);
  });
  molde.dispose();
  const geo=new T.BufferGeometry();
  for(const [nombre,valor,n] of [['position',datos,3],['normal',norm,3],['uv',uv,2]])geo.setAttribute(nombre,new T.Float32BufferAttribute(valor,n));
  geo.setIndex(indices);
  const fichas=new T.Mesh(geo,new T.MeshStandardMaterial({map:atlas,roughness:.65}));
  fichas.receiveShadow=true;s.add(fichas);
  const lazo=new T.InstancedMesh(new T.BoxGeometry(1,.04,.43),new T.MeshStandardMaterial({color:0xe5b567}),12);
  const pieza=new T.Object3D();
  pts.slice(1).forEach((q,j)=>{
    const p=pts[j];pieza.position.lerpVectors(p,q,.5);pieza.position.y=.046;
    pieza.rotation.y=-Math.atan2(q.z-p.z,q.x-p.x);pieza.scale.x=p.distanceTo(q);pieza.updateMatrix();
    lazo.setMatrixAt(j,pieza.matrix);
  });
  s.add(lazo);return piso;
}
const suave=u=>u*u*(3-2*u);
function abrir(A,c){
  const {S,p,i,z}=c,{st,board}=S,T=window.THREE,o=p.obj,id=z.id;
  if(!o||!T||!st.host||st.s!==board||!G.FZ_BOSQUES?.[id])return;
  if(localStorage.kFzZonas==='0')return;
  const ov=st.host.closest('#fzov'),quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kFzCam==='0';
  const previo={pos:o.position.clone(),rot:o.quaternion.clone(),padre:o.parent,ver:o.visible,
    orb:st.orbOn,mons:st.mons,dof:st.dofOff,last:st._last,cam:st.camP.clone(),dest:st.camT.clone(),at:st.camAt.clone()};
  const pts=Array.from({length:13},(_,j)=>{const x=-11+22*j/12;return new T.Vector3(x,.15,1.6*Math.cos(x*.58));});
  // Después del primer rocío los ciervos doblan la hierba hacia el
  // estanque. Las doce posiciones lógicas no se renumeran. Mover las
  // coordenadas antes de hornear las losas mantiene unido el camino.
  if(id==='nara')G.FZ_BOSQUES.nara.sendero?.(pts,c);
  const marco=document.createElement('div');
  marco.className='ar-ov fzz';
  marco.innerHTML='<div class="fzz-titulo"><small></small><b></b><span></span></div><div class="fzz-pie"><strong></strong><div></div></div>';
  const [arriba,pie]=marco.children,[pasos,titulo,via]=arriba.children,[mensaje,botones]=pie.children;
  const lugar=lugares[id],teatro=id==='yasaka'||id==='katsuoji';
  titulo.textContent=lugar.etapas[c.ultimo?2:c.r];mensaje.textContent=pista(c);
  let t=0,op=-1,hasta=z.pos[i],cerrado=false,fin,s,arte,dado=false;
  function mostrar(j){
    pasos.textContent=p.name+'  ·  Turno '+(c.r+1)+' de '+c.total;
    via.textContent=G.FZ_SECRETOS_MAPAS[id].titulo+'  ·  '+j+'/12';
  }
  function cam(pos,at){
    st.camP.copy(pos);st.camT.copy(pos);st.camAt.copy(at);st._cp?.copy(pos);st._la?.copy(at);st._lift=0;
  }
  const ojo=new T.Vector3(),centro=new T.Vector3();
  function vista(h){
    const x=-11+22*h/12,ang=st.cam.aspect;
    const borde=ang<.8?10.8:Math.max(5.6,11-(ang-.55)*4.4);
    const margen=ang<.8?(id==='nara'?-.52+1.89*suave(Math.max(0,Math.min(1,(Math.abs(x)-5)/4))):1.37):1.45;
    const cx=Math.min(borde,Math.max(-borde,x+margen*(x<-5?1:x>5?-1:-x/5)));
    const alto=teatro||id==='kasuga';
    const y=alto?(ang<.8?1.8:2.48):id==='nara'?1.46:1.72;
    cam(ojo.set(cx,6.6,alto?(ang<.8?12.5:14.4):11.5),centro.set(cx,y,0));
  }
  function reloj(_,dt){
    if(cerrado||st.s!==s)return;
    if(!quieto)t+=Math.min(.07,dt||0);
    arte.animar(t,hasta/12,op,c,!dado);
    if(!dado)vista(hasta);
  }
  function cerrar(){
    if(cerrado)return;
    cerrado=true;fin?.(-1);
    marco.remove();ov.classList.remove('fz-en-zona');
    const j=st.upd.indexOf(reloj);if(j>=0)st.upd.splice(j,1);
    if(st.finZona===cerrar)delete st.finZona;
    if(s&&o.parent===s){
      previo.padre?.add(o);o.position.copy(previo.pos);o.quaternion.copy(previo.rot);o.visible=previo.ver;
    }
    if(!st.dead&&st.s===s){
      st.setScene(board);st.mons=previo.mons;st.orbOn=previo.orb;st.dofOff=previo.dof;st._last=previo.last;
      cam(previo.cam,previo.at);st.camT.copy(previo.dest);
    }
    arte?.cerrar?.();
  }
  async function elegir(lista,auto){
    // Volver del primer plano del dado sin un corte de cámara.
    const desde=st.camP.clone(),mirada=st.camAt.clone();
    vista(hasta);
    await st.tween(quieto?120:550,k=>cam(st.camP.lerpVectors(desde,ojo,k),st.camAt.lerpVectors(mirada,centro,k)));
    if(cerrado)return -1;
    dado=false;marco.hidden=false;arriba.hidden=false;pie.hidden=false;vista(hasta);
    mensaje.textContent='Dado '+c.n+'  ·  '+pista(c);
    const humano=A.human(i);
    const promesa=new Promise(res=>{fin=res;});
    lista.forEach((x,k)=>{
      const b=document.createElement('button');b.type='button';b.disabled=!humano;
      b.innerHTML='<b></b><small></small>';
      b.firstChild.textContent=x.nombre;b.lastChild.textContent='Casilla '+x.pos+' · '+x.premio;
      if(!humano&&auto===k)b.className='fzz-cpu';
      b.onclick=()=>{if(!window.kPause?.paused&&!b.disabled)fin?.(k);};
      botones.appendChild(b);
    });
    if(!humano){await A.sleep(1040);fin?.(auto);}
    const a=await promesa;fin=null;botones.replaceChildren();return a;
  }
  async function andar(a,x){
    op=a;mensaje.textContent=x.nombre+'  ·  '+x.premio;
    const inicio=hasta,saltos=x.pos-inicio;
    let ant=inicio;
    A.act(o,'run',.32*saltos);
    await st.tween(quieto?saltos*165:350*saltos+260,k=>{
      if(cerrado)return;
      const u=Math.min(1,Math.max(0,(k-.04)/.90))*saltos;
      const j=Math.min(saltos-1,Math.floor(u)),v=u-j;
      const p0=pts[inicio+j],p1=pts[inicio+j+1];
      o.position.lerpVectors(p0,p1,suave(v));
      if(!quieto)o.position.y+=.49*4*v*(1-v);
      const ang=Math.atan2(p1.x-p0.x,p1.z-p0.z);
      const pa=pts[inicio+Math.max(0,j-1)],prev=j?Math.atan2(p0.x-pa.x,p0.z-pa.z):ang;
      o.rotation.y=(prev+(ang-prev)*suave(Math.min(1,v*2)))*suave(Math.min(1,k*7))*suave(Math.min(1,(1-k)*7));
      hasta=inicio+saltos*(.42*suave(k)+.58*k);
      if(Math.floor(u)+inicio>ant){
        ant=Math.floor(u)+inicio;mostrar(ant);
        G.FZK?.tone?.(360+ant*36,0,.13,'sine',.045,475+ant*38);
      }
    },k=>k);
    if(cerrado)return;
    hasta=x.pos;o.rotation.y=0;o.position.copy(pts[hasta]);
    A.act(o,c.ultimo?'cheer':'wave',1.42);
    if(!quieto&&!st.ahorro)st.burst(o.position.clone().add(new T.Vector3(0,1,0)),['#ffdc65','#fffbe4','#71e4cd'],16,{life:900,size:.28,spd:2.1,g:2});
    mensaje.textContent=(c.ultimo?'De vuelta al tablero':'Seguimos aquí el próximo turno')+'  ·  '+x.premio;
    await A.sleep(c.ultimo?2030:1390);
  }
  try{
    const ligero=!!(st.ahorro||st.rescate||quieto);
    s=st.newScene(...lugar.cielo,false);st.setScene(s);st.orbOn=false;st.dofOff=true;st.finZona=cerrar;
    s.fog=new T.Fog(lugar.niebla,15,38);
    const piso=preparar({s,T,pts,id});
    arte=G.FZ_BOSQUES[id]({s,T,pts,ligero,st,piso});
    s.add(o);o.visible=true;o.position.copy(pts[hasta]);o.rotation.set(0,0,0);
    mostrar(hasta);st.upd.push(reloj);reloj(0,0);
    ov.classList.add('fz-en-zona');document.body.append(marco);
    return {cerrar,elegir,andar,tirar(){
      dado=true;arriba.hidden=true;pie.hidden=true;marco.hidden=true;
    }};
  }catch(e){cerrar();throw e;}
}
async function turno(A,i){
  const {S}=A,b=S.mec.secretos;
  if(!activo(S)||!vivo(S)||b.hecho[i]===S.round||ocupados.has(S))return;
  ocupados.add(S);
  const c=contexto(S,i,1);
  let escena,velo;
  async function fundir(alEntrar){
    if(!velo||!vivo(S))return;
    await S.st.tween(alEntrar?214:326,k=>{velo.style.opacity=alEntrar?k:1-k;});
  }
  try{
    if(S.st.host?.append&&S.st.tween){
      velo=document.createElement('div');velo.className='fzz-velo';S.st.host.append(velo);
      await fundir(true);
      if(!vivo(S))return;
    }
    try{escena=abrir(A,c);}catch(e){console.warn('Paisaje de Fiesta',e);}
    await fundir(false);
    if(!vivo(S))return;
    if(escena){
      await A.sleep(c.r?960:2020);
      if(!vivo(S))return;
      escena.tirar();
    }
    if(c.p.obj){
      const tiro=await A.rollDice(i,1);
      if(!vivo(S)||!tiro)return;
      const u=tiro.num?.userData;
      await u?.off?.();
      if(u?.dice){const resto=u.dice;u.dice=null;await A.diceAway(resto);}
      c.n=tiro.n;
    }else c.n=1+Math.floor(Math.random()*6);
    if(!vivo(S))return;
    const lista=rutas(c);
    const valor=x=>{
      // Incluye el valor de lo cosechado aunque se cobre en la última ronda.
      const futuro=({gota:2,luz:1,abrigo:1,deseo:1})[x.accion]||0;
      return x.paga+(x.objeto?4:x.defensa||x.impulso?2:0)+.65*x.pos+(c.ultimo?0:futuro);
    };
    const auto=valor(lista[0])===valor(lista[1])?(i+c.r)%2:+(valor(lista[1])>valor(lista[0]));
    const op=escena?await escena.elegir(lista,auto):A.human(i)?await A.ask('<h3>'+pista(c)+'</h3>',lista.map(x=>x.nombre+' · '+x.premio)):auto;
    if(vivo(S)&&resolver(A,c,lista[op])){
      if(escena)await escena.andar(op,lista[op]);
      else await A.banner('<b>'+lista[op].premio+'</b>',1500,'nb');
    }
  }finally{
    try{
      if(escena)await fundir(true);
      escena?.cerrar();S.fastCpu=false;
      if(vivo(S))A.hud();
      if(escena)await fundir(false);
    }finally{velo?.remove();ocupados.delete(S);}
  }
}
G.FZ_ZONAS={iniciar,activo,turno};
})();
