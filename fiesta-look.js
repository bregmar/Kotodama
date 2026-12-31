// Kotodama: «Gráficas consola» (piloto, pedido de Mario 2026-12-17). En el tablero y en los minijuegos de la Fiesta (personajes con luz de contorno en todos; apoyos en tierra y «vida» en las fichas del tablero).
// G.FZ_LOOK: posproceso (brillo/bloom suave, color más vivo y cálido, viñeta), luz de contorno en los personajes,
// sombra de contacto bajo cada uno, sombras del sol más nítidas cerca de la cámara y un poco de «vida» procedural
// (se inclinan al moverse, respiran quietos y se aplastan al caer). Botón ✨ en la barra de arriba para comparar.
// Si el aparato no aguanta (menos de ~35 cuadros por segundo), el posproceso se apaga solo y queda lo demás.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const L = G.FZ_LOOK = { on: localStorage.kFzLook !== '0', rim: { value: 0 } }; // ✨ en tablero y minijuegos
// La niebla de la escena ya describe su ambiente. Interpolar entre las dos
// paletas también cubre el atardecer, sin crear luces ni recompilar materiales.
const night = { value: 0 };
// Compartida por los jugadores y los dos personajes de esqueleto propio.
// xyz apunta al sol del decorado en coordenadas del mundo. w mide la entrada
// del efecto. Un solo ajuste por cuadro, incluso si se apaga el posproceso.
const retratoSol = { value: new Float32Array(4) };
// La misma tinta del festival llega al perfil de la cara y a los pliegues.
const eco = { value: new Float32Array(4) };
// Luz devuelta por el entorno más próximo. Color lineal y peso máximo
// de cada reflejo. Misma variante de sombreado para todos los tableros.
const rebotes = {
  sensoji:   [1.15,.31,.17,.76],  // laca bermellón
  chureito:  [1.16,.52,.74,.82],  // pétalos
  katsuoji:  [1.12,.43,.10,.83],  // arces
  kinkakuji: [1.25,.83,.19,.91],  // pabellón sobre el agua
  ginkakuji: [.67,.84,1.04,.72],  // grava plateada
  yasaka:    [1.20,.48,.22,.95],  // hileras de faroles
  nara:      [.57,.93,.33,.65],   // hierba
  shibuya:   [.19,1.04,1.25,.9],  // neones
  kasuga:    [.99,.77,.29,.79],   // bronce
  zojoji:    [.52,.72,1.22,.85]   // nieve
};
const barrio = { value: new Float32Array(4) };
const dirigirLuz = (st, activo) => {
  const datos = st.s.userData, luz = retratoSol.value;
  const sol = datos.solTerreno, foco = datos.sun;
  let x = sol?.x ?? .55, y = 1, z = sol?.y ?? .48;
  if (!sol && foco?.position && foco.target?.position) {
    x = foco.position.x - foco.target.position.x;
    y = foco.position.y - foco.target.position.y;
    z = foco.position.z - foco.target.position.z;
  }
  const largo = Math.hypot(x,y,z) || 1;
  luz[0] = x/largo; luz[1] = y/largo; luz[2] = z/largo;
  luz[3] = activo ? L.rim.value : 0;
  const S = G._fz?.();
  const local = activo && S?.board === st.s && rebotes[G.FZ_BOARDS?.[S.bi]?.id];
  if (local) barrio.value.set(local);
  else barrio.value[3] = 0;
  const f = datos.festival, c = eco.value;
  if (f?.luz) {
    c[0] = f.luz.r; c[1] = f.luz.g; c[2] = f.luz.b;
    c[3] = .34 + .66*(f.pulso?.value || 0);
  } else c[3] = 0;
};
L.luzPersonaje = sh => {
  sh.uniforms.uFzSol = retratoSol;
  sh.uniforms.uFzEco = eco;
  sh.uniforms.uFzBarrio = barrio;
  sh.uniforms.uFzLuna = night;
  sh.fragmentShader = 'uniform vec4 uFzSol, uFzEco, uFzBarrio; uniform float uFzLuna;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
    {
      // La luz que recorta el contorno sigue al escenario. El rebote
      // frontal más suave garantiza que se lea la cara a contraluz.
      vec3 sol = mat3(viewMatrix) * uFzSol.xyz;
      float lado = dot(normal, sol);
      float cielo = dot(normal,viewMatrix[1].xyz);
      float perfil = 1. - saturate(dot(normal,geometryViewDir));
      float cerca = 1. - smoothstep(5.,16.,vViewPosition.z);
      float peso = uFzSol.w * (.24 + .76*cerca);
      float filo = smoothstep(.18,.93,perfil) * smoothstep(-.4,.74,lado + .31*cielo);
      float ventana = smoothstep(-.25,.95,dot(normal,vec3(-.57,.14,.81)));
      float relleno = 1. - smoothstep(.17,.91,dot(outgoingLight,vec3(.22,.69,.09)));
      vec3 tinta = max(vec3(0.), diffuseColor.rgb);
      // Un lado cálido de farol bajo la luna. De día, sombra lavanda
      // y luz miel en las superficies que miran al sol. Conservar negros.
      vec3 penumbra = mix(vec3(.79,.81,.94),vec3(.71,.74,.98),uFzLuna);
      vec3 directa = mix(vec3(1.13,1.05,.95),vec3(.83,.99,1.25),uFzLuna);
      vec3 ribete = mix(vec3(1.,.75,.41),vec3(.34,.72,1.37),uFzLuna);
      vec3 farol = mix(vec3(.135,.12,.125),vec3(.62,.27,.078),uFzLuna);
      vec3 reflejo = tinta * farol * ventana * (.36 + .64*relleno);
      reflejo += sqrt(tinta) * ribete * filo * (.44 + .34*uFzLuna);
      outgoingLight *= mix(vec3(1.),mix(penumbra,directa,smoothstep(-.34,.87,lado)),peso);
      // La contraluz se concentra en la sien en sombra y la parte baja
      // de los brazos. El abanico de color crece al pasar el desfile.
      float bordeFrio = smoothstep(.18,.75,perfil) * (1.-smoothstep(-.56,.38,lado));
      float suelo = 1.-smoothstep(-.88,-.06,cielo);
      vec3 ambiente = mix(vec3(.29,.58,1.12),uFzEco.rgb,uFzEco.w);
      // Reservar el blanco del ojo y el centro de la cara. En los pases de
      // desfile, ceder el ribete al color de las luces de la fiesta.
      float local = uFzBarrio.w * (1.-uFzEco.w);
      ambiente = mix(ambiente,uFzBarrio.rgb,local);
      float vuelta = .23*suelo + .30*bordeFrio + .11*perfil;
      reflejo += local * vuelta * sqrt(tinta) * uFzBarrio.rgb * (.37+.63*relleno);
      reflejo += sqrt(tinta) * ambiente * (.25*bordeFrio + .12*suelo) * (.65+uFzEco.w);
      outgoingLight += min(reflejo,max(vec3(0.),1.05-outgoingLight)) * peso;
    }
    #include <opaque_fragment>`);
};
const nightWeight = s => {
  const c = s.fog && s.fog.color;
  if (!c) return 0;
  const y = c.r * .2126 + c.g * .7152 + c.b * .0722;
  return Math.min(1, Math.max(0, (.18 - y) / .16));
};
L.set = (on) => { L.on = !!on; localStorage.kFzLook = on ? '1' : '0'; };
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
// filtro de brillo: solo lo que pasa de cierto nivel alimenta el bloom
const BRIGHT = 'uniform sampler2D tC; uniform float uTh; varying vec2 vUv; void main(){ vec3 c = texture2D(tC, vUv).rgb; float l = mix(dot(c, vec3(.2126,.7152,.0722)), max(c.r, max(c.g, c.b)), .42); gl_FragColor = vec4(c * smoothstep(uTh, uTh + .6, l), 1.); }';
const BLUR = 'uniform sampler2D tC; uniform vec2 uD; varying vec2 vUv; void main(){ vec3 s = texture2D(tC, vUv).rgb * .227;' +
  's += (texture2D(tC, vUv + uD * 1.385).rgb + texture2D(tC, vUv - uD * 1.385).rgb) * .316; s += (texture2D(tC, vUv + uD * 3.231).rgb + texture2D(tC, vUv - uD * 3.231).rgb) * .070; gl_FragColor = vec4(s, 1.); }';
