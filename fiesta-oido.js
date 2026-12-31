// Resonancias sintetizadas para Fiesta. La animación manda el instante del apoyo.
// Sin archivos ni temporizadores. Las fuentes breves comparten una muestra.
(() => {
const G = K.games = K.games || {}, muestras = new WeakMap(), espera = new WeakMap();
const mapas = {
  sensoji:   ['piedra', 698, .75], chureito: ['madera', 784, 1.5],
  katsuoji:  ['piedra', 523, 1.2], kinkakuji: ['grava', 660, 1.5],
  ginkakuji: ['piedra', 880, .75], yasaka: ['piedra', 392, 1.5],
  nara:      ['hierba', 740, 1.33], shibuya: ['piedra', 587, 1.25],
  kasuga:    ['grava', 440, 1.5], zojoji: ['nieve', 988, .75]
};
// Duración, frecuencia del cuerpo, caída de tono, brillo del roce y mezcla.
const materiales = {
  madera: [.14, 254, .12, .28, .17], piedra: [.085, 182, .37, .54, .33],
  grava: [.14, 128, .3, .67, .84], hierba: [.105, 97, .35, .29, .78],
  nieve: [.16, 113, .26, .19, .85], agua: [.165, 335, -.65, .48, .56],
  aire: [.16, 385, -.28, .065, .75]
};
function muestra(a, tipo) {
  let banco = muestras.get(a);
  if (!banco) muestras.set(a, banco = new Map());
  if (banco.has(tipo)) return banco.get(tipo);
  const [d, hz, caida, corte, mezcla] = materiales[tipo];
  const b = a.createBuffer(1, Math.ceil(a.sampleRate * d), a.sampleRate), y = b.getChannelData(0);
  let semilla = 471, ruido = 0;
  for (let i = 0; i < y.length; i++) {
    const t = i / a.sampleRate, u = t / d;
    semilla = Math.imul(semilla, 16807) >>> 0;
    ruido += (semilla / 2147483648 - 1 - ruido) * corte;
    const fase = t * 2 * Math.PI * hz * (1 - caida * u / 2);
    const caja = Math.sin(fase) + (tipo === 'madera' ? .31 * Math.sin(fase * 2.64) : 0);
    const roce = tipo === 'grava' ? .65 + .35 * Math.cos(146 * t) : 1;
    const ataque = Math.min(1, t / (tipo === 'aire' ? .048 : .003));
    y[i] = ataque * (1 - u) ** 3 * (caja * (1 - mezcla) + ruido * roce * 2 * mezcla);
  }
  banco.set(tipo, b);
  return b;
}
function apoyo(tipo, volumen, alterno) {
  const a = G.FZK.ac();
  if (!a || document.hidden) return;
  const voz = a.createBufferSource(), nivel = a.createGain();
  voz.buffer = muestra(a, tipo);
  voz.playbackRate.value = alterno ? .958 : 1.034;
  nivel.gain.value = volumen;
  voz.connect(nivel).connect(G.FZK.fxOut(a)); voz.start();
}
let anterior, suelo, izquierdo;
function paso(M, corre) {
  if (!M) return false;
  if (anterior !== M) {
    anterior = M;
    const m = G.FZ_MINI || {}, d = G.FZ_DUEL || {};
    suelo = [m.yukigassen, m.yukidaruma].includes(M) ? 'nieve' :
      [m.nubes, m.toriicielo].includes(M) ? 'aire' :
      [m.temizu, m.onsen].includes(M) ? 'agua' :
      [m.sumo, m.bola, d.cuerda].includes(M) ? 'grava' :
      [m.arbol, m.tako, m.gomi, m.caballitos].includes(M) ? 'hierba' :
      [m.zabuton, m.taru, d.kendo, d.tronco].includes(M) ? 'madera' : 'piedra';
  }
  apoyo(suelo, corre ? .052 : .038, izquierdo = !izquierdo);
  return true;
}
function casilla(S, i, at, n, ultima, musica) {
  if (document.hidden || !K.sfx?.on || G.FZ_CURM) return;
  const perfil = mapas[G.FZ_BOARDS[S.bi]?.id];
  if (!perfil) return;
  const [base, f, intervalo] = perfil, nodo = S.nodes[at], pj = S.pl[i].obj?.userData;
  // En vuelo se oye aire. Solo al posarse suena el suelo.
  const tipo = pj?.ride || pj?.flyer ? 'aire' :
    (nodo.sea && !S.tideLow) ? 'agua' : nodo.br === 'stones' ? 'piedra' : nodo.br ? 'madera' : base;
  apoyo(tipo, ultima ? .056 : .037, n % 2);
  if (!musica || K.MUS?.on === false) return;
  const ahora = performance.now(), final = S.rounds - S.round < 3;
  if (!ultima || ahora < (espera.get(S) || 0)) return;
  espera.set(S, ahora + (final ? 5500 : 9500));
  // Una respuesta al cascabel de la última casilla. Más corta y con tambor en la recta final.
  const tono = G.FZK.tone;
  tono(f, .065, .42, 'sine', .024);
  tono(f * intervalo, final ? .16 : .255, .49, 'sine', .018);
  if (final) tono(142, .16, .18, 'sine', .044, 70);
}

// Paisajes. Viento, tipo de follaje, resonancia y pie de la cascada principal.
// Coordenadas en el espacio del tablero de fiesta-scene.js y fiesta-scene2.js.
const paisajes = {
  sensoji:   { aire: 320, bronce: 174, agua: [-14.4,-3.6] },
  chureito:  { aire: 480, canto: 1550, hojas: 2800, agua: [-10.6,-5.2] },
  katsuoji:  { aire: 390, canto: 1340, hojas: 1900, bronce: 196, agua: [15.6,-7.6] },
  kinkakuji: { aire: 270, bronce: 220, agua: [-16.5,-6] },
  ginkakuji: { aire: 340, canto: 1190, hojas: 2310, agua: [10.5,-9] },
  yasaka:    { aire: 430, bronce: 147, agua: [16.5,-7.8] },
  nara:      { aire: 360, canto: 1660, hojas: 1550 },
  shibuya:   { aire: 210, ciudad: true },
  kasuga:    { aire: 370, hojas: 2110, grillos: true, bronce: 165 },
  zojoji:    { aire: 545, bronce: 131 }
};
// Se comparte un fragmento de ruido. Las fuentes tienen distinta velocidad,
// paneo y envolvente, y su azar nunca avanza el generador de la partida.
const soplos = new WeakMap();
function soplo(a) {
  if (soplos.has(a)) return soplos.get(a);
  let seed = 7197;
  const b = a.createBuffer(1, Math.round(a.sampleRate * .77), a.sampleRate), v = b.getChannelData(0);
  for (let i=0; i<v.length; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    v[i] = seed / 2147483648 - 1;
  }
  soplos.set(a, b);
  return b;
}
// Dos filas de público, cada una con su propio pulso. Una única muestra
// por fila combina varias palmas y reflejos cortos. Evita arrancar un nodo
// de Web Audio por persona en el instante más cargado del resultado.
const palmas = new WeakMap();
function fila(a, derecha) {
  let banco = palmas.get(a);
  if (!banco) palmas.set(a, banco=[]);
  const j = derecha ? 1 : 0;
  if (banco[j]) return banco[j];
  const sr = a.sampleRate, b = a.createBuffer(1, Math.ceil(sr*1.35), sr);
  const data = b.getChannelData(0);
  let semilla = derecha ? 3391 : 761;
  const azar = () => (semilla = Math.imul(48271,semilla) >>> 0) / 4294967296;
  for (let i=0; i<9; i++) {
    let inicio = azar()*.22;
    const periodo = .19 + azar()*.17;
    const f = 2*Math.PI*(720+azar()*680)/sr;
    const eco = Math.round((.025+azar()*.057)*sr);
    for (let k=0;k<4;k++) {
      const base = Math.round(inicio*sr), amp = (.16+azar()*.14)*(1-k*.13);
      let anterior = 0;
      for (let h=0; h<sr*.068 && base+h<data.length;h++) {
        const t=h/sr, ruido = azar()*2-1;
        const pulso = Math.exp(-t*92) + .47*Math.exp(-Math.abs(t-.009)*420);
        const x = amp * Math.min(1,t*1900)*pulso*(.67*ruido-.39*anterior+.33*Math.sin(f*h));
        anterior=ruido;
        data[base+h]+=x;
        if (base+h+eco<data.length) data[base+h+eco]+=x*.27;
      }
      inicio += periodo + (azar()-.5)*.064;
    }
  }
  return banco[j]=b;
}
// «¡Oh!» contenido y «¡Aaah!» de celebración. Cada fila reúne doce
// voces sin palabras. El aire y los reflejos se mezclan una sola vez,
// en mono, con semilla propia. Hasta 103 KiB por contexto de audio.
const vocesGrada=new WeakMap();
function aliento(a,abierto){
  let banco=vocesGrada.get(a);
  if(!banco)vocesGrada.set(a,banco=[]);
  const j=abierto?1:0;
  if(banco[j])return banco[j];
  const fs=16000;
  const b=a.createBuffer(1,Math.round(fs*(abierto?.98:.66)),fs),x=b.getChannelData(0);
  let semilla=abierto?0x36a7:0xb957;
  const azar=()=>(semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296;
  // Una sola tabla de pulsos de glotis para las doce voces. Los dos
  // formantes se separan al abrirse los labios, con un tono que sigue
  // subiendo después del máximo de presión.
  const onda=new Float32Array(256);
  for(let i=0;i<184;i++)onda[i]=Math.sin(2*Math.PI*i/184);
  for(let i=0;i<12;i++){
    const base=Math.floor((.012+azar()*(abierto?.19:.12))*fs);
    const larga=abierto?.49:.26;
    const n=Math.round(fs*(larga+azar()*.24));
    const tono=153+azar()*193;
    const duracion=1/n, corte=azar()*.32;
    const pico=abierto?.26+azar()*.38:.27+azar()*.19;
    const fuerza=abierto?.25+azar()*.61:.17+azar()*.19;
    const aire=.63+azar()*.96;
    const brillo=azar()*361;
    let y=0,z=0,l=0,r=0,fase=0,c=0,d=0,hz=0,impulso=0;
    for(let k=0;k<n;k++){
      if(!(k&31)){
        const u=k*duracion,abre=Math.min(1,u*3.2);
        const sube=u<pico ? u/pico : (1-u)/(1-pico);
        c=1.94*Math.cos(2*Math.PI*(tono*1.09+abre*(abierto?464:231))/fs);
        d=1.89*Math.cos(2*Math.PI*(tono+591+brillo+abre*(abierto?612:215))/fs);
        hz=tono*(.96+fuerza*sube*(2-sube)-u*corte+.041*(azar()-.5))*256/fs;
        impulso=Math.min(1,u*6)*(1-u)*(1+.16*azar());
      }
      fase+=hz;
      if(fase>=256)fase-=256;
      const voz=onda[fase|0]+(azar()-.5)*aire;
      const cuerpo=.029*voz+c*y-.941*z;
      const alto=.052*voz+d*l-.893*r;
      z=y;y=cuerpo;r=l;l=alto;
      x[k+base]+=impulso*(cuerpo+.64*alto);
    }
  }
  let pico=.001;
  for(let i=0;i<x.length;i++){
    const y=x[i]+(x[i-576]||0)*.29+(x[i-1115]||0)*.19;
    x[i]=Math.min(1,(x.length-1-i)/900)*y;
    pico=Math.max(pico,Math.abs(x[i]));
  }
  for(let i=0;i<x.length;i++)x[i]*=.76/pico;
  return banco[j]=b;
}
function mezcla(a) {
  const bus = a.createGain(), fuentes = new Set();
  bus.gain.value = 0;
  bus.connect(G.FZK.fxOut(a));
  function emitir(src, salida, dt, dur, ataque, volumen, lado, sostener=0, desde=0) {
    const t = a.currentTime + dt, g = a.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volumen, t + ataque);
    if(sostener)g.gain.linearRampToValueAtTime(volumen*.76,t+dur*sostener);
    g.gain.exponentialRampToValueAtTime(.00001, t + dur);
    salida.connect(g);
    let pan;
    if (lado && typeof lado==='object' && a.createPanner) {
      pan=a.createPanner();
      pan.panningModel='equalpower';
      pan.distanceModel='inverse';
      pan.refDistance=5;
      pan.rolloffFactor=.24;
      if (pan.positionX) {
        pan.positionX.value=lado.x; pan.positionY.value=lado.y; pan.positionZ.value=lado.z;
      } else pan.setPosition(lado.x,lado.y,lado.z);
      g.connect(pan).connect(bus);
    } else if (lado && a.createStereoPanner) {
      pan = a.createStereoPanner();
      pan.pan.value = typeof lado==='object' ? lado.pan : lado;
      g.connect(pan).connect(bus);
    } else g.connect(bus);
    fuentes.add(src);
    src.onended = () => {
      fuentes.delete(src);
      src.disconnect?.();
      if (src !== salida) salida.disconnect?.();
      g.disconnect?.(); pan?.disconnect?.();
    };
    if(desde)src.start(t,desde);
    else src.start(t);
    src.stop(t + dur);
  }
  function silbo(f, fin, dt, dur, vol, lado, ataque=.012, timbre) {
    const o = a.createOscillator(), t = a.currentTime + dt;
    if(timbre)o.type=timbre;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(fin, t + dur * .67);
    emitir(o, o, dt, dur, ataque, vol, lado);
  }
  function roce(hz, dt, dur, vol, lado, ataque, tasa=1) {
    const src = a.createBufferSource(), filtro = a.createBiquadFilter();
    src.buffer = soplo(a); src.loop = true; src.playbackRate.value = tasa;
    filtro.type = 'bandpass'; filtro.Q.value = .75; filtro.frequency.value = hz;
    src.connect(filtro);
    emitir(src, filtro, dt, dur, ataque, vol, lado);
  }
  function ovacion(dt,vol,lado,tasa,sostener) {
    const src = a.createBufferSource();
    src.buffer=fila(a,lado>0);
    src.playbackRate.value=tasa;
    emitir(src,src,dt,1.3/tasa,.11,vol,lado,sostener);
  }
  function coro(dt,vol,lado,tasa,abierto,indice){
    const src=a.createBufferSource();
    const voz=indice===undefined?null:K.VOZ?.alientoGrada?.(abierto,indice);
    src.buffer=voz?.b||aliento(a,abierto);
    src.playbackRate.value=tasa;
    if(voz){
      const dur=voz.dur/tasa;
      emitir(src,src,dt,dur,Math.min(.09,dur*.2),vol*voz.nivel,lado,.69,voz.desde);
    }else emitir(src,src,dt,(abierto?1.1:.71)/tasa,abierto?.157:.123,vol,lado,.53);
  }
  function cerrar(salida=.018) {
    const t = a.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(0, t, salida);
    for (const src of fuentes) src.stop(t + 6*salida);
    fuentes.clear();
  }
  return { a, bus, silbo, roce, ovacion, coro, cerrar };
}
// La grada sigue al reloj real del juego, sin temporizadores propios.
// Las palmadas se escalonan para que no compitan con la primera sílaba.
function grada(m, intensidad, premio) {
  const v = intensidad;
  m.roce(680, 0, 1.23, .076 * v, -.36, .16, 1.04);
  m.roce(955, .08, 1.46, .047 * v, .42, .19, .77);
  for (const [i,f] of [349, 440, 523].entries()) {
    m.silbo(f * .83, f, .045 * i, .62, .008 * v, .32 * (i-1), .16);
  }
  if (premio) {
    [.18, .24, .36, .49, .54, .69, .79, .95].forEach((dt,i) =>
      m.roce(1120 + i%3 * 230, dt, .122, (.084 - i*.006)*v, i%2 ? .53 : -.5, .006, .9 + i*.047));
  }
}
// Aplausos en dos gradas. Un empate se responde de lado a lado. En
// una revancha el murmullo crece antes de que entre la segunda fila.
function aplauso(m, motivo, variacion) {
  const doble = motivo === 'empate', equipo = motivo === 'equipo';
  const vuelta = motivo === 'revancha';
  const fuerte = motivo === 'racha' || vuelta;
  m.roce(vuelta ? 440 : 630, 0, 1.55, .059, -.44, vuelta ? .36 : .15, .86);
  m.roce(fuerte ? 1150 : 840, doble ? .26 : .1, 1.43, .057, .46, .21, 1.1);
  const entrada = vuelta ? .29 : .08;
  const v = fuerte ? .26 : equipo ? .235 : .201;
  m.ovacion(entrada,v,-.57,.92+variacion);
  m.ovacion(entrada+(doble ? .39 : equipo ? .028 : .112),v,.57,1.05-variacion*.54);
  const tiempos = doble ? [0,.13,.38,.51] : equipo ? [0,.225,.445,.675] :
    fuerte ? [0,.06,.26,.34,.54,.62] : [0,.16,.32,.51];
  tiempos.forEach((dt,i) => {
    const lado = doble ? (i < 2 ? -.57 : .57) : (i%2 ? .49 : -.49);
    m.roce(1010 + (i*227)%850, (vuelta ? .3 : .14) + dt, .145,
      .075 - .004*i, lado, .005, .77 + (i*7%11)*.052);
  });
}
// Comparar el tanteo real una vez actualizado el cuadro completo.
// Guardar solo valores. El marcador no debe retener fichas de la escena.
// Cuando se iguala una partida, el aire se recoge en el centro y las
// dos gradas contestan por turnos. Solo usamos los búferes del público.
function tension(m, lado, final) {
  const x = lado < 0 ? -.66 : .66;
  m.roce(490,0,.49,.038,-x,.135,.77);
  m.roce(880,.04,.37,.025,x,.098,1.14);
  // Respiración colectiva, con un pequeño ascenso y una caída más larga.
  // Al final quedan huecos para los avisos del reloj.
  if (!final) {
    m.silbo(257,342,.04,.36,.006,-x*.32,.122);
    m.silbo(322,243,.198,.39,.004,x*.24,.06);
  }
  m.ovacion(.33,.039,x,1.16);
  m.ovacion(.49,.024,-x,.96);
}
// Posición del emisor respecto de la cámara. No mover el oyente global
// porque también se usa para las voces cercanas y el resto de la app.
function situar(st,x,y,z) {
  const e=st.cam?.matrixWorld?.elements, foco=st.camAt;
  if (!e || !foco || !Number.isFinite(e[14])) return paneo(st,x-(foco?.x||0),z-(foco?.z||0));
  const dx=x-e[12], dy=y-e[13], dz=z-e[14];
  const eje=i=>e[i]*dx+e[i+1]*dy+e[i+2]*dz;
  return {x:eje(0),y:eje(4),z:eje(8),pan:paneo(st,x-foco.x,z-foco.z)};
}
// Un detalle de material en primer plano y otro más suave que contesta.
// Se reproduce una sola vez por aparición, sin alterar el azar del tablero.
const motivos={
  sensoji:[460,1830,.3], chureito:[890,3160,.63], katsuoji:[1360,2310,.36],
  kinkakuji:[715,1900,.53], ginkakuji:[430,1520,.72], yasaka:[136,620,.41],
  nara:[2400,3440,.22], shibuya:[310,1160,.61], kasuga:[730,1420,.38], zojoji:[1860,2600,.89]
};
function desfile(m,id,signo) {
  const [f,g,paso]=motivos[id], x=.58*signo;
  const vuelo=id==='nara'||id==='kinkakuji', golpe=id==='yasaka', tren=id==='shibuya';
  const cristal=id==='zojoji'||id==='kasuga';
  const v=vuelo ? .018 : .031;
  m.roce(f,.55,tren?3.8:2.1,v,-x,tren?1.5:.54,.75);
  for (let i=0;i<3;i++) {
    const t=1.1+i*paso, lado=x*(i-1);
    if (cristal || golpe || tren) {
      const hz=f*(1+i*(tren?-.12:.018));
      m.silbo(hz,golpe ? hz*.45 : tren ? hz*.85 : hz*.998,t,golpe ? .52:1.05,
        golpe ? .034 : tren ? .011 : .004,lado,tren ? .19:.013);
    }
    m.roce(g,t,vuelo ? .21:golpe ? .14:.83,v*(1-.18*i),lado,golpe ? .007:vuelo ? .052:.19,.88+i*.13);
    if(id==='ginkakuji') m.silbo(450+i*30,930,t+.06,.12,.006,lado);
  }
}
function carrera(st) {
  let lider = -1, igualados = false, pendiente, maximo = -Infinity;
  let puntos = 0, lado = 0, personaje, tropiezo;
  const previos=new WeakMap();
  return {
    marcar(filas, campo) {
      if (filas.length < 2) return;
      let max = -Infinity, primero = -1;
      for (let i = 0; i < filas.length; i++) {
        const v = filas[i][campo];
        if (!Number.isFinite(v)) return;
        if (campo==='sc') {
          const f=filas[i], previo=previos.get(f);
          if (v<previo && f.mon?.visible!==false && f.mon?.userData?.pc) {
            const e=f.mon.matrixWorld?.elements;
            tropiezo={tipo:'rechistan',lado:e && st.camAt ? paneo(st,e[12]-st.camAt.x,e[14]-st.camAt.z) : 0};
          }
          previos.set(f,v);
        }
        if (v > max) { max = v; primero = i; }
        else if (v === max) primero = -1;
      }
      pendiente = primero;
      puntos = max;
      // Para la respuesta en un empate identificar a quien alcanzó al
      // líder. No atribuir el punto si empatan tres o baja el marcador.
      const alcanzan = primero < 0 && lider >= 0 && filas[lider][campo] === max ?
        filas.filter((f,i) => i !== lider && f[campo] === max) : null;
      const mon = alcanzan?.length === 1 ? alcanzan[0].mon : filas[primero]?.mon;
      personaje = mon?.visible !== false ? mon?.userData?.pc?.pj : undefined;
      // La posición local puede ser cero en un puesto o plataforma. Usar
      // las matrices del cuadro visible, sin recalcular la escena.
      const e = mon?.matrixWorld?.elements, centro = st.camAt;
      lado = e && centro ? paneo(st, e[12] - centro.x, e[14] - centro.z) : 0;
    },
    resolver() {
      const actual = pendiente, baja=tropiezo;
      tropiezo=null;
      pendiente = undefined;
      if (actual == null) return;
      const anterior = maximo, sube = puntos > maximo;
      maximo = puntos;
      if (actual < 0) {
        if (lider >= 0 && !igualados) {
          igualados = true;
          return { tipo:'igualan', lado, pj:puntos === anterior ? personaje : null };
        }
        return;
      }
      const cambio = lider >= 0 && lider !== actual;
      lider = actual;
      igualados = false;
      // Si el cambio lo provoca una penalización del rival, se oye la
      // grada, pero el personaje no festeja un punto que no consiguió.
      if (baja && !sube) return baja;
      if (cambio) return { tipo: 'adelantan', lado, pj: sube ? personaje : null };
    }
  };
}
function pulso(m, segundos) {
  const nivel = .016 + .005 * (5 - segundos);
  m.silbo(148, 74, 0, .24, nivel, 0);
  m.roce(510, 0, .08, nivel, .15, .007);
  if (segundos <= 3) m.silbo(184, 92, .23, .19, nivel * .72, -.15);
}
// Proyectar el foco sobre cada tramo. En una curva o al cruzar un puente
// solo se mezcla el cauce más cercano. Los dos motores usan p y pts.
function corriente(rios, foco) {
  let r, min = 100;
  for (const rio of rios) {
    const pts = rio.p || rio.pts;
    if (!pts?.length) continue;
    for (let i = 1; i < pts.length; i++) {
      const [x,z] = pts[i-1], dx = pts[i][0] - x, dz = pts[i][1] - z;
      const u = ((foco.x-x) * dx + (foco.z-z) * dz) / (dx*dx + dz*dz || 1);
      const k = Math.max(0, Math.min(1, u));
      const rx = x + k*dx - foco.x, rz = z + k*dz - foco.z;
      const d = rx*rx + rz*rz;
      if (d < min) {
        min = d;
        r = { x: rx, z: rz, ancho: rio.w, fuerza: (1 - Math.sqrt(d) / 10) ** 2 };
      }
    }
  }
  return r;
}
// El eje derecho de la cámara gira con la vista del tablero.
function paneo(st, x, z) {
  const e = st.cam?.matrixWorld?.elements;
  return .48 * Math.tanh((e ? x * e[0] + z * e[2] : x) / 6);
}
// La voz tiene su propio control, independiente del ambiente del mapa.
// Alternar al que saluda sin gastar el azar que decide tiradas y recompensas.
const vecinos = new WeakMap();
function encuentro(S,i,j) {
  const visita = S?.pl?.[i], vecino = S?.pl?.[j], V = K.VOZ;
  if (!visita || !vecino || i === j || !V?.visita || V.off?.()) return;
  const pos = visita.pos;
  const vigente = () => !document.hidden && !window.kPause?.paused && K.sfx?.on &&
    !S.st.dead && S.st.s === S.board && G._fz?.() === S && !G.FZ_CURM &&
    visita.pos === pos && vecino.pos === pos && !S.test && !S.st.render2 &&
    !['frase','mapa'].includes(K.MUS?.planoFiesta?.());
  if (!vigente() || V.hablando?.()) return;
  const t = performance.now(), estado = vecinos.get(S);
  if (estado && t-estado.t < 2200) return;
  const a = visita.c?.pj, b = vecino.c?.pj;
  if (!V.PJS.includes(a) && !V.PJS.includes(b)) return;
  const responde=V.PJS.includes(b) && (!V.PJS.includes(a) || !!estado && !estado.responde);
  vecinos.set(S,{t,responde});
  V.visita(responde ? b : a, responde ? a : b, responde, vigente);
}
// Al cruzar miradas se oye un único murmullo, alternando la iniciativa.
const charlas = new WeakMap();
function gesto(S,i,j) {
  const V=K.VOZ;
  if (!S || G._fz?.()!==S || !V?.gesto || i===j || S.test || G.FZ_CURM ||
      S.st.dead || S.st.s!==S.board || S.st.render2 || !K.sfx?.on ||
      document.hidden || window.kPause?.paused || V.off?.() || V.hablando?.() ||
      ['frase','dialogo','mapa','reglas','elegir','podio'].includes(K.MUS?.planoFiesta?.())) return;
  const t=performance.now(), prev=charlas.get(S);
  if ((prev && t-prev.t<7000) || t-vecinos.get(S)?.t<2600) return;
  const a=S.pl[i]?.c?.pj, b=S.pl[j]?.c?.pj;
  if (!a || !b || a===b) return;
  const responde=V.PJS.includes(b) && (!V.PJS.includes(a) || !!prev && !prev.responde);
  const voz=responde?j:i, escucha=responde?i:j;
  const saldo=G.FZ_CARACTER?.leer(S,voz)?.saldo || 0;
  const rival=G.FZ_CARACTER?.frecuencia(S,i,j)>=2;
  const anima=G.FZ_CARACTER?.leer(S,escucha)?.saldo<=-2;
  const matiz=G.FZ_CARACTER?.matiz?.(S,voz,escucha) ||
    (saldo<=-2 ? 'firme' : anima ? 'aliento' : rival ? 'duelo' : saldo>=2 ? 'risa' :
      responde?'alivio':((S.round||0)+i+j)%2?'pregunta':'saludo');
  if (V.gesto(responde ? b : a,responde,matiz)) charlas.set(S,{t,responde});
}
// Una invitación muy corta durante la espera. Comparte el descanso con
// las conversaciones para que dos fichas contiguas no hablen a la vez.
function esperaDado(S,i,voz) {
  const V=K.VOZ, t=performance.now(), previa=charlas.get(S);
  if (!S || G._fz?.()!==S || !V?.gesto || S.test || G.FZ_CURM || S.st.dead ||
      S.st.free || S.st.render2 || S.st.s!==S.board || !K.sfx?.on ||
      document.hidden || window.kPause?.paused || V.off?.() || V.hablando?.() ||
      t-previa?.t<8500 || t-vecinos.get(S)?.t<2700) return;
  const saldo=G.FZ_CARACTER?.leer(S,i)?.saldo || 0;
  const matiz=saldo<=-2?'firme':saldo>=2?'risa':voz;
  if (V.gesto(S.pl[i]?.c?.pj,false,matiz)) charlas.set(S,{t,responde:false});
}
// Los materiales del viaje pasan de un oído al otro. En el punto de
// decisión queda una cama suave que deja leer sin repetir el impacto.
const rutaTablero={chureito:'fuji',kinkakuji:'kyoto',ginkakuji:'kyoto',nara:'nara',shibuya:'shibuya'};
function pasaje(m,id,l,voz,azar,u) {
  const altura=.9+azar()*.18, foco=!voz && u!==.6;
  const roce=m.roce, silbo=m.silbo;
  switch(id) {
    case 'fuji': // La polea se oye desde la cabina y se pierde en el viento.
      roce(324,0,2.82,.135,l,.72,.77);
      roce(1540,.23,1.67,.038,-l,.48,.84);
      if(foco) silbo(277*altura,230,.41,.19,.008,l,.051);
      break;
    case 'kyoto': // Doblez de papel, campanilla de un farol.
      roce(1750,0,.72,.049,l,.19,.84);
      roce(2320,.27,1.04,.033,l*.62,.36);
      if(foco) silbo(958,952,.42,.69,.006,-l,.016);
      break;
    case 'nara': // Dos pezuñas sobre lecho de hojas.
      roce(1360,0,2.4,.041,l,.68,.84);
      if(foco) {
        roce(430,.38,.142,.127,-l,.019,.72);
        roce(520,.59,.108,.095,-l*.7,.014,.86);
      }
      break;
    case 'shibuya':
      roce(170,0,2.6,.118,l,.73,.74);
      if(foco && u>.35) {
        silbo(462*altura,980,.03,.36,.004,-l,.12);
        roce(289,.45,.84,.165,-l,.036,.8);
        roce(2800,.54,1.15,.034,-l,.16);
      }
      break;
    case 'daruma': // Cerdas y tinta.
      roce(990,0,.81,.065,l,.19,.82);
      roce(2210,.19,.52,.036,-l,.17);
      if(foco) silbo(376,241,.81,.107,.008,l,.023);
      break;
    case 'shishi': // Golpe de parche con respuesta de madera.
      roce(410,0,1.62,.063,l,.31,.85);
      if(foco) {
        silbo(164,74,.36,.32,.034,l,.012);
        roce(1240,.36,.093,.077,l,.012);
        silbo(291,214,.74,.082,.012,-l,.007);
      }
      break;
    case 'hotaru': // El remanso se queda atrás, saltan dos gotas.
      roce(643,0,2.5,.089,l,.66,.76);
      if(foco) {
        silbo(560*altura,925,.12,.078,.007,-l,.023);
        silbo(740,1310,.276,.06,.004,-l*.7,.016);
      }
      break;
    case 'yuki':
      roce(243,0,2.75,.097,l,.78,.72);
      if(foco) {
        roce(1310,.42,.26,.068,-l,.057,.71);
        roce(1820,.57,.21,.044,-l,.036,.74);
      }
      break;
    default: // Estela del barco de Miyajima.
      roce(415,0,2.68,.121,l,.84,.75+azar()*.12);
      roce(1020,.36,1.83,.063,-l*.74,.53,.84);
      if(foco) roce(2700,.55,.73,.031,l*.61,.24,1.22);
  }
}
let sesion;
// Partituras de ocho compases, originales de Kotodama. El reloj de Web
// Audio marca las corcheas, independientemente de la velocidad de dibujo.
// Ninguna secuencia carga otra pista ni mantiene un temporizador propio.
const partituras={
  tinta:{bpm:76,raiz:196,bajos:[0,5,3,2],motivo:[0,-1,-1,3,-1,2,-1,-1, 5,-1,4,-1,-1,2,3,-1]},
  pixel:{bpm:138,raiz:220,bajos:[0,3,2,4],motivo:[5,2,3,-1,6,5,4,2, 1,-1,4,3,2,-1,0,2]},
  cielo:{bpm:96,raiz:261.626,bajos:[0,4,3,2],motivo:[2,-1,5,6,-1,7,-1,5, 4,-1,3,-1,1,-1,-1,3]},
  agua:{bpm:68,raiz:174.614,bajos:[0,2,4,1],motivo:[4,-1,-1,2,-1,-1,3,-1, 0,-1,1,-1,-1,4,-1,-1]}
};
function entorno(s){
  const st=s.st;
  if(s.test||st.dead||st.s!==s.board||st.panelPodio?.isConnected)return;
  if(st.finTravesia && st.render2){
    if(['floracion','fuji'].includes(st.paisajeViaje))return 'cielo';
    if(st.paisajeViaje==='espejo')return 'agua';
    return;
  }
  if(st.neo && !st.render2 && !G.FZ_CURM)return 'pixel';
  const tinta=s.mec?.cuentos?.sumi;
  if(tinta&&!tinta.fin&&!G.FZ_CURM&&!st.render2)return 'tinta';
}
function partitura(m,nombre,paso,inicio,color){
  const c=partituras[nombre],sp=30/c.bpm;
  const i=paso%8,b=(paso>>3)%8;
  const hz=k=>c.raiz*2**(([0,2,5,7,9][(k%5+5)%5]+12*Math.floor(k/5))/12);
  const r=c.bajos[b%4],n=c.motivo[paso%16];
  const pan=i%3===0?-.29:.29;
  const nota=(k,l,v,d=0,direccion=0,tipo='sine',at=.009,tono=1)=>{
    const f=hz(k);
    m.silbo(f,f*tono,inicio+d*sp,l*sp,v,direccion,at,tipo);
  };
  switch(nombre){
    case 'tinta':
      // Una gota de tinta, el punteo de una cuerda y la contestación
      // aguda del segundo pigmento. El último devuelve el tema local.
      if(!i||i===5)m.silbo(274,115,inicio,.28,.043,pan,.006);
      if(color>=1&&n>=0)nota(n,2,.048,0,-pan,'triangle');
      if(color>=2&&i%2===0)nota(r+5+(i===4?3:0),2.18,.021,.21,pan);
      break;
    case 'pixel':
      if(i%2===0)nota(r-5+(i===6?3:0),1.65,.066,0,0,'triangle');
      if(n>=0)nota(n+(b%4===3?2:0),.95,.018,0,pan,'square',.005);
      if(i===0||i===4)m.silbo(141,58,inicio,.17,.063,0,.006);
      if(b>=4&&i%2===1)nota(r+5,.65,.021,.14,-pan,'triangle');
      break;
    case 'cielo':
      if(!i){nota(r-5,8,.071,0,0,'sine',.24);nota(r-2,6.8,.034,.21,-.33,'sine',.21);}
      if(n>=0)nota(n+(b>=4?2:0),3.35,.047,0,pan,'sine',.087,1.008);
      if(i===2||i===6)nota(r+5,2.13,.018,.24,-pan,'triangle',.025);
      break;
    case 'agua':
      if(!i)nota(r-5,9,.094,0,-.26,'sine',.36,.984);
      if(n>=0){
        nota(n,3.16,.046,0,pan,'sine',.073,.987);
        nota(n+5,2.65,.013,.63,-pan,'sine',.09,1.006);
      }
      break;
  }
}
function atmosfera(m,id,l,u){
  if(id==='agua'){
    m.roce(224,0,3.12,.151,l,.53,.54);
    for(let i=0;i<4;i++)m.silbo(338+i*76,581+i*113,.17*i,.146,.021-i*.003,l-.1*i,.026);
  }else if(id==='cielo'){
    m.roce(672,0,3.27,.102,l,.59,.76);
    m.roce(1840,.22,2.73,.042,-l,.82);
    if(u>.35)m.silbo(1392,1030,.4,.31,.008,-l,.068);
  }else if(id==='tinta'){
    m.roce(1650,0,.49,.047,l,.094);
    m.roce(2310,.24,.37,.032,-l,.061);
    m.silbo(620,252,.77,.17,.023,l,.011);
  }else{
    m.roce(660,0,.36,.031,l,.093);
    m.silbo(812,406,.066,.065,.007,-l,.006,'square');
    m.silbo(406,812,.19,.081,.006,l,.005,'square');
  }
}
function director(s,musica){
  const st=s.st;
  let grupo,id,reloj=0,paso=0,detalle=0,canal=1,nivel=-1,tinta=-1;
  function cerrar(){
    if(st.partitura){delete st.partitura;K.MUS?.planoFiesta?.();}
    grupo?.cerrar(document.hidden ? .018 : .068);
    grupo=null;id=null;nivel=-1;tinta=-1;
  }
  function tocar(a,ambiente,nombre,voz,leer){
    const t=a.currentTime,pausa=nombre==='pixel'&&document.querySelector('.fxa[data-m="pausa"]');
    if(!nombre||!musica.on||K.MUS?.on===false||localStorage.kFzMezcla==='0'||localStorage.kFzPartitura==='0'){
      if(grupo)cerrar();
    }else if(id!==nombre||grupo?.a!==a){
      cerrar();grupo=mezcla(a);id=nombre;st.partitura=nombre;
      K.MUS?.planoFiesta?.();
      reloj=t+.044;paso=0;detalle=0;
    }
    if(!nombre)return false;
    const color=s.mec?.cuentos?.sumi?.colores?.length||0;
    if(grupo){
      const vol=(pausa ? 0 : voz ? .22 : leer ? .42 : .89)*(K.MUS?.nivelMundo?.()??1);
      if(nivel!==vol){
        grupo.bus.gain.setTargetAtTime(vol,t,nivel<0 ? .14 : vol<nivel ? .035 : .18);nivel=vol;
      }
      const intervalo=30/partituras[nombre].bpm;
      if(pausa||reloj<t-.06)reloj=t+.024;
      while(!pausa&&reloj<t+.19){
        partitura(grupo,nombre,paso,Math.max(0,reloj-t),color);
        reloj+=intervalo;paso=(paso+1)%64;
      }
    }
    if(pausa)return true;
    if(nombre==='tinta'&&color!==tinta){
      if(color>0)ambiente.silbo(401+color*90,784+color*94,.02,.44,.026,.27);
      tinta=color;detalle=0;
    }
    if(t>=detalle){
      canal=-canal;
      atmosfera(ambiente,nombre,canal*.54,st.instanteViaje??0);
      detalle=t+(nombre==='pixel'?3.2:2.13);
    }
    return true;
  }
  return {tocar,cerrar};
}
function salir() {
  if(sesion && K.VOZ?.abandonar)K.VOZ.abandonar();
  else K.VOZ?.callar?.();
  if (!sesion) return;
  sesion.cerrar();
  sesion = null;
}
function paisaje(S, musica = {}) {
  salir();
  const id = G.FZ_BOARDS?.[S.bi]?.id, perfil = paisajes[id], st = S.st;
  if (!perfil || localStorage.kFzAmbiente === '0') return;
  const rios = S.scn?.def?.rivers || G.FZ_W?.[id]?.rivers || [];
  const banda=director(S,musica);
  let ola=0, babor=1, viaje;
  let m, proximo = 0, aire = 0, agua = 0, detalle = 0, compas = 0, nivel = 0;
  let orillaAnterior=0, siguienteEco=0;
  let anterior, aviso = 0, campana = 0, toma = 0, proximaEstela = 0, proximaAve = 0;
  let seed = performance.now() | 1;
  const azar = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  let publico, ultimo = -10, ultimoPremio = -10, queda = 0, fuerza = 0;
  const puedeSonar = () => !document.hidden && !window.kPause?.paused && K.sfx?.on && !st.dead;
  let ultimaFiesta=-20, ultimoFallo=-10, ultimaOvacion=-10;
  let tanteo, juego, ultimoCambio = -10, ultimaVoz = -10;
  function marcador(filas, campo = 'sc') {
    if (!puedeSonar() || !G.FZ_CURM) return;
    if (juego !== G.FZ_CURM) {
      juego = G.FZ_CURM;
      tanteo = carrera(st);
    }
    tanteo.marcar(filas, campo);
  }
  function abrirGrada(a){
    if(publico?.a===a)return;
    publico?.cerrar();
    publico=mezcla(a);
    ultimo=ultimoPremio=ultimoCambio=ultimaVoz=ultimaOvacion=-10;
    fuerza=0;
  }
  // Un mismo hecho puede llegar desde la carrera y desde el álbum.
  // Un único descanso también evita doblar un premio recién anunciado.
  function ovacion(motivo,intensidad=1){
    if(!puedeSonar() || S.test || localStorage.kFzAmbiente==='0' ||
       !Number.isFinite(intensidad) || intensidad<=0 ||
       !['remontada','record','especial'].includes(motivo))return false;
    const a=G.FZK.ac();
    if(a?.state!=='running')return false;
    abrirGrada(a);
    const premioPrevio=a.currentTime-ultimoPremio<1;
    if(a.currentTime-ultimaOvacion<2 || (premioPrevio && K.VOZ?.off?.()) || (motivo!=='record' &&
       (premioPrevio || a.currentTime-ultimoCambio<2)))return false;
    ultimo=ultimoCambio=ultimaOvacion=a.currentTime;
    const v=Math.min(1.15,intensidad);
    const lado=(++toma%2?1:-1)*.54, pulso=1+(toma%5-2)*.025;
    if(K.VOZ?.off?.()){
      // Con las voces silenciadas se conservan los aplausos y el aire.
      if(motivo==='especial')publico.roce(852,.11,.95,.063*v,-lado,.24);
      else if(!premioPrevio){
        publico.ovacion(.09,.199*v,lado,.94*pulso,.47);
        publico.ovacion(motivo==='record'?.18:.36,.165*v,-lado,1.09/pulso,.35);
      }
    }else if(motivo==='especial'){
      // Sorpresa contenida. Dos filas se pasan el suspiro y lo dejan
      // caer. No tapar el sonido propio de la aparición.
      publico.coro(0,.128*v,lado,pulso,false);
      publico.coro(.12,.125*v,-lado,.94*pulso,false,toma);
      publico.roce(852,.11,.95,.063*v,-lado,.24);
    }else{
      const record=motivo==='record', d=record?.07:.32;
      // En una remontada hay un instante de duda antes de romper a
      // aplaudir. Un récord desencadena la segunda fila enseguida.
      if(!record)publico.coro(0,.114*v,-lado,pulso,false);
      publico.coro(d,.164*v,lado,.98*pulso,true);
      publico.coro(d+(record?.08:.15),.149*v,-lado,1.12*pulso,true,toma);
      if(!premioPrevio){
        publico.ovacion(d+.075,.207*v,lado,.94*pulso,.44);
        publico.ovacion(d+(record?.15:.32),.182*v,-lado,1.08/pulso,.36);
        if(record)publico.ovacion(.65,.14*v,lado,1.13*pulso);
      }
    }
    ajustarGrada();
    return true;
  }
  function acento(tipo, motivo) {
    if (!puedeSonar()) return;
    const premio = tipo === 'premio' || tipo === 'victoria';
    if (tipo==='paisaje') {
      if (m && audible() && motivo===id && motivos[id] && m.a.currentTime-ultimaFiesta>=8) {
        ultimaFiesta=m.a.currentTime;
        desfile(m,id,azar()<.5?1:-1);
      }
      return;
    }
    if (tipo==='remontada')return audible() && ovacion(tipo);
    if (!premio && !G.FZ_CURM) return;
    const a = G.FZK.ac();
    if (!a || a.state === 'closed') return;
    abrirGrada(a);
    if (tipo==='rechistan') {
      if (a.currentTime-ultimoFallo<3 || a.currentTime-ultimoCambio<1 || queda || K.VOZ?.hablando?.()) return;
      ultimoFallo=a.currentTime;
      const x=motivo?.lado||0;
      publico.roce(790,0,.39,.043,x,.09);
      publico.silbo(303,174,.03,.43,.009,x,.084);
      publico.silbo(250,192,.11,.46,.005,-x,.078);
    } else if (tipo === 'igualan' || tipo === 'adelantan') {
      if (a.currentTime - ultimoCambio < 1.7) return;
      ultimoCambio = ultimo = a.currentTime;
      const sube = tipo === 'adelantan';
      // En empate se contestan las dos gradas. En una remontada,
      // la primera palmada nace del lado de la ficha que se adelanta.
      const lado = motivo?.lado || 0, pj = motivo?.pj;
      // Si llegan las coordenadas del personaje, situar la respuesta.
      // Los marcadores sin modelos conservan la señal neutra.
      if (!sube && pj) {
        tension(publico, lado, queda > 0);
        const ritmico = juego === G.FZ_MINI?.taiko || juego === G.FZ_DUEL?.zen;
        if (!ritmico && !queda && a.state === 'running' && a.currentTime - ultimaVoz >= 7 &&
            K.VOZ?.say && !K.VOZ.off?.() && !K.VOZ.hablando?.()) {
          ultimaVoz = a.currentTime;
          if(K.VOZ.gesto)K.VOZ.gesto(pj,false,'sorpresa');
          else K.VOZ.say(pj,'wow',{vol:.55});
        }
        ajustarGrada();
        return;
      }
      const v = queda ? .067 : .049;
      publico.roce(420, 0, .84, v, sube ? -.26 + .45*lado : -.44, .15, .84);
      publico.roce(sube ? 1150 : 750, sube ? .08 : .16, .8, v,
        sube ? .26 + .55*lado : .44, sube ? .22 : .11, 1.22);
      if (sube) {
        const cerca = lado < 0 ? -.52 : .52;
        publico.roce(1270, .24, .13, v, cerca, .005);
        publico.roce(1690, .32, .13, v, -cerca, .005, 1.21);
        if (queda) {
          // Una segunda fila responde en el tramo final, por debajo del reloj.
          publico.roce(1430, .405, .117, v*.66, cerca*.72, .009, .93);
          publico.roce(980, .55, .135, v*.54, -cerca*.69, .007, 1.09);
        }
        // Ceder el primer plano a los avisos de tiempo, al ritmo del
        // taiko, al silencio de Zen y a cualquier frase ya en marcha.
        const ritmo = juego === G.FZ_MINI?.taiko || juego === G.FZ_DUEL?.zen;
        if (pj && !ritmo && (!queda || queda > 2) && a.state === 'running' &&
            a.currentTime - ultimaVoz >= 5 && K.VOZ?.say &&
            !K.VOZ.off?.() && !K.VOZ.hablando?.()) {
          ultimaVoz = a.currentTime;
          K.VOZ.say(pj, 'feliz', { vol: .68 });
        }
      }
    } else if (tipo === 'pulso') {
      if (musica.on && K.MUS?.on !== false) pulso(publico, queda);
    } else {
      // Varios choques en un mismo cuadro producen una sola respuesta.
      // Un golpe justo sobre la bocina no debe anular el aplauso del
      // resultado. Sí se agrupan dos llamadas al mismo premio.
      if (premio) {
        if (a.currentTime - ultimoPremio < .87 || a.currentTime - ultimaOvacion < .87) return;
        ultimoPremio = a.currentTime;
      } else if (a.currentTime - ultimo < 2.4) return;
      ultimo = a.currentTime;
      if (tipo === 'premio') aplauso(publico, motivo, (++toma%5)*.027);
      else {
        grada(publico, premio ? .9 : queda ? .73 : .46, premio);
        if (tipo==='victoria') {
          publico.ovacion(.24,.042,.6,1.04);
          publico.ovacion(.51,.037,-.6,.94);
        }
      }
    }
    ajustarGrada();
  }
  function ajustarGrada() {
    if (!publico) return;
    const k = K.VOZ?.hablando?.() ? .25 : 1;
    if (fuerza === k) return;
    publico.bus.gain.setTargetAtTime(k, publico.a.currentTime, k < fuerza ? .03 : .07);
    fuerza = k;
  }
  function apagar() {
    silencio();
    publico?.cerrar();
    publico = null; queda = 0; juego = tanteo = null;
  }
  // Dentro del salón mandan su propia música y sus efectos (fiesta-arcade-sonido.js).
  const audible = () => puedeSonar() && !S.test && st.s === S.board && !G.FZ_CURM &&
    !st.retoFiesta?.classList?.contains('fxa');
  function silencio() {
    banda.cerrar();
    if (m) m.cerrar();
    m = null; nivel = 0; aire = agua = detalle = 0; anterior = null;
  }
  function actualizar(t) {
    if (t < proximo) return;
    proximo = t + .14;
    if (!puedeSonar()) return apagar();
    ajustarGrada();
    if (juego !== G.FZ_CURM) juego = tanteo = null;
    const reaccion = tanteo?.resolver();
    const reloj = G.FZ_CURM && document.querySelector('#fzov .fz-clock.hurry');
    const segundos = reloj ? Number(reloj.textContent.replace(/\D/g,'')) : 0;
    if (segundos !== queda) {
      queda = segundos;
      if (segundos >= 1 && segundos <= 5) acento('pulso');
    }
    if (reaccion) acento(reaccion.tipo, reaccion);
    if (!audible()) return silencio();
    const a = G.FZK.ac();
    if (!a || a.state === 'closed') return silencio();
    if (!m || m.a !== a) {
      silencio();
      m = mezcla(a);
      detalle = t + 1.4;
    }
    const plano = K.MUS?.planoFiesta?.();
    const voz = plano ? plano === 'frase' || plano === 'dialogo' :
      K.VOZ?.hablando?.() || document.querySelector('#fzov .fz-host, #fzov .fz-recuerdo');
    const leer = plano === 'reglas' || plano === 'elegir' || plano === 'podio';
    const objetivo = voz ? .19 : leer ? .43 : plano === 'mapa' ? .67 : 1;
    // A la llegada, adelantar la campana que ya existe. No acumular ecos
    // al rotar el mapa, salir de un menú o volver de una frase.
    const llegada = plano === 'templo' && (anterior === 'paseo' || anterior === 'final')
      && perfil.bronce && t >= aviso;
    anterior = plano;
    if (objetivo !== nivel) {
      m.bus.gain.setTargetAtTime(objetivo, a.currentTime, objetivo < nivel ? .04 : .26);
      nivel = objetivo;
    }
    if(banda.tocar(a,m,entorno(S),voz,leer))return;
    if(st.finTravesia && st.render2){
      const ruta=st.paisajeViaje||rutaTablero[id]||'miyajima';
      if(t>=ola || viaje!==ruta){
        viaje=ruta;
        ola=t+1.42+azar()*.62;babor=-babor;
        pasaje(m,ruta,babor*.54,voz,azar,st.instanteViaje??0);
      }
      return;
    }
    viaje=null;
    // El viento cambia de oído al rodear el centro. Una cola de hojas en
    // el lado opuesto sitúa la cámara sin cubrir avisos o voces.
    if (t >= siguienteEco && !voz && !leer && plano!=='mapa') {
      siguienteEco=t+.42;
      const cerca=1-Math.min(1,(st.camP?.distanceTo?.(st.camAt)??19)/32);
      const lado=paneo(st,7,-9);
      if (Math.abs(lado-orillaAnterior)>.42 && cerca>.1) {
        const tono=perfil.hojas || (perfil.ciudad?870:1780);
        m.roce(tono,.025,.63,.026*cerca,lado,.13,1.15);
        m.roce(tono*.69,.28,.84,.015*cerca,-lado*.74,.21,.9);
        siguienteEco=t+2.3;
      }
      orillaAnterior=lado;
    }
    if (t >= aire) {
      aire = t + 1.8 + azar();
      // La brisa cruza la vista siguiendo el eje de la cámara. El dosel
      // se percibe más cerca al bajar al personaje que al abrir el mapa.
      const cerca = 1 - Math.min(1, (st.camP?.distanceTo?.(st.camAt) ?? 15) / 30);
      const viento = Math.sin(t * .41 + S.bi);
      const lado = paneo(st, 9 * viento, 7 * Math.cos(t * .32));
      m.roce(perfil.aire, 0, 6, .06 + .021 * Math.abs(viento), lado, 1.9, .8 + azar() * .35);
      if (perfil.hojas) {
        m.roce(perfil.hojas, 1.28, 1.35, .008 + .012 * cerca, -lado, .36, .92 + azar() * .28);
        m.roce(perfil.hojas * .76, 1.7, 1, .006 + .008 * cerca, lado, .26, .75);
      }
    }
    if (perfil.agua && t >= agua) {
      agua = t + 1.35;
      const [x,z] = perfil.agua, foco = st.camAt;
      const cerca = 1 / (1 + Math.hypot(x - foco.x, z - foco.z) / 9);
      const lado = situar(st,x,0,z);
      m.roce(970, 0, 5.6, .089 * cerca, lado, 1.54, .8 + azar() * .4);
      m.roce(2630, .12, 4.6, .037 * cerca, lado, 1.2, .7 + azar() * .4);
      const rio = corriente(rios, foco);
      if (rio) {
        // Al pie de la cascada predomina la espuma. Cerca de un puente
        // suena la corriente grave del río y una cresta breve de burbujas.
        const v = rio.fuerza * (1 - cerca * .7);
        const orilla = paneo(st, rio.x, rio.z), fase = Math.sin(t * 3.27);
        const hz = 910 - Math.min(4, rio.ancho || 1.5) * 140;
        m.roce(hz, 0, 3.6, .092 * v, orilla, .88, .76 + .11 * fase);
        m.roce(hz * 2.1, .55, 2.3, .041 * v, orilla, .48, 1.26 - .12 * fase);
        if (v > .21) {
          m.silbo(hz * .74, hz * 1.58, .58 + .17 * fase, .14, .012 * v, orilla);
          m.silbo(hz * .93, hz * 1.74, .73 + .23 * fase, .11, .009 * v, orilla);
        }
      }
    }
    // Los fūrin comparten la fase del viento con el dibujo del jardín.
    // Buscar solo el más cercano. Al pasar al mapa o al empezar una frase
    // se omite el roce, sin dejar sonidos pendientes para la vuelta.
    const sitios = st.s.userData?.furin;
    if (sitios && t >= campana && !llegada && !voz && !leer && plano !== 'mapa' && t < detalle) {
      let mejor=30, x=0, z=0;
      for (const pos of sitios) {
        const dx=pos[0]-st.camAt.x, dz=pos[2]-st.camAt.z, dist=dx*dx+dz*dz;
        if (dist >= mejor || Math.sin(t*.73+pos[0]*.31+pos[2]*.22)<.97) continue;
        mejor=dist; x=dx; z=dz;
      }
      if (mejor<30) {
        const lado=paneo(st,x*2,z*2);
        const f=mapas[id][1]*1.63, v=.018*(1-mejor/46);
        m.silbo(f,f*.999,0,1.37,v,lado,.009);
        m.silbo(f*2.39,f*2.38,0,.61,v*.33,lado,.004);
        m.silbo(f*1.012,f*1.009,.143,.94,v*.58,lado,.011);
        campana=t+10.5;
        detalle=Math.max(detalle,t+2);
      }
    }
    if ((!llegada && t < detalle) || voz || leer || plano === 'mapa') return;
    let lado = (azar() - .5) * 1.4;
    detalle = t + 6 + 7 * azar();
    const p = perfil;
    if (p.bronce && (llegada || !(p.grillos || p.canto) || compas++ % 3 === 0)) {
      aviso = t + 15;
      // La campana permanece en el santuario al girar la cámara.
      const templo = S.pts?.[S.shrineAt];
      if (templo) lado = paneo(st, templo.x - st.camAt.x, templo.z - st.camAt.z);
      const distancia = templo ? Math.hypot(templo.x-st.camAt.x, templo.z-st.camAt.z) : 12;
      const volumen = .64 + .68 / (1 + distancia / 12);
      // Bronce lejano, con parciales inarmónicos y una reflexión corta.
      for (const [k, nivel, dur] of [[1,.021,4.8],[1.008,.011,4],[2.48,.006,3],[4.12,.003,1.7]]) {
        m.silbo(p.bronce * k, p.bronce * k * .998, 0, dur, nivel * volumen, lado, .032);
      }
      m.silbo(p.bronce, p.bronce, .22, 3.2, .006, -lado, .11);
      detalle += 9;
    } else if (p.canto) {
      const f = p.canto * (.91 + .19 * azar());
      m.silbo(f * .82, f * 1.1, 0, .25, .011, lado, .09);
      m.silbo(f * 1.21, f, .18, .16, .009, lado, .03);
      if (azar() < .67) m.silbo(f, f * 1.4, .42, .29, .007, lado, .054);
    } else if (p.grillos) {
      for (let k = 0; k < 5; k++) m.silbo(3210, 3160, k * .108, .094, .003, lado, .026);
    } else if (p.ciudad) {
      m.roce(120, 0, 3, .072, lado, .88, .56);
      m.roce(380, .5, 2.5, .041, -lado, .74, .63);
    }
  }
  st.upd.push(actualizar);
  document.addEventListener('visibilitychange', apagar);
  sesion = {
    cerrar() {
      document.removeEventListener('visibilitychange', apagar);
      const i = st.upd.indexOf(actualizar);
      if (i >= 0) st.upd.splice(i, 1);
      apagar();
    },
    acento, marcador, ovacion,
    fauna(stage,pos) {
      // Solo suena el aterrizaje cercano, con el eje de la cámara actual.
      if (!m || stage!==st || !audible() || nivel<1 || K.VOZ?.hablando?.() ||
          m.a.currentTime<proximaAve || !pos) return;
      const x=pos.x-st.camAt.x, z=pos.z-st.camAt.z;
      const v=1-Math.hypot(x,z)/13;
      if (!(v>0)) return;
      const lado=paneo(st,x,z), tono=mapas[id][1]/660;
      proximaAve=m.a.currentTime+3.6;
      m.roce(995*tono,0,.136,.045*v,lado,.038);
      m.roce(1480*tono,.082,.22,.036*v,lado,.058);
      if (perfil.canto) {
        const f=perfil.canto;
        m.silbo(.92*f,1.21*f,.19,.107,.013*v,lado,.03);
        m.silbo(1.25*f,1.12*f,.31,.16,.008*v,lado,.016);
      } else {
        const nieve=mapas[id][0]==='nieve';
        m.roce(nieve?320:720*tono,.16,nieve ? .44 : .26,.053*v,lado,.021);
      }
    },
    salto(stage, pos) {
      if (!m || stage !== st || !audible()) return;
      const x = pos.x - st.camAt.x, z = pos.z - st.camAt.z;
      const v = Math.max(0, 1 - Math.hypot(x,z) / 16);
      if (!v || m.a.currentTime < proximaEstela) return;
      proximaEstela = m.a.currentTime + .48;
      const lado = paneo(st, x, z);
      m.roce(1450, 0, .37, .085 * v, lado, .022);
      m.silbo(260, 710, .025, .18, .025 * v, lado);
      m.silbo(530, 940, .105, .14, .013 * v, lado);
      // Onda y gotas que regresan al agua desde cada lado de la carpa.
      if (v > .36) {
        const d = .19 * v, tono = 1.12 - .24*v;
        m.roce(620, .092, .86, .041*v, lado, .105, tono);
        m.silbo(770*tono, 1330*tono, .178, .077, .009*v, Math.max(-1,lado-d));
        m.silbo(570*tono, 970*tono, .274, .109, .006*v, Math.min(1,lado+d));
      }
    }
  };
}
G.FZ_OIDO = { esperaDado, encuentro, gesto, paso, casilla, paisaje, salir, fauna: (st,pos) => sesion?.fauna(st,pos),
  evento: (tipo, motivo) => sesion?.acento(tipo, motivo),
  ovacion: (motivo, intensidad) => sesion?.ovacion(motivo,intensidad) || false,
  marcador: (filas, campo) => sesion?.marcador(filas, campo), salto: (st, pos) => sesion?.salto(st, pos) };
})();
