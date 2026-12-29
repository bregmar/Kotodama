// Fiesta · aventuras que cambian la partida sin consumir una estrella.
// El tablero presta su ficha y renderer a una escena efímera de FZ_VIAJES.
// Solo los datos de la elección y la ronda viajan en la partida guardada.
(() => {
'use strict';
const G=K.games, B=()=>G.FZ_FX2.B(), {sin,cos,PI}=Math;
const lerp=(a,b,u)=>a+(b-a)*u;
const fase=(a,b,t)=>{ const u=Math.max(0,Math.min(1,(t-a)/(b-a))); return u*u*(3-2*u); };
const poner=(g,o,x=0,y=0,z=0,k=1)=>{ g.add(o);o.position.set(x,y,z);o.scale.setScalar(k);return o; };
const oro=0xffbf49, crema=0xffecb0, vino=0x742343, noche=0x162243, jade=0x147676;
const caminos=new WeakMap();
const mapa=S=>G.FZ_BOARDS[S.bi]?.id;
const pistas={
  ginkakuji:'En el mercado flotante, busca el amuleto de viento entre las barcas.',
  kasuga:'En el mercado flotante, las luciérnagas guardan un amuleto contra las casillas rojas.',
  kinkakuji:'Con tres casillas azules entre todos reunís tres carpas de oro. ¡Mirad el lago!',
  chureito:'Elige un puente de pétalos en el Fuji. ¡Una ballena vuela sobre las nubes!',
  shibuya:'Recuerda el dibujo del billete. Si ves un gato en el tren, síguelo hasta su barrio.'
};
const activo=()=>localStorage.kFzPasajes!=='0' && localStorage.kFzViajes!=='0' && localStorage.kFzMec!=='0';
const valido=S=>!S.st.dead && G._fz()===S;
const calma=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||localStorage.kFzCam==='0'||localStorage.kCine==='0';
const nombrePuente=['Cascada','Pagoda','Lago'];
// Los tres atajos salvan tres movimientos. Los extremos son casillas del
// circuito exterior de Chūreitō, nunca se añade un vértice invisible.
const extremos=[[2,6],[14,18],[19,23]];
function abrir(S,n){
  const datos=S.mec?.pasajes;
  if(datos?.id!=='floracion'||!Number.isInteger(datos.ronda)||![0,1,2].includes(datos.op))return -1;
  const edad=n-datos.ronda;
  // Las partidas anteriores conservan sus cuatro rondas y orden de apertura.
  if(edad<0)return -1;
  const paso=Math.floor(edad/2);
  if(!datos.itinerario?.puentes)return paso>1?-1:paso?1-datos.op:datos.op;
  return paso>2?-1:datos.itinerario.puentes[paso];
}
function puente(S,origen,meta){
  const a=S.pts[origen],b=S.pts[meta],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);
  const T=window.THREE;
  const raiz=new T.Group(), suelo=B(), guias=[B(),B()];
  raiz.name='Sendero de sakura';
  raiz.rotation.y=Math.atan2(dx,dz);
  raiz.position.set(a.x,0,a.z);
  let balance=0;
  const altura=u=>lerp(a.y,b.y,u)+.3+4.85*sin(PI*u)**1.28+balance;
  const borde=.93/L;
  const paleta=origen===19?[0x33acb1,0x8ff4d7]:origen===2?[0x5789df,0x96e6ff]:[0xf4904d,0xffcb75];
  for(let i=0;i<28;i++){
    const u=lerp(borde,1-borde,i/28),v=lerp(borde,1-borde,(i+1)/28);
    const z=(u+v)*L/2,h=(altura(u)+altura(v))/2;
    const largo=Math.hypot((v-u)*L,altura(v)-altura(u)),pendiente=-Math.atan2(altura(v)-altura(u),(v-u)*L);
    suelo.add('box',0,h-.167,z,1.91,.24,largo+.04,vino,0,pendiente)
      .add('box',0,h-.048,z,1.88,.105,largo-.007,paleta[i%2],0,pendiente);
    for(const d of [-1,1]){
      suelo.seg([d*.9,altura(u)+.045,u*L],[d*.9,altura(v)+.045,v*L],.066,.06,oro);
      if(i%4===1){
        flor(suelo,d*.99,h+.11,z,.29);
        for(let j=0;j<2;j++)guias[j].add('box',d*.155,h+.043,z,.135,.033,.525,0xa72462,(j?1:-1)*d*.72,pendiente);
      }
      if(i>4 && i<23 && i%3===1){
        suelo.add('ico1',d*1.19,h-.51,z,1.54,1.05,2.52,d>0?0xf85b93:0xf886b1)
          .add('ico1',d*1.53,h-.32,z,1.11,.83,1.71,0xffc7d5);
      }
    }
  }
  const flechas=guias.map(o=>o.mesh({cast:false}));
  raiz.add(suelo.mesh({cast:false}),...flechas);
  raiz.visible=false;S.board.add(raiz);
  // Se dejan las copas bajo el arco, pero nunca sobre las rampas.
  // El oclusor de las instancias vuelve a mostrarlas al cerrar el paso.
  const cerca=(S.scn?.arboleda||[]).filter(({x,y,z,s})=>{
    const u=((x-a.x)*dx+(z-a.z)*dz)/(L*L);
    return u>0&&u<1&&Math.hypot(x-a.x-dx*u,z-a.z-dz*u)<.94+1.63*s&&y+4.15*s>altura(u);
  });
  const quieto=calma()||localStorage.kFzRutas==='0';
  let retorno=false,abierto=false;
  function mostrar(t){
    const visible=retorno||abierto;
    if(visible!==raiz.visible)for(const p of cerca)p.pasaje=visible;
    raiz.visible=visible;
    if(!raiz.visible)return;
    if(Number.isFinite(t)&&!quieto)raiz.position.y=balance=.16*sin(1.4*t+origen);
    flechas[0].visible=!S.rev;flechas[1].visible=!!S.rev;
  }
  function cambiar(estado){
    for(const [lista,k] of [[S.nodes[origen].nx,meta],[S.prv[meta],origen]]){
      const j=lista.indexOf(k);
      if(estado&&j<0)lista.push(k);
      if(!estado&&j>=0)lista.splice(j,1);
    }
    abierto=estado;mostrar();
  }
  function atravesar(de,aDonde,t,p,salto=0){
    const inicio=aDonde===meta?a:aDonde===origen?b:null;
    if(!inicio||Math.hypot(de.x-inicio.x,de.z-inicio.z)>1.55)return false;
    // Si un remolino desanda un puente caducado se muestra solo la malla.
    retorno=!abierto && t>0 && t<1;mostrar();
    const u=aDonde===meta?t:1-t,w=fase(0,1.23,L*Math.min(t,1-t));
    p.x=lerp(p.x,a.x+dx*u,w);p.z=lerp(p.z,a.z+dz*u,w);
    p.y=lerp(p.y,altura(u)+salto,w);
    const prev=S._wPrev;
    if(t===1&&prev&&Math.hypot(prev.x-de.x,prev.z-de.z)<.01){
      const salida=aDonde===meta?b:a;
      prev.x=lerp(salida.x,de.x,3.45/L);prev.z=lerp(salida.z,de.z,3.45/L);
    }
    return true;
  }
  return {cambiar,mostrar,atravesar};
}
function restaurar(S){
  if(mapa(S)!=='chureito'||S.mec?.pasajes?.id!=='floracion')return;
  G.FZ_SORA?.actualizar(S);
  let v=caminos.get(S);
  if(!v){
    if(!G.FZ_FX2||!extremos.every(par=>par.every(k=>S.pts?.[k]&&S.prv?.[k])))return;
    const anterior=S.bridge;
    v=extremos.map(([a,b])=>puente(S,a,b));caminos.set(S,v);
    S.st.upd.push(t=>v.forEach(p=>p.mostrar(t)));
    S.bridge={turn:(...args)=>anterior?.turn?.(...args),place(...args){
      if(!v.some(p=>p.atravesar(...args)))anterior?.place?.(...args);
    }};
  }
  const k=abrir(S,S.round);
  v.forEach((p,j)=>p.cambiar(k===j));
}
function esPuente(S,a,b){
  const par=extremos[abrir(S,S.round)];
  return !!par && a!==b && par.includes(a)&&par.includes(b);
}
function preparar(S,i){
  const id=mapa(S),p=S.pl[i], semilla=S.mec.rito?.semilla??S.seed??0;
  if((id==='ginkakuji'||id==='kasuga')&&S.round>=Math.max(2,Math.floor(S.rounds*.4)))
    return G.FZ_RUTAS?.mercado(S,i,id);
  if(id==='kinkakuji'&&S.mec.azules>=3){
    const todos=S.pl.every(q=>q.abrigoRuta);
    return {
      id:'espejo',crear:espejo,clave:(semilla>>>0)%6,impulso:S.pl.some(q=>!q.impulsoRuta),
      ficha:['鏡','El lago de las tres carpas','El agua se vuelve un espejo',null,'El pabellón invertido','Un regalo para todos'],
      plan:{texto:'La perla protege a cada jugador de una roja. El cofre reparte 2 fichas por persona.',
        opciones:['Perla · protección','Cofre · 2 fichas'],bloqueos:[todos,false],
        resultados:['Una defensa por persona','Dos fichas por persona'],auto:+(todos||p.f<G.FZ_PRECIO_SELLO(S))}};
  }
  if(id==='chureito'&&S.round>=Math.max(2,Math.floor(S.rounds*.25))){
    const rutas=G.FZ_MAPA?.rutas?.(S,i,p.pos);
    const accesos=extremos.map(par=>rutas?.[par[+!!S.rev]]);
    const cerca=accesos.map((r,j)=>r&&{j,pasos:r.pasos,coste:r.coste}).filter(Boolean)
      .sort((a,b)=>a.pasos-b.pasos||a.coste-b.coste)[0];
    return {
      id:'floracion',accesos,cercano:cerca?.j,crear:floracion,clave:(semilla>>>0)%6,disponibles:S.rounds-S.round+1,
      ficha:['桜','El Fuji está floreciendo','Una ráfaga de pétalos sube hasta la cima',null,'Puentes de sakura','Elige qué camino abrir primero'],
      plan:{texto:'Todos pueden cruzar gratis. El primer puente dura 2 rondas. Después se abre el otro.',
        opciones:['Cascada · al oeste','Pagoda · al este'],bloqueos:[],
        resultados:['Paso de la cascada','Paso de la pagoda'],auto:+(S.nodes[p.pos].x>0)}};
  }
  if(id==='shibuya' && S.round>=Math.max(2,Math.floor(S.rounds*.6))){
    const acierto=semilla%2,billete=acierto?'Billete del sol':'Billete de la luna';
    const destino=semilla%4<2?'Bahía de las medusas':'Puerto de los faroles';
    return {
      id:'nocturno',acierto,viento:S.pl.some(q=>!q.impulsoRuta),luz:S.pl.some(q=>!q.abrigoRuta),medusas:semilla%4<2,clave:((semilla>>>0)+S.round+i)%3,bordado:(1+(semilla>>>4))%3,crear:(_,T,s)=>tren(T,s,acierto,semilla%4),
      ficha:['夜','El último tren de Shibuya',billete,null,'Andén de medianoche','Próxima parada desconocida'],
      plan:{texto:billete+' · '+destino+'. Viaja con tu billete para ganar 2 fichas por persona.',
        opciones:['Vagón de la luna','Vagón del sol'],bloqueos:[],
        resultados:[0,1].map(j=>destino+(acierto===j?' · +2':' · ¡Casi!')),auto:acierto}};
  }
}
async function turno(i,A){
  const S=A.S,id=mapa(S);
  if(!pistas[id]||!S.mec||S.test||!valido(S)||S.st.s!==S.board||S.st.render2||S.st.finTravesia)return;
  try{
    const d=S.mec.pasajes;
    if(d){
      if(d.id==='mercado'&&activo())await G.FZ_RUTAS?.oferta(S,i,A,d);
      if(d.id==='floracion'&&d.aviso!==S.round){
        const k=abrir(S,S.round),previo=abrir(S,S.round-1);d.aviso=S.round;
        if(k!==previo){
          restaurar(S);
          await A.banner(k<0?'<b>El viento se lleva los pétalos</b>':
            '<b>'+nombrePuente[k]+'</b><small>Puente de sakura abierto · 2 rondas</small>',1650,'gold nb');
        }
      }
      return;
    }
    if(!activo()||!G.FZ_VIAJES||!G.FZ_LUZ_VIAJE||S.pl[i].out)return;
    // El turno pertenece siempre al viajero. En familia, que la primera
    // CPU de la ronda no resuelva la aventura antes de que juegue un niño.
    if(!A.human(i)&&S.pl.some((p,k)=>A.human(k)))return;
    const pasaje=preparar(S,i);
    if(!pasaje)return;
    // Una sola pasada por cada señal, incluso si se gira el dispositivo
    // en mitad del viaje. Los efectos cortos respetan el volumen de Fiesta.
    const sonidos={
      mercado:[[.23,u=>u.noise(0,.86,.055,1030)],[.64,u=>u.noise(0,.96,.06,1250)]],
      espejo:[[.28,u=>{u.noise(0,.6,.073,460);u.tone(236,.09,.36,'sine',.05,920);}],
        [.925,u=>u.noise(0,.49,.058,1450)]],
      nocturno:[[.14,u=>u.noise(0,.78,.042,750)],
        [.225,u=>u.noise(0,.52,.037,2040)],
        [.459,u=>{u.noise(0,.58,.045,720);u.tone(63,.08,.53,'sine',.042,112);}],
        [.68,u=>u.noise(0,.73,.046,680)]],
      floracion:[[.174,u=>u.noise(0,.63,.059,1220)],[.379,u=>u.noise(0,.73,.042,2860)],
        [.702,u=>u.noise(0,.67,.044,1790)]]
    }[pasaje.id];
    let siguiente=0;
    pasaje.sonar=(t,u)=>{
      if(!u?.noise||!u.tone)return;
      while(siguiente<sonidos.length&&t>=sonidos[siguiente][0])sonidos[siguiente++][1](u);
    };
    pasaje.elegir=op=>{
      if(!valido(S)||S.mec.pasajes||!Number.isInteger(op)||op<0||op>=pasaje.plan.opciones.length||pasaje.plan.bloqueos[op])return false;
      if(pasaje.comprar&&!pasaje.comprar(op))return false;
      S.mec.pasajes={id:pasaje.id,ronda:S.round,op,aviso:S.round,viajero:i};
      if(pasaje.id==='mercado')S.mec.pasajes.compras={[i]:op};
      if(pasaje.bitacora)S.mec.pasajes.itinerario=pasaje.bitacora;
      if(pasaje.id==='floracion'){
        if(localStorage.kFzHorizonte!=='0'){
          G.FZ_SORA?.abrir(S,i,!!pasaje.bitacora?.ballena?.embarque);
        }
        restaurar(S);
      }
      return true;
    };
    pasaje.volver=(a,op)=>{
      const diario=pasaje.bitacora;
      // Un solo premio por persona. Los gatos cambian las fichas del
      // billete por un don del barrio, que nunca se acumula con otro igual.
      if(diario?.gatos?.premio){
        S.pl.forEach(p=>p[diario.gatos.premio===1?'impulsoRuta':'abrigoRuta']=true);
        a.hud();a.focus(i);return;
      }
      if(pasaje.id==='espejo'&&op===3){
        const maximo=Math.max(...S.pl.map(p=>p.lan));
        S.pl.forEach(p=>p[p.lan<maximo?'impulsoRuta':'abrigoRuta']=true);
      }
      if(pasaje.id==='espejo'&&!op)S.pl.forEach(p=>p.abrigoRuta=true);
      if(pasaje.id==='espejo'&&op===2)S.pl.forEach(p=>p.impulsoRuta=true);
      if((pasaje.id==='espejo'&&op===1)||(pasaje.id==='nocturno'&&op===pasaje.acierto))
        S.pl.forEach((_,j)=>a.addF(j,2));
      if(pasaje.id==='nocturno'&&pasaje.bitacora?.auxilio&&op!==pasaje.acierto)
        S.pl.forEach((_,j)=>a.addF(j,1));
      a.hud();if(!G.FZ_SORA?.activo(S,i))a.focus(i);
    };
    // Una sesión que ya perdió un contexto conserva todas las decisiones
    // sin crear otro paisaje. La ruta sobre el tablero sigue siendo jugable.
    if(S.st.rescate||S.st.ahorro||localStorage.kFzCinePasajes==='0'){
      const plan=pasaje.plan;
      const pista=pasaje.id==='nocturno'&&calma()?'':pasaje.ficha[2]+'. ';
      const op=G.FZ_RUTAS?.ligero&&localStorage.kFzRutas!=='0'?await G.FZ_RUTAS.ligero(pasaje,S,i,A):
        A.human(i)?await A.ask('<h3>'+pasaje.ficha[1]+'</h3><p>'+pista+plan.texto+'</p>',
        plan.opciones,plan.bloqueos,'fz-encuentro fz-viaje-elige'):plan.auto;
      if(!pasaje.elegir(op))return;
      G.FZ_ALBUM?.descubrir?.(S,i,pasaje.id);
      const diario=pasaje.bitacora;
      if(diario?.ballena||diario?.gatos)G.FZ_ALBUM?.descubrir?.(S,i,diario.ballena?'ballena':'gatos');
      pasaje.volver(A,op);
      await A.banner('<b>'+plan.resultados[op]+'</b>',1350,'gold nb');
      return;
    }
    await G.FZ_VIAJES.visitar(i,A,pasaje);
  }catch(e){console.warn('Pasajes del tablero',e);}
}
G.FZ_PASAJES={turno,restaurar,esPuente,preparar,
  carpas:S=>activo()&&mapa(S)==='kinkakuji',
  pista:S=>{
    if(!activo())return;
    const id=mapa(S);
    if((id==='shibuya'||id==='chureito')&&(!G.FZ_HORIZONTE||localStorage.kFzHorizonte==='0'||localStorage.kFzRutas==='0'))
      return id==='shibuya'?'Recuerda el billete del último tren.':'Busca los puentes de pétalos cuando florezca el Fuji.';
    return pistas[id];
  }};

// Dirección de los tres viajes. El motor de estrellas mantiene la duración,
// el giro del aparato, los gestos del muñeco y el reloj de pausa.
function flor(b,x,y,z,r){
  for(let i=0;i<5;i++){
    const a=i*PI*.4;
    b.add('sph',x+sin(a)*r*.58,y,z+cos(a)*r*.58,r*.83,r*.32,r*1.23,i%2?0xffc8d9:0xffeced,a);
  }
  b.add('sph',x,y+r*.16,z,r*.61,r*.32,r*.61,oro);
}
function escena(T,s,noche){
  const a=G.FZ_LUZ_VIAJE(T,s,noche);
  a.grupo=(parent=s,...args)=>poner(parent,new T.Group(),...args);
  a.luna=(x,y,z,r,c)=>{
    a.luz(s,x,y,z,6*r,c,.8);
    return poner(s,new T.Mesh(new T.CircleGeometry(r,32),new T.MeshBasicMaterial({color:c,toneMapped:false})),x,y,z);
  };
  // Cámara más ancha en vertical, más baja en apaisado para mantener la
  // mirada por encima de la elección y por debajo del rótulo.
  a.vista=(cam,x,y,z,tx,ty,tz,fov)=>{
    const estrecho=1-fase(.46,1.2,cam.aspect),ancho=fase(1.5,2.3,cam.aspect);
    cam.fov=fov+estrecho*24;cam.updateProjectionMatrix();
    cam.position.set(x,y,z+estrecho*1.25);
    cam.lookAt(tx,ty-ancho*.33,tz);cam.updateMatrixWorld();
  };
  return a;
}
function sendero(a,grupo,x,y,z,ancho=1.6){
  const base=B();
  base.add('cyl12',0,-.177,0,2.12,.34,2.12,vino)
    .add('cyl12',0,-.086,0,2.15,.073,2.15,oro)
    .add('cyl12',0,-.032,0,1.94,.082,1.94,0xe68b47)
    .add('cyl12',0,.003,0,1.65,.04,1.65,crema);
  a.lote(grupo,base).position.set(x,y,z);
  a.sombra(grupo,x,y+.024,z,ancho,ancho*.79);
}
function castillo(a){
  const {s,lote}=a;
  const b=B(),h=B();
  for(let i=0;i<3;i++){
    const w=[7.2,6.1,4.3][i],d=w*.68,y=[.15,1.97,3.78][i];
    b.add('box',0,y,0,w+.93,.21,d+.89,i===0?0x702c28:oro);
    b.add('box',0,y+.56,0,w,.95,d,i===0?0x73402b:0xd97926);
    for(let j=-2;j<=2;j++){
      const x=j*w*.187;
      b.add('box',x,y+.63,d*.5+.03,w*.175,.96,.15,0x5c2828);
      h.add('box',x,y+.64,d*.5+.102,w*.162,.77,.018,j%2?0xffda65:0xffa535);
      for(let n=-2;n<3;n++)
        b.add('box',x+w*n*.032,y+.64,d*.5+.12,.033,.78,.03,0x9d4323);
      b.add('box',x,y+.6,d*.5+.129,w*.17,.037,.02,vino);
    }
    for(let j=0;j<=10;j++){
      const x=(j/10-.5)*w;
      b.add('cyl',x,y+.69,d*.5+.17,.15,1.32,.15,j%2?0xf79f33:0xffcf65);
      b.add('box',x,y+.32,d*.5+.38,.057,.6,.06,oro);
    }
    for(const k of [.26,.55])b.add('box',0,y+k,d*.5+.38,w+.16,.058,.064,oro);
    b.add('box',0,y+1.19,0,w+.76,.15,d+.76,0xffcc43);
    G.FZ_FX2.roof(b,0,y+1.24,0,w+1.63,d+1.63,i===2?1.28:.95,
      {lift:.39,tile:.355,t1:i===2?1:.6,col:0x47303a,soffit:0x883822,trim:0xffba35});
  }
  b.add('sph',0,6.66,0,.33,.46,.39,crema);
  for(const d of [-1,1])b.add('ico',d*.32,6.84,0,.82,.28,.15,oro,0,0,d*.66);
  const casa=a.grupo(s,0,0,-5);
  lote(casa,b);lote(casa,h,true);
  for(const d of [-1,1]){
    a.luz(casa,d*2.03,2.72,2.37,4.72,0xff7829,.36);
    a.luz(casa,d*3.09,.71,2.75,3.2,oro,.29);
  }
  return casa;
}
function espejo(_,T,s){
  const a=escena(T,s,false),{lote,luz,azar}=a;
  const casa=castillo(a),reflejo=casa.clone();reflejo.scale.y=-1;s.add(reflejo);
  const b=B(),fondo=B();
  for(let i=0;i<77;i++){
    const x=azar()*58-29,z=-13-azar()*10;
    b.add('cone',x,0,z,6,4+azar()*9,6,i%2?0x277474:0x374669);
  }
  for(let i=0;i<153;i++){
    const x=azar()*38-19,z=azar()*14-13;
    const cerca=Math.abs(x)<4&&z>-8;
    fondo.add('ico',x,-9.69,z,2+azar()*3,cerca?2:2+azar()*6,4.2,[0x085578,0x086673,0x024057][i%3]);
    if(!cerca)for(let j=0;j<3;j++)fondo.add('ico',x+j*.61,-8,z,.21,1+4*azar(),.56,j%2?jade:0x299f89,0,0,.23*sin(x+j));
  }
  lote(s,b);lote(s,fondo);
  const agua=poner(s,new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshBasicMaterial({
    color:0x4ec6dc,opacity:.36,transparent:true,side:T.DoubleSide,depthWrite:false})));
  agua.rotation.x=-PI*.5;
  const destellos=B();
  for(let j=0;j<180;j++){
    const x=(azar()-.5)*30;
    destellos.add('box',x,.012,azar()*18-11,.1+azar()*.84,.008,.037,Math.abs(x)<3?crema:0xabfdfa);
  }
  const espuma=lote(s,destellos,true);
  // Ondas variando de fuera hacia dentro cuando el pasajero cruza la superficie.
  const ondas=Array.from({length:4},()=>poner(s,new T.Mesh(new T.RingGeometry(.964,1,42),
    new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,color:crema}))));
  const azul=new T.Color(0x02638b),claro=s.fog.color.clone(),fondoCielo=s.background;
  const burbujas=B();
  for(let j=0;j<96;j++){
    const r=.038+azar()*.076;
    burbujas.add('tor',azar()*20-10,-12+azar()*10,azar()*8-5,r,r,r,0x8adee5);
  }
  const aire=lote(s,burbujas,true);
  const rays=Array.from({length:5},(_,k)=>{
    const m=poner(s,new T.Mesh(new T.PlaneGeometry(1.12+k*.38,13),
      new T.MeshBasicMaterial({transparent:true,opacity:.073,color:0x89faff,depthWrite:false,blending:T.AdditiveBlending})),4.1-k*2.84,-5,-6+k*.88);
    m.rotation.z=-.29;return m;
  });
  const pez=G.FZ_DESPERTAR.carpa();
  const peces=[pez,pez.clone(),pez.clone()];
  peces.forEach(o=>s.add(o));
  const isla=a.grupo();sendero(a,isla,0,0,0);
  luz(isla,0,-.31,.14,3.9,0x2ed2ff,.68);
  const premio=a.grupo(),cofre=B();
  cofre.add('box',0,0,0,1.06,.54,.6,vino).add('box',0,.29,0,1.06,.12,.63,oro)
    .add('box',0,.15,.34,.16,.27,.09,oro);
  const tesoro=lote(premio,cofre);
  const perla=poner(premio,new T.Mesh(new T.SphereGeometry(.37,18,12),new T.MeshStandardMaterial({
    color:0xfff7e8,emissive:0x92dafe,roughness:.21})));
  luz(premio,0,0,0,2.73,0xffd065,.75);
  let reloj=0;
  const animar=(v,y)=>{
    for(const [j,o] of peces.entries()){
      const d=j===0?1:-1;
      const x=j===2?sin(v*.74)*1.58:d*(1.56+.21*sin(1.42*v+j));
      o.position.set(x,y+(j===2?2.21:.58)+sin(v*2.3+j)*.19,j===2?-1.6:.06+cos(v+j)*.43);
      o.rotation.set(.09*sin(v*2+j),-d*(1.21+.21*cos(v+j)),.09*cos(3*v+j),'YXZ');
      o.children[1].rotation.y=.45*sin(v*7+j);o.scale.setScalar(j===2?.395:.44);
    }
    aire.position.y=sin(v)*.6+2.6;
    espuma.position.x=sin(v*.65)*.48;
    rays.forEach((m,k)=>m.material.opacity=.043+.027*sin(v*2+k));
  };
  function frame(t,op,cam,ficha){
    const baja=fase(.159,.505,t),sube=fase(.854,.998,t);
    const y=.3-6.38*baja+6.38*sube,opcion=fase(.61,.76,t);
    const c=1-fase(-2,-.4,y);
    s.fog.color.copy(claro).lerp(azul,c);
    s.fog.near=lerp(12,6,c);s.fog.far=lerp(52,33,c);
    s.background=y< -2?azul:fondoCielo;
    isla.position.y=y;ficha.position.set(0,y+.036,0);ficha.rotation.y=.18*sin(t*10);
    for(const [k,o] of ondas.entries()){
      o.rotation.x=-PI*.5;o.position.y=.02;
      const q=(t*3.8+k*.25)%1;o.scale.setScalar(.56+3.6*q);o.material.opacity=.96*(1-q);
    }
    premio.visible=opcion>0;premio.scale.setScalar(.01+opcion*.86);
    premio.position.set(.95,y+.95+sin(t*22)*.14,1);
    tesoro.visible=op===1;perla.visible=op===0;
    const camY=lerp(2.35,-4.92,baja)+7.27*sube;
    a.vista(cam,1.06*sin(PI*t*1.5),camY,7.18+.5*cos(2*PI*t)+.79*(1-fase(.46,.81,cam.aspect)),0,y+1.31+1.3*(1-baja),-1.2,48);
    animar(reloj=t*8,y);
    return {velo:1-fase(.03,.84,Math.abs(y+2))};

  }
  return {frame,espera:t=>animar(reloj+t,-6.08),dispose(){s.background=fondoCielo;}};
}