// Halo del tablero: un gaussiano de 17 posiciones por eje. Cada lectura
// bilineal recoge dos vecinos con su peso relativo. La suma de pesos es 1
// para no blanquear el cielo al suavizar los puntos de luz.
const HALO = `uniform sampler2D tC;
uniform vec2 uD;
varying vec2 vUv;
vec3 pairAt(float k) {
  vec2 d = uD * k;
  return texture2D(tC, vUv + d).rgb + texture2D(tC, vUv - d).rgb;
}
void main() {
  vec3 c = texture2D(tC, vUv).rgb * .104224;
  c += pairAt(1.475984) * .192622;
  c += pairAt(3.444153) * .140526;
  c += pairAt(5.412774) * .079658;
  c += pairAt(7.382089) * .035082;
  gl_FragColor = vec4(c, 1.);
}`;
// Bruma de fondo y sol filtrado por nubes sobre cada paisaje. Los rayos
// se calculan en las cuatro esquinas del pase final, sin cámaras adicionales.
// Color lineal de la bruma, densidad y fuerza de la sombra de las nubes.
const aire = {
  sensoji:   [.49, .75, 1., .21, .26],
  chureito:  [.95, .61, .81, .24, .21],
  katsuoji:  [1., .56, .32, .22, .20],
  kinkakuji: [.94, .74, .46, .19, .27],
  ginkakuji: [.48, .74, .86, .28, .19],
  yasaka:    [.79, .33, .28, .23, .14],
  nara:      [.69, .88, .47, .18, .26],
  shibuya:   [.16, .12, .34, .17, 0],
  kasuga:    [.13, .08, .21, .19, 0],
  zojoji:    [.16, .23, .40, .24, 0]
};
// Luz entre las ramas (komorebi). Color lineal del claro y densidad
// del haz en cada sitio. Los faroles de Kasuga conservan su luz propia.
const claros = {
  sensoji:   [1., .78, .49, .65],
  chureito:  [1., .82, .75, .86],
  katsuoji:  [1., .63, .31, .94],
  kinkakuji: [1., .78, .36, 1.],
  ginkakuji: [.68, .98, 1., .84],
  yasaka:    [1., .47, .24, .58],
  nara:      [1., .86, .38, 1.],
  shibuya:   [.99, .28, .64, .34],
  kasuga:    [.38, .63, 1., .75],
  zojoji:    [.65, .84, 1., .69]
};
// Laca urushi. La tapa convexa refleja una franja de cielo y el canto
// lleva metal incrustado. La dirección reflejada se calcula en el mundo,
// por lo que el destello viaja con la cámara en vez de girar con el HUD.
// Dos programas para las casillas de todo el tablero. Sin mapa de entorno,
// luces, pasadas ni muestras de textura adicionales.
const acabado = localStorage.kFzBarniz !== '0';
L.barniz = id => {
  if (!acabado || !aire[id] || !claros[id]) return null;
  const cielo = {value: new Float32Array(aire[id].slice(0,3))};
  const luz = {value: new Float32Array(claros[id].slice(0,3))};
  const esmaltar = canto => sh => {
    Object.assign(sh.uniforms, {uLacaSol:retratoSol, uLacaCielo:cielo, uLacaLuz:luz});
    sh.fragmentShader = 'uniform vec4 uLacaSol; uniform vec3 uLacaCielo, uLacaLuz;\n' +
      sh.fragmentShader.replace('#include <opaque_fragment>', `
      {
        vec3 r = reflect(-geometryViewDir, normal) * mat3(viewMatrix);
        float cerca = uLacaSol.w * (1. - smoothstep(6.,19.,vViewPosition.z));
        // Dos reflejos anchos, uno del cielo y otro del horizonte bajo.
        float perfil = 1. - saturate(dot(normal,geometryViewDir));
        float rasante = perfil * perfil;
        float ventana = smoothstep(.30,.62,r.y);
        float ribete = 1. - smoothstep(.012,.102,abs(r.y-.29));
        float frente = saturate(dot(r,uLacaSol.xyz));
        float oro = smoothstep(.64,.99,frente);
        vec3 brillo = uLacaCielo * (.06 + .32*rasante) * ventana;
        brillo += uLacaLuz * (.095*ribete + .29*oro*oro);
        vec3 base = outgoingLight;
        ${canto ? `// La corona pasa del reflejo oscuro del suelo al oro del filete.
        float metal = smoothstep(.14,.51,diffuseColor.r + .42*diffuseColor.g);
        float altura = dot(normal,viewMatrix[1].xyz);
        float borde = smoothstep(-.04,.62,altura);
        vec3 sombra = mix(vec3(.42,.31,.46),vec3(1.18,1.03,.81),borde);
        base *= mix(vec3(.80,.84,.98),sombra,metal);
        brillo += (.28*ribete + .13*ventana) * metal * diffuseColor.rgb;
        brillo *= .50 + .54*metal;` :
        `// Un filete fino en la curva del esmalte. Dejar libre el signo central.
        float altura = dot(normal,viewMatrix[1].xyz);
        float curva = 1. - smoothstep(.008,.068,abs(altura-.90));
        base *= mix(vec3(.52,.51,.70),vec3(.97,.99,1.),smoothstep(.57,.98,altura));
        brillo *= .31 + .64*rasante;
        brillo += curva * (.10 + .13*ventana) * uLacaCielo;`}
        outgoingLight = mix(outgoingLight,base + brillo,cerca);
      }
      #include <opaque_fragment>`);
  };
  const aro = esmaltar(true), tapa = esmaltar(false);
  return (m, canto) => {
    m.onBeforeCompile = canto ? aro : tapa;
    m.customProgramCacheKey = () => canto ? 'fzUrushiAro' : 'fzUrushiTapa';
  };
};
// Matriz de huecos redondos, con huecos menores en los bordes de cada
// rama. Una sola textura repetible de 128 px para todo el renderizador.
// La semilla no consume el azar de la partida.
function dosel(TH) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  if (!g) return null;
  let semilla = 311;
  const azar = () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296;
  g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128);
  const sello = document.createElement('canvas');
  sello.width = sello.height = 32;
  const b = sello.getContext('2d');
  if (!b) return null;
  const luz = b.createRadialGradient(16,16,0,16,16,16);
  luz.addColorStop(0,'#fff'); luz.addColorStop(.44,'#ffffffdb'); luz.addColorStop(1,'#ffffff00');
  b.fillStyle = luz; b.fillRect(0,0,32,32);
  for (let i=0; i<21; i++) {
    const cx = azar()*128, cy = azar()*128;
    for (let j=0; j<19; j++) {
      const a = azar()*Math.PI*2, d = azar()*21;
      const x = (cx+Math.sin(a)*d+128)%128, y = (cy+Math.cos(a)*d+128)%128;
      const r = (1.5+azar()*6)*(1-d*.026);
      g.globalAlpha = .48+azar()*.5;
      for (let X=x-128; X<128+r; X+=128) for (let Y=y-128; Y<128+r; Y+=128) {
        if (X+r>0 && Y+r>0) g.drawImage(sello,X-r,Y-r,r*2,r*2);
      }
    }
  }
  const tx = new TH.CanvasTexture(cv);
  tx.wrapS = tx.wrapT = 1000;
  return tx;
}
const RAYOS = `uniform mat4 uProyInv, uCam;
uniform vec3 uFoc, uOrigen;
uniform vec2 uSol;
uniform float uFase;
varying vec2 vHaz;
varying vec3 vRayo;
varying vec2 vUv;
void main(){
  vUv = uv;
  vec4 r = uProyInv * vec4(position.xy, 0., 1.);
  vRayo = mat3(uCam) * (r.xyz / -r.z);
  // Plano de polvo detrás de los jugadores. Proyectarlo desde el sol
  // ancla los haces al tablero durante un paneo. Solo cuatro vértices.
  vec3 plano = uOrigen + vRayo * (uFoc.x + 2.25);
  vec2 suelo = plano.xz - plano.y * uSol + vec2(uFase*.15,uFase*.066);
  vHaz = vec2(suelo.x - .19*suelo.y, suelo.y) * vec2(.092,.016);
  gl_Position = vec4(position.xy, 0., 1.);
}`;
// El filtro horizontal descarta las muestras del sujeto antes de difuminar.
// El vertical conserva el peso en alfa. Así el pelo o los faroles delante de
// la cámara no se extienden sobre el paisaje como un segundo contorno.
const FONDO = `uniform sampler2D tC, tD;
uniform vec2 uD, uRango;
varying vec2 vUv;
vec4 muestra(float paso) {
  vec2 p = vUv + uD * paso;
  float peso = smoothstep(uRango.x, uRango.y, texture2D(tD, p).x);
  return vec4(texture2D(tC, p).rgb, 1.) * peso;
}
void main() {
  gl_FragColor = muestra(0.) * .270 +
    (muestra(-1.) + muestra(1.)) * .217 +
    (muestra(-2.) + muestra(2.)) * .112 +
    (muestra(-3.) + muestra(3.)) * .036;
}`;
const VERTICAL = `uniform sampler2D tC;
uniform vec2 uD;
varying vec2 vUv;
void main() {
  gl_FragColor = texture2D(tC, vUv) * .228 +
    (texture2D(tC, vUv + uD * 1.385) + texture2D(tC, vUv - uD * 1.385)) * .316 +
    (texture2D(tC, vUv + uD * 3.231) + texture2D(tC, vUv - uD * 3.231)) * .070;
}`;
const COMP = `uniform sampler2D tC, tB, tD, tF;
uniform vec2 uPixel;
uniform float uBloom, uSat, uVig, uDof, uNight, uCerca, uEspejo;
uniform vec3 uFoc, uOrigen;
uniform vec4 uBruma, uClaro;
uniform vec2 uSol;
uniform sampler2D tDosel;
varying vec2 vHaz;
uniform float uSombra, uFase, uLadera, uRasante;
varying vec3 vRayo;
varying vec2 vUv;
void main(){
  vec3 c = texture2D(tC, vUv).rgb;
  // El lienzo Retina ya contiene varias muestras por píxel CSS. En esa
  // ruta suavizar solo los bordes de contraste, antes de añadir la luz.
  // Los pesos dependen de la luminancia local, no del tamaño de la pantalla.
  if (uPixel.x > 0.) {
    float luma = dot(c, vec3(.2126,.7152,.0722));
    vec2 grad = vec2(dFdx(luma), dFdy(luma));
    float contraste = max(abs(grad.x), abs(grad.y));
    float borde = smoothstep(.16, .64, contraste / (.12 + luma));
    if (borde > 0.) {
      vec2 paso = .52 * uPixel * grad / max(.001, contraste);
      vec3 vecinos = .5 * (texture2D(tC, vUv + paso).rgb + texture2D(tC, vUv - paso).rgb);
      c = mix(c, vecinos, .63 * borde);
    }
  }
  if (uDof > 0.) {
    float d = texture2D(tD, vUv).x;
    float z = uFoc.y * uFoc.z / (uFoc.z - d * (uFoc.z - uFoc.y));
    if (uCerca > 0.) {
      // Margen de foco para el gesto, las manos, el dado y el borde de la casilla.
      float margen = max(.85, uFoc.x * .22);
      float k = smoothstep(margen, margen + uFoc.x * mix(2., .92, uCerca), z - uFoc.x);
      vec4 fondo = texture2D(tF, vUv);
      float peso = smoothstep(.025, .23, fondo.a) * k * uCerca * uDof;
      c = mix(c, fondo.rgb / max(fondo.a, .001), peso);
    }
    if (uBruma.a > 0.) {
      // Proteger el primer plano y dejar intacto el cielo lejano.
      float distancia = z / max(uFoc.x, .1);
      float fondo = smoothstep(1.12, 2.74, distancia) * (1. - smoothstep(56., 112., z));
      if (uSombra > 0. && z < 80.) {
        vec3 mundo = uOrigen + vRayo * z;
        vec2 p = mundo.xz + vec2(uFase, .37 * uFase);
        float onda = sin(dot(p, vec2(.22,.10))) + .62 * cos(dot(p, vec2(.13,-.31)))
                   + .31 * sin(dot(p, vec2(.52,.33)));
        float penumbra = smoothstep(-.15, 1.28, onda) * (1. - smoothstep(7., 18., mundo.y));
        c *= 1. - uSombra * penumbra * (1. - smoothstep(38., 80., z)) * vec3(1., .77, .39);
      }
      // La bruma se concentra bajo las copas y se tiñe con la dirección
      // del sol. Tras el protagonista queda una franja de sombra fría.
      // Usar la misma profundidad y la misma paleta en cada orientación.
      float ladera = uLadera * uClaro.a;
      float y = uOrigen.y + vRayo.y * z;
      float valle = 1. - smoothstep(1.6,8.2,y);
      float contra = smoothstep(-.40,.89,dot(vRayo.xz,uSol));
      float medio = smoothstep(.22,2.8,z-uFoc.x) * (1.-smoothstep(4.4,12.,z-uFoc.x));
      c *= 1. - ladera * medio * vec3(.29,.18,.065);
      vec3 neblina = mix(uBruma.rgb,uClaro.rgb,ladera*.36*contra);
      // La bruma descansa en el valle y no blanquea los tejados altos.
      float estrato = ladera * fondo * smoothstep(1.45, 5.3, y);
      vec3 alto = mix(vec3(.84,.95,1.11),vec3(.69,.86,1.14),uNight);
      c *= mix(vec3(1.), alto, estrato * (1. - .48*contra));
      c = mix(c, neblina, fondo * uBruma.a * (.45 + ladera * (valle*.46 + contra*.17 - .36)));
      // El centro, los rostros y la lectura de las rutas quedan en foco.
      // El sol proyecta al suelo en la misma dirección que la luz real.
      // En una vista general o en el mapa no se proyecta el dosel.
      if (uClaro.a > 0. && z < 52.) {
        vec3 sitio = uOrigen + vRayo * z;
        float lejos = smoothstep(.5, 10., z - uFoc.x);
        // La luz puntual no debe redibujar las siluetas ya desenfocadas.
        float aire = uClaro.a * (1. - smoothstep(26., 52., z));
        float suelo = (1. - smoothstep(3., 11., sitio.y)) * (1. - smoothstep(.5, 6., z - uFoc.x));
        vec2 p = sitio.xz - sitio.y * uSol + vec2(uFase*.15, uFase*.066);
        float claro = texture2D(tDosel, p*.083).r;
        float afuera = smoothstep(.07, .53, length(vUv-.5));
        float paso = suelo * max(lejos, afuera * .85);
        // Medios tonos azulados en la umbría. Los claros guardan la luz
        // cálida del sol, y la bruma cambia de matiz detrás del jugador.
        c *= 1. + aire * paso * (claro * .86 * uClaro.rgb - vec3(.26,.18,.085));
        c += uClaro.rgb * aire * claro * paso * .085;
        // Los árboles del fondo se recortan en dos planos. Un solo
        // muestreo más del dosel, sin añadir un pase ni difuminar la ruta.
        // La luz nace detrás de la figura y se apaga antes del horizonte.
        float velo = smoothstep(.9, 5.4, z - uFoc.x) * aire * (1.-.62*estrato);
        float haz = texture2D(tDosel, vHaz).r;
        float luz = haz * (.65 + haz * .35);
        // Luz oblicua entre las copas. El claro se mueve con el tablero
        // y el borde de luz aparece al mirar hacia el sol de este lugar.
        // Reutilizar la profundidad y las dos muestras del dosel.
        float banda = smoothstep(.19,.64,claro*.63+haz*.37);
        float lateral = smoothstep(-.45,.73,dot(vRayo.xz,uSol));
        float clave = aire*uRasante*(.4+.6*lateral);
        float campo = suelo * smoothstep(.06,.44, length(vUv-.5));
        vec3 frio = mix(vec3(.54,.68,.87),vec3(.59,.63,.91),uNight);
        c *= mix(vec3(1.),frio,clave*campo*(1.-banda));
        c += clave*campo*banda*(.27*c+.073)*uClaro.rgb;
        float linde = medio*(1.-smoothstep(3.,10.,y));
        vec3 perfil = mix(uClaro.rgb,uBruma.rgb,.18);
        c += clave*linde*(.055+.17*banda)*perfil*(1.-clamp(c,0.,1.));
        vec3 sombra = mix(vec3(.71,.84,1.03), vec3(.82,.88,1.), uNight);
        c *= mix(vec3(1.), sombra, velo * (1. - luz));
        c = mix(c, uBruma.rgb, lejos * aire * (.037 - .017*estrato));
        // Atenuar la dispersión al pie de las puertas translúcidas.
        c += uClaro.rgb * velo * luz * mix(.23, .085, uNight) * smoothstep(.30,.87,vUv.y);
      }
    }
  }
  // El halo del estanque usa el desenfoque ya calculado. Sin pases ni
  // lecturas de profundidad adicionales. El HUD queda fuera del lienzo.
  vec3 halo = texture2D(tB, vUv).rgb;
  c += halo * uBloom;
  if (uEspejo > 0.) {
    vec2 margen = abs(vUv-.5);
    float bruma = smoothstep(.24,.59,length(margen));
    float oro = smoothstep(.18,.62,c.r - c.b);
    vec3 lago = c*vec3(.74,.93,1.17) + vec3(.025,.019,.064);
    lago = mix(lago, c*vec3(1.21,1.03,.96),oro);
    lago += halo*(.11+.27*bruma);
    lago = mix(lago,vec3(.20,.42,.85),bruma*.19);
    c = mix(c,lago,uEspejo);
  }
  float l = dot(c, vec3(.2126, .7152, .0722));
  // Menos saturación en las sombras profundas. Evitar canales negativos en ACES.
  c = max(vec3(0.), mix(vec3(l), c, mix(1.02, uSat, smoothstep(.015, .25, l))));
  c *= mix(vec3(1.02, 1., .973), vec3(1., 1.025, 1.06), uNight);
  vec2 d2 = vUv - .5;
  c *= 1. - dot(d2, d2) * uVig;
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// Se dibujan juntos la penumbra del cuerpo y los dos apoyos de cada figura.
// El plano pertenece al suelo, para que no gire ni suba con el esqueleto.
const apoyos = new WeakMap();
const piesDe = o => {
  if (!apoyos.has(o)) {
    const par = [];
    o.traverse(pie => {
      if (!pie.isBone || !/^(Left|Right)Foot$/.test(pie.name)) return;
      const punta = pie.getObjectByName(pie.name.replace('Foot', 'ToeBase'));
      par.push({ pie, punta: punta?.isBone ? punta : null });
    });
    apoyos.set(o, par);
  }
  return apoyos.get(o);
};
const contactos = st => {
  const TH = T(), pose = new TH.Object3D(), tinta = new TH.Color();
  const centro = new TH.Vector3(), punto = new TH.Vector3(), escala = new TH.Vector3();
  const dedo = new TH.Vector3();
  const capacidad = 36;
  const turno = new Float32Array(4), reflejo = new TH.Vector2(1, 0);
  const reducir = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let escena = null, lote, n, revisar = 0, intentos = 0, giro = 0;
  const figuras = new Map();
  const crear = () => {
    const geo = new TH.PlaneGeometry(2, 2);
    geo.rotateX(-Math.PI / 2);
    const mat = new TH.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false,
      uniforms: {
        uJugador: { value: G._fzCOLS.map(color => new TH.Color(color)) },
        uReflejo: { value: reflejo },
        uNoche: night
      },
      vertexShader: `varying vec2 vP;
        varying vec3 vMarca, vLaca;
        uniform vec3 uJugador[4];
        void main(){
          vP = uv * 2. - 1.;
          vMarca = instanceColor;
          vLaca = uJugador[max(0, int(instanceColor.b) - 1)];
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
        }`,
      // R = intensidad, G = peso del turno, B = jugador (0 para la sombra).
      // Laca y broche se dibujan sobre el plano, sin texturas por jugador.
      fragmentShader: `varying vec2 vP;
        varying vec3 vMarca, vLaca;
        uniform vec2 uReflejo;
        uniform float uNoche;
        void main(){
          vec3 tinta = mix(vec3(.021,.012,.046),vec3(.006,.009,.037),uNoche);
          float d = max(0., 1. - dot(vP,vP));
          // La planta conserva un núcleo oscuro dentro de la penumbra.
          float alfa = d*d*mix(.72+.28*d,.42+.58*d*d*d,vMarca.g);
          ${acabado ? `// La oclusión se concentra en la huella. La penumbra
          // recoge luz fría del cielo, mientras el núcleo permanece oscuro.
          float peso = vMarca.g * d;
          float nucleo = peso*peso*peso;
          tinta *= mix(vec3(.90,1.08,1.32),vec3(.29,.23,.32),nucleo);
          alfa = mix(alfa, 1.-(1.-alfa)*(1.-alfa), .66 + .34*peso);
          // El eje local sigue la línea entre talón y punta. La luz alcanza
          // primero el arco del pie. Al levantarlo se funden las dos huellas.
          float apoyo = vMarca.g*smoothstep(.12,.66,vMarca.r);
          float talon = 1.-smoothstep(.04,.56,dot(vP-vec2(0.,.26),vP-vec2(0.,.26)));
          vec2 punta = (vP+vec2(0.,.28))*vec2(.88,1.25);
          float huella = max(talon,1.-smoothstep(.055,.57,dot(punta,punta)));
          // El talón apoya con más fuerza y deja un claro junto al arco.
          // Fundirlo con la penumbra al despegar, sin cambiar la silueta.
          float planta = smoothstep(.35,.94,huella) * apoyo;
          alfa = mix(alfa, .28*alfa+.72*huella, apoyo);
          alfa += (1.-alfa)*planta*.39;
          tinta *= mix(vec3(1.),vec3(.63,.57,.82),planta);
          // Sombra extendida de la figura y luz dispersa del cielo en el borde.
          float aire = (1.-vMarca.g)*(1.-d);
          // En el borde de la huella la luz difusa levanta la sombra.
          float penumbra = smoothstep(.02,.62,d);
          alfa *= (1.+.28*aire)*mix(.55,1.,penumbra);
          alfa += (1.-alfa)*.23*nucleo;
          tinta += mix(vec3(.034,.047,.10),vec3(.017,.025,.062),uNoche)*aire;` : ''}
          if(vMarca.b > .5){
            vec3 esmalte = vLaca;
            float turno = vMarca.g;
            float r = length(vP);
            float borde = abs(r - .745);
            float aa = max(.003, .60 * fwidth(r));
            float ancho = .053 + .042 * turno;
            float banda = 1. - smoothstep(ancho-aa, ancho+aa, borde);
            float bisel = 1. - smoothstep(ancho-.027-aa, ancho-.027+aa, borde);
            float luz = max(0., dot(vP, uReflejo) * 1.33);
            float brillo = min(1., luz*luz*luz*luz);
            vec3 oro = mix(vec3(.92,.41,.045), vec3(1.5,1.22,.56), .52 + .48*vP.y);
            vec3 cinta = mix(esmalte, oro, turno);
            cinta = mix(cinta, esmalte * (.60 + .50*smoothstep(.66,.77,r)), bisel);
            tinta = mix(tinta, cinta + brillo*brillo*vec3(.53,.40,.22)*turno, banda);
            alfa = 1. - smoothstep(ancho+.021-aa, ancho+.021+aa, borde);
            // Broche frontal en forma de rombo. Permite reconocer el turno
            // incluso sin distinguir el color del jugador.
            vec2 p = vec2(abs(vP.x),vP.y+.745);
            float rombo = p.x*.93 + abs(p.y);
            float insignia = 1. - smoothstep(.176-aa,.176+aa,rombo);
            float faceta = smoothstep(-aa,aa,p.y+.44*vP.x);
            vec3 biselOro = mix(oro, vec3(1.6,1.35,.63), faceta);
            vec3 piedra = esmalte*(.78+.40*faceta) + vec3(.28,.17,.10)*faceta;
            vec3 joya = mix(biselOro, vec3(.084,.019,.066), smoothstep(.147-aa,.147+aa,rombo));
            joya = mix(piedra,joya,smoothstep(.086-aa,.086+aa,rombo));
            tinta = mix(tinta,joya,insignia*turno);
            alfa = max(alfa,insignia*turno);
            float punto = abs(p.x-.247)*.76 + abs(p.y-.041);
            tinta = mix(tinta, biselOro, (1.-smoothstep(.042-aa,.042+aa,punto))*turno);
          }
          gl_FragColor = vec4(tinta, alfa * vMarca.r);
          #include <colorspace_fragment>
        }`
    });
    const m = new TH.InstancedMesh(geo, mat, capacidad);
    m.renderOrder = -1; m.frustumCulled = false;
    // Un reto puede empezar sin actores. Three sólo declara instanceColor
    // tras setColorAt y compila incluso un lote vacío si sigue visible.
    m.setColorAt(0,tinta.setRGB(0,0,0));
    m.visible = false;
    m.name = 'fz-contacto'; m.userData.lookBlob = true;
    return m;
  };
  const marcar = (x, y, z, rx, rz, fuerza, jugador = 0, foco = 0, rumbo = 0) => {
    if (n >= capacidad || fuerza < .01) return;
    pose.position.set(x, y, z); pose.scale.set(rx, 1, rz);
    pose.rotation.y = jugador ? giro : rumbo;
    pose.updateMatrix();
    lote.setMatrixAt(n, pose.matrix);
    lote.setColorAt(n++, tinta.setRGB(fuerza, foco, jugador));
  };
  const visible = o => {
    for (let a = o; a; a = a.parent) {
      if (!a.visible) return false;
      if (a === escena) return true;
    }
    return false;
  };
  const apoyar = (o, suelo, alza = 0) => {
    if (!o?.isObject3D || !visible(o)) return;
    const u = o.userData;
    o.getWorldPosition(centro); o.getWorldScale(escala);
    const alto = (u.h || 1.3) * Math.abs(escala.y);
    const ancho = (u.w || (u.h || 1.3) * .8) * Math.max(Math.abs(escala.x), Math.abs(escala.z));
    if (alto < .1 || ancho < .1 || centro.y < -3) return;
    const y = (suelo ?? centro.y) + (alza ? alza + .012 : .021);
    const salto = Math.max(0, centro.y - y) / alto;
    if (salto > 1.45 || centro.y < y - .12) return;
    const difusa = u.flyer || u.ride;
    const radio = Math.min(1.48, ancho * (.81 + salto * .42));
    // La sombra ancha pierde contraste al subir. Suavizar también la
    // salida de los saltos altos, sin cambiar el aro ni añadir instancias.
    const fin = Math.max(0, Math.min(1, (1.45 - salto) / .38));
    const pies = difusa ? null : piesDe(o);
    const densidad = difusa ? .28 : pies.length ? .43 : .52;
    // El vector del decorado es (sol.x/sol.y, sol.z/sol.y). Proyectar el
    // centro de masa en sentido opuesto, sin rebasar el apoyo al atardecer.
    const sol = escena.userData.solTerreno;
    const sx = sol?.x || 0, sz = sol?.y || 0, pendiente = Math.hypot(sx,sz);
    const largo = Math.min(radio * .36, alto * (.17 + .14 * salto) * pendiente);
    const offset = pendiente ? largo / pendiente : 0;
    marcar(centro.x - sx * offset, y, centro.z - sz * offset,
      radio * .87, radio + largo * .64, densidad * fin * fin * (3 - 2 * fin) / (1 + 3 * salto),
      0, 0, pendiente ? Math.atan2(sx,sz) : Math.PI / 2);
    if (!pies || salto > .26) return;
    // Proyectar talón y puntera en el plano real. Al despegar el talón
    // el apoyo viaja hacia la punta en vez de seguir al tobillo suspendido.
    for (const {pie, punta} of pies) {
      pie.getWorldPosition(punto);
      let x = punto.x, z = punto.z, rumbo = 0;
      let distancia = (punto.y - y) / alto - .072;
      let rx = ancho * .29, rz = ancho * .31;
      if (punta) {
        punta.getWorldPosition(dedo);
        const dx = dedo.x - x, dz = dedo.z - z;
        const largo = Math.hypot(dx,dz);
        if (largo > .0001 * alto && largo < .36 * alto) {
          const alzar = (dedo.y - y) / alto - .033;
          const t = Math.max(.16, Math.min(.82, .44 + 4 * (distancia - alzar)));
          x += t * dx;
          z += t * dz;
          distancia = Math.min(distancia, alzar);
          rumbo = Math.atan2(dx,dz);
          rx = Math.min(.245 * ancho, .18 * alto);
          rz = rx + Math.min(.74 * largo, .19 * alto);
        }
      }
      // Una planta en el aire ocupa más superficie y pesa menos. Con un
      // esqueleto sin dedos se conserva el apoyo redondo del tobillo.
      const u = Math.max(0, Math.min(1, distancia / .165));
      const suelta = u * u * (3 - 2 * u);
      const difusion = 1 + .46 * suelta;
      marcar(x, y, z, rx * difusion, rz * difusion, .71 * (1 - suelta), 0, 1, rumbo);
    }
  };
  // Una pasada al terminar la carga inicial reconoce también modelos
  // anidados. Solo los personajes con altura y raíz de figura son candidatos.
  const registrar = o => {
    const u = o.userData;
    if (!u.h || typeof u.pj !== 'string' || figuras.has(o)) return;
    // Conservar el plano de salida de cada participante en los saltos.
    const y = o.getWorldPosition(punto).y;
    figuras.set(o, o.parent === escena && Math.abs(y) < .12 ? 0 : y);
  };
  const jugador = (S, i, activo, paso) => {
    const p = S.pl[i], o = p.obj;
    if (!o) return;
    o.userData.alzaCasilla = 0;
    if (!visible(o)) return;
    const enTurno = S.who === i && S.cur === i ? 1 : 0;
    turno[i] += (enTurno - turno[i]) * paso;
    // Los puestos ya tienen un disco de madera de su color.
    const puesto = p.out && S.lobby?.slots?.[i];
    if (puesto) { if (activo) apoyar(o, puesto.y); return; }
    const ficha = S.tiles?.[p.pos], c = ficha?.g.position, v = o.position;
    const d2 = c ? (v.x - c.x)**2 + (v.z - c.z)**2 : Infinity;
    const cerca = d2 < 1;
    const suelo = cerca ? c.y + .3 : v.y - (o.userData.ride ? 1.15 : 0);
    const alza = cerca ? ficha.alza || 0 : 0;
    // Centrar la suela sobre el perfil convexo sin mover la posición lógica.
    if (cerca && !o.userData.ride) o.userData.alzaCasilla = alza * (1 - d2 * .82);
    if (activo) apoyar(o, suelo, alza);
    // Mantener la marca en la casilla, nunca pegada a los pies durante el
    // vuelo de una nube, una estrella o un salto para lanzar el dado.
    if (!cerca || o.userData.ride || v.y < suelo - .10) return;
    let distancia = 1.6;
    for (const otro of S.pl) {
      if (p === otro || otro.out || !otro.obj || !otro.obj.visible) continue;
      const q = otro.obj.position;
      distancia = Math.min(distancia, (v.x - q.x)**2 + (v.z - q.z)**2);
    }
    const foco = turno[i], radio = Math.min(.66 + foco * .16, Math.sqrt(distancia) * .55);
    const opacidad = Math.min(1, 1.38 - (v.y - suelo) * .84, radio * 4, (1 - d2) * 2);
    marcar(v.x, suelo + alza + (alza ? .014 : .006), v.z, radio, radio, opacidad * (.84 + .16 * foco), i + 1, foco);
  };
  const frame = (activo, dt, t) => {
    if (lote) lote.visible = false;
    const S = G._fz?.();
    if (escena !== st.s) {
      // Los minijuegos pueden reutilizar una figura del tablero.
      if (S?.st === st && escena === S.board) {
        for (const p of S.pl) if (p.obj) p.obj.userData.alzaCasilla = 0;
      }
      escena = st.s; figuras.clear(); revisar = intentos = 0;
      if (lote && escena) escena.add(lote);
    }
    if (!S || S.st !== st || st.render2) return;
    const tablero = S.board === st.s;
    if (!tablero && !activo) return;
    // No inventar un suelo para nadadores, vehículos o vuelos libres.
    const M = G.FZ_CURM, min = G.FZ_MINI;
    if (M && min && (M === min.onsen || M === min.caballitos || M === min.nubes ||
        M === min.carritos || M === min.toriicielo)) return;
    if (!lote) {
      lote = crear();
      escena.add(lote);
    }
    n = 0;
    // La tapa de fiesta-pulido alcanza y=.335 y el glifo transparente
    // (orden 2) se dibuja después del esmalte. Apoyar sobre ambas capas.
    lote.renderOrder = tablero ? 4 : -1;
    if (tablero) {
      const ang = !activo || reducir?.matches ? 0 : t * 1.5;
      reflejo.set(Math.cos(ang), Math.sin(ang));
      giro = Math.atan2(st.cam.position.x - st.camAt.x, st.cam.position.z - st.camAt.z);
      const paso = !activo || reducir?.matches ? 1 : 1 - Math.exp(-dt * 12);
      for (let i = 0; i < S.pl.length; i++) jugador(S, i, activo, paso);
      if (activo) {
        apoyar(S.monk?.userData?.pj || S.monk);
        apoyar(S.tanuki);
        const ave=S.aveTablero, suelo=ave?.userData?.posadero;
        if (suelo!=null && visible(ave)) {
          const v=ave.position, altura=Math.max(0,v.y-suelo);
          const sombra=Math.max(0,1-altura/1.25);
          const r=.31*ave.scale.x+.18*altura;
          const sol=escena.userData.solTerreno;
          marcar(v.x-(sol?.x||0)*altura,suelo+.009,v.z-(sol?.y||0)*altura,
            r,r*.82,.55*sombra*sombra);
        }
      }
    } else {
      if (performance.now() >= revisar) {
        escena.traverseVisible(registrar);
        revisar = figuras.size >= S.pl.length || ++intentos >= 12 ? Infinity : performance.now() + 300;
      }
      for (const [o, suelo] of figuras) {
        apoyar(o, M && M === min?.kusudama ? .069 : suelo);
      }
    }
    lote.count = n;
    if (n) {
      lote.instanceMatrix.needsUpdate = true;
      lote.instanceColor.needsUpdate = true;
      lote.visible = true;
    }
  };
  return { frame, dispose() {
    if (!lote) return;
    lote.removeFromParent(); lote.geometry.dispose(); lote.material.dispose(); lote.dispose();
  } };
};

// ---------- posproceso ----------
const post = (r, movil = false) => { const TH = T(); if (!TH.WebGLRenderTarget || !TH.ShaderMaterial) return null;
  const sz = new TH.Vector2(); r.getDrawingBufferSize(sz);
  // Un destino HDR 4x de 3,2 Mpx puede necesitar otros 153,6 MB solo
  // para sus muestras de color y profundidad. Conservar la resolución nativa
  // y el mapa de profundidad, y prescindir de esa copia en pantallas densas.
  const ahorro = localStorage.kFzAhorro !== '0', clasico = localStorage.kFzRitmoGPU==='0';
  const muestras = () => movil || ahorro && sz.x * sz.y >= 1200000 &&
    (r.getPixelRatio?.() || 1) >= 1.35 ? 0 : 4;
  const mk = (w, h, ms) => new TH.WebGLRenderTarget(w, h, {
    type: TH.HalfFloatType, samples: ms || 0, depthBuffer: ms != null
  });
  const P = { main: mk(sz.x, sz.y, muestras()), a: mk(1, 1), b: mk(1, 1), fa: mk(1, 1), fb: mk(1, 1), w: 0, h: 0 };
  if (TH.DepthTexture && L.dof !== false && localStorage.kFzDof !== '0') { try { P.main.depthTexture = new TH.DepthTexture(sz.x, sz.y); P.dofOK = 1; } catch (e) { P.dofOK = 0; } }
  const quad = new TH.Mesh(new TH.PlaneGeometry(2, 2)); quad.frustumCulled = false; const sc = new TH.Scene(); sc.add(quad);
  const sh = (fs, u, tm) => new TH.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: !!tm });
  P.bright = sh(BRIGHT, { tC: { value: null }, uTh: { value: .9 } }); P.blur = sh(BLUR, { tC: { value: null }, uD: { value: new TH.Vector2() } });
  P.halo = sh(HALO, { tC: { value: null }, uD: { value: new TH.Vector2() } });
  const quieto = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  P.comp = sh(COMP, {
    uCam: { value: new TH.Matrix4() }, uProyInv: { value: new TH.Matrix4() },
    uClaro: { value: new Float32Array(4) }, uSol: { value: new TH.Vector2() },
    tDosel: { value: null },
    uOrigen: { value: new TH.Vector3() }, uBruma: { value: new Float32Array(4) },
    uEspejo: { value: 0 }, uFase: { value: 0 }, uSombra: { value: 0 }, tC: { value: null }, tB: { value: null }, uNight: night, uBloom: { value: .36 }, uSat: { value: 1.12 }, uVig: { value: .4 }, tD: { value: null }, tF: { value: null }, uDof: { value: 0 }, uFoc: { value: new TH.Vector3(10, .1, 400) } }, true);
  P.comp.vertexShader = RAYOS;
  P.comp.uniforms.uCerca = { value: 0 };
  const rasante = localStorage.kFzRasante !== '0';
  P.comp.uniforms.uRasante = {value:0};
  P.comp.uniforms.uLadera = { value: acabado ? 1 : 0 };
  P.comp.uniforms.uPixel = { value: new TH.Vector2() };
  P.fondo = sh(FONDO, { tC: { value: null }, tD: { value: null }, uRango: { value: new TH.Vector2() }, uD: { value: new TH.Vector2() } });
  P.vertical = sh(VERTICAL, { tC: { value: null }, uD: { value: new TH.Vector2() } });
  const pass = (m, to, cam) => { quad.material = m; r.setRenderTarget(to); r.render(sc, cam); };
  const filtrar = (cam, material, src, dst, x, y) => {
    const U = material.uniforms;
    U.tC.value = src.texture;
    U.uD.value.set(x / dst.width, y / dst.height);
    pass(material, dst, cam);
  };
  P.escala = 1;
  P.size = () => {
    r.getDrawingBufferSize(sz);
    // Elegir sobre el búfer físico. Bajar la escala temporalmente no debe
    // reactivar MSAA precisamente en el tramo más exigente de la partida.
    const ms = muestras();
    // El lienzo, el HUD y el pase final mantienen la resolución de pantalla.
    if (P.escala < 1 && sz.x * sz.y >= 1e6) {
      sz.x = Math.round(sz.x * P.escala);
      sz.y = Math.round(sz.y * P.escala);
    }
    const mismo = sz.x === P.w && sz.y === P.h;
    if (mismo && ms === P.main.samples) return;
    // setSize descarta los búferes de la resolución anterior. Un cambio
    // solo de densidad (por ejemplo al conectar una pantalla) también lo exige.
    if (mismo) P.main.dispose();
    else P.main.setSize(sz.x, sz.y);
    P.main.samples = ms;
    P.w = sz.x; P.h = sz.y;
    P.comp.uniforms.uPixel.value.set(ms ? 0 : 1/P.w, ms ? 0 : 1/P.h);
    const bw = Math.max(1, sz.x >> 2), bh = Math.max(1, sz.y >> 2); P.a.setSize(bw, bh); P.b.setSize(bw, bh);
    // Un tercio por eje para el fondo. Reducirlo solo con la escala adaptativa.
    const fw = Math.max(1, Math.round(sz.x / 3)), fh = Math.max(1, Math.round(sz.y / 3));
    P.fa.setSize(fw, fh); P.fb.setSize(fw, fh);
  };
  // Paso ligero: mismo destino y un solo pase final. Pintar directo en el
  // lienzo cambia el tono y la salida de color, y obliga a recompilar los
  // sombreadores de toda la escena (1,5 s parado justo cuando ya va lento).
  const ligero = (s, cam, tm) => {
    const U = P.comp.uniforms, brillo = U.uBloom.value;
    U.uDof.value = U.uBruma.value[3] = U.uEspejo.value = U.uBloom.value = 0;
    U.tC.value = P.main.texture; U.tB.value = P.a.texture;
    r.toneMapping = tm;
    try { pass(P.comp, null, cam); } finally { U.uBloom.value = brillo; }
  };
  P.render = (s, cam) => { P.size(); const tm = r.toneMapping; r.setRenderTarget(P.main);
    if (G.FZ_ESTRENO?.(r, s, cam)) { r.setRenderTarget(null); return; }
    r.render(s, cam);
    if (P.ligero) { ligero(s, cam, tm); return; }
    P.bright.uniforms.tC.value = P.main.texture; pass(P.bright, P.a, cam);
    const filtro = s.userData.look ? P.halo : P.blur;
    filtrar(cam, filtro, P.a, P.b, 1, 0);
    filtrar(cam, filtro, P.b, P.a, 0, 1);
    // Con carga alta reutilizar la primera convolución para el brillo
    // del minijuego, sin sacrificar la profundidad ni la nitidez del HUD.
    if (filtro === P.blur && (P.escala===1 || clasico)) {
      filtrar(cam, filtro, P.a, P.b, 2, 0);
      filtrar(cam, filtro, P.b, P.a, 0, 2);
    }
    // Desenfoque del fondo independiente del halo de las luces.
    const U = P.comp.uniforms, dof = P.dofOK && L.dofK ? L.dofK(cam) : 0; U.uDof.value = dof;
    U.uEspejo.value = s.userData?.lagoDorado || 0;
    if (dof > 0) {
      const foco = L.focus || 10, t = Math.min(1, Math.max(0, (16 - foco) / 10));
      const cerca = t * t * (3 - 2 * t);
      U.uCerca.value = cerca;
      // En la vista general se conservan la niebla y las nubes de cada mapa,
      // pero no se filtran las rutas ni se ejecutan los dos pases de fondo.
      if (cerca > 0) {
        const { near, far } = cam, escala = far / (far - near);
        const desde = foco + Math.max(.46, foco * .12);
        const hasta = foco + Math.max(.85, foco * .22);
        P.fondo.uniforms.uRango.value.set(escala * (1 - near / desde), escala * (1 - near / hasta));
        P.fondo.uniforms.tD.value = P.main.depthTexture;
        const radio = Math.max(.72, Math.min(1.34, Math.min(P.w, P.h) / 740));
        filtrar(cam, P.fondo, P.main, P.fb, radio, 0);
        filtrar(cam, P.vertical, P.fb, P.fa, 0, radio);
      }
      const pal = s.userData.look && aire[s.userData.paisaje];
      U.uBruma.value[3] = 0;
      if (pal) {
        const sitio = s.userData.paisaje, perfil = claros[sitio], sol = s.userData.solTerreno;
        const retiro = Math.min(1,Math.max(0,(26-foco)/12));
        U.uClaro.value[3] = 0;
        if (perfil && sol && retiro > 0) {
          if (!P.doselProbado) { P.doselProbado = true; U.tDosel.value = dosel(TH); }
          if (U.tDosel.value) {
            // La tarde se recupera del estado de la partida, sin reloj real.
            const hora=s.userData.ocaso?.value?.[3] || 0;
            U.uRasante.value=rasante&&P.escala===1 ? .66+.34*hora : 0;
            U.uSol.value.copy(sol);
            U.uClaro.value.set(perfil);
            U.uClaro.value[3] *= retiro*retiro*(3-2*retiro);
          }
        }
        for (let j = 0; j < 4; j++) U.uBruma.value[j] = pal[j];
        U.uCam.value.copy(cam.matrixWorld);
        U.uProyInv.value.copy(cam.projectionMatrixInverse);
        U.uOrigen.value.setFromMatrixPosition(cam.matrixWorld);
        U.uSombra.value = pal[4] * (1 - night.value);
        U.uFase.value = quieto ? 0 : (G.FZ_FX?.T?.value || 0) * .42;
      }
      U.tD.value = P.main.depthTexture; U.tF.value = cerca > 0 ? P.fa.texture : null; U.uFoc.value.set(L.focus || 10, cam.near, cam.far); }
    P.comp.uniforms.tC.value = P.main.texture; P.comp.uniforms.tB.value = P.a.texture; r.toneMapping = tm; pass(P.comp, null, cam); };
  P.dispose = () => { P.comp.uniforms.tDosel.value?.dispose(); [P.main, P.a, P.b, P.fa, P.fb].forEach(t => t.dispose()); [P.bright, P.blur, P.halo, P.fondo, P.vertical, P.comp].forEach(m => m.dispose()); quad.geometry.dispose(); };
  return P; };

// ---------- personajes: luz de contorno (rim) cálida, como figuras de juguete ----------
// Aspecto de peluche (pedido de Mario 2026-12-17): mate, sin brillo, felpa suave con borde aterciopelado;
// los pájaros con plumitas en escamas y los animales con pelito. Va siempre (no depende del botón ✨).
L.PLUSH = { feather: ['tengu', 'grulla', 'fenix'], fur: ['kitsune', 'neko', 'inoshishi', 'komaa', 'komaun', 'tanuki', 'mono'], none: ['buda'], silk: ['geisha', 'yukata'], scale: ['ryu', 'kappa'] };
// Una muestra de 256 px para todo el reparto. Rojo = mechones, verde =
// plumas solapadas, azul = urdimbre y alfa = brocado. Son datos lineales.
// La semilla propia evita cambiar la secuencia aleatoria de la partida.
let muestra;
const tejido = () => {
  if (muestra) return muestra;
  const TH = T(), cv = document.createElement('canvas'), N = 256;
  cv.width = cv.height = N;
  const g = cv.getContext('2d', { willReadFrequently: true });
  let seed = 9173;
  const rnd = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  g.fillStyle = '#808080'; g.fillRect(0, 0, N, N);
  // Una mecha se abre en varios pelos con una punta común. Repetir
  // los que atraviesan el borde permite envolver hasta las orejas.
  for (let i = 0; i < 390; i++) {
    const x = rnd() * N, y = rnd() * N;
    const largo = 9 + 19 * rnd();
    // Dos remolinos por muestra. Evitar que el pelaje parezca lluvia.
    const dx = 7 * Math.sin(x * Math.PI / 64 + .9 * Math.sin(y * Math.PI / 32)) + rnd() * 4 - 2;
    const claro = rnd() > .48;
    for (let j = -2; j <= 2; j++) {
      const ancho = 1 + rnd() * 2.6, fin = largo * (.7 + rnd() * .4);
      g.fillStyle = (j === -2 ? !claro : claro) ? '#ffffff63' : '#00000052';
      for (const u of [x, x + (x < 16 ? N : -N)]) {
        if (u < -16 || u > N + 16) continue;
        for (let v = y; v > -fin; v -= N) {
          g.beginPath(); g.moveTo(u + j * 3, v);
          g.quadraticCurveTo(u + j * 2 + dx, v + fin * .42, u + dx + j, v + fin);
          g.quadraticCurveTo(u + j * 2 + dx + ancho, v + fin * .50, u + j * 3, v);
          g.fill();
        }
      }
    }
  }
  const pixels = g.getImageData(0, 0, N, N), data = pixels.data;
  const wave = new Float32Array(16);
  for (let i = 0; i < 16; i++) wave[i] = Math.cos(Math.PI * i / 8);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    // Dos hileras alternadas. Curva de la punta, cañón, barbas y
    // sombra de la hilera anterior. La escama usa la misma forma, más fina.
    let v = y / 32, row = Math.floor(v);
    let u = (x + 32 * (row & 1)) % 64 / 32 - 1;
    if (v - row > 1 - u * u * .4) { row++; u += u < 0 ? 1 : -1; }
    const punta = 1 - u * u * .4 - (v - row);
    const barbas = wave[(y * 2 + Math.round(Math.abs(u) * 18)) & 15];
    data[i + 1] = 144 - 46 * Math.abs(u) + (Math.abs(u) < .055 ? 26 : 0)
      + 12 * barbas - 67 * Math.max(0, 1 - punta * 8) + 12 * Math.max(0, 1 - Math.abs(punta - .21) * 6);
    // Desfase de media celda y una sombra corta bajo las puntas.
    const fila = y >> 5, cx = (x + 32 * (fila & 1)) & 63;
    const puntaPelo = ((y + 8*wave[(cx>>2)&15] + 32) % 32) / 32;
    data[i] = 128 + (data[i]-128)*.82 + (puntaPelo-.5)*22;
    // Una pasada por arriba y otra por debajo.
    const a = wave[x & 15], b = wave[y & 15];
    data[i + 2] = 128 + 49 * Math.max(a, b) + 27 * Math.min(a, b)
      + 17 * wave[(x + y) & 15] + (rnd() - .5) * 22;
    // Seigaiha sobre seda. Dos filas de olas se solapan, cada una bordada
    // con tres arcos. Empalme exacto en las cuatro costuras de la muestra.
    const rx = ((x + 64*((y>>6)&1)) & 127)-64, ry = 64-(y & 63);
    const d = Math.hypot(rx,ry);
    const arco = d < 64 ? d : Math.hypot(64-Math.abs(rx),ry-64);
    const distancia = Math.min(Math.abs(arco-58), Math.abs(arco-41), Math.abs(arco-24));
    const oro = Math.max(0,1-distancia/5.5);
    data[i+3] = 144 + 96*oro + 13*wave[(x-y)&15];
  }
  g.putImageData(pixels, 0, 0);
  muestra = new TH.CanvasTexture(cv);
  muestra.wrapS = muestra.wrapT = TH.RepeatWrapping || 1000;
  return muestra;
};
// Proyectar desde tres lados en la pose de reposo. La fibra permanece en
// el mismo sitio al hablar o saltar, también donde se unen las islas UV.
const PLUSH_V = `varying vec3 vPO, vFibra;
uniform float uPS, uBase;
`;
const PLUSH_F = `varying vec3 vPO, vFibra;
uniform sampler2D uTejido;
uniform float uDensidad, uPiel, uHerraje;
`;
const detalle = `#include <map_fragment>
 float fzRelieve = 0., fzOro = 0., fzLaca = 0., fzTrama = 0., fzBrocado = 0.;
 vec2 fzPendiente = vec2(0.);
 {
   vec3 P = vPO * uDensidad;
   // Los mipmaps de la muestra filtran la trama fina al alejar la cámara.
   // No hay atan ni cortes en los polos ni al dar la vuelta a la figura.
   vec4 muestra = texture2D(uTejido, P.zy) * vFibra.x
                + texture2D(uTejido, P.xz) * vFibra.y
                + texture2D(uTejido, P.xy) * vFibra.z;
   vec3 hilo = muestra.rgb - .5;
   float luz = dot(diffuseColor.rgb, vec3(.25, .62, .13));
   float claro = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
   float oscuro = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
   float tejido = hilo.b;
   float relieve = 0.;
   // En el kabuto y la campanilla el metal está pintado en el mismo
   // mapa que la cara. Aislar el latón antes de iluminar el tejido.
   if (uHerraje > .5) {
     float amarillo = smoothstep(.055,.185,diffuseColor.g - diffuseColor.b)
       * smoothstep(.14,.37,diffuseColor.r) * (1.-smoothstep(.085,.21,diffuseColor.b));
     if (uHerraje > 1.5) {
       float collar = 1. - smoothstep(.055,.09,abs(vPO.y - .38));
       fzOro = amarillo * collar * (1. - smoothstep(.06,.095,abs(vPO.z)));
     } else {
       fzOro = amarillo;
       fzLaca = smoothstep(.08,.38,diffuseColor.r) * (1. - smoothstep(.026,.085,diffuseColor.g));
     }
   }
   if (uPK == 3.) {
     // Mechones cortos y mates. Reducir el relieve en la nariz y los ojos.
     float pelo = smoothstep(.008, .085, luz);
     fzTrama = pelo * (1. - fzOro);
     // Las puntas reciben luz antes que la fibra corta de la raíz.
     // El collar y las piezas de latón conservan su superficie lisa.
     float mecha = hilo.r + (.22 - abs(hilo.r)) * hilo.b * .43;
     relieve = mecha * (.055 + 1.02 * fzTrama);
   } else if (uPK == 2.) {
     float pluma = 1. - .47 * smoothstep(.30, .64, claro - oscuro);
     if (uPiel > .5) pluma *= 1. - smoothstep(.14, .48, luz);
     else pluma *= 1. - .75 * smoothstep(.15, .45, diffuseColor.g - diffuseColor.b);
     fzTrama = pluma * smoothstep(.015,.13,luz);
     relieve = mix(.12 * tejido, 1.28 * hilo.g + .31 * hilo.r, fzTrama);
   } else if (uPK == 4.) {
     float escama = smoothstep(.04, .22, diffuseColor.g - diffuseColor.r);
     fzTrama = escama;
     relieve = mix(.09 * hilo.r, .78 * hilo.g, escama);
   } else {
     // No proyectar costuras sobre las caras o las manos. La transición
     // se calcula con la altura del modelo y con los tonos de piel.
     float piel = smoothstep(.06, .24, diffuseColor.r - diffuseColor.b)
       * smoothstep(.17, .42, diffuseColor.g) * smoothstep(.10, .30, diffuseColor.r);
     float tela = (1. - smoothstep(uPiel - .08, uPiel + .09, vPO.y)) * (1. - piel);
     fzTrama = tela * (1. - max(fzOro,fzLaca));
     float tinte = smoothstep(.04,.30,claro-oscuro);
     fzBrocado = (muestra.a-.63) * tinte * (uPK == 5. ? 1. : .43);
     relieve = mix(.055 * hilo.r, tejido * (uPK == 5. ? .89 : .57) + fzBrocado, fzTrama);
   }
   // Evitar el centelleo de la trama cuando la figura se aleja.
   float cerca = 1. - smoothstep(.009, .032, max(fwidth(vPO.y), fwidth(vPO.x)));
   // Pendiente en pantalla de la muestra ya filtrada. No perturbar las
   // normales de la boca o del iris, ni tomar muestras adicionales.
   fzPendiente = clamp(vec2(dFdx(relieve),dFdy(relieve)),vec2(-.14),vec2(.14)) * cerca * fzTrama;
   fzTrama *= cerca;
   fzOro *= cerca;
   fzLaca *= cerca;
   fzRelieve = clamp(relieve,-.32,.32) * cerca;
   diffuseColor.rgb *= 1. + fzRelieve;
 }`;
// Oclusión de la propia figura en reposo. Nueve pares de proyecciones
// dan profundidad a los pliegues, orejas y barbilla sin proyectores extra.
// Sólo se conserva un escalar por vértice, compartido entre las copias.
function calcularHuecos({p,normals,n,min,max}) {
  const diagonal = Math.hypot(max.x-min.x,max.y-min.y,max.z-min.z);
  const c = {x:(min.x+max.x)/2,y:(min.y+max.y)/2,z:(min.z+max.z)/2};
  const w = 80, steps = 9, depth = new Float32Array(w*w);
  const back = new Float32Array(w*w), cell = new Uint16Array(n);
  const z = new Float32Array(n), weights = new Float32Array(n);
  const data = new Float32Array(n), scale = (w-2)/diagonal;

  for (let j=0; j<steps; j++) {
    // Sobre una semiesfera. El mismo plano sirve para el lado contrario.
    const t = 2.399963*j, a = Math.cos(t), b = Math.sin(t);
    const y = (j+.5)/steps, r = Math.sqrt(1-y*y);
    const dx = a*r, dz = b*r;
    depth.fill(-w); back.fill(w);
    for (let i=0; i<n; i++) {
      const X = (p[3*i+0]-c.x)*scale, Y = (p[3*i+1]-c.y)*scale, Z = (p[3*i+2]-c.z)*scale;
      const u = (w/2+b*X-a*Z)|0, v = (w/2+r*Y-y*(a*X+b*Z))|0;
      const d = dx*X+y*Y+dz*Z, h = v*w+u;
      cell[i] = h; z[i] = d;
      if (d>depth[h]) depth[h] = d;
      if (d<back[h]) back[h] = d;
    }
    for (let i=0; i<n; i++) {
      const dot = dx*normals[3*i+0]+y*normals[3*i+1]+dz*normals[3*i+2];
      const h = cell[i], gap = dot>0 ? depth[h]-z[i] : z[i]-back[h];
      // Tolerancia proporcional a la pendiente para evitar bandas en las mejillas.
      const facing = Math.abs(dot);
      weights[i] += facing;
      data[i] += facing*Math.max(0,Math.min(1,(gap*facing-1)*.69));
    }
  }
  for (let i=0; i<n; i++) data[i] = Math.min(.82, data[i]/(weights[i] || 1));
  // Suavizado espacial en coordenadas de reposo. Incluye los duplicados
  // a ambos lados de una costura UV, aunque no compartan triángulos.
  const side = 44, step = (side-4)/diagonal;
  const sums = new Float32Array(side**3), counts = new Uint16Array(side**3);
  const ids = new Uint32Array(n);
  for (let i=0; i<n; i++) {
    const a = ((p[3*i+0]-min.x)*step)|0, b = ((p[3*i+1]-min.y)*step)|0;
    const d = ((p[3*i+2]-min.z)*step)|0;
    const id = 1+a+side*(1+b+side*(1+d));
    ids[i] = id; sums[id] += data[i]; counts[id]++;
  }
  for (let i=0; i<n; i++) {
    const id = ids[i];
    let s = sums[id]*2, m = counts[id]*2;
    for (let f=1; f<=side*side; f*=side) {
      s += sums[id-f]+sums[id+f]; m += counts[id-f]+counts[id+f];
    }
    data[i] = .12*data[i]+.88*s/m;
  }
  return data;
}
const relieves = new Map(), pendientes = new Map();
let taller, cerrar, sinTaller = false;
const detener = () => { taller?.terminate(); taller = null; };
function relieveDe(g,k) {
  const pos = g.attributes.position, nor = g.attributes.normal;
  if (sinTaller || !window.Worker || !pos || !nor || pos.count<1000 || nor.count!==pos.count) return;
  const box = g.boundingBox, n = pos.count;
  const key = k+'/'+n+'/'+box.min.y+'/'+box.max.x;
  const attr = new (T().Float32BufferAttribute)(relieves.get(key) || n,1);
  g.setAttribute('fzHueco',attr);
  const level = {value:relieves.has(key) ? 1 : 0};
  if (level.value) return level;
  const ready = data => {
    attr.array.set(data); attr.needsUpdate = true;
    // Entrada breve para evitar un cambio de color brusco si se ve el
    // personaje mientras se termina de calcular su primer retrato.
    const t = performance.now();
    function fade() {
      level.value = Math.min(1,(performance.now()-t)/160);
      if (level.value < 1) requestAnimationFrame(fade);
    }
    requestAnimationFrame(fade);
  };
  if (pendientes.has(key)) { pendientes.get(key).push(ready); return level; }
  function fallback() {
    sinTaller = true; pendientes.clear(); detener();
  }
  try {
    clearTimeout(cerrar);
    if (!taller) {
      const src = 'onmessage=({data})=>{const r=('+calcularHuecos+')(data);postMessage([data.key,r],[r.buffer])}';
      const url = URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
      try { taller = new Worker(url); } finally { URL.revokeObjectURL(url); }
      taller.onerror = fallback;
      taller.onmessage = ({data:[id,result]}) => {
        if (relieves.size>=24) relieves.delete(relieves.keys().next().value);
        relieves.set(id,result);
        const batch = pendientes.get(id);
        pendientes.delete(id);
        if (batch) for (const notify of batch) notify(result);
        if (!pendientes.size) cerrar = setTimeout(detener,1800);
      };
    }
    // Sólo datos geométricos. Nunca transferir los búferes de la figura.
    const p = new Float32Array(n*3), normals = new Float32Array(n*3);
    for (let i=0; i<n; i++) {
      p[3*i] = pos.getX(i); p[3*i+1] = pos.getY(i); p[3*i+2] = pos.getZ(i);
      normals[3*i] = nor.getX(i); normals[3*i+1] = nor.getY(i); normals[3*i+2] = nor.getZ(i);
    }
    pendientes.set(key,[ready]);
    taller.postMessage({key,p,normals,n,min:box.min,max:box.max},[p.buffer,normals.buffer]);
  } catch (_) { fallback(); }
  return level;
}
// La selección y los retratos comparten materiales con el tablero. Restaurar
// las uniformes incluso si el navegador interrumpe el render del retrato.
L.retrato = fn => {
  const r = L.rim.value, n = night.value, sol = retratoSol.value[3];
  try { L.rim.value = L.on ? 1 : 0; night.value = 0; retratoSol.value[3] = 0; return fn(); }
  finally { L.rim.value = r; night.value = n; retratoSol.value[3] = sol; }
};
// Enseñas propias. Coordenadas en la malla de reposo de cada traje
// (lateral, altura, fondo y tamaño, en milésimas de la altura total).
const insignias = {
  neko: [376,447,131,1], kodama: [355,419,39,.8],
  komaa: [345,418,77,.62], komaun: [348,340,82,.65], kitsune: [246,394,104,.63]
};
function broche(k, m) {
  const TH = T(), g = m.geometry, sk = m.skeleton;
  const box = new TH.Box3().setFromBufferAttribute(g.attributes.position);
  if (!sk || !box || !g.attributes.skinWeight || !g.attributes.skinIndex) return;
  const [x,y,z,size] = insignias[k], unit = (box.max.y-box.min.y)/1000;
  const anchor = new TH.Vector3(box.min.x+x*unit,box.min.y+y*unit,box.max.z-z*unit);
  // Usar el hueso dominante justo bajo la insignia. Evita duplicar el
  // esqueleto o buscar la posición de la tela en cada fotograma.
  const {position,skinIndex,skinWeight} = g.attributes;
  const v = new TH.Vector3(), N = new TH.Vector3();
  let nearest = Infinity, at = 0;
  for (let i=0;i<position.count;i++) {
    const d = v.fromBufferAttribute(position,i).distanceToSquared(anchor);
    if (d < nearest) { nearest = d; at = i; }
  }
  if (nearest > (unit*36)**2) return;
  let idx = 0, weight = 0;
  for (let i=0;i<4;i++) {
    const w = skinWeight.getComponent(at,i);
    if (w>weight) { weight = w; idx = skinIndex.getComponent(at,i); }
  }
  const bone = sk.bones[idx];
  if (!bone || !weight) return;
  const pos = [], normals = [], colors = [], indices = [];
  const rgb = new TH.Color(), shape = new TH.Object3D();
  // Conservar normales suaves y unir todas las piezas, incluidos los
  // bordes esmaltados, para emitir una sola llamada por personaje.
  const part = (geo,color,px,py,pz,sx,sy,sz,angle=0,tilt=0) => {
    const a = geo.attributes.position, n = geo.attributes.normal, first = pos.length/3;
    shape.position.set(px,py,pz); shape.rotation.set(tilt,0,angle,'ZXY'); shape.scale.set(sx,sy,sz);
    shape.updateMatrix(); rgb.setHex(color);
    for (let i=0;i<a.count;i++) {
      v.fromBufferAttribute(a,i).applyMatrix4(shape.matrix);
      N.fromBufferAttribute(n,i).divide(shape.scale).normalize().applyQuaternion(shape.quaternion);
      pos.push(v.x,v.y,v.z); normals.push(N.x,N.y,N.z);
      const f = .87+.15*N.y+.09*N.z;
      colors.push(rgb.r*f,rgb.g*f,rgb.b*f);
    }
    for (let i=0;i<geo.index.count;i++) indices.push(first+geo.index.getX(i));
  };
  const pearl = new TH.SphereGeometry(1,12,8), bud = new TH.SphereGeometry(1,8,5);
  const ring = new TH.TorusGeometry(1,.104,6,24);
  const brass = 0xd36b22, gold = 0xffbd39, shine = 0xffed8a, silk = 0xdb1a3f;
  if (k==='neko') {
    // Lazo de festival con dos vueltas, nudo y cascabel de latón.
    for (const s of [-1,1]) {
      part(bud,0xa81136,s*59,-14,2,47,17,9,-s*.44);
      part(pearl,silk,s*56,7,4,48,28,15,s*.23);
      part(bud,0x9b1337,s*51,9,17,33,11,5,s*.30);
      part(bud,0xff4a49,s*54,20,13,43,10,6,s*.23);
      part(bud,gold,s*76,18,18,3,20,3,s*.24);
    }
    part(pearl,silk,0,5,22,24,23,19);
    part(ring,gold,0,-19,35,16,18,14);
    part(pearl,gold,0,-62,38,40,39,40);
    part(ring,brass,0,-60,38,41,41,34,0,Math.PI/2);
    part(ring,shine,0,-58,38,40,40,30,0,Math.PI/2);
    part(bud,0x582129,0,-78,74,6,6,3);
    part(bud,0x582129,0,-86,68,2.3,11,2,0,.84);
    part(bud,shine,-14,-44,70,8,5,2,.54);
  } else if (k==='kodama') {
    // Una flor de ciruelo con dos hojas, una lavada por el sol.
    for (const s of [-1,1]) {
      part(pearl,s===1 ? 0x48a639 : 0x23734c,s*44,17,14,44,19,9,s*.42);
      part(bud,0xb9e454,s*46,18,23,31,2.5,2,s*.42);
    }
    for (let i=0;i<5;i++) {
      const a=i*Math.PI*.4;
      part(pearl,0xfff3d8,28*Math.sin(a),28*Math.cos(a),26,20,25,12,-a);
      part(bud,0xff9693,17*Math.sin(a),17*Math.cos(a),37,9,15,4,-a);
    }
    part(pearl,gold,0,0,43,14,14,11);
  } else {
    // Pareja de guardianes, sol y luna. El zorro lleva una flor de arroz.
    const sun = k==='komaa', moon = k==='komaun';
    part(pearl,brass,0,0,-18,69,69,32);
    part(pearl,sun ? 0xb91936 : moon ? 0x304086 : 0x087572,0,0,1,58,58,19);
    part(ring,gold,0,0,6,60,60,60);
    if (sun) {
      for (let i=0;i<8;i++) {
        const a=i*Math.PI/4;
        part(bud,gold,37*Math.cos(a),37*Math.sin(a),18,11,5,5,a);
      }
      part(pearl,shine,0,0,22,22,22,8);
    } else if (moon) {
      part(pearl,shine,-7,0,19,36,36,7);
      part(pearl,0x304086,8,8,23,30,30,6);
      part(bud,shine,17,7,30,5,11,3);
      part(bud,shine,17,7,30,11,5,3);
    } else {
      for (let i=0;i<3;i++) {
        const a=i*Math.PI*2/3;
        part(pearl,shine,22*Math.sin(a),22*Math.cos(a),20,14,24,6,-a);
      }
      part(bud,0xf57826,0,0,26,10,10,6);
    }
  }
  const art = new TH.BufferGeometry();
  art.setAttribute('position',new TH.Float32BufferAttribute(pos,3));
  art.setAttribute('normal',new TH.Float32BufferAttribute(normals,3));
  art.setAttribute('color',new TH.Float32BufferAttribute(colors,3));
  art.setIndex(indices);
  const transform = new TH.Matrix4();
  transform.scale(v.setScalar(size*unit)); transform.setPosition(anchor);
  transform.premultiply(m.bindMatrix).premultiply(sk.boneInverses[idx]);
  art.applyMatrix4(transform);
  const pin = new TH.Mesh(art,new TH.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.06}));
  pin.name = 'broche-'+k; pin.material.userData.rim=1; pin.frustumCulled=false;
  bone.add(pin);
}

L.dress = (obj, blob = true) => { if (!obj) return; const TH = T(); if (!obj.userData.lookDressed) { const k = obj.userData.pj || '', kind = localStorage.kFzPlush === '0' || L.PLUSH.none.includes(k) ? 0 : L.PLUSH.feather.includes(k) ? 2 : L.PLUSH.fur.includes(k) ? 3 : L.PLUSH.scale.includes(k) ? 4 : L.PLUSH.silk.includes(k) ? 5 : 1;
  obj.traverse(o => { if (!o.isMesh || !o.material?.isMeshStandardMaterial || o.userData.cara || o.material.userData.rim) return; const m = o.material; m.userData.rim = 1;
    let sc = 1, base = 0; try { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; sc = 1 / Math.max(1e-4, b.max.y - b.min.y); base = -b.min.y * sc; } catch (e) { }
    // Cada modelo comparte un acabado dominante. El tejido admite un reflejo
    // más definido, las plumas uno intermedio y el pelo dispersa más la luz.
    const densidad = [0, 4.1, 2.70, 3.75, 4.1, 3.38][kind];
    const piel = kind === 2 ? (k === 'tengu' ? 1 : 0) : k === 'geisha' || k === 'yukata' ? .52 : k === 'zumian' ? .27 : .45;
    if (kind) { m.roughness = [0, .85, .87, .98, .74, .78][kind]; m.metalness = 0; if ('specularIntensity' in m) m.specularIntensity = 0; m.envMapIntensity = 0; }
    const volumen = k && k !== 'tanuki' && k !== 'hakuryu' && o.isSkinnedMesh &&
      localStorage.kFzVolumen !== '0' && localStorage.kFzPlush !== '0' && relieveDe(o.geometry,k);
    const fill = kind === 1 ? '(.074 + .08 * uNight)' :
      kind === 3 ? '(.024 + .066 * uNight) * shadow' : '(.024 + .14 * uNight) * shadow';
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uRim = L.rim; sh.uniforms.uNight = night;
      L.luzPersonaje(sh);
      if (kind) {
        sh.uniforms.uPS = { value: sc }; sh.uniforms.uBase = { value: base };
        sh.uniforms.uDensidad = { value: densidad }; sh.uniforms.uPiel = { value: piel };
        sh.uniforms.uHerraje = { value: k === 'samurai' ? 1 : k === 'neko' ? 2 : 0 };
        sh.uniforms.uTejido = { value: tejido() };
        sh.vertexShader = PLUSH_V + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vPO = position * uPS;
        vPO.y += uBase;
        ${kind === 3 ? `// Los mechones se abren en las mejillas y se recogen
        // bajo la barbilla. El peinado sigue la pose de reposo, incluso al saltar.
        float mejilla = smoothstep(.34,.65,vPO.y)-smoothstep(.68,.96,vPO.y);
        float flequillo = smoothstep(.45,.93,vPO.y);
        vPO.xz *= .93 + .11*mejilla + .29*flequillo;
        vPO.y -= .54*dot(vPO.xz,vPO.xz)*mejilla;
        vPO.y += .055 * flequillo;` : ''}
        // Dar más peso al plano frontal del bordado sin introducir una
        // costura al pasar por el hombro o la nariz de la figura.
        vec3 planos = normal * normal;
        planos *= planos;
        vFibra = planos / max(.001, planos.x+planos.y+planos.z);`);
        // La clave del programa ya distingue estos materiales. Con una
        // constante GLSL se descartan las ramas de los otros acabados.
        sh.fragmentShader = `const float uPK = ${kind}.0;\n` + PLUSH_F + sh.fragmentShader
          .replace('#include <map_fragment>', detalle)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughness,.41,max(fzOro,fzLaca*.74));')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = 0.0;'); }
      if (volumen) {
        sh.uniforms.uLabrado = volumen;
        sh.vertexShader = 'uniform float uLabrado; attribute float fzHueco; varying float vHueco;\n' +
          sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHueco = fzHueco*uLabrado;');
        sh.fragmentShader = 'varying float vHueco;\n'+sh.fragmentShader;
      }
      sh.fragmentShader = 'uniform float uRim, uNight;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
        {
          ${kind ? `// Difundir el reflejo de la superficie sin atenuar el color pintado.
          outgoingLight -= (reflectedLight.directSpecular + reflectedLight.indirectSpecular) * ${['0.', '.69', '.60', '.90', '.36', '.47'][kind]};` : ''}
          float lo = dot(outgoingLight, vec3(.2126, .7152, .0722));
          vec3 base = diffuseColor.rgb;
          outgoingLight = max(vec3(0.), mix(vec3(lo), outgoingLight, 1.09));
          float edge = 1. - saturate(dot(normal, geometryViewDir));
          // La normal de Three está en la cámara. El rebote debe seguir
          // al suelo y al cielo incluso cuando miramos desde arriba.
          float arriba = dot(normal, viewMatrix[1].xyz);
          float sky = smoothstep(-.72, .86, arriba);
          // Rebote suave sobre la cara y contorno superior de luna o sol.
          vec3 suelo = mix(vec3(1., .77, .47), vec3(.74, .53, .86), uNight);
          vec3 cielo = mix(vec3(.67, .91, 1.), vec3(.51, .73, 1.), uNight);
          vec3 bounce = mix(suelo, cielo, sky);
          vec3 rim = mix(vec3(1., .88, .67), vec3(.58, .78, 1.), uNight);
          float shadow = 1. - smoothstep(.06, .72, lo);
          outgoingLight += uRim * base * bounce * (.22 + .22 * uNight) * shadow;
          // Pelusa a contraluz o ribete de seda. Se atenúa sobre colores
          // oscuros para conservar el dibujo de ojos y costuras.
          ${kind === 3 || kind === 5 ? `float borde = edge * edge;
          outgoingLight += uRim * rim * base * borde * ${kind === 3 ? '(.21 + .20 * sky)' : '(.08 + .15 * sky)'};` : ''}
          // La luz de borde se concentra arriba. Evitar el velo uniforme
          // sobre la tela oscura y recuperar los medios tonos de noche.
          ${kind ? `outgoingLight += uRim * rim * edge * edge * (.055 + ${kind === 3 ? '.57' : '.72'} * sky) * (.085 + .915 * sqrt(base));
          outgoingLight += base * ${fill};` :
          'outgoingLight += uRim * rim * edge * edge * (.12 + .62 * sky) * (.27 + .73 * base);'}
          ${volumen ? `          // Rebote frío en los huecos, luz de estudio arriba a la izquierda.
          // El tinte conserva la lectura de los tonos oscuros al anochecer.
          float oc = smoothstep(.018,.76,vHueco);
          vec3 key = normalize(vec3(-.58,.74,.43));
          float giro = dot(normal,key);
          float luz = smoothstep(-.54,.96,giro);
          vec3 penumbra = mix(vec3(.68,.68,.83),vec3(.64,.71,.92),uNight);
          vec3 foco = mix(vec3(1.27,1.17,1.07),vec3(1.01,1.09,1.26),uNight);
          outgoingLight *= mix(penumbra,foco,luz);
          outgoingLight *= mix(vec3(1.),vec3(.43,.40,.53),oc);
          float filo = smoothstep(.30,.98,edge)*(.28+.72*sky)*(1.-oc);
          outgoingLight += (vec3(.075)+base*.30)*filo*mix(vec3(.73,.88,1.),rim,luz);
` : ''}
          ${kind ? `// La fibra recoge luz en un arco ancho. La seda y la
          // escama tienen un destello más estrecho al girar el personaje.
          // Relleno frontal para las mejillas y media luz fría en el
          // hombro opuesto. La fibra desvía el reflejo, sin más muestras.
          // Gradación de estudio sobre cada material. La mitad opuesta
          // queda más fría y el borde expuesto al cielo recupera relieve.
          float ala = smoothstep(-.56,.87,dot(normal,vec3(-.65,.63,.43)));
          vec3 sombraTela = mix(vec3(.58,.62,.80),vec3(.65,.74,.97),uNight);
          float tapa = smoothstep(.46,.97,vPO.y)*smoothstep(.09,.61,normal.y);
          float forro = 1. - smoothstep(-.87,-.13,normal.y);
          outgoingLight *= mix(vec3(1.),mix(sombraTela,vec3(1.14,1.09,1.035),ala),uRim*(.51+.34*fzTrama));
          outgoingLight += uRim*sqrt(base)*(.085*tapa*rim+.055*forro*vec3(.58,.49,1.));
          float cara = smoothstep(.28,.62,vPO.y) * (1. - smoothstep(.82,1.,vPO.y));
          float ventana = smoothstep(-.46,.92,dot(normal, vec3(-.38,.19,.90)));
          vec3 rebote = mix(vec3(1.,.80,.65),vec3(.76,.80,1.),uNight);
          vec3 perfil = mix(vec3(.57,.84,1.),vec3(.61,.65,1.),uNight);
          float canto = smoothstep(.26,.9,normal.x)*smoothstep(.06,.68,edge);
          outgoingLight += uRim * shadow * (base * rebote * ventana * (.11+.29*cara)
            + perfil * sqrt(base) * (.17*canto + .05*cara));
          float sesgo = dot(normal, vec3(-.79, .57, .21)) + fzRelieve * .82;
          float reflejo = smoothstep(${['', '.45', '.31', '.14', '.72', '.64'][kind]}, .99, sesgo);
          float frente = edge * (1. - edge);
          vec3 tela = mix(vec3(.84,.85,1.02), vec3(.71,.83,1.04), uNight);
          vec3 luzFibra = mix(tela, rim, reflejo);
          outgoingLight += uRim * base * luzFibra * frente *
            (.04 + reflejo * ${['', '.42', '.68', '.32', '1.06', '.89'][kind]});
          // La luz roza una de las dos caras de cada fibra. Sombra malva
          // en la raíz y puntas cálidas, más satinadas sobre seda y escama.
          // La fibra recibe la luz de un horizonte fijo en el mundo.
          // El reflejo se desplaza con la cámara sin deslizar la trama.
          vec3 fzCielo = reflect(-geometryViewDir,normal);
          float alturaCielo = dot(fzCielo,viewMatrix[1].xyz);
          float sesgoSol = dot(fzCielo,viewMatrix[0].xyz);
          float reflejoFrio = smoothstep(-.23,.34,alturaCielo);
          vec3 entorno = mix(suelo,cielo,reflejoFrio);
          float surco = dot(fzPendiente,vec2(.57,-.46));
          float punta = max(0., fzRelieve + surco);
          outgoingLight += uRim * fzTrama * (base * vec3(1.,.88,.70) * surco
            + sqrt(base) * luzFibra * (.1 + reflejo * ${kind===3?'.22':'.53'}) * punta);
          outgoingLight *= 1. - uRim * fzTrama * max(0.,-fzRelieve)*vec3(.39,.31,.12);
          ${kind === 3 ? `// A ras de la felpa se ve una banda ancha de color,
          // cálida en las puntas y más fría en el lado a contraluz.
          float felpa = fzTrama * (.44 + .56*sky) * smoothstep(.04,.74,edge);
          float raiz = 1.-smoothstep(-.16,.16,fzRelieve+surco);
          float halo = smoothstep(.57,.95,edge + .76*fzRelieve) * fzTrama;
          // Dos franjas de luz difusa en el pelo corto. La inferior cae en
          // la raíz cuando gira la cabeza. Se usa el relieve ya filtrado.
          float pelo = smoothstep(-.06,.15,fzRelieve + .56*surco);
          float mechon = (pelo-.47)*fzTrama * (.30+.70*ala) * uRim;
          outgoingLight *= vec3(1.)+vec3(.12,.10,.075)*mechon;
          outgoingLight += sqrt(base)*max(0.,mechon)*(.08+.12*sky)*luzFibra;
          float plumon = (.46+.54*reflejoFrio)*(.43+.57*ala);
          outgoingLight *= mix(vec3(1.),vec3(.88,.92,1.),uRim*raiz*fzTrama*shadow);
          outgoingLight += uRim*sqrt(base)*entorno*felpa*(.14+.16*plumon);
          // Las raíces absorben luz rojiza. Las puntas recogen azul del
          // cielo y ámbar de la luz principal.
          vec3 aterciopelado = mix(vec3(.49,.78,1.09),vec3(1.15,.81,.51),ala);
          outgoingLight *= 1.-felpa*raiz*vec3(.42,.33,.19);
          outgoingLight += uRim*sqrt(base)*aterciopelado*(felpa*(.06+.20*(1.-raiz))+.26*halo);` : ''}
          ${kind === 1 || kind === 5 ? `// Los hilos del brocado se encienden
          // al girar la manga. Evitar la piel, los bordes de metal y la laca.
          float canal = smoothstep(.02,.14,abs(fzRelieve-surco));
          float orillo = smoothstep(.18,.85,abs(alturaCielo+surco));
          outgoingLight *= 1.-canal*fzTrama*uRim*(1.-orillo)*vec3(.13,.11,.061);
          outgoingLight += sqrt(base)*entorno*uRim*orillo*canal*fzTrama*.13;
          float seda = fzTrama * max(0.,fzBrocado) * (.46+1.26*reflejo);
          float brilloSeda = 1.-smoothstep(.04,.29,abs(dot(normal,vec3(-.68,.53,.51))-.66+surco));
          float pliegue=1.-smoothstep(.01,.22,abs(sesgoSol+.32*alturaCielo+surco));
          outgoingLight += uRim*sqrt(base)*entorno*pliegue*fzTrama*(.095+.11*sky);
          outgoingLight += uRim*vec3(1.,.67,.32)*seda * (.48+.72*sqrt(base));
          outgoingLight += uRim*sqrt(base)*tela*brilloSeda*fzTrama*(uPK==5.?.22:.075);` : ''}
          ${kind === 1 || kind === 3 ? `// Banda de cielo y reflejo del suelo sobre el metal cepillado.
          // El mismo giro deja un reflejo más ancho sobre la laca roja.
          float giroMetal = dot(normal, vec3(-.32,.83,.44));
          float banda = 1. - smoothstep(.035,.21,abs(giroMetal - .57));
          float sol = smoothstep(.79,.995,dot(normal,vec3(-.43,.57,.70)));
          vec3 oro = mix(vec3(.63,.36,.19),vec3(1.48,1.29,.94),smoothstep(.20,.42,giroMetal));
          // Tres zonas de reflejo en el latón, con una línea de horizonte.
          float alturaMetal = alturaCielo;
          float tierra = smoothstep(-.73,.14,alturaMetal);
          float cinta = 1.-smoothstep(.04,.27,abs(alturaMetal+.17));
          oro *= mix(vec3(.89,.55,.27),vec3(1.13,1.17,1.04),tierra);
          outgoingLight *= mix(vec3(1.),oro,uRim*fzOro);
          outgoingLight += uRim*fzOro*cinta*vec3(.92,.71,.29);
          outgoingLight += uRim * (fzOro * (vec3(.63,.39,.11)*banda + vec3(.79,.72,.47)*sol
            + vec3(.22,.087,.026)*(1.-sky)) + fzLaca * vec3(.27,.105,.065)*(sol + .22*banda));` : ''}
          // Rebote frío en pliegues y contorno de contraluz al girar.
          // Atenuar la fibra subpíxel en planos generales y conservar el
          // contraste del bordado. La normal y la luz se calculan arriba.
          float fzGrano = 1.-smoothstep(.07,.37,fwidth(fzRelieve));
          float fzRaso = (1.-smoothstep(.12,.71,abs(normal.x+.53*normal.y-.43)));
          float fzCorola = smoothstep(.54,.97,edge)*smoothstep(-.21,.86,normal.y);
          vec3 fzRebote = mix(vec3(.52,.37,.67),vec3(.24,.39,.67),uNight);
          outgoingLight *= 1.-uRim*(1.-ala)*(1.-ventana)*(.24+.1*forro)*vec3(.95,.82,.47);
          outgoingLight += uRim*sqrt(base)*(.125*fzRebote*forro*shadow+
            fzCorola*mix(vec3(.36,.24,.12),vec3(.12,.25,.41),uNight));
          ${kind === 3 ? `outgoingLight *= 1.-uRim*.13*fzTrama*fzGrano*(1.-ala)*raiz;
          outgoingLight += uRim*.12*felpa*sqrt(base)*plumon;` :
            `outgoingLight += uRim*fzRaso*fzGrano*shadow*fzTrama*base*.19;`}
          // Comprimir el pico manteniendo la proporción RGB para conservar
          // el color del hilo en los blancos. Pendiente continua en el umbral.
          float pico = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
          float exceso = max(0., pico - ${kind === 3 ? '.66' : '.75'});
          outgoingLight *= 1. - uRim * exceso * exceso /
            (max(.01, pico) * (exceso + ${kind === 3 ? '.37' : '.34'}));` : ''}
        }
        #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'fzfibra8-' + kind + (volumen ? 's' : '');
    K.CARA?.iris?.(o);
    m.needsUpdate = true; });
  if (insignias[k] && localStorage.kFzBroche !== '0') {
    let model;
    obj.traverse(o => { if (!model && o.isSkinnedMesh) model = o; });
    if (model) broche(k,model);
  }
  obj.userData.lookDressed = 1; }
  if (!blob || obj.userData.blob) return;
  piesDe(obj);
};

