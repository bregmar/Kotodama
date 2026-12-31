// Kotodama: voces de cada personaje de la Fiesta (K.VOZ), estilo «party game» de consola.
// Mario 2026-12-20: «más estilo Mario Party, murmurar en su voz algo que simule "yes!", "yeah!", "come on", "oh no!", "mhm"…
// expresiones compatibles con lo que está pasando, incluido cuando son escogidos ("here we go!", "good choice!")».
// Cada personaje tiene su propia voz (diseñada con minimax voice-design en fal) y varias tomas por momento, que se
// eligen al azar sin repetir la anterior. Personalidad, frases y voz de cada uno: tools/voces4/personajes.py (generar.py graba).
// Archivos: snd/voces4/<personaje>/<momento><n>.mp3 (inglés) y snd/voces4-es/… (español). Si se rehacen, cambiar el nombre de la carpeta (voces5…):
// la caché de media no se borra.
// Momentos: elige, turno, gana, feliz, pierde, enojo, auch, wow, objeto, goshuin, festeja.
// Ganchos (fiesta.js): gesto de la cara (userData.mood), festejos (userData.act), turno (turnOf), itemFx,
// sealCine/stampCine y la selección. Apagar: localStorage.kVoces = '0'.
(function () {
  // idioma de las voces: 'en' (como pidió Mario) o 'es' (Mario 2026-12-20: «también en español para quien hable español»).
  // Se elige en la pantalla de rondas de la Fiesta y se guarda en el aparato (localStorage.kVozLang).
  // Mario 2026-12-30: «voces originales para cada personaje, con identidad, personalidad y entonación». voces3 = mismas frases
  // regrabadas con tono, ritmo y emoción propios de cada uno (tools/voces3). En modo natural (por defecto) se oyen tal cual:
  // sin acelerar, sin curvas de entonación ni filtros de resonancia, y sin murmullos sintetizados. localStorage.kVozNatural='0' vuelve al modo anterior.
  // Mario 2026-12-30 (2): personalidad propia por personaje, con frases, muletillas y humor nuevos (tools/voces4/personajes.py).
  const DIRS = { en: 'snd/voces4/', es: 'snd/voces4-es/' };
  const NAT = () => { try { return localStorage.kVozNatural !== '0'; } catch (_) { return true; } };
  const lang = () => { try { return localStorage.kVozLang === 'es' ? 'es' : 'en'; } catch (e) { return 'en'; } };
  const PJS = ['kitsune', 'komaa', 'komaun', 'kappa', 'tengu', 'raijin', 'neko', 'ryu', 'inoshishi', 'zumian', 'samurai', 'geisha', 'grulla', 'fenix', 'kodama', 'buda', 'monje', 'hakuryu'];
  const EV = ['elige', 'turno', 'gana', 'feliz', 'pierde', 'enojo', 'auch', 'wow', 'objeto', 'goshuin', 'festeja'];
  const NV = { objeto: 2, goshuin: 2 }; // tomas por momento (las demás, 3)
  const PRI = { visita: 2, entrada: 5, botin: 5, vacio: 5, premio: 5, hup: 2, elige: 6, gana: 5, goshuin: 5, objeto: 4, pierde: 4, turno: 3, festeja: 3, auch: 3, enojo: 2, wow: 2, feliz: 1 };
  // cada cuánto puede repetir el mismo momento un personaje (s): los pequeños no cansan
  const CD = { visita: 5, hup: .45, feliz: 3, auch: 1.6, enojo: 2.2, wow: 2.2, festeja: 2, pierde: 1.8, turno: 4 };
  const MOOD = { win: 'gana', happy: 'feliz', sad: 'pierde', cry: 'pierde', angry: 'enojo', hurt: 'auch', shock: 'auch', dizzy: 'auch', wow: 'wow' };
  const ACT = { cheer: 'festeja', banzai: 'festeja', dance: 'festeja', fist: 'festeja', fall: 'auch' };
  const off = () => { try { return localStorage.kVoces === '0'; } catch (e) { return false; } };
  const detenido=()=>oculta() || (typeof window!=='undefined' && window.kPause?.paused);
  const ac = () => (K.sfx && K.sfx.on && K.ac ? K.ac() : null);
  // Una sesión con cambios de idioma y personaje no necesita conservar
  // el audio descomprimido de todo el reparto. Cada nodo activo retiene su toma.
  const buf = new Map(), load = new Map();
  const MiB=1024*1024, bytes = b => b.length * b.numberOfChannels * 4;
  const oculta=()=>typeof document!=='undefined' && document.hidden;
  const capacidad=()=>(oculta()?4:16)*MiB;
  let total = 0;
  function limitar(){
    const techo=capacidad();
    while (total>techo && buf.size){
      const anterior=buf.keys().next().value;
      total-=bytes(buf.get(anterior));
      buf.delete(anterior);
    }
  }
  const get = (id, fondo=false) => {
    if (id === 'arena' ? !K.announcerOn() : off()) return Promise.resolve(null);
    if (buf.has(id)) {
      const b = buf.get(id); buf.delete(id); buf.set(id, b);
      return Promise.resolve(b);
    }
    if (load.has(id)) return load.get(id);
    const a = ac();
    if (!a) return Promise.resolve(null);
    const url = id.endsWith('/travesia-v1') ? 'snd/travesia-v1/'+id.slice(0,2)+'.mp3' :
      id.endsWith('/relato-v1') ? 'snd/relatos-v1/'+id.slice(0,2)+'.mp3' : id === 'arena' ? 'snd/arena-juez-v1.mp3' : DIRS[id.slice(0, 2)] + id.slice(3) + '.mp3';
    const request = fetch(url).then(r => {
      if (!r.ok) throw new Error('Voz ausente');
      return r.arrayBuffer();
    }).then(data => new Promise((ok, no) => a.decodeAudioData(data, ok, no)?.catch(no))).then(b => {
      // Las tres descargas en vuelo pueden terminar al apagar el iPad.
      // Una petición directa aún puede aprovechar la toma en su promesa.
      if (id!=='arena' && (off() || id.slice(0,2)!==lang() || (fondo && oculta()))) return b;
      if (bytes(b)<=capacidad()) {
        total+=bytes(b);
        buf.set(id,b);
        limitar();
      }
      return b;
    }).catch(() => null).finally(() => load.delete(id));
    load.set(id, request);
    return request;
  };
  // Locuciones originales de Arena. Cada corte es [inicio, duración] en ms.
  // Una descarga al entrar, dentro del mismo límite de memoria que Fiesta.
  const juez = {
    'Kotodama Arena! Ready... go!': [[0, 2985]],
    'Super effective!': [[3105, 1403], [35286, 1401]],
    'Critical hit!': [[4628, 1208], [33936, 1231]],
    'Maximum damage!': [[5956, 1395]],
    'Triple combo!': [[7471, 1273], [38177, 1338]],
    'So close!': [[8864, 1276], [36808, 1249]],
    'Knockout!': [[10260, 1089]],
    'Final strike ready!': [[11469, 1321]],
    'Kotodama finish!': [[12910, 1667]],
    'Victory!': [[14696, 1242]],
    'Perfect victory!': [[16059, 1453]],
    'Good fight! Train and come back!': [[17632, 2422]],
    'New creature unlocked!': [[20174, 1630]],
    'Villain defeated!': [[21924, 1377]],
    'Your partner is ready!': [[23421, 1528]],
    'New creature discovered!': [[25069, 1580]],
    'Level up!': [[26769, 916]],
    'Legendary form!': [[27805, 1361]],
    'Evolution complete!': [[29286, 1685]],
    'Final strike!': [[31091, 1254]],
    'Ultimate power!': [[32465, 1351]],
  };
  const siguiente = new Map();
  let narrando = null;
  const arena = async (text, vigente) => {
    const cortes = juez[text];
    if (!Array.isArray(cortes)) return false;
    try {
      const b = await get('arena');
      if (!vigente()) return true;
      const a = ac();
      if (!a || !b || a.state !== 'running') return false;
      const t = a.currentTime;
      let start = t;
      if (narrando && narrando.end > t) {
        const { src, start: previsto, end } = narrando;
        // Respetar la última sílaba, en especial entre el KO y la victoria.
        // No encadenar una cola de avisos cuando llegan varios a la vez.
        if (previsto > t) { src.stop(); start = previsto; }
        else if (end - t <= .62) start = end + .055;
        else {
          narrando.gain.cancelScheduledValues(t);
          narrando.gain.setTargetAtTime(0, t, .008);
          src.stop(t + .04);
          start += .04;
        }
      }
      const i = siguiente.get(text) || 0, [offset, dur] = cortes[i];
      const src = a.createBufferSource(), g = a.createGain();
      src.buffer = b; src.connect(g).connect(a.destination);
      const end = start + dur / 1000;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(.84, start + .008);
      g.gain.setValueAtTime(.84, end - .025);
      g.gain.linearRampToValueAtTime(0, end);
      src.onended = () => {
        src.disconnect(); g.disconnect();
        if (narrando?.src === src) { narrando = null; K.MUS?.frase?.(); }
      };
      src.start(start, offset / 1000, dur / 1000);
      narrando = { src, start, end, gain: g.gain };
      siguiente.set(text, (i + 1) % cortes.length);
      K.MUS?.frase?.();
      return true;
    } catch (e) { return false; }
  };
  // El zorro del santuario tiene una voz más saltarina y traviesa que la
  // Kitsune jugable. Seleccionar las sílabas de nuestras propias tomas en
  // los dos idiomas. El primer saludo termina en el silencio tras «kon kon».
  const zorro = {
    entrada: ['elige3', 'turno3'],
    // El cartel anuncia que, si encuentra los bolsillos vacíos, vuelve
    // riéndose al portal. Reservar la risa para esa escapada.
    botin: ['feliz2', 'gana3', 'festeja1'],
    vacio: ['festeja3', 'wow1', 'wow2'],
    premio: ['festeja1', 'objeto2']
  };
  // Al golpear un dado: llamada propia, esfuerzo y sorpresa. Evitar «auch»
  // y frases de derrota al saltar. Las tomas son las mismas en ambos idiomas.
  const salto = {
    kitsune: ['auch3','wow1','festeja1'], komaa: ['feliz1','auch2','feliz3'],
    komaun: ['feliz1','auch1','auch2'], kappa: ['feliz1','auch1','wow1'],
    tengu: ['feliz3','feliz1','auch3'], raijin: ['feliz1','feliz3','wow3'],
    neko: ['feliz1','auch1','wow2'], ryu: ['feliz2','auch3','wow1'],
    inoshishi: ['feliz3','auch1','auch3'], zumian: ['auch3','wow3','auch1'],
    samurai: ['feliz1','feliz3','auch3'], geisha: ['auch1','auch3','feliz1'],
    grulla: ['auch3','feliz2','feliz3'], fenix: ['feliz1','auch1','feliz3'],
    kodama: ['wow3','auch3','auch1'], buda: ['auch1','wow1','feliz1'],
    monje: ['feliz3','auch1','wow2'], hakuryu: ['feliz2','auch3','wow1']
  };
  // Exclamaciones cortas que tienen sentido al ver un amigo en los dos idiomas.
  // El mismo audio que ya se precarga. No se piden archivos visita*.mp3.
  const visitas = {
    kitsune:['wow1','festeja3','festeja1'], komaa:['feliz3','feliz1','wow2'],
    komaun:['feliz1','feliz2'], kappa:['feliz1','festeja2','wow3'],
    tengu:['feliz1','feliz3','festeja3'], raijin:['feliz3','feliz2','wow1'],
    neko:['wow1','feliz1','feliz3'], ryu:['feliz2','feliz3','wow1'],
    inoshishi:['feliz3','wow2','feliz2'], zumian:['wow3','wow1','feliz1'],
    samurai:['feliz3','feliz2','festeja3'], geisha:['wow1','feliz1'],
    grulla:['feliz3','wow1','feliz2'], fenix:['feliz1','feliz3','wow1'],
    kodama:['wow1','feliz3','wow3'], buda:['wow1','feliz1','feliz3'],
    monje:['feliz3','wow2','feliz1'], hakuryu:['wow1','feliz2','wow3']
  };
  // El guion comparte números de toma en español e inglés. Por ejemplo,
  // Tengu dice «mira bien» al ir por delante y se asombra si pierde.
  // Neko ronronea tras una buena racha y Samurái se anima al remontar.
  // En orden: turno en cabeza, turno en persecución, victoria en racha,
  // remontada, primera derrota y segundo tropiezo. Si la toma ya se oyó,
  // se respeta la rotación normal. Los empates no cuentan como ventaja.
  const reparto={
    kitsune:  [3,2,3,2,1,3], komaa:   [1,3,1,2,2,3],
    komaun:   [1,2,3,2,1,2], kappa:   [1,3,1,2,2,3],
    tengu:    [2,1,1,3,3,1], raijin:  [1,2,3,1,1,3],
    neko:     [3,1,2,1,1,3], ryu:     [3,2,1,2,3,2],
    inoshishi:[2,1,3,2,1,3], zumian:  [1,3,1,2,3,2],
    samurai:  [3,2,1,2,3,2], geisha:  [2,3,2,1,2,3],
    grulla:   [3,2,3,2,1,2], fenix:   [1,2,1,2,2,1],
    kodama:   [2,3,2,1,1,2], buda:    [2,3,3,1,3,1],
    monje:    [3,2,3,1,1,3], hakuryu: [2,3,1,2,2,3]
  };
  function papel(k,e) {
    if(!reparto[k] || !conTimbre(k) || !['turno','gana','pierde'].includes(e))return;
    const s=K.games?._fz?.(),pl=s?.pl;
    const i=pl?.findIndex(p=>p.c?.pj===k)??-1;
    if(i<0 || pl.length<2)return;
    const recuerdo=K.games.FZ_CARACTER?.leer?.(s,i),saldo=recuerdo?.saldo||0;
    const ventaja=p=>p.lan-pl[i].lan || p.f-pl[i].f;
    const detras=pl.some(p=>ventaja(p)>0);
    const delante=pl.every((p,j)=>j===i || ventaja(p)<0);
    const indice=e==='turno' ? (detras ? 1 : delante ? 0 : -1) :
      e==='pierde' ? (saldo<=-2 ? 5 : 4) :
      recuerdo?.resurge && recuerdo.resurge===s.round ? 3 : saldo>=2 ? 2 : -1;
    return reparto[k][indice];
  }

  // Repartir todas las tomas por personaje, momento e idioma. Una frase que
  // se descarta por prioridad o falta de red no consume su turno.
  const takes = new Map();
  // El azar de los saludos no debe cambiar el próximo dado o premio.
  let semillaVoz=0;
  const azarVoz=()=>{
    if(!semillaVoz)semillaVoz=(performance.now()*1000|0)^0x54a135;
    semillaVoz=Math.imul(semillaVoz,1664525)+1013904223>>>0;
    return semillaVoz/4294967296;
  };
  const choose = (k, e, fallos) => {
    const key = lang() + '/' + k + '/' + e;
    const banco = e === 'visita' ? visitas[k] : e === 'hup' ? salto[k] : null;
    let bag = takes.get(key);
    if (!bag) { bag = { left: [], last: 0 }; takes.set(key, bag); }
    if (!bag.left.length) {
      const n = k === 'zorro' ? zorro[e].length : banco?.length || NV[e] || 3;
      for (let i = 1; i <= n; i++) bag.left.push(i);
    }
    const ruta = i => k === 'zorro' ? lang() + '/kitsune/' + zorro[e][i - 1] :
      banco ? lang() + '/' + k + '/' + banco[i - 1] : key + i;
    // Una sílaba prestada para el salto no se repite justo al ver el resultado.
    // Si solo falta la última toma de una ronda, buscar entre las ya
    // escuchadas. Un fallo de caché no deja muda a la figura.
    let candidatas = bag.left.filter(i => !fallos?.has(i));
    if (!candidatas.length) {
      const n = k === 'zorro' ? zorro[e].length : banco?.length || NV[e] || 3;
      candidatas = Array.from({length:n}, (_,i)=>i+1).filter(i=>!fallos.has(i));
      if (!candidatas.length) return null;
      bag.left = candidatas;
    }
    const libres = candidatas.filter(i => i !== bag.last);
    const distintas = libres.filter(i => ruta(i) !== last[k]?.id);
    const opciones=distintas.length?distintas:libres;
    // Aprovechar tomas listas primero. Una visita dura 900 ms en total.
    // Una toma larga se conserva para cuando no haya una réplica.
    const enMemoria=opciones.filter(i=>buf.has(ruta(i)));
    const cortas=e==='visita' ? enMemoria.filter(i=>buf.get(ruta(i)).duration<.65) : [];
    const choices=cortas.length?cortas:enMemoria.length?enMemoria:opciones;
    const sugerida=papel(k,e);
    const sorteo = choices.length ? choices[Math.floor(azarVoz() * choices.length)] : candidatas[0];
    const take = choices.includes(sugerida) ? sugerida : sorteo;
    return { id: ruta(take), bag, take };
  };
  // [velocidad base, amplitud melódica]. Las voces graves conservan su
  // registro. Las más juguetonas dan un pequeño impulso a la vocal tónica.
  const perfil = {
    kitsune: [1.075,.092], komaa: [1.056,.074], komaun: [1.016,.042],
    kappa: [1.101,.105], tengu: [1.048,.075], raijin: [1.062,.073],
    neko: [1.084,.105], ryu: [1.027,.062], inoshishi: [1.015,.056],
    zumian: [1.057,.077], samurai: [1.036,.051], geisha: [1.021,.064],
    grulla: [1.073,.084], fenix: [1.069,.104], kodama: [1.09,.116],
    buda: [1.035,.056], monje: [1.012,.035], hakuryu: [.982,.045],
    zorro: [1.19,.128]
  };
  // Centro de resonancia (Hz), cuerpo (dB), presencia (Hz y dB) y caída
  // al despedirse. Afinado por figura, común a ambos idiomas. No acelerar
  // toda una grabación para distinguir a dos personajes.
  const timbres = {
    neko:      [ 810, 1.1, 3160,  1.8, .08],
    kappa:     [ 670, 1.7, 1850,  1.1, .16],
    kitsune:   [ 890, 1.4, 2670,  1.2, .23],
    komaa:     [ 520, 1.5, 2470,  1.3, .32],
    komaun:    [ 390, 2.1, 3100, -1.3, .38],
    hakuryu:   [ 340, 2.4, 2340, -1.6, .46],
    ryu:       [ 495, 2.0, 1590,  1.1, .31],
    tengu:     [ 745, 1.9, 2120,  1.2, .29],
    raijin:    [ 440, 1.8, 2540,  1.6, .39],
    inoshishi: [ 420, 1.7, 1310,  1.3, .41],
    zumian:    [ 375, 2.2, 1770,  1.2, .43],
    samurai:   [ 485, 1.4, 2350,  1.5, .34],
    geisha:    [ 720, 1.3, 3460, -1.1, .19],
    grulla:    [ 935, 1.2, 2790,  1.3, .14],
    fenix:     [1010, 1.6, 3650,  1.2, .20],
    kodama:    [ 960, 1.8, 3150, -1.2, .06],
    buda:      [ 460, 1.8, 2820, -1.6, .36],
    monje:     [ 360, 1.9, 1980,  -.9, .32],
    zorro:     [ 780, 1.6, 2120,  1.4, .10]
  };
  const timbresActivos = () => {
    // En modo natural no se acelera ni se filtra ninguna toma (tampoco los gritos de la grada ni las jugadas).
    try { return !NAT() && localStorage.kFzTimbre !== '0'; }
    catch (_) { return false; }
  };
  const conTimbre = k => !!timbres[k] && timbresActivos();
  // La cadencia se apoya en las vocales que de verdad se pronunciaron.
  // Lugar del acento, amplitud y remate (hacia arriba o hacia abajo).
  // Un personaje rápido puede alargar el arranque y recoger la última
  // sílaba. Los más serenos ceden el aire poco a poco.
  const fraseo={
    kitsune:  [.64,.056, .030], komaa:   [.28,.048,-.018],
    komaun:   [.69,.024,-.030], kappa:   [.39,.055, .037],
    tengu:    [.20,.039,-.043], raijin:  [.16,.052,-.026],
    neko:     [.57,.064, .021], ryu:     [.72,.043,-.032],
    inoshishi:[.23,.049,-.034], zumian:  [.55,.044,-.047],
    samurai:  [.34,.038,-.051], geisha:  [.68,.031, .008],
    grulla:   [.78,.038, .028], fenix:   [.62,.057, .043],
    kodama:   [.44,.066, .038], buda:    [.59,.027,-.024],
    monje:    [.39,.023,-.014], hakuryu: [.76,.031,-.044],
    zorro:    [.31,.063, .041]
  };
  // Cada personaje reparte de otro modo el esfuerzo a lo largo de
  // la frase. Ataque, vocal de apoyo, impulso tardío y despedida.
  // Los valores son porcentajes de inflexión local. La respiración
  // queda libre y se mantiene la duración total de la toma.
  const intencion={
    kitsune:[-2, 5,-3, 6], komaa:   [ 5, 1, 3,-4],
    komaun: [-3, 2, 1,-3], kappa:   [-4, 6,-3, 4],
    tengu:  [ 5,-4, 3,-2], raijin:  [ 7, 2,-5, 3],
    neko:   [-3, 5, 2, 6], ryu:     [-5,-2, 5,-3],
    inoshishi:[6,-1,4,-6], zumian:  [-2, 4, 2,-5],
    samurai:[ 4, 1,-3,-5], geisha:  [-4, 3, 5,-1],
    grulla: [-2, 1, 5, 4], fenix:   [ 5,-4, 6, 1],
    kodama: [ 4,-3, 4, 7], buda:    [ 1, 3,-2,-3],
    monje:  [-3, 3,-1,-4], hakuryu: [-5, 2, 5,-5],
    zorro:  [ 6,-5, 7, 4]
  };
  function acentoDeToma(env,len,k,e){
    const [lugar,apoyo,final]=fraseo[k];
    const bajo=e==='pierde'||e==='auch'||e==='enojo';
    const alto=e==='gana'||e==='goshuin'||e==='festeja'||e==='botin';
    const duda=e==='wow'||e==='visita'||e==='vacio';
    const objetivo=bajo ? lugar*.58 : alto ? .22+.76*lugar : lugar;
    let ancla=objetivo,mejor=0;
    for(const j of env.acentos){
      const t=(j/env.hz-env.inicio)/len;
      if(t<0 || t>1)continue;
      const valor=env.tonica[j]*(1-.86*Math.abs(t-objetivo));
      if(valor>mejor){ancla=t;mejor=valor;}
    }
    // Una palabra de remate no pesa lo mismo que la de entrada. Obtener
    // el primer y último núcleo audibles de la toma, no tercios a ciegas.
    let primero,ultimo;
    for(const j of env.acentos){
      const u=(j/env.hz-env.inicio)/len;
      if(u<0||u>1||env.tonica[j]<60)continue;
      if(primero==null)primero=u;
      ultimo=u;
    }
    return {primero,ultimo,ancla, fuerza:apoyo*(bajo ? .52 : alto ? 1.14 : 1),
      salida:bajo?-.041-Math.abs(final)*.4:duda ? .024+Math.abs(final)*.57 : final, bajo};
  }
  // Dos bandas anchas: la segunda acompaña la vocal y suaviza las eses.
  // El barrido sigue el tiempo de la grabación (no el del juego). Un
  // silencio deja ambos filtros en reposo. Las firmas sonoras no pasan por aquí.
  const resonancia = (a,src,k,env,offset,inf,start) => {
    if (!a.createBiquadFilter || !conTimbre(k)) return null;
    const [grave,peso,agudo,brillo] = timbres[k];
    const pecho = a.createBiquadFilter(), voz = a.createBiquadFilter();
    pecho.type = voz.type = 'peaking';
    pecho.Q.value = .85;
    voz.Q.value = 1.08;
    pecho.frequency.value = grave;
    voz.frequency.value = agudo;
    const {paso,puntos} = inf;
    // Sólo una automatización por tramo labial (como máximo 21).
    for (let i=0; i<puntos.length; i++) {
      const j = Math.round((offset+puntos[i])*env.hz);
      const aire = (env.aire[j] || 0) / 255;
      const fuerza = Math.min(1, (env.levels[j] || 0)*1.65);
      const vocal = fuerza*(1-aire);
      const t = start + paso*i;
      const metodo = i ? 'linearRampToValueAtTime' : 'setValueAtTime';
      const apoyo=(env.tonica[j]||0)/255;
      const cierre=(env.redondeo[j]||0)/255;
      // El contacto de una consonante se conserva. Abrir la resonancia
      // al acentuar y recogerla al final de un suspiro.
      const frase=inf.acentoVocal;
      const fase=i/(puntos.length-1);
      const vocalFuerte=frase?vocal*Math.exp(-22*(fase-frase.ancla)**2):0;
      const calor=frase?.bajo ? .55*fase : 0;
      if(frase && pecho.frequency[metodo] && voz.frequency[metodo]){
        pecho.frequency[metodo](grave*(1+.082*vocalFuerte-.084*calor),t);
        voz.frequency[metodo](agudo*(1+.073*vocalFuerte-.13*cierre-.12*calor),t);
      }
      pecho.gain[metodo](peso*vocal*(.75+.25*apoyo)+.48*cierre*vocal+.26*vocalFuerte,t);
      voz.gain[metodo](brillo*vocal*(.73+.27*apoyo)+.42*vocalFuerte - 3.85*aire*fuerza-.52*cierre-calor,t);
    }
    pecho.connect(voz);
    src.connect(pecho);
    return { salida:voz, soltar(){pecho.disconnect();voz.disconnect();} };
  };
  // Cuatro intervalos de igual duración con desviación media nula. El
  // ascenso del salto, la pregunta y la caída al perder se oyen diferentes.
  const impulso = [-1, .2, 1, -.2, -1], doble = [-.8, 1, -.8, .6, -.8];
  const pregunta = [-.5, -.5, 0, .5, .5], bajada = [.5, .5, 0, -.5, -.5];
  const gesto = {
    visita: [.066, [-.65,.18,1,.42,-.45]],
    respuesta: [.036, [.24,.9,.13,-.32,-.64]],
    elige: [.015, doble], turno: [.01, impulso], gana: [.035, doble],
    festeja: [.06, doble], feliz: [.03, impulso], pierde: [-.04, bajada],
    enojo: [-.01, bajada], auch: [.04, pregunta], wow: [.01, pregunta],
    objeto: [.01, impulso], goshuin: [.015, doble], hup: [.13, pregunta],
    entrada: [.03, doble], botin: [.075, impulso], vacio: [.035, doble], premio: [0, impulso]
  };
  // Programar las inflexiones en el mismo reloj de audio que las muestras.
  // La mandíbula lee la integral de la rampa y llega a cada sílaba a tiempo.
  const entonar = (src, start, len, k, e, rate, env) => {
    const [base, arco] = perfil[k], [acento, tonos] = gesto[e];
    // Conservar la duración de cada toma al variar sus acentos.
    const media = rate || base + acento;
    // Los cuatro gestos principales se adaptan a los núcleos de las
    // sílabas de esta toma. No acentuar una ese, una pausa o una respiración.
    const natural = !rate && conTimbre(k);
    const frase=natural?acentoDeToma(env,len,k,e):null;
    const castellano=lang()==='es';
    const n = rate ? 4 : Math.min(20, Math.max(4, Math.round(len / .076)));
    const paso = len / media / n, valores = [];
    const vocal = j => (env.levels[j] || 0) * (1 - (env.aire[j] || 0) / 255);
    // Cada personaje apoya una parte distinta de la sílaba, conservando
    // la duración total y el reloj de los labios. Si hay varias tomas, alterna
    // la respuesta según el turno, la ventaja y el encuentro con un rival.
    const s=K.games?._fz?.(), elenco=s?.pl;
    const actor=elenco?.find(p=>p.c?.pj===k);
    const detras=actor&&elenco.some(p=>p.lan>actor.lan || (p.lan===actor.lan && p.f>actor.f));
    const racha=natural&&actor ? K.games.FZ_CARACTER?.leer?.(s,elenco.indexOf(actor))?.saldo || 0 : 0;
    const energia=e==='gana'||e==='festeja'||e==='goshuin'||e==='botin'?1:
      e==='pierde'||e==='auch'||e==='enojo'?-1:e==='turno'&&detras?.73:0;
    const impulso=natural&&energia?Math.min(1.18,Math.max(.72,690/timbres[k][0])):0;
    const centro=natural?1.22+timbres[k][4]*3.5:2;
    const perfilVocal=intencion[k];
    const resurge=natural && actor && s.round &&
      K.games.FZ_CARACTER?.leer?.(s,elenco.indexOf(actor))?.resurge===s.round;
    const alivio=resurge && (e==='gana'||e==='festeja'||e==='feliz');
    const sorpresa=e==='wow'||e==='visita'||e==='vacio';
    const enojo=e==='enojo'||e==='auch';
    const derrota=e==='pierde';
    const empeño=e==='turno' && detras;
    const enfasis=alivio ? 1.31 : derrota ? .48 : enojo || sorpresa ? 1.14 : .89;
    let suma = 0;
    for (let i=0; i<=n; i++) {
      const x = 4*i/n, j = Math.min(3, Math.floor(x));
      const gestoBase = tonos[j] + (tonos[j+1]-tonos[j]) * (x-j);
      const m = Math.round((env.inicio + len*i/n)*env.hz);
      const acentoLocal = (.25*vocal(m-1) + .5*vocal(m) + .25*vocal(m+1));
      // No arrastrar consonantes al rematar. La salida de una pregunta
      // conserva la subida, una frase de triunfo apoya la última vocal.
      const aire = (env.aire[m] || 0) / 255;
      const apoya = e==='gana' || e==='festeja' || e==='goshuin';
      const salida = e==='wow' || e==='visita' ? .13 : apoya ? -.26 : -.12;
      const tono = gestoBase * (.81-.27*aire) + acentoLocal * (apoya ? .73 : .56)
        + salida * Math.max(0,x-3) * (1-aire);
      // Una respuesta afirmativa descansa sobre la última vocal. Las
      // preguntas conservan el ascenso. No ondular las consonantes sordas.
      const cierre = e==='wow' || e==='visita' ? 0 : Math.max(0,(x-2.4)/1.6);
      const matiz = natural ? tono*(.89-.32*aire) - timbres[k][4]*cierre : tono;
      const acentoEmotivo=impulso*energia*.53*Math.exp(-2*(x-centro)**2)*(1-aire);
      // En la toma hablada, abrir la última vocal al recuperar confianza
      // o sostener la primera al volver a intentarlo tras dos derrotas.
      const gestoRacha=(e==='turno'||e==='visita'||e==='respuesta') && Math.abs(racha)>=2 ?
        acentoLocal*(racha>0 ? .93*Math.exp(-2*(x-2.9)**2) : .81*Math.exp(-4*(x-.94)**2)-.28*cierre) : 0;
      // Mantener la cadencia de cada toma. En inglés apoyar el núcleo
      // dominante. En español recoger también las vocales intermedias.
      const apoyo=((env.tonica[m]||0)+.46*(env.tonica[m+1]||0))/372;
      const silaba=natural?(1-aire)*(castellano?.24*apoyo+.18*acentoLocal:
        .55*apoyo-.12*acentoLocal):0;
      // Entrada, núcleo y cola forman un arco ligado al texto. Limitar
      // el desvío en las tomas cortas evita convertir un «¡ah!» en un trino.
      const u=i/n;
      const fraseado=frase ? (1-aire)*Math.min(1,len/.51)*(
        frase.fuerza*(Math.exp(-32*(u-frase.ancla)**2)-.45*Math.exp(-40*(u-frase.ancla+.20)**2))+
        frase.salida*Math.max(0,(u-.57)/.43)) : 0;
      // Una risita tiene varios ataques. Seguir los acentos reales de
      // la toma y soltar cada sílaba antes de la siguiente, en vez de
      // oscilar a un ritmo fijo sobre el aire del final.
      let sonrisa=0;
      if(frase && (e==='festeja'||e==='botin'||e==='vacio'||e==='feliz')){
        for(const j of env.acentos){
          const dt=(m-j)/env.hz;
          if(Math.abs(dt)<.16)sonrisa+=(1-aire)*(env.tonica[j]/255)*
            Math.sin(-dt*21)*Math.exp(-132*dt*dt);
        }
      }
      // Al remontar, soltar el aire antes de levantar la voz. En
      // pequeños contratiempos mantener el ataque y suavizar el final.
      // La vocal cambia de peso entre la primera toma y la de respuesta.
      let expresion=0;
      if(frase){
        const pos=3*u, idx=Math.min(2,Math.floor(pos)), f=pos-idx;
        const impulso=perfilVocal[idx]+(perfilVocal[idx+1]-perfilVocal[idx])*f*f*(3-2*f);
        const emocion=alivio ? 7*Math.sin(Math.PI*(u-.29)) :
          derrota ? -(racha<=-2?3.2:6.4)*u :
          enojo ? 5.1-8.6*u : sorpresa ? 5.2*u*u :
          empeño ? 3.8*Math.sin(4.3*u) : e==='respuesta' ? -4.1*u : 0;
        expresion=(impulso*enfasis+emocion)*.01*(1-aire)*Math.min(1,len/.36)*
          (.38+.62*acentoLocal);
      }
      const curva=matiz+acentoEmotivo+gestoRacha+silaba+(fraseado+expresion)/arco+.56*sonrisa;
      valores.push(curva);
      suma += i===0 || i===n ? curva*.5 : curva;
    }
    if(frase){
      // Evitar escalones al pasar de una consonante a la vocal tónica.
      // Suavizar antes de calcular el área mantiene sincronizados los labios.
      const maximo=.102/(media*arco);
      suma=0;
      for(let i=0;i<=n;i++){
        if(i)valores[i]=valores[i-1]+Math.max(-maximo,Math.min(maximo,valores[i]-valores[i-1]));
        suma+=(i===0 || i===n ? .5 : 1)*valores[i];
      }
    }
    // El área del contorno determina la duración. Restar su media conserva
    // el final de la frase incluso al encadenar dos reacciones.
    for (let i=0; i<=n; i++) valores[i] = rate || media * (1 + arco * (valores[i]-suma/n));
    const puntos = [0];
    src.playbackRate.setValueAtTime(valores[0], start);
    for (let i = 1; i < valores.length; i++) {
      src.playbackRate.linearRampToValueAtTime(valores[i], start + paso * i);
      puntos.push(puntos[i - 1] + paso * (valores[i - 1] + valores[i]) / 2);
    }
    return { end: start + paso * n, paso, valores, puntos, acentoVocal:frase };
  };
  const avance = (v, t) => {
    const i = Math.min(v.valores.length - 2, Math.floor(t / v.paso)), f = t / v.paso - i;
    return v.puntos[i] + v.paso * f * (v.valores[i] + f * .5 * (v.valores[i + 1] - v.valores[i]));
  };
  // Pequeños sonidos de material al elegir una ficha. Un solo búfer mono
  // por gesto, generado aquí, sin descargas y sin pasar por la envolvente labial.
  // Familia, frecuencia central, duración, separación de los impulsos.
  const firmas = {
    kitsune: ['aire', 860, .23, .091], komaa: ['madera', 540, .17, .074],
    komaun: ['madera', 330, .22, .131], kappa: ['agua', 470, .25, .123],
    tengu: ['aire', 490, .28, .112], raijin: ['trueno', 120, .32, .043],
    neko: ['ronroneo', 156, .29, .108], ryu: ['trueno', 82, .36, .136],
    inoshishi: ['resoplido', 198, .32, .145], zumian: ['golpe', 116, .25, .087],
    samurai: ['acero', 1060, .26, .075], geisha: ['aire', 1220, .21, .052],
    grulla: ['aire', 645, .34, .168], fenix: ['fuego', 790, .33, .08],
    kodama: ['madera', 750, .27, .1], buda: ['metal', 560, .35, .025],
    monje: ['madera', 428, .21, .105], hakuryu: ['agua', 240, .37, .086]
  };
  const efectos = new Map();
  const crearFirma = (a, k) => {
    const [tipo, hz, dur, sep] = firmas[k];
    const sr = 24000, b = a.createBuffer(1, Math.ceil(sr * dur), sr), x = b.getChannelData(0);
    let seed = hz, filtro = 0, grave = 0, fase = 0, pico = .01;
    for (let i = 0; i < x.length; i++) {
      const t = i / sr, u = t / dur, pulso = t < sep ? t : t - sep;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const ruido = seed / 2147483648 - 1;
      filtro += (ruido - filtro) * (.14 + .28 * u);
      grave += (filtro - grave) * .045;
      const aire = filtro - grave, golpe = Math.exp(-pulso * 34);
      const ola = Math.sin(Math.PI * u);
      fase += 2 * Math.PI * hz / sr * (tipo === 'agua' ? 2 - 1.31 * golpe : 1 + .29 * golpe);
      const tono = Math.sin(fase);
      let y;
      switch (tipo) {
        case 'agua': y = (tono * .7 + aire * .42) * golpe; break;
        case 'madera': y = (tono + .35 * Math.sin(2.72 * fase) + aire * 1.9) * golpe; break;
        case 'trueno': y = (grave * 3 + .34 * tono) * Math.exp(-u * 2) + aire * golpe * .55; break;
        case 'ronroneo': y = (grave + tono * .22) * (.72 + .28 * Math.sin(160 * t)) * ola; break;
        case 'resoplido': y = (grave + .47 * aire) * Math.sin(Math.PI * pulso / sep) ** 2; break;
        case 'golpe': y = (tono + grave * 3 + aire * .6) * golpe; break;
        case 'acero': y = aire * ola + Math.sin(2.73 * fase) * .25 * golpe; break;
        case 'metal': y = (tono + .26 * Math.sin(2.19 * fase)) * Math.exp(-6 * u); break;
        case 'fuego': y = (aire * .6 + grave + (ruido > .985 ? .38 : 0)) * ola; break;
        default: y = aire * ola * (.6 + .4 * Math.cos(6.28 * t / sep)) + grave * ola;
      }
      x[i] = y * Math.min(1, t * 240, (dur - t) * 36);
      pico = Math.max(pico, Math.abs(x[i]));
    }
    for (let i = 0; i < x.length; i++) x[i] *= .14 / pico;
    return b;
  };
  const firma = (a, k, start, destino) => {
    if (!firmas[k]) return;
    if (!efectos.has(k)) efectos.set(k, crearFirma(a, k));
    const fx = a.createBufferSource();
    fx.buffer = efectos.get(k);
    fx.connect(destino);
    fx.onended = () => fx.disconnect();
    fx.start(start);
  };
  // Gestos vocales originales por personaje. La glotis excita las
  // resonancias de una vocal que se abre al preguntar y se cierra al asentir.
  // Fundamental, primer y segundo formante abiertos (Hz), duración (ms), aire.
  const gargantas = {
    kitsune:[283,780,1940,229,.12], komaa:[198,619,1310,205,.07],
    komaun:[161,510,1080,271,.16], kappa:[246,539,1640,190,.08],
    tengu:[175,682,1260,197,.10], raijin:[148,650,1120,188,.18],
    neko:[312,735,2050,241,.13], ryu:[221,584,1250,278,.17],
    inoshishi:[167,450,1020,204,.24], zumian:[126,512,980,263,.11],
    samurai:[200,634,1410,189,.06], geisha:[258,718,1880,263,.16],
    grulla:[294,653,1740,251,.19], fenix:[268,815,1740,211,.13],
    kodama:[339,815,2110,214,.09], buda:[143,465,1040,292,.13],
    monje:[181,562,1220,277,.08], hakuryu:[155,587,1360,306,.22]
  };
  const ecos = new Map();
  // Inflexiones muy cortas antes de golpear. Comparten las gargantas y la
  // caché de las conversaciones, sin descargar otra colección de muestras.
  // Ataque, salida, arco tonal, segunda sílaba, aire y vocal final.
  const llamadas={
    trino:[1.03,1.20,.082,.72,.92,1.12],
    salto:[.90,1.09,.251,.50,.71,1.07],
    aire: [1.01,1.21,.035,.09,1.95,1.15],
    soplo:[.91,.87,.184,.23,2.5,.77],
    grave:[.94,.83,.093,.36,1.05,.83]
  };
  // Interjecciones sin palabras. En cada sílaba se indican el intervalo
  // dentro de la llamada, la curva de la glotis, los dos formantes de la
  // vocal, el acento y la cantidad de aire. Se articulan en la garganta
  // del personaje, antes de medir la apertura de su boca.
  const gestosDeRonda={
    // Los rivales celebran volver a jugar juntos. La sonrisa abre la
    // tercera sílaba. Al retarse de nuevo prima un ataque corto y seco.
    reunion:[2.02,[[0,.39,.8,.97,.11,.5,.84,.53,.85],
                   [.25,.7,.94,1.21,.22,.81,1.1,1,.51],
                   [.6,1,1.26,.9,.12,1.04,1.29,.82,1.52]]],
    revancha:[1.77,[[0,.43,1.04,.79,-.018,.48,.89,.69,.93],
                    [.35,.79,.86,1.27,.21,1.07,.94,.96,.79],
                    [.735,1,1.15,1.03,.05,.63,1.12,.45,2.61]]],
    // Saludo nasal que se abre en dos vocales, réplica ascendente y
    // pequeño suspiro de alivio al coincidir en una casilla.
    saludo: [1.84,[[0,.47,.84,1.03,.08,.42,.74,.47,.75],
                  [.32,.79,.99,1.18,.16,.88,1.10,1,.74],
                  [.66,1,1.13,.98,.02,.59,1.26,.52,1.36]]],
    pregunta:[1.72,[[0,.58,1.03,.86,.04,.52,.85,.78,.67],
                    [.45,1,.94,1.34,.05,.78,1.35,1,1.85]]],
    alivio: [1.88,[[0,.47,.83,1.23,.04,.68,.82,.62,1.75],
                  [.32,1,1.19,.79,.09,1.05,.96,1,2.6]]],
    // Reacciones sin palabras. Pequeña aspiración antes de abrir la
    // vocal de asombro. Al frustrarse, recoger el aire entre dientes.
    sorpresa:[1.56,[[0,.43,.84,1.16,.08,.46,.93,.54,3.78],
                    [.29,1,1.23,1.01,.22,.92,.78,1.06,1.11]]],
    frustracion:[1.77,[[0,.56,1.16,.86,-.08,.81,.81,.79,1.55],
                       [.38,1,.84,.68,.09,.55,.96,.77,3.64]]],
    aliento:[1.60,[[0,.48,.90,1.01,.09,.52,.79,.55,2.2],
                   [.36,1,.95,1.21,.19,.88,1.13,1,.82]]],
    firme:  [1.44,[[0,.67,.97,.85,.035,.49,.69,.78,.73],
                   [.62,1,1.13,.91,.08,.78,.78,1,2.11]]],
    duelo:  [1.73,[[0,.61,.91,1.04,.19,.69,1.15,.66,1.7],
                   [.53,1,1.04,1.3,-.16,1,.94,1,.90]]],
    // Dos amigos repiten su contraseña. La segunda vocal es corta y
    // ascendente. Los rivales contestan con una sola sílaba acentuada.
    alianza:[1.96,[[0,.43,.94,1.09,.10,.56,.87,.69,.47],
                   [.35,.68,1.09,1.32,.08,.82,1.14,.92,.74],
                   [.59,1,1.24,.92,-.11,.76,1.32,.63,1.27]]],
    desafio:[1.69,[[0,.53,.91,.74,-.02,.44,.87,.55,.61],
                   [.41,1,.82,1.12,.29,1.09,.89,1.08,1.28]]],
    // Al recuperarse se oye entrar el aire, una vocal abierta y el
    // alivio del final. Al dar ánimos se conserva una salida cálida.
    respiro:[2.06,[[0,.42,.94,1.14,-.065,.48,.86,.41,3.50],
                   [.27,.77,1.02,1.17,.19,1.09,1.13,1,1.49],
                   [.63,1,1.06,.77,-.04,.71,.84,.57,2.19]]],
    apoyo:  [1.99,[[0,.56,1.04,.89,.066,.52,.79,.69,.92],
                   [.43,1,.92,1.03,.08,.73,1.19,.90,1.46]]],
    // Dos interjecciones breves para una jugada sin toma ya decodificada.
    acierto:[1.34,[[0,.47,.84,1.09,.045,.52,.82,.55,1.11],
                   [.32,1,1.01,1.19,.18,1.06,1.16,1,1.06]]],
    fallo:  [1.45,[[0,.39,1.08,1.18,.06,.75,.92,.65,1.48],
                   [.24,1,1.06,.72,.04,.61,.81,.94,2.35]]]
  };
  // El gesto usa el fraseo de cada figura. Desplazamiento de la sílaba
  // tónica, apertura de glotis, paso de aire, vibración y frecuencia del trino.
  const diccionGesto={
    neko:     [.12,.56,.85,.042,6],     kitsune: [-.15,.44,1.2,.026,7],
    komaa:    [.25,.46,.78,.016,4],    komaun:  [-.22,.65,1.6,.037,4],
    kappa:    [.13,.71,1.23,.055,8],   tengu:   [-.14,.54,.64,.021,8],
    raijin:   [.22,.38,1.68,.063,9],   ryu:     [-.28,.51,1.54,.038,6],
    inoshishi:[.21,.41,1.76,.058,5],   zumian:  [.29,.73,.95,.015,3],
    samurai:  [-.25,.51,.69,.013,5],   geisha:  [.09,.62,1.28,.035,6],
    grulla:   [-.11,.37,1.21,.042,7],  fenix:   [.18,.47,1.03,.033,8],
    kodama:   [-.27,.68,1.61,.085,10], buda:    [.06,.75,.81,.015,4],
    monje:    [-.06,.63,.94,.023,4],   hakuryu: [-.23,.42,1.73,.061,7]
  };
  // Firma de articulación. Cada boca tiene un ataque distinto, incluso
  // con el mismo gesto. Fracción nasal, aire consonántico, amplitud de
  // la caída de registro y desplazamiento del segundo formante.
  const ataques={
    neko:     [.54,.21,.12, 305], kitsune: [.24,.63,.13, 192],
    komaa:    [.18,.37,.15, -82], komaun:  [.64,.23,.08,-220],
    kappa:    [.52,.43,.17,-312], tengu:   [.14,.77,.09, 230],
    raijin:   [.19,.88,.17,-175], ryu:     [.28,.69,.10,-279],
    inoshishi:[.75,.51,.19,-124], zumian:  [.56,.19,.14,-195],
    samurai:  [.16,.43,.08,  55], geisha:  [.46,.31,.07, 257],
    grulla:   [.17,.47,.08, 367], fenix:   [.14,.62,.16, 418],
    kodama:   [.31,.34,.22, 463], buda:    [.69,.12,.05,-121],
    monje:    [.59,.18,.07, -30], hakuryu: [.22,.92,.13,-224]
  };
  // Cada risa tiene su ritmo. Neko empieza con una nasal. Kappa
  // corta la primera sílaba. El monje hace dos «jo»
  // espaciados. Komaun sonríe sin apenas abrir la boca. La mayúscula
  // marca el apoyo del aire y un espacio deja un pequeño respiro.
  // La segunda y tercera columnas dirigen el asombro y el resoplido.
  const ademan={
    kitsune:  ['iIi','salta','sisea'],    komaa:   ['Aa','salta','gruñe'],
    komaun:   ['mM','duda','nasal'],      kappa:   ['uAa','rebota','sisea'],
    tengu:    ['E e','rebota','nasal'],    raijin:  ['uA a','salta','gruñe'],
    neko:     ['mIa','salta','sisea'],    ryu:     ['aAo','tomaAire','gruñe'],
    inoshishi:['A a','rebota','bufa'],    zumian:  ['oO e','tomaAire','bufa'],
    samurai:  ['Ae','duda','sisea'],      geisha:  ['uUu','duda','nasal'],
    grulla:   ['eEi','tomaAire','sisea'], fenix:   ['Aae','salta','bufa'],
    kodama:   ['iIii','rebota','nasal'],  buda:    ['eMe','tomaAire','nasal'],
    monje:    ['O o','duda','bufa'],      hakuryu: ['aM','tomaAire','gruñe']
  };
  const vocalRisa={
    m:[.44,.67,.48], i:[.56,1.37,1.71], e:[.82,1.19,1.77],
    a:[1.14,.96,1.98], o:[.77,.78,1.48], u:[.65,.74,2.12]
  };
  function carcajada(k,toma){
    const frase=ademan[k][0], golpes=[], total=frase.replace(' ','').length;
    let t=0;
    for(const letra of frase){
      if(letra===' '){t+=.29; continue;}
      const [grave,clara,aire]=vocalRisa[letra.toLowerCase()];
      const acento=letra!==letra.toLowerCase(), indice=golpes.length;
      const final=indice===total-1;
      const lapso=(acento?1.22:1)+(toma?(final?.13:0):indice===0?.17:0);
      const inicio=1.21-.081*indice+(acento?.064:0);
      golpes.push([t,t+lapso,inicio,inicio-(final?.19:.08),acento?.13:.065,grave,clara,
        acento?1:final?.55:.75,aire]);
      t+=lapso*.87;
    }
    const dur=golpes[golpes.length-1][1];
    for(const sil of golpes){sil[0]/=dur;sil[1]/=dur;}
    return [Math.min(2.02,1.12+.24*dur),golpes];
  }
  // Partituras sin palabras. En cada fila el personaje se recupera, se
  // luce, se queda de piedra y toma impulso para intentarlo de nuevo.
  // Mayúscula = vocal apoyada. La m cierra los labios. El espacio separa
  // impulsos de aire sin cortar la salida del anterior.
  const escenaVocal={
    kitsune:   ['uIi','i A i','Ii','m Ei'], komaa:   ['oA','a aO','Ao','E a'],
    komaun:    ['mUm','m Em','Mm','Um'],   kappa:   ['uAe','a uA','Ue','m Au'],
    tengu:     ['hEe','E eA','Eh','Ah m'], raijin:  ['oA h','O O a','Ho','m Oa'],
    neko:      ['mIa','i mIa','Mi','Ih m'],ryu:     ['hAo','o A o','Uh','m A'],
    inoshishi: ['mAh','m O a','Om','Hm h'],zumian:  ['hOo','O eO','oU','Um a'],
    samurai:   ['eI','A ei','Eh','h Ei'],  geisha:  ['uHu','u Fu u','Aa','m U'],
    grulla:    ['uIe','e I e','Ih','u Eh'],fenix:   ['aEi','A iA','Ah','i A'],
    kodama:    ['iUi','i I i','Ui','m Ii'],buda:    ['mEm','m O m','Oh','m E'],
    monje:     ['oMm','O oO','Uo','h Mm'], hakuryu: ['hUo','A mO','Hm','O h']
  };
  // Duración, alturas de entrada y salida, arco, intensidad, paso de
  // aire y espacio entre sílabas. Dos frases, no dos alturas de la misma.
  const lecturas={
    alivioLargo:[0,2.13,.81,.75,.42,.85,1.51,.12],
    loTengo:    [0,1.69,.76,1.24,.18,.99,.62,.34],
    travesura:  [1,2.30,.99,1.08,.27,.93,.82,.24],
    ovacion:    [1,2.02,1.21,.88,.19,1.00,.71,.05],
    pasmo:      [2,1.56,.82,1.37,-.17,.83,1.36,.11],
    desinfla:   [2,1.83,1.21,.68,.04,.77,1.7,.18],
    protesta:   [3,1.82,1.13,.78,-.14,.91,1.13,.31],
    otraVez:    [3,1.93,.75,1.06,.08,1,.91,.18]
  };
  function interpretar(k,matiz,toma){
    const [indice,duracion,desde,hasta,arco,energia,aire,separa]=lecturas[matiz];
    const texto=escenaVocal[k][indice];
    const notas=[];
    let fin=0;
    for(const letra of texto){
      if(letra===' '){fin+=.45;continue;}
      const fuerte=letra===letra.toUpperCase();
      const peso=(fuerte?1.43:.86)*(toma&&notas.length?.88:1);
      const v=letra.toLowerCase(),soplo=v==='h'||v==='f';
      const [boca,lengua,flujo]=soplo?[.57,v==='h'?.85:1.3,3.86]:vocalRisa[v];
      notas.push([fin,fin+peso,boca,lengua,flujo,fuerte,soplo]);
      fin+=peso-.18+separa;
    }
    const total=notas[notas.length-1][1];
    const frase=notas.map(([a,b,boca,lengua,flujo,fuerte,soplo],j)=>{
      const curva=x=>desde+(hasta-desde)*x+arco*Math.sin(Math.PI*x);
      const acento=fuerte?.089:-.057;
      const presion=energia*(soplo?.26:fuerte?1:.67)*(j||!toma?1:.84);
      return [a/total,b/total,curva(a/total)+acento,curva(b/total)-.05,
        (toma?.082:.124)*(fuerte?1:-.36),boca,lengua,presion,aire*flujo*.61];
    });
    return [duracion*(toma?.96:1.04),frase];
  }
  const ultimaVoz=new Map();
  function murmullo(a,k,responde,matiz) {
    const forma=Object.prototype.hasOwnProperty.call(llamadas,matiz) && llamadas[matiz];
    const visitaZorro=k==='zorro';
    if(visitaZorro)k='kitsune';
    const risa=matiz==='risa';
    const tipo=matiz==='sorpresa'?ademan[k][1]:matiz==='frustracion'?ademan[k][2]:null;
    const partitura=Object.prototype.hasOwnProperty.call(lecturas,matiz);
    const texto=Object.prototype.hasOwnProperty.call(gestosDeRonda,matiz) && gestosDeRonda[matiz];
    const castellano=!!(texto||risa||partitura) && lang()==='es';
    // La réplica de un mismo personaje cambia de ataque y de cadencia.
    // Sin azar compartido con la partida, ni agrandar la caché de muestras.
    const papel=visitaZorro?'zorro':k;
    const toma=ultimaVoz.get(papel) ? 0 : 1;
    ultimaVoz.set(papel,toma);
    const id = papel + (forma||texto||risa||partitura?matiz:'') + (responde ? '!' : '?')+(castellano?'es':'')+toma;
    const [hum,siseo,caida,desvio]=ataques[k];
    if (ecos.has(id)) return ecos.get(id);
    const verso=partitura?interpretar(k,matiz,toma):risa?carcajada(k,toma):texto;
    const [hz,f1,f2,ms,aire] = visitaZorro ? [327,853,2310,184,.19] : gargantas[k];
    const fs=16000, tau=2*Math.PI;
    const [acento,apertura,aireExtra,vibrato,ritmo]=diccionGesto[k];
    const b = a.createBuffer(1,Math.round(ms*fs*(responde ? .00089 : .001)*(verso?verso[0]:1)),fs);
    const x = b.getChannelData(0);
    // Filtros de dos polos. Coeficientes nuevos solo cada milisegundo.
    function formante(ancho) {
      const r = Math.exp(-Math.PI*ancho/fs);
      let c=0, y=0, z=0;
      return (i,f,v) => {
        if (!(i&15)) c=2*r*Math.cos(tau*f/fs);
        const s=(1-r)*v+c*y-r*r*z;
        z=y; y=s;
        return s;
      };
    }
    const grave=formante(111), brillo=formante(170), nasal=formante(94);
    // La apertura de labios pertenece al mismo búfer que la voz. Se
    // conserva en la misma rejilla a 40 Hz y cae junto con la caché.
    const labiosVoz=verso?new Uint8Array(Math.ceil(x.length/400)+1):null;
    const brilloOral=verso?formante(270):null;
    // Transición de una consonante nasal a la vocal. Los personajes
    // ligeros articulan antes. Una respuesta cierra los labios al final.
    const ataque=.26-hz*.00035, final=responde ? .65 : .82;
    let deriva=0, soplido=0, caudal=0, abierto=.45, anteriorGlotis=0;
    let fase=0, semilla=hz, pico=.001;
    // Variar la presión y la colocación por garganta. Se reutiliza el
    // mismo búfer mono y un único reloj para sonido, redondeo y mandíbula.
    const calor=matiz==='reunion'||matiz==='alianza'||matiz==='apoyo'||matiz==='respiro';
    const firme=matiz==='revancha'||matiz==='desafio'||matiz==='firme';
    const pulsoVocal=verso?formante(136):null;
    let lengua=.64, brisa=0, apoyo=0, micro=0;
    const caja=formante(126), aireAlto=formante(630);
    const registro=toma ? 1 : -1;
    for (let i=0;i<x.length;i++) {
      const u=i/(x.length-1), arco=Math.sin(Math.PI*u);
      const abre=Math.min(1,u/ataque), cierra=Math.max(0,(u-final)/(1-final));
      let boca=abre*abre*(3-2*abre)*(1-cierra*cierra*(3-2*cierra))*(.74+.26*arco);
      let peso=0, tonica=0, baja=0, alta=0, exhala=0;
      if(verso) {
        const frase=u+(acento+(responde?-.09:0)+registro*.046)*u*(1-u)
          +(castellano?.023*Math.sin(tau*u):0);
        for(const sil of verso[1]){
          if(frase<sil[0]||frase>sil[1])continue;
          const t=(frase-sil[0])/(sil[1]-sil[0]), seno=Math.sin(Math.PI*t);
          // La entrada es más rápida que la salida. El formante se
          // desplaza hacia la próxima vocal antes de cerrar la glotis.
          const w=seno*seno*(1.35-.70*t)*sil[7];
          peso+=w;
          tonica+=w*(sil[2]+(sil[3]-sil[2])*t+sil[4]*seno+(castellano?.058*Math.sin(4.21*t):0));
          // Diptongo más marcado en las respuestas inglesas. Vocal
          // sostenida y ataque más limpio en las réplicas en español.
          baja+=w*sil[5]*(castellano?1.01+.07*t:.88+.24*t);
          alta+=w*sil[6]*(castellano?1.04-.06*t:1.14-.22*t);
          exhala+=w*sil[8]*(1.59-.95*t)*(castellano?.77:1.08);
        }
        const inv=1/Math.max(.00001,peso);
        tonica*=inv;
        tonica+=vibrato*arco*Math.sin(tau*i*ritmo/fs)+(responde?.09-.22*u:0);
        baja*=inv; alta*=inv; exhala*=inv*aireExtra;
        if(tipo==='salta')tonica+=.18*Math.sin(4.1*u)*arco;
        if(tipo==='rebota')tonica+=.13*Math.sin(11*u)*arco;
        if(tipo==='duda'){tonica-=.18*Math.sin(tau*u);alta*=1+.23*u;}
        if(tipo==='tomaAire'){exhala*=1+2.2*(1-u);baja*=.76+.44*u;}
        if(tipo==='nasal'){baja*=.74;alta*=.81;exhala*=.52;}
        if(tipo==='sisea'){exhala+=2.71*u;alta*=1+.33*u;}
        if(tipo==='bufa'){exhala+=3.2*arco;baja*=1.16;}
        // Mantener la frecuencia de los formantes entre consonantes en
        // vez de saltar hasta cero. El timbre se abre con la última vocal.
        lengua+=.011*(baja-lengua);
        baja=.66*baja+.34*lengua;
        tonica*=1+(calor?.032:firme?-.03:.012)*Math.sin(tau*u+acento+aireExtra*.21);
        alta*=1+(calor?.067:firme?-.038:.016)*arco;
        boca=Math.min(1,.18+1.14*Math.sqrt(peso));
        abierto+=.004*(baja-abierto);
        if(i%400===0)labiosVoz[i/400]=Math.round(255*Math.max(0,Math.min(1,(1.01-abierto)*1.97)));
      }
      const corte=forma ? forma[3]*Math.exp(-138*(u-.48)**2) : 0;
      const tono=verso ? tonica : forma ? forma[0]+u*(forma[1]-forma[0])+arco*forma[2]-.215*corte :
        responde ? 1.10+.16*arco-.34*u : .93+.38*u-.09*arco;
      // Ligar altura, lengua y aire entre sílabas. La voz tarda algo
      // más en relajarse que en arrancar. La irregularidad ocurre por
      // ciclo de glotis, no por muestra, para conservar una vocal limpia.
      const fuerte=verso ? Math.min(1,peso) : arco;
      apoyo+=(fuerte-apoyo)*(fuerte>apoyo?.009:.0037);
      const impulso=Math.max(0,fuerte-apoyo);
      const curva=caida*(.42-u+.34*arco)+registro*(.017+.031*Math.sin(tau*u));
      const paso=hz*(tono+curva+deriva+micro+.057*impulso)/fs;
      fase+=Math.max(.0001,paso);
      if(fase>=1){
        fase-=1;
        micro=(semilla/2147483648-1)*(.004+.009*aireExtra);
      }
      semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;
      const ruido=semilla/2147483648-1;
      deriva+=.035*(ruido*.044-deriva);
      soplido+=.38*(ruido-soplido);
      // Las sílabas aspiradas abren la glotis y las tónicas cierran
      // antes. Al soltar el aire la consonante final pierde dureza.
      const ancho=verso?Math.min(.91,apertura+.096*(1-boca)+.016*exhala-.039*peso):.69-.12*boca;
      const pulso=fase<ancho ? Math.sin(tau*fase/ancho)*(.8+.2*Math.sin(Math.PI*fase/ancho)) : 0;
      const soplo=aire*(ruido-soplido)*(1.25-.94*boca)*(verso ? exhala : forma ? forma[4] : 1);
      let voz=pulso+soplo;
      if(verso){
        // Dos fases de glotis. Entrada progresiva, salida más corta.
        // Derivar el flujo da relieve al cierre sin un salto de presión.
        const u=fase/ancho, mitad=.62+.11*(1-boca);
        const a=u<mitad?u/mitad:(1-u)/(1-mitad);
        const flujo=u<1?a*a*(3-2*a):0;
        const excitacion=(flujo-anteriorGlotis)*fs*ancho/(hz*3.6);
        anteriorGlotis=flujo;
        caudal+=.39*(excitacion-caudal);
        voz=.46*pulso+(.53+.115*peso)*caudal+soplo*(1+.62*flujo);
        // La risa deja oír el aire que inicia cada sílaba. En un
        // gruñido el aire tiembla bajo una mandíbula casi cerrada.
        if(risa)voz+=(ruido-soplido)*impulso*.84;
        if(tipo==='gruñe')voz*=.83+.17*Math.sin(tau*i*31/fs);
      }
      const cuerpo=grave(i,280+((verso?f1*baja:f1)-280)*boca,voz);
      const destino=forma ? (forma[5]-1)*f2 : responde ? -160 : 190;
      const matizOral=desvio*(.28*(1-u)+impulso)*(toma?1:.53);
      const luz=brillo(i,925+((verso?f2*alta:f2+destino*u)-925+matizOral)*boca,voz);
      const nariz=nasal(i,hz*1.12+64,voz);
      const gesto=verso ? peso : forma ? arco*(1-corte) : arco*(1-(responde ? .24:.08)*Math.exp(-160*(u-.52)**2));
      x[i]=gesto*((.34+.66*boca)*(cuerpo+.56*luz)+.35*(1-boca)*nariz+.06*voz);
      if(verso){
        const claridad=brilloOral(i,2220+1.42*hz+185*alta,voz);
        // El soplo cecea menos si las frecuencias altas siguen la
        // presión. La resonancia baja remata una respuesta cerrada.
        brisa+=.084*(voz-brisa);
        const pecho=pulsoVocal(i,207+hz*.61+141*lengua,brisa);
        const abre=calor?.17:firme?.27:.22;
        x[i]+=gesto*(abre*boca*claridad+(.46+.25*(1-boca))*pecho);
        x[i]*=1.+.18*acento*(2*u-1)+.085*arco*Math.sin(3*Math.PI*u+apertura);
      }
      // Ataque redondeado en las nasales y escape breve de aire al
      // empezar cada sílaba. La cola comparte la envolvente de la voz.
      const presion=impulso+Math.max(0,.4-u);
      const consonante=caja(i,261+.42*hz+73*apoyo,voz);
      const aspirada=aireAlto(i,2050+2.12*hz+desvio,ruido-soplido);
      x[i]=x[i]*(1-.39*hum*presion)+gesto*presion*
        (hum*1.68*consonante+.61*siseo*aspirada);
      pico=Math.max(pico,Math.abs(x[i]));
    }
    for (let i=0;i<x.length;i++) x[i]*=.43/pico;
    if(verso)envelope(b).redondeo=labiosVoz;
    if (ecos.size>=36) ecos.delete(ecos.keys().next().value);
    ecos.set(id,b); // 36 muestras mono como máximo.
    return b;
  }
  const last = {}, pend = {};
  let live = [];
  // El inicio y el final de una frase se mezclan en el reloj de render.
  // La corrección de latencia de salida solo corresponde a la imagen.
  // Tratamiento de narradores. Una curva por oficio. El centro del
  // impulso depende de las vocales audibles de cada corte en el idioma
  // elegido. El segundo locutor no tiene que forzar su velocidad para
  // entrar a tiempo. La integral de la curva coincide con la toma.
  const oficios={
    bienvenida: [-2,  5, 1, 4,-2], gracias:  [ 1,  4, 1,-2,-4],
    presentador:[-3,  1, 5, 2,-1], ultima:   [-4, -1, 3, 6,-3],
    premio:     [ 1,  5,-1, 4,-2], mayor:    [-2,  1, 5, 2, 6],
    casi:       [ 3,  1,-4,-2, 3], bien:     [-3,  5, 1, 4, 1],
    veamos:     [ 3, -2,-4, 0, 4], capitan:  [ 2,  1, 3,-2,-4],
    grulla:     [-2,  5,-1, 3, 6], relato:   [-3,  4,-1, 1, 5],
    replica:    [ 5,  1,-3, 5,-2], mapa:     [-3,  0, 5,-1, 3]
  };
  function narrar(src,papel,inicio,desde,dur,base=1){
    const perfil=oficios[papel],b=src.buffer;
    if(!perfil || !timbresActivos() || !b?.getChannelData || !src.playbackRate?.setValueAtTime || !src.playbackRate.linearRampToValueAtTime)return;
    const env=envelope(b), n=Math.max(5,Math.min(24,Math.round(dur/.078)));
    const valores=[],puntos=[0],paso=dur/base/n;
    let suma=0;
    for(let i=0;i<=n;i++){
      const u=i/n,x=4*u,j=Math.min(3,Math.floor(x)),f=x-j;
      const m=Math.round((desde+u*dur)*env.hz);
      const vocal=(env.levels[m]||0)*(1-(env.aire[m]||0)/255);
      const centro=perfil[j]+(perfil[j+1]-perfil[j])*f*f*(3-2*f);
      const caida=(env.levels[m-1]||0)-(env.levels[m+1]||0);
      const peso=lang()==='es'?.82:1.05;
      const valor=.01*(centro*(.45+.76*vocal)-peso*caida*3.5);
      valores.push(valor);
      suma+=valor*(i===0||i===n?.5:1);
    }
    for(let i=0;i<=n;i++){
      valores[i]=base*(1+valores[i]-suma/n);
      if(!i)src.playbackRate.setValueAtTime(valores[0],inicio);
      else{
        src.playbackRate.linearRampToValueAtTime(valores[i],inicio+paso*i);
        puntos.push(puntos[i-1]+paso*(valores[i]+valores[i-1])*.5);
      }
    }
    return {valores,puntos,paso};
  }
  // Dos comentaristas comparten un único archivo por idioma y la caché de voces.
  // Se programa el relevo en el reloj de audio para no adelantarlo en una pausa.
  const cortes = [[[0.0, 1.7526], [1.8776, 1.747], [3.7495, 1.7187], [5.5932, 1.7588], [7.477, 1.7472], [9.3491, 1.7989], [11.273, 1.6919], [13.0899, 1.7349], [14.9498, 1.7553], [16.8301, 1.8381]], [[0.0, 1.6673], [1.7923, 1.7654], [3.6827, 1.8012], [5.6089, 1.7988], [7.5327, 1.7895], [9.4472, 1.812], [11.3841, 1.7917], [13.3008, 1.8089], [15.2347, 1.7786], [17.1382, 1.7583]]];
  let pareja, serial=0, anterior=-Infinity;
  function callar(){
    serial++;
    if (!pareja) return;
    const p=pareja,a=p.a;
    pareja=null;
    p.observador.disconnect();
    p.g.gain.cancelScheduledValues(a.currentTime);
    p.g.gain.setTargetAtTime(0,a.currentTime,.008);
    for (const n of p.nodos) try{n.stop(a.currentTime+.04);}catch(_){}
    K.MUS?.frase?.();
  }
  async function dialogo(tipo,panel,manual=false){
    if(manual)callar();
    const idioma=lang(), a=ac(), indice=['meta','equipo','salto','otra','zorro'].indexOf(tipo);
    if (!a || off() || detenido() || indice<0 || localStorage.kFzDueto==='0' ||
      !panel?.isConnected || (!manual && now()-anterior<32)) return;
    const turno=++serial,inicio=now(), token=selection;
    const b=await get(idioma+'/relato-v1');
    if(!b||turno!==serial||token!==selection||off()||idioma!==lang()||!panel.isConnected||
      a.state!=='running'||detenido()||hablando()||now()-inicio>(manual?4:1)||now()<reservadoHasta)return;
    anterior=now();
    resetPending();
    const g=a.createGain(),nodos=[];
    g.gain.value=.76;
    g.connect(a.destination);
    const observador=new MutationObserver(()=>{if(!panel.isConnected && pareja?.g===g)callar()});
    observador.observe(document.body,{childList:true,subtree:true});
    pareja={a,g,observador,nodos};
    let t=a.currentTime+.046;
    const descanso=[.072,.114,.084,.093,.145][indice];
    for(const i of [0,1]){
      const [desde,largo]=cortes[idioma==='es'?0:1][2*indice+i];
      const n=a.createBufferSource(), pan=a.createStereoPanner?.();
      const base=i?1.065:1.035;
      n.buffer=b; n.playbackRate.value=base;
      narrar(n,i?'replica':'relato',t,desde,largo,base);
      if(pan){pan.pan.value=i?.24:-.24; n.connect(pan).connect(g);}
      else n.connect(g);
      nodos.push(n);
      n.onended=()=>{
        n.disconnect();pan?.disconnect();
        if(i){g.disconnect();if(pareja?.g===g)callar();}
      };
      n.start(t,desde,largo);
      t+=largo/base+descanso;
    }
    K.MUS?.frase?.();
    return true;
  }
  // Guías del viaje. Sólo se descarga el idioma elegido al abrir la primera
  // pista. Los índices pares son la capitana y los impares la grulla.
  const viajeCortes=[[[0.0, 1.9542], [2.0792, 2.0218], [4.226, 2.0275], [6.3785, 2.0105], [8.514, 2.0951], [10.7341, 1.9791], [12.8382, 1.9334], [14.8966, 2.0303], [17.0519, 2.0214], [19.1983, 2.0984], [21.4217, 2.0485], [23.5953, 1.9696]], [[0.0, 2.0161], [2.1411, 1.9919], [4.258, 1.9875], [6.3706, 2.1124], [8.608, 2.0595], [10.7925, 2.0077], [12.9251, 2.0168], [15.067, 1.9514], [17.1434, 2.0522], [19.3206, 2.0288], [21.4744, 2.0463], [23.6457, 1.9231]]];
  const guion=['mapa','guia','asoma','isla','grulla','remos','barco','sendero','tierra','portal','sello','adios'];
  let viaje=null,pendienteViaje=0;
  function finViaje(){
    pendienteViaje++;
    if(!viaje)return;
    const {a,g,n}=viaje;
    viaje=null;
    g.gain.cancelScheduledValues(a.currentTime);
    g.gain.setTargetAtTime(0,a.currentTime,.009);
    try{n.stop(a.currentTime+.045);}catch(_){}
    K.MUS?.frase?.();
  }
  async function travesia(clave,panel){
    const a=ac(),id=guion.indexOf(clave),idioma=lang();
    if(!a||off()||id<0||!panel?.isConnected||document.hidden||window.kPause?.paused)return false;
    const tiempo=now(),serie=++pendienteViaje;
    const b=await get(idioma+'/travesia-v1');
    if(!b||!panel.isConnected||serie!==pendienteViaje||a.state!=='running'||document.hidden||
      window.kPause?.paused||idioma!==lang()||off()||now()<reservadoHasta||now()-tiempo>1.1||narrando||pareja||
      (viaje && viaje.fin>a.currentTime+.22))return false;
    finViaje();
    const [desde,duracion]=viajeCortes[idioma==='es'?0:1][id],grulla=id%2;
    const n=a.createBufferSource(),g=a.createGain(),pan=a.createStereoPanner?.();
    const f=a.createBiquadFilter(),velocidad=grulla?1.105:1.027;
    const inicio=a.currentTime+.032,fin=inicio+duracion/velocidad;
    f.type='peaking';f.frequency.value=grulla?3100:620;f.Q.value=.87;f.gain.value=grulla?1.6:1.8;
    n.buffer=b;n.playbackRate.value=velocidad;
    const oficio=clave==='mapa'?'mapa':grulla?'grulla':'capitan';
    const curva=narrar(n,oficio,inicio,desde,duracion,velocidad);
    n.connect(f).connect(g);
    if(pan){pan.pan.value=grulla?.21:-.13;g.connect(pan).connect(a.destination);}
    else g.connect(a.destination);
    g.gain.setValueAtTime(0,inicio);
    g.gain.linearRampToValueAtTime(.79,inicio+.025);
    g.gain.setValueAtTime(.79,fin-.058);
    g.gain.linearRampToValueAtTime(0,fin);
    n.onended=()=>{
      n.disconnect();f.disconnect();g.disconnect();pan?.disconnect();
      if(viaje?.n===n){viaje=null;K.MUS?.frase?.();}
    };
    resetPending();
    live.forEach(fade);live=[];labios=[];
    viaje={a,n,g,fin};
    if(clave==='mapa') viaje.anuncio={env:envelope(b),inicio,desde,velocidad,curva};
    n.start(inicio,desde,duracion);
    K.MUS?.frase?.();
    return true;
  }
  const hablando = () => !!viaje || !!pareja || !!narrando || live.some(v => {
    const a = v.src.context;
    return a.state === 'running' && v.start <= a.currentTime + .08 && a.currentTime < v.end;
  });
  const now = () => performance.now() / 1000;
  // Envolvente RMS de 25 ms por toma. Se calcula una vez, sin analizar la mezcla
  // (la música o el turno de otra figura nunca deben mover esta boca).
  const envelopes = new WeakMap();
  const envelope = b => {
    if (envelopes.has(b)) return envelopes.get(b);
    const step = Math.max(1, Math.round(b.sampleRate / 40));
    const levels = new Float32Array(Math.ceil(b.length / step) + 1);
    // Una medida breve de la energía aguda distingue el aire de una
    // consonante de una vocal sostenida, aunque lleguen al mismo volumen.
    // Un byte por intervalo. No se conservan muestras ni nodos de audio.
    const aire = new Uint8Array(levels.length);
    const redondeo = new Uint8Array(levels.length);
    const tonica = new Uint8Array(levels.length);
    // Comparar energía en la banda grave y la banda de claridad. La
    // aproximación distingue vocales redondeadas de consonantes. Se
    // analiza al decodificar cada toma sin retener su espectro.
    const polo=1-Math.exp(-2*Math.PI*720*4/b.sampleRate);
    let peak = .01, pico = .01;
    for (let c = 0; c < b.numberOfChannels; c++) {
      const data = b.getChannelData(c);
      for (let i = 0, j = 0; i < data.length; i += step, j++) {
        const end = Math.min(i + step, data.length);
        let sum = 0, cambio = 0, bajo=0, brillo=0, filtro=0;
        for (let n = i; n < end; n += 4) {
          const x = data[n], delta = n+1 < end ? data[n+1] - x : 0;
          pico = Math.max(pico,Math.abs(x),Math.abs(data[n+1] || 0),
            Math.abs(data[n+2] || 0),Math.abs(data[n+3] || 0));
          sum += x*x;
          cambio += delta*delta;
          filtro+=polo*(x-filtro);
          bajo+=filtro*filtro;
          brillo+=(x-filtro)*(x-filtro);
        }
        const rms = Math.sqrt(sum / Math.ceil((end - i) / 4));
        if (rms > levels[j]) {
          levels[j] = rms;
          // Normalizar la primera diferencia por la frecuencia de muestreo.
          // Usar el canal que también fijó la envolvente, sin sumar el estéreo.
          const agudo = Math.sqrt(cambio / sum) * (b.sampleRate / 48000);
          aire[j] = Math.round(255 * Math.max(0, Math.min(1, (agudo - .14) / .31)));
          const grave=bajo/(bajo+brillo+1e-8);
          redondeo[j]=Math.round(85*Math.max(0,Math.min(1,(grave-.54)/.42))*(1-aire[j]/255));
        }
        peak = Math.max(peak, levels[j]);
      }
    }
    // Quitar solo el silencio de los extremos. La pausa interior de una
    // risa y las consonantes suaves deben seguir allí.
    let lo = 0, hi = levels.length - 1;
    while (lo < hi && levels[lo] < peak * .02) lo++;
    while (hi > lo && levels[hi] < peak * .02) hi--;
    const hz = b.sampleRate / step;
    const inicio = lo === hi ? 0 : Math.max(0, (lo - 2) / hz);
    const fin = lo === hi ? b.duration : Math.min(b.duration, (hi + 5) / hz);
    let energy = 0, active = 0;
    for (let j = 0; j < levels.length; j++) {
      if (levels[j] > peak * .05) { energy += levels[j] ** 2; active++; }
      const power = Math.max(0, (levels[j] / peak - .05) / .95);
      levels[j] = .86 * Math.sqrt(power);
    }
    // Nivel medio de la toma antes de normalizar la boca. Se excluyen
    // los silencios y se conserva la dinámica entre sílabas.
    const rms = active ? Math.sqrt(energy / active) : 0;
    const trim = rms > .145 ? Math.max(.75, .145 / rms) : 1;
    // Localizar máximos con apoyo vocal de más de 50 ms. Retener
    // hasta cuatro acentos separados. Sirven también a quien escucha.
    const acentos=[];
    const sonoro=j=>(levels[j]||0)*(1-(aire[j]||0)/255);
    for(let j=lo;j<=hi;j++){
      const centro=.25*sonoro(j-1)+.5*sonoro(j)+.25*sonoro(j+1);
      const realce=Math.max(0,centro-.5*(sonoro(j-3)+sonoro(j+3)));
      tonica[j]=Math.round(Math.min(1,centro*.66+realce*.72)*255);
      if(centro<.22 || realce<.055)continue;
      const n=acentos.length-1;
      if(n<0 || (j-acentos[n])/hz>.19)acentos.push(j);
      else if(tonica[j]>tonica[acentos[n]])acentos[n]=j;
    }
    acentos.sort((a,b)=>tonica[b]-tonica[a]);
    acentos.length=Math.min(4,acentos.length);
    const env = { levels, aire, hz, trim, inicio, fin, pico, rms, redondeo, tonica, acentos };
    envelopes.set(b, env);
    return env;
  };
  // currentTime marca lo que ya se mezcló. La salida Bluetooth puede estar
  // reproduciendo otra sílaba. Proyectar su marca al instante de dibujar.
  const audible = a => {
    const render = a.currentTime;
    try {
      const stamp = a.getOutputTimestamp?.();
      if (stamp && stamp.contextTime > 0 && stamp.performanceTime > 0) {
        const age = (performance.now() - stamp.performanceTime) / 1000;
        const t = stamp.contextTime + age;
        if (Math.abs(age) < .25 && t >= 0 && t <= render) return t;
      }
    } catch (err) { /* WebKit puede carecer de datos al cambiar de salida. */ }
    if (Number.isFinite(a.outputLatency) && a.outputLatency > 0) return render - a.outputLatency;
    return render;
  };
  // onended puede llegar antes de oír la cola. Conservar solo los datos de
  // amplitud de las últimas frases, sin retener nodos de audio ni temporizadores.
  let labios = [];
  // La persona que escucha sigue la frase, incluidas las pausas entre
  // palabras. Con auriculares importa el instante de salida al altavoz.
  const intervencion = () => {
    if (!labios.length) return null;
    const a = labios[0].a;
    if (a.state !== 'running') return null;
    const ahora = audible(a);
    for (const v of labios) if (ahora >= v.start && ahora < v.end) return v.frase;
    return null;
  };
  // El rostro del compañero reacciona al sonido que ha llegado al
  // altavoz, incluso cuando el perfil Bluetooth añade latencia.
  const inflexionFrase = (frase,espera=0) => {
    for(const v of labios)if(v.frase===frase&&v.a.state==='running'){
      const dt=audible(v.a)-v.start-espera;
      if(dt<0 || dt>v.end-v.start)return 0;
      const {tonica,acentos,hz}=v.env;
      const t=(v.offset+avance(v,dt))*hz;
      let fuerza=0;
      for(const j of acentos){
        const radio=t<j?.088:.153;
        const u=Math.min(1,Math.abs(t-j)/(hz*radio));
        fuerza=Math.max(fuerza,tonica[j]/255*(1-u*u*(3-2*u)));
      }
      return fuerza;
    }
    return 0;
  };
  // Tanuki articula vocales muy breves al descubrir el texto. El
  // reloj de salida se comparte con el hocico y con el saludo narrado.
  // Cuatro sílabas cubren también el retardo de un altavoz inalámbrico.
  const silabas=new Map(), dichas=[];
  const vocales=[[785,1440,1],[559,2010,.83],[365,2300,.55],[506,975,.72],[381,894,.48]];
  function silabaTanuki(texto,n){
    if (NAT()) return; // Mario 2026-12-30: nada de balbuceo sintetizado; Tanuki habla con sus grabaciones
    if(off() || hablando() || now()<reservadoHasta || detenido())return;
    const a=ac();
    if(!a || a.state!=='running')return;
    // El saludo y la primera letra se piden en el mismo instante.
    // Usar el saludo como primera sílaba y no apilar dos bocas al
    // saltarse el texto o al recuperar el foco.
    const ultima=dichas[dichas.length-1], ahora=a.currentTime;
    const anterior=ultima?.a===a ? ultima.t+ultima.dur : -Infinity;
    if(ultima?.a===a && ahora-ultima.solicitada<.031)return;
    const t=Math.max(ahora,Math.min(ahora+.045,anterior+.003));
    const letra=texto.slice(0,3).normalize('NFD').toLowerCase().match(/[aeiou]/)?.[0];
    const v=letra ? 'aeiou'.indexOf(letra) : 4;
    const grupo=texto.slice(0,5);
    const pregunta=/[¿?]/.test(grupo), alegre=/[¡!]/.test(grupo);
    const tonica=pregunta || alegre ? 2 : /[.,…]/.test(grupo) ? 3 : n%3===1 ? 1 : 0;
    const clave=v*4+tonica;
    let b=silabas.get(clave);
    if(!b){
      const fs=16000, tau=2*Math.PI;
      const [f1,f2]=vocales[v], largo=[.069,.081,.099,.084][tonica];
      b=a.createBuffer(1,Math.round(fs*largo),fs);
      const x=b.getChannelData(0);
      // Pulso glotal con tres resonancias. La forma de la vocal
      // cambia durante la emisión, sin secuencias de notas.
      const filtro=(f,ancho)=>{
        const r=Math.exp(-Math.PI*ancho/fs);
        let y=0,z=0,c=2*r*Math.cos(tau*f/fs);
        return (p,i,apertura)=>{
          if(apertura!==undefined && (i&15)===0)c=2*r*Math.cos(tau*f*apertura/fs);
          const q=(1-r)*p+c*y-r*r*z;
          z=y;y=q;return y;
        };
      };
      const cuerpo=filtro(f1,132), boca=filtro(f2,209), nariz=filtro(374,133), aire=filtro(2700,680);
      let semilla=13+clave*136, soplo=0, anterior=0;
      let fase=0,max=.001;
      const dir=[-.066,.108,.316,-.24][tonica];
      for(let i=0;i<x.length;i++){
        const u=i/(x.length-1), arco=Math.sin(Math.PI*u),abre=Math.min(1,4*u);
        const hz=215*(.93+.205*arco+dir*u+.016*v+.019*Math.sin(8.9*u+.8*v));
        fase=(fase+hz/fs)%1;
        // El hocico de Tanuki anticipa la vocal con una nasal y deja
        // salir el aire suavemente al final de la frase.
        semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;
        const ruido=semilla/2147483648-1;
        soplo+=.28*(ruido-soplo);
        const glotis=fase/(.62+.13*(1-arco));
        const abierto=glotis<.6 ? glotis/.6 : Math.max(0,(1-glotis)/.4);
        const flujo=abierto*abierto*(3-2*abierto);
        const p=(flujo-anterior)*12+.034*soplo;
        anterior=flujo;
        // El hocico pasa de la nasal de entrada a la vocal, cerrando
        // un poco las dos resonancias cuando Tanuki termina la frase.
        const remate=(tonica===3?.15:.044)*u*u;
        const vocal=cuerpo(p,i,.78+.26*abre-remate)+.58*boca(p,i,.85+.19*arco-.5*remate);
        const brisa=aire(ruido-soplo)*(.22*(1-abre)+.088*u*u);
        x[i]=arco*(1.18-.43*u)*(abre*vocal+(1-.85*abre)*nariz(p)+brisa);
        max=Math.max(max,Math.abs(x[i]));
      }
      for(let i=0;i<x.length;i++)x[i]*=.29/max;
      silabas.set(clave,b);
    }
    const fuente=a.createBufferSource();
    fuente.buffer=b;
    // El balbuceo puede coincidir con el final de otra sílaba o el
    // narrador de la tienda. Dar prioridad al texto hablado.
    const mezcla=a.createGain?.();
    if(mezcla){fuente.connect(mezcla);mezcla.connect(a.destination);}
    else fuente.connect(a.destination);
    fuente.onended=()=>{fuente.disconnect();mezcla?.disconnect();};
    // Relajar el inicio después de un silencio. Acentuar la primera
    // vocal tónica del grupo. La coma recoge el aire antes de continuar.
    const enlaza=n>0 && ultima?.a===a && t-ultima.t<.153;
    // Al preguntar alza la última vocal, al exclamar arranca arriba.
    // Compensar los ataques unidos cuando al texto le sobra velocidad.
    const enlace=enlaza ? .038*Math.sin(n*2.31+v)+.026*(ultima.rate-1) : 0;
    const gesto=pregunta?.088:alegre?-.037:tonica===3?-.084:0;
    const acento=/[áéíóú]/i.test(grupo.slice(0,3)) || (enlaza && n%4===2);
    const apoyo=acento?.065:enlaza?-.014:-.041;
    const rate=fuente.playbackRate ? 1+enlace+gesto+apoyo+Math.min(.049,(t-ahora)*1.7) : 1;
    if(mezcla)mezcla.gain.value=acento?.92:tonica===3?.58:!enlaza?.86:.74;
    if(fuente.playbackRate)fuente.playbackRate.value=rate;
    fuente.start(t);
    if(dichas.length>=4)dichas.shift();
    dichas.push({a,t,solicitada:ahora,env:envelope(b),dur:b.duration/rate,rate,abre:vocales[v][2],fuente,mezcla});
  }
  function cerrarSilabas(){
    for(const s of dichas)if(s.t+s.dur>s.a.currentTime){
      s.mezcla?.gain.setTargetAtTime?.(0,s.a.currentTime,.005);
      try{s.fuente.stop(s.a.currentTime+.022);}catch(_){}
    }
    dichas.length=0;
  }
  function bocaTanuki(){
    if(off())return null;
    const nivel=(env,t)=>{
      const p=t*env.hz,i=Math.floor(p),f=p-i;
      return (env.levels[i]||0)*(1-f)+(env.levels[i+1]||0)*f;
    };
    if(viaje?.anuncio){
      const {env,inicio,desde,velocidad,curva}=viaje.anuncio;
      const t=audible(viaje.a);
      return t<inicio || t>viaje.fin ? 0 : nivel(env,desde+(curva?avance(curva,t-inicio):(t-inicio)*velocidad));
    }
    const fin=dichas[dichas.length-1];
    if(!fin)return null;
    if(fin.a.state!=='running'){dichas.length=0;return null;}
    const t=audible(fin.a);
    if(t>fin.t+fin.dur+.06){dichas.length=0;return null;}
    let salida=0;
    for(const s of dichas){
      const edad=t-s.t;
      if(s.a===fin.a && edad>=0 && edad<s.dur)salida=Math.max(salida,s.abre*nivel(s.env,edad*s.rate));
    }
    return salida;
  }
  // null deja el gesto original. Cero devuelve la mandíbula a su posición de reposo.
  // El segundo argumento es opcional y se reutiliza por cara. La apertura
  // escalar conserva su significado para el dragón y los demás lectores.
  const mouth = (k, diccion) => {
    if (diccion) diccion.aire = diccion.acento = diccion.redondeo = diccion.cierre = 0;
    const tail = labios[labios.length - 1];
    if (!tail) return null;
    if (tail.a.state === 'closed') { labios = []; return null; }
    for (const v of labios) {
      if (v.k !== k || v.a.state !== 'running' || v.a.currentTime < v.start) continue;
      const heard = audible(v.a);
      if (heard >= tail.end) { labios = []; return null; }
      if (heard >= v.end) continue;
      const elapsed = heard - v.start;
      if (elapsed < 0) continue;
      const { levels, hz } = v.env;
      const pos = (v.offset + avance(v, elapsed)) * hz;
      const i = Math.floor(pos);
      if (i + 1 < levels.length) {
        const f = pos - i;
        const nivel = levels[i] + (levels[i+1] - levels[i]) * f;
        if (diccion) {
          const aire = v.env.aire;
          diccion.aire = (aire[i] + (aire[i+1] - aire[i]) * f) / 255;
          // Comparar con los 50 ms anteriores en la misma toma. La ceja
          // acompaña la entrada de una sílaba, sin vibrar al sostenerla.
          const a = i > 1 ? levels[i-2] : 0, b = i ? levels[i-1] : 0;
          diccion.acento = Math.max(0, nivel - (a + (b - a) * f));
          // Una boca redonda acompaña «o» y «u». La mandíbula se
          // prepara para cerrar una muestra antes que las comisuras.
          const forma=v.env.redondeo;
          if(forma)diccion.redondeo=(forma[i]+(forma[i+1]-forma[i])*f)/255;
          const c=levels[i+1],d=levels[i+2]||0;
          diccion.cierre=Math.max(0,nivel-c-(d-c)*f);
        }
        return nivel;
      }
    }
    return null;
  };
  // Dinámica de la interpretación. Se apoya en las vocales de la
  // grabación original y sigue la misma escala de tiempo que la boca.
  // Los valles de una risita o una pregunta no se rellenan con ruido.
  const expresionHablada={
    elige:[.07,-.12,.09],turno:[-.08,-.14,.11],gana:[-.11,-.15,.14],
    feliz:[.04,-.09,.06],pierde:[.07,-.02,-.12],enojo:[.13,-.13,.06],
    auch:[.11,-.06,-.12],wow:[-.14,-.12,.13],objeto:[-.1,-.13,.1],
    goshuin:[-.08,-.18,.15],festeja:[.08,-.14,.13],
    visita:[-.04,-.09,.07],respuesta:[.10,-.04,-.08]
  };
  function dinamica(k,e,env,inf){
    const frase=inf.acentoVocal,perfil=intencion[k];
    if(!frase||!perfil||inf.end==null||localStorage.kFzDiccion==='0')return;
    const {puntos,paso}=inf,n=puntos.length-1;
    if(n*paso<.18)return;
    const bajo=e==='pierde'||e==='auch'||e==='vacio',firme=e==='enojo';
    const alto=e==='festeja'||e==='gana'||e==='goshuin'||e==='botin';
    const pregunta=e==='visita'||e==='wow'||e==='respuesta';
    const acento=frase.ancla;
    const fuerza=Math.min(1,n*paso/.48);
    // Respirar antes de la última palabra. Apoyar el reto, prolongar la
    // sorpresa y deshacer la energía en una respuesta triste. Si hay
    // una sola sílaba basta la interpretación corta de siempre.
    const largo=frase.ultimo-frase.primero>.19;
    const ritmo=expresionHablada[e];
    const tramos=[1];
    for(let i=1;i<n;i++){
      const u=i/n,x=3*u,j=Math.floor(x);
      const m=Math.round((env.inicio+puntos[i])*env.hz);
      const vocal=Math.min(1,1.84*(env.levels[m]||0))*(1-(env.aire[m]||0)/255);
      const apoyo=(env.tonica[m]||0)/255;
      const matiz=perfil[j]+(x-j)*(perfil[j+1]-perfil[j]);
      const golpe=Math.exp(-38*(u-acento)**2);
      const gesto=bajo ? -.29*u+.08*golpe :
        firme ? .13*(1-u)-.2*u :
        alto ? .17*golpe+.07*apoyo-.1 : pregunta ? .21*(u-.63) : .08*golpe-.055;
      let diccion=0;
      if(largo&&ritmo){
        const pulso=x=>Math.exp(-60*(u-x)**2);
        diccion=(.54+.46*apoyo)*(ritmo[0]*pulso(frase.primero)+
          ritmo[1]*pulso(frase.ultimo-.14)+ritmo[2]*pulso(frase.ultimo));
      }
      const envolvente=1+fuerza*vocal*(.017*matiz+gesto+diccion);
      tramos.push(Math.max(.69,Math.min(1.082,envolvente)));
    }
    tramos.push(1);
    return {tramos,paso};
  }
  const ATTACK = .008, RELEASE = .024;
  function nivelAlCortar(curva,t){
    if(!curva)return 1;
    const {paso,tramos}=curva,n=tramos.length-1;
    const i=Math.min(n-1,Math.floor(t/paso));
    const a=i===0?ATTACK:i*paso,b=i===n-1?n*paso-RELEASE:(i+1)*paso;
    return tramos[i]+(tramos[i+1]-tramos[i])*Math.min(1,Math.max(0,(t-a)/(b-a)));
  }
  let selection = 0, quietUntil = 0, reservadoHasta = 0;
  const fade = ({ src, gain, start, end, level, curva, undo }) => {
    const t = src.context.currentTime;
    if (t <= start) { src.stop(); undo(); return; }
    // Safari también admite la rampa básica sin cancelAndHoldAtTime.
    const current = level * nivelAlCortar(curva,t-start) * Math.min(1, (t - start) / ATTACK, Math.max(0, end - t) / RELEASE);
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(current, t);
    gain.linearRampToValueAtTime(0, t + RELEASE);
    quietUntil = t + RELEASE;
    src.stop(quietUntil);
  };
  // Ubicar la voz al comenzar la frase. Evitar barridos si la cámara
  // cambia de plano y centrar siempre la selección y la pantalla partida.
  const situar = (a,k,e) => {
    if (!a.createStereoPanner || e==='elige' || K.games?.FZ_CURM) return;
    const s = K.games?._fz?.(), st = s?.st;
    if (!st?.cam || st.s!==s.board || st.render2 || !window.THREE) return;
    const p = s.pl?.find(p=>p.c?.pj===k && p.obj?.visible);
    if (!p || p.obj.parent!==st.s) return;
    const v = p.obj.getWorldPosition(new THREE.Vector3()).project(st.cam);
    if (!(v.z >= -1 && v.z <= 1 && Math.abs(v.x) <= 1.1)) return;
    const paneo = a.createStereoPanner();
    paneo.pan.value = .32*v.x;
    return paneo;
  };
  // Interjecciones propias del guion, cortas en ambos idiomas. Ninguna
  // dice que ya se ganó o que se perdió al fallar un solo intento.
  const breves={
    kitsune:  ['festeja3','enojo1'], komaa:   ['feliz3','auch2'],
    komaun:   ['feliz1','enojo3'],   kappa:   ['feliz1','auch3'],
    tengu:    ['feliz3','auch2'],    raijin:  ['feliz1','auch3'],
    neko:     ['feliz1','wow1'],     ryu:     ['feliz2','auch3'],
    inoshishi:['feliz3','auch3'],    zumian:  ['feliz1','auch1'],
    samurai:  ['feliz2','auch3'],    geisha:  ['feliz1','auch1'],
    grulla:   ['feliz3','enojo1'],   fenix:   ['feliz1','auch1'],
    kodama:   ['feliz3','auch1'],    buda:    ['feliz1','auch3'],
    monje:    ['feliz3','auch2'],    hakuryu: ['feliz2','wow1']
  };
  // Tres réplicas por papel según el texto de las dos versiones del
  // guion. Komaun ríe con la boca cerrada, Geisha hace «ufufu» y Neko
  // maúlla en vez de anunciar una derrota por un punto perdido.
  const reacciones={
    kitsune:  ['festeja3','wow1','pierde3'], komaa:   ['festeja3','wow2','pierde1'],
    komaun:   ['feliz1','auch1','pierde3'],  kappa:   ['festeja1','wow3','enojo3'],
    tengu:    ['feliz1','wow1','enojo2'],    raijin:  ['festeja1','wow3','enojo3'],
    neko:     ['festeja1','wow2','pierde3'], ryu:     ['festeja2','wow1','enojo2'],
    inoshishi:['festeja3','wow2','pierde3'], zumian:  ['festeja3','wow3','pierde2'],
    samurai:  ['festeja3','wow3','pierde3'], geisha:  ['feliz1','wow1','enojo2'],
    grulla:   ['feliz3','wow2','enojo1'],    fenix:   ['festeja1','wow1','pierde3'],
    kodama:   ['festeja1','wow3','enojo3'],  buda:    ['festeja1','wow1','pierde2'],
    monje:    ['feliz1','wow2','enojo2'],    hakuryu: ['feliz2','wow1','enojo3']
  };
  // Sólo exclamaciones del guion ya decodificadas. Una segunda fila
  // mezcla una voz real con el murmullo de la grada. La búsqueda no
  // modifica la caché, el reparto de tomas ni los labios de las fichas.
  const fondoGrada=[
    ['neko/wow3','kappa/wow2','kitsune/wow2','zumian/wow3','grulla/wow2',
     'kodama/wow1','buda/wow1','monje/wow2','hakuryu/wow1','raijin/wow2',
     'tengu/wow2','inoshishi/wow1','ryu/wow2','komaa/wow2','fenix/wow1','samurai/wow1'],
    ['kappa/festeja2','grulla/festeja1','kodama/festeja3','kitsune/festeja1',
     'inoshishi/festeja1','komaa/festeja1','fenix/festeja2','zumian/festeja2','ryu/festeja3']
  ];
  function alientoGrada(abierto,indice=0){
    if(off() || hablando() || !timbresActivos())return null;
    const lista=fondoGrada[abierto?1:0], dir=lang()+'/';
    for(let i=0;i<lista.length;i++){
      const id=dir+lista[(i+indice)%lista.length],b=buf.get(id);
      if(!b || b.duration>1.29)continue;
      const env=envelope(b);
      if(env.rms<.016)continue;
      return {b,desde:env.inicio,dur:env.fin-env.inicio,nivel:Math.min(.84,.125/env.rms)};
    }
    return null;
  }
  const reaccionesDe=['risa','sorpresa','frustracion'];
  const ecoPrevio=new Map(), siguienteGesto=new Map();
  function replica(k,responde,matiz,t,indice,vol){
    const toma=indice<0 ? null : reacciones[k][indice];
    const id=toma ? lang()+'/'+k+'/'+toma : null;
    const clip=buf.get(id);
    const usar=clip && clip.duration<=1.26 && ecoPrevio.get(k)!==id &&
      (last[k]?.id!==id || t-last[k].t>8);
    const evento=indice>=0 ? ['festeja','wow','enojo'][indice] : null;
    ecoPrevio.set(k,usar?id:matiz);
    play(k,'gesto',{matiz,responde,toma:usar?clip:null,evento,vol:usar?vol*1.27:vol},selection,t).catch(()=>{});
  }
  // Tomas completas y cortas del reparto actual en ambos idiomas. Por orden:
  // alegría, proeza, sobresalto, contratiempo. Sin decir que la partida terminó.
  const respuestaCorta={
    kitsune:['feliz3','festeja3','auch2','auch3'], komaa:['feliz1','feliz1','auch2','auch2'],
    komaun:['feliz1','festeja2','wow1','auch3'], kappa:['feliz3','festeja1','wow3','auch2'],
    tengu:['feliz1','feliz3','wow3','auch2'], raijin:['feliz3','festeja1','wow3','auch3'],
    neko:['feliz3','festeja1','wow2','auch1'], ryu:['feliz1','feliz3','wow2','auch3'],
    inoshishi:['feliz2','feliz3','wow2','auch1'], zumian:['feliz2','feliz3','wow3','auch2'],
    samurai:['feliz1','festeja2','wow3','auch2'], geisha:['feliz1','feliz2','wow2','auch3'],
    grulla:['feliz2','festeja1','wow1','auch1'], fenix:['feliz1','feliz2','wow2','auch3'],
    kodama:['feliz1','festeja1','auch2','enojo3'], buda:['feliz1','feliz3','wow1','auch3'],
    monje:['feliz1','festeja2','wow2','auch2'], hakuryu:['feliz3','feliz2','wow2','auch1']
  };
  const brevesEs={
    kitsune:['feliz3','festeja1','auch2','auch3'],
    kappa:['feliz3','feliz3','wow3','auch2'],
    monje:['feliz1','feliz2','wow2','auch2']
  };
  const cortasDe=k=>(lang()==='es'&&brevesEs[k])||respuestaCorta[k];
  let ultimaReplica=-Infinity;
  function grabacionBreve(k,papel,t){
    if(t-ultimaReplica<2.8 || detenido() || ac().currentTime<quietUntil || pareja || viaje || narrando)return false;
    const lista=cortasDe(k), prefijo=lang()+'/'+k+'/';
    if(!lista)return false;
    // Una pista ocupada o una toma ausente dan paso al efecto del juego.
    // Si solo hay una apropiada se admite de nuevo al cabo de diez segundos.
    const llave=prefijo+papel, anterior=ecoPrevio.get(k), turno=siguienteGesto.get(llave)||0;
    const opciones=papel<2?[lista[papel],lista[1-papel],'feliz3','feliz1','feliz2']:
      papel===2?[lista[2],'wow3','wow1','wow2']:[lista[3],'auch2','auch3','auch1'];
    let elegida=null;
    for(let n=0;n<opciones.length;n++){
      const archivo=opciones[(n+turno)%opciones.length],id=prefijo+archivo,b=buf.get(id);
      if(!b||b.duration>1.26||last[k]?.id===id&&t-last[k].t<8)continue;
      if(anterior===id){
        if(t-ultimaReplica>=10)elegida=archivo;
        continue;
      }
      elegida=archivo;
      siguienteGesto.set(llave,(n+turno+1)%opciones.length);
      break;
    }
    if(!elegida)return false;
    const id=prefijo+elegida;
    ecoPrevio.set(k,id);ultimaReplica=t;
    play(k,'gesto',{toma:buf.get(id),evento:elegida.slice(0,-1),responde:papel===3,
      vol:papel===2?.48:.56},selection,t).catch(()=>{});
    return true;
  }
  function gestoBreve(k,responde,matiz){
    const t=now();
    // Un vistazo no se encola, no consume una toma ni retrasa una frase.
    if (!PJS.includes(k) || off() || t<reservadoHasta || hablando() || oculta() ||
        window.kPause?.paused || live.length || Object.keys(pend).length ||
        ac()?.state!=='running') return false;
    if(NAT())return grabacionBreve(k,matiz==='sorpresa'||matiz==='pasmo'?2:
      responde||matiz==='frustracion'||matiz==='fallo'?3:matiz==='risa'?0:1,t);
    replica(k,responde,matiz,t,conTimbre(k)?reaccionesDe.indexOf(matiz):-1,matiz ? .38 : .45);
    return true;
  }
  // No pedir una toma por red durante el minijuego, no consumir turnos
  // del banco de diálogo ni poner una réplica en espera. Tras una misma
  // exclamación, alternar con la garganta sintetizada del personaje.
  // Cada personaje prefiere una toma distinta para un acierto, una
  // proeza, un sobresalto y un tropiezo. Sólo las ya preparadas que caben
  // completas. Nunca cortar una frase para hacerla entrar en un gesto.
  const escenaCorta={
    kitsune:  ['feliz3','festeja1','wow2','pierde3'],komaa:   ['feliz1','festeja1','wow1','enojo2'],
    komaun:   ['feliz3','festeja2','wow1','enojo1'], kappa:   ['feliz1','festeja2','wow2','pierde3'],
    tengu:    ['feliz3','festeja2','wow1','enojo2'], raijin:  ['feliz3','festeja3','wow1','enojo2'],
    neko:     ['feliz3','festeja3','wow2','enojo2'], ryu:     ['feliz3','festeja3','wow1','enojo3'],
    inoshishi:['feliz2','festeja1','wow1','enojo2'], zumian:  ['feliz3','festeja2','wow3','pierde2'],
    samurai:  ['feliz1','festeja2','wow1','pierde3'],geisha:  ['feliz3','festeja1','wow1','enojo2'],
    grulla:   ['feliz1','festeja1','wow2','pierde2'],fenix:   ['feliz3','festeja2','wow1','pierde3'],
    kodama:   ['feliz3','festeja3','wow3','enojo3'], buda:    ['feliz3','festeja1','wow2','enojo2'],
    monje:    ['feliz3','festeja3','wow2','enojo2'], hakuryu: ['feliz1','festeja2','wow1','enojo2']
  };
  const emociones=[
    ['loTengo','alivioLargo','acierto','risa'],
    ['travesura','ovacion','risa','loTengo'],
    ['pasmo','desinfla','sorpresa','pregunta'],
    ['protesta','otraVez','frustracion','firme']
  ];
  let ultimaJugada=-Infinity;
  function jugada(k,acierto,saldo=0,gesto){
    const t=now();
    if(!PJS.includes(k) || off() || (!NAT() && !conTimbre(k)) || t-ultimaJugada<6 ||
        t<reservadoHasta || document.hidden || window.kPause?.paused ||
        hablando() || live.length || Object.keys(pend).length || ac()?.state!=='running')return false;
    // Un susto no es un fallo. El marcador sólo presta su historial si
    // la jugada tiene resultado. La remontada empieza soltando el aire.
    const corte=acierto?saldo<0:saldo>0;
    const papel=gesto==='susto'?2:!acierto?3:gesto==='triunfo'||saldo>=2?1:0;
    if(NAT()){
      if(!grabacionBreve(k,papel,t))return false;
      ultimaJugada=t;return true;
    }
    const clave=lang()+k+papel, n=siguienteGesto.get(clave)||0;
    siguienteGesto.set(clave,(n+1)%4);
    ultimaJugada=t;
    const cambia=papel!==2&&(corte||Math.abs(saldo)>=2);
    const acentos=cambia?(acierto?corte?['alivioLargo','loTengo','alivio','risa']:
      ['ovacion','travesura','aliento','risa']:corte?['pasmo','protesta','sorpresa','fallo']:
      ['otraVez','firme','protesta','apoyo']):emociones[papel];
    const matiz=acentos[n];
    // Al alternar varias emociones, no repetir la última interjección.
    const anterior=ecoPrevio.get(k);
    const archivo=n===2 ? escenaCorta[k][papel] :
      !n&&!cambia ? (papel===1||papel===2?reacciones[k][papel-1]:breves[k][acierto?0:1]):null;
    const id=archivo && lang()+'/'+k+'/'+archivo, clip=id && buf.get(id);
    const toma=clip && clip.duration<=(n===2?1.06:.94) && anterior!==id &&
      (last[k]?.id!==id || t-last[k].t>8) ? clip : null;
    const voz=matiz!==anterior?matiz:acentos[(n+1)%4];
    ecoPrevio.set(k,toma?id:voz);
    const evento=archivo?.slice(0,-1);
    play(k,'gesto',{matiz:voz,toma,evento,responde:papel===3,
      vol:(toma?.61:.48)*(papel===2?.87:1)},selection,t).catch(()=>{});
    return true;
  }
  // Cuando el archivo no llegó todavía, contestar dentro del gesto.
  // La toma que llegue tarde sólo queda en la caché, nunca suena sola.
  const sinRed={
    elige:'saludo',turno:'pregunta',gana:'risa',feliz:'acierto',pierde:'frustracion',
    enojo:'firme',auch:'fallo',wow:'sorpresa',objeto:'reunion',goshuin:'respiro',
    festeja:'risa',visita:'saludo',hup:'salto',
    entrada:'saludo',vacio:'risa',botin:'acierto',premio:'alivio'
  };
  const saludoCorto={
    kitsune:'wow1',komaa:'feliz3',komaun:'turno3',kappa:'feliz1',tengu:'feliz1',
    raijin:'feliz3',neko:'feliz1',ryu:'feliz2',inoshishi:'feliz3',zumian:'wow3',
    samurai:'turno3',geisha:'auch1',grulla:'wow1',fenix:'feliz1',kodama:'auch3',
    buda:'auch1',monje:'feliz3',hakuryu:'wow1'
  };
  const conversacion={
    reunion:['saludo','risa'], alianza:['saludo','acierto'], respiro:['alivio','apoyo'],
    apoyo:['aliento','alivio'], firme:['firme','aliento'], revancha:['duelo','desafio'],
    desafio:['desafio','firme'], saludo:['pregunta','acierto']
  };
  function caracterPareja(k,otro){
    const s=K.games?._fz?.(), grupo=s?.pl;
    const i=grupo?.findIndex(p=>p.c?.pj===k), j=grupo?.findIndex(p=>p.c?.pj===otro);
    const matiz=i>=0 && j>=0 ? K.games.FZ_CARACTER?.matiz?.(s,i,j) : null;
    return conversacion[matiz] || conversacion.saludo;
  }
  // Los gestos de saludo duran 900 ms como máximo. Hacer el relevo
  // en el reloj de audio, sin temporizadores por sílaba ni fuentes
  // solapadas. El encuentro sólo usa grabaciones ya decodificadas.
  function saludar(k,otro,responde,vigente){
    if(!visitas[k] || !vigente() || hablando() || off() || detenido() ||
       now()<reservadoHasta || live.length || Object.keys(pend).length)return;
    if(!visitas[otro] || otro===k || !conTimbre(k)){
      say(k,'visita',{otro,responde,vigente,vol:.61});
      return;
    }
    const a=ac();
    if(!a || a.state!=='running')return;
    const turno=selection, t=now(), [llama,contesta]=caracterPareja(k,otro);
    // Reservar espacio para la respuesta, respiración y suelta del habla.
    const maximo=.805;
    function linea(pj,matiz,segunda,limite){
      const id=lang()+'/'+pj+'/'+saludoCorto[pj];
      const toma=buf.get(id), dura=toma?.duration/(perfil[pj][0]+.03);
      const n=ecoPrevio.get(pj);
      const usar=dura<=limite && n!==id && last[pj]?.id!==id;
      const sintesis=usar?null:murmullo(a,pj,segunda,matiz);
      const breve=sintesis?.duration>limite;
      const b=usar?toma:breve?murmullo(a,pj,segunda,segunda?'soplo':'trino'):sintesis;
      ecoPrevio.set(pj,usar?id:matiz);
      return {matiz,responde:segunda,toma:usar?toma:null,evento:segunda?'respuesta':'visita',
        eco:b,vol:usar?.54:.43};
    }
    // Alternar la intención al reencontrarse. Si la frase preferida no
    // cabe en el hueco, linea() elige la réplica corta del mismo actor.
    const alternativa={saludo:'loTengo',pregunta:'pasmo',alivio:'alivioLargo',
      aliento:'loTengo',duelo:'travesura',desafio:'otraVez',firme:'otraVez',
      risa:'travesura',apoyo:'alivioLargo',acierto:'loTengo'};
    const repetir=(pj,m)=>ecoPrevio.get(pj)===m && alternativa[m] || m;
    const abre=linea(k,repetir(k,llama),false,responde?.41:.52);
    const queda=maximo-abre.eco.duration/(abre.toma?perfil[k][0]+.066:1);
    const cierra=linea(otro,repetir(otro,contesta),true,queda);
    play(k,'gesto',abre,turno,t).catch(()=>{});
    if(live.length===1){
      cierra.despues=live[0].end+.068;
      play(otro,'gesto',cierra,turno,t).catch(()=>{});
    }
  }
  const play = async (k, e, o, token, solicitud) => {
    if (token !== selection || off() || detenido() || (o.vigente && !o.vigente())) return;
    const eco = e === 'gesto';
    if (NAT() && eco && !o.toma && !o.eco) return; // sin murmullo sintetizado: solo voces grabadas
    let toma = eco ? null : choose(k,e), b, fallos;
    const local=!NAT() && conTimbre(k) && typeof ac()?.createBuffer==='function';
    // Al saltar, en un saludo y al aparecer el zorro, una conexión
    // lenta no puede decidir el instante de la exclamación.
    const breve=e==='hup' || e==='visita' || k==='zorro';
    const sinConexion=typeof navigator!=='undefined' && navigator.onLine===false;
    while (toma) {
      if(local && !buf.has(toma.id) && (breve || sinConexion)){
        // El service worker aún puede recuperar el archivo sin Internet.
        preparar(toma.id,0);precargar();
        toma=null;
        break;
      }
      b = await get(toma.id);
      if (off() || detenido() || token !== selection || !toma.bag.left.includes(toma.take)) return;
      if (e === 'visita' && (!o.vigente?.() || now()-solicitud > .33 || hablando())) return;
      if (now() - solicitud > (e === 'hup' ? .16 : k === 'zorro' ? .4 : 1.2)) return;
      if (b) break;
      if (!fallos) fallos = new Set();
      fallos.add(toma.take);
      toma = choose(k,e,fallos);
    }
    const a=ac();
    if(!a || a.state!=='running' || now()<reservadoHasta || pareja || viaje || narrando)return;
    if(eco)b=o.eco || o.toma || murmullo(a,k,o.responde,o.matiz);
    const suplente=!b && local && sinRed[e];
    if(suplente)b=murmullo(a,k,e==='pierde'||e==='auch'||e==='enojo',suplente);
    if(!b)return;
    const { id, bag, take } = toma || {};
    const t = now(), clock = a.currentTime;
    live = live.filter(v => v.end > clock);
    // Un solo hablante y, como máximo, una respuesta próxima. Si quedan pocas
    // sílabas, se deja terminar la frase. Las reacciones tardías se omiten.
    let start = Math.max(clock, quietUntil);
    const current = live[0];
    if(o.despues){
      if(!current || current.end>o.despues || live.length!==1)return;
      start=o.despues;
    }else if (current) {
      const wait = current.end - clock;
      const important = PRI[e] >= 4;
      if (current.e === 'gesto' || o.cut || (important && PRI[e] > PRI[current.e] && wait > .52)) {
        live.forEach(fade); live = []; labios = []; start = Math.max(clock, quietUntil);
      } else {
        const queued = live[1];
        if (wait > (important ? .52 : .23) || (queued && PRI[queued.e] >= PRI[e])) return;
        if (queued) { fade(live.pop()); labios.pop(); }
        start = current.end + .075;
      }
    }
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = b;
    const saludo = !NAT() && k === 'zorro' && e === 'entrada' && take === 1;
    const env = envelope(b), offset = env.inicio;
    const len = (saludo ? Math.min(.68, b.duration) : env.fin) - offset;
    if (len <= ATTACK + RELEASE) return;
    const evento=o.toma ? o.evento || (o.responde?'pierde':'feliz') : e==='visita'&&o.responde ? 'respuesta' : e;
    const inflexion = NAT() || suplente || (eco && !o.toma) ? {end:start+len, paso:len, valores:[1,1], puntos:[0,len]}
      : entonar(src, start, len, k, evento, o.rate, env);
    const { end } = inflexion;
    let paneo;
    try { paneo = situar(a,k,e); } catch (_) { /* Salida mono en WebKit antiguo. */ }
    let color;
    try { if (!NAT() && !suplente && (!eco || o.toma)) color = resonancia(a,src,k,env,offset,inflexion,start); }
    catch (_) { /* WebKit sin automatización disponible. */ }
    (color?.salida || src).connect(g).connect(paneo || a.destination);
    if (paneo) paneo.connect(a.destination);
    // La voz mantiene su ataque y su reloj. El efecto comparte la salida y
    // el fundido para que al cambiar de ficha no quede una cola superpuesta.
    const presentar = e === 'elige' && !!firmas[k];
    // Un solo ajuste por toma. Las interjecciones muy cortas venían
    // mucho más altas que el habla. No subir el ruido de los silencios
    // ni competir con el efecto que se oye al elegir o conseguir un sello.
    const meta=e==='pierde'||e==='auch'||e==='enojo' ? .111 :
      e==='gana'||e==='festeja'||e==='goshuin' ? .135 : .124;
    const nivel=suplente ? .78 : eco && !o.toma && o.matiz && env.rms>.016 ?
      Math.max(.8,Math.min(1.38,.132/env.rms)) :
      color && env.rms>.016 ? Math.min(1.16,meta/env.rms) : env.trim;
    const margen=presentar || e==='goshuin' || e==='visita' ? .81 : .92;
    const curva=color&&dinamica(k,evento,env,inflexion);
    const level = Math.min(presentar ? .94 : Infinity, (o.vol ?? .95) * nivel,
      color ? margen / (env.pico * (curva?1.472:1.36)) : Infinity);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(level, start + ATTACK);
    src.onended = () => {
      src.disconnect(); color?.soltar(); g.disconnect(); paneo?.disconnect();
      live = live.filter(v => v.src !== src);
      K.MUS?.frase?.();
    };
    if(curva){
      for(let i=1;i<curva.tramos.length-1;i++)
        g.gain.linearRampToValueAtTime(level*curva.tramos[i],start+i*curva.paso);
      g.gain.linearRampToValueAtTime(level,end-RELEASE);
    }else g.gain.setValueAtTime(level, end - RELEASE);
    g.gain.linearRampToValueAtTime(0, end);
    if (e === 'visita' && firmas[o.otro]) {
      // El compañero contesta con su propio sonido de material. Comparte
      // el corte de la voz, sin arrancar una segunda frase ni otra boca.
      try { firma(a, o.otro, start + Math.min(.26,(end-start)*.46), g); } catch (_) {}
    }
    if (presentar || e === 'goshuin') { try { firma(a, k, start, g); } catch (_) {} }
    src.start(start, offset);
    src.stop(end);
    const heard = audible(a);
    if (o.cut) labios = [];
    labios = labios.filter(v => v.a === a && v.end > heard).slice(-2);
    labios.push({ k, a, start, env, offset, frase:{ k, evento:e }, ...inflexion });
    const previous = bag?.last;
    const undo = () => {
      if (!bag || bag.last !== take) return;
      bag.last = previous;
      if (!bag.left.includes(take)) bag.left.push(take);
      if (last[k + e] === t) delete last[k + e];
      if (last[k]?.t === t) delete last[k];
    };
    live.push({ k, e, src, start, end, env, gain: g.gain, level, curva, undo });
    K.MUS?.frase?.();
    if (eco) return;
    if(bag){
      bag.left = bag.left.filter(i => i !== take);
      bag.last = take;
    }
    last[k + e] = t;
    last[k] = { e, t, id };
  };
  const resetPending = () => {
    selection++;
    for (const key in pend) { clearTimeout(pend[key].id); delete pend[key]; }
  };
  // El presentador de premio toma la palabra. Cancelar también las tomas que
  // esperan red o turno, para que no reaparezcan cuando ya pasó el gesto.
  let presentador;
  const reserva = (ms,dueno,interrumpir) => {
    // Una despedida tardía de la tienda no vuelve a abrir el canal
    // reservado ahora por el premio o el anuncio de ronda.
    if(!(ms>0)){
      if(presentador && presentador.dueno!==dueno)return;
      reservadoHasta=0;
      presentador=null;
      return;
    }
    if(presentador && presentador.dueno!==dueno)presentador.interrumpir?.();
    presentador=dueno?{dueno,interrumpir}:null;
    reservadoHasta=now()+ms/1000;
    cerrarSilabas();
    finViaje();
    callar();
    resetPending();
    live.forEach(fade); live = []; labios = [];
    K.MUS?.frase?.();
  };
  function abandonar(){
    presentador?.interrumpir?.();
    presentador=null;
    reservadoHasta=0;
    cerrarSilabas();
    finViaje();
    callar();
    resetPending();
    live.forEach(fade);live=[];labios=[];
    K.MUS?.frase?.();
  }
  const say = (k, e, o = {}) => {
    const t = now();
    if (viaje || t < reservadoHasta || off() || detenido() || !PRI[e]) return;
    if (k === 'zorro' ? !zorro[e] : !PJS.includes(k) || zorro[e]) return;
    if (!(o.cut && e === 'elige') && last[k + e] && t - last[k + e] < (CD[e] || .9)) return;
    const lk = last[k]; if (lk && lk.e !== 'hup' && t - lk.t < 1.1 && PRI[lk.e] >= PRI[e] && !o.cut) return;
    if(pareja){if(PRI[e]<5)return;callar()}
    // lo pequeño espera un instante: si en el mismo momento llega algo más importante (ganar, objeto…), gana eso
    const p = pend[k]; if (p) { if (PRI[p.e] >= PRI[e] && !o.cut) return; clearTimeout(p.id); }
    // Una descarga anterior no debe volver a hablar tras cambiar la selección.
    if (o.cut) resetPending();
    const token = selection;
    const d = e === 'visita' ? (o.responde ? 150 : 28) : PRI[e] >= 4 || e === 'hup' ? 0 : 140; pend[k] = { e, id: setTimeout(() => { delete pend[k]; play(k, e, o, token, t).catch(()=>{}); }, d) }; };
  const onScene = (g) => { if (!g) return true; if (g.userData?.fox3d) return false; let o = g; while (o.parent) o = o.parent; return o.isScene && g.visible !== false; };
  // Tres descargas de fondo como máximo entre todos los personajes.
  // Las reacciones en juego siguen entrando directamente por get().
  const cola = new Map();
  let enCurso = 0;
  const precargar = () => {
    // Reservar los últimos 3 MiB para la siguiente frase real. Así la
    // cola de fondo no expulsa lo que acabamos de preparar para el turno.
    if (off() || oculta() || total>=13*MiB) { cola.clear(); return; }
    while (enCurso < 3 && cola.size) {
      let id, orden=Infinity;
      for (const [k,v] of cola) if (v<orden) { id=k; orden=v; }
      cola.delete(id);
      if (buf.has(id) || load.has(id)) continue;
      enCurso++;
      get(id,true).finally(()=>{ enCurso--; precargar(); });
    }
  };
  const preparar = (id,orden) => {
    if (!buf.has(id) && !load.has(id) && (!cola.has(id) || cola.get(id)>orden)) cola.set(id,orden);
  };
  if(typeof document!=='undefined')document.addEventListener?.('visibilitychange',()=>{
    if(!oculta())return;
    cola.clear();
    limitar();
    efectos.clear();ecos.clear();silabas.clear();
    abandonar();
  });
  K.VOZ = {
    inflexionFrase, silabaTanuki, bocaTanuki, jugada, alientoGrada, narrar, abandonar,
    preViaje: () => get(lang()+'/travesia-v1'), travesia, finViaje, PJS, EV, say, lang, dialogo, callar, mouth, hablando, intervencion, reserva, off, arena, preArena: () => get('arena'),
    gesto: gestoBreve,
    visita: saludar,
    preZorro: () => {
      if (off()) return;
      for (const t of Object.values(zorro).flat()) preparar(lang() + '/kitsune/' + t,0);
      precargar();
    },
    zorro: e => say('zorro', e, { cut: true, vol: .82 }),
    reaccion: (k, accion) => {
      if (off() || now() < reservadoHasta) return true;
      if (!PJS.includes(k)) return false;
      // Un dado corto es un contratiempo, no el final de la partida.
      if ((accion==='aw'||accion==='oh') && conTimbre(k)){
        gestoBreve(k,accion==='aw',accion==='aw'?'frustracion':'sorpresa');
        return true;
      }
      const e = ({ hup: 'hup', yay: 'festeja', aw: 'pierde', oh: 'wow', ok: 'feliz' })[accion];
      if (e) say(k, e, { vol: accion === 'hup' ? .52 : .8 });
      return true;
    },
    setLang: (l) => {
      const silencio = l === 'off', next = l === 'es' ? 'es' : 'en';
      if (silencio ? off() : !off() && next === lang()) return;
      try {
        if (!silencio) localStorage.kVozLang = next;
        localStorage.kVoces = silencio ? '0' : '1';
      } catch (e) { return; }
      abandonar();
      cola.clear(); ecoPrevio.clear(); siguienteGesto.clear(); ultimaJugada=-Infinity; ultimaReplica=-Infinity;
      for(const [id,b] of buf)if(id!=='arena' && (silencio || id.slice(0,2)!==next)){
        total-=bytes(b);buf.delete(id);
      }
      for (const key in last) delete last[key];
    },
    mood: (k, n, g) => { const e = MOOD[n]; if (e && onScene(g)) say(k, e); },
    act: (k, n, g) => { const e = ACT[n]; if (e && onScene(g)) say(k, e); },
    pl: (p, e, o) => { const k = p && p.c && p.c.pj; if (k) say(k, e, o); },
    // precarga: primero lo que suena enseguida (elegir, turno, ganar/perder), luego lo demás
    pre: (k) => {
      if (off() || !PJS.includes(k)) return;
      if(NAT())for(const t of cortasDe(k)||[])preparar(lang()+'/'+k+'/'+t,0);
      for(const t of [...salto[k],...breves[k],...reacciones[k],saludoCorto[k],...escenaCorta[k]]) preparar(lang()+'/'+k+'/'+t,0);
      const ord = ['elige', 'turno', 'gana', 'pierde', 'feliz', 'festeja', 'auch', 'wow', 'enojo', 'objeto', 'goshuin'];
      ord.forEach((e,j)=>{ for(let v=1; v<=(NV[e]||3); v++) preparar(lang()+'/'+k+'/'+e+v,j+1); });
      precargar(); },
  };
})();