// Estación y vagones de corte abierto. De noche la ciudad desfila detrás
// del cristal. El signo que muestra el billete al salir es la pista.
function tren(T,s,acierto,semilla){
  const a=escena(T,s,true),{lote,luz,azar}=a;
  const anden=a.grupo(s,0,0,0),cabina=a.grupo(),ciudad=a.grupo(),edificios=B(),neon=B();
  const azules=[0x30366e,0x19285c,0x174270,0x52407e];
  a.luna(-7.9,6.6,-17,1.76,crema);
  for(let j=-22;j<=22;j++){
    const x=j*1.6,z=-14+azar()*6,h=3+azar()*10;
    edificios.add('box',x,h/2-12.7,z,1.51,h+18,2.76,azules[(j+24)%4]);
    for(let k=0;k<h*1.87;k++)for(const d of [-1,0,1]){
      if(azar()<.48)continue;
      neon.add('box',x+.4*d,k*.47-3.2,z+1.39,.25,.21,.056,[0x54d6ff,0xff7ba4,0xcea0ff,0xfdd180][j*j%3+k%2]);
    }
  }
  // El viaducto y los cimientos también entran en el encuadre vertical.
  edificios.add('box',0,-13,-19,89,23,1,0x101737);
  for(let j=-48;j<=48;j++){
    neon.add('box',j*.69,-4.39,-9.8,.35,.14,.12,j%2?0x70dfee:0xffb82b);
    neon.add('box',j*.69,-4.73,-9.8,.22,.09,.12,0x8575ed);
  }
  lote(ciudad,edificios);lote(ciudad,neon,true);
  const banco=B(),fluor=B(),marquesina=B(),techo=a.grupo();
  banco.add('box',0,-.37,1,24,.72,4,noche).add('box',0,-.014,1,24,.027,4,0x835c88);
  banco.add('box',0,.006,-.44,24,.012,.31,0xffc33d);
  for(let j=-8;j<=8;j++){
    banco.add('box',j*1.4,.002,1,.024,.008,3.98,0x4f336b);
    if(j%3===0&&j!==0){
      marquesina.add('box',j*1.4,2.2,.08,.23,4.4,.23,noche)
        .add('box',j*1.4,4.32,.5,.35,.16,2.33,0x704179);
      fluor.add('box',j*1.4,4.24,.5,.08,.11,2.12,0xffebbd);
    }
  }
  marquesina.add('box',0,4.47,.08,25,.22,3.2,noche);
  fluor.add('box',0,4.35,.97,25,.08,.06,0x5bfeff);
  lote(anden,banco);lote(techo,marquesina);lote(techo,fluor,true);a.sombra(anden,0,.026,.74,1.91,1);
  const lado=B(),lampara=B(),frente=B(),luces=B();
  for(const x of [-5.34,0,5.34]){
    lado.add('box',x,-1.11,0,5.34,.41,3.21,0x263469)
      .add('box',x,-.974,0,5.34,.077,3.24,0x68c7ef)
      .add('box',x,-.27,0,5.2,.56,3.08,0x272549)
      .add('box',x,-.042,0,5.21,.11,3.06,0x97684b)
      .add('box',x,3.54,0,5.21,.25,3.08,0xc3cdfd)
      .add('box',x,3.35,0,5.21,.16,3.08,0x423568)
      .add('box',x,.47,-1.48,5.22,.98,.17,0xedbc86);
    for(const d of [-1,1]){
      const u=x+2.44*d;
      lado.add('cyl12',x+d*1.79,-.616,.94,.65,.46,.65,0x10213f,0,PI/2)
        .add('cyl12',x+d*1.79,-.616,1.2,.37,.07,.37,0x505383,0,PI/2);
      lado.add('box',u,1.79,-1.39,.3,3.4,.31,vino);
      frente.add('box',u,.64,1.1,.45,.65,.19,noche)
        .add('box',u,1.78,1.48,.29,3.47,.23,0x56326f);
      frente.add('box',x+1.76*d,1.6,1.5,1.67,3.29,.14,0x294f89)
        .add('box',x+1.76*d,1.88,1.58,1.37,1.32,.1,noche);
      luces.add('box',x+1.76*d,1.88,1.65,1.22,1.14,.055,0x81dce1)
        .add('box',x+1.76*d,.71,1.64,1.67,.14,.06,0xffc459);
      lado.add('cyl',x+d*1.94,1.63,-.43,.055,3.3,.055,oro);
      lado.add('box',x+d*1.9,.53,-.94,1.05,1.05,.38,0x7d3868);
    }
    for(let j=-5;j<=5;j++)lado.add('box',x+j*.45,.028,0,.433,.042,2.8,j%2?0xf2b987:0xf6c68c);
    lado.add('box',x,.72,-1.15,3.61,1,.36,0xa33151)
      .add('box',x,.43,-.87,3.66,.32,.73,0xd34c51)
      .add('box',x,2.97,-1.48,5.21,.67,.22,0xebab74)
      .add('box',x,1.84,-1.44,.16,1.82,.18,vino);
    for(const y of [1.04,2.67])lado.add('box',x,y,-1.39,4.78,.08,.17,oro);
    for(let j=-3;j<=3;j++){
      lado.add('cyl',x+j*.62,3.09,.24,.043,.41,.043,vino);
      lado.add('tor',x+j*.62,2.86,.24,.245,.25,.28,crema);
    }
    lampara.add('box',x,3.24,.77,4.71,.1,.1,crema)
      .add('box',x,.17,1.49,5.2,.079,.1,0xffbc5c)
      .add('box',x,3.53,1.53,5.16,.064,.1,0x5ffffe);
  }
  lote(cabina,lado);lote(cabina,lampara,true);
  const fachada=a.grupo(cabina);lote(fachada,frente);lote(fachada,luces,true);
  const puertas=[-1,1].map(d=>{
    const b=B().add('box',0,1.59,0,.956,3.22,.15,0x8bb6db)
      .add('box',0,1.86,.092,.69,1.35,.09,0x38355d)
      .add('box',0,.72,.09,.93,.15,.061,oro);
    return lote(fachada,b);
  });
  const sombra=a.sombra(cabina,0,.065,.12,1.41,.93);
  const simbolos=[0,1].map(j=>{
    const g=a.grupo(cabina),b=B();
    b.add('cyl12',0,0,0,.97,.18,.97,vino,0,PI/2)
      .add('tor',0,0,.064,.92,.92,.33,oro);
    if(j){
      b.add('cyl12',0,0,.116,.4,.06,.4,crema,0,PI/2);
      for(let k=0;k<8;k++)b.add('ico',.298*cos(k*.785),.298*sin(k*.785),.13,.18,.074,.124,crema,0,0,k*.785);
    }else{
      b.add('cyl12',0,0,.11,.62,.04,.62,crema,0,PI/2);
      b.add('cyl12',.11,.089,.142,.46,.034,.46,vino,0,PI/2);
    }
    lote(g,b,true);luz(g,0,0,.18,1.87,oro,.3);return g;
  });
  const fin=a.grupo();
  const puerto=B();
  for(let j=-15;j<=15;j++){
    const x=j*1.8;
    puerto.add('box',x,-1.92,-9,1.3,.08,.12,0x85f7fd);
    puerto.add('box',x+.6,-1.54,-9,1.56,.077,.11,0x5781fe);
    const z=-4-azar()*4,y=-.14+azar()*4;
    if(j%3===0)luz(fin,x,y,z,2.81,0xffb542,.53);
    if(semilla<2){
      puerto.add('hemi',x,y,z,1,.95,1,0x5cedef);
      for(let k=-1;k<=1;k++)puerto.add('ico',x+k*.21,y-.41,z,.053,.91,.09,0x70bbff,0,0,.23);
    }else{
      puerto.add('sph',x,y,z,.54,.77,.54,0xff9960);
      puerto.add('cyl',x,y-.41,z,.32,.094,.31,vino);
    }
    puerto.add('ico',x+.4,y+.66,z,.13,.31,.15,crema);
  }
  lote(fin,puerto,true);
  let tiempo=0;
  function animar(t){
    simbolos.forEach((o,j)=>o.rotation.z=.06*sin(3*t+j));
    ciudad.position.x=sin(t*.2)*11;
    fin.position.y=sin(t)*.25;
  }
  function frame(t,op,cam,actor){
    const llega=fase(0,.226,t),abre=fase(.208,.308,t),paso=fase(.293,.415,t);
    const sale=fase(.41,.612,t),destino=fase(.684,.873,t);
    const x=op===null?0:(op?1:-1)*5.34*fase(.612,.837,t);
    puertas.forEach((o,j)=>o.position.set((j?1:-1)*(.471+abre*.95),.04,1.49));
    cabina.position.set(15*(llega-1),0,-2.66);
    fachada.position.y=-4*fase(.31,.432,t);
    sombra.visible=paso>.83; sombra.position.x=x;
    // Alejar el andén de la cámara por debajo del plano. Al moverlo
    // lateralmente sus columnas cruzaban la cara de quien va en el tren.
    anden.position.set(0,-6.3*sale,0);
    techo.position.y=4*sale;
    techo.visible=anden.visible=sale<1;
    fachada.visible=t<.432;
    fin.visible=destino>0;fin.position.z=-12*(1-destino);
    ciudad.position.z=-32*destino;
    for(const j of [0,1]){
      const d=j?1:-1;
      simbolos[j].visible=t>.425;
      simbolos[j].position.set(d*(1.71+3.63*destino),1.54+sin(t*29+j)*.08+destino*.74,.48-destino*.92);
    }
    actor.position.set(x,.058,.84-3.46*paso);
    actor.rotation.y=PI*(fase(.22,.32,t)-fase(.37,.493,t))+(op===null?0:(op?1:-1)*1.44*sin(PI*fase(.6,.838,t)));
    a.vista(cam,x-.74*(1-paso),2.33-.59*paso,6.35-3.45*paso+1.76*paso*(1-fase(.46,.78,cam.aspect)), x,.96,-1.8,44);
    animar(tiempo=t*8);
    return {walk:(paso>0&&paso<1)||(t>.63&&t<.85),gaze:sin(t*24)*.56};
  }
  return {frame,espera:t=>animar(tiempo+t)};
}

