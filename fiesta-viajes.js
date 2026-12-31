// Un desvío voluntario en las estrellas. El tablero conserva sus luces y
// su grafo. La ficha se presta a la escena hasta cerrar la última cortinilla.
(() => {
'use strict';
const G=K.games;
const fichas={
  daruma:['勝','El taller de los deseos','Un daruma espera a quien le pinte el otro ojo.','Coger el pincel','Un deseo cumplido','Elige el color de la tinta'],
  shishi:['獅','La danza del león','Un león de laca despierta al ritmo de los tambores.','Ver la danza','El rugido de Osaka','Sigue su ritmo o pide protección'],
  hotaru:['蛍','El lago de los faroles','Las luciérnagas han encendido un farol en mitad del lago.','Seguir las luces','La luz del Mantōrō','La noche guarda un regalo'],
  yuki:['雪','La madriguera de nieve','Un conejo ha tejido un gorrito para los jizō del jardín.','Seguir las huellas','La lana del invierno','Una sorpresa bajo la nieve'],
  fuji:['富士','El mar de nubes','Un teleférico secreto cruza las nubes al amanecer.','Subir al Fuji','Santuario del alba','Elige tu destino en la cima'],
  kyoto:['百鬼','El desfile de los cien espíritus','Los faroles abren un camino que solo existe esta noche.','Ir al desfile','La puerta de medianoche','Sigue las luces de Kioto'],
  nara:['奈良','El ciervo blanco','Lleva galletas al árbol milenario para conseguir un sello.','Seguir al ciervo','El árbol milenario','El guardián te hace una reverencia'],
  shibuya:['渋谷','Tokio desde las alturas','Un ascensor secreto sube hasta la terraza de los fuegos artificiales.','Subir al mirador','La terraza del cielo','Elige dónde bajar']
};
const pistas={
  daruma:'En las estrellas, pide un deseo y pinta el ojo de un daruma.',
  shishi:'Sigue los tambores de las estrellas para encontrar al león.',
  hotaru:'Dos estrellas ocultan un lago lleno de faroles.',
  yuki:'Sigue las huellas del conejo hasta una estrella en la nieve.',
  fuji:'En las estrellas del Fuji, busca un teleférico entre las nubes.',
  kyoto:'Los faroles de las estrellas esconden un desfile nocturno.',
  nara:'El ciervo blanco visita las estrellas. Le encantan las galletas.',
  shibuya:'En las estrellas hay un ascensor que llega hasta las nubes.'
};
const estaciones={katsuoji:'daruma',yasaka:'shishi',kasuga:'hotaru',zojoji:'yuki'};
const destino=S=>({...estaciones,chureito:'fuji',kinkakuji:'kyoto',ginkakuji:'kyoto',nara:'nara',shibuya:'shibuya'})[G.FZ_BOARDS[S.bi]?.id];
const activo=()=>window.localStorage?.kFzViajes!=='0';
const vivo=S=>!S.st.dead&&G._fz()===S;
const yaViajo=(S,i)=>S.mec?.pasajes?.ronda===S.round&&S.mec?.pasajes?.viajero===i;
function pista(S,i){
  if(yaViajo(S,i))return;
  const id=destino(S);
  if(!id||!activo()||S.pl[i]?.excursion||(id==='nara'&&S.pl[i]?.vioCiervo&&!S.pl[i]?.senbei))return;
  return fichas[id][1];
}
// Salida de los faroles. Sigue como máximo tres aristas legales en el sentido
// real, sin consumir un cruce de pago, atravesar una barrera ni saltar el templo.
function camino(S,p){
  const ruta=[],vistos=new Set([p.pos]);
  let at=p.pos;
  for(let j=0;j<3;j++){
    const k=(S.rev?S.prv[at]:S.nodes[at].nx).find(b=>!vistos.has(b)&&b!==S.shrineAt&&
      (S.rev||!S.nodes[b].cost)&&!G.FZ_MAPA.cerrado(S,b));
    if(k==null)break;
    ruta.push(k);vistos.add(k);at=k;
  }
  return ruta;
}
// Buscar por pasos en el sentido de la partida. Se actúa sobre el
// primer farol o jizō libre, sin mover al jugador ni quitar otra propiedad.
function vecino(S,p,nombre,ocupacion) {
  const disponibles=S.mecX?.[nombre],duenos=S.mec?.[ocupacion];
  if(!disponibles||!duenos)return;
  const cola=[p.pos],vistos=new Set(cola);
  for(const at of cola){
    if(disponibles[at]&&duenos[at]==null&&at!==S.mec.ob)return at;
    for(const k of S.rev?S.prv[at]:S.nodes[at].nx){
      if(!vistos.has(k)){cola.push(k);vistos.add(k);}
    }
  }
}
function planes(S,i,id){
  const p=S.pl[i],precio=G.FZ_PRECIO_SELLO(S),saldo=p.f;
  if(id==='daruma'){
    const lleno=p.items.length>=3,libre=saldo>=4&&!lleno&&S.round<S.rounds;
    const texto=lleno?'Tu bolsa está llena.':S.round>=S.rounds?'Es la última ronda.':saldo<4?'Te faltan fichas.':'Con tinta negra, paga 4 fichas por un dado doble.';
    return {texto:texto+' Con oro, gana 3 fichas.',opciones:['Dado doble · 4','Oro · +3'],bloqueos:[!libre,false],
      resultados:['Un dado doble en tu bolsa','El ojo de oro · +3 fichas'],auto:libre&&saldo>=precio+4?0:1};
  }
  if(id==='shishi'){
    const ruta=camino(S,p),n=ruta.length;
    return {ruta,texto:'El tambor te mueve sin activar casillas. El león te salva de un remolino.',
      opciones:['Avanzar '+n+(n===1?' paso':' pasos'),'Amparo del león'],bloqueos:[!n,false],
      resultados:['El paso del tambor','A salvo de un remolino'],auto:n&&S.round+2>=S.rounds?0:1};
  }
  if(id==='hotaru'){
    const at=vecino(S,p,'L','lit'),libre=at!=null&&S.round<S.rounds;
    return {at,texto:libre?'Enciende la gran linterna libre más cercana para frenar al fantasma o recoge 3 fichas.':
      'Sin linternas disponibles para la próxima ronda. Recoge las fichas del lago.',
      opciones:['Encender linterna','Recoger 3 fichas'],bloqueos:[!libre,false],
      resultados:['Una luz contra el fantasma','Tesoro del lago · +3 fichas'],auto:libre&&saldo>=precio?0:1};
  }
  if(id==='yuki'){
    const at=vecino(S,p,'J','hat'),libre=at!=null&&saldo>=4&&S.round<S.rounds;
    const texto=at==null?'Los jizō ya tienen gorro.':S.round>=S.rounds?'Es la última ronda.':saldo<4?'Te faltan fichas.':
      'Por 4 fichas, abriga al jizō libre más cercano. Te dará 3 fichas cada ronda.';
    return {at,texto:texto+' También puedes recibir 3 fichas ahora.',
      opciones:['Regalar gorro · 4','Recibir 3 fichas'],bloqueos:[!libre,false],
      resultados:['Un jizō abrigado en tu jardín','Regalo de invierno · +3 fichas'],auto:libre&&S.round+3<=S.rounds?0:1};
  }
  if(id==='fuji'){
    const puede=precio>0&&saldo>=precio;
    return {texto:puede?'Tienes '+saldo+' fichas. Con el sello te quedan '+(saldo-precio)+'.':
      'Te faltan '+(precio-saldo)+' fichas para el sello. El viaje a la cima es gratis.',
      opciones:['Sello · '+precio+' fichas','Ir a la cima'],bloqueos:[!puede,false],precio,
      resultados:['Goshuin del alba','A un paso del templo'],auto:puede?0:1};
  }
  if(id==='nara')return {texto:p.senbei?'Si le das tus galletas, recibirás un goshuin.':
    'Vuelve con galletas de un puesto para ganar el sello.',
    opciones:['Dar las galletas',p.senbei?'Guardarlas':'Volver al parque'],bloqueos:[!p.senbei,false],
    resultados:['Goshuin del ciervo blanco','Hasta pronto, pequeño guardián'],auto:p.senbei?0:1};
  if(id==='kyoto'){
    const ruta=camino(S,p), pasos=ruta.length;
    const cobro=3, junta=saldo<precio&&saldo+cobro>=precio;
    const mensaje=pasos?'Camina gratis sin activar casillas o quédate con las fichas.':
      'El paso está cerrado. Recoge el tesoro aquí.';
    const avance=pasos?'Avanzar '+pasos+(pasos===1?' paso':' pasos'):'Sin paso';
    return {ruta,cobro,texto:mensaje,
      opciones:[avance,'Quedarme · +'+cobro+' fichas'],bloqueos:[!pasos,false],
      resultados:['Sendero de faroles · '+pasos+(pasos===1?' paso':' pasos'),
        'Tesoro de Kioto · +'+cobro+(junta?' · ¡Ya puedes pagar el sello!':' fichas')],
      auto:pasos&&(saldo>=precio||(!junta&&S.round>=S.rounds-1))?0:1};

  }
  return {texto:'Baja a dos pasos del templo o vuelve a tu casilla con cuatro fichas.',
    opciones:['A 2 pasos del templo','Quedarme · +4'],bloqueos:[false,false],
    resultados:['A dos pasos del templo','Premio de los fuegos · +4 fichas'],auto:saldo>=precio?0:1};
}
function aplicar(p,id,plan,op,S,i){
  if(p.excursion||![0,1].includes(op)||plan.bloqueos[op])return false;
  if(!op&&id==='fuji'){
    if(!Number.isInteger(plan.precio)||plan.precio<=0||p.f<plan.precio)return false;
    p.f-=plan.precio;p.sx.shrine++;p.lan++;
  }
  if(!op&&id==='nara'){
    if(!p.senbei)return false;
    p.senbei=0;p.sx.shrine++;p.lan++;
  }
  if(!op&&id==='daruma'){
    if(p.items.length>=3||p.f<4)return false;
    p.f-=4;p.items.push('dado2');p.sx.spent+=4;
  }
  if(!op&&(id==='hotaru'||id==='yuki')){
    const frio=id==='yuki',ocupacion=frio?'hat':'lit',objeto=frio?'J':'L';
    if(plan.at==null||plan.at!==vecino(S,p,objeto,ocupacion)||frio&&p.f<4)return false;
    if(frio){p.f-=4;p.sx.spent+=4;}
    S.mec[ocupacion][plan.at]=i;
  }
  if(op&&id==='shishi')p.escudoFarol='shishi';
  // Guardar la visita junto al jugador. Se puede regresar con galletas
  // si el primer encuentro fue solo para conocer al guardián.
  if(id!=='nara'||!op)p.excursion=id;
  else p.vioCiervo=true;
  return true;
}
function proteger(p,t){
  if(p?.escudoFarol==='shishi'){
    if(t!=='rev')return;
    delete p.escudoFarol;
    return {nombre:'Amparo del león'};
  }
  if(!p?.escudoFarol||(t!=='red'&&t!=='fox'))return;
  delete p.escudoFarol;
  return {nombre:'Amparo del farol'};
}
function liberar(escena){
  const recursos=new Set();
  if(escena.background?.isTexture)recursos.add(escena.background);
  escena.traverse(o=>{
    if(o.isInstancedMesh)recursos.add(o);
    if(o.geometry&&!o.isSprite)recursos.add(o.geometry);
    if(!o.material)return;
    for(const m of [].concat(o.material)){
      recursos.add(m);
      for(const x of Object.values(m))if(x?.isTexture)recursos.add(x);
    }
  });
  for(const r of recursos)r.dispose();
}
async function salida(i,A,id,plan,op){
  const {S}=A,p=S.pl[i];
  if(id==='kyoto'&&op)A.addF(i,plan.cobro);
  if(id==='shibuya'&&op)A.addF(i,4);
  if(op&&['daruma','hotaru','yuki'].includes(id))A.addF(i,3);
  if(!op&&id==='yuki')G.FZ_MECA.defs.zojoji.refresh(S);
  if(!op&&id==='hotaru')S.mecX.mantoro?.(S.mecX.L[plan.at].position);
  if((id==='fuji'&&op)||(id==='shibuya'&&!op)){
    const fuji=id==='fuji';
    const to=G.FZ_TK.antesDelTemplo(S,i,fuji?S.scn.rope.to:G.FZ_S2.W.shibuya.trainTo,fuji?1:2);
    if(S.nodes[to]){p.pos=to;p.hist=[];p.out=0;}
  }
  if((id==='kyoto'||id==='shishi')&&!op){
    const cuenta=A.stepBadge?.(i,plan.ruta.length);
    S._w0=1;S._wPrev=null;
    try{
      for(const [j,k] of plan.ruta.entries()){
        const fin=j+1===plan.ruta.length;
        cuenta?.userData.point?.(p.pos,k);
        S._wNx=fin?null:plan.ruta[j+1];
        p.hist.push(p.pos);p.pos=k;p.sx.steps++;
        await A.hopTo(i,k,fin,null,cuenta);
        if(!vivo(S))return;
        A.stepFx?.(i,k,j,fin);
        if(!fin)cuenta?.userData.set?.(plan.ruta.length-j-1);
      }
    }finally{
      cuenta?.userData.off?.();S._wPrev=S._wNx=null;
    }
  }
  A.placeAll();A.focus(i);A.hud();
  // El plano del tablero reaparece ya en destino bajo el fundido de salida.
  if((id==='fuji'&&op)||(id==='shibuya'&&!op)){
    const {st}=S;
    st.camP?.copy(st.camT);st._la?.copy(st.camAt);st._lift=0;
  }
}
const titulos={ruleta:'Ruleta',roll:'Daruma rodante',monkey:'Monos',omikuji:'Fortuna',roar:'Rugido',wind:'Viento',ropeway:'Teleférico',tub:'Tina del río',koi:'Carpa dorada',dragon:'Cascada',tide:'Compuerta',fall:'Cascada',moon:'Mirador',ciervos:'Parque',linternas:'Linternas',gatito:'Ovillo',tren:'Expreso',scramble:'Multitud'};
// Las travesías compartidas usan el mismo préstamo de la ficha, pausa,
// rotación de pantalla y liberación de la escena que las estrellas.
async function visitar(i,A,pasaje){
  const {S}=A,{st}=S,p=S.pl[i],obj=p.obj,id=pasaje?.id||destino(S),n=S.nodes[p.pos];
  if(!id||S.test||!activo()||!vivo(S)||!obj?.parent||(!pasaje&&(n.k!=='bev'||p.excursion||yaViajo(S,i)))||
    (id==='nara'&&p.vioCiervo&&!p.senbei)||st.render2||st.finTravesia||st.s!==S.board||!G.FZ_FX2)return false;
  const ciudad=id==='shibuya',monte=id==='fuji',estacion=!!estaciones[G.FZ_BOARDS[S.bi].id];
  const escena=pasaje?.crear||(estacion?G.FZ_ESTACIONES:monte||ciudad?G.FZ_ALTURAS:G.FZ_PROCESION);
  if(!escena||monte&&!S.scn?.rope||ciudad&&!G.FZ_S2?.W?.shibuya)return false;
  const [kanji,titulo,texto,entrada,destino2,pista]=pasaje?.ficha||fichas[id],humano=A.human(i);
  // Los viajes que llegan solos (tren, puentes, espejo) se ven sin preguntar nada.
  const preguntar=(h,t,botones,des,auto)=>humano&&!pasaje?
    A.ask('<h3>'+h+'</h3><p>'+t+'</p>',botones,des,'fz-encuentro fz-viaje-elige'+(id==='kyoto'&&h===destino2?' fz-farol-elige':'')):Promise.resolve(auto);
  const H=window.THREE, mundo=new H.Scene(),cam=new H.PerspectiveCamera(42,st.cam.aspect,.08,210);
  const actor=new H.Group(),antiguo=obj.parent,pos=obj.position.clone(),rot=obj.quaternion.clone(),orb=st.orbOn;
  const u=obj.userData,gaze=u.gaze,aparta=u.aparta;
  const marco=st.host.closest('#fzov'),panel=document.createElement('aside');
  const quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kFzCam==='0'||localStorage.kCine==='0';
  const util=G.FZ_MECA?.util;
  let viaje,soltar,fin=false,iniciado=false,salir,aviso=false,tiempo=0,op=null,aceptado=false;
  const cierre=new Promise(resolve=>salir=resolve);
  const listo=()=>!fin&&vivo(S);
  const restaurar=()=>{
    if(fin)return;
    fin=true;salir(-1);
    if(st.render2===pintar)st.render2=null;
    if(iniciado){delete st.paisajeViaje;delete st.instanteViaje;}
    if(st.finTravesia===restaurar)delete st.finTravesia;
    if(iniciado){
      st.orbOn=orb;antiguo.add(obj);obj.position.copy(pos);obj.quaternion.copy(rot);
      if(aparta===undefined)delete u.aparta;else u.aparta=aparta;
      if(gaze===undefined)delete u.gaze;else u.gaze=gaze;
      marco.classList.remove('fz-en-isla');panel.remove();soltar?.();
    }
    viaje?.dispose?.();liberar(mundo);
  };
  let pausa=0;
  const pintar=r=>{
    if(cam.aspect!==st.cam.aspect){cam.aspect=st.cam.aspect;cam.updateProjectionMatrix();cuadro(tiempo);}
    if(pausa&&!quieto&&op===null)viaje.espera?.((performance.now()-pausa)/1000);
    r.render(mundo,cam);
  };
  const rotulo=(nombre,linea)=>{
    panel.innerHTML='<span>'+kanji+'</span><div><strong>'+nombre+'</strong><small>'+linea+'</small></div>';
  };
  const cuadro=t=>{
    tiempo=t;st.instanteViaje=t;
    const gesto=viaje.frame(t,op,cam,actor);
    // No hacer correr al pasajero por el avance de la cabina.
    if(gesto?.walk)delete u.aparta;else u.aparta=quietud;
    u.gaze=gesto?.gaze??(.62*Math.sin(Math.PI*t/.6)*(t<.6));
    panel.style.setProperty('--velo',String(Math.max(0,1-19*t,16*t-15,gesto?.velo||0)));
  };
  const quietud={flexion:0};
  const marca=()=>{
    if(aviso)return;
    aviso=true;rotulo(destino2,pista);
    util?.bell?.(monte?880:ciudad?1050:640,0,.75,.037);
    K.VOZ?.pl?.(p,'wow');
    G.FZ_ALBUM?.descubrir?.(S,i,id);
  };
  const recorrer=async(a,b)=>{
    const ms=(b-a)*(viaje.explorar?(humano?7800:5200):(humano?10800:7900));
    let falla,instantanea=false;
    const termina=await Promise.race([cierre,st.tween(quieto?730:ms,t=>{
      if(!listo()||falla||instantanea)return;
      instantanea=quieto;
      try{
        const v=quieto?(b===1 ? .89 : .6):a+(b-a)*t;
        cuadro(v);
        if(!quieto)pasaje?.sonar?.(v,util);
        if(v>=.29)marca();
        if(ciudad&&!quieto&&v>=estrenos[explosion]){
          explosion++;util?.noise?.(0,.28,.08,540);util?.tone?.(115,0,.3,'sine',.1,45);
        }
      }catch(e){falla=e;}
    },v=>v).then(()=>1)]);
    if(falla)throw falla;
    return termina===1&&listo();
  };
  let explosion=0;
  const estrenos=[.285,.426,.642,.738,.793,.866];
  try{
    st.finTravesia=restaurar;
    const entra=pasaje?1:await Promise.race([cierre,preguntar(titulo,texto,[titulos[n.ev]||'Ruta habitual',entrada],[],
      +(id!=='nara'||!!p.senbei))]);
    if(!listo())return true;
    if(entra!==1)return false;
    viaje=escena(id==='kyoto'?'yasaka':id,H,mundo);
    if(pasaje&&G.FZ_RUTAS&&localStorage.kFzRutas!=='0')
      viaje=G.FZ_RUTAS.ampliar(pasaje,viaje,H,mundo);
    mundo.add(actor);actor.scale.setScalar(1.55/(u.h||1.55));
    iniciado=true;actor.add(obj);obj.position.set(0,0,0);obj.rotation.set(0,0,0);
    soltar=G.FZ_MIYAJIMA?.aBordo?.(obj);
    panel.className='fz-paseo fz-paseo-'+id;
    marco.classList.add('fz-en-isla');marco.appendChild(panel);
    const inicio={daruma:'Pintura y pan de oro',shishi:'Al compás del taiko',hotaru:'Un reflejo en el agua',yuki:'Huellas en la nieve'};
    rotulo(titulo,pasaje?.ficha[2]||inicio[id]||(monte?'Próxima parada · El amanecer':ciudad?'Planta 46 · Mirador':id==='nara'?'Sigue sus huellas':'Kioto al caer la noche'));
    st.orbOn=false;st.render2=pintar;st.paisajeViaje=id;
    util?.noise?.(0,.71,.04,monte?1100:1900);util?.bell?.(458,0,.65,.042);
    cuadro(0);
    if(!await recorrer(0,.6))return true;
    pausa=performance.now();
    const plan=pasaje?.plan||planes(S,i,id);
    // Cada parada usa la pausa y los controles normales. Salir aborta
    // tanto la animación como la pregunta sin cobrar compras pendientes.
    if(viaje.explorar){
      const elegir=(...args)=>Promise.race([cierre,preguntar(...args)]);
      const mover=async(ms,fn)=>{
        if(!listo())return false;
        pausa=0;
        let fallo;
        const termina=await Promise.race([cierre,st.tween(quieto?160:ms,t=>{
          if(!listo()||fallo)return;
          try{fn(quieto?1:t);cuadro(.6);}catch(e){fallo=e;}
        },t=>t).then(()=>1)]);
        if(fallo)throw fallo;
        pausa=performance.now();
        return termina===1&&listo();
      };
      op=await viaje.explorar({elegir,mover,rotulo,listo,quieto,humano,util});
    }else op=await Promise.race([cierre,preguntar(destino2,plan.texto,plan.opciones,plan.bloqueos,plan.auto)]);
    if(!listo())return true;
    if(pasaje){
      if(!pasaje.elegir(op))return false;
      // La cámara aún mira el lomo de Sora o el callejón. Al restaurar
      // la ficha el mismo disparo capturaría ya el tablero original.
      const diario=pasaje.bitacora;
      if(diario?.ballena||diario?.gatos)G.FZ_ALBUM?.descubrir?.(S,i,diario.ballena?'ballena':'gatos');
    }else if(!aplicar(p,id,plan,op,S,i))return false;
    aceptado=true;
    const sello=!op&&(id==='nara'||monte);
    rotulo(plan.resultados[op],sello?'Un sello más para tu libro':'De vuelta al tablero');
    if(sello)panel.classList.add('fz-sellado');
    if((id==='nocturno'&&pasaje?.acierto!==op&&!pasaje?.bitacora?.auxilio&&!pasaje?.bitacora?.gatos?.premio)||(id==='mercado'&&op===2)){u.saludo?.(true);util?.bell?.(420,0,.6,.04);}
    else if(sello||ciudad||estacion||pasaje){A.act(obj,'cheer',1.6);A.sfx.event?.();}
    else {u.saludo?.(true);util?.bell?.(700,0,.54,.044);}
    if(!await recorrer(.6,1))return true;
    restaurar();
    if(vivo(S)){
      if(!quieto&&panel.animate){
        // El panel ya no contiene botones ni referencias al viaje.
        panel.textContent='';marco.appendChild(panel);
        const abrir=panel.animate([{opacity:1},{opacity:0}],{duration:410,easing:'ease-out',fill:'forwards'});
        abrir.onfinish=abrir.oncancel=()=>panel.remove();
      }
      if(pasaje)pasaje.volver(A,op);
      else await salida(i,A,id,plan,op);
      if(vivo(S))A.sfx.land?.();
    }
    return true;
  }catch(e){
    console.warn('Viaje secreto',e);
    return aceptado||!listo();
  }finally{restaurar();}
}
G.FZ_VIAJES={visitar,proteger,planes,aplicar,camino,pista,
  frase:S=>activo()?(G.FZ_PASAJES?.pista(S)||pistas[destino(S)]):null};
})();