// ---------- vida procedural: inclinarse al moverse, respirar quieto, aplastarse al caer ----------
const juice = (o, dt, t, on) => { const U = o.userData;
  if (U.bodyMotion) return; // el modelo ya aporta postura, respiración y aterrizaje
  const pv = o.children.find(c => c.isGroup && !c.userData.lookBlob); if (!pv) return; const TH = T();
  const J = U.jz || (U.jz = { pos:new TH.Vector3(), delta:new TH.Vector3(), local:new TH.Vector3(), inv:new TH.Quaternion(), p: o.getWorldPosition(new TH.Vector3()), v: new TH.Vector3(), lx: 0, lz: 0, sq: 0, sv: 0, vy: 0, ph: Math.random() * 6, rx0: pv.rotation.x, rz0: pv.rotation.z, ry0: pv.rotation.y, s0: pv.scale.clone(), ord: pv.rotation.order });
  if (!on) { if (J.was) { if (J.ax) pv.quaternion.copy(J.ax[4]); pv.scale.copy(J.s0); J.was = false; } J.p = o.getWorldPosition(J.p); return; } J.was = true; if (U.sq) { o.getWorldPosition(J.p); return; } // aplastado (G.FZ_ANIM.squash) manda en la escala // al apagar se restaura una sola vez (si no, pisa el aplastado de los minijuegos)
  const w = o.getWorldPosition(J.pos), dtt = Math.max(dt, 1e-3), vel = J.delta.copy(w).sub(J.p).divideScalar(dtt); J.p.copy(w);
  J.v.lerp(vel, Math.min(1, dt * 10)); const vy = J.v.y;
  if (J.vy < -1.5 && vy > -.3) J.sv -= Math.min(5, -J.vy * 1.4); // aterrizó: se aplasta y rebota
  J.vy = vy;
  // inclinarse hacia donde va (en el espacio del personaje)
  const inv = o.getWorldQuaternion(J.inv).invert(), lv = J.local.set(J.v.x, 0, J.v.z).applyQuaternion(inv), sp = Math.min(1, lv.length() / 4);
  const tx = Math.max(-.22, Math.min(.22, lv.z * .06)), tz = Math.max(-.22, Math.min(.22, -lv.x * .06));
  J.lx += (tx - J.lx) * Math.min(1, dt * 8); J.lz += (tz - J.lz) * Math.min(1, dt * 8);
  // resorte del aplastado
  J.sv += (-J.sq * 140 - J.sv * 11) * dt; J.sq += J.sv * dt; J.sq = Math.max(-.22, Math.min(.18, J.sq));
  const br = (1 - sp) * Math.sin(t * 2.4 + J.ph) * .014; // respiración solo quieto
  const sy = 1 + J.sq + br, sxz = 1 / Math.sqrt(Math.max(.6, sy));
  // la inclinación se pone en el contenedor del modelo, en ejes del personaje (pv puede estar girado en y)
  const X = J.ax || (J.ax = [new TH.Vector3(1, 0, 0), new TH.Vector3(0, 0, 1), new TH.Quaternion(), new TH.Quaternion(), pv.quaternion.clone()]);
  X[2].setFromAxisAngle(X[0], J.lx); X[3].setFromAxisAngle(X[1], J.lz); pv.quaternion.copy(X[2]).multiply(X[3]).multiply(X[4]); pv.scale.set(J.s0.x * sxz, J.s0.y * sy, J.s0.z * sxz); };

