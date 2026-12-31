// Movimiento propio. Sólo utiliza las posiciones de los huesos y el reloj
// de la partida. Se puede desactivar con kFzPaso a cero.
(function () {
const G=K.games=K.games||{};
// Entre decisiones sólo una pareja puede intercambiar miradas. Cada
// ficha declara que está libre en su propio paso de animación. No hay
// temporizadores ni llamadas al azar que alteren el resultado del dado.
const silencios=new WeakMap(), libres=new WeakMap();
// Leer el mismo orden que las medallas del tablero (sellos, luego monedas).
// El cobro reparte las monedas en varias tandas. Esperar a que el marcador
// se estabilice evita encadenar falsos adelantamientos durante un pago.
const carreras=new WeakMap();
// Recuerdos de la partida, identificados por asiento. Permanecen al
// continuar en el mismo tablero sin guardar nombres, voces ni referencias
// a modelos. Una carrera premia la constancia. Un duelo también deja un
// recuerdo entre los dos, aunque no se disputen el primer puesto.
const leer=(s,i)=>s?.mec?.caracter?.[i];
const frecuencia=(s,i,j)=>leer(s,i)?.cruces?.[j] || 0;
function anotar(s,ganan,pierden,tipo,plata=[]) {
  if (!s?.mec || !ganan.length || !pierden.length) return;
  const participantes=[...ganan,...pierden];
  if (participantes.some(i=>!Number.isInteger(i)||!s.pl[i]) ||
      new Set(participantes).size!==participantes.length) return;
  const valida=p=>Number.isInteger(p?.saldo)&&Array.isArray(p.cruces)&&Array.isArray(p.parejas);
  if (!Array.isArray(s.mec.caracter) || s.mec.caracter.length!==s.pl.length ||
      !s.mec.caracter.every(valida))
    s.mec.caracter=s.pl.map(()=>({saldo:0,cruces:[],parejas:[]}));
  const guardar=(i,j,campo)=>{
    const m=leer(s,i)[campo];
    m[j]=Math.min(25,(m[j]||0)+1);
    // Dos bits por vecino bastan para recordar qué pasó más recientemente.
    // No inferir quién ganó por el orden de retratos o por la puntuación.
    const a=leer(s,i),desplaza=2*j;
    a.ultimo=((a.ultimo||0)&~(3<<desplaza))|((campo==='parejas'?1:2)<<desplaza);
  };
  for (const i of participantes) {
    const p=leer(s,i), d=ganan.includes(i) ? 1 : -1;
    if(d>0&&p.saldo<=-2&&s.album&&s.round&&!s.test){
      if(!s.album.revancha||s.album.revancha.n<-p.saldo)
        s.album.revancha={i,n:-p.saldo,r:s.round};
      p.resurge=s.round;
    }
    p.saldo=d*Math.min(4,1+Math.max(0,p.saldo*d));
  }
  if (tipo==='equipo') {
    for (const i of ganan) for(const j of ganan) if(i!==j){
      guardar(i,j,'parejas');
      const p=leer(s,i),n=p.parejas[j]-(p.amistad?.[j]||0);
      if(i<j&&n>=2&&s.album&&s.round&&!s.test&&n>(s.album.alianza?.n||0))
        s.album.alianza={i,j,n,r:s.round};
    }
    return;
  }
  // Un segundo compartido o un primer puesto compartido nunca crean
  // falsos rivales por el orden de la foto.
  const i=ganan[0], j=tipo==='duelo'?pierden[0]:plata.length===1?plata[0]:-1;
  if (ganan.length===1 && pierden.includes(j)) {
    guardar(i,j,'cruces');
    guardar(j,i,'cruces');
  }
}
// Ambos interlocutores recuerdan el encuentro. Recuperar el mismo
// matiz al hablar, al escuchar y al tocar la voz desde fiesta-oido.
function matiz(s,i,j){
  if(i===j || i<0 || j<0)return;
  const a=leer(s,i),b=leer(s,j);
  if(!a||!b)return;
  if(a.resurge && s.round-a.resurge<=1 && a.saldo>0)return 'respiro';
  if(a.parejas?.[j]>=1&&a.cruces?.[j]>=1){
    const encuentro=((a.ultimo||0)>>(2*j))&3;
    if(encuentro===1)return 'reunion';
    if(encuentro===2&&(a.saldo||0)>-2&&(b.saldo||0)>-2)return 'revancha';
  }
  if(b.saldo<=-2)return 'apoyo';
  if(a.saldo<=-2)return 'firme';
  if(a.parejas?.[j]>=2)return 'alianza';
  if(a.cruces?.[j]>=4)return 'desafio';
}
G.FZ_CARACTER={leer,frecuencia,anotar,matiz};
// Segundo tiempo de la remontada, después del vistazo. Apertura de cada
// hombro y recogida de cada codo en grados, dentro del alcance del saludo.
// Neko alza una pata, Zumian recoge los puños, las aves abren ambas alas.
// Samurái y Geisha mantienen la mano ocupada. Hakuryū responde con el cuello.
const impulso={
  neko:[37,7,24,4], kitsune:[26,10,17,6], inoshishi:[20,19,13,18],
  komaa:[25,19,21,15], komaun:[22,7,14,7], ryu:[27,21,15,11],
  grulla:[21,20,4,5], fenix:[25,23,7,7], tengu:[20,9,9,4],
  kappa:[26,12,21,13], kodama:[21,9,10,7], raijin:[19,6,19,7],
  zumian:[16,16,22,22], samurai:[12,3,17,1], geisha:[6,2,5,3],
  monje:[5,5,4,4], buda:[8,5,5,3]
};
function clasificacion(s,g,ahora) {
  if (!ahora || !s?.board || g.parent!==s.board || s.st?.s!==s.board ||
      !s.pl || s.pl.length<2 || G.FZ_CURM || window.kPause?.paused) return;
  let c=carreras.get(s);
  if (!c || c.filas.length!==s.pl.length) {
    if (s.pl.some(p=>!Number.isFinite(p.f)||!Number.isFinite(p.lan))) return;
    c={filas:s.pl.map(p=>({f:p.f,lan:p.lan,puesto:0,rival:-1,veces:0})),
      revisar:0, cambio:0, disponible:0};
    carreras.set(s,c);
  }
  if (ahora<c.revisar) return c;
  c.revisar=ahora+85;
  const filas=c.filas;
  let toca=false;
  for(let i=0;i<filas.length;i++) {
    const a=filas[i], p=s.pl[i];
    if (a.f!==p.f || a.lan!==p.lan) {
      a.f=p.f; a.lan=p.lan; toca=true;
    }
  }
  if (toca) c.cambio=ahora+235;
  if (filas[0].puesto && (!c.cambio || ahora<c.cambio)) return c;
  c.cambio=0;
  let sube=-1, otro=-1, ganancia=0;
  for(let i=0;i<filas.length;i++) {
    const a=filas[i];
    a.nuevo=1;
    for(const b of filas) if (b.lan>a.lan || (b.lan===a.lan && b.f>a.f)) a.nuevo++;
  }
  for(let i=0;i<filas.length;i++) {
    const a=filas[i];
    // Ni romper un empate por orden de asiento ni celebrar el gasto del
    // vecino. Hay que ganar algo propio y pasar a alguien que iba delante.
    if (a.puesto-a.nuevo<=ganancia || a.lan<a.sellos ||
        (a.lan===a.sellos && a.f<=a.monedas)) continue;
    let rival=-1;
    for(let j=0;j<filas.length;j++) {
      const b=filas[j];
      if (a.puesto>b.puesto && a.nuevo<b.nuevo && (rival<0 || b.puesto<filas[rival].puesto)) rival=j;
    }
    if (rival<0) continue;
    sube=i; otro=rival; ganancia=a.puesto-a.nuevo;
  }
  c.lider=filas.filter(a=>a.nuevo===1).length===1;
  for(const a of filas) {
    a.puesto=a.nuevo; a.sellos=a.lan; a.monedas=a.f;
  }
  if (c.pendiente && filas[c.pendiente.sube].puesto>=filas[c.pendiente.otro].puesto) c.pendiente=null;
  if (sube>=0) {
    const a=filas[sube], b=filas[otro];
    const veces=a.rival===otro ? Math.min(3,a.veces+1) : 1;
    a.rival=otro; b.rival=sube; a.veces=b.veces=veces;
    c.pendiente={sube,otro,vence:ahora+5200};
  }
  return c;
}
function pareja(s,g,libre,ahora) {
  const estado=libres.get(g);
  const carrera=clasificacion(s,g,ahora);
  if (!libre || !s?.pl || !g.visible || s.st?.dead || s.st?.free || window.kPause?.paused || s.fastCpu ||
      g.userData.premio?.fin>ahora || s.pl[s.focoPremio]?.obj?.userData.premio?.fin>ahora) {
    estado.desde=null;
    const cita=silencios.get(s);
    if (cita?.a===g || (cita?.b===g && !cita.cruce)) cita.a=cita.b=null;
    return;
  }
  if (estado.desde==null || ahora-estado.ultimo>260 || estado.turno!==s.cur) {
    estado.desde=ahora;
    estado.turno=s.cur;
    estado.indice=s.pl.findIndex(p=>p.obj===g);
    estado.pausa=null;
    estado.proxima=ahora+1960+442*((estado.indice+s.cur)%4);
  }
  estado.ultimo=ahora;
  const presente=carrera && estado.indice>=0 && (!s.pl[estado.indice]?.out || s.lobby?.slots?.[estado.indice]);
  let cita=silencios.get(s);
  if (!cita) {
    cita={n:0,desde:0,proxima:0,a:null,b:null};
    silencios.set(s,cita);
  }
  const pendiente=carrera?.pendiente;
  if (pendiente && ahora>pendiente.vence) carrera.pendiente=null;
  else if (pendiente && !carrera.cambio && ahora>=carrera.disponible &&
      s.pl[pendiente.sube].obj===g && ahora-estado.desde>=95) {
    const b=s.pl[pendiente.otro].obj;
    if (b?.visible && b.parent===s.board && !s.pl[pendiente.sube].out && !s.pl[pendiente.otro].out) {
      carrera.pendiente=null;
      carrera.disponible=ahora+4600;
      cita.a=g; cita.b=b; cita.n++; cita.turno=s.cur; cita.desde=ahora;
      cita.cruce=pendiente; cita.proxima=ahora+4400;
      G.FZ_OIDO?.evento?.('remontada');
    }
  }
  if (cita.a) {
    const otro=g===cita.a ? cita.b : cita.a;
    if (s.cur!==cita.turno || ahora-cita.desde>=(cita.cruce ? 1940 : 1720) ||
        !otro.visible || otro.parent!==s.board || (!cita.cruce && ahora-libres.get(otro).ultimo>260)) {
      cita.a=cita.b=null;
    }
    if (!cita.a) return;
    if (carrera) {
      estado.pausa=null;
      estado.proxima=cita.desde+3370+433*((estado.indice+s.cur)%4);
    }
    if (cita.a===g || cita.b===g) return cita;
    // Los testigos siguen el intercambio sin imitar a la pareja. También
    // tienen un pequeño gesto si están al otro extremo del tablero.
    return presente && ahora-estado.desde>340 ? cita : null;
  }
  // Si nadie está al alcance, mirar brevemente al rival o al que juega.
  // Mantener un reloj distinto por personaje y alternar con el reposo.
  if (presente && estado.indice!==s.cur) {
    if (ahora>=estado.proxima) {
      const rival=carrera.filas[estado.indice]?.rival;
      const a=(s.pl[rival] || s.pl[s.cur])?.obj;
      if (a?.visible && a.parent===s.board && a!==g) {
        estado.pausa={a,desde:ahora,n:-ahora,sola:true};
      }
      estado.proxima=ahora+5350+290*((cita.n+estado.indice)%5);
    }
    const p=estado.pausa;
    if (p && ahora-p.desde<1310 && p.a.visible && p.a.parent===s.board) return p;
  }
  // Consultar las distancias únicamente cuando ya se puede empezar.
  // Esperar al menos un segundo después de cualquier reacción prioritaria.
  if (s.pl[s.cur]?.obj!==g || ahora<cita.proxima || ahora-estado.desde<1160) return;
  if (s.pl[s.cur].out || g.parent!==s.board) return;
  cita.proxima=ahora+180;
  let vecino=-1, mejor=Infinity;
  for (let j=0;j<s.pl.length;j++) {
    const p=s.pl[j], b=p.obj, e=libres.get(b);
    if (!b || b===g || p.out || !b.visible || b.parent!==s.board ||
        e?.desde==null || e.turno!==s.cur || ahora-e.ultimo>180 || ahora-e.desde<930) continue;
    const x=b.position.x-g.position.x, z=b.position.z-g.position.z, d=Math.hypot(x,z);
    if (d<.82 || d>3.9 || Math.abs(b.position.y-g.position.y)>.75) continue;
    const frente=o=>x*Math.sin(o.rotation.y)+z*Math.cos(o.rotation.y);
    if (frente(g)<-.24*d || frente(b)>.24*d) continue;
    const rival=carrera?.filas[s.cur]?.rival===j || frecuencia(s,s.cur,j)>=2;
    const coste=d+(j===cita.anterior ? 1.65 : 0)-(rival ? .85 : 0);
    if (coste<mejor) { vecino=j; mejor=coste; }
  }
  if (vecino<0) return;
  const invita=(cita.n+(s.round||0))%2===0;
  const i=invita ? s.cur : vecino, j=invita ? vecino : s.cur;
  cita.a=s.pl[i].obj; cita.b=s.pl[j].obj;
  cita.cruce=null;
  cita.anterior=vecino; cita.desde=ahora; cita.turno=s.cur;
  cita.proxima=ahora+7200+420*((cita.n+vecino)%4);
  cita.n++;
  s.st.rostrosMesa?.conversar?.(i,j,matiz(s,i,j));
  G.FZ_OIDO?.gesto?.(s,i,j);
  return cita;
}
// El gesto se compone sobre los límites de brazos y orejas del relevo.
// En una conversación hay una sola llamada por frase. En la ruta manda
// el reloj del trayecto, incluso si la CPU juega a velocidad rápida.
G.FZ_ENCUENTRO = (g,id) => {
  const saludo=G.FZ_ANIM?.relevo;
  if (!saludo || localStorage.kFzVida==='0' || localStorage.kFzFirmas==='0' ||
      localStorage.kFzAnim==='0' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Duración de la frase corporal, asentimiento, ladeo y amplitud al hablar.
  const perfil=({
    neko:[.79,.065,.095,.93], kitsune:[.94,.085,-.073,.86], kappa:[.87,.083,-.065,.81],
    komaa:[.75,.081,.038,.9], komaun:[.98,.119,-.042,.66], inoshishi:[.82,.098,.032,.87],
    raijin:[.76,.073,.054,.91], kodama:[1.03,.092,.098,.89], ryu:[1.12,.096,.037,.82],
    grulla:[1.18,.112,.063,.76], fenix:[.93,.079,-.061,.96], tengu:[.88,.071,-.056,.78],
    samurai:[.92,.133,.014,.77], zumian:[.95,.141,-.021,.89], geisha:[1.08,.12,.064,.75],
    monje:[1.23,.14,.017,.56], buda:[1.2,.116,-.032,.57], hakuryu:[1.11,.095,0,.72]
  })[id];
  if (!perfil) return;
  const [duracion,venia,ladeo,amplitud]=perfil;
  const pulso = t => t>0 && t<1 ? Math.sin(Math.PI*t)**2 : 0;
  const limitar = (a,m) => Math.max(-m,Math.min(m,a));
  // Anticipación ocular, lado favorito, fracción de sonrisa, respuesta
  // palpebral y contrapunto del hombro. Los ojos se adelantan al resto
  // del gesto. No se lanza una animación nueva por cada sílaba.
  const [latencia,preferido,sonrisa,ojosVivos,hombro]=({
    neko:[.04,-1,.84,.72,.59],  kitsune:[.064,1,.95,.56,.32],
    komaa:[.05,1,.76,.82,.78],  komaun:[.1,-1,.64,.48,.61],
    kappa:[.081,1,.61,.94,.64], kodama:[.092,-1,.59,.98,.52],
    zumian:[.095,1,.7,.51,.93], inoshishi:[.077,-1,.48,.63,.85],
    samurai:[.059,1,.52,.43,.74],geisha:[.078,-1,.93,.38,.56],
    monje:[.138,1,.62,.44,.59], buda:[.12,-1,.78,.33,.49],
    grulla:[.107,-1,.81,.68,.32],fenix:[.058,1,.7,.84,.65],
    ryu:[.087,-1,.74,.72,.76],  hakuryu:[.104,1,.62,.59,.37],
    raijin:[.056,-1,.65,.89,.89],tengu:[.074,1,.61,.83,.72]
  })[id];
  let visita, voz, inicio, gesto, memoria, alterna=1;
  const actuar = (firma,t,rumbo,modo,pena=false) => {
    const pasa=modo==='pasa', espera=modo==='espera', escucha=modo==='escucha';
    const breve=pasa || espera, habla=modo==='habla', responde=modo==='responde';
    const u=Math.max(0,Math.min(1,t));
    const saluda=pulso((u-.04)/.62), asiente=pulso((u-.29)/.56);
    const fuerza=amplitud*(pasa ? .27 : espera ? .66 : escucha ? .50 : pena ? .36 : 1);
    const r=firma(u,rumbo);
    r.encuentro=true;
    r.dialoga=habla || escucha;
    r.escucha=escucha;
    r.pulso=saluda;
    r.asiente=asiente;
    r.penaVoz=pena;
    // Giro más corto al cruzarse. No seguir al otro con la nuca
    // cuando ya ha pasado ni estirar el cuello en curvas cerradas.
    r.giro=limitar(r.giro,pasa ? .19 : .31);
    r.alto=limitar(fuerza*r.alto+venia*((responde || escucha ? -.80 : .52)*saluda
      + (responde || escucha ? .48 : -.85)*asiente),breve ? .095 : .19);
    r.lado=limitar(fuerza*r.lado+ladeo*(responde || escucha ? -1 : 1)*asiente,.15);
    r.brazo*=fuerza; r.libre*=fuerza; r.codo*=fuerza; r.otro*=fuerza;
    r.acento*=fuerza;
    r.pecho=breve ? 0 : (pena ? .57 : responde || escucha ? .81 : .38)*asiente - .23*saluda;
    r.palmas=breve || pena ? 0 : fuerza*(.79*saluda+.31*asiente);
    // Primero descubrir la palma, contestar con las rodillas y terminar
    // con el pecho. Mantener cortos los brazos cuando comparten casilla.
    const ver=modo==='llega' || responde;
    r.giraPalma=breve || pena ? 0 : fuerza*pulso((u-.12)/.68);
    r.flexion=ver ? (.19*saluda+.43*asiente)*fuerza : 0;
    r.carga=ver ? r.sentido*(.55*saluda-.36*asiente)*fuerza : 0;
    if(ver && r.vecino) {
      const d=g.position.distanceTo(r.vecino.position);
      const cabe=limitar((d-.77)/.72,1);
      if(cabe<1) {
        const arco=.44+.56*Math.max(0,cabe);
        r.brazo*=arco; r.libre*=arco; r.palmas*=arco;
        r.giraPalma*=arco;
        r.pecho=limitar(r.pecho+.33*asiente,.85);
      }
    }
    r.cara=pena ? null : r.cara;
    return r;
  };
  // No programar temporizadores. Una segunda visita sustituye a la
  // anterior, y la escena puede cambiar antes de llegar al último cuadro.
  const citar = (vecino,modo,ms,ahora) => {
    const firma=vecino && saludo(id,g,vecino);
    if (!firma || !(ms>0)) return false;
    const espera=modo==='responde' ? .16 : modo==='pasa' ? .23 : modo==='espera' ? .10 : 0;
    const s=G._fz?.();
    const i=s?.pl?.findIndex(p=>p.obj===g),j=s?.pl?.findIndex(p=>p.obj===vecino);
    const motivo=modo==='llega'?matiz(s,i,j):modo==='responde'?matiz(s,j,i):null;
    visita={vecino,firma,modo,inicio:ahora+espera*ms,fin:ahora+ms,motivo};
    return true;
  };
  const paso = (ahora,permitido) => {
    if (!visita) return;
    const {vecino,firma,modo,inicio,fin}=visita;
    if (!permitido || ahora>=fin || !vecino.visible || vecino.parent!==g.parent) {
      visita=null;
      return;
    }
    const dx=vecino.position.x-g.position.x, dz=vecino.position.z-g.position.z;
    const ang=Math.atan2(dx,dz)-g.rotation.y;
    const rumbo=Math.atan2(Math.sin(ang),Math.cos(ang));
    if ((modo==='pasa' || modo==='espera') && Math.abs(rumbo)>1.77) return;
    const r=actuar(firma,(ahora-inicio)/(fin-inicio),rumbo,modo);
    if(modo!=='llega' && modo!=='responde')return r;
    // El visitante reconoce al compañero y este devuelve el saludo. El
    // impulso se resuelve dentro de los mismos 900 ms, también con la CPU.
    // Los perfiles modulan el desfase del párpado, la oreja y la reverencia.
    const motivo=visita.motivo;
    const rival=motivo==='desafio'||motivo==='revancha';
    const amigo=motivo==='alianza'||motivo==='reunion';
    const anima=motivo==='firme'||motivo==='apoyo';
    const llega=modo==='llega';
    const u=r.relevo;
    const nota=pulso((u-.018)/.47);
    const oye=pulso((u-.14-latencia)/.55);
    const venia=pulso((u-.27-latencia)/.51);
    const feliz=pulso((u-.32-latencia)/.61);
    const recoge=pulso((u-.51)/.48);
    r.visita=true;
    r.memoria=motivo;
    r.atencion=nota*ojosVivos*(anima?.43:rival?.69:1);
    r.desafio=rival?.81*oye:0;
    r.consuelo=anima?(llega?.58:.69)*oye:0;
    r.cierre=(amigo?.99:anima?.62:rival?.13:.42)*pulso((u-.17-latencia)/.32);
    r.risa=Math.min(1,sonrisa*((amigo?1.34:anima?.78:rival?.61:1.12)*feliz+.27*recoge));
    r.oreja=preferido*(.68*nota-.48*venia+.36*recoge);
    r.pecho=limitar(r.pecho+(anima?.29:rival?-.27:.12)*venia,1);
    r.alto=limitar(r.alto+(rival?.053:-.067)*venia+.074*recoge,.19);
    r.lado=limitar(r.lado+ladeo*(llega?-.61:.53)*oye,.15);
    // La cabeza compensa parte de la apertura de los hombros frente
    // a cámara. La pupila sólo corrige el ángulo que queda por recorrer.
    r.giro=limitar(rumbo,.36)*r.foco;
    return r;
  };
  const frase = (linea,otro,ahora,rumbo,habla) => {
    if (linea!==voz) {
      voz=linea;
      inicio=ahora;
      gesto=saludo(id,g,otro);
      const s=G._fz?.();
      const i=s?.pl?.findIndex(p=>p.obj===g),j=s?.pl?.findIndex(p=>p.obj===otro);
      memoria=habla?matiz(s,i,j):matiz(s,j,i);
      alterna=-alterna;
    }
    const t=((ahora-inicio)*.001-(habla ? 0 : .12))/duracion;
    if (!gesto || t<0 || t>=1) return;
    const pena=linea.evento==='pierde'||linea.evento==='auch'||linea.evento==='enojo';
    const r=actuar(gesto,t,rumbo,habla ? 'habla' : 'escucha',pena);
    // El interlocutor recoge la intención con algo de retraso. Una
    // noticia inesperada se resuelve en una sonrisa y una mala en apoyo.
    const sorpresa=linea.evento==='wow'||linea.evento==='objeto'||linea.evento==='goshuin';
    const reto=linea.evento==='turno'||linea.evento==='visita';
    const cejas=pulso(t/.43), eco=pulso((t-.26)/.71);
    r.atencion=cejas*(sorpresa?.94:pena?.37:reto?.53:.68);
    r.cierre=pulso((t-.27)/.23)*(pena?.64:habla?.21:.32);
    r.consuelo=pena?pulso((t-.09)/.67):0;
    r.risa=eco*(pena?(habla?0:.39):reto?.67:.93)*amplitud;
    // El hablante busca aprobación después del acento. Quien escucha
    // baja la vista a su boca y vuelve a mirarle a los ojos antes del
    // asentimiento. Un segundo pestañeo breve remata el gesto cómplice.
    const duda=pulso((t-(habla?.31:.19))/.39);
    const vuelve=pulso((t-(habla?.59:.51))/.36);
    r.vistaX=(.089*cejas-.058*duda+.096*vuelve)*r.sentido;
    r.vistaY=(pena?-.094:.073)*cejas+(pena?.061:-.03)*eco
      -(habla?.036:.086)*duda+.057*vuelve;
    r.atencion=Math.max(r.atencion,vuelve*(pena?.19:habla?.29:.51));
    r.cierre=Math.max(r.cierre,pulso((t-(habla?.69:.58))/.19)*(pena?.53:reto?.19:.43));
    r.risa=Math.min(1,r.risa+(pena?.03:.16)*vuelve*amplitud);
    r.pecho=limitar(r.pecho+(habla?-.13:.18)*duda-.14*vuelve,1);
    r.giro=limitar(r.giro+.047*r.sentido*pulso((t-.52)/.45),.34);
    // La reacción más marcada solo llega en acentos reales. Al responder
    // con auriculares se usa el tiempo audible, no el del mezclador.
    const reaccion=K.VOZ?.inflexionFrase;
    const u=reaccion?.(linea,habla?0:latencia)||0;
    const v=reaccion?.(linea,(habla?0:latencia)+.082)||0;
    const ecoVoz=pulso((t-.36-latencia)/.49);
    const busca=pulso((t-.055-latencia)/.34);
    r.tono=u*ojosVivos;
    r.oreja=(.46*u+.28*busca-.63*v)*preferido;
    r.vistaX=limitar(r.vistaX+preferido*(.054*busca+.039*u-.06*v)*alterna,.16);
    r.vistaY=limitar(r.vistaY+(pena?-.043:.038)*u-.027*v,.152);
    r.atencion=Math.min(1,r.atencion*(.72+.3*ojosVivos)+.32*r.tono);
    r.cierre=Math.min(.88,r.cierre*(1-.33*u)+.15*ecoVoz*v);
    r.risa=Math.min(1,r.risa*(.61+.43*sonrisa)+sonrisa*(pena?.08:.22)*v);
    r.pecho=limitar(r.pecho+hombro*(.26*v-.16*u),1);
    r.giraPalma=Math.min(1,r.giraPalma+.17*hombro*v*(pena?.12:habla?1:.34));
    r.alto=limitar(r.alto+venia*(.51*u-.63*v),.19);
    r.alto=limitar(r.alto+r.vistaY*.62,.19);
    r.lado=limitar(r.lado+ladeo*((pena?-.54:.42)*eco+.58*busca*alterna-.33*v),.15);
    // La mirada apunta a la posición animada del rostro, también en
    // desniveles. Al hablar a cámara se mantienen los movimientos propios.
    const mirada=contacto(r);
    if(mirada){
      r.alto=limitar(r.alto+.61*mirada.inclinacion,.19);
      r.vistaX=limitar(.75*r.vistaX+mirada.x,.16);
      r.vistaY=limitar(.77*r.vistaY+mirada.y,.152);
    }
    // Tiempos distintos para quien lanza la frase y quien corresponde.
    // El contacto visual se recupera antes de que los hombros se suelten.
    const respuesta=pulso((t-(habla?.22:.35))/.63);
    const timido=memoria==='firme' || pena, amigo=memoria==='alianza';
    r.memoria=memoria;
    r.pacto=0;r.revancha=0;
    r.desafio=memoria==='desafio'&&!pena?pulso((t-.095)/.47):0;
    if(!pena&&(memoria==='reunion'||memoria==='revancha')){
      // Amigos ayer, hoy se desafían. La primera mirada comprueba la mano
      // del otro, la siguiente va a los ojos. La respuesta llega a destiempo
      // a propósito. Nunca abrir el abanico sobre la cara del interlocutor.
      const pacto=memoria==='reunion';
      const tono=pulso((t-.016)/.55), toque=pulso((t-(habla?.23:.18))/.59);
      const acepta=pulso((t-(habla?.47:.43))/.51);
      const respiro=pulso((t-(habla?.25:.35))/.24);
      const impulso=pacto?toque:tono;
      r.pacto=pacto?Math.max(.45*toque,acepta):0;
      r.revancha=pacto?0:impulso;
      r.giro=limitar(r.giro+(pacto?.074:.108)*r.sentido*impulso,.4);
      r.lado=limitar(r.lado+(pacto?-.109:.086)*r.sentido*toque,.17);
      r.alto=limitar(r.alto+(pacto?-.091:.081)*tono+(pacto?.073:-.085)*toque+.051*acepta,.19);
      r.pecho=limitar(r.pecho+(pacto?.42:-.31)*tono+(pacto?-.34:.34)*toque,1);
      r.atencion=Math.min(1,r.atencion+.35*tono+(pacto?.15:.39)*acepta);
      r.cierre=Math.max(r.cierre,(pacto?.81:.29)*respiro);
      r.risa=Math.min(1,pacto?.39*tono+.94*acepta:r.risa*(1-.91*tono)+.47*acepta);
      r.desafio=pacto?.24*tono:.96*tono;
      r.vistaY=limitar(r.vistaY-.10*toque+.059*acepta,.152);
      r.vistaX=limitar(r.vistaX+.085*r.sentido*(tono-.87*toque+.59*acepta),.16);
      r.oreja+=preferido*.34*(tono-acepta);
      r.flexion=.26*impulso;
      r.carga=r.sentido*.29*(toque-acepta);
      const libre=!/^(geisha|samurai|kappa|tengu)$/.test(id);
      if(libre&&otro!==g&&otro.position.distanceToSquared(g.position)>1.72){
        r.codo=limitar(r.codo+.27*toque-.062*acepta,1.03);
        r.brazo=limitar(r.brazo+.14*impulso,.84);
        r.giraPalma=Math.min(1,r.giraPalma+.46*toque);
        r.palmas=Math.min(1,r.palmas+.37*toque);
      }
    }else if(timido || memoria==='apoyo'){
      r.vistaY=limitar(r.vistaY-.068*busca+.052*respuesta,.15);
      r.consuelo=Math.max(r.consuelo,.54*busca);
      r.pecho=limitar(r.pecho+.23*busca-.19*respuesta,1);
      if(!pena || !habla)r.risa=Math.max(r.risa,.52*respuesta);
    }else if(amigo || memoria==='respiro'){
      r.lado=limitar(r.lado-.086*respuesta*r.sentido,.15);
      r.cierre=Math.max(r.cierre,(amigo?.39:.71)*pulso((t-.24)/.26));
      r.risa=Math.max(r.risa,.85*respuesta);
      r.giraPalma=Math.min(1,r.giraPalma+.22*hombro*respuesta);
    }else if(r.desafio>0){
      r.alto=limitar(r.alto-.086*r.desafio,.19);
      r.pecho=limitar(r.pecho+.18*r.desafio,1);
      r.risa*=1-r.desafio;
    }
    return r;
  };
  // Hay personajes con ojos pintados, otros con los ojos cerrados y un
  // dragón que dibuja su propia curva. Los tres trabajan en coordenadas
  // del mundo. Reutilizar los vectores, incluso en los saludos de turno.
  const T=window.THREE;
  const origen=new T.Vector3(), destino=new T.Vector3(), direccion=new T.Vector3(), boca=new T.Vector3();
  const orientacion=new T.Quaternion();
  const vista={x:0,y:0,inclinacion:0};
  const ojos=(o,out)=>{
    if (o.userData.ojosMundo) o.userData.ojosMundo(out);
    else if (o.userData.flyer && o.userData.retrato) o.userData.retrato(out,direccion,boca);
    else {
      o.getWorldPosition(out);
      out.y+=(o.userData.h || 1.4)*.68;
    }
  };
  const contacto=r=>{
    if (!r.foco || !r.vecino || r.vecino===g || r.lejos) return;
    ojos(g,origen); ojos(r.vecino,destino);
    const v=destino.sub(origen).applyQuaternion(g.getWorldQuaternion(orientacion).invert());
    const d=Math.hypot(v.x,v.z);
    if (!(d>.14) || !Number.isFinite(d+v.y)) return;
    const rumbo=Math.atan2(v.x,v.z);
    const alto=Math.atan2(v.y,d);
    // Al mirar a alguien de cerca, pasar de su gesto a sus ojos.
    // La cabeza conserva su giro. Los ojos no deben sumarlo dos veces.
    vista.x=r.foco*limitar((rumbo-r.giro)*.42,.16);
    vista.y=r.foco*limitar((alto-r.alto)*.62,.13);
    vista.inclinacion=r.foco*limitar(alto*.47,.11);
    return vista;
  };
  const libreta={desde:null,ultimo:0,turno:-1};
  libres.set(g,libreta);
  let numero=0, firma, vecino=-1;
  const espera=(s,libre,ahora)=>{
    const cita=pareja(s,g,libre,ahora);
    if (!cita) { numero=0; firma=null; return; }
    const invita=cita.a===g, otro=invita ? cita.b : cita.a;
    if (cita.n!==numero) {
      vecino=s.pl.findIndex(p=>p.obj===otro);
      firma=saludo(id,g,otro);
      numero=cita.n;
    }
    if (!firma) return;
    const testigo=!invita && cita.b!==g;
    const indice=libreta.indice;
    const fila=carreras.get(s)?.filas[indice];
    const conocido=frecuencia(s,indice,vecino)>=2;
    const pique=conocido || fila?.rival>=0 && s.pl[fila.rival]?.obj===otro;
    const lider=fila?.puesto===1 && carreras.get(s).lider;
    const espera=cita.sola ? 0 : testigo ? .26+.09*((indice+s.cur)%3) :
      invita ? 0 : .16+.42*venia;
    const ritmo=.78+.54*duracion;
    const u=((ahora-cita.desde)*.001-espera)/(testigo ? ritmo*.81 : ritmo);
    if (u<=0 || u>=1) return;
    const a=Math.atan2(otro.position.x-g.position.x,otro.position.z-g.position.z)-g.rotation.y;
    const rumbo=Math.atan2(Math.sin(a),Math.cos(a));
    const lejos=Math.abs(rumbo)>1.99 || otro.position.distanceToSquared(g.position)>72;
    if (lejos && !testigo && !cita.cruce) return;
    const r=actuar(firma,u,lejos ? 0 : rumbo,invita ? 'llega' : 'responde');
    // La primera ficha pregunta con la mirada. La segunda recoge la
    // llamada y devuelve una sonrisa con su propio ritmo y lado preferido.
    r.complice=true;
    r.asombro=pulso((u-.03)/.43)*(invita ? .54 : .97);
    r.duda=invita ? pulso(u/.39) : 0;
    r.alegria=pulso((u-.21)/.78)*amplitud;
    r.cara=null;
    r.lejos=lejos;
    r.giro=lejos ? 0 : limitar(rumbo,.40)*r.foco;
    r.lado=limitar(r.lado+ladeo*(invita ? 1 : -1)*r.alegria,.16);
    // El que recibe sigue la mano del compañero, luego vuelve a mirarle.
    // Los testigos solo acompañan con los ojos. Cada figura conserva su
    // tempo y no es necesario ensanchar las órbitas o escalar la cabeza.
    const replica=!testigo&&!cita.sola&&!lejos;
    const gesto=replica?pulso((u-(invita?.24:.09))/.37):0;
    const vuelve=replica?pulso((u-(invita?.48:.36))/.49):0;
    r.siguePalma=gesto*hombro;
    r.chispa=vuelve*ojosVivos;
    r.recogeRisa=vuelve*sonrisa;
    r.oreja=preferido*(.52*gesto-.31*vuelve);
    r.alto=limitar(r.alto+venia*(.49*vuelve-.32*gesto),.19);
    if (!fila) return r;
    // Primero la sorpresa, después la réplica y por último un gesto
    // amable. Una revancha no convierte en perdedor al jugador adelantado.
    const acento=pulso((u-.18)/.48), segundo=pulso((u-.52)/.43);
    const sorpresa=pulso((u-.015)/.36), respiro=pulso((u-.42)/.16);
    const avanza=invita && cita.cruce, cede=!invita && !testigo && cita.cruce;
    const revancha=conocido || pique && fila.veces>1;
    const animo=fila.puesto===s.pl.length && !cede;
    r.rol=cita.sola ? 'espera' : testigo ? 'testigo' : avanza ? 'remonta' : cede ? 'cede' :
      pique ? 'rival' : lider ? 'lider' : 'sigue';
    r.decision=(revancha ? .64 : pique ? .39 : lider ? .12 : animo ? .46 : .26)*acento;
    r.parpado=(cede ? .84 : testigo ? .28 : .46)*respiro;
    r.pausa=cede ? sorpresa*.48 : 0;
    r.duda=0;
    r.asombro=sorpresa*(cede ? 1 : avanza ? .74 : .42);
    r.alegria=amplitud*pulso((u-(cede ? .38 : .18))/(cede ? .62 : .82));
    const fuerza=testigo ? (cita.sola ? .31 : .51) : cede ? .61 : lider || avanza ? 1 : .82;
    r.brazo*=fuerza; r.libre*=fuerza; r.codo*=fuerza; r.otro*=fuerza;
    r.palmas*=fuerza; r.acento*=fuerza;
    if (avanza && impulso[id]) {
      const [brazo,secundario,codo,acompanante]=impulso[id];
      const alzar=pulso((u-.205)/.685), recoger=pulso((u-.29)/.66);
      const mezclar=(base,grados,peso)=>base+(grados*Math.PI/180-base)*peso;
      r.brazo=mezclar(r.brazo,brazo,alzar);
      r.libre=mezclar(r.libre,secundario,alzar);
      r.codo=mezclar(r.codo,codo,recoger);
      r.otro=mezclar(r.otro,acompanante,recoger);
      r.palmas+=.26*recoger;
      r.acento+=.31*alzar;
    }
    if (animo) {
      // En último lugar se recoge para coger impulso y vuelve a levantar
      // la barbilla. El primero responde al desafío con más tranquilidad.
      r.palmas+=.32*segundo;
      r.acento+=.27*segundo;
    }
    const veniaFinal=cede ? .69 : testigo ? .34 : lider ? -.55 : .22;
    r.pecho=limitar(r.pecho*fuerza+segundo*veniaFinal-.29*acento*(avanza ? 1 : 0),1);
    r.alto=limitar(r.alto*fuerza+venia*(acento*(avanza ? 1 : .28)-segundo*veniaFinal+
      (animo ? .68*segundo-.51*acento : 0)),.19);
    r.lado=limitar(r.lado*fuerza+ladeo*(sorpresa-.48*segundo),.16);
    if (testigo) r.giro*=.71;
    // Un solo personaje emite la llamada. La réplica recoge los
    // acentos que llegan al altavoz, sin disparar un audio adicional.
    if (!cita.sola&&!cita.cruce&&!testigo) {
      const linea=K.VOZ?.intervencion?.();
      if(linea?.evento==='gesto' && (linea.k===id || linea.k===otro.userData.pj)){
        const propio=linea.k===id;
        const acento=K.VOZ.inflexionFrase?.(linea,propio?0:.051+latencia)||0;
        r.asombro=Math.max(r.asombro,ojosVivos*acento*(propio?.65:.91));
        r.giraPalma=Math.min(1,r.giraPalma+hombro*acento*(propio?.26:.12));
        r.alto=limitar(r.alto+(propio?.034:-.046)*acento,.19);
        r.acento+=preferido*acento*(propio?.14:.24);
      }
    }
    const historial=leer(s,indice);
    const saldo=historial?.saldo || 0;
    const historia=!testigo&&!cita.cruce&&!cita.sola&&matiz(s,indice,vecino);
    if(historia==='reunion'||historia==='revancha'){
      // El recuerdo también se entiende sin voz. Una inclinación doble
      // para el reencuentro y una pausa con el ceño firme para el duelo.
      const paz=historia==='reunion', acento=pulso((u-.085)/.45), cierra=pulso((u-.42)/.55);
      r.parpado=Math.max(r.parpado,(paz?.83:.25)*pulso((u-.36)/.18));
      r.alto=limitar(r.alto+(paz?-.083:.076)*acento+.064*cierra,.19);
      r.lado=limitar(r.lado+r.sentido*(paz?-.116:.093)*acento,.16);
      r.decision=paz?.23*acento:.91*acento;
      r.alegria=Math.max((paz?.46:.09)*acento,.94*cierra);
      r.acento+=preferido*.26*(acento-.89*cierra);
      r.giraPalma=Math.min(1,r.giraPalma+.24*acento);
      return r;
    }
    if(!testigo&&!cita.cruce&&historial?.resurge&&s.round-historial.resurge<=1){
      // La mirada regresa primero. El alivio abre los párpados después.
      r.alegria=Math.max(r.alegria,.93*segundo);
      r.parpado=Math.max(r.parpado,.74*acento);
      r.alto=limitar(r.alto-.043*acento+.054*segundo,.19);
    }
    if(!cita.sola&&!testigo&&historial?.cruces?.[vecino]>=4){
      const veterano=historial.cruces[vecino]>=8;
      r.decision=Math.max(r.decision,(veterano?.85:.62)*acento);
      r.alegria=Math.max(r.alegria,(veterano?.97:.7)*segundo);
      r.pecho=limitar(r.pecho+.21*acento-.12*segundo,1);
    }
    if (!cita.cruce && !testigo && !cita.sola && historial?.parejas?.[vecino]>=2) {
      // Una pareja que ha ganado dos veces repite la inclinación del
      // abrazo desde su casilla. La segunda cabeza responde a la primera.
      r.lado=limitar(r.lado-.117*r.sentido*segundo,.16);
      r.parpado=Math.max(r.parpado,.77*segundo);
      r.alegria=Math.max(r.alegria,.95*segundo);
    }
    if (!cita.cruce && !testigo && Math.abs(saldo)>=2) {
      // Después de varias derrotas, recoge el aire y fija la mirada.
      // Con dos victorias levanta el mentón y ofrece una pequeña sonrisa.
      const seguro=saldo>0, energia=.7+.075*Math.abs(saldo);
      const toma=energia*pulso((u-.09)/.61), cierre=energia*pulso((u-.36)/.61);
      r.alto=limitar(r.alto+(seguro?.108:-.094)*toma+.062*cierre,.19);
      r.pecho=limitar(r.pecho+(seguro?-.48:.29)*toma-.37*cierre,1);
      r.decision=seguro?r.decision*.45:Math.max(r.decision,.83*toma);
      r.alegria=seguro?Math.max(.96*toma,r.alegria):.54*cierre;
      r.asombro*=seguro?.63:.19;
      r.parpado=Math.max(r.parpado,(seguro?.32:.17)*cierre);
      r.giraPalma*=seguro?1:.32;
    }
    return r;
  };
  return {citar,paso,frase,espera,contacto};
};
// Zancada de los bípedos. Las mallas tienen longitudes de pierna, ejes
// y tiempos de apoyo distintos. Medimos el ciclo de cada pie sin guardar
// huesos compartidos entre instancias ni cambiar el tiempo del tablero.
const braceos = G.FZ_BRACEO = { otro:[.5,.6], tengu:[.2,.16], inoshishi:[.4,.34], komaa:[.4,.42],
  zumian:[.42,.42], samurai:[.5,.55], neko:[.52,.6], kitsune:[.42,.36], geisha:[.17,.12], yukata:[.18,.14],
  monje:[.13,.06], buda:[.42,.3], fenix:[.36,.34], grulla:[.36,.34], kodama:[.36,.34], kappa:[.42,.4], ryu:[.3,.22] };
G.FZ_ZANCADA = (g, pv, actos, h, id) => {
  if (localStorage.kFzAnim === '0' || id === 'tanuki' || id === 'hakuryu' || localStorage.kFzVida === '0' ||
      localStorage.kFzPaso === '0' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const TH = window.THREE, q = new TH.Quaternion(), pies = [], giros = [];
  const huesos = {};
  g.updateMatrixWorld(true);
  g.traverse(o => { if (o.isBone) huesos[o.name] = o; });
  const tramo = b => {
    // Pasar el eje transversal del peón al padre del hueso en reposo.
    const inv = b.parent.getWorldQuaternion(new TH.Quaternion()).invert();
    const eje = new TH.Vector3(1,0,0).applyQuaternion(inv);
    const parte = {b, eje, previo:b.quaternion.clone(), final:b.quaternion.clone()};
    giros.push(parte);
    return parte;
  };
  const pos = b => b.getWorldPosition(new TH.Vector3());
  for (const lado of ['Left','Right']) {
    const muslo = huesos[lado+'UpLeg'], rodilla = huesos[lado+'Leg'], pie = huesos[lado+'Foot'];
    if (!muslo || !rodilla || !pie) return;
    const a=pos(muslo), b=pos(rodilla), c=pos(pie);
    const largo = a.y - c.y, tibia = b.y - c.y;
    if (!(largo > h*.052 && tibia > h*.02 && tibia < largo)) return;
    const ejeZ=new TH.Vector3(0,0,1).applyQuaternion(pie.parent.getWorldQuaternion(new TH.Quaternion()).invert());
    pies.push({ pie, largo, ejeZ, x:c.x, parte:tibia/largo, muslo:tramo(muslo), rodilla:tramo(rodilla),
      tobillo:tramo(pie), lado:Math.sign(c.x) || (lado==='Left' ? 1 : -1) });
  }
  const hombros=[];
  for(const lado of ['Left','Right']) {
    const b=huesos[lado+'Arm'], a=huesos[lado+'ForeArm'], m=huesos[lado+'Hand'];
    if(b) hombros.push({p:tramo(b),c:a&&tramo(a),b,a,m,brazo:new TH.Vector3(),ante:new TH.Vector3(),lado:pos(b).x>0 ? 1 : -1});
  }
  const acompana = ({neko:.19, kitsune:.20, zumian:.11, kappa:.16, monje:.045, buda:.043,
    grulla:.047, fenix:.054, tengu:.061, geisha:.038, samurai:.16, kodama:.15, raijin:.056})[id] || .115;
  // Recorrido del hombro y doblez del codo (radianes), medidos en cada malla.
  const [braceo,codos] = braceos[id] || braceos.otro;
  // Las túnicas y las formas de una pieza admiten menos apertura. La
  // rodilla de las figuras de patas cortas recoge antes el pie que avanza.
  const margen = ({monje:.19,buda:.22,geisha:.32,yukata:.36,abuelo:.54,shafu:.55,
    zumian:.69,kappa:.7,kodama:.58,inoshishi:.43,raijin:.18,grulla:.68,fenix:.58,
    samurai:.81,neko:.44,tengu:.63,komaa:.74,komaun:.74,mono:.65})[id] || .84;
  // Recibir un premio. El pecho se anticipa a las palmas y la rodilla
  // amortigua su llegada. Límites en radianes y rapidez de la recogida.
  const [venia, palmas, tempo] = ({
    neko:[.093,.24,19], kitsune:[.089,.21,16], kappa:[.11,.22,14],
    komaa:[.08,.18,21], komaun:[.11,.15,12], inoshishi:[.06,.12,18],
    raijin:[.057,.095,22], kodama:[.082,.14,13], ryu:[.079,.15,12],
    grulla:[.12,.064,14], fenix:[.082,.079,19], tengu:[.092,.075,17],
    samurai:[.104,.19,21], zumian:[.095,.17,14], geisha:[.10,.049,12],
    monje:[.124,.04,10], buda:[.068,.04,11]
  })[id] || [0,0,12];
  const pecho = venia && huesos.Spine && tramo(huesos.Spine);
  let inclina=0, recoge=0, flexiona=0;
  const ciclos = new Map(), TAU = 2*Math.PI;
  const muestra = (a, fase) => {
    if (!ciclos.has(a)) ciclos.set(a,pies.map(()=>({cos:0,sen:0,min:Infinity,max:-Infinity})));
    const lista = ciclos.get(a), ang = fase * TAU;
    // Dirección media de cada brazo al andar. Con ella el braceo va de
    // adelante atrás también en los cuerpos que llevan los brazos abiertos.
    if (a===actos.walk) for(const o of hombros) if(o.a&&o.m) {
      const s=pos(o.b), c=pos(o.a), w=pos(o.m);
      o.ante.add(w.sub(c)); o.brazo.add(c.sub(s));
    }
    for (let i=0;i<2;i++) {
      const z = pies[i].pie.matrixWorld.elements[14], f = lista[i];
      f.min = Math.min(f.min,z); f.max = Math.max(f.max,z);
      f.cos += z*Math.cos(ang); f.sen += z*Math.sin(ang);
    }
  };
  const ritmo = (a,original) => {
    const lista = ciclos.get(a);
    if (!lista) return original;
    if (!(a.getClip().duration>0) || lista.some(f => !Number.isFinite(f.cos+f.sen) ||
        f.max-f.min < .016*h || f.max-f.min > 1.2*h)) {
      ciclos.delete(a);
      return original;
    }
    if (!ejes && a===actos.walk) { ejes=true; ejesBrazo(); }
    let recorrido = 0;
    for (let i=0;i<2;i++) {
      const f=lista[i], largo=pies[i].largo;
      f.fase=Math.atan2(f.sen,f.cos);
      f.arco=margen*(a===actos.run ? .213 : .118);
      f.flex=margen*(a===actos.run ? .41 : .285);
      // Recorrido útil del arco de ida y vuelta, descontando la parte
      // que absorbe la rodilla durante el despegue de la suela.
      recorrido += f.max-f.min + 1.53*largo*Math.sin(f.arco);
    }
    const velocidad = recorrido/a.getClip().duration;
    lista.listo = true;
    return velocidad>0 ? velocidad : original;
  };
  const ejesBrazo=()=>{
    const frente=new TH.Vector3(0,0,1);
    for(const o of hombros) {
      if(!o.c || !(o.brazo.lengthSq()>1e-8) || !(o.ante.lengthSq()>1e-8)) continue;
      const base=o.b.parent.getWorldQuaternion(new TH.Quaternion()).invert();
      const eje=o.brazo.normalize().cross(frente);
      if(eje.lengthSq()<.05) continue;
      o.p.eje.copy(eje.normalize()).applyQuaternion(base);
      // El codo dobla hacia delante y un poco hacia arriba.
      const doble=o.ante.normalize().cross(frente.clone().setY(.45).normalize());
      if(doble.lengthSq()>.05) o.c.eje.copy(doble.normalize()).applyQuaternion(o.b.getWorldQuaternion(new TH.Quaternion()).invert());
      else o.c=null;
      o.propio=true;
    }
  };
  let ejes=false, aplicado=false, carga=0, curva=0, inercia=0, torsion=0, repartoSaludo=0;
  // La altura final del recorrido incluye los puentes y el rodeo de otro
  // jugador. Tomar su desplazamiento real en lugar de suponer que el
  // desnivel es constante hasta la casilla siguiente.
  const adaptar=localStorage.kFzApoyo!=='0' && localStorage.kFzTerreno!=='0';
  const anterior=new TH.Vector3(), plano={x:0,z:0,ajuste:0};
  let indice=-1, sobreTablero=false, pulso=0, descanso=0, cargaIzq=0;
  const terreno=(dt,paso,pausa,ocupado)=>{
    const s=adaptar && G._fz?.();
    if (!dt || !s?.board || s.st?.s!==s.board || g.parent!==s.board || !s.pl ||
        g.userData.aparta || g.userData.ride || g.userData.post || G.FZ_CURM) {
      sobreTablero=false;
      plano.x=plano.z=descanso=cargaIzq=0;
      return;
    }
    if (s.pl[indice]?.obj!==g) indice=s.pl.findIndex(p=>p.obj===g);
    const jugador=s.pl[indice];
    if (!jugador) { sobreTablero=false; plano.x=plano.z=descanso=cargaIzq=0; return; }
    const p=g.position, dx=p.x-anterior.x, dz=p.z-anterior.z, dy=p.y-anterior.y;
    anterior.copy(p);
    const distancia=Math.hypot(dx,dz);
    let x=0, z=0;
    const giro=g.rotation.y, sn=Math.sin(giro), cs=Math.cos(giro);
    if (!sobreTablero || distancia>.38*h || Math.abs(dy)>.21*h || dt>=.12) {
      plano.x=plano.z=descanso=cargaIzq=0;
      seguir=false;
      sobreTablero=true;
    } else if (distancia>.0003*h && Math.abs(dy)<.61*distancia) {
      const subida=Math.max(-.21,Math.min(.21,dy/distancia));
      x=subida*dx/distancia; z=subida*dz/distancia;
    } else if (distancia<=.0003*h && !s.tiles?.[jugador.pos]) {
      // Pausa en mitad de una pendiente sin una casilla de referencia.
      x=plano.x*cs+plano.z*sn; z=plano.z*cs-plano.x*sn;
    }
    // Tangente de la misma tapa convexa que define la altura de la ficha.
    // Si comparten casilla cada personaje está a un lado distinto del centro.
    const tile=g.userData.alzaCasilla && s.tiles?.[jugador.pos];
    if (tile?.alza && tile.g?.position) {
      const pos=tile.g.position;
      x-=1.64*tile.alza*(p.x-pos.x);
      z-=1.64*tile.alza*(p.z-pos.z);
    }
    const interpolar=1-Math.exp(-dt*26);
    plano.x+=(Math.max(-.16,Math.min(.16,cs*x-sn*z))-plano.x)*interpolar;
    plano.z+=(Math.max(-.21,Math.min(.21,sn*x+cs*z))-plano.z)*interpolar;
    if (Math.abs(plano.x)+Math.abs(plano.z)<.0001) plano.x=plano.z=0;
    // Respiración en contrapposto. Cambiar de pierna sin deslizar el
    // modelo por encima de las suelas ni balancearse al lanzar el dado.
    pulso+=dt*(.91+tempo*.032);
    const t=pulso+indice*2.27;
    const reposo=ocupado || g.userData.gaze || g.userData.viajeActivo ? 0 : pausa;
    descanso+=(reposo*(.77*Math.sin(t)+.23*Math.sin(t*2.15))-descanso)*(1-Math.exp(-dt*6));
    if (paso<.001) cargaIzq=0;
  };
  // El clip describe el paso en el sitio. Medir el tobillo de apoyo en
  // el mundo permite compensar también un cambio de ritmo o de rumbo.
  // Sólo se desplaza el modelo dentro de la ficha, nunca su colisión.
  const previos = [new TH.Vector3(),new TH.Vector3()];
  const delta = new TH.Vector3(), ajuste = new TH.Vector3();
  let apoyoIzq=.5, antes=0, despues=0, antesZ=0, despuesZ=0, freno=0, apoyoReal=0, fondo=1, seguir=false;
  const plantar = (dt, inv) => {
    plano.ajuste=0;
    if (!aplicado || !apoyoReal) { seguir=false; ajuste.set(0,0,0); return plano; }
    // Las matrices ya están actualizadas por la huella vertical. El apoyo
    // más bajo manda, con un relevo corto al cruzarse las dos suelas.
    const f=inv.elements, a=pies[0].pie.matrixWorld.elements, b=pies[1].pie.matrixWorld.elements;
    const dx=b[12]-a[12], dz=b[14]-a[14], altura=b[13]-a[13];
    const dy=f[1]*dx+f[5]*altura+f[9]*dz-plano.x*(f[0]*dx+f[4]*altura+f[8]*dz)
      -plano.z*(f[2]*dx+f[6]*altura+f[10]*dz);
    // Relevo continuo del apoyo. Al nivelarse los tobillos, trasladar
    // el peso a la nueva pierna sin saltar de una suela a la otra por
    // una variación de milímetros. El giro del cuerpo llega después.
    const relevo=Math.max(0,Math.min(1,.5+dy/(h*.032)));
    const meta=relevo*relevo*(3-2*relevo);
    apoyoIzq=seguir ? apoyoIzq+(meta-apoyoIzq)*(1-Math.exp(-dt*42)) : meta;
    const izq=apoyoIzq;
    if (sobreTablero) cargaIzq+=((izq-.5)*2*pies[0].lado-cargaIzq)*(1-Math.exp(-dt*14));
    if (seguir && dt>0 && dt<.1) {
      delta.set((a[12]-previos[0].x)*izq+(b[12]-previos[1].x)*(1-izq),
                (a[13]-previos[0].y)*izq+(b[13]-previos[1].y)*(1-izq),
                (a[14]-previos[0].z)*izq+(b[14]-previos[1].z)*(1-izq));
      const x=f[0]*delta.x+f[4]*delta.y+f[8]*delta.z;
      const z=f[2]*delta.x+f[6]*delta.y+f[10]*delta.z;
      // Soltar gradualmente la planta al detenerse. Una mudanza, un salto
      // o una pausa larga cancelan la referencia sin arrastrarla.
      if (x*x+z*z < h*h*.012) {
        // Promediar el impulso durante el cuadro. La misma pisada no debe
        // recibir una corrección mayor al bajar temporalmente de 60 a 30 Hz.
        const tasa=dt*(9+14*(1-apoyoReal)), retener=Math.exp(-tasa);
        const anclar=(1-retener)/tasa;
        ajuste.multiplyScalar(retener)
          .addScaledVector(delta.set(x,0,z*fondo),-.9*anclar*apoyoReal)
          .clampLength(0,h*.034*Math.min(1,apoyoReal*3));
      } else ajuste.set(0,0,0);
    } else ajuste.set(0,0,0);
    seguir=true;
    previos[0].set(a[12],a[13],a[14]);
    previos[1].set(b[12],b[13],b[14]);
    despues=pv.position.x+=ajuste.x;
    despuesZ=pv.position.z+=ajuste.z;
    plano.ajuste=plano.x*ajuste.x+plano.z*ajuste.z;
    return plano;
  };
  const undo = () => {
    if (!aplicado) return;
    for(const p of giros) if (p.b.quaternion.equals(p.final)) p.b.quaternion.copy(p.previo);
    if (pv.position.x===despues) pv.position.x=antes;
    if (pv.position.z===despuesZ) pv.position.z=antesZ;
    aplicado=false;
  };
  const girar = (p, ang) => {
    p.previo.copy(p.b.quaternion);
    p.b.quaternion.premultiply(q.setFromAxisAngle(p.eje,ang)).normalize();
    p.final.copy(p.b.quaternion);
  };
  const gesto = {peso:0,correr:0,avance:0,banco:0,retardo:0,vaiven:0,curva:0};
  const tick = (dt,activos,dV,giro,premio) => {
    if (!dt || g.userData.ride || g.userData.post) {
      terreno(0,0,0,true);
      carga=curva=inercia=torsion=inclina=recoge=flexiona=repartoSaludo=0;
      seguir=false;
      apoyoReal=freno=0;
      return null;
    }
    let peso=0, correr=0, apoyo=0, vaiven=0, pausa=0;
    for(const a of activos) {
      if (a===actos.idle) pausa=a.getEffectiveWeight();
      if (!ciclos.get(a)?.listo) continue;
      const w=a.getEffectiveWeight();
      peso+=w;
      if(a===actos.run)correr+=w;
    }
    // La reverencia de relevo también tiene apoyo. Conservar la suela
    // mientras el brazo se ofrece y al interrumpir el saludo para caminar.
    const saludo=premio?.encuentro || premio?.relevo!=null;
    // El gesto se disuelve con el clip de espera si se inicia un paso.
    const salto=g.userData.aparta?.flexion || 0;
    if (pausa && venia && (salto || premio?.propio || saludo || inclina || recoge || flexiona)) {
      const r=premio?.propio && premio;
      const ver=r ? r.sorpresa : 0, caer=r ? r.pena : 0;
      const alzar=r && !r.pierde ? Math.max(0,r.acento) : 0;
      const tomar=r ? (r.objeto ? .8*r.sonrisa : r.risa) : 0;
      const arco=saludo ? premio.pecho :
        (r?.sello ? .87 : -.28)*ver - .62*alzar + .64*tomar + caer;
      const manos=saludo ? premio.palmas : .4*alzar + .75*tomar - .22*caer;
      inclina += (arco-inclina)*(1-Math.exp(-dt*tempo));
      recoge += (manos-recoge)*(1-Math.exp(-dt*tempo*.84));
      flexiona += (Math.max(salto,premio?.flexion||0,.58*ver + .94*tomar + .74*caer) - flexiona)*(1-Math.exp(-dt*tempo*.72));
      if (!r && Math.abs(inclina)+Math.abs(recoge)+flexiona < .001) inclina=recoge=flexiona=0;
    } else inclina=recoge=flexiona=0;
    const impulso=Math.tanh(dV/(h*6.4)), viraje=Math.tanh(giro*.32);
    // El torso recibe la frenada antes que la rodilla. La ficha y su
    // colisión siguen en su sitio. Un teletransporte no da un empujón.
    inercia += (impulso*peso-inercia)*(1-Math.exp(-dt*13));
    curva += (viraje*peso-curva)*(1-Math.exp(-dt*11));
    torsion += (curva-torsion)*(1-Math.exp(-dt*9));
    carga += ((Math.abs(inercia)+.39*Math.abs(curva))-carga)*(1-Math.exp(-dt*17));
    // Recoger el peso al frenar. La flexión llega después del torso y
    // desaparece con el último paso, sin reutilizarla en otra acción.
    freno += (Math.max(0,-inercia)-freno)*(1-Math.exp(-dt*15));
    apoyoReal=salto ? 0 : Math.min(1,peso*2.7)*(g.userData.viajeActivo ? .46 : 1);
    // Los tambores de Raijin descansan sobre sus patas cortas. Amortiguar
    // el avance en carrera, recuperándolo en cuanto empieza a frenar.
    if (id==='raijin') fondo=1-.74*correr*(1-Math.min(1,Math.max(0,-inercia)*7));
    if (peso<.001 || !apoyoReal) seguir=false;
    terreno(dt,peso,pausa,premio);
    // No saltar de un pie al otro cuando el interlocutor se aleja.
    // El filtro sigue el ritmo de rodilla de cada personaje.
    const metaReparto=pausa && venia && saludo ? premio.carga||0 : 0;
    if(metaReparto || repartoSaludo){
      repartoSaludo+=(metaReparto-repartoSaludo)*(1-Math.exp(-dt*tempo*1.25));
      if(!pausa || !metaReparto && Math.abs(repartoSaludo)<.001)repartoSaludo=0;
    }
    if(peso<.001 && !repartoSaludo && !inclina && !recoge && !flexiona && !descanso && !plano.x && !plano.z) return null;
    const otraCarga=saludo ? 0 : premio?.carga||0;
    const reparto=cargaIzq*peso+(descanso+repartoSaludo+otraCarga)*pausa;
    const suelo=Math.min(1,pausa+peso);
    if (pecho) girar(pecho,venia*inclina*pausa);
    for(let i=0;i<2;i++) {
      const f=pies[i];
      let muslo=0, rodilla=0, tobillo=0;
      if (flexiona || freno) {
        // Repartir el giro según las longitudes reales. La suma de los
        // tres giros es cero. La suela no cabecea durante la reverencia.
        rodilla=margen*(.62*flexiona*pausa+.53*freno*apoyoReal);
        muslo=-Math.atan2(f.parte*Math.sin(rodilla),1-f.parte+f.parte*Math.cos(rodilla));
        tobillo=-muslo-rodilla;
      }
      for(const a of activos) {
        const ciclo=ciclos.get(a);
        if (!ciclo?.listo) continue;
        const w=a.getEffectiveWeight(), c=ciclo[i];
        const fase=TAU*a.time/a.getClip().duration-c.fase;
        const paso=Math.sin(fase), adelantado=Math.cos(fase);
        const amplitud=c.arco*(1-.18*curva*f.lado+.14*inercia);
        const alza=Math.max(0,-paso*.87-adelantado*.49);
        const recoge=c.flex*alza*alza+(.14*carga+.025*(1+paso))*margen;
        // Doblar alrededor de la rodilla, conservando el largo de muslo y
        // espinilla. La suela acompaña el talón al despegar sin girar dedos.
        const abre=-amplitud*adelantado;
        muslo+=w*(abre-recoge*f.parte);
        rodilla+=w*recoge;
        tobillo-=w*(abre*.72+recoge*(1-f.parte)*.69);
        apoyo+=.5*w*f.lado*paso;
        vaiven+=.5*w*f.lado*(adelantado+.23*paso);
      }
      // La pierna más alta recoge la rodilla. Resolver el ángulo de la
      // cadera con los largos reales mantiene la orientación del tobillo.
      const desnivel=Math.max(0,plano.x*f.x);
      const cargaPie=Math.max(0,-reparto*f.lado);
      const recogePie=suelo*margen*(Math.min(.29,desnivel*4/f.largo)+.13*cargaPie);
      if (recogePie) {
        const cadera=-Math.atan2(f.parte*Math.sin(recogePie),1-f.parte+f.parte*Math.cos(recogePie));
        muslo+=cadera; rodilla+=recogePie; tobillo-=cadera+recogePie;
      }
      const flex=suelo*(.4+.6*margen);
      tobillo-=Math.atan(plano.z)*flex;
      girar(f.muslo,muslo);
      girar(f.rodilla,rodilla);
      girar(f.tobillo,tobillo);
      if (plano.x) {
        f.pie.quaternion.premultiply(q.setFromAxisAngle(f.ejeZ,Math.atan(plano.x)*flex)).normalize();
        f.tobillo.final.copy(f.pie.quaternion);
      }
    }
    antes=pv.position.x;
    antesZ=despuesZ=pv.position.z;
    despues=pv.position.x=antes+h*(.013-.006*correr)*apoyo;
    aplicado=true;
    const k=g.userData.viajeActivo ? .39 : 1;
    gesto.avance=.093*inercia*peso*k+.22*plano.z*peso;
    gesto.banco=-.093*curva*peso*k-.013*apoyo-.021*reparto-.18*plano.x*suelo;
    gesto.carga=reparto;
    gesto.freno=freno;
    gesto.cuesta=plano.z;
    gesto.retardo=-.116*torsion*peso*k;
    gesto.vaiven=vaiven*(.61+.39*correr);
    gesto.curva=curva*peso*k;
    gesto.peso=peso; gesto.correr=correr;
    gesto.palmas=recoge*pausa*palmas;
    return gesto;
  };
  // Aplicar después de la postura de reposo y deshacer antes de la
  // siguiente mezcla. Los dedos y las muñecas conservan el agarre.
  const cruzar = () => {
    if (!aplicado) return;
    for(const o of hombros) {
      const {p,c,lado}=o;
      // El pepino del kappa está unido al cuerpo: ese brazo solo acompaña.
      if(!o.propio || id==='kappa' && lado<0) { girar(p,acompana*lado*(gesto.vaiven+.41*gesto.curva)-gesto.palmas); continue; }
      // Brazo contrario a la pierna que avanza. En carrera los codos se
      // recogen y el recorrido crece; al soltar la palanca se apaga con el paso.
      const va=-lado*(gesto.vaiven+.41*gesto.curva);
      girar(p,braceo*(1+.35*gesto.correr)*va+gesto.palmas);
      if(c) girar(c,codos*(gesto.peso*(.25+.75*gesto.correr)+.45*va));
    }
  };
  return { muestra,ritmo,tick,cruzar,plantar,undo };
};
})();
// Viajes de tablero. Mallas propias en coordenadas locales, sin partículas
// individuales, texturas descargadas ni llamadas al azar de la partida.
(()=>{
const G=K.games;
// Trazado, sombra, luz, detalle y cadencia. El tiempo por casilla lo lleva pjStep.
const perfiles={
  raijin:['trueno',0x3c366f,0x9385d7,0xffef85,1.6],
  ryu:['ola',0x064baf,0x1cdbe6,0xf6fffe,1],
  kappa:['lluvia',0x16659e,0x8be6ff,0xdefaff,1.2],
  tengu:['viento',0x54346f,0x9370cc,0xdcd4ff,1.25],
  grulla:['papel',0xb43842,0xff985d,0xfffde0,.92],
  fenix:['fuego',0xbb2539,0xff962c,0xffef77,1.32],
  buda:['loto',0xb12165,0xff86ae,0xffe9b1,.66],
  geisha:['sakura',0x9b2d5e,0xff9cbc,0xffefd9,.82],
  kodama:['brote',0x267458,0x9cc92d,0xf6ff91,1.38],
  monje:['nube',0xda9266,0xffe5b0,0xfff8dc,.68],
  kitsune:['zorro',0x61359e,0x53efeb,0xfeffb9,1.09],
  neko:['salto',0x853c4a,0xff836a,0xffcd74,1.14],
  samurai:['paso',0x822e30,0xffb049,0xffdf76,1],
  zumian:['shiko',0x333f82,0xede8ff,0xffcb70,.82],
  inoshishi:['trote',0x985839,0xffb679,0xfbefbe,1.34],
  komaa:['galope',0xb14329,0xf9b95f,0xfff8d7,1.14],
  komaun:['guardia',0x224d74,0x97d8fa,0xfdfcec,.94],
  hakuryu:['cielo',0x34669a,0xb9eafa,0xffe996,.78]
};
const aPie=new Set(['paso','trote','shiko','galope','guardia','salto']);
const tau=Math.PI*2;
const activo=()=>localStorage.kFzMonturas!=='0'&&localStorage.kFzPaso!=='0';
function soporte(id,h,quieto){
  const p=perfiles[id];if(!p||aPie.has(p[0])||id==='hakuryu'||!activo())return null;
  const [tipo,oscuro,claro,luz,vel]=p,T=window.THREE,g=new T.Group();
  const colores=[oscuro,claro,luz].map(n=>new T.Color(n));
  const luzBase=new T.Color(0xffffff);
  g.userData.mats=[];
  // Una banda puede contener toda la cresta o todas las plumas.
  const malla=(fn,brillo=false)=>{
    const pts=[],rgb=[],idx=[];
    const punto=(x,y,z,c,t=0)=>{
      const q=colores[c];
      pts.push(h*x,h*y,h*z);
      rgb.push(q.r+(luzBase.r-q.r)*t,q.g+(luzBase.g-q.g)*t,q.b+(luzBase.b-q.b)*t);
    };
    function tela(ancho,alto,f){
      const base=pts.length/3;
      for(let j=0;j<=alto;j++)for(let i=0;i<=ancho;i++){
        f(i/ancho,j/alto,punto);
        if(!i||!j)continue;
        const a=base+j*(ancho+1)+i;
        idx.push(a-ancho-2,a-ancho-1,a,a-ancho-2,a,a-1);
      }
    }
    fn(tela);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);
    if(!brillo)geo.computeVertexNormals();
    const M=brillo?T.MeshBasicMaterial:T.MeshStandardMaterial;
    const mat=new M({vertexColors:true,side:T.DoubleSide,transparent:true});
    mat.forceSinglePass=true;
    const o=new T.Mesh(geo,mat);g.add(o);g.userData.mats.push(mat);return o;
  };
  let detalle,adorno;
  if(tipo==='ola'){
    // Tubo que se enrolla hacia delante, con dos labios blancos y estela de espuma.
    const ola=(u,v,P,espuma)=>{
      const x=2*u-1,a=v*4.72,r=.53-.24*v;
      const arco=(1-x*x)*.14;
      const y=-.457-r*Math.cos(a)+arco+.045*Math.sin(11*x)*v*v;
      P(.87*x*(1-.17*v),y+(espuma?.016:0),r*Math.sin(a)-.21*x*x-.06,
        espuma?2:v<.32?0:v>.69?2:1,.05*(1+x));
    };
    malla(tela=>tela(30,22,(u,v,P)=>ola(u,v,P,false)));
    detalle=malla(tela=>{
      for(let i=0;i<2;i++)tela(42,2,(u,v,P)=>ola(u,.49+.077*i+v*.026+.045*Math.sin(u*19+i),P,true));
      for(let i=0;i<13;i++)tela(4,5,(u,v,P)=>{
        const x=i/6-1;
        P(.68*x+.06*(u-.5)*(1-v)+.18*x*v,-.17+.22*v*(1-v)+.047*Math.cos(i*5)*v,
          -.29-(.48+.21*Math.cos(14*x))*v,2);
      });
    },true);
  }else if(['nube','lluvia','trueno'].includes(tipo)){
    malla(tela=>tela(52,14,(u,v,P)=>{
      const a=u*tau,b=v*Math.PI,r=Math.sin(b)*(.79+.075*Math.cos(7*a)+.043*Math.sin(4*a));
      P(r*Math.sin(a),-.19+.215*Math.cos(b)+.061*Math.cos(7*a)*Math.sin(b),.78*r*Math.cos(a),
        v<.47?1:0,.075+.09*Math.cos(b));
    }));
    detalle=malla(tela=>{
      if(tipo==='trueno'){
        for(const l of [-1,1])for(const borde of [true,false]){
          const ruta=[[.46,-.23],[.69,-.5],[.49,-.46],[.59,-.74]];
          tela(1,3,(u,v,P)=>{
            const [x,y]=ruta[Math.round(v*3)];
            P(l*(x+(u-.5)*(borde?.115:.055)*(1.1-v)),y,.21+(borde?0:.009),2,borde?0:.88);
          });
        }
      }else if(tipo==='lluvia'){
        for(let i=0;i<15;i++)tela(1,1,(u,v,P)=>{
          const a=i*2.4;
          P(Math.cos(a)*.56+.016*u,-.22-.23*v-.19*(i%4)/3,Math.sin(a)*.39-.066*v,2);
        });
      }else for(let i=0;i<3;i++)tela(32,2,(u,v,P)=>{
        const a=(u+.23*i)*tau;
        P(.825*Math.cos(a),-.14-.073*i+.022*v+.074*Math.sin(3*a),.68*Math.sin(a),2);
      });
    },true);
    if(tipo==='lluvia')adorno=malla(tela=>tela(32,1,(u,v,P)=>{
      const r=.55+.04*v;
      P(r*Math.cos(tau*u),-.7,.78*r*Math.sin(tau*u),1);
    }),true);
  }else if(['loto','brote','sakura'].includes(tipo)){
    const flores=tipo==='brote'?3:tipo==='loto'?10:5;
    for(const externa of [false,true]){
      const flor=malla(tela=>{
        for(let j=0;j<flores;j++)tela(8,10,(u,v,P)=>{
          const a=tau*(j+(externa?.5:0))/flores,b=Math.sin(v*Math.PI);
          const r=(externa?.78:.56)*v,w=(2*u-1)*b*(flores>6?.19:.35);
          P(Math.sin(a)*r+Math.cos(a)*w,-.035-.21*b+.065*w*w+.12*v**3-(externa?.1:0),
            Math.cos(a)*r-Math.sin(a)*w,v>.88?2:externa&&v<.55?0:1,Math.abs(w)*.6);
        });
      });
      if(externa)detalle=flor;
    }
  }else{
    // Corrientes de aire, plumas o lenguas de fuego. Los bordes afinan
    // hacia la cola sin deformar el esqueleto de quien viaja.
    const papel=tipo==='papel',fuego=tipo==='fuego',zorro=tipo==='zorro';
    const plumas=papel?3:fuego?6:zorro?4:5;
    for(let j=0;j<2;j++){
      const ala=malla(tela=>{
        for(let i=0;i<plumas;i++)for(const l of [-1,1]){
          const d=i/(plumas-1);
          tela(4,papel?2:12,(u,v,P)=>{
            const w=(u-.5)*Math.sin(v*Math.PI),y=Math.sin(v*2.9);
            const giro=zorro?.21*Math.sin(6*v+d):0;
            P(l*(.04+.2*d+v*(.84-.32*d)+w*.22+giro),
              -.16+.15*j+.08*y+.15*j*v+(fuego?.21*v*v:0)-.13*d-.07*Math.abs(w),
              .13-v*(.27+.78*d+.22*j)+w*.26+(papel?.07*j:0),j===1&&v>.72?2:j,.06*y);
          });
        }
      },j===1);
      if(j)detalle=ala;
    }
  }
  const gira=['brote','loto','sakura','nube'].includes(tipo);
  if(!quieto)g.userData.animar=t=>{
    const a=t*vel;
    if(tipo==='trueno'){
      const fase=a%2.9;
      detalle.visible=fase<.49||fase>1.8&&fase<2.07;
      detalle.scale.y=.86+.12*Math.cos(14*a);
    }else if(tipo==='lluvia'){
      detalle.position.y=-.092*h*(a*3%1);
      adorno.scale.setScalar(.7+.43*(a*2%1));
      adorno.material.opacity=.72*(1-a*2%1);
    }else if(tipo==='ola'){
      detalle.position.z=.039*h*Math.sin(6*a);detalle.rotation.z=.045*Math.cos(4*a);
      g.rotation.x+=.066*Math.sin(3.6*a);
    }else if(gira){
      detalle.rotation.y=.26*Math.sin(2*a);
    }else{
      detalle.rotation.x=.16*Math.sin(5*a);
      detalle.position.y=.034*h*Math.cos(5*a);
    }
  };
  return g;
}
G.FZ_DESPLAZA={perfiles,soporte,pie:id=>activo()&&aPie.has(perfiles[id]?.[0]),
  salto:(id,t)=>activo()&&id==='neko'?.18*Math.sin(t*Math.PI)**2:0};
})();
