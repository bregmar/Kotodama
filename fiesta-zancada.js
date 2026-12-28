// Movimiento propio. Sólo utiliza las posiciones de los huesos y el reloj
// de la partida. Se puede desactivar con kFzPaso a cero.
(function () {
const G=K.games=K.games||{};
// Entre decisiones sólo una pareja puede intercambiar miradas. Cada
// ficha declara que está libre en su propio paso de animación. No hay
// temporizadores ni llamadas al azar que alteren el resultado del dado.
const silencios=new WeakMap(), libres=new WeakMap();
function pareja(s,g,libre,ahora) {
  const estado=libres.get(g);
  if (!libre || !s?.pl || !g.visible || s.st?.dead || s.st?.free || window.kPause?.paused || s.fastCpu ||
      g.userData.premio?.fin>ahora || s.pl[s.focoPremio]?.obj?.userData.premio?.fin>ahora) {
    estado.desde=null;
    const cita=silencios.get(s);
    if (cita?.a===g || cita?.b===g) cita.a=cita.b=null;
    return;
  }
  if (estado.desde==null || ahora-estado.ultimo>260 || estado.turno!==s.cur) {
    estado.desde=ahora;
    estado.turno=s.cur;
  }
  estado.ultimo=ahora;
  let cita=silencios.get(s);
  if (!cita) {
    cita={n:0,desde:0,proxima:0,a:null,b:null};
    silencios.set(s,cita);
  }
  if (cita.a) {
    const otro=g===cita.a ? cita.b : cita.a;
    if (s.cur!==cita.turno || ahora-cita.desde>=1720 ||
        !otro.visible || otro.parent!==s.board || ahora-libres.get(otro).ultimo>260) {
      cita.a=cita.b=null;
    }
    return cita.a===g || cita.b===g ? cita : null;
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
    const coste=d+(j===cita.anterior ? 1.65 : 0);
    if (coste<mejor) { vecino=j; mejor=coste; }
  }
  if (vecino<0) return;
  const invita=(cita.n+(s.round||0))%2===0;
  const i=invita ? s.cur : vecino, j=invita ? vecino : s.cur;
  cita.a=s.pl[i].obj; cita.b=s.pl[j].obj;
  cita.anterior=vecino; cita.desde=ahora; cita.turno=s.cur;
  cita.proxima=ahora+7200+420*((cita.n+vecino)%4);
  cita.n++;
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
  let visita, voz, inicio, gesto;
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
    r.cara=pena ? null : r.cara;
    return r;
  };
  // No programar temporizadores. Una segunda visita sustituye a la
  // anterior, y la escena puede cambiar antes de llegar al último cuadro.
  const citar = (vecino,modo,ms,ahora) => {
    const firma=vecino && saludo(id,g,vecino);
    if (!firma || !(ms>0)) return false;
    const espera=modo==='responde' ? .16 : modo==='pasa' ? .23 : modo==='espera' ? .10 : 0;
    visita={vecino,firma,modo,inicio:ahora+espera*ms,fin:ahora+ms};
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
    return actuar(firma,(ahora-inicio)/(fin-inicio),rumbo,modo);
  };
  const frase = (linea,otro,ahora,rumbo,habla) => {
    if (linea!==voz) {
      voz=linea;
      inicio=ahora;
      gesto=saludo(id,g,otro);
    }
    const t=((ahora-inicio)*.001-(habla ? 0 : .12))/duracion;
    if (!gesto || t<0 || t>=1) return;
    const pena=linea.evento==='pierde'||linea.evento==='auch'||linea.evento==='enojo';
    return actuar(gesto,t,rumbo,habla ? 'habla' : 'escucha',pena);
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
    if (!r.foco || !r.vecino || r.vecino===g) return;
    ojos(g,origen); ojos(r.vecino,destino);
    const v=destino.sub(origen).applyQuaternion(g.getWorldQuaternion(orientacion).invert());
    const d=Math.hypot(v.x,v.z);
    if (!(d>.14) || !Number.isFinite(d+v.y)) return;
    const rumbo=Math.atan2(v.x,v.z);
    const alto=Math.atan2(v.y,d);
    vista.x=r.foco*limitar((rumbo-r.giro)*.32,.16);
    vista.y=r.foco*limitar((alto-r.alto)*.52,.13);
    vista.inclinacion=r.foco*limitar(alto*.47,.11);
    return vista;
  };
  libres.set(g,{desde:null,ultimo:0,turno:-1});
  let numero=0, firma;
  const espera=(s,libre,ahora)=>{
    const cita=pareja(s,g,libre,ahora);
    if (!cita) { numero=0; firma=null; return; }
    const invita=cita.a===g, otro=invita ? cita.b : cita.a;
    if (cita.n!==numero) {
      firma=saludo(id,g,otro);
      numero=cita.n;
    }
    if (!firma) return;
    const u=((ahora-cita.desde)*.001-(invita ? 0 : .16+.42*venia))/(.78+.54*duracion);
    if (u<=0 || u>=1) return;
    const a=Math.atan2(otro.position.x-g.position.x,otro.position.z-g.position.z)-g.rotation.y;
    const rumbo=Math.atan2(Math.sin(a),Math.cos(a));
    if (Math.abs(rumbo)>1.99) return;
    const r=actuar(firma,u,rumbo,invita ? 'llega' : 'responde');
    // La primera ficha pregunta con la mirada. La segunda recoge la
    // llamada y devuelve una sonrisa con su propio ritmo y lado preferido.
    r.complice=true;
    r.asombro=pulso((u-.03)/.43)*(invita ? .54 : .97);
    r.duda=invita ? pulso(u/.39) : 0;
    r.alegria=pulso((u-.21)/.78)*amplitud;
    r.cara=null;
    r.giro=limitar(rumbo,.40)*r.foco;
    r.lado=limitar(r.lado+ladeo*(invita ? 1 : -1)*r.alegria,.16);
    return r;
  };
  return {citar,paso,frase,espera,contacto};
};
// Zancada de los bípedos. Las mallas tienen longitudes de pierna, ejes
// y tiempos de apoyo distintos. Medimos el ciclo de cada pie sin guardar
// huesos compartidos entre instancias ni cambiar el tiempo del tablero.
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
    const b=huesos[lado+'Arm'];
    if(b) hombros.push({p:tramo(b),lado:pos(b).x>0 ? 1 : -1});
  }
  const acompana = ({neko:.19, kitsune:.20, zumian:.11, kappa:.16, monje:.045, buda:.043,
    grulla:.047, fenix:.054, tengu:.061, geisha:.038, samurai:.16, kodama:.15, raijin:.056})[id] || .115;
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
  let aplicado=false, carga=0, curva=0, inercia=0, torsion=0;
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
    const seguir=1-Math.exp(-dt*26);
    plano.x+=(Math.max(-.16,Math.min(.16,cs*x-sn*z))-plano.x)*seguir;
    plano.z+=(Math.max(-.21,Math.min(.21,sn*x+cs*z))-plano.z)*seguir;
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
  let antes=0, despues=0, antesZ=0, despuesZ=0, freno=0, apoyoReal=0, fondo=1, seguir=false;
  const plantar = (dt, inv) => {
    plano.ajuste=0;
    if (!aplicado || !apoyoReal) { seguir=false; ajuste.set(0,0,0); return plano; }
    // Las matrices ya están actualizadas por la huella vertical. El apoyo
    // más bajo manda, con un relevo corto al cruzarse las dos suelas.
    const f=inv.elements, a=pies[0].pie.matrixWorld.elements, b=pies[1].pie.matrixWorld.elements;
    const dx=b[12]-a[12], dz=b[14]-a[14], altura=b[13]-a[13];
    const dy=f[1]*dx+f[5]*altura+f[9]*dz-plano.x*(f[0]*dx+f[4]*altura+f[8]*dz)
      -plano.z*(f[2]*dx+f[6]*altura+f[10]*dz);
    const izq=Math.max(0,Math.min(1,.5+dy/(h*.011)));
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
        ajuste.multiplyScalar(Math.exp(-dt*(9+14*(1-apoyoReal))))
          .addScaledVector(delta.set(x,0,z*fondo),-.84*apoyoReal).clampLength(0,h*.034);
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
  const gesto = {avance:0,banco:0,retardo:0,vaiven:0,curva:0};
  const tick = (dt,activos,dV,giro,premio) => {
    if (!dt || g.userData.ride || g.userData.post) {
      terreno(0,0,0,true);
      carga=curva=inercia=torsion=inclina=recoge=flexiona=0;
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
    // Los saludos, testigos y viajeros mantienen la pose original.
    // El gesto se disuelve con el clip de espera si se inicia un paso.
    const salto=g.userData.aparta?.flexion || 0;
    if (pausa && venia && (salto || premio?.propio || premio?.encuentro || inclina || recoge || flexiona)) {
      const r=premio?.propio && premio;
      const ver=r ? r.sorpresa : 0, caer=r ? r.pena : 0;
      const alzar=r && !r.pierde ? Math.max(0,r.acento) : 0;
      const tomar=r ? (r.objeto ? .8*r.sonrisa : r.risa) : 0;
      const arco=premio?.encuentro ? premio.pecho :
        (r?.sello ? .87 : -.28)*ver - .62*alzar + .64*tomar + caer;
      const manos=premio?.encuentro ? premio.palmas : .4*alzar + .75*tomar - .22*caer;
      inclina += (arco-inclina)*(1-Math.exp(-dt*tempo));
      recoge += (manos-recoge)*(1-Math.exp(-dt*tempo*.84));
      flexiona += (Math.max(salto,.58*ver + .94*tomar + .74*caer) - flexiona)*(1-Math.exp(-dt*tempo*.72));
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
    if(peso<.001 && !inclina && !recoge && !flexiona && !descanso && !plano.x && !plano.z) return null;
    const reparto=cargaIzq*peso+descanso*pausa;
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
    gesto.palmas=recoge*pausa*palmas;
    return gesto;
  };
  // Aplicar después de la postura de reposo y deshacer antes de la
  // siguiente mezcla. Los dedos y las muñecas conservan el agarre.
  const cruzar = () => {
    if (!aplicado) return;
    for(const {p,lado} of hombros) girar(p,acompana*lado*(gesto.vaiven+.41*gesto.curva)-gesto.palmas);
  };
  return { muestra,ritmo,tick,cruzar,plantar,undo };
};
})();