// ---------- conectar con el escenario (Stage) ----------
// activo = interruptor encendido y la escena actual es el tablero (marcada con userData.look)
L.attach = (st) => { if (st.lk) return st.lk; const TH = T(); let P = null;
  // Una bajada sostenida en un juego no debe quitar el color y el relieve
  // a todos los siguientes. Distinguir sobrecarga de fallos reales de WebGL.
  const adaptativo = localStorage.kFzRitmoGPU !== '0';
  const LIGERO = localStorage.kFzLigero !== '0';
  // Al repetir una prueba sólo se recuerda el coste del renderizado. Jamás
  // guardar la escena, sus objetos ni un fallo de contexto en el catálogo.
  const ajustes = new WeakMap(), coste = new WeakMap();
  const ventana = adaptativo ? 48 : 90;
  const profundidad = () => st.dofOff || st.render2 ? 0 : (st.dofK != null ? st.dofK : G.FZ_CURM ? .55 : 1);
  let escena, perfil;
  let anterior = 0, suma = 0, n = 0, lentas = 0, buenas = 0, saltos = 0;
  let espera = performance.now() + 4000;
  const reiniciar = () => { suma=n=lentas=buenas=saltos=0; };
  const soltarPost = () => {
    const viejo = P;
    P = null;
    try { viejo?.dispose(); } catch (e) { window.kLogErr?.(e, 'fiesta-posproceso'); }
  };
  const ajustar = on => {
    const ahora = performance.now(), paso = ahora - anterior;
    anterior = ahora;
    if (escena !== st.s) {
      const primera = !escena;
      escena = st.s;
      perfil = ajustes.get(escena);
      if (!perfil) {
        const juego = adaptativo && !escena.userData.look && typeof G.FZ_CURM==='object' && G.FZ_CURM;
        perfil = { juego, escala:juego && coste.get(juego) || 1, directo:false, rebotes:0 };
        ajustes.set(escena,perfil);
      }
      if (P) P.escala = perfil.escala;
      if (!primera) espera = ahora + 1200;
      reiniciar();
      return;
    }
    // El reloj de la animación puede ir a cámara lenta o acelerado. Este
    // presupuesto mide el intervalo real, nunca la duración de un gesto.
    if (!on || !P || L.keep || document.hidden || window.kPause?.paused ||
        paso > 250 || paso <= 0 || ahora < espera) {
      reiniciar();
      return;
    }
    suma += paso;
    if (paso > 32) saltos++;
    if (++n < ventana) return;
    const ms = suma/n, irregular = adaptativo && saltos >= 8;
    n = suma = saltos = 0;
    const grande = P.escala===1 && P.w*P.h>=1e6;
    const aliviar = adaptativo && P.escala===.85 && P.w*P.h>=900000;
    lentas = ms>1000/(grande ? 52 : aliviar ? 43 : 33) || ((grande || aliviar) && irregular) ? lentas+1 : 0;
    buenas = ms<1000/58 && !irregular ? buenas+1 : 0;
    if (lentas>=2) {
      if (grande || (aliviar && ms<=1000/33)) {
        // Un escalón intermedio conserva luz, halo y color antes del
        // renderizado directo. En otra partida se vuelve a probar al 85 %.
        P.escala = perfil.escala = grande ? .85 : .75;
        if (perfil.juego) coste.set(perfil.juego,.85);
        espera = ahora + 1500;
      } else if (ms>1000/33) {
        if (adaptativo) perfil.directo=true;
        else A.failed=true;
      }
      reiniciar();
    } else if (P.escala<1 && buenas*ventana>=(6+perfil.rebotes*4)*90) {
      P.escala = perfil.escala = P.escala<.85 ? .85 : 1;
      if (perfil.juego && P.escala===1) coste.delete(perfil.juego);
      // Tras recuperar detalle, pedir más tiempo estable si vuelve a caer.
      if (adaptativo) perfil.rebotes=Math.min(3,perfil.rebotes+1);
      espera=ahora+3000;
      reiniciar();
    }
  };
  const sombra = contactos(st);
  let sombraDe = null, salto = false;
  const A = st.lk = { failed: false, distintivos: true,
    // Descartar los destinos HDR, profundidad y desenfoque durante la pausa
    // del podio. Conservar las escalas aprendidas por escena.
    reposo: () => { sombra.frame(false,0,0); soltarPost(); escena=perfil=null; reiniciar(); },
    bajoPresion: () => !!(st.ahorro || st.rescate || A.failed || perfil?.directo || perfil?.escala<1 || lentas),
    active: () => L.on && st.s && !st.render2, // tablero y minijuegos (pedido de Mario); la pantalla dividida queda sin posproceso
    frame: (dt, t) => { const on = A.active(); night.value = nightWeight(st.s); L.rim.value += ((L.on ? 1 : 0) - L.rim.value) * Math.min(1, dt * 6);
      dirigirLuz(st, on);
      if (A.objs) for (const o of A.objs) if (o.parent) juice(o, dt, t, on && st.s === o.parent);
      sombra.frame(on, dt, t);
      const sun = st.s.userData.sun; if (sun && sun.shadow) { const sc = sun.shadow.camera, d = st.cam.position.distanceTo(st.camAt), hw = on ? Math.ceil(Math.max(9, Math.min(26, d * .85)) / 2.5) * 2.5 : 26; /* en pasos: si cambia cada cuadro, la sombra «tiembla» */
        if (Math.abs(sc.right - hw) > .5) { sc.left = sc.bottom = -hw; sc.right = sc.top = hw; sc.updateProjectionMatrix(); } sun.shadow.normalBias = on ? .02 : 0; sun.shadow.radius = on ? 3 : 1; }
      if (!A.failed) ajustar(on && !st.noLk);
      // La pantalla dividida usa render2 y nunca consume el pase HDR.
      // En móviles soltar sus destinos antes de pintar las dos mitades.
      if (P && ((st.movil && st.render2) || st.ahorro || st.rescate || A.failed || (perfil?.directo && !LIGERO) || st.noLk || !L.on)) soltarPost();
    },
    render: (r, s, cam) => { if (st.ahorro || st.rescate || !A.active() || A.failed || (perfil?.directo && !LIGERO)) return false; try { L.focus = cam.position.distanceTo(st.camAt); L.dofK = profundidad; if (!P) { P = post(r, st.movil); if (P && perfil) P.escala=perfil.escala; } if (!P) { A.failed = true; return false; } P.ligero = !!perfil?.directo;
      // Si el aparato ya va justo, las sombras se vuelven a calcular un cuadro sí y otro no.
      const mapa = r.shadowMap, alternar = st.movil && P.escala < 1 && sombraDe === s && mapa.autoUpdate && !mapa.needsUpdate && (salto = !salto);
      sombraDe = s;
      if (!alternar) { P.render(s, cam); return true; }
      mapa.autoUpdate = false;
      try { P.render(s, cam); } finally { mapa.autoUpdate = true; }
      return true; } catch (e) { console.warn('FZ_LOOK', e); A.failed = true; try { r.setRenderTarget(null); } catch (_) { } soltarPost(); return false; } },
    track: (o) => { L.dress(o); if (!A.objs) A.objs=[]; if (!A.objs.includes(o)) A.objs.push(o); },
    dispose: () => { soltarPost(); escena=perfil=null; A.objs=null; if (L.dofK===profundidad) L.dofK=null; try { sombra.dispose(); } catch (e) { } } };
  return A; };
})();