function floracion(_,T,s){
  const a=escena(T,s,false),{lote,azar,luz}=a;
  poner(s,G.FZ_FX2.fuji(21,11),0,-5.2,-24);
  a.luna(-8,6.9,-26,2.24,crema);
  const flama=luz(s,0,6,-23,14,0xff6073,.55);
  const bosque=B();
  for(let i=0;i<228;i++){
    const x=azar()*32-16,z=azar()*17-12;
    const h=-1.15-Math.abs(x)*.062-azar()*1.8;
    bosque.add('ico',x,h,z,2.9,1.87,2.78,[0xb92f65,0xff799e,0xfc82bc,0xf24f88][i%4],i);
    bosque.add('ico',x,h+.53,z,2.4,1.4,2.2,i%3?0xffa6bb:0xffe3dc,i);
  }
  lote(s,bosque);
  const balcon=a.grupo();
  const senderos=[-1,1].map((d,j)=>{
    const b=B(),g=a.grupo(balcon),ppal=B();
    for(let i=0;i<16;i++){
      const x=d*(1.42+.39*i),y=.084*i,z=-.25-.58*i;
      b.add('box',x,y-.104,z,1.69,.135,.659,0xd4646d,-d*.59,.122);
      b.add('box',x,y-.025,z,1.58,.061,.64,i%2?0xffad82:0xffce88,-d*.59,.122);
      if(i%2===0){
        const desp=.78;
        b.add('cyl',x+d*desp,y+.25,z+.41,.071,.74,.071,vino)
          .add('sph',x+d*desp,y+.704,z+.41,.23,.38,.23,oro);
        flor(b,x-d*desp,y+.14,z-.46,.193);
      }
      ppal.add('box',x+d*.59,y+.053,z+.35,.062,.025,.726,crema,-d*.59,.122);
    }
    lote(g,b);lote(g,ppal,true);
    if(j){
      const pagoda=G.FZ_FX2.pagoda(3,{body:0xe02b32,roof:0x3b2856,s:2.11,wall:0xfff0db});
      poner(g,pagoda,6.94,1.12,-9.52,.89);
    }else{
      const roca=B(),agua=B();
      for(let i=-4;i<=4;i++){
        roca.add('ico',-7+i*.53,1.36,-9.71,1.66,5+.63*sin(i),1.65,0x645475);
        roca.add('ico',-7+i*.53,3.07,-9.71,1.53,1.51,1.92,i%2?0x738551:0x499572);
        if(Math.abs(i)<3)agua.add('box',-7+i*.41,1.26,-8.74+.18*sin(i),.47,4.91,.45,i%2?0x5de0f5:0xb9f9ff);
      }
      lote(g,roca);lote(g,agua,true);
    }
    return g;
  });
  const plataforma=B();
  plataforma.add('cyl12',0,-.22,0,3.35,.36,3.35,vino).add('cyl12',0,-.048,0,3.42,.105,3.42,oro);
  flor(plataforma,0,.02,0,1.35);lote(balcon,plataforma);
  a.sombra(balcon,0,.459,0,1.49,.82);
  const semilla=new T.Object3D(),petalos=new T.InstancedMesh(new T.SphereGeometry(.5,6,4),
    new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,toneMapped:false}),306);
  petalos.frustumCulled=false;
  const lluvia=Array.from({length:petalos.count},(_,i)=>{
    petalos.setColorAt(i,new T.Color([0xff4477,0xff749b,0xff7cd4,0xffebfe,0xff9948][i%5]));
    return {x:azar()*2-1,y:azar(),z:azar(),peso:azar()*.18+.08};
  });
  s.add(petalos);
  const entrada=(tiempo,reloj)=>{
    for(const [i,{x,y,z,peso}] of lluvia.entries()){
      const avance=fase(.047+y*.19,.31+z*.49,tiempo);
      const polvo=sin(PI*avance),giro=y*6+reloj*2;
      const alto=6+polvo*(4+y*6)-avance*(y*6.25+.88);
      semilla.position.set(x*13*avance+sin(giro)*polvo,alto+avance*sin(giro)*.68,-24+(19+z*8)*avance);
      semilla.rotation.set(sin(giro),2*reloj*z,giro);
      semilla.scale.set(peso,.16*peso,1.69*peso).multiplyScalar((1+2.6*(1-avance))*fase(0,.08,avance));
      semilla.updateMatrix();petalos.setMatrixAt(i,semilla.matrix);
    }
    petalos.instanceMatrix.needsUpdate=true;
  };
  function frame(t,op,cam,actor){
    const k=fase(.047,.451,t),vuelo=fase(.603,.967,t);
    const d=op===null?0:(op?1:-1),x=d*vuelo*5.4,y=1.07*vuelo,z=-7.1*vuelo;
    actor.position.set(x,lerp(.463,.064,fase(.02,.21,vuelo))+y,z);
    actor.rotation.y=2.81*(1-k)+2.57*d*fase(0,.16,vuelo)*(1-fase(.86,1,vuelo));
    entrada(t,t*8);
    flama.material.opacity=.17+.67*sin(PI*fase(.01,.51,t));
    senderos.forEach((g,j)=>{
      g.scale.setScalar(.01+.99*fase(.22,.49,t));
      g.position.y=-2.2*(1-k)-(op!==j?.8*vuelo:0);
    });
    a.vista(cam,x+1.36*sin(PI*t*1.6),3.74-.54*k+y,z+7.9-2.58*vuelo,
      x,y+4.15-3.44*k,z-2.78,44);
    return {walk:vuelo>0&&vuelo<1,gaze:.67*sin(t*13)};
  }
  return {frame,espera:t=>entrada(.6,4.8+t)};
}
})();
