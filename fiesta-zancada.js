// Movimiento propio. Sólo utiliza las posiciones de los huesos y el reloj
// de la partida. Se puede desactivar con kFzPaso a cero.
(function () {
const G=K.games=K.games||{};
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
    pies.push({ pie, largo, parte:tibia/largo, muslo:tramo(muslo), rodilla:tramo(rodilla),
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
  let antes=0, despues=0;
  const undo = () => {
    if (!aplicado) return;
    for(const p of giros) if (p.b.quaternion.equals(p.final)) p.b.quaternion.copy(p.previo);
    if (pv.position.x===despues) pv.position.x=antes;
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
      carga=curva=inercia=torsion=inclina=recoge=flexiona=0;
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
    if (pausa && venia && (premio?.propio || inclina || recoge || flexiona)) {
      const r=premio?.propio && premio;
      const ver=r ? r.sorpresa : 0, caer=r ? r.pena : 0;
      const alzar=r && !r.pierde ? Math.max(0,r.acento) : 0;
      const tomar=r ? (r.objeto ? .8*r.sonrisa : r.risa) : 0;
      const arco=(r?.sello ? .87 : -.28)*ver - .62*alzar + .64*tomar + caer;
      inclina += (arco-inclina)*(1-Math.exp(-dt*tempo));
      recoge += (.4*alzar + .75*tomar - .22*caer - recoge)*(1-Math.exp(-dt*tempo*.84));
      flexiona += (.58*ver + .94*tomar + .74*caer - flexiona)*(1-Math.exp(-dt*tempo*.72));
      if (!r && Math.abs(inclina)+Math.abs(recoge)+flexiona < .001) inclina=recoge=flexiona=0;
    } else inclina=recoge=flexiona=0;
    const impulso=Math.tanh(dV/(h*6.4)), viraje=Math.tanh(giro*.32);
    // El torso recibe la frenada antes que la rodilla. La ficha y su
    // colisión siguen en su sitio. Un teletransporte no da un empujón.
    inercia += (impulso*peso-inercia)*(1-Math.exp(-dt*13));
    curva += (viraje*peso-curva)*(1-Math.exp(-dt*11));
    torsion += (curva-torsion)*(1-Math.exp(-dt*9));
    carga += ((Math.abs(inercia)+.39*Math.abs(curva))-carga)*(1-Math.exp(-dt*17));
    if(peso<.001 && !inclina && !recoge && !flexiona) return null;
    if (pecho) girar(pecho,venia*inclina*pausa);
    for(let i=0;i<2;i++) {
      const f=pies[i];
      let muslo=0, rodilla=0, tobillo=0;
      if (flexiona) {
        // Repartir el giro según las longitudes reales. La suma de los
        // tres giros es cero. La suela no cabecea durante la reverencia.
        rodilla=.62*margen*flexiona*pausa;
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
      girar(f.muslo,muslo);
      girar(f.rodilla,rodilla);
      girar(f.tobillo,tobillo);
    }
    antes=pv.position.x;
    despues=pv.position.x=antes+h*(.013-.006*correr)*apoyo;
    aplicado=true;
    const k=g.userData.viajeActivo ? .39 : 1;
    gesto.avance=.093*inercia*peso*k;
    gesto.banco=-.093*curva*peso*k-.013*apoyo;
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
  return { muestra,ritmo,tick,cruzar,undo };
};
})();
