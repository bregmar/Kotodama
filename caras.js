// Expresiones de los personajes 3D. Fiesta mueve los rasgos pintados en la propia malla.
// Arena conserva además el atlas de dibujos para los gestos de caricatura.
// Los modelos traen la cara pintada en la textura. Aquí se pegan sobre ojos y boca unos «parches» que siguen la forma de la cabeza
// (medidos con tools/caras-medir.html → img/fiesta/caras.json e img/arena3d/caras.json). Con el parche apagado se ve la cara original;
// para cada gesto se pinta el párpado del color de la piel y encima el dibujo (estilo anime).
// localStorage.kCaras = '0' lo apaga.
(() => {
  const K = window.K = window.K || {}; const T = () => window.THREE;
  const C = K.CARA = { on: localStorage.kCaras !== '0' };
  const DATA = {}; C.load = (set) => DATA[set] || (DATA[set] = fetch(set === 'arena' ? 'img/arena3d/caras.json' : 'img/fiesta/caras.json').then(r => r.ok ? r.json() : null).catch(() => null));
  // estados de los ojos (celdas del atlas) y de la boca
  const E = { open: 0, half: 1, closed: 2, happy: 3, hurt: 4, dizzy: 5, sad: 6, angry: 7, wow: 8, focus: 9, star: 10, cry: 11, drawn: 12 };
  const M = { none: 0, smile: 1, o: 2, frown: 3, wavy: 4, grit: 5, cat: 6, wail: 7 };
  // gesto → [ojos, boca]
  const MOOD = { idle: [0, 0], happy: [3, 1], win: [10, 1], hurt: [4, 5], dizzy: [5, 4], sad: [6, 3], cry: [11, 7], wow: [8, 2], angry: [7, 5], focus: [9, 0], effort: [9, 5], sleep: [2, 0], smile: [0, 6] };
  // personajes que ya tienen los ojos cerrados en la textura (el monje): sus gestos
  const MOOD_CLOSED = { idle: [0, 0], happy: [0, 1], win: [3, 1], hurt: [4, 5], dizzy: [5, 4], sad: [11, 3], cry: [11, 7], wow: [12, 2], angry: [7, 5], focus: [0, 0], effort: [0, 5], sleep: [0, 0], smile: [0, 1] };
  // morphs que se le agregan a la malla (la cara se mueve de verdad) y cuánto pesa cada uno en cada gesto; o = dibujo encima (0 nada, 5 espiral, 10 estrellitas, 12 ojos dibujados, 13 lágrimas)
  const MT = ['blink', 'happyE', 'sadE', 'angryE', 'wowE', 'smile', 'frown', 'open'];
  // fx: efectos de caricatura alrededor de la cabeza (estilo anime cómico): vein = vena de enojo, sweat = gota de sudor, gloom = rayitas de susto, blush = rubor rayado, tears = chorros de lágrimas, stars = estrellitas de mareo, spark = brillos
  const FACE = { idle: { w: {}, o: 0 }, happy: { w: { happyE: 1, smile: 1, open: .8 }, o: 0, o0: 3, fx: ['blush'] }, win: { w: { happyE: 1, smile: 1, open: 1 }, o: 0, o0: 3, fx: ['blush', 'spark'] }, smile: { w: { happyE: .45, smile: .9, open: .2 }, o: 0, fx: ['blush'] },
    sad: { w: { sadE: 1, frown: 1 }, o: 0, o0: 6, fx: ['gloom'] }, cry: { w: { blink: 1, sadE: .4, frown: .6, open: 1 }, o: 13, o0: 11, fx: ['tears', 'gloom'] }, angry: { w: { angryE: 1, frown: .4, open: .6 }, o: 0, o0: 7, fx: ['vein'] },
    hurt: { w: { blink: 1, angryE: .6, frown: .4, open: .7 }, o: 4, fx: ['sweat'] }, dizzy: { w: { blink: 1, open: .5, frown: .35 }, o: 5, fx: ['stars'] }, wow: { w: { wowE: 1, open: 1 }, o: 0, o0: 8, fx: ['sweat'] },
    ilusion: { w: { wowE: .82, smile: .68, open: .43 }, o: 0, o0: 8, fx: ['blush'] },
    shock: { w: { open: 1, frown: .5 }, o: 14, fx: ['gloom', 'sweat'] },
    focus: { w: { angryE: .45, blink: .25 }, o: 0, o0: 9 }, effort: { w: { angryE: .8, blink: .4, frown: .3, open: .45 }, o: 0, o0: 9, fx: ['sweat'] }, sleep: { w: { blink: 1 }, o: 0, o0: 2 } };
  const FACE_CLOSED = Object.assign({}, FACE, { happy: { w: { smile: 1, open: .8 }, o: 0, fx: ['blush'] }, win: { w: { smile: 1, open: 1 }, o: 0, fx: ['blush', 'spark'] }, wow: { w: { wowE: .6, open: 1 }, o: 0, fx: ['sweat'] }, cry: { w: { sadE: .8, frown: .6, open: 1 }, o: 13, fx: ['tears', 'gloom'] }, focus: { w: {}, o: 0 }, sleep: { w: {}, o: 0 }, shock: { w: { wowE: .45, open: 1, frown: .4 }, o: 0, fx: ['gloom', 'sweat'] } });
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  // matriz de un vértice en reposo (piel incluida): local de la geometría → mundo. Sin piel = matrixWorld.
  const vMat = (o, i, out, TM) => { if (!o.isSkinnedMesh || !o.skeleton) return out.copy(o.matrixWorld); const SI = o.geometry.attributes.skinIndex, SW = o.geometry.attributes.skinWeight, e = out.elements; e.fill(0);
    for (let j = 0; j < 4; j++) { const w = SW.getComponent(i, j); if (!w) continue; const b = SI.getComponent(i, j), bn = o.skeleton.bones[b]; if (!bn) continue; TM.multiplyMatrices(bn.matrixWorld, o.skeleton.boneInverses[b]); const t = TM.elements; for (let k = 0; k < 16; k++) e[k] += t[k] * w; }
    out.multiply(o.bindMatrix); return out.premultiply(o.bindMatrixInverse).premultiply(o.matrixWorld); };
  C._vMat = vMat;
  // calcula los morphs de cada malla del modelo. Los puntos medidos están en el espacio del modelo (root).
  // Rapidez (2026-12-19): los morphs de la cara dan siempre lo mismo para el mismo personaje de la Fiesta; se calculan
  // una vez por clave de geometría. Cada cara anima sus propias influencias sobre esos desplazamientos fijos.
  const MEMO = new Map(); C._memo = MEMO;
  // Float32BufferAttribute copia incluso una entrada Float32Array. Las tablas
  // de Fiesta, ya calculadas en MEMO, son de solo lectura. Compartir los datos,
  // manteniendo separados los atributos, versiones y avisos de subida a GPU.
  // Arena y los modelos sin clave conservan sus propios datos.
  const canal = (TH, datos, clave) => {
    if (!clave) return new TH.Float32BufferAttribute(datos, 3);
    const atributo = new TH.Float32BufferAttribute(0, 3);
    atributo.array = datos;
    atributo.count = datos.length / 3;
    return atributo;
  };
  // Estos modelos miran a +X y no tienen articulaciones de oreja.
  // Pivotes medidos en reposo, en coordenadas del modelo, no del esqueleto.
  const ears = {
    'fz:neko': { y: .882, z: .16, turn: .155, period: 4780, delay: 285 },
    'fz:kitsune': { y: .80, z: .15, turn: .145, period: 6130, delay: 105 }
  };
  const earGain = (ear, side, mood, elapsed, heard) => {
    const cat = ear === ears['fz:neko'];
    const lag = (cat ? side : 1 - side) * ear.delay;
    // Neko orienta primero una oreja y luego la otra. Kitsune responde
    // casi a la vez, con una segunda sacudida suave en la punta.
    const pulse = t => sm(0, 105, t) * (1 - sm(120, cat ? 330 : 405, t));
    if (mood === 'sleep' || mood === 'sad' || mood === 'cry') return .85;
    if (mood === 'hurt' || mood === 'shock') return 1;
    if (mood !== 'idle' && mood !== 'smile') return 0;
    const t = elapsed % ear.period - lag - 1250;
    const idle = cat ? pulse(t) : .70 * pulse(t) + .32 * pulse(t - 335);
    return Math.max(idle, .9 * pulse(heard - lag));
  };
  // El canal de oreja existente pliega hacia FUERA con peso positivo.
  // Para erguirla hay que recorrer el arco al revés, no añadir otro pliegue.
  // Rapidez, lado que inicia el gesto, retardo del otro lado, eco, cola.
  const ritmosPunta={
    'fz:neko':[1.18,1,.085,.81,1], 'fz:kitsune':[.93,-1,.048,.61,-1],
    'fz:inoshishi':[1.25,-1,.022,.46,0], 'fz:komaa':[1.1,1,.062,.55,1],
    'fz:komaun':[.86,-1,.101,.31,-1], 'fz:ryu':[.78,1,0,.37,1],
    'fz:grulla':[.89,1,0,.27,-1], 'fz:kodama':[1.12,1,0,.89,1],
    'fz:kappa':[1.04,-1,0,.59,-1], 'fz:tengu':[.98,1,0,.43,1],
    'fz:geisha':[.78,-1,0,.33,-1], 'fz:zumian':[1.13,1,0,.47,1]
  };
  // La cara, las orejas y las puntas comparten los pulsos de la actuación.
  // Un reloj local por figura, independiente de la geometría del memo.
  const animarPuntas = (key,semilla) => {
    const [tempo,mano,retardo,eco,signo]=ritmosPunta[key];
    const r={izq:0,der:0,impulso:0,quietud:0};
    let episodio=0,seg=0,espera=1.3+semilla%173*.013;
    let gira=mano,ecoActual=eco,f=tempo,ultima=0;
    const azar=()=>((semilla=(Math.imul(semilla,1664525)+1013904223)>>>0)/4294967296);
    const pulso=(u,a,b,c,d)=>sm(a,b,u)-sm(c,d,u);
    return (dt,cur,recibo,triunfo,junta,mirada,mirar,heard,marca,gestos)=>{
      // Testigo, no propietario. Una pérdida ajena da una leve respuesta
      // de empatía. Ni una palma compartida ni el dado son una pérdida.
      const propio=recibo?.propio, premio=recibo?.sorpresa!=null&&!recibo.encuentro;
      const triste=cur==='sad'||cur==='cry'||cur==='hurt'||cur==='shock';
      const gana=cur==='win'||cur==='happy';
      const fiesta=triunfo?.peso>.01||junta>.03||gana||recibo?.pacto>.1;
      const ve=cur==='ilusion'||cur==='wow'||recibo?.revancha>.1;
      const cansado=cur==='sleep';
      let nuevo=premio?(recibo.pierde?-2:2):triste?-1:fiesta?1:ve?3:
        cansado?-3:cur==='smile'?4:cur==='effort'||cur==='focus'?5:0;
      seg+=dt;
      if(!nuevo&&episodio===6&&seg<.83)nuevo=6;
      if(!nuevo&&!recibo&&cur==='idle'&&(espera-=dt)<=0)nuevo=6;
      if(episodio!==nuevo){
        episodio=nuevo;seg=0;
        if(nuevo){
          // Variar la oreja guía, la duración de la escucha y la réplica.
          // No consumir el generador compartido de dados o premios.
          const forma=(ultima+1+Math.floor(azar()*3))%4;
          ultima=forma;gira=forma===1||forma===3?-mano:mano;
          ecoActual=forma===3?0:eco*(.67+.43*azar());
          f=tempo*(.9+.21*azar());espera=(2.6+azar()*5.15)/tempo;
        }
      }
      // Se puede entrar en plano a media animación de monedas.
      // En ese caso usar el mismo tiempo normalizado que manos y mirada.
      const u=premio && Number.isFinite(recibo.fase) ?
        recibo.fase*(1.28+.21*(f-1)) : seg*f;
      const testigo=premio && !propio ? .42 : 1;
      const perdido=episodio<0,alegre=episodio===1||episodio===2||episodio===4;
      const verso=Math.max(junta,triunfo?.cae||0,recibo?.risa||0,marca?.risa||0);
      const atencion=cl((mirada?.vistaX||0)*3.7+(recibo?.oreja||0)+.5*(marca?.oreja||0),-1,1);
      const levedad=episodio===4?.4:recibo?.objeto?.68:1;
      const pena=cl(Math.max(recibo?.pena||0,gestos[2],marca?.pena||0),0,1);
      const sorpresa=Math.max(recibo?.sorpresa||0,gestos[4]);
      for(let j=0;j<2;j++){
        const lado=j?1:-1,lider=lado===gira;
        const t=u-(lider?0:retardo),tension=lider?1:.85;
        let y=0;
        if(perdido){
          const cae=pulso(t,.044,.34,.56,1.32);
          const duda=lider?ecoActual*pulso(t,.59,.76,.78,1.04):0;
          y=episodio===-3?.69:Math.max(.82*pena,cae)-.32*duda-.33*sorpresa*(1-cae);
        }else if(alegre){
          const mira=pulso(t,0,.14,.22,.49),soltar=pulso(t,.24,.35,.37,.56);
          const segundo=ecoActual*pulso(t,.40,.57,.63,.96);
          y=levedad*cl(-1.2*mira+.54*soltar-.96*segundo-.7*verso-.29*sorpresa,-1,.67);
        }else if(episodio===3||episodio===5){
          y=-.86*pulso(t,.01,.095,.22,.54)+.44*pulso(t,.26,.41,.47,.79)-.16*sorpresa;
        }else if(episodio===6){
          y=(lider?1:.32)*(-.76*pulso(t,.02,.12,.15,.33)+.57*pulso(t,.17,.29,.34,.51)
            -.66*ecoActual*pulso(t,.35,.45,.51,.69));
        }
        const oye=heard*.001-(lider?0:retardo);
        const escucha=lado*atencion+.55*pulso(oye,0,.12,.145,.43);
        r[j?'der':'izq']=cl(testigo*tension*y-(perdido?.09:.32)*escucha-.12*mirar*lado,-.91,1);
      }
      // La cola se inmoviliza al ver caer las monedas. Al ganar describe
      // dos barridos de fuerza decreciente. La hoja, las plumas y la manga
      // reaccionan un poco después que las orejas.
      const arranca=sm(.03,.18,u),cede=1-sm(.66,1.53,u);
      const azote=arranca*cede*Math.sin(12.6*u-.81);
      const ecoCola=alegre?(.8*azote+.35*verso)*levedad:
        perdido?-.43*pulso(u,.06,.29,.49,1.36):
        episodio===3?.63*pulso(u,.03,.19,.23,.53)-.28*pulso(u,.23,.41,.48,.83):
        episodio===6?.29*azote:.22*atencion;
      // Antes de tender la pata, compensar el peso con la punta. El
      // resorte de cada especie se encarga de que vuelva tras el cuerpo.
      const saludo=recibo?.relevo!=null && !recibo.dialoga && !recibo.lejos;
      const contrapeso=saludo ? -(recibo.carga||0)*.53+(recibo.palmas||0)*.14 : 0;
      const meta=contrapeso*signo+testigo*signo*(key==='fz:neko'&&perdido?ecoCola:ecoCola*(gira===mano?1:-1));
      r.impulso+=(meta-r.impulso)*(1-Math.exp(-dt*22));
      const calma=perdido?cl(.32+pena*.57,0,.92):
        saludo ? .55*(recibo.foco||0) : alegre ? .53*cede : 0;
      r.quietud+=(calma-r.quietud)*(1-Math.exp(-dt*9));
      return r;
    };
  };
  // Nekomata. Dos filamentos de luz cálida por mejilla, en una sola
  // geometría. Nacen ligeramente dentro del hocico a la altura medida
  // de la piel y viajan con el hueso, incluso al girar de perfil.
  const vibrisasNeko = ancla => {
    const TH=T(),g=new TH.BufferGeometry(),p=new TH.Vector3();
    const indice=[],muestras=9;
    const pos=new TH.Float32BufferAttribute(muestras*4*6,3);
    for(let j=0;j<4;j++)for(let i=1;i<muestras;i++){
      const a=2*(j*muestras+i);
      indice.push(a-2,a-1,a,a-1,a+1,a);
    }
    g.setAttribute('position',pos);g.setIndex(indice);
    const mat=new TH.MeshBasicMaterial({color:0xfff3d4,transparent:true,opacity:.84,depthWrite:false,side:TH.DoubleSide});
    mat.forceSinglePass=true;
    const m=new TH.Mesh(g,mat);
    m.frustumCulled=false;m.renderOrder=6;m.userData.cara=1;
    ancla.par.add(m);
    let a=0,b=0;
    const mover=(dt,izq,der,pena,sonrisa,habla,abrazo=0)=>{
      const k=1-Math.exp(-dt*15);
      const alto=.014*sonrisa-.021*pena+.007*habla;
      a+=(alto-.021*izq-a)*k;
      b+=(alto-.021*der-b)*k;
      for(let j=0;j<4;j++){
        const inferior=j%2,lado=j<2?-1:1;
        const eleva=(j<2?a:b)*(inferior?.71:1);
        // Al apoyar la mejilla los bigotes cercanos se curvan hacia el
        // pecho de Neko. El compañero queda libre y el arranque no salta.
        const recoge=Math.max(0,-lado*abrazo);
        for(let i=0;i<muestras;i++){
          const u=i/(muestras-1);
          const x=.192+.066*Math.sin(u*2.29)-.061*u*u;
          const y=.611-.019*inferior+(.038-.076*inferior)*u-.013*u*u+(eleva-.083*recoge)*u*u;
          const z=-.0129+lado*(.094+u*(inferior?.216:.239)*(1-.59*recoge*u));
          const ancho=.0038*(1-u*u)+.00043;
          const ix=2*(j*muestras+i);
          p.set(x,y-ancho,z).applyMatrix4(ancla.inv);pos.setXYZ(ix,p.x,p.y,p.z);
          p.set(x,y+ancho,z).applyMatrix4(ancla.inv);pos.setXYZ(ix+1,p.x,p.y,p.z);
        }
      }
      pos.needsUpdate=true;
    };
    mover(0,0,0,0,0,0);
    return {mover,fin(){ancla.par.remove(m);g.dispose();mat.dispose();}};
  };
  // Un solo canal extra por modelo. El peso cae hasta cero antes de la
  // costura. Neko y Kitsune miran hacia +X y Geisha hacia +Z.
  let conInercia = !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  try { if (localStorage.kFzInercia === '0') conInercia = false; } catch (_) {}
  if (conInercia) Object.assign(ears, {
    'fz:inoshishi': { y:.834, z:.224, turn:.151, period:3980, delay:72, borde:.176 },
    'fz:komaa': { y:.848, z:.184, turn:.134, period:4470, delay:185, borde:.115 },
    'fz:komaun': { y:.818, z:.207, turn:.128, period:6710, delay:214, borde:.153 }
  });
  // En estas figuras la hoja, el penacho o el moño tienen una unión
  // estrecha sobre la cabeza. El giro se extingue antes de llegar al cráneo.
  const punta = (y,z,angulo) => (v,q) => {
    if (v.y<=y) return false;
    const a=angulo*sm(0,.071,v.y-y), c=Math.cos(a), s=Math.sin(a);
    q.y=y+c*(v.y-y)-s*(v.z-z);
    q.z=z+s*(v.y-y)+c*(v.z-z);
    return true;
  };
  // Las colas se mecen horizontalmente. No bajar al suelo una cola
  // que ya roza la baldosa ni mover las patas al atravesar la base.
  const cola = (x,y,z,angulo) => (v,q) => {
    if (v.x>=x || v.y>=y) return false;
    // El arco se reparte por la longitud del apéndice. En la zona del
    // muslo, próxima a la raíz, amortiguar ambos ejes gradualmente.
    const a=angulo*sm(0,.168,x-v.x)*sm(0,.145,y-v.y), c=Math.cos(a), s=Math.sin(a);
    q.x=x+c*(v.x-x)-s*(v.z-z);
    q.z=z+s*(v.x-x)+c*(v.z-z);
    return true;
  };
  const detalle = {
    'fz:kodama':'hoja', 'fz:kappa':'brote', 'fz:tengu':'penacho', 'fz:zumian':'moño',
    'fz:grulla':'plumas', 'fz:geisha':'mangas'
  };
  const flexion = {
    'fz:kodama': punta(.798,-.009,.235),
    'fz:kappa': punta(.888,.014,.178),
    'fz:tengu': punta(.884,.037,.105),
    'fz:zumian': punta(.891,-.018,.098),
    'fz:ryu': cola(-.112,.328,.078,.156),
    'fz:grulla': cola(-.133,.385,-.009,.119),
    'fz:komaa': cola(-.157,.397,-.112,.152),
    'fz:komaun': cola(-.151,.395,-.157,.139),
    'fz:neko': (v,q) => {
      if (v.z < .06 || v.y > .363 || v.x > -.128 + .14*sm(.167,.21,v.z)) return false;
      const w=sm(.06,.21,v.z);
      const a = .143 * w, z = v.z - .088, y = v.y - .215;
      q.y = .215 + Math.cos(a)*y + Math.sin(a)*z;
      q.z = .088 + Math.cos(a)*z - Math.sin(a)*y;
      return true;
    },
    'fz:kitsune': (v,q) => {
      if (v.x >= -.085 || v.y >= .46) return false;
      const a = .165 * sm(.085,.33,-v.x), x = v.x + .16, z = v.z + .06;
      q.z = Math.cos(a)*z + Math.sin(a)*x - .06;
      q.x = Math.cos(a)*x - Math.sin(a)*z - .16;
      return true;
    },
    'fz:geisha': (v,q) => {
      const x = Math.abs(v.x);
      if (v.y > .34 || v.y < .17 || x < .115 || x > .26) return false;
      // Bajo de las dos mangas. No estirar la cintura, el abanico ni las manos.
      const a = .09 * sm(.115,.181,x) * (1-sm(.224,.26,x)) * sm(.17,.215,v.y) * sm(0,.108,.34-v.y);
      const y = v.y - .34, z = v.z - .082;
      q.y = .34 + Math.cos(a)*y - Math.sin(a)*z;
      q.z = .082 + Math.sin(a)*y + Math.cos(a)*z;
      return true;
    }
  };
  // Movimiento horizontal propio de cada cola. Frecuencia, amortiguación,
  // arrastre del giro, vuelo en recta y oscilación de reposo. Usar el
  // canal de la malla existente, sin otra textura de morphs en la GPU.
  const colas = {
    'fz:neko':    [16.4,.49,.11,.46,3.32,.43],
    'fz:kitsune': [11.7,.57,.19,-.31,2.49,.47],
    'fz:komaa':   [18.5,.52,.13,.32,3.65,.48],
    'fz:komaun':  [13.3,.62,.17,-.42,2.03,.41],
    'fz:ryu':     [11.2,.72,.23,.35,1.84,.39],
    'fz:grulla':  [14.6,.69,.14,.19,2.62,.32]
  };
  const inercia = (root, key) => {
    const TH = T(), anterior = new TH.Vector3(), delta = new TH.Vector3(), frente = new TH.Vector3();
    const tela = key === 'fz:geisha', gato = key === 'fz:neko';
    const arriba = detalle[key] && !tela && key!=='fz:grulla';
    let inicio = true, angulo = 0, arrastre = 0, balance = 0;
    const cola=colas[key];
    let velocidad=0, marcha=0;
    const alfa=cola && cola[0]*cola[1], beta=cola && Math.sqrt(cola[0]**2-alfa**2);
    return (dt,t,gesto) => {
      // Tomar desplazamientos del portador, sin modificar su posición ni sus huesos.
      const actor = root.parent?.parent;
      if (!actor || dt <= 0) return balance;
      actor.getWorldPosition(delta);
      frente.set(0,0,1).transformDirection(actor.matrixWorld);
      const yaw = Math.atan2(frente.x,frente.z);
      delta.sub(anterior);
      anterior.setFromMatrixPosition(actor.matrixWorld);
      const giro = Math.sin(yaw-angulo);
      angulo = yaw;
      const talla = actor.userData.h || 1;
      if (inicio || dt >= .1 || delta.lengthSq() > .36*talla*talla || C.SNAP) {
        inicio = false; arrastre = balance = velocidad = marcha = 0; return 0;
      }
      const avance = (delta.x*frente.x + delta.z*frente.z) / (dt*talla);
      if (cola) {
        // Un giro arrastra la punta hacia el exterior. En recta la cadera
        // dirige el paso. Al frenar, el resorte retiene el último impulso y
        // devuelve la cola al reposo sin cambiar de fase bruscamente.
        const lateral=(delta.x*frente.z-delta.z*frente.x)/(dt*talla);
        const vertical=delta.y/(dt*talla);
        marcha+=(Math.min(1,Math.abs(avance)*.5+Math.abs(lateral)*.29)-marcha)*(1-Math.exp(-dt*9));
        const reposo=cola[5]*(Math.sin(cola[4]*t)+.19*Math.sin(cola[4]*t*1.71));
        const empuje=cola[3]*Math.tanh(.63*avance)-cola[2]*(giro/dt+.54*lateral)-(gato ? .28 : .06)*vertical;
        const fuerza=gesto ? 1-gesto.quietud : 1;
        const acento=gesto?.impulso || 0;
        const meta=cl(empuje+(reposo*fuerza+acento)*(1-.75*marcha),-.89,.89);
        const c=Math.cos(beta*dt), z=Math.sin(beta*dt)/beta, amort=Math.exp(-alfa*dt);
        const x=balance-meta;
        balance=meta+amort*(x*c+(velocidad+alfa*x)*z);
        velocidad=amort*(velocidad*c-(alfa*velocidad+cola[0]**2*x)*z);
        return cl(balance,-1,1);
      }
      const empuje = tela ? .33*avance :
        arriba ? .14*giro/dt-.23*delta.y/(dt*talla) : -.24*giro/dt;
      const reposo = tela ? .14*Math.sin(2.1*t) :
        arriba ? .23*Math.sin(2.52*t)+.11*Math.sin(5.17*t+.3) : .53*Math.sin(2.2*t+.65);
      const eco=gesto?.impulso || 0;
      arrastre += (cl(empuje+reposo+(tela?.32:.79)*eco,-1,1)-arrastre) * (1-Math.exp(-dt*15));
      balance += (arrastre-balance) * (1-Math.exp(-dt*(tela ? 13 : 9)));
      return balance;
    };
  };
  // Coordenadas normalizadas de la boca. Cada perfil delimita hasta dónde
  // se juntan los labios sin arrastrar los pómulos, la nariz ni la barbilla.
  // Ancho, altura central, caída de las comisuras, límite superior y cierre.
  const labios = {
    'fz:zumian': [1.10, .33, .40, .56, .86],
    'fz:komaa':  [1.12, .36, .38, .70, .81],
    'fz:raijin': [1.08, .56, .68, 1.41, .79],
    'fz:neko':   [1.22, .075, .65, .61, .72]
  };
  C.morph = (root, d, opt) => { const TH = T(), out = []; root.updateMatrixWorld(true); const mk0 = opt && /^fz:/.test(opt.key || '') ? opt.key : null; let mI = 0; const RI = new TH.Matrix4().copy(root.matrixWorld).invert(), up = new TH.Vector3(0, 1, 0);
    const ear = ears[mk0];
    const pupila = opt?.pupila;
    const doblar = conInercia && flexion[mk0];
    const targets = ear ? MT.concat('earL', 'earR') : MT.slice();
    if (doblar) targets.push(detalle[mk0] || 'cola');
    const frame = (c, n, other) => { const N = n.clone().normalize(), U = up.clone().addScaledVector(N, -up.dot(N)).normalize(), R = new TH.Vector3().crossVectors(U, N).normalize(); const sg = other ? Math.sign(R.dot(other.clone().sub(c))) || 1 : 1; return { c, N, U, R, sg }; };
    // En estos ojos también hay esclerótica pintada más allá del iris.
    const ancho = mk0 === 'fz:tengu' || mk0 === 'fz:ryu' || mk0 === 'fz:raijin' || mk0 === 'fz:fenix';
    const hocico = mk0 === 'fz:ryu' || mk0 === 'fz:tengu';
    // Los lunares de las mejillas rozan el borde inferior del párpado.
    // La sonrisa no debe arrastrar la pintura ni aplanar el iris de Kodama.
    const pomulo = ({ 'fz:neko':.59, 'fz:kitsune':.52, 'fz:kodama':.46,
      'fz:raijin':.63, 'fz:komaa':.67, 'fz:komaun':.65 })[mk0];
    const E = d.eyes.map((e, i) => Object.assign(frame(new TH.Vector3(...e.c), new TH.Vector3(...e.n), new TH.Vector3(...d.eyes[1 - i].c)), { rx: e.r[0], ry: e.r[1] }));
    if (pupila) E.forEach((f,i) => {
      f.iris = mk0 === 'fz:tengu' && i ? [.005,.025,.62,.71] : curvas[mk0.slice(3)] || iris[mk0.slice(3)] || [.07,-.02,.89,.88];
    });
    // La medida de la boca puede caer en el fondo de la sonrisa o encima del
    // labio. En Neko y Zumian esa normal apunta al techo. Usar el eje de la
    // cara para abrir la mandíbula hacia abajo y conservar el volumen del hocico.
    const ejeBoca = () => {
      const normal = new TH.Vector3(...d.mouth.n);
      if (!mk0) return normal;
      const frente = E[0].N.clone().add(E[1].N);
      frente.y = 0;
      frente.normalize().y = cl(normal.y, -.22, .09);
      return frente;
    };
    const cierreBoca = labios[mk0];
    const bisagra=d.mouth?.bisagra;
    const Mo = d.mouth && !bisagra ? Object.assign(frame(new TH.Vector3(...d.mouth.c), ejeBoca(), null), { r: d.mouth.r, w0: Math.max(.45, d.mouth.w[0]), w1: Math.max(.3, d.mouth.w[1]), up: d.mouth.up || 0 }) : null; // up: hasta dónde sube la sonrisa (el hocico del dragoncito no se mueve)
    root.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.userData.cara) return; let g = o.geometry; if (g.userData.caraM != null) return; // ya tiene sus morphs
      if (!o.isSkinnedMesh) { g = o.geometry = g.clone(); } // Arena: la geometría se comparte entre copias del modelo; los morphs van en una copia propia
      const P = g.attributes.position, n = P.count, M = new TH.Matrix4(), MI = new TH.Matrix4(), TM = new TH.Matrix4(), M0 = new TH.Matrix4().multiplyMatrices(RI, o.matrixWorld); o.isSkinnedMesh && o.skeleton && o.skeleton.bones.forEach(b => b.updateMatrixWorld(true));
      const mck = mk0 && mk0 + '|' + (mI++) + '|' + n + (pupila ? '|iris' : ''), hit = mck && MEMO.get(mck);
      const D = hit ? hit.D : targets.map(() => new Float32Array(n * 3)), V = new TH.Vector3(), Q = new TH.Vector3(), L0 = new TH.Vector3(), L1 = new TH.Vector3(); let any = hit ? hit.any : false;
      const ojo = pupila && o.material?.isMeshStandardMaterial
        ? (hit ? hit.ojo : new Float32Array(n * 3)) : null;
      if (!hit) {
      const put = (ti, i, du, dw, f) => { if (!du && !dw) return; Q.copy(V).addScaledVector(f.R, du * f.sg).addScaledVector(f.U, dw); L0.copy(V).applyMatrix4(MI); L1.copy(Q).applyMatrix4(MI); const A = D[ti]; A[i * 3] += L1.x - L0.x; A[i * 3 + 1] += L1.y - L0.y; A[i * 3 + 2] += L1.z - L0.z; any = true; };
      let mi = -1; const need = (i) => { if (mi === i) return; mi = i; vMat(o, i, M, TM).premultiply(RI); MI.copy(M).invert(); };
      for (let i = 0; i < n; i++) { if (o.isSkinnedMesh) need(i); else if (mi < 0) { mi = 0; M.copy(M0); MI.copy(M).invert(); } V.fromBufferAttribute(P, i).applyMatrix4(M);
        if (doblar && doblar(V,Q.copy(V))) {
          L1.copy(Q).applyMatrix4(MI).sub(L0.copy(V).applyMatrix4(MI));
          L1.toArray(D[targets.length-1],i*3);
        }
        if (ear && V.y > ear.y && Math.abs(V.z) > .06) {
          const side = Math.sign(V.z), z = Math.abs(V.z) - ear.z, y = V.y - ear.y;
          // Giro hacia fuera con raíz fija. Atenuar antes de alcanzar la frente.
          const borde=ear.borde || .06;
          const a = ear.turn * sm(0, .082, y) * sm(borde, borde+.07, Math.abs(V.z));
          const c = Math.cos(a), s = Math.sin(a);
          Q.copy(V);
          Q.y = ear.y + c * y - s * z;
          Q.z = side * (ear.z + s * y + c * z);
          L1.copy(Q).applyMatrix4(MI).sub(L0.copy(V).applyMatrix4(MI));
          L1.toArray(D[MT.length + (side > 0 ? 1 : 0)], i * 3);
        }
        for (const f of E) { const q = V.clone().sub(f.c), u = q.dot(f.R) * f.sg, w = q.dot(f.U), z = q.dot(f.N), rx = f.rx, ry = f.ry; if (z < -Math.max(rx, ry) * (ancho ? 1.3 : .9) || Math.abs(u) > 2.5 * rx || w > 3.4 * ry || w < -2.4 * ry) continue;
          const a = u / rx, b = w / ry, e = Math.hypot(a, b);
          // El párpado no debe arrastrar la ceja, el casco ni el pico. La
          // influencia cae también en profundidad, sin un corte en la sien.
          const profundidad = Math.max(rx, ry);
          // La zona que sobresale delante del ojo pertenece al pico o al
          // hocico. No debe plegarse al subir el borde inferior del párpado.
          const margen = hocico ? (1 - sm(.23, .61, z / profundidad)) * (1 - sm(.74, 1.36, a)) : 1;
          const plano = mk0 ? margen * (1 - sm(.49, .9, Math.abs(z) / profundidad)) : 1;
          const F = plano * (mk0
            ? (1 - sm(ancho ? 1.29 : 1.09, 1.88, Math.abs(a))) *
              (1 - sm(ancho ? 1.34 : 1.09, ancho ? 2.01 : 1.77, Math.abs(b)))
            : 1 - sm(1.05, 1.95, e));
          const Fb = plano * (1 - sm(.9, 1.7, Math.abs(a))) * sm(.9, 1.4, b) * (1 - sm(2.6, 3.3, b)), kin = cl((a + 1) / 2, 0, 1), kout = 1 - kin;
          // El cierre debe alcanzar también el blanco exterior del ojo,
          // sin tocar ni la parte del hocico que sobresale ni las mejillas.
          const cierre = ancho ? margen * (1 - sm(.87, 1.3, Math.abs(z) / profundidad)) *
            (1 - sm(1.55, 1.96, Math.abs(a))) * (1 - sm(1.51, 2.06, Math.abs(b))) : F;
          if (ojo && (plano > 0 || (mk0==='fz:tengu' && cierre>.003))) {
            const [inset, lift, sx, sy] = f.iris;
            ojo[i*3] = (a - inset) * f.sg / sx;
            ojo[i*3+1] = (b - lift) / sy;
            // Separar los dos dominios. En la nariz los valores interiores
            // de un ojo y el otro tienen sentidos opuestos. El signo evita
            // interpolar un tercer iris entre ambos.
            ojo[i*3+2] = (mk0==='fz:tengu' ? Math.max(plano,.13*cierre) : plano) * f.sg;
          }
          const ave = mk0==='fz:tengu' || mk0==='fz:fenix';
          const low = b < -.38 && !ave ? .85 : 1;
          if (cierre > 0) {
            const y0 = (mk0 ? -.32 + .16 * Math.min(1, a*a) : -.38) * ry;
            // Dejar una pestaña de grosor continuo al recoger las plumas.
            const pliegue = ave ? .115 : .03;
            put(0, i, 0, (y0 + (w - y0) * pliegue - w) * cierre * low, f);
          }
          if (pupila && cierre>0) {
            // Fiesta. Una sola curva para el arco de risa y la pestaña
            // del guiño. No comprimir medio iris sobre el párpado inferior.
            // El centro se eleva, los extremos conservan el apoyo en la sien.
            const arco = (.06 - .25*Math.min(1,a*a)) * ry;
            const borde = 1 - (pomulo ? (1-pomulo)*sm(1.07,1.68,-b) : 0);
            put(1,i,0,(arco-w)*cierre*borde*.963,f);
          } else if (!pupila && F>0) {
            // ojos felices ^ ^: el párpado de arriba baja hasta la línea y1 y el de abajo sube. En ojos altos marcados con «alto» en caras.json (el dragoncito) la línea va más abajo para que el de abajo no suba de más,
            // y bajo el borde del ojo la piel sube lo mismo que el borde, no más (si no, se arma un bulto que tapa medio ojo).
            const asp = cl(ry / rx, 1, 1.8), tl = d.alto && asp > 1.15 ? Math.min(1, (asp - 1.1) * 4) : 0, y1 = -.05 * ry - .45 * tl * ry + (.42 - .17 * tl) * ry * (1 - cl(a * a, 0, 1)), rim = -ry * Math.sqrt(Math.max(.15, 1 - a * a)), wl = tl && w < y1 ? Math.min(y1, Math.max(w, rim)) : w;
            let Fl = w < y1 && tl ? F * (1 - tl + tl * (1 - sm(1, 1.45, e))) : F;
            if (pomulo) Fl *= 1 - sm(-.07,1.14,-b) * (1 - pomulo + .22*sm(.57,1.29,Math.abs(a)));
            put(1, i, 0, (y1 + (wl - y1) * .05 - wl) * Fl * low + (b < -.6 ? .12 * ry * Fl * (1 - tl) : 0), f);
          }
          if (F>0) {
            if (b > -.25) { put(2, i, 0, -(w + .25 * ry) * .62 * (.25 + .75 * kout) * F, f); put(3, i, 0, -(w + .25 * ry) * .66 * (.25 + .75 * kin) * F, f); }
            const Fw = plano * (1 - sm(1.1, 2.1, e)); put(4, i, u * .24 * Fw, w * .3 * Fw, f); }
          if (Fb > 0) { put(2, i, 0, (.55 * kin - .1) * ry * Fb, f); put(3, i, .14 * rx * Fb, -.6 * ry * (.25 + .75 * kin) * Fb, f); put(4, i, 0, .55 * ry * Fb * (d.alto ? .5 : 1), f); } }
        // El pico y la mandíbula pivotan bajo el puente de la nariz.
        // No estirar la punta, los colmillos ni la cara entera al hablar.
        // Canal de apertura existente, calculado una sola vez por modelo.
        if (bisagra) {
          const [x,y,z,radio,largo,angulo]=bisagra;
          const a=(V.x-x)/largo, b=(V.y-y)/radio, c=Math.abs(V.z-z)/radio;
          if(a>0 && a<1.64 && b> -1.43 && b<.48 && c<1.32) {
            const w=sm(0,.58,a)*(1-sm(1.19,1.64,a))*sm(-1.43,-.68,b)
              *(1-sm(-.27,.48,b))*(1-sm(.58,1.32,c));
            const u=angulo*w, co=Math.cos(u), si=Math.sin(u);
            Q.set(x+co*(V.x-x)+si*(V.y-y),y-si*(V.x-x)+co*(V.y-y),V.z);
            L1.copy(Q).applyMatrix4(MI).sub(L0.copy(V).applyMatrix4(MI));
            L1.toArray(D[7],i*3);
            any=true;
          }
        }
        if (Mo) { const f = Mo, q = V.clone().sub(f.c), u = q.dot(f.R), w = q.dot(f.U), z = q.dot(f.N), r = f.r; if (z > -r * 1.2 && Math.abs(u) < 3 * r && Math.abs(w) < 3 * r) {
          const a = u / (r * f.w0), b = w / (r * f.w1 * 1.2);
          const labio = mk0 ? (1 - sm(.7, 1.2, Math.abs(z) / r)) * (1 - sm(.24, 1.02, b)) : 1;
          const F = labio * (1 - sm(1.15, 2.3, Math.hypot(a * .85, b))) * (f.up ? 1 - sm(f.up * .4, f.up, b) : 1), aa = cl(a * a, 0, 1.3);
          if (F > 0) {
            // Comisuras suaves con extremos redondos. En un hocico corto
            // se conserva el arco central y su contacto con el labio.
            const curva = mk0 ? sm(.09,1.18,Math.abs(a)) : aa;
            put(5,i,u*(mk0 ? .049 : .07)*F,((mk0 ? .41 : .34)*r*f.w0*curva - .04*r)*F,f);
            if (!cierreBoca) put(6, i, -u * .03 * F, (-.26 * r * f.w0 * aa + .06 * r) * F, f);
          }
          if (cierreBoca) {
            // La normal de una sonrisa abierta suele apuntar hacia arriba.
            // Medir en vertical también dentro de la boca, para que la lengua
            // siga al labio inferior sin sobresalir ni tocar la nariz.
            const [ancho, centro, curva, techo, cerrar] = cierreBoca;
            const altura = r * f.w1 * 1.2;
            const x = Math.abs(a) / ancho, y = (V.y - f.c.y) / altura;
            const arco = centro - curva * Math.min(1.18, x*x);
            const peso = (1 - sm(.85, 1.48, x)) * sm(-1.64, -.70, y)
              * (1 - sm(techo, techo + .50, y)) * (1 - sm(1.19, 1.67, Math.abs(z) / r));
            put(6, i, -u * .13 * peso, (arco - y) * altura * cerrar * peso / f.U.y, f);
          }
          const Fo = labio * (1 - sm(1, 2.4, Math.hypot(a * .8, Math.min(0, b + .15) * .55))) * (b < .15 ? 1 : 1 - sm(.15, .9, b)); if (Fo > 0) put(7, i, 0, -.75 * r * Math.max(.5, f.w1) * 1.2 * (1 - cl(Math.abs(a) * .6, 0, .6)) * Fo, f); } } }
      if (mck) MEMO.set(mck, { D, any, ojo }); }
      if (any && ojo) {
        g.setAttribute('fzIris', canal(TH, ojo, mck));
        ojos.set(o, pupila);
        C.iris(o);
      }
      if (!any) return; const base = (g.morphAttributes.position || []).length; g.morphAttributes.position = (g.morphAttributes.position || []).concat(D.map((A, k) => { const at = canal(TH, A, mck); at.name = 'cara_' + targets[k]; return at; }));
      g.morphTargetsRelative = true; g.userData.caraM = base; o.updateMorphTargets(); out.push({ mesh: o, idx: base }); });
    return out.length ? out : null; };
  // animación → gesto (y cuánto dura si no se dice)
  C.ACT = { cheer: 'happy', banzai: 'happy', fist: 'win', dance: 'happy', wave: 'smile', bow: 'smile', spin: 'happy', dizzy: 'dizzy', fall: 'hurt', hurt: 'hurt', punch: 'effort', throw: 'effort', push: 'effort', push2: 'effort', shiko: 'effort', squat: 'focus', jump: 'focus' };
  const EC = 4, ER = 4, MC = 4, MR = 2; // celdas del atlas
  const hex = (c) => { const n = parseInt((c || '#c0c0c0').slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgba = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
  const shade = (c, k) => { const [r, g, b] = hex(c); return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`; };
  const lumi = (c) => { const [r, g, b] = hex(c); return (.299 * r + .587 * g + .114 * b) / 255; };
  // dibuja un ojo en su celda. Unidades: radio horizontal del ojo = 1, vertical = q; x+ = hacia la nariz
  const drawEye = (g, st, skin, line, q, cl) => { // cl: ojos pintados cerrados (sin morph de parpadeo): hay que taparlos
    const L = (f, tl = 0, tr = 0) => { // párpado: cubre desde arriba hasta la fracción f (0..1) del ojo, con inclinación (tl lado de afuera, tr lado de la nariz)
      g.save(); g.beginPath(); const R = 1.3, top = -q * R - .3, y = (x) => -q * R + 2 * q * R * Math.min(1.08, f + (x < 0 ? -x * tl : x * tr));
      g.moveTo(-R - .2, top); g.lineTo(R + .2, top); for (let i = 20; i >= 0; i--) { const x = -R - .2 + (2 * R + .4) * i / 20; g.lineTo(x, y(x)); } g.closePath(); g.clip();
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, rgba(skin, 1)); gr.addColorStop(.76, rgba(skin, 1)); gr.addColorStop(.9, rgba(skin, .7)); gr.addColorStop(1, rgba(skin, 0));
      g.save(); g.scale(1, q); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore();
      // sombrita del párpado (le da volumen)
      if (f < 1) { g.strokeStyle = rgba('#000000', .12); g.lineWidth = .14; g.beginPath(); for (let i = 0; i <= 20; i++) { const x = -1.02 + 2.04 * i / 20; const yy = y(x) - .05; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
      g.restore(); return y; };
    const lw = (w) => { g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = line; };
    const curve = (x0, y0, cx, cy, x1, y1, w) => { lw(w); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
    const brow = (x0, y0, x1, y1, bend = 0, w = .2) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - bend; lw(w); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke(); };
    const lashLine = (y, w = .15) => { lw(w); g.beginPath(); for (let i = 0; i <= 16; i++) { const x = -.98 + 1.96 * i / 16; const yy = y(x); i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); };
    const closedArc = (down = 1, w = .17) => { curve(-.95, .05 * q, 0, (down ? .55 : -.5) * q, .95, .05 * q, w); };
    // trazo con borde claro (o oscuro si la línea es clara): se lee igual sobre pelaje oscuro
    const halo = (path, w) => { lw(w + .12); g.strokeStyle = lumi(line) > .5 ? 'rgba(20,12,10,.75)' : 'rgba(255,255,255,.85)'; path(); g.stroke(); lw(w); path(); g.stroke(); };
    const star = (x, y, s) => { g.save(); g.translate(x, y); g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 6; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? s * .28 : s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); };
    const fall = () => { [[-.25, .9], [.25, .95]].forEach(([x, w]) => { const gr = g.createLinearGradient(0, .2 * q, 0, 1.6 * q); gr.addColorStop(0, 'rgba(110,190,255,.98)'); gr.addColorStop(1, 'rgba(150,210,255,.55)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - .22 * w, .25 * q); g.bezierCurveTo(x - .3, .8 * q, x - .2, 1.2 * q, x - .28, 1.6 * q); g.lineTo(x + .28, 1.6 * q); g.bezierCurveTo(x + .2, 1.2 * q, x + .3, .8 * q, x + .22 * w, .25 * q); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = .07; g.beginPath(); g.moveTo(x - .06, .45 * q); g.lineTo(x - .1, 1.5 * q); g.stroke(); }); };
    const blank = () => { g.save(); g.scale(1, q); const R = 1.22; const gr = g.createRadialGradient(-.2, -.25, .1, 0, 0, R); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#e4ecf5'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.lineWidth = .1; g.strokeStyle = line; g.stroke(); g.restore(); };
    const tear = () => { const gr = g.createLinearGradient(0, .3 * q, 0, 1.6 * q); gr.addColorStop(0, 'rgba(120,190,255,.95)'); gr.addColorStop(1, 'rgba(120,190,255,.35)'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(.05, .35 * q); g.quadraticCurveTo(.45, .3 * q, .62, .4 * q); g.lineTo(.55, 1.6 * q); g.lineTo(.12, 1.6 * q); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(.2, .55 * q, .08, .7 * q); };
    switch (st) {
      case 1: { const y = L(.5); lashLine(y); break; }
      case 2: L(1); closedArc(1); curve(-.95, .05 * q, -1.15, -.05 * q, -1.25, -.2 * q, .1); break;
      case 3: L(1); curve(-.92, .38 * q, 0, -.62 * q, .92, .38 * q, .22); brow(-.9, -1.75 * q, .85, -1.85 * q, .25 * q, .16); break;
      case 4: if (cl) L(1); halo(() => { g.beginPath(); g.moveTo(-.62, -.6 * q); g.lineTo(.55, 0); g.lineTo(-.62, .6 * q); }, .21); break;
      case 5: { if (cl) L(1); halo(() => { g.beginPath(); const n = 70; for (let i = 0; i <= n; i++) { const t = i / n, a = t * Math.PI * 5, r = .1 + .85 * t; const x = Math.cos(a) * r, yy = Math.sin(a) * r * q; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } }, .13); break; }
      case 6: { const y = L(.3, .55, -.15); lashLine(y, .13); brow(-1.05, -1.25 * q, .9, -1.95 * q, -.12 * q, .19); break; }
      case 7: { const y = L(.28, -.15, .6); lashLine(y, .15); brow(-1.05, -1.95 * q, .95, -1.2 * q, .08 * q, .24); break; }
      case 8: brow(-.9, -1.9 * q, .9, -1.9 * q, .55 * q, .15); break;
      case 9: { const y = L(.34); lashLine(y); brow(-1.05, -1.7 * q, .92, -1.4 * q, 0, .2); break; }
      case 10: star(.28, -.3 * q, .55); star(-.38, .32 * q, .3); break;
      case 11: L(1); closedArc(1, .19); tear(); brow(-1.05, -1.25 * q, .9, -1.9 * q, -.1 * q, .18); break;
      case 12: { L(1); g.save(); g.scale(1, q); const gr = g.createRadialGradient(-.15, -.2, .05, 0, 0, .75); gr.addColorStop(0, '#4a3328'); gr.addColorStop(1, '#140c0a'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, .05, .56, .7, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(.18, -.22, .19, 0, 7); g.fill(); g.beginPath(); g.arc(-.2, .3, .09, 0, 7); g.fill(); g.restore(); break; }
      case 13: if (cl) { L(1); closedArc(1, .2); } fall(); break;
      case 14: blank(); break;
    } };
  // dibuja la boca. Unidades: radio de la boca r = 1; (w0, w1) = tamaño de la boca original que hay que tapar
  const drawMouth = (g, st, skin, line, w0, w1) => {
    const cover = () => { const rx = Math.max(.55, w0 * 1.3 + .12), ry = Math.max(.4, w1 * 1.45 + .14); g.save(); g.scale(rx, ry); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, rgba(skin, 1)); gr.addColorStop(.78, rgba(skin, 1)); gr.addColorStop(1, rgba(skin, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
    const lw = (w) => { g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = line; };
    const IN = '#5a1820', TONG = '#ef7d8a', s = Math.max(.75, Math.min(1.25, w0 * 1.1));
    const mouthFill = (path, tongue) => { g.save(); path(); g.fillStyle = IN; g.fill(); g.clip(); if (tongue) { g.fillStyle = TONG; g.beginPath(); g.ellipse(tongue[0], tongue[1], tongue[2], tongue[3], 0, 0, 7); g.fill(); } g.restore(); lw(.07); path(); g.stroke(); };
    if (!st) return; cover(); g.save(); g.scale(s, s);
    switch (st) {
      case 1: mouthFill(() => { g.beginPath(); g.moveTo(-.62, -.18); g.quadraticCurveTo(0, -.05, .62, -.18); g.quadraticCurveTo(.5, .62, 0, .66); g.quadraticCurveTo(-.5, .62, -.62, -.18); g.closePath(); }, [0, .55, .34, .2]); break;
      case 2: mouthFill(() => { g.beginPath(); g.ellipse(0, .08, .24, .32, 0, 0, 7); }, [0, .3, .16, .1]); break;
      case 3: lw(.12); g.beginPath(); g.moveTo(-.48, .22); g.quadraticCurveTo(0, -.26, .48, .22); g.stroke(); break;
      case 4: { lw(.1); g.beginPath(); for (let i = 0; i <= 30; i++) { const x = -.6 + 1.2 * i / 30, y = Math.sin(i / 30 * Math.PI * 5) * .1 + .05; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); break; }
      case 5: { const p = () => { g.beginPath(); g.moveTo(-.58, -.18); g.lineTo(.58, -.18); g.quadraticCurveTo(.66, .1, .52, .28); g.lineTo(-.52, .28); g.quadraticCurveTo(-.66, .1, -.58, -.18); g.closePath(); };
        p(); g.fillStyle = '#fbfbf6'; g.fill(); lw(.06); g.beginPath(); g.moveTo(-.6, .05); g.lineTo(.6, .05); for (const x of [-.3, 0, .3]) { g.moveTo(x, -.17); g.lineTo(x, .27); } g.stroke(); lw(.08); p(); g.stroke(); break; }
      case 6: lw(.09); g.beginPath(); g.moveTo(-.48, -.02); g.quadraticCurveTo(-.24, .3, 0, 0); g.quadraticCurveTo(.24, .3, .48, -.02); g.stroke(); break;
      case 7: mouthFill(() => { g.beginPath(); g.moveTo(-.4, -.25); g.quadraticCurveTo(0, -.38, .4, -.25); g.quadraticCurveTo(.55, .5, 0, .6); g.quadraticCurveTo(-.55, .5, -.4, -.25); g.closePath(); }, [0, .48, .26, .15]); break;
    }
    g.restore(); };
  const atlases = new Map();
  // atlas de un personaje: ojos (EC×ER celdas) y boca (MC×MR)
  const atlas = (key, d, box) => { if (atlases.has(key)) return atlases.get(key); const TH = T();
    const e0 = d.eyes[0], rx = (d.eyes[0].r[0] + d.eyes[1].r[0]) / 2, ry = (d.eyes[0].r[1] + d.eyes[1].r[1]) / 2;
    const skin = d.eyes.map(e => e.skin)[0], line = d.line || (lumi(skin) < .3 ? '#ececf2' : '#2a1914');
    const cw = 128, chh = Math.round(cw * (box.et + box.eb) * ry / (2 * box.ex * rx)), ch = Math.max(48, Math.min(256, chh));
    const cv = document.createElement('canvas'); cv.width = cw * EC; cv.height = ch * ER; const g = cv.getContext('2d');
    const s = cw / (2 * box.ex), q = (ch / (box.et + box.eb)) / s; // px por radio horizontal; q = radio vertical en esas unidades
    for (let st = 1; st < EC * ER; st++) { const cx = (st % EC) * cw, cy = Math.floor(st / EC) * ch; g.save(); g.beginPath(); g.rect(cx, cy, cw, ch); g.clip(); g.translate(cx + cw / 2, cy + ch * box.et / (box.et + box.eb)); g.scale(s, s); drawEye(g, st, skin, line, q, !!d.closed); g.restore(); }
    const tex = new TH.CanvasTexture(cv); tex.colorSpace = TH.SRGBColorSpace; tex.repeat.set(1 / EC, 1 / ER);
    let mt = null; if (d.mouth) { const mw = 128, mh = Math.round(mw * (box.mt + box.mb) / (2 * box.mx)), mc = document.createElement('canvas'); mc.width = mw * MC; mc.height = mh * MR; const h = mc.getContext('2d'), ms = mw / (2 * box.mx);
      for (let st = 1; st < MC * MR; st++) { const cx = (st % MC) * mw, cy = Math.floor(st / MC) * mh; h.save(); h.beginPath(); h.rect(cx, cy, mw, mh); h.clip(); h.translate(cx + mw / 2, cy + mh * box.mt / (box.mt + box.mb)); h.scale(ms, ms); drawMouth(h, st, d.mouth.skin || skin, line, d.mouth.w[0], d.mouth.w[1]); h.restore(); }
      mt = new TH.CanvasTexture(mc); mt.colorSpace = TH.SRGBColorSpace; mt.repeat.set(1 / MC, 1 / MR); }
    const a = { tex, mt, cv }; atlases.set(key, a); return a; };
  // geometría del parche (rejilla medida), en el espacio del hueso/objeto al que se pega
  const patch = (pts, G, inv, nrm, eps, mirror) => { const TH = T(), n = (G + 1) * (G + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), V = new TH.Vector3();
    for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const q = j * (G + 1) + i; V.set(pts[q * 3], pts[q * 3 + 1], pts[q * 3 + 2]).addScaledVector(nrm, eps).applyMatrix4(inv); pos.set([V.x, V.y, V.z], q * 3); uv.set([mirror ? 1 - i / G : i / G, 1 - j / G], q * 2); }
    const idx = []; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = j * (G + 1) + i, b = a + 1, c = a + G + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
  // pega la cara a un modelo. root: escena del modelo recién cargada (sin padre, sin escalar); bone: hueso de la cabeza (o null = el propio root)
  // opt: {set:'fiesta'|'arena', key, size (alto del modelo), closed}
  // texturas de los efectos de caricatura (se hacen una vez)
  let FXT = null; const fxTex = () => { if (FXT) return FXT; const TH = T(); const mk = (fn) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); fn(g); const t = new TH.CanvasTexture(c); t.colorSpace = TH.SRGBColorSpace; return t; };
    FXT = {
      vein: mk(g => { g.lineCap = 'round'; for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2 + Math.PI / 4); g.translate(0, -24); const p = () => { g.beginPath(); g.moveTo(-20, -26); g.quadraticCurveTo(-4, -4, 0, 8); g.quadraticCurveTo(4, -4, 20, -26); }; g.strokeStyle = '#5a0a12'; g.lineWidth = 19; p(); g.stroke(); g.strokeStyle = '#ff2d3c'; g.lineWidth = 11; p(); g.stroke(); g.restore(); } }),
      sweat: mk(g => { g.scale(.8, .8); g.beginPath(); g.moveTo(0, -60); g.bezierCurveTo(10, -30, 42, 0, 42, 24); g.arc(0, 24, 42, 0, Math.PI); g.bezierCurveTo(-42, 0, -10, -30, 0, -60); const gr = g.createLinearGradient(0, -60, 0, 66); gr.addColorStop(0, '#d8f1ff'); gr.addColorStop(1, '#4fb2ff'); g.fillStyle = gr; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1f6fc4'; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-16, 18, 7, 13, -.3, 0, 7); g.fill(); }),
      gloom: mk(g => { for (let i = 0; i < 6; i++) { const x = -50 + i * 20, gr = g.createLinearGradient(0, -60, 0, 50); gr.addColorStop(0, 'rgba(70,60,170,.95)'); gr.addColorStop(1, 'rgba(70,60,170,0)'); g.fillStyle = gr; g.fillRect(x - 4, -60, 8, 70 + (i % 2) * 30); } }),
      mejilla: mk(g => {
        g.scale(1, .82);
        const gr = g.createRadialGradient(0, 0, 3, 0, 0, 61);
        gr.addColorStop(0, 'rgba(255,103,102,.97)');
        gr.addColorStop(.52, 'rgba(255,95,118,.6)');
        gr.addColorStop(1, 'rgba(249,98,115,0)');
        g.fillStyle = gr;
        g.fillRect(-64, -64, 128, 128);
      }),
      blush: mk(g => { const gr = g.createRadialGradient(0, 0, 4, 0, 0, 56); gr.addColorStop(0, 'rgba(255,90,120,.75)'); gr.addColorStop(1, 'rgba(255,90,120,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 58, 34, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,30,70,.85)'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 17 - 8, 14); g.lineTo(i * 17 + 8, -14); g.stroke(); } }),
      drop: mk(g => { const gr = g.createRadialGradient(-14, -14, 4, 0, 0, 58); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.35, '#a9dcff'); gr.addColorStop(1, '#3a9cf0'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 54, 0, 7); g.fill(); }),
      star: mk(g => { g.fillStyle = '#ffd23a'; g.strokeStyle = '#a86a00'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 22 : 54; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }),
      spark: mk(g => { g.fillStyle = '#fff'; g.shadowColor = '#fff6b0'; g.shadowBlur = 18; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 10 : 56; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }) };
    return FXT; };
  // efectos alrededor de la cabeza; todo se calcula en el espacio del modelo y se pasa al hueso
  const makeFx = (root, par, d, rejilla) => { const TH = T(), X = fxTex(), V3 = (a) => new TH.Vector3(...a);
    const RI = new TH.Matrix4().copy(root.matrixWorld).invert(), Mrel = par === root ? new TH.Matrix4() : new TH.Matrix4().multiplyMatrices(RI, par.matrixWorld), Minv = new TH.Matrix4().copy(Mrel).invert(), sc = new TH.Vector3().setFromMatrixColumn(Mrel, 0).length() || 1;
    const c0 = V3(d.eyes[0].c), c1 = V3(d.eyes[1].c), mid = c0.clone().add(c1).multiplyScalar(.5), ED = c0.distanceTo(c1) || .2, ry = (d.eyes[0].r[1] + d.eyes[1].r[1]) / 2;
    const N = V3(d.eyes[0].n).add(V3(d.eyes[1].n)).normalize(), Rr = c1.clone().sub(c0).normalize(), U = new TH.Vector3().crossVectors(N, Rr).normalize(); if (U.y < 0) U.negate();
    const G = new TH.Group(); G.userData.cara = 1; par.add(G); const L = (p) => p.clone().applyMatrix4(Minv);
    const spr = (t, size, op = 1) => { const m = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: op })); m.renderOrder = 5; m.userData.s = size / sc; m.scale.setScalar(m.userData.s); m.visible = false; m.userData.cara = 1; G.add(m); return m; };
    const at = (base, r, u, n) => base.clone().addScaledVector(Rr, r * ED).addScaledVector(U, u * ED).addScaledVector(N, n * ED);
    // Al girar la cabeza, una imagen orientada a cámara se separaba del
    // pómulo. La última fila medida bajo cada ojo ya sigue el hocico.
    // Extender esa curva sobre la mejilla en el espacio del hueso.
    const mejilla = e => {
      const pos = [], uv = [], idx = [], paso = rejilla + 1;
      const normal = V3(e.n), punto = new TH.Vector3();
      for (let i = 0; i <= rejilla; i++) {
        const p = 3 * (rejilla * paso + i);
        for (let j = 0; j < 2; j++) {
          punto.fromArray(e.mejilla || e.g, e.mejilla ? 3*i : p).addScaledVector(U, (.69 - j * 1.38) * e.r[1])
            .addScaledVector(normal, e.r[0] * .085).applyMatrix4(Minv);
          pos.push(punto.x, punto.y, punto.z);
          uv.push(i / rejilla, 1 - j);
        }
        const a = i * 2;
        if (i) idx.push(a - 2, a - 1, a, a, a - 1, a + 1);
      }
      const geo = new TH.BufferGeometry();
      geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      const mat = new TH.MeshBasicMaterial({ map: X.mejilla, transparent: true, depthWrite: false });
      const mesh = new TH.Mesh(geo, mat);
      mesh.visible = false;
      mesh.userData.cara = 1;
      mesh.renderOrder = 5;
      G.add(mesh);
      return mesh;
    };
    const rubor = rejilla ? d.eyes.map(mejilla) : [spr(X.blush, .62 * ED, .9), spr(X.blush, .62 * ED, .9)];
    const F = { vein: spr(X.vein, .6 * ED), sweat: spr(X.sweat, (rejilla ? .26 : .42) * ED), gloom: spr(X.gloom, 1.05 * ED, .85), blush: rubor, stars: [0, 1, 2].map(() => spr(X.star, .26 * ED)), spark: [0, 1, 2].map(() => spr(X.spark, .34 * ED)), tears: Array.from({ length: rejilla ? 4 : 18 }, () => spr(X.drop, .13 * ED)) };
    F.vein.position.copy(L(at(c1, .5, .3 + ry / ED * 1.3, .06))); F.gloom.position.copy(L(at(mid, 0, .12 + ry / ED * 1.5, .3)));
    if (!rejilla) { F.blush[0].position.copy(L(at(c0, -.1, -.12 - ry / ED * 1.05, .06))); F.blush[1].position.copy(L(at(c1, .1, -.12 - ry / ED * 1.05, .06))); }
    const sw0 = rejilla ? at(c1, .158, -.303, .089) : at(c1, .6, .35 + ry / ED, .1), P = F.tears.map((m, i) => ({ m, p: new TH.Vector3(), v: new TH.Vector3(), life: 0, side: i % 2 }));
    const V = new TH.Vector3(); let siguiente = 0, t = 0, em = 0, blush = 0; const on = (o, v) => { if (Array.isArray(o)) o.forEach(x => { x.visible = v; }); else o.visible = v; };
    // Los adornos acompañan la expresión aunque se interrumpa el gesto.
    // Un único valor por grupo, con los mismos materiales y texturas.
    let gota = 0, mareo = 0, chispa = 0, edadGota = 0;
    const mezclar = (v, activo, paso) => cl(v + (activo ? paso : -paso), 0, 1);
    return { tick: (dt, list, fiesta, suave, matiz) => { t += dt; const has = (k) => !!(list && list.includes(k) && (!fiesta || (k !== 'gloom' && k !== 'vein')));
      on(F.vein, has('vein')); if (has('vein')) { const k = 1 + .22 * Math.abs(Math.sin(t * 9)); F.vein.scale.setScalar(F.vein.userData.s * k); }
      const paso = suave ? dt * 9 : 1;
      if (!gota) edadGota = 0;
      gota = mezclar(gota, has('sweat'), paso);
      on(F.sweat, gota > 0);
      if (gota > 0) {
        edadGota += dt;
        const k = ((suave ? edadGota : t) * .7) % 1;
        F.sweat.position.copy(V.copy(sw0).addScaledVector(U, -k * (rejilla ? .109 : .35) * ED).applyMatrix4(Minv));
        F.sweat.material.opacity = sm(0, 1, gota) * (k < .8 ? 1 : (1 - k) * 5);
      }
      on(F.gloom, has('gloom')); if (has('gloom')) F.gloom.material.opacity = .6 + .25 * Math.sin(t * 5);
      if (fiesta) {
        const base = has('blush') ? (fiesta === 'neko' || fiesta === 'zumian' ? .14 : .24) : 0;
        const target = Math.min(.42,base+(matiz?.calor||0));
        blush += (target - blush) * (C.SNAP ? 1 : 1 - Math.exp(-dt * 9));
        for (const cheek of F.blush) {
          cheek.visible = blush > .01;
          const lado=cheek===F.blush[0]?1:-1;
          // El pómulo se ilumina del lado del gesto, sin mover la
          // rejilla ni proyectar rubor fuera de la cara.
          const guino=matiz?.guino||0;
          cheek.material.opacity = blush*(1+lado*((matiz?.x||0)+.18*guino));
          if(cheek.visible){
            // La misma rejilla bajo el ojo. No cambia el contorno de la
            // mejilla ni se añade ninguna lámina delante del hocico.
            const luz=matiz?.luz||0;
            const calor=sm(.01,.27,matiz?.calor||0);
            cheek.material.color.setRGB(1, 1-.17*calor+.21*luz, 1-.30*luz);
          }
        }
      } else on(F.blush, has('blush'));
      mareo = mezclar(mareo, has('stars'), paso);
      chispa = mezclar(chispa, has('spark'), paso);
      on(F.stars, mareo > 0);
      if (mareo > 0) F.stars.forEach((m, i) => {
        const a = t * 4 + i * 2.094;
        m.material.opacity = sm(0, 1, mareo);
        m.position.copy(V.copy(mid).addScaledVector(Rr, Math.cos(a) * .55 * ED)
          .addScaledVector(U, .95 * ED + ry * 1.6).addScaledVector(N, Math.sin(a) * .45 * ED).applyMatrix4(Minv));
      });
      on(F.spark, chispa > 0);
      if (chispa > 0) F.spark.forEach((m, i) => {
        const ph = t * 3 + i * 2.1, k = Math.max(0, Math.sin(ph));
        m.material.opacity = sm(0, 1, chispa);
        m.scale.setScalar(m.userData.s * (.3 + k));
        m.position.copy(L(at(mid, [-.85, .9, .1][i], [.55, .7, 1.1][i], .3)));
      });
      // En Fiesta las lágrimas nacen en el extremo inferior del ojo y
      // caen por gravedad. Desfasadas, para leer la cara entre sollozos.
      if (fiesta) {
        const llorando = has('tears');
        if (!llorando) em = 0;
        else if ((em += dt) >= .19) {
          em -= .19;
          const q = P[siguiente++ % P.length], e = q.side ? c1 : c0;
          q.p.copy(at(e, q.side ? .064 : -.064, -.7 * ry / ED, .085));
          q.life = .56;
        }
        for (const q of P) {
          const m = q.m;
          q.life = Math.max(0, q.life - dt * (llorando ? 1 : 3.5));
          m.visible = q.life > 0;
          if (!m.visible) continue;
          const u = 1 - q.life / .56;
          V.copy(q.p).addScaledVector(U, -.94 * u*u * ED).addScaledVector(N, .09*u*ED);
          m.position.copy(V.applyMatrix4(Minv));
          m.material.opacity = .86 * (1 - sm(.5, 1, u));
          const radio = m.userData.s * sm(0, .23, u);
          m.scale.set(radio, radio * (1 + u*.35), radio);
        }
        return;
      }
      // chorros de lágrimas a los lados (estilo anime cómico)
      const cry = has('tears'); em += dt; if (cry) while (em > .035) { em -= .035; const q = P.find(x => x.life <= 0); if (!q) break; const e = q.side ? c1 : c0, out = q.side ? 1 : -1; q.p.copy(at(e, out * .22, -.12, .12)); q.v.copy(Rr).multiplyScalar(out * ED * (2.2 + Math.random() * .8)).addScaledVector(U, ED * (1.6 + Math.random() * .7)).addScaledVector(N, ED * .4); q.life = .75; } else em = 0;
      P.forEach(q => { if (q.life <= 0) { q.m.visible = false; return; } q.life -= dt; q.v.addScaledVector(U, -ED * 9 * dt); q.p.addScaledVector(q.v, dt); q.m.position.copy(L(q.p)); q.m.visible = true; q.m.scale.setScalar(q.m.userData.s * (.7 + q.life)); }); },
      dispose: () => { G.parent && G.parent.remove(G); if (rejilla) rubor.forEach(m => m.geometry.dispose()); G.traverse(o => o.material && o.material.dispose()); } }; };
  // ---------- brillo de los ojos ----------
  // Un solo plano por ojo para el reflejo principal, el punto y la luz del iris.
  let SPT = null, SPTFiesta = null;
  const spTex = fiesta => {
    const prev = fiesta ? SPTFiesta : SPT;
    if (prev) return prev;
    const TH = T(), cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const g = cv.getContext('2d');
    const light = (x, y, rx, ry, angle, colors) => {
      g.save(); g.translate(x, y); g.rotate(angle); g.scale(rx, ry);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (const [at, color] of colors) gr.addColorStop(at, color);
      g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore();
    };
    if (fiesta) {
      // Cielo en la mitad inferior, reflejo de la ventana y una chispa.
      // La zona oscura deja leer la pupila y el brillo ya pintado en el modelo.
      light(64, 85, 41, 25, 0, [[0, '#76d6fc75'], [.59, '#4c9fd33c'], [1, '#609bdd00']]);
      g.beginPath(); g.ellipse(64, 58, 38, 41, 0, .26 * Math.PI, .74 * Math.PI);
      g.lineCap = 'round'; g.lineWidth = 4;
      const reflejo = g.createLinearGradient(32, 98, 96, 98);
      reflejo.addColorStop(0, '#9addff00'); reflejo.addColorStop(.48, '#bdedffba'); reflejo.addColorStop(1, '#99deff00');
      g.strokeStyle = reflejo; g.stroke();
      light(49, 47, 20, 17, -.43, [[0, '#ffffff'], [.43, '#fffff9fa'], [.61, '#fff8e6bf'], [1, '#f9eaff00']]);
      light(75, 70, 7, 7, 0, [[0, '#ffffff'], [.49, '#eefcffff'], [1, '#dbf8ff00']]);
      SPTFiesta = new TH.CanvasTexture(cv);
      SPTFiesta.colorSpace = TH.SRGBColorSpace || SPTFiesta.colorSpace;
      return SPTFiesta;
    }
    light(66, 95, 44, 21, 0, [[0, '#99d8ff69'], [.52, '#76bcf738'], [1, '#69bfff00']]);
    light(46, 43, 23, 16, -.48, [[0, '#ffffff'], [.6, '#fffef9f8'], [.78, '#fffae9b0'], [1, '#fff9ee00']]);
    light(84, 79, 8, 8, 0, [[0, '#ffffff'], [.48, '#f6ffffdc'], [1, '#eefcff00']]);
    SPT = new TH.CanvasTexture(cv);
    SPT.colorSpace = TH.SRGBColorSpace || SPT.colorSpace;
    return SPT;
  };
  // Medidas sobre las caras originales de Fiesta en radios del ojo.
  // El centro de un párpado no siempre coincide con el del iris. Los
  // valores son desplazamiento hacia la nariz, altura, ancho y alto.
  // Tengu tiene el ojo derecho más cerca del pico y más alto que el otro.
  const iris = {
    tengu: [.44, -.09, .63, .68], tenguDer: [.035, -.14, .63, .67],
    ryu: [.22, -.045, .75, .77],
    kappa: [.14, -.035, .79, .83], kitsune: [.10, 0, .85, .83],
    komaa: [.08, -.035, .78, .75], komaun: [.10, -.025, .80, .77],
    neko: [.105, -.045, .85, .83], inoshishi: [.14, -.07, .81, .77],
    grulla: [.09, -.01, .84, .83], raijin: [.08, -.05, .85, .81],
    geisha: [.11, -.04, .86, .81], fenix: [.1, -.08, .79, .83]
  };
  // El iris usa las mismas coordenadas que el párpado. Viaja con la piel y
  // sigue la prueba de profundidad de la cabeza, incluso al cruzar un brazo.
  // El color corresponde al arco inferior del iris, no al centro de la pupila.
  const curvas = {
    neko:[.03,.045,.92,.93], kitsune:[.045,.08,.92,.93], zumian:[.015,.09,.93,.96],
    ryu:[.17,.06,.78,.91], kappa:[.02,.075,.88,.94], komaa:[.015,.04,.84,.87],
    komaun:[.025,.08,.90,.96], raijin:[.055,.09,.9,.96], geisha:[.04,.025,.9,.87],
    fenix:[.055,.05,.83,.9], inoshishi:[.1,.015,.85,.91],
    tengu:[.32,.035,.64,.71]
  };
  const tonosIris = {
    neko:0x81d7cb, kitsune:0xed9c70, kappa:0x9acbd3, ryu:0x88cdef,
    samurai:0xbf91c2, zumian:0xd19c6e, kodama:0x89d7c0, geisha:0x9672b5,
    komaa:0xecbd74, komaun:0xf2a563, inoshishi:0xe2a072, raijin:0x96a0f0,
    fenix:0xf4a15d, tengu:0xc095ec, grulla:0x85caeb
  };
  const ojos = new WeakMap();
  // Una sola pasada en el material del cuerpo. El programa se comparte
  // entre colores y miradas. Cada copia dispone de sus propios parámetros.
  C.iris = o => {
    const luz = ojos.get(o);
    if (!luz) return;
    const m = o.material, preparar = m.onBeforeCompile, clave = m.customProgramCacheKey();
    m.customProgramCacheKey = () => clave + ':iris';
    m.onBeforeCompile = function(sh, renderer) {
      preparar.call(this, sh, renderer);
      sh.uniforms.uFzOjo = luz.ojo;
      sh.uniforms.uFzFoco = luz.foco;
      sh.uniforms.uFzPremio = luz.premio;
      sh.uniforms.uFzTono = luz.tono;
      sh.uniforms.uFzActitud = luz.expresion;
      sh.uniforms.uFzAnimo = luz.animo;
      sh.uniforms.uFzGuino = luz.guino;
      sh.uniforms.uFzVigneta = luz.vigneta;
      sh.uniforms.uFzAve = luz.ave;
      sh.vertexShader = 'uniform vec3 uFzGuino; attribute vec3 fzIris; varying vec3 vFzIris;\n' + sh.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n vFzIris = fzIris;')
        .replace('#include <morphtarget_vertex>', `
          #include <morphtarget_vertex>
          #ifdef USE_MORPHTARGETS
            float ladoFz = sign(fzIris.z);
            float gestoFz = ladoFz * uFzGuino.x;
            // El guiño aprovecha el arco completo de la risa de un lado.
            if (gestoFz > .002) transformed += getMorph(gl_VertexID, 1, 0).xyz * gestoFz;
            if (ladoFz * uFzGuino.y > .002) transformed += getMorph(gl_VertexID, 4, 0).xyz * (ladoFz*uFzGuino.y);
          #endif
        `);
      sh.fragmentShader = 'uniform float uFzAve; uniform vec3 uFzVigneta; uniform vec3 uFzGuino; varying vec3 vFzIris; uniform vec3 uFzOjo, uFzTono, uFzPremio, uFzActitud, uFzAnimo; uniform float uFzFoco;\n' + sh.fragmentShader
        .replace('#include <opaque_fragment>', `
          if (abs(vFzIris.z) > .74) {
            vec2 q = vFzIris.xy;
            vec2 p = q - uFzOjo.xy;
            p.x-=sign(vFzIris.z)*uFzAnimo.y;
            float d = length(p);
            float aro = smoothstep(.43,.61,d-uFzFoco) * (1. - smoothstep(.75,.94,d));
            float luz = smoothstep(-.03, .83, -p.y);
            vec3 tinta = vec3(.010,.006,.021) + uFzTono * (.045 + .52 * luz) * aro;
            // La frente oscurece la parte alta. Dos reflejos desiguales de
            // borde suave se desplazan menos que la pupila al enfocar.
            vec2 h = q - .52 * uFzOjo.xy;
            tinta += vec3(.040,.043,.066) * smoothstep(.28, .83, p.y);
            float ventana = length((h - vec2(-.30,.31))*vec2(1.,1.13));
            float punto = length(h - vec2(.28,-.13));
            tinta = mix(tinta, vec3(.89,.98,1.), (1. - smoothstep(.066,.135,punto))*(1. - uFzPremio.z));
            tinta = mix(tinta, vec3(1.14,1.10,.94), 1. - smoothstep(.19,.29,ventana));
            // Un reflejo del premio se desliza sobre el iris al bajar a
            // las manos. Cuatro puntas curvas dentro de la propia córnea,
            // sin otra malla ni un plano que pueda atravesar el párpado.
            if (uFzPremio.z > .01) {
              vec2 v = abs(h - uFzPremio.xy) * vec2(1.14,.91);
              float cruz = max(v.x,v.y) + 2.45 * min(v.x,v.y) + 3.8 * v.x*v.y;
              float luzPremio = uFzPremio.z;
              float halo = 1. - smoothstep(.02,.63,length(v));
              float radio = .16 + .31 * luzPremio;
              tinta += luzPremio * (vec3(.62,.27,.03) * halo*halo + vec3(.28,.11,.015)*luz*aro);
              tinta = mix(tinta,vec3(1.22,.93,.46),luzPremio*(1.-smoothstep(radio-.12,radio+.07,cruz)));
            }
            // La luz viaja en la córnea sin escalarla. El borde inferior
            // refleja la escena al sonreír y retiene humedad al apenarse.
            float risaFz=uFzActitud.x, penaFz=uFzActitud.y, retoFz=uFzActitud.z;
            float filoFz=(1.-smoothstep(.028,.092,abs(d-.742)))*smoothstep(.31,.72,-p.y);
            float lagrima=(1.-smoothstep(.072,.179,length((h-vec2(.24,-.61))*vec2(.65,1.26))));
            vec3 reflejoFz=mix(uFzTono,vec3(1.,.6,.153),.48*risaFz);
            tinta+=reflejoFz*(.26+.58*risaFz+.39*penaFz)*filoFz;
            tinta+=vec3(.59,.84,1.)*lagrima*penaFz;
            float superior=smoothstep(.08,.69,p.y);
            tinta*=1.-.31*retoFz*superior;
            float brilloFz=1.-smoothstep(.018,.076,abs(h.y-.37+.52*h.x));
            tinta+=brilloFz*vec3(.47,.36,.14)*risaFz*(1.-smoothstep(.04,.36,ventana));
            // Una media luna cálida al recibir un objeto. Con el párpado
            // entornado, la sombra avanza por la córnea sin pisar la piel.
            float albaFz=max(0.,uFzAnimo.x);
            float sombraFz=max(0.,-uFzAnimo.x);
            float lunaFz=aro*smoothstep(.1,.65,-p.y);
            tinta+=lunaFz*(vec3(.72,.36,.07)*albaFz+vec3(.11,.23,.64)*sombraFz);
            tinta*=1.-.35*uFzAnimo.z*smoothstep(.09,.66,q.y);
            float borde = (1. - smoothstep(.81,1.01,length(q))) * smoothstep(.74,.996,abs(vFzIris.z));
            // Al plegar el párpado, el brillo pintado de algunos GLB
            // quedaba blanco o rojo bajo las pestañas. Usar la tinta de
            // la propia córnea hasta recuperar la apertura.
            float guinoFz = sign(vFzIris.z)*uFzGuino.x;
            float cerradoFz = max(1.-uFzOjo.z,smoothstep(.33,.66,guinoFz));
            float lineaFz = (1.-smoothstep(.98,1.30,length(q*vec2(.94,1.18))))*smoothstep(.74,.94,abs(vFzIris.z));
            vec3 peloFz = vec3(.027,.013,.026)+.015*uFzTono;
            // El chiste queda dentro de la córnea del modelo. Un parpadeo
            // cierra también el dibujo. El resto del cuerpo no cambia.
            if (uFzVigneta.x>.5 && uFzVigneta.y>.001) {
              float tipo=uFzVigneta.x;
              float fuerza=uFzVigneta.y*(1.-cerradoFz);
              vec3 trazo=vec3(.022,.009,.031);
              vec3 papel=mix(vec3(.64,.72,.86),vec3(1.,.97,.88),smoothstep(.91,1.59,1.36-q.y));
              vec3 dibujo=tinta;
              if(tipo<1.5){
                // Ilusión. Dos reflejos en forma de estrella sobre el iris.
                vec2 v=abs(h-vec2(-.21,.23));
                float luz=1.-smoothstep(.415,.50,max(v.x,v.y)+2.8*min(v.x,v.y));
                dibujo+=vec3(.24,.11,.03)*aro;
                dibujo=mix(dibujo,vec3(1.45,1.16,.71),luz);
                dibujo+=vec3(.8,.61,.48)*(1.-smoothstep(.1,.19,length(h-vec2(.27,-.34))));
              }else if(tipo<2.5){
                // Sorpresa. Un punto pequeño se queda arriba al mirar de lado.
                float punto=length((p-vec2(uFzVigneta.z*.16,.13))*vec2(1.,.87));
                dibujo=mix(papel,trazo,1.-smoothstep(.145,.213,punto));
              }else if(tipo<3.5){
                // Frustración: el ángulo de las cejas se refleja en los ojos.
                float l=q.y+.39*q.x*sign(vFzIris.z)-.14;
                dibujo=mix(papel,trazo,smoothstep(-.065,.047,l));
              }else if(tipo<4.5){
                // Lagrimón cómico y borde de agua al que llega la luz.
                float agua=-q.y-.14+.092*sin(5.*q.x+uFzVigneta.z);
                dibujo=mix(papel,vec3(.21,.64,1.),smoothstep(.00,.12,agua));
                dibujo+=vec3(.6,.7,.75)*(1.-smoothstep(.02,.095,abs(agua)));
              }else if(tipo<5.5){
                dibujo=papel;
              }else if(tipo<6.5){
                // Incredulidad: el iris queda al lado y el párpado a media asta.
                float l=q.y-.13+.083*q.x*sign(vFzIris.z);
                float punto=length(p-vec2(.27*uFzVigneta.z,.02));
                dibujo=mix(papel,trazo,1.-smoothstep(.38,.46,punto));
                dibujo=mix(dibujo,trazo,smoothstep(-.06,.055,l));
              }else{
                // El jabalí lleva cejas gruesas y el hocico muy alto.
                // Dejar el iris entero entre ambos y conservar el ámbar.
                float susto=step(7.5,tipo);
                vec2 centro=vec2(.035*uFzVigneta.z,mix(-.12,.04,susto));
                vec2 ojo=(q-centro)*vec2(1.,.90);
                float radio=mix(.74,.54,susto);
                float r=length(ojo)/radio;
                vec3 miel=mix(vec3(.035,.013,.027),vec3(.63,.27,.053),smoothstep(.04,.62,-ojo.y));
                vec3 iris=mix(miel,trazo,smoothstep(.77,.94,r));
                iris=mix(trazo,iris,smoothstep(.47,.61,r));
                dibujo=mix(iris,mix(papel,vec3(.79,.63,.48),.18),smoothstep(.88,1.055,r));
                float brillo=1.-smoothstep(.119,.222,length(ojo-vec2(-.16,.19)));
                dibujo=mix(dibujo,vec3(1.,1.,.98),brillo);
                dibujo+=vec3(.76,.88,1.)*(1.-smoothstep(.046,.13,length(ojo-vec2(.145,-.114))));
                if(susto<.5){
                  float lagrima=abs(q.y+.64-.067*cos(4.*q.x));
                  dibujo+=vec3(.31,.49,.58)*(1.-smoothstep(.025,.122,lagrima));
                }
              }
              tinta=mix(tinta,dibujo,fuerza);
            }
            outgoingLight = mix(outgoingLight,tinta,borde);
            outgoingLight = mix(outgoingLight,peloFz,lineaFz*cerradoFz);
          }
          // Al cerrar el ojo también se recoge el margen blanco pintado
          // fuera del iris. La pestaña curva conserva su trazo oscuro.
          if (uFzAve>.5 && abs(vFzIris.z)>.0001) {
            float lado=sign(vFzIris.z);
            float k=max(1.-uFzOjo.z,smoothstep(.51,.86,lado*uFzGuino.x));
            if(k>.005){
              bool cuervo=uFzAve<1.5;
              // Solo la esclerótica. La frente del fénix es coral y la
              // pintura clara del cuervo se prolonga hacia la sien.
              float blanco=cuervo ? smoothstep(.081,.167,min(diffuseColor.r,diffuseColor.g))
                                  : smoothstep(.22,.42,min(diffuseColor.g,diffuseColor.b));
              vec3 tinta=cuervo?vec3(.012,.006,.023):vec3(.059,.009,.026);
              float cerca=1.-smoothstep(1.62,2.50,abs(vFzIris.y));
              float borde=1.-smoothstep(2.44,3.94,abs(vFzIris.x));
              float plumaje=cuervo ? max(cerca*borde,smoothstep(.23,.58,min(diffuseColor.r,diffuseColor.g))) : cerca*borde;
              outgoingLight=mix(outgoingLight,tinta,blanco*k*plumaje);
            }
          }
          // Tengu duda. La esclerótica llega más lejos que la córnea. El
          // párpado se extiende sobre ese borde claro, sin pintar encima
          // de las plumas oscuras de la sien ni cortar en seco junto al pico.
          if (uFzGuino.z>.005 && vFzIris.z<-.08) {
            vec2 q=vFzIris.xy;
            float alturaFz=q.y-2.13+2.02*uFzGuino.z+.12*q.x+.038*q.x*q.x;
            float radioFz=length((q-vec2(.39,.02))*vec2(.49,.62));
            float pliegueFz=(1.-smoothstep(.78,1.12,radioFz))*smoothstep(.65,.93,-vFzIris.z);
            float blancoFz=smoothstep(.046,.094,min(diffuseColor.r,diffuseColor.g));
            float cubreFz=max(pliegueFz,blancoFz*smoothstep(.08,.21,-vFzIris.z));
            float filoFz=smoothstep(-.052,.041,alturaFz)*smoothstep(.01,.26,uFzGuino.z);
            vec3 plumaFz=mix(vec3(.013,.008,.021),vec3(.056,.061,.083),smoothstep(.045,.25,alturaFz));
            outgoingLight=mix(outgoingLight,plumaFz,cubreFz*filoFz);
          }
          #include <opaque_fragment>`);
    };
    m.needsUpdate = true;
  };
  const sparkle = (e, EE, { par, inv }, fiesta, key) => {
    const TH = T(), V = a => new TH.Vector3(...a);
    const c = V(e.c), N = V(EE[0].n).add(V(EE[1].n)).normalize();
    const U = new TH.Vector3().crossVectors(N, V(EE[1].c).sub(V(EE[0].c))).normalize();
    if (U.y < 0) U.negate();
    const R = new TH.Vector3().crossVectors(U, N).normalize();
    const [rx, ry] = e.r;
    const perfil = fiesta && (key === 'fz:tengu' && e === EE[1] ? iris.tenguDer : iris[key.slice(3)]);
    const [inset, lift, sx, sy] = fiesta ? perfil || [.07, -.02, .89, .88] : [0, 0, 1, 1];
    const lado = fiesta ? Math.sign(V(EE[e === EE[0] ? 1 : 0].c).sub(c).dot(R)) : 0;
    const center = c.clone().addScaledVector(N, Math.max(rx, ry) * (fiesta ? .11 : .18))
      .addScaledVector(R, inset * lado * rx).addScaledVector(U, lift * ry).applyMatrix4(inv);
    const right = c.clone().addScaledVector(R, rx).applyMatrix4(inv).sub(c.clone().applyMatrix4(inv));
    const up = c.clone().addScaledVector(U, ry).applyMatrix4(inv).sub(c.clone().applyMatrix4(inv));
    const corner = (x, y) => center.clone().addScaledVector(right, x * sx).addScaledVector(up, y * sy).toArray();
    const g = new TH.BufferGeometry();
    g.setAttribute('position', new TH.Float32BufferAttribute([
      ...corner(-1, -1), ...corner(1, -1), ...corner(1, 1),
      ...corner(-1, -1), ...corner(1, 1), ...corner(-1, 1)
    ], 3));
    g.setAttribute('uv', new TH.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
    const m = new TH.MeshBasicMaterial({ map: spTex(fiesta), transparent: true, depthWrite: false, toneMapped: false,
      side: TH.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
    m.userData.rim = 1;
    // El reflejo es un plano sin espesor. Sus dos caras no necesitan pasadas separadas.
    if (fiesta) m.forceSinglePass = true;
    const me = new TH.Mesh(g, m);
    me.renderOrder = 4; me.frustumCulled = false; me.userData.cara = 1;
    par.add(me);
    // Desplazamiento mínimo de la luz con el giro de la cabeza, sin estirar la textura de la piel.
    // Al ver un hocico de perfil, el ojo lejano puede estar oculto aunque
    // el plano frontal siga visible. Atenuar según la normal de cada iris.
    const normal = (fiesta ? V(e.n) : N.clone()).transformDirection(inv);
    const view = new TH.Vector3(), axis = new TH.Vector3(), pos = new TH.Vector3();
    let alpha = 1, x = 0, y = 0;
    me.onBeforeRender = (renderer, scene, cam) => {
      view.setFromMatrixPosition(cam.matrixWorld).sub(pos.copy(center).applyMatrix4(par.matrixWorld)).normalize();
      const facing = view.dot(axis.copy(normal).transformDirection(par.matrixWorld));
      m.opacity = alpha * (fiesta ? sm(.46, .78, facing) : sm(.28, .6, facing));
      m.depthTest = facing < (fiesta ? .54 : .55);
      x = (fiesta ? .057 * sx : .12) * view.dot(axis.copy(right).transformDirection(par.matrixWorld));
      y = (fiesta ? .05 * sy : .09) * view.dot(axis.copy(up).transformDirection(par.matrixWorld));
    };
    return {
      set: (op, k) => {
        alpha = op;
        me.visible = op > .02;
        if (me.visible) me.position.lerp(pos.copy(right).multiplyScalar(x).addScaledVector(up, y), k);
      },
      dispose: () => { par.remove(me); g.dispose(); m.dispose(); }
    };
  };
  // Sólo la reacción de escucha comparte este muestreo lento. La boca conserva
  // la lectura individual del reloj de audio en cada cuadro.
  // Ataque, duración, intensidad de la risa y apertura en reposo. No se
  // altera la mandíbula cuando el personaje está pronunciando una frase.
  const risas = {
    neko: [95,380,.7,.26], kitsune: [130,485,.76,.31],
    samurai: [200,620,.42,.12], zumian: [165,540,.92,.42],
    inoshishi: [95,420,.88,.4], geisha: [210,610,.53,.19],
    buda: [282,710,.44,.17], monje: [270,630,.38,.15], tengu: [140,400,.66,.23],
    kappa: [155,465,.8,.32], kodama: [190,510,.56,.21],
    komaa: [90,490,.94,.4], komaun: [180,580,.46,.12],
    raijin: [100,410,.96,.45], ryu: [250,650,.62,.28],
    fenix: [130,530,.9,.39], grulla: [215,560,.52,.2]
  };
  // Amplitudes en Fiesta. El cierre de risa, la ceja, la apertura por
  // sorpresa y la mandíbula se calibran según la forma real de cada cara.
  // En los ojos saltones conviene conservar iris incluso en la carcajada.
  // El ojo llega primero. La barbilla y las orejas siguen con el retardo
  // propio del personaje. Los ángulos se suman sólo sobre la espera.
  // Tiempo de respuesta, ladeo, asentimiento, mano, entusiasmo y segundo gesto.
  const actores={
    neko:      [.37, .203,.132, 1,.93,.42],
    kitsune:   [.52,-.189,.114,-1,.81,.29],
    zumian:    [.56, .086,.218, 1,.82,.32],
    geisha:    [.64, .127,.164, 1,.65,.14],
    tengu:     [.45,-.115,.162,-1,.76,.33],
    kappa:     [.43, .167,.178,-1,.93,.54],
    grulla:    [.67,-.097,.185, 1,.55,.18],
    inoshishi: [.36,-.105,.198, 1,.96,.66],
    raijin:    [.41, .118,.146, 1,1,.60],
    komaa:     [.39, .152,.136,-1,.95,.59],
    komaun:    [.62,-.145,.143, 1,.64,.20],
    fenix:     [.42,-.164,.143,-1,.83,.49],
    ryu:       [.57,-.115,.136, 1,.81,.36],
    samurai:   [.55, .078,.170,-1,.61,.18],
    buda:      [.69, .057,.182,-1,.52,.19],
    monje:     [.75,-.103,.213, 1,.47,.11],
    kodama:    [.61, .184,.146,-1,.82,.41]
  };
  const actuar = id => {
    const datos=actores[id];
    if(!datos)return;
    const [largo,ladeo,barbilla,mano,energia,eco]=datos;
    const r={alto:0,giro:0,lado:0,pata:0,codo:0,oreja:0,mira:0,brillo:0,risa:0,pena:0,ceja:0};
    let anterior='',edad=0;
    return (dt,clave,t,objetivo,esPropio) => {
      if(clave!==anterior){anterior=clave;edad=0;}
      edad+=Math.min(dt,.075);
      const gana=clave==='win'||clave==='happy';
      const saluda=clave==='smile'||clave==='ilusion';
      const pena=clave==='sad'||clave==='cry'||clave==='hurt';
      const duda=clave==='wow'||clave==='shock';
      const listo=clave==='focus'||clave==='effort'||clave==='angry';
      // Las reacciones breves no reinician la actuación si se encadenan
      // varios objetos. Los temporizadores del juego nunca se prolongan.
      const u=(esPropio ? Math.max(0,t) : edad)/largo;
      const ve=sm(0,.23,u)-sm(.28,.69,u);
      const responde=sm(.09,.45,u)-sm(.57,1.19,u);
      const asiente=sm(.43,.81,u)-sm(.83,1.33,u);
      const segundo=eco*(sm(.83,1.18,u)-sm(1.2,1.66,u));
      const espera=sm(0,.56,u);
      const lado=Math.abs(objetivo)>.065?Math.sign(objetivo):mano;
      let alza=0,vuelta=0,inclina=0,pata=0,codo=0,ojos=0,oreja=0,brillo=0,risa=0,baja=0,ceja=0;
      if(gana||saluda){
        const fuerza=gana?1:.82;
        const hombro=(responde+.31*segundo)*fuerza;
        alza=barbilla*(1.09*responde-.58*asiente+segundo+.19*espera)*fuerza;
        vuelta=lado*(.135*ve-.09*asiente+.052*espera)*fuerza;
        inclina=ladeo*(1.09*responde-.61*asiente+.68*segundo+.23*espera);
        pata=energia*(hombro+.32*asiente);
        codo=energia*(.41*ve+.76*responde+.34*segundo);
        ojos=lado*(.118*ve-.046*asiente);
        oreja=lado*(.72*ve-.34*asiente+segundo);
        brillo=energia*(.27*espera+.58*ve+.55*asiente);
        risa=energia*(.42*espera+.55*responde+.32*segundo)*fuerza;
      }else if(pena){
        // Mira al suelo, suelta el aire y vuelve a buscar al compañero.
        alza=-barbilla*(.39*ve+1.22*responde+.31*espera-.54*segundo);
        vuelta=-lado*.105*asiente;
        inclina=-ladeo*(.71*responde+.44*asiente);
        ojos=lado*(-.083*ve+.118*asiente);
        oreja=-lado*.32*ve;
        baja=.46*espera+.48*responde;
        pata=-.32*responde;
        codo=.15*asiente;
      }else if(duda||listo){
        alza=barbilla*(duda ? .95*ve+.65*responde-.37*asiente : -.82*responde-.23*espera);
        vuelta=lado*(.12*ve-.11*segundo);
        inclina=ladeo*(duda ? responde-.42*asiente : -.46*responde);
        ojos=lado*(.102*ve-.087*asiente);
        pata=energia*(duda ? .72 : .38)*responde;
        codo=energia*((duda ? .56 : .95)*responde+.23*espera);
        oreja=lado*.79*ve;
        ceja=listo ? .47*responde+.38*espera : 0;
        brillo=duda ? .73*ve+.38*responde : 0;
      }
      const sigue=1-Math.exp(-dt*(18.8-6*largo)), pronto=1-Math.exp(-dt*24);
      r.alto+=(alza-r.alto)*sigue;
      r.giro+=(vuelta-r.giro)*sigue;
      r.lado+=(inclina-r.lado)*sigue;
      r.pata+=(pata-r.pata)*sigue;
      r.codo+=(codo-r.codo)*sigue;
      r.mira+=(ojos-r.mira)*pronto;
      r.oreja+=(oreja-r.oreja)*sigue;
      r.brillo+=(brillo-r.brillo)*pronto;
      r.risa+=(risa-r.risa)*sigue;
      r.pena+=(baja-r.pena)*sigue;
      r.ceja+=(ceja-r.ceja)*sigue;
      return r;
    };
  };
  // Tiempo de reacción, calor de la cara, amplitud de la mirada y recogida
  // del párpado. El monje conserva los ojos cerrados de su pintura.
  const miradaViva = {
    neko:     [1.19,.64,1.15,.93], kitsune:   [1.13,.96,1.08,.76],
    kodama:   [ .89,.80, .92,.72], kappa:     [1.07,.91, .84,.87],
    ryu:      [ .97,.86, .94,.76], inoshishi: [1.02,.95, .82,.85],
    komaa:    [1.12,.87, .99,.94], komaun:    [ .92,.81, .72,.67],
    raijin:   [1.15,.78, .99,.77], geisha:    [ .90,.71, .84,.86],
    tengu:    [ .97,.56, .64,.77], samurai:   [1.05,.74, .72,.78],
    zumian:   [ .81,.61, .76,.66], monje:     [ .80,.71, .60,0],
    fenix:    [1.08,.79, .88,.86], grulla:    [ .94,.68, .83,.71],
    buda:     [ .83,.51, .62,0]
  };
  // Un estado por copia de la ficha. El azar local tampoco consume tiradas
  // del tablero y la secuencia solo cambia al comenzar otra reacción.
  // Tiempo del acento y predisposición al guiño. En las caras más
  // solemnes sólo se levanta la ceja del lado contrario.
  const complicidad={
    neko:[.38,1], kitsune:[.50,.92], kappa:[.41,.86], kodama:[.56,.72],
    inoshishi:[.32,.43], komaa:[.36,.55], komaun:[.55,.32], ryu:[.61,.33],
    geisha:[.57,.72], samurai:[.49,.13], zumian:[.44,.55], raijin:[.33,.49],
    fenix:[.46,.83], grulla:[.62,.19], tengu:[.43,.75]
  };
  // Articular una frase con la mirada y las mejillas. Cada modelo tiene
  // un acento propio que se sostiene después de la consonante. El desfase
  // es temporal, no depende del número de fotogramas de la pantalla.
  function hablarConOjos(id){
    const firma=miradaViva[id];
    if(!firma)return null;
    const [velocidad,tono,detalle,cierre]=firma;
    const gesto={asombro:0,sonrisa:0,ceja:0,alto:0,luz:0};
    let presion=0,cola=0,atencion=0;
    return (dt,vocal,aire,acento,labio,escucha)=>{
      const fuente=Math.min(1,vocal*(1-.45*aire)+acento*.62);
      presion+=(fuente-presion)*(1-Math.exp(-dt*velocidad*(fuente>presion?21:6)));
      cola+=(presion-cola)*(1-Math.exp(-dt*6.8*velocidad));
      atencion+=(escucha-atencion)*(1-Math.exp(-dt*(escucha>atencion?11:5)));
      const inicio=Math.max(0,presion-cola), cede=Math.max(0,cola-presion);
      gesto.asombro=detalle*(.38*inicio+.18*presion+.26*atencion);
      gesto.sonrisa=tono*(.21*cola+.29*cede+.15*atencion)*(1-.69*labio);
      gesto.ceja=cierre*(.38*cede+.28*atencion)*(1-inicio);
      gesto.alto=.058*detalle*inicio-.054*tono*cede+.028*atencion;
      gesto.luz=.53*presion+.36*atencion;
      return gesto;
    };
  }
  function matizar(id,semilla) {
    const perfil=miradaViva[id];
    if(!perfil)return null;
    const [ritmo,tono,curiosidad,cierre]=perfil;
    let sem=(semilla*997 + id.charCodeAt(0)*149 + id.length*181)>>>0;
    const variar=()=>((sem=(Math.imul(sem,1664525)+1013904223)>>>0)/4294967296);
    const firma=complicidad[id];
    let anterior='',edad=0,lado=1,energia=1,pausa=2+variar()*3,gesto=0;
    let concede=false, descanso=0, desfase=0, estreno=true;
    const m={x:0,y:0,calor:0,foco:0,mirada:0,luz:0,parpado:0,guino:0,ceja:0,sonrisa:0,duda:0};
    return (dt,cur,r,cerca,libre,habla,frase)=>{
      const gana=cur==='happy'||cur==='smile'||cur==='win'||cur==='ilusion';
      const pena=cur==='sad'||cur==='cry';
      const atento=cur==='focus'||cur==='angry'||cur==='effort';
      const sorpresa=cur==='shock'||cur==='wow';
      const entrega=r?.sorpresa!=null && !r.encuentro;
      const triste=entrega?r.pierde||r.pena>0:pena||r?.consuelo>.14;
      const evento=entrega?(triste?'pierde':r.sello?'sello':r.objeto?'objeto':'moneda'):
        r?.dialoga?'charla':cerca?'saludo':triste?'pena':gana?'gana':sorpresa?'asombro':atento?'reto':'';
      if(evento!==anterior || (entrega&&r.fase!=null&&r.fase<gesto-.05)){
        anterior=evento;edad=0;
        lado=variar()>.5?1:-1;
        energia=.8+.2*variar();
        pausa=2+3.6*variar();
        // Un gesto por reacción. Si se repite enseguida contesta con la
        // ceja. Los personajes serenos conservan los dos ojos atentos.
        concede=firma && firma[1]>.60 && descanso<=0 &&
          ((estreno && cur==='win') || variar()<firma[1]);
        desfase=(variar()-.5)*.065;
      }
      gesto=entrega?r.fase||0:0;
      edad+=dt;descanso-=dt;
      const t=entrega && Number.isFinite(r.fase) ? r.fase*(.9+.1*ritmo) : edad*ritmo;
      const acento=sm(.01,.13,t)-sm(.14,.34,t);
      const eco=sm(.14,.36,t)-sm(.41,.68,t);
      const suspiro=sm(.4,.67,t)-sm(.74,1.08,t);
      const testigo=entrega&&!r.propio;
      const fuerza=energia*(testigo?.48:1);
      const penaCara=triste?(entrega?r.pena||0:r?.consuelo||eco+.53*suspiro):0;
      const gozo=triste ? 0 : entrega ? r.sonrisa||0 : r?.risa||((gana||cerca) ? .63*eco+.78*suspiro : 0);
      const ve=entrega?r.sorpresa:acento;
      // Al perder, Tengu mira de reojo, levanta una sola ceja y comprueba
      // incrédulo dónde cayó la moneda. La duda usa su reloj local incluso
      // si se deja un premio en pausa. Fénix conserva la mirada simétrica.
      const duda=id==='tengu' && !testigo && (evento==='pierde'||(evento==='pena'&&cur==='sad'));
      const acoge=duda ? sm(.12,.32,edad)-sm(.50,.83,edad) : 0;
      const reojo=duda ? sm(.04,.14,edad)-sm(.33,.61,edad) : 0;
      let x=0,y=0,parpado=0,calor=0,foco=0,luz=0,sonrisa=0;
      if(evento){
        if(triste) {
          // La moneda cae. Primero la sigue, luego mira un instante hacia
          // un lado, toma aire y vuelve a buscar al otro jugador.
          x=duda ? -.31*reojo : lado*.093*eco;
          y=duda ? .16*reojo-.085*acoge : .07*ve-.112*penaCara+.073*suspiro;
          parpado=.08*penaCara+.10*eco;
          calor=.12*ve+.13*penaCara;
          foco=-.079*ve+.091*penaCara;
          luz=-penaCara;
        } else if(atento&&!entrega&&!cerca){
          foco=-.109*eco-.052*suspiro;
          parpado=.13*eco;
          y=-.05*eco+.024*suspiro;
        } else {
          // El destello tira del ojo un instante antes que la sonrisa.
          // Al sostener el objeto los dos ojos convergen ligeramente.
          const objeto=entrega&&r.objeto;
          y=.083*ve+(objeto?-.084:.055)*eco-.045*suspiro;
          x=lado*(objeto?.079:.043)*suspiro;
          foco=.13*ve+.075*gozo-(objeto?.09:0)*eco;
          calor=gozo*(r?.sello ? .39 : .31)+.06*eco;
          parpado=(objeto?.145:.105)*suspiro;
          sonrisa=.18*eco+.38*suspiro;
          luz=.67*ve+.74*gozo;
        }
      }else if(libre&&!habla){
        // Mirada de reojo ocasional, con una corrección breve en lugar
        // de un recorrido sinusoidal perpetuo. Cede al llegar un objetivo.
        pausa-=dt*ritmo;
        if(pausa<=0){
          const u=-pausa;
          const busca=sm(0,.07,u)-sm(.30,.52,u);
          x=lado*.097*busca;
          y=.034*busca-.032*(sm(.16,.21,u)-sm(.25,.46,u));
          foco=.086*busca;
          // Tras encontrar algo con la vista tarda un poco en sonreír.
          sonrisa=.38*(sm(.16,.36,u)-sm(.43,.72,u));
          calor=.24*sonrisa;
          parpado=.11*(sm(.29,.38,u)-sm(.39,.58,u));
          if(u>.72){pausa=2.1+4.2*variar();lado=variar()<.41?lado:-lado;}
        }
      }
      // La ceja sigue las victorias, los encuentros y las alianzas.
      const amable=firma && !triste && !testigo && !r?.desafio &&
        (evento==='sello'||evento==='saludo'||evento==='gana'||r?.pacto>.2);
      // Reloj local independiente del premio. Un cuadro sostenido durante
      // una elección no puede dejar un párpado entrecerrado indefinidamente.
      const fase=amable ? edad*ritmo-firma[0]-desfase : -1;
      const ceja=amable ? sm(-.22,-.01,fase)-sm(.12,.36,fase) : 0;
      // El esfuerzo llega a la ceja con la primera sílaba. El color de
      // la mejilla y la mirada duran lo que tarda en expirar la frase.
      const vocal=frase?.eco||0;
      const silaba=frase?.acento||0;
      if(habla)concede=false;
      if(vocal>.001 || silaba>.001){
        calor+=.22*vocal;
        if(!triste && !atento && !entrega){
          y+=.08*silaba-.03*vocal;
          foco+=.07*silaba;
          luz+=.33*vocal;
          sonrisa+=.30*vocal;
        }
      }
      // La sonrisa de alivio no es un premio. El guiño se reserva
      // para la elección, una victoria o el propio premio.
      const premio=cur==='win'||(entrega && r.propio && !triste);
      if(!premio)concede=false;
      const cierra=concede && amable ? sm(-.087,-.021,fase)-sm(.066,.184,fase) : 0;
      const k=1-Math.exp(-dt*ritmo*22);
      if(cierra>.5){descanso=1.6;estreno=false;}
      m.guino=!premio?0:concede && amable && fase>=-.087 ? lado*cierra : m.guino*(1-k);
      const levanta=.22*silaba+ceja*(concede?.17:.23)+.15*acento*(atento||sorpresa?1:0)+.12*sonrisa;
      m.duda+=(acoge-m.duda)*k;
      m.ceja+=((duda ? .36*acoge : -lado*levanta)-m.ceja)*k;
      m.sonrisa+=(sonrisa*tono*fuerza-m.sonrisa)*(1-Math.exp(-dt*ritmo*11));
      m.x+=(x*fuerza*curiosidad-m.x)*k;m.y+=(y*fuerza*curiosidad-m.y)*k;
      m.foco+=(foco*fuerza-m.foco)*k;
      m.mirada+=((entrega&&r.objeto ? .031*gozo*fuerza : 0)-m.mirada)*k;
      m.luz+=(luz*fuerza-m.luz)*k;
      m.parpado+=(parpado*cierre*fuerza-m.parpado)*k;
      m.calor+=(Math.min(.44,calor*tono*fuerza)-m.calor)*(1-Math.exp(-dt*ritmo*(calor>m.calor?8:3.7)));
      return m;
    };
  }
  const rasgos = {
    neko: [.54, .82, .66, .75], kitsune: [.61, .73, .61, .80],
    tengu: [.34, .69, .52, .86], ryu: [.32, .74, .51, .65],
    geisha: [.62, .81, .62, .76], zumian: [.47, .74, .67, .56],
    kappa: [.43, .78, .56, .72], monje: [0, .57, .38, .72],
    samurai: [.53, .7, .54, .83], inoshishi: [.43, .55, .48, .79],
    kodama: [.68, .79, .7, .81], komaa: [.47, .68, .56, .49],
    komaun: [.53, .81, .52, .7], raijin: [.41, .64, .49, .62],
    fenix: [.46, .65, .52, .82], grulla: [.46, .72, .54, .89],
    buda: [0, .43, .32, .67]
  };
  let heard = null, heardAt = -Infinity;
  const speaker = now => {
    if (K.VOZ.intervencion) return K.VOZ.intervencion()?.k;
    if (now < heardAt || now - heardAt >= 50) {
      heardAt = now;
      heard = null;
      for (const key of K.VOZ.PJS || []) {
        if (K.VOZ.mouth(key) > .09) { heard = key; break; }
      }
    }
    return heard;
  };
  C.attach = (root, bone, d, box, G, opt = {}) => { const TH = T(); if (!C.on || !d || !d.eyes || !TH) return null;
    try { if (bone) root.updateMatrixWorld(true);
      // hueso que de verdad mueve esa parte de la cara: el de más peso en el vértice más cercano (la cara a veces va en «headfront», no en «Head»)
      const bk = (c) => /^fz:/.test(opt.key || '') ? opt.key + '|' + c.x + ',' + c.y + ',' + c.z : null;
      const boneAt = (c) => { if (!bone) return root; const kk = bk(c), nm = kk && MEMO.get(kk); if (nm) { let f = null; root.traverse(o => { if (!f && o.isBone && o.name === nm) f = o; }); if (f) return f; }
        const r = boneAt0(c); if (kk && r && r.isBone && r.name) { let nb = 0; root.traverse(o => { if (o.isBone && o.name === r.name) nb++; }); if (nb === 1) MEMO.set(kk, r.name); } return r; };
      const boneAt0 = (c) => { let best = null, bd = 1e9; const V = new TH.Vector3();
        root.traverse(o => { if (!o.isSkinnedMesh) return; const P = o.geometry.attributes.position, SI = o.geometry.attributes.skinIndex, SW = o.geometry.attributes.skinWeight; if (!P || !SI) return;
          const TM = new TH.Matrix4(), MM = new TH.Matrix4(); for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(vMat(o, i, MM, TM)); const d = V.distanceToSquared(c); if (d < bd) { let w = -1, b = 0; for (let j = 0; j < 4; j++) { const ww = SW.getComponent(i, j); if (ww > w) { w = ww; b = SI.getComponent(i, j); } } bd = d; best = o.skeleton.bones[b]; } } });
        return best || bone; };
      // sin huesos (Arena): los puntos ya están en el espacio del modelo, el parche va directo en él (sirve aunque ya esté escalado)
      const parOf = (pp) => { if (!bone) return { par: root, inv: new TH.Matrix4() }; const b = boneAt(new TH.Vector3(...pp.c)); return { par: b, inv: new TH.Matrix4().copy(b.matrixWorld).invert() }; };
      const fiesta = opt.key?.startsWith('fz:');
      const A = !fiesta && atlas(opt.key, Object.assign({}, d, { mouth: null }), box), eps = (opt.size || 1) * .0035, meshes = [];
      const mk = (pp, tex, mirror) => { const { par, inv } = parOf(pp); const t = tex.clone(); t.needsUpdate = true; const mat = new TH.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .85, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
        if (pp.tint) mat.color.set(pp.tint); const me = new TH.Mesh(patch(pp.g, G, inv, new TH.Vector3(...pp.n), eps, mirror), mat); me.renderOrder = 3; me.frustumCulled = false; me.visible = false; me.userData.cara = 1; me._c0 = mat.color.clone(); par.add(me);
        // de frente el parche se dibuja encima de todo (si no, el ojo abultado lo atraviesa); de lado vuelve a respetar la profundidad
        const nL = new TH.Vector3(...pp.n).transformDirection(inv), cL = new TH.Vector3(...pp.c).applyMatrix4(inv), nW = new TH.Vector3(), cW = new TH.Vector3(), pW = new TH.Vector3();
        me.onBeforeRender = (r, sc, cam) => { nW.copy(nL).transformDirection(me.parent.matrixWorld); cW.copy(cL).applyMatrix4(me.parent.matrixWorld); const f = nW.dot(pW.setFromMatrixPosition(cam.matrixWorld).sub(cW).normalize()) > .55; if (mat.depthTest === f) { mat.depthTest = !f; } }; meshes.push(me); return me; };
      const sk0 = hex(d.eyes[0].skin), tint = (c) => { const v = hex(c); return new TH.Color(...v.map((x, i) => Math.min(1.25, (x + 4) / (sk0[i] + 4)))); };
      // En Fiesta las caras pintadas se conservan incluso de perfil.
      // Tampoco hace falta reservar el atlas ni las dos rejillas de ojos.
      const eyes = fiesta ? [] : d.eyes.map((e, i) => mk(Object.assign({}, e, { tint: i ? tint(e.skin) : null }), A.tex, i === 1));
      const ancla = parOf(d.eyes[0]);
      const FX = makeFx(root, ancla.par, d, fiesta ? G : 0);
      // Guardar el centro en el hueso de la cara. La ficha puede cambiar
      // de escala y de orientación al entrar en el tablero.
      const centro = fiesta && d.eyes[1] && new TH.Vector3(...d.eyes[0].c)
        .lerp(new TH.Vector3(...d.eyes[1].c), .5).applyMatrix4(ancla.inv);
      const CL = d.closed || opt.closed, MO = CL ? FACE_CLOSED : FACE; let MW = null; // MW: [{mesh, idx}] por cada malla con morphs
      // El modo anterior de brillo sobre el hueso sigue disponible para comparar.
      // La mirada, igual que la voz, pertenece a la instancia de cada personaje.
      const voice = fiesta ? opt.key.slice(3) : null;
      const pupila = fiesta && !CL && tonosIris[voice] && localStorage.kFzBrillo !== '0' && localStorage.kFzIris !== '0'
        ? { ojo:{value:new TH.Vector3(0,0,1)}, tono:{value:new TH.Color(tonosIris[voice])}, foco:{value:0},
            ave:{value:voice==='tengu'?1:voice==='fenix'?2:0},vigneta:{value:new TH.Vector3()},guino:{value:new TH.Vector3()}, premio:{value:new TH.Vector3()},animo:{value:new TH.Vector3()},expresion:{value:new TH.Vector3()} } : null;
      const SP = CL || pupila || localStorage.kFzBrillo === '0' ? [] : d.eyes.map((e, i) => { try { return sparkle(e, d.eyes, parOf(e), fiesta, opt.key); } catch (er) { return null; } }).filter(Boolean);
      const jaw = MT.indexOf('open');
      const risa = voice && risas[voice];
      const perfil = voice && rasgos[voice];
      const ajustarBoca = fiesta && labios[opt.key];
      // La misma personalidad que modula la risa determina el tiempo de reacción.
      const ritmo = risa ? cl(1 + (165 - risa[0]) / 680, .85, 1.12) : 1;
      const dinamica = voice && localStorage.kFzVida !== '0' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      let inicioRisa = 0, movimiento = null, esperaDado = 0;
      // La pose pertenece a la instancia, incluso con dos figuras idénticas.
      let encuentro = null;
      const diccion = { aire:0, acento:0, redondeo:0, cierre:0 };
      const frase=dinamica && actores[voice] ? {mano:actores[voice][3],tono:0,acento:0,eco:0} : null;
      if(frase)root.userData.fraseFiesta=frase;
      let lastSound = -Infinity, listenUntil = -Infinity;
      const listenDelay = voice ? 80 + (voice.charCodeAt(0) % 6) * 16 : 0;
      let listenAt = Infinity;
      const interpretar=dinamica && localStorage.kFzFirmas!=='0' && actuar(voice);
      const mover = conInercia && flexion[opt.key] ? inercia(root, opt.key) : null;
      const ear = ears[opt.key], born = performance.now();
      const animar=dinamica && conInercia && localStorage.kFzFirmas!=='0' &&
        ritmosPunta[opt.key] && animarPuntas(opt.key,root.id||1);
      let vibrisas=null;
      const W = new Float32Array(MT.length), WT = new Float32Array(MT.length);
      let mood = 'idle', until = 0, hold = 'idle', blinkAt = performance.now() + 1500 + Math.random() * 3000, blinkT = -1, dbl = 0, es = -1, last = performance.now();
      const dialogar=dinamica && localStorage.kFzFirmas!=='0' && hablarConOjos(voice);
      const sentir=dinamica && localStorage.kFzFirmas!=='0' && matizar(voice,born + root.id);
      const show = (e) => { if (e === es) return; es = e; eyes.forEach(me => { me.visible = e > 0; me.material.map.offset.set((e % EC) / EC, 1 - (Math.floor(e / EC) + 1) / ER); }); };
      // Puntos locales medidos, no posiciones fijas en pantalla. La gota
      // acompaña al pómulo en el giro y al acercarse la cámara.
      const sienes=centro && d.eyes.map(e=>new TH.Vector3(...e.c).applyMatrix4(ancla.inv));
      const ctl = { meshes,
        sienes: sienes ? (a,b)=>{
          ancla.par.localToWorld(a.copy(sienes[0]));
          ancla.par.localToWorld(b.copy(sienes[1]));
        } : null,
        vigneta: pupila && dinamica ? (tipo,k,lado)=>{
          const gesto=voice==='inoshishi' ? (tipo===6 ? 7 : tipo===2 ? 8 : tipo) : tipo;
          pupila.vigneta.value.set(gesto,k,lado);
        } : null,
        saludoEquipo(t,lado,abrazo=0,venia=0,eco=false,demora=0) {
          if(t==null){encuentro=null;return;}
          if(!encuentro)encuentro={t,lado};
          encuentro.t=t;
          encuentro.abrazo=abrazo;
          encuentro.venia=venia;
          encuentro.eco=eco;
          encuentro.demora=demora;
        },
        ojosMundo: centro ? out => ancla.par.localToWorld(out.copy(centro)) : null,
        // mover la cara: se llama cuando la malla ya está lista (después de pjFix en la Fiesta)
        morph: () => { try { MW = C.morph(root, d, pupila ? { ...opt, pupila } : opt); } catch (e) { console.warn('caras morph', e); MW = null; } return !!MW; },
        // gesto por un rato (secs) o fijo (secs = 0 → se queda hasta otro gesto fijo)
        set: (n, secs) => { movimiento = null; if (!MO[n]) n = 'idle'; if (secs === 0) { hold = n; if (performance.now() > until) mood = n; } else { inicioRisa = performance.now(); mood = n; until = performance.now() + 1000 * (secs || 1.6); } },
        act: (n, secs) => { const m = C.ACT[n]; if (m) { ctl.set(m, secs || (n === 'jump' ? .7 : n === 'fall' ? 2.2 : n === 'dizzy' ? 2.2 : 1.8)); movimiento = n; } },
        tick: (dt, auto, mirada, consuelo) => { const now = performance.now(); dt = cl((now - last) / 1000, 0, .1); last = now; if (now > until && mood !== hold) mood = hold; let cur = mood; if (auto && now > until) cur = auto;
          // El dado suspendido atrae la atención, sin la gota de sudor de
          // un susto. Abrir los ojos primero y luego sonreír. Si el jugador
          // tarda en saltar, recuperar el parpadeo en lugar de quedar fijo.
          const dado = dinamica && MW && !C.SNAP && now > until && auto === 'wow' &&
            root.parent?.parent?.userData.lean > 0;
          esperaDado = dado ? esperaDado + dt * ritmo : 0;
          if (dado) cur = 'ilusion';
          const f = MO[cur] || MO.idle; WT.fill(0); for (const k in f.w) WT[MT.indexOf(k)] = f.w[k];
          if (dado) {
            WT[4] *= 1 - .74 * sm(.2, .85, esperaDado);
            WT[5] *= sm(.09, .36, esperaDado);
            WT[jaw] *= .18 + .82 * (sm(0, .17, esperaDado) - sm(.22, .64, esperaDado));
          }
          if (fiesta && CL) WT[0] = 0; // El monje ya los tiene cerrados en su textura.
          if (fiesta && !CL) {
            if (cur === 'shock') WT[4] = 1;
            if (cur === 'dizzy') { WT[0] = .68; WT[2] = .6; }
            if (cur === 'cry') { WT[0] = .78; WT[2] = .96; }
            if (cur === 'hurt') WT[0] = .94;
            if (cur === 'hurt' || cur === 'cry') WT[6] = .87;
          }
          // Al preparar un salto los ojos se entornan. En vuelo se abren y
          // al aterrizar recobran el gesto neutro. El habla aún manda en la boca.
          const suave = dinamica && MW && !C.SNAP;
          if (suave && now < until) {
            const tiempo = now - inicioRisa, duracion = until - inicioRisa;
            const u = tiempo / Math.min(duracion, 1500);
            const salida = 1 - sm(.64, 1, u);
            const acento = sm(.06, .30, u) * (1 - sm(.39, .82, u));
            if (cur === 'focus' || cur === 'effort') {
              const salta = movimiento === 'jump';
              const tension = salta ? 1 - sm(.09, .43, u) : .42 + .58 * acento;
              WT[0] *= tension * salida;
              WT[3] *= tension * salida;
              if (!CL && salta) WT[4] = .43 * acento;
              if (d.mouth) WT[jaw] = salta ? .28 * acento : WT[jaw] * (.24 + .76 * acento);
            } else if (cur === 'smile') {
              WT[1] *= .24 + .76 * acento;
              WT[5] *= .56 + .44 * acento;
              if (d.mouth) WT[jaw] *= acento;
            } else if (cur === 'shock' || cur === 'wow' || cur === 'ilusion') {
              // Los ojos reaccionan antes de que se abra la boca. El susto
              // empieza con un pestañeo y acaba en una mirada de duda.
              const susto = cur === 'shock';
              const giro = sm(0, .12, u) * (1 - sm(.24, .74, u));
              if (!CL) {
                WT[0] = susto ? .82 * (1 - sm(.02, .12, u)) : 0;
                WT[4] *= .36 + .64 * giro;
                if (susto) WT[2] = .65 * sm(.38, .74, u) * salida;
              }
              WT[jaw] *= sm(.06, .2, u) * (.28 + .72 * (1 - sm(.29, .78, u)));
            } else if (cur === 'dizzy') {
              // Pestañeo desorientado, recuperación y enfoque bajo las estrellas.
              if (!CL) WT[0] *= .35 + .65 * (1 - sm(.06, .25, u) + sm(.29, .39, u) - sm(.43, .61, u));
              WT[jaw] *= .45 + .55 * acento;
            } else if (cur === 'sad' && risa) {
              // Soltar el aire al perder, dudar, levantar la vista y decidir
              // volver al juego. Los más impetuosos se recuperan primero.
              const repone = sm(.46,.86,u*ritmo), duda = sm(.08,.32,u)-sm(.42,.73,u);
              if (!CL) {
                WT[0] = .55 * duda;
                WT[2] *= 1 - .74*repone;
                WT[4] = .25 * repone;
              }
              WT[6] *= 1 - .83 * repone;
              if (d.mouth) WT[jaw] = .11 * risa[2] * duda;
            } else if (cur === 'cry' || cur === 'sad' || cur === 'angry') {
              if (!CL) WT[0] *= .23 + .77 * (1 - sm(.16, .56, u));
              WT[2] *= .63 + .37 * acento;
              WT[3] *= .46 + .54 * acento;
              WT[6] *= .51 + .49 * acento;
              WT[jaw] *= .16 + .84 * acento;
            } else if (cur === 'hurt') {
              // Soltar la mueca tras el impacto.
              const relaja = sm(.18, .54, u);
              WT[0] *= 1 - relaja;
              WT[3] *= 1 - relaja;
              if (!CL) WT[2] = .50 * relaja * salida;
              if (d.mouth) WT[jaw] *= 1 - .85 * relaja;
            }
          }
          // En el tablero el brillo inicial, la sonrisa y la recogida de
          // brazos comparten reloj. Un golpe, una voz o un gesto explícito
          // conservan la prioridad, incluso a mitad de la recompensa.
          const recibo = suave && now > until && hold === 'idle' && mirada?.recibe;
          const saludo = recibo?.encuentro && recibo;
          // Hacer que la concentración siga la curva. El ritmo ya lo
          // proporciona la pose de viaje, no se añade otro reloj de carrera.
          const ruta = suave && now > until && hold === 'idle' && mirada?.aire != null;
          let adelanto=0, alturaVista=0;
          // Concentración en las curvas, sonrisa durante la carrera y
          // pequeño suspiro al detenerse. Las voces y los saludos mandan.
          const paso=suave && !auto && !recibo && !ruta && cur==='idle' &&
            now>until && now>=listenUntil && root.userData.andarFiesta;
          if (paso) {
            const t=paso.peso, alegria=risa?.[2] || .44;
            const aire=paso.aliento*t, frena=paso.frena;
            const energia=paso.corre*alegria, curva=Math.abs(paso.curva);
            adelanto=.128*paso.curva;
            alturaVista=.032*aire-.073*frena+.039*energia;
            if(!CL) {
              WT[0]=.24*frena;
              WT[1]=(.19*t+.28*aire+.29*frena)*alegria;
              WT[3]=(.34*curva+.16*paso.corre)*(1.08-.62*alegria);
              WT[4]=.27*t*(1-curva)*(1-.61*aire);
            }
            if(d.mouth) {
              WT[5]=(.28*t+.29*aire+.33*frena)*alegria+.23*energia;
              WT[jaw]=.11*t+.19*aire+.21*energia+.19*frena;
            }
          }
          if (ruta && (cur==='smile'||cur==='focus')) {
            const tension=cl(Math.abs(mirada.curva),0,1);
            const aire=cl(mirada.aire,-1,1);
            const entusiasmo=risa ? risa[2] : .62;
            adelanto=.083*mirada.curva;
            alturaVista=.054*aire-.048*tension;
            if (!CL) {
              WT[1]*=.52+.36*aire;
              WT[3]*=.57+.43*tension;
              WT[0]*=.32+.68*tension;
              WT[4]=.22*entusiasmo*Math.max(0,aire);
            }
            if (d.mouth) {
              WT[5]*=.61+.34*entusiasmo;
              WT[jaw]=(.065+.13*entusiasmo)*(1+.63*aire)*(1-.48*tension);
            }
          }
          // Un saludo corto primero busca los ojos del compañero. El
          // asentimiento acaba con una sonrisa y deja pasar la voz real.
          // El relevo del turno ya mueve la cabeza hacia el compañero.
          // Antes solo cambiaba de expresión dos veces y al enfocar la
          // mirada se volvía a sumar el giro completo del cuello.
          const relevo=recibo && !saludo && recibo.relevo!=null;
          if(relevo){
            const u=recibo.relevo, fuerza=risa?.[2]||.69;
            const llega=sm(.014,.15,u)-sm(.22,.45,u);
            const reconoce=sm(.16,.41,u)-sm(.65,.95,u);
            const responde=sm(.29,.51,u)-sm(.67,.94,u);
            const venia=sm(.32,.45,u)-sm(.48,.61,u);
            const eco=sm(.53,.65,u)-sm(.72,.93,u);
            const intensidad=miradaViva[voice]?.[2]||.87;
            adelanto=.077*recibo.sentido*llega;
            alturaVista=-.091*venia+.03*eco;
            if(!CL){
              WT[0]=.28*venia*intensidad;
              WT[1]=.38*responde*fuerza;
              WT[4]=.73*llega+.35*eco;
            }
            if(d.mouth){
              WT[5]=(.52+.45*fuerza)*reconoce;
              WT[jaw]=.17*llega+.29*responde*fuerza;
            }
          }
          if (saludo && !saludo.escucha) {
            const ve=saludo.pulso, eco=saludo.asiente;
            const fuerte=risa ? risa[2] : .62;
            const pena=saludo.penaVoz;
            alturaVista=.065*ve-.046*eco;
            adelanto=.087*saludo.sentido*ve;
            if (!CL) {
              WT[4]=.55*ve;
              WT[1]=pena ? 0 : (.32+.46*fuerte)*eco;
              WT[2]=pena ? .72*eco : 0;
            }
            if (d.mouth) {
              WT[5]=pena ? 0 : Math.max(.69*ve,.91*eco);
              WT[6]=pena ? .54*eco : 0;
              WT[jaw]=saludo.dialoga ? 0 : fuerte*(.25*ve+.13*eco);
            }
            if (saludo.complice) {
              // La respuesta empieza en las cejas. Conservar la sonrisa
              // tras el asentimiento, sin acompañarla con habla ficticia.
              adelanto=alturaVista=0;
              const sigue=saludo.siguePalma||0,chispa=saludo.chispa||0,risa=saludo.recogeRisa||0;
              adelanto=-.032*saludo.sentido*sigue;
              if (!CL) {
                WT[1]=Math.min(.79,saludo.alegria*(.30+.19*fuerte)+risa*.21);
                WT[3]=saludo.duda*.44;
                WT[4]=Math.max(saludo.asombro*.73,chispa*.46);
                if (saludo.rol) {
                  WT[0]=Math.max(WT[0],saludo.parpado);
                  WT[2]=saludo.pausa;
                  WT[3]=saludo.decision;
                  alturaVista=.046*(saludo.asombro-saludo.parpado);
                }
              }
              alturaVista+=.033*chispa-.14*sigue;
              if (d.mouth) {
                WT[5]=Math.min(1,saludo.alegria*(.66+.34*fuerte)+risa*.41);
                WT[6]=saludo.pausa || 0;
                WT[jaw]=saludo.asombro*.27+saludo.alegria*fuerte*.18+risa*.26;
              }
            }
          }
          // Los ojos encuentran primero la moneda. Al recogerla vuelven
          // a las manos antes que la cabeza. No modificar la voz ni
          // convertir un saludo o una pérdida en una celebración.
          const premio = recibo?.propio && !recibo.pierde && recibo;
          let reflejo = 0, baja = 0;
          if (premio) {
            baja = premio.objeto ? premio.sonrisa : premio.risa;
            const intensidad = premio.sello ? 1 : premio.objeto ? .63 : .76;
            reflejo = intensidad * Math.max(premio.sorpresa, .78*premio.sonrisa - .62*baja);
          }
          if (recibo && !recibo.propio && recibo.sorpresa != null) {
            // Quien observa sigue la moneda y responde al compañero. Al
            // perder fichas se relaja la ceja y descienden las comisuras.
            const intensidad = risa ? .4 + .44*risa[2] : .62;
            if (!CL) {
              WT[4] = intensidad * recibo.sorpresa;
              WT[1] = .66 * recibo.risa;
              WT[2] = .78 * recibo.pena;
              WT[3] = recibo.decision || 0;
              WT[0] = Math.max(.11 * recibo.pena,recibo.parpado || 0);
            }
            if (d.mouth) {
              WT[5] = intensidad * recibo.sonrisa;
              WT[6] = .62 * recibo.pena;
              WT[jaw] = .64 * recibo.boca;
            }
          } else if (recibo?.propio) {
            if (!CL) {
              WT[4] = .82 * recibo.sorpresa;
              WT[1] = recibo.risa;
              // Tras la sorpresa hay una breve contracción antes de
              // volver a mirar la ficha. Conserva el ritmo de parpadeo.
              WT[0] = Math.max(.45 * recibo.pena * recibo.sorpresa,recibo.parpado || 0);
              WT[2] = .94 * recibo.pena;
              WT[3] = recibo.decision || 0;
            }
            if (d.mouth) {
              WT[5] = .95 * recibo.sonrisa;
              WT[6] = (d.smiley ? 1 : .83) * recibo.pena;
              WT[jaw] = recibo.boca;
            }
          }
          const voiced = voice && MW && K.VOZ?.mouth;
          const opening = voiced ? K.VOZ.mouth(root.userData.vozFiesta || voice, suave ? diccion : null) : null;
          const neutral = cur === 'idle' || cur === 'smile';
          if (risa && MW && !C.SNAP && now < until && (cur === 'win' || cur === 'happy')) {
            const [arranque, fin, fuerza, base] = risa;
            const t = now - inicioRisa;
            const pulso = sm(0,arranque,t) - sm(arranque,fin,t);
            const eco = (sm(fin,fin+120,t) - sm(fin+120,fin+345,t)) * fuerza * .55;
            if (suave) {
              // Primero reconoce el resultado. La sonrisa alcanza el máximo
              // en la primera carcajada y se queda tras abrir los ojos.
              const reconoce = 1 - sm(0, arranque, t);
              if (!CL) WT[4] = .52 * reconoce;
              WT[5] *= 1 - .74 * reconoce;
              // El destello de victoria acompaña la reapertura del ojo.
              if (cur === 'win') {
                reflejo = sm(arranque,fin,t) - sm(fin,fin+460,t);
                baja = eco;
              }
            }
            if (!CL) WT[1] *= .12 + .88 * (pulso + eco);
            if (opening == null && d.mouth) WT[jaw] *= base + (fuerza - base) * (pulso + eco);
          }
          // El rostro llega a la pose junto con el cuerpo aun si el juego
          // acorta, repite o interrumpe el festejo. Los ojos siguen la mano
          // que se alza y se cierran de risa al amortiguar la caída.
          const triunfo = suave && now < until && (cur === 'win' || cur === 'happy') &&
            root.userData.triunfoFiesta;
          if (triunfo) {
            const { peso, toma, aire, cae, eco, mira } = triunfo;
            const energia = risa ? risa[2] : .62;
            const resto = 1 - peso;
            adelanto += .151 * mira;
            alturaVista += .090 * aire - .105 * cae;
            reflejo = reflejo * resto + aire + .54 * eco;
            baja = baja * resto + .74 * cae;
            if (!CL) {
              WT[0] = .39 * toma + .27 * cae;
              WT[1] = WT[1] * resto + (.67 + .32 * energia) * cae + .22 * eco;
              WT[4] = WT[4] * resto + .84 * aire + .32 * eco;
            }
            if (d.mouth) {
              WT[5] = WT[5] * resto + peso * (1 - .58 * toma);
              if (opening == null) WT[jaw] = WT[jaw] * resto + energia * (.91 * aire + .65 * cae + .34 * eco);
            }
          }
          // Los ojos siguen la mano del compañero antes de alzar la
          // nuestra. Un salto compartido acaba en una respuesta distinta
          // según el temperamento. La sílaba de la voz conserva prioridad.
          let alegria = 0;
          if (suave && encuentro && cur === 'win') {
            const { t, lado } = encuentro;
            const energia = risa?.[2] || .64, eco = risa?.[0] || 145;
            const mira = sm(.01,.18,t) - sm(.66,1.03,t);
            const junta = sm(.27,.55,t) - sm(.63,.81,t);
            const golpe = sm(.50,.61,t) - sm(.635,.77,t);
            const responde = t - eco / 1000 - (encuentro.demora||0)*.56;
            alegria = sm(.52,.72,responde) - sm(.75,1.07,responde);
            const complice = lado || (2 * sm(.23,.45,t) - 1);
            const alza=sm(.68,.832,t)-sm(.847,1.056,t);
            const sigue=sm(.77,.92,responde)-sm(.97,1.21,responde);
            adelanto = .156 * complice * mira;
            alturaVista = .054 * mira - .184 * junta + (encuentro.venia?.10:.063)*alza;
            // Los ojos siguen la mano al subir y acaban mirando a la pareja.
            adelanto+=.10*complice*sigue;
            alegria=Math.max(alegria,sigue*(.48+.34*energia));
            reflejo = Math.max(.93 * junta, .29 * alegria);
            baja = junta;
            if (!CL) {
              WT[0] = (.23 + .42*energia) * golpe;
              WT[1] = (.26 + .38*energia) * alegria;
              WT[3] = (.63 - .55*energia) * Math.max(0,mira - junta);
              WT[4] = (.52 + .33*energia) * junta;
            }
            if (d.mouth) {
              WT[5] = .42 + .50 * Math.max(junta,alegria);
              WT[jaw] = .08 + energia * (.32*junta + .72*alegria);
            }
          }
          if(encuentro?.eco && suave){
            const {t,lado}=encuentro;
            const u=t-(lado<0?.106:0);
            const reconoce=sm(.01,.125,u)-sm(.16,.34,u);
            adelanto+=.047*lado*reconoce;
            alturaVista+=.059*reconoce;
            if(!CL){
              WT[1]=Math.max(WT[1],.51*reconoce);
              WT[4]=Math.max(WT[4],.6*reconoce);
            }
            if(d.mouth)WT[5]=Math.max(WT[5],.92*reconoce);
          }
          if (encuentro?.venia && suave) {
            // Al devolver la reverencia, seguir la flor con la vista y
            // cerrar un instante la sonrisa antes de mirar al compañero.
            const k=encuentro.venia;
            adelanto+=.092*encuentro.lado*k;
            alturaVista-=.126*k;
            if(!CL){
              // La cabeza sigue inclinada mientras los ojos se levantan.
              const atraso=encuentro.lado>0?0:encuentro.lado<0?.104:.052;
              const t=encuentro.t-atraso;
              const guino=sm(.663,.736,t)-sm(.749,.851,t);
              WT[0]=Math.max(WT[0],k*(.042+.91*guino));
              WT[1]*=1-.58*k;
              WT[4]*=1-.7*k;
            }
            if(d.mouth){
              WT[5]=Math.max(WT[5],.91*k);
              WT[jaw]*=1-.67*k;
            }
          }
          if (encuentro?.abrazo && suave) {
            const k=encuentro.abrazo;
            adelanto*=1-k; alturaVista*=1-k;
            if(!CL){
              WT[0]=Math.max(WT[0],k*.99);
              WT[1]=Math.max(WT[1],k*.63);
              WT[4]*=1-k;
            }
            if(d.mouth) {
              WT[5]=Math.max(WT[5],.95*k);
              WT[jaw]*=1-.81*k;
            }
          }
          // Tras el contacto, buscar la mirada del compañero antes de
          // volver al público. Evitar guiños parciales durante el abrazo.
          if(encuentro?.demora && suave){
            const t=encuentro.t-encuentro.demora;
            const sale=(sm(.93,1.08,t)-sm(1.14,1.3,t))*(1-encuentro.abrazo);
            adelanto+=encuentro.lado*sale*.136;
            alturaVista+=sale*.05;
            if(!CL)WT[1]=Math.max(WT[1],.48*sale);
          }
          // En la espera del dado la boca sigue la voz, incluso cuando
          // el jugador interrumpe la mirada con un salto.
          const turno=dado && root.parent?.parent?.userData.compasDado;
          if(turno){
            adelanto=turno.ojos;
            alturaVista=turno.vista;
            reflejo=.54*turno.ceja+.61*turno.pulso;
            if(!CL) {
              WT[0]=turno.cierra;
              WT[1]=turno.risa*.51;
              WT[3]=turno.ceja*.61;
              WT[4]=Math.max(WT[4],turno.pulso*.67);
            }
            if(d.mouth){
              WT[5]=.17+.79*turno.risa+.19*turno.ceja;
              WT[jaw]=Math.max(WT[jaw],.39*turno.pulso);
            }
          }
          // Duelo y entrada de los equipos. Los ojos buscan al compañero
          // antes del giro de cabeza. La voz aún manda en la mandíbula.
          const reto=suave && root.parent?.parent?.userData.frenteFiesta;
          if(reto){
            const {mira,alto,cierre,atento,risa,sorpresa}=reto;
            adelanto=mira;
            alturaVista=alto;
            reflejo=.82*atento;
            baja=0;
            if(!CL){
              WT[0]=.56*cierre;
              WT[1]=risa*.49;
              WT[2]=0;
              WT[3]=atento*.55*(1-risa);
              WT[4]=.63*sorpresa;
            }
            if(d.mouth){
              WT[5]=.13+.31*atento+.54*risa;
              WT[6]=0;
              WT[jaw]=.29*sorpresa+.28*risa;
            }
          }
          // El rival responde con los ojos y el cuerpo. Los párpados se
          // cierran juntos, y la voz conserva prioridad en la mandíbula.
          const final=suave && !reto && !encuentro && root.parent?.parent?.userData.finalFiesta;
          if(final){
            adelanto+=final.ojos;
            alturaVista+=.059*final.brillo-.042*final.alivio;
            reflejo=Math.max(reflejo,.73*final.brillo+.39*final.risa);
            if(!CL){
              WT[0]=Math.max(WT[0],final.cierre);
              WT[1]=Math.max(WT[1],.48*final.risa);
              WT[4]=Math.max(WT[4],.79*final.brillo);
            }
            if(d.mouth){
              WT[5]=Math.max(WT[5],.82*final.risa);
              if(opening==null)WT[jaw]=Math.max(WT[jaw],.27*final.brillo+.20*final.risa);
            }
          }
          // Primero buscar la cara, luego reconocer la emoción y terminar
          // la venia con una sonrisa. En las aves se cierran ambos ojos.
          const visita=!reto && saludo?.visita;
          if(visita){
            const {atencion,cierre,risa,desafio,consuelo}=saludo;
            reflejo=Math.max(reflejo,.7*atencion+.32*risa);
            adelanto=0;
            alturaVista=-.092*saludo.asiente+.054*risa;
            if(!CL){
              WT[0]=cierre;WT[1]=.58*risa;
              WT[2]=.64*consuelo;WT[3]=.57*desafio;
              WT[4]=.86*atencion;
            }
            if(d.mouth && opening==null){
              WT[5]=Math.min(1,.24*atencion+.98*risa);
              WT[6]=.41*consuelo;
              WT[jaw]=.49*atencion+.34*risa;
            }
          }
          const conversacion=!reto && saludo?.dialoga && saludo.atencion!=null;
          if(conversacion) {
            // La mirada pasa del interlocutor a los ojos antes de asentir.
            // La ceja sigue el acento y las comisuras recogen el sentido.
            adelanto=saludo.vistaX;
            alturaVista=saludo.vistaY;
            reflejo=Math.max(reflejo,saludo.atencion,saludo.tono||0);
            if(!CL){
              WT[0]=saludo.cierre;
              const tension=saludo.desafio||0;
              WT[1]=.58*saludo.risa*(1-.48*saludo.cierre);
              WT[2]=.69*saludo.consuelo;
              WT[3]=.65*tension;
              if(saludo.pacto||saludo.revancha){
                // Párpado relajado tras aceptar el gesto. En el desafío el
                // brillo se estrecha antes de levantar la ceja. No forzar la
                // boca mientras la voz ya la está articulando.
                reflejo=Math.max(reflejo,.76*saludo.pacto);
                WT[1]=Math.max(WT[1],.72*saludo.pacto);
                WT[3]=Math.max(WT[3],.78*saludo.revancha);
                WT[0]=Math.max(WT[0],.27*saludo.revancha);
              }
              WT[4]=.84*saludo.atencion*(1-.7*tension);
            }
            if(d.mouth){
              WT[5]=saludo.risa;
              WT[6]=.43*saludo.consuelo;
              if (saludo.escucha)WT[jaw]=(.18*saludo.atencion+.092*(saludo.tono||0))*(1-saludo.consuelo);
            }
          }
          if (opening != null) {
            lastSound = now;
            listenUntil = -Infinity;
            // Sonreír sin mantener los ojos cerrados durante toda la frase.
            if (!CL && (cur === 'happy' || cur === 'win')) WT[1] *= .28;
            // Un soplo agudo no exige abrir la boca como una vocal. La
            // mirada puntúa el inicio y la mandíbula sigue la sílaba completa.
            const aire = suave ? diccion.aire : 0, acento = suave ? diccion.acento : 0;
            const o=suave?diccion.redondeo||0:0, cierra=suave?diccion.cierre||0:0;
            const apertura = opening*(1-.58*aire)*(1-.26*o)*(1-.21*cierra);
            if(suave && !reto){
              reflejo=Math.max(reflejo,.64*acento);
              alturaVista+=.036*acento-.024*cierra;
            }
            if (!CL && neutral) WT[4] = Math.max(conversacion?WT[4]:0,(d.mouth ? .15 : .29)*apertura + .33*acento);
            if (d.mouth) {
              // La comisura sube levemente en las sílabas acentuadas. No se
              // superponen una sonrisa plena y una apertura máxima.
              if (neutral && !recibo?.pena) WT[5] = Math.max(WT[5], (.23 + .12 * aire) * opening);
              WT[5] *= (1 - .32 * apertura)*(1-.76*o*opening);
              if(neutral&&!recibo?.pena)WT[5]=Math.max(WT[5],.24*cierra);
              WT[6] *= 1 - .23 * apertura;
              WT[jaw] = apertura;
            }
          } else if (!reto && !conversacion && suave && mirada?.escucha && (!recibo || saludo?.escucha) && now > until && hold === 'idle' && !auto) {
            const e = mirada.escucha, u = mirada.respuesta;
            const pena = e === 'pierde' || e === 'auch' || e === 'enojo';
            const sorpresa = e === 'wow' || e === 'goshuin' || e === 'objeto';
            const eco = risa ? .28+.31*risa[2] : .38;
            if (!CL) {
              WT[4] = (sorpresa ? .78 : .18)*u;
              WT[1] = pena || sorpresa ? 0 : .39*u;
              WT[2] = pena ? .63*u : 0;
            }
            if (d.mouth) {
              WT[5] = pena ? 0 : eco*u;
              WT[6] = pena ? .36*u : 0;
              WT[jaw] = sorpresa ? .24*u : .084*u;
            }
          } else if (!reto && voiced && !CL && neutral && !recibo) {
            const other = speaker(now);
            if (other && other !== voice) {
              if (now > listenUntil) listenAt = now + listenDelay;
              listenUntil = now + 230;
            }
            if (now >= listenAt && now < listenUntil) {
              // Una sola reacción de atención, no un tic por sílaba.
              WT[4] = .08 + .12 * (1 - sm(0, 410, now - listenAt));
              if (d.mouth) { WT[5] = Math.max(WT[5], .12); WT[jaw] = 0; }
            }
          }
          // En una pausa del tablero primero sigue el gesto con los ojos y
          // después sonríe. Cede al habla, la escucha y las acciones del juego.
          const pausa = suave && !reto && now > until && cur === 'idle' && !auto && !recibo &&
            opening == null && !mirada?.escucha && now >= listenUntil && root.userData.pausaFiesta;
          if (pausa) {
            reflejo=Math.max(reflejo,.48*pausa.atencion);
            if (!CL) {
              WT[4] = pausa.atencion;
              WT[1] = .57 * pausa.sonrisa;
              WT[3] = pausa.ceja || 0;
              WT[0] = pausa.parpado || 0;
            }
            if (d.mouth) {
              WT[5] = pausa.sonrisa;
              WT[jaw] = pausa.boca ?? .19 * pausa.sonrisa;
            }
          }
          // Reaccionar sobre la actuación que está en pantalla. La mirada
          // de premio o de escucha tiene preferencia sobre una mirada propia.
          const juega=suave && interpretar && !encuentro && !turno && !reto && !ruta && !triunfo && !final;
          const marca=interpretar && interpretar(dt,juega ? cur : 'idle',(now-inicioRisa)*.001,
            mirada?.giro||0,now<until);
          if(interpretar) {
            const portador=root.parent?.parent?.userData;
            const libre=juega && !portador?.post && !portador?.viajeActivo &&
              !portador?.ride && !portador?.gaze && !saludo;
            root.userData.expresionFiesta=libre ? marca : null;
            if(libre){
              if(!recibo && !mirada?.escucha && Math.abs(mirada?.giro||0)<.075){
                adelanto+=marca.mira;
                alturaVista+=.28*marca.alto;
              }
              if(!CL){
                WT[3]=Math.max(WT[3],marca.ceja);
                WT[4]=Math.max(WT[4],marca.brillo*.48);
                WT[2]=Math.max(WT[2],marca.pena*.7);
              }
              if(d.mouth && opening==null && !recibo){
                WT[5]=Math.max(WT[5],marca.risa);
                WT[jaw]=Math.max(WT[jaw],.31*marca.risa);
                WT[6]=Math.max(WT[6],marca.pena*.4);
              }
            }
          }
          // Al acabar una frase se cierra la mandíbula antes de recuperar la
          // apertura del gesto que sigue activo, sin un salto tras el silencio.
          if(frase){
            // Los tres impulsos no llegan juntos. El aliento inicia la
            // frase, el codo acentúa y la palma se relaja al final.
            const habla=suave && opening!=null;
            const energia=habla ? opening*(1-.39*diccion.aire) : 0;
            const acento=habla ? (diccion.acento||0)*actores[voice][4] : 0;
            frase.tono+=(energia-frase.tono)*(1-Math.exp(-dt*(energia>frase.tono?16:5)));
            frase.acento+=(acento-frase.acento)*(1-Math.exp(-dt*(acento>frase.acento?24:7)));
            frase.eco+=(frase.tono-frase.eco)*(1-Math.exp(-dt*10));
          }
          if(suave&&dialogar){
            // El oyente responde una vez a la frase. Un premio, un golpe o
            // un gesto de derrota explícito tienen prioridad sobre el eco.
            const habla=opening!=null, oye=mirada?.escucha&&mirada.respuesta||0;
            const eco=dialogar(dt,opening||0,habla?diccion.aire:0,habla?diccion.acento:0,
              habla?diccion.redondeo:0,habla?0:oye);
            if(!reto&&!pausa&&!dado&&!recibo?.pena&&!saludo?.consuelo&&
              (neutral||cur==='happy'||cur==='win'||cur==='ilusion')){
              const pena=mirada?.escucha==='pierde'||mirada?.escucha==='auch'||mirada?.escucha==='enojo';
              reflejo=Math.max(reflejo,eco.luz);
              alturaVista+=eco.alto;
              if(!CL){
                if(!pena)WT[4]=Math.max(WT[4],eco.asombro);
                WT[0]=Math.max(WT[0],eco.ceja*(1-Math.min(1,WT[4])));
              }
              if(d.mouth&&!pena)WT[5]=Math.max(WT[5],eco.sonrisa);
            }
          }
          const release = now - lastSound;
          if (opening == null && release < 350 && d.mouth) WT[jaw] *= sm(100, 350, release);
          if (perfil) {
            WT[1] *= perfil[0];
            WT[2] *= perfil[1];
            WT[3] *= perfil[1];
            WT[4] *= perfil[2];
            WT[jaw] *= perfil[3];
          }
          const emocion=suave&&sentir&&sentir(dt,cur,recibo,encuentro||saludo,
            !turno&&!reto&&!pausa&&!paso&&!ruta&&!mirada?.giro&&!dado&&cur==='idle',opening!=null,frase);
          if(emocion){
            if(!CL&&cur!=='sleep'&&cur!=='hurt'&&cur!=='cry'){
              WT[0]+=emocion.parpado*(1-WT[0])*(1-WT[1]);
              // Dejar la abertura al párpado en lugar de aplastar el ojo.
              WT[0]*=1-.85*emocion.duda;
              WT[2]*=1-.72*emocion.duda;
              adelanto+=emocion.x; alturaVista+=emocion.y;
            }
            if(d.mouth && !reto && opening==null && neutral && !recibo?.pena && !saludo?.consuelo){
              WT[5]=Math.max(WT[5],emocion.sonrisa);
            }
          }
          // parpadeo natural: baja rápido, sube un poco más lento (solo con los ojos abiertos y sin gesto que ya los cierre)
          let bl = 0;
          // Un golpe o una risa en pleno parpadeo no debe reabrir los ojos
          // un solo cuadro. El párpado termina el recorrido y cede al gesto.
          // La sonrisa y el asombro pueden durar la espera de otro jugador.
          // Tras el acento inicial, el parpadeo recupera su ritmo. El guiño
          // sólo toma un párpado cuando no se está cerrando el otro.
          const largo = emocion && now > blinkAt + 630 && cur!=='cry' && cur!=='dizzy';
          const libre = WT[0]<.5 && Math.abs(emocion?.guino||0)<=.01 &&
            (largo || (WT[1]<.5 && (!suave || WT[4]<.21)));
          if (!CL && (libre || (suave && blinkT >= 0))) {
            if (blinkT < 0 && now > blinkAt) blinkT = now;
            if (blinkT >= 0) {
              const t = now - blinkT;
              // Cierre breve y reapertura más lenta. El segundo parpadeo suele ser parcial.
              bl = (dbl ? .78 : 1) * (sm(0, 72, t) - sm(99, 225, t));
              if (t >= 225) {
                blinkT = -1;
                dbl = libre && !dbl && Math.random() < .18 ? 1 : 0;
                blinkAt = now + (dbl ? 140 : 2200 + Math.random() * 3800);
              }
            }
          } else if (blinkT >= 0) { blinkT = -1; dbl = 0; blinkAt = now + 2200; }
          const k = C.SNAP ? 1 : 1 - Math.exp(-dt * 11);
          // Los ojos se adelantan a la sonrisa. Al relajarse la cara, la boca
          // conserva el gesto un instante más. La voz mantiene su propio reloj.
          const reaccion = suave ? 1 - Math.exp(-dt * 17 * ritmo) : k;
          const reposo = suave ? 1 - Math.exp(-dt * 8 * ritmo) : k;
          for (let i = 0; i < MT.length; i++) {
            if (i === jaw && d.mouth && (opening != null || release < 100)) {
              const speed = WT[i] > W[i] ? 40 : 24;
              W[i] += (WT[i] - W[i]) * (C.SNAP ? 1 : 1 - Math.exp(-dt * speed));
            } else {
              const paso = WT[i] < W[i] ? reposo : i <= 4 ? reaccion : k;
              W[i] += (WT[i] - W[i]) * paso;
            }
          }
          // blink y happyE comprimen la misma piel. Al parpadear se cede
          // progresivamente el párpado a blink sin modificar los pesos en memoria.
          // Unir ambos cierres sin sobrepasar la piel ni sumar deformaciones.
          const pausaPodio=dinamica && consuelo;
          if(pausaPodio && !CL)bl=Math.max(bl,consuelo.cerrar||0);
          // Cerrar simultáneamente al soltar una ficha, incluso en Tengu.
          // La ceja de duda sólo vuelve a leerse al abrir los ojos.
          if(recibo?.propio && recibo.pierde && !CL)bl=Math.max(bl,recibo.parpado||0);
          // El cierre de contacto ha de llegar al final de su arco antes
          // de separarse. La interpolación a 30 Hz solía dejar una rendija.
          if(!CL && suave && encuentro?.abrazo)bl=Math.max(bl,sm(.31,.92,encuentro.abrazo));
          if(!CL && visita)bl=Math.max(bl,saludo.cierre);
          const lid = suave ? W[0] + bl * (1 - W[0]) : Math.min(1, Math.max(W[0], bl));
          const room = voice ? 1 - lid : 1;
          const punta=suave && animar && animar(dt,cur,recibo,triunfo,alegria,mirada,
            adelanto,now-listenAt,marca,W);
          if(punta && voice==='neko'){
            if(!vibrisas)vibrisas=vibrisasNeko(ancla);
            vibrisas.mover(dt,punta.izq,punta.der,W[2],W[1],W[jaw],encuentro?.abrazo ? encuentro.lado*encuentro.abrazo : 0);
          }
          const balance = mover && MW ? mover(dt,(now-born)/1000,punta) : 0;
          // Ceder espacio al habla y soltar las comisuras antes de sonreír.
          // Los pesos originales siguen intactos para la siguiente transición.
          const pena = ajustarBoca ? sm(0, .86, W[6]) * (1 - .54 * W[jaw]) * (1 - W[5]) : W[6];
          // El gesto de risa y el cierre parcial no aplastan simultáneamente
          // las mejillas. Conservar el cierre completo del parpadeo natural.
          const matiz=suave && interpretar;
          const recoger=matiz ? 1/(1+2.8*W[1]) : 1;
          const parpado=matiz && cur!=='sleep' && cur!=='hurt' && cur!=='cry' ?
            bl+(1-bl)*W[0]*(1-.46*sm(.13,.42,W[2]+W[3])) : lid;
          if (MW) for (const it of MW) {
            const inf = it.mesh.morphTargetInfluences; if (!inf) continue;
            for (let i = 0; i < MT.length; i++) {
              const peso=i===1 ? recoger : matiz && i===2 ? .68 : 1;
              inf[it.idx + i] = i === 0 ? parpado : i >= 1 && i <= 4 ? W[i] * room * peso : i === 6 ? pena : W[i];
            }
            if (mover) inf[it.idx + MT.length + (ear ? 2 : 0)] = balance;
            if (ear) {
              for (let side = 0; side < 2; side++) {
                const j = it.idx + MT.length + side;
                const impulso = Math.max(0,side ? balance : -balance) * .33;
                const impulsoPropio=matiz ? Math.max(0,(side?1:-1)*marca.oreja) : 0;
                const escucha=conversacion || visita ? Math.max(0,(side?1:-1)*(saludo.oreja||0)) : 0;
                const oreja = Math.max(impulsoPropio,escucha,(side === 0 ? .84 : .54)*alegria);
                const salta=encuentro?Math.max(0,(side?1:-1)*encuentro.lado)*alegria:0;
                const target = punta ? cl((side?punta.der:punta.izq)+.42*impulso+.43*escucha+.18*salta,-.91,1) :
                  Math.max(oreja, impulso, earGain(ear, side, cur, now - born, now - listenAt));
                inf[j] += (target - inf[j]) * (C.SNAP ? 1 : 1 - Math.exp(-dt * 18));
              }
            }
          }
          if (!fiesta) show(MW ? f.o : f.o0 != null ? f.o0 : f.o);
          FX.tick(dt, f.fx, voice, suave, emocion);
          if (pupila) {
            const o = pupila.ojo.value;
            // Antes de acompañar una sonrisa o un suspiro, la vista se
            // dirige al objetivo. La respuesta se modula por personaje.
            const miraDeCerca=(relevo||saludo?.complice||visita||conversacion)&&!recibo.lejos;
            const x = suave ? cl((mirada?.giro || 0) * (miraDeCerca?.08:.62) + adelanto + (pausa?.vistaX || mirada?.vistaX || 0), -.175,.175) : 0;
            const y = suave ? cl((mirada?.alto || 0) * (miraDeCerca?.12:.76) + (pausa?.vistaY || mirada?.vistaY || 0) +
              .104*reflejo - .153*baja + alturaVista +
              (dado ? .16 : .075*W[4] - .155*W[2] - .048*W[3]), -.17,.17) : 0;
            // Sorpresa, carcajada y concentración no comparten apertura.
            const foco = suave ? cl(.089*W[4] + .056*W[1] - .078*W[3]+(emocion?.foco||0),-.144,.15) : 0;
            // Sumar hasta el cierre natural y liberar espacio al parpadear.
            const margen=room*Math.max(0,1-W[1]*recoger-.52*(W[2]+W[3]));
            // Completar el cierre del guiño tras descontar la recogida
            // de ambos párpados. El otro ojo permanece libre para mirar.
            const guino=!pausaPodio && !encuentro && !visita && blinkT<0 ? emocion?.guino||0 : 0;
            const duda=(emocion?.duda||0)*(1-sm(.03,.5,parpado))*(1-Math.abs(guino));
            pupila.guino.value.set(guino*margen,(emocion?.ceja||0)*margen,duda);
            pupila.animo.value.set(emocion?.luz||0,emocion?.mirada||0,emocion?.parpado||0);
            pupila.foco.value += (foco-pupila.foco.value) * k;
            o.x += (x-o.x) * reaccion;
            o.y += (y-o.y) * reaccion;
            o.z = 1-sm(.44,.80,Math.max(parpado, W[1]*recoger));
            const mat=pupila.expresion.value;
            const risaOjo=matiz?Math.max(W[1],.64*W[5],marca.risa):0;
            const penaOjo=matiz?Math.max(W[2],marca.pena):0;
            const retoOjo=matiz?Math.max(W[3],marca.ceja):0;
            mat.x+=(risaOjo-mat.x)*reaccion;
            mat.y+=(penaOjo-mat.y)*reaccion;
            mat.z+=(retoOjo-mat.z)*reaccion;
            const oro = pupila.premio.value;
            oro.x = .27 - .14*baja + .32*o.x;
            oro.y = .21 - .42*baja + .21*o.y;
            oro.z += (reflejo-oro.z)*(reflejo > oro.z ? reaccion : k);
          }
          if (SP.length) {
            const closed = Math.max(lid, W[1], .5 * W[2], .55 * W[3]);
            const op = es > 0 ? 0 : 1 - sm(.12, .57, closed);
            for (const q of SP) q.set(op, k);
          } },
        mood: () => mood,
        dispose: () => { vibrisas?.fin(); FX.dispose(); SP.forEach(q => q.dispose()); meshes.forEach(me => { me.parent && me.parent.remove(me); me.geometry.dispose(); me.material.map.dispose(); me.material.dispose(); }); } };
      show(0); return ctl; } catch (e) { console.warn('caras', e); return null; } };
  // Mediciones en reposo con tools/caras-medir.html. Los rostros con
  // pico y el jabalí no tenían mandíbula en el atlas de ojos. Disponer de
  // estos puntos aquí sirve también a una instalación con el atlas anterior.
  // Bisagra x, altura, centro z, semiancho, recorrido y ángulo.
  const mandibulas={
    tengu:     [.222,.532,.021,.049,.075,.235],
    grulla:    [.306,.616,-.001,.043,.057,.149],
    fenix:     [.174,.512,.035,.050,.063,.241],
    inoshishi: [.078,.526,.006,.058,.067,.328],
    kappa:     [.157,.512,-.001,.071,.086,.252]
  };
  // En Buda los dos arcos ya están pintados cerrados. Conservar también
  // la curva del pómulo, sin reservar las 8 filas de la cara que no usamos.
  const buda={
    closed:1,
    eyes:[
      {c:[.1825,.65,.1145],n:[.899,.42,.122],r:[.0415,.018],skin:'#cfa868',
        mejilla:[.1793,.6212,.1866,.1914,.6212,.1686,.1994,.6212,.1506,.2022,.6212,.1325,.2022,.6212,.1145,.2022,.6212,.0965,.2011,.6212,.0784,.1958,.6212,.0604,.1958,.6212,.0424]},
      {c:[.1828,.65,-.0947],n:[.96,.263,-.098],r:[.0415,.018],skin:'#cfa564',
        mejilla:[.1943,.6212,-.0225,.1954,.6212,-.0406,.2016,.6212,-.0586,.2023,.6212,-.0766,.2023,.6212,-.0947,.2023,.6212,-.1127,.1991,.6212,-.1307,.1901,.6212,-.1488,.1783,.6212,-.1668]}
    ],
    mouth:{bisagra:[.150,.592,.0099,.063,.067,.219]}
  };
  // Fiesta: personaje k con su hueso de la cabeza
  C.fiesta = async (k, root) => { if (!C.on) return null; const D = await C.load('fiesta'); let d = D?.pj?.[k] || (k==='buda' && buda);
    if (!d) return null;
    if (!d.mouth && mandibulas[k]) d={...d,mouth:{bisagra:mandibulas[k]}};
    let hb = null; root.traverse(o => { if (!hb && o.isBone && /^head$/i.test(o.name)) hb = o; }); if (!hb) return null;
    return C.attach(root, hb, d, D?.box, d===buda ? 8 : D.G, { key: 'fz:' + k, size: 1, closed: d.closed }); };
  // Arena: criatura (especie+forma) sin huesos: la cara va pegada al modelo
  C.arena = async (k, root) => { if (!C.on) return null; const D = await C.load('arena'); const d = D && D.m && D.m[k]; if (!d) return null;
    const c = C.attach(root, null, d, D.box, D.G, { key: 'ar:' + k, size: d.h || 1 }); if (c) c.morph(); return c; };
  C.E = E; C.M = M; C.MOOD = MOOD; C._draw = { drawEye, drawMouth, atlas };
})();
