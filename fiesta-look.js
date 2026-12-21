// Kotodama: «Gráficas consola» (piloto, pedido de Mario 2026-12-17). En el tablero y en los minijuegos de la Fiesta (personajes con luz de contorno en todos; sombra de contacto y «vida» solo en las fichas del tablero).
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
const COMP = `uniform sampler2D tC, tB, tD, tF;
uniform float uBloom, uSat, uVig, uDof, uNight;
uniform vec3 uFoc;
varying vec2 vUv;
void main(){
  vec3 c = texture2D(tC, vUv).rgb;
  if (uDof > 0.) {
    float d = texture2D(tD, vUv).x;
    float z = uFoc.y * uFoc.z / (uFoc.z - d * (uFoc.z - uFoc.y));
    // Plano de juego nítido. Conservar los bordes de templos y faroles al fondo.
    float k = smoothstep(uFoc.x * 1.42, uFoc.x * 3.8, z) * uDof;
    c = mix(c, texture2D(tF, vUv).rgb, k * mix(.75, .67, uNight));
  }
  c += texture2D(tB, vUv).rgb * uBloom;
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
// Dos radios en la misma textura compartida. La penumbra cae pronto y
// el núcleo más corto conserva el contacto con la casilla bajo los pies.
const blobTex = () => {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  for (const [x,y,rx,ry,op] of [[64,64,64,61,.48],[64,65,39,24,.65]]) {
    g.save();
    g.translate(x,y);
    g.scale(rx,ry);
    const gr = g.createRadialGradient(0,0,0,0,0,1);
    gr.addColorStop(0, `rgba(33,18,43,${op})`);
    gr.addColorStop(.48, `rgba(38,20,48,${op*.57})`);
    gr.addColorStop(1,'rgba(44,27,50,0)');
    g.fillStyle = gr;
    g.fillRect(-1,-1,2,2);
    g.restore();
  }
  const tex = new (T().CanvasTexture)(cv);
  tex.colorSpace = 'srgb';
  return tex;
};

// ---------- posproceso ----------
const post = (r) => { const TH = T(); if (!TH.WebGLRenderTarget || !TH.ShaderMaterial) return null;
  const sz = new TH.Vector2(); r.getDrawingBufferSize(sz);
  const mk = (w, h, ms) => new TH.WebGLRenderTarget(w, h, { type: TH.HalfFloatType, samples: ms || 0, depthBuffer: !!ms });
  const P = { main: mk(sz.x, sz.y, 4), a: mk(1, 1), b: mk(1, 1), fa: mk(1, 1), fb: mk(1, 1), w: 0, h: 0 };
  if (TH.DepthTexture && L.dof !== false && localStorage.kFzDof !== '0') { try { P.main.depthTexture = new TH.DepthTexture(sz.x, sz.y); P.dofOK = 1; } catch (e) { P.dofOK = 0; } }
  const quad = new TH.Mesh(new TH.PlaneGeometry(2, 2)); quad.frustumCulled = false; const sc = new TH.Scene(); sc.add(quad);
  const sh = (fs, u, tm) => new TH.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: !!tm });
  P.bright = sh(BRIGHT, { tC: { value: null }, uTh: { value: .9 } }); P.blur = sh(BLUR, { tC: { value: null }, uD: { value: new TH.Vector2() } });
  P.halo = sh(HALO, { tC: { value: null }, uD: { value: new TH.Vector2() } });
  P.comp = sh(COMP, { tC: { value: null }, tB: { value: null }, uNight: night, uBloom: { value: .36 }, uSat: { value: 1.12 }, uVig: { value: .4 }, tD: { value: null }, tF: { value: null }, uDof: { value: 0 }, uFoc: { value: new TH.Vector3(10, .1, 400) } }, true);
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
    // El lienzo, el HUD y el pase final mantienen la resolución de pantalla.
    if (P.escala < 1 && sz.x * sz.y >= 1e6) {
      sz.x = Math.round(sz.x * P.escala);
      sz.y = Math.round(sz.y * P.escala);
    }
    if (sz.x === P.w && sz.y === P.h) return; P.w = sz.x; P.h = sz.y; P.main.setSize(sz.x, sz.y); const bw = Math.max(1, sz.x >> 2), bh = Math.max(1, sz.y >> 2); P.a.setSize(bw, bh); P.b.setSize(bw, bh); const fw = Math.max(1, sz.x >> 1), fh = Math.max(1, sz.y >> 1); P.fa.setSize(fw, fh); P.fb.setSize(fw, fh); };
  P.render = (s, cam) => { P.size(); const tm = r.toneMapping; r.setRenderTarget(P.main); r.render(s, cam);
    P.bright.uniforms.tC.value = P.main.texture; pass(P.bright, P.a, cam);
    const filtro = s.userData.look ? P.halo : P.blur;
    filtrar(cam, filtro, P.a, P.b, 1, 0);
    filtrar(cam, filtro, P.b, P.a, 0, 1);
    if (filtro === P.blur) {
      filtrar(cam, filtro, P.a, P.b, 2, 0);
      filtrar(cam, filtro, P.b, P.a, 0, 2);
    }
    // Desenfoque del fondo independiente del halo de las luces.
    const U = P.comp.uniforms, dof = P.dofOK && L.dofK ? L.dofK(cam) : 0; U.uDof.value = dof;
    if (dof > 0) {
      filtrar(cam, P.blur, P.main, P.fb, 1.62, 0); filtrar(cam, P.blur, P.fb, P.fa, 0, 1.62);
      U.tD.value = P.main.depthTexture; U.tF.value = P.fa.texture; U.uFoc.value.set(L.focus || 10, cam.near, cam.far); }
    P.comp.uniforms.tC.value = P.main.texture; P.comp.uniforms.tB.value = P.a.texture; r.toneMapping = tm; pass(P.comp, null, cam); };
  P.dispose = () => { [P.main, P.a, P.b, P.fa, P.fb].forEach(t => t.dispose()); [P.bright, P.blur, P.halo, P.comp].forEach(m => m.dispose()); quad.geometry.dispose(); };
  return P; };

// ---------- personajes: luz de contorno (rim) cálida, como figuras de juguete ----------
// Aspecto de peluche (pedido de Mario 2026-12-17): mate, sin brillo, felpa suave con borde aterciopelado;
// los pájaros con plumitas en escamas y los animales con pelito. Va siempre (no depende del botón ✨).
L.PLUSH = { feather: ['tengu', 'grulla', 'fenix'], fur: ['kitsune', 'neko', 'inoshishi', 'komaa', 'komaun', 'tanuki', 'mono'], none: ['buda'], silk: ['geisha', 'yukata'], scale: ['ryu', 'kappa'] };
// Una muestra de 256 px para todo el reparto. Rojo = mechones, verde =
// plumas solapadas, azul = urdimbre. Son datos lineales, no una foto.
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
  for (let i = 0; i < 470; i++) {
    const x = rnd() * N, y = rnd() * N;
    const largo = 11 + 30 * rnd(), dx = 3 * Math.sin(x * Math.PI / 32) + rnd() * 7 - 3.5;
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
    // Una pasada por arriba y otra por debajo.
    const a = wave[x & 15], b = wave[y & 15];
    data[i + 2] = 128 + 49 * Math.max(a, b) + 27 * Math.min(a, b)
      + 17 * wave[(x + y) & 15] + (rnd() - .5) * 22;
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
uniform float uDensidad, uPiel;
`;
const detalle = `#include <map_fragment>
 {
   vec3 P = vPO * uDensidad;
   // Los mipmaps de la muestra filtran la trama fina al alejar la cámara.
   // No hay atan ni cortes en los polos ni al dar la vuelta a la figura.
   vec3 hilo = texture2D(uTejido, P.zy).rgb * vFibra.x
             + texture2D(uTejido, P.xz).rgb * vFibra.y
             + texture2D(uTejido, P.xy).rgb * vFibra.z - .5;
   float luz = dot(diffuseColor.rgb, vec3(.25, .62, .13));
   float claro = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
   float oscuro = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
   float tejido = hilo.b;
   float relieve = 0.;
   if (uPK == 3.) {
     // Mechones cortos y mates. Reducir el relieve en la nariz y los ojos.
     float pelo = smoothstep(.008, .085, luz);
     relieve = hilo.r * (.24 + .39 * pelo);
   } else if (uPK == 2.) {
     float pluma = 1. - .47 * smoothstep(.30, .64, claro - oscuro);
     if (uPiel > .5) pluma *= 1. - smoothstep(.14, .48, luz);
     else pluma *= 1. - .75 * smoothstep(.15, .45, diffuseColor.g - diffuseColor.b);
     relieve = mix(.19 * tejido, .88 * hilo.g + .26 * hilo.r, pluma);
   } else if (uPK == 4.) {
     float escama = smoothstep(.04, .22, diffuseColor.g - diffuseColor.r);
     relieve = mix(.09 * hilo.r, .46 * hilo.g, escama);
   } else {
     // No proyectar costuras sobre las caras o las manos. La transición
     // se calcula con la altura del modelo y con los tonos de piel.
     float piel = smoothstep(.06, .24, diffuseColor.r - diffuseColor.b)
       * smoothstep(.17, .42, diffuseColor.g) * smoothstep(.10, .30, diffuseColor.r);
     float tela = (1. - smoothstep(uPiel - .08, uPiel + .09, vPO.y)) * (1. - piel);
     relieve = mix(.065 * hilo.r, tejido * (uPK == 5. ? .50 : .37), tela);
   }
   diffuseColor.rgb *= 1. + relieve;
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
  const r = L.rim.value, n = night.value;
  try { L.rim.value = L.on ? 1 : 0; night.value = 0; return fn(); }
  finally { L.rim.value = r; night.value = n; }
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
    const densidad = [0, 5.1, 4.25, 4.10, 6.8, 6.4][kind];
    const piel = kind === 2 ? (k === 'tengu' ? 1 : 0) : k === 'geisha' || k === 'yukata' ? .52 : k === 'zumian' ? .27 : .45;
    if (kind) { m.roughness = [0, .85, .87, .98, .74, .78][kind]; m.metalness = 0; if ('specularIntensity' in m) m.specularIntensity = 0; m.envMapIntensity = 0; }
    const volumen = k && k !== 'tanuki' && k !== 'hakuryu' && o.isSkinnedMesh &&
      localStorage.kFzVolumen !== '0' && localStorage.kFzPlush !== '0' && relieveDe(o.geometry,k);
    const fill = kind === 1 ? '(.074 + .08 * uNight)' :
      kind === 3 ? '(.024 + .066 * uNight) * shadow' : '(.024 + .14 * uNight) * shadow';
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uRim = L.rim; sh.uniforms.uNight = night;
      if (kind) {
        sh.uniforms.uPS = { value: sc }; sh.uniforms.uBase = { value: base };
        sh.uniforms.uDensidad = { value: densidad }; sh.uniforms.uPiel = { value: piel };
        sh.uniforms.uTejido = { value: tejido() };
        sh.vertexShader = PLUSH_V + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vPO = position * uPS;
        vPO.y += uBase;
        ${kind === 3 ? 'vPO.xz *= 1. + .21 * vPO.y;' : ''}
        vFibra = normal * normal;`);
        // La clave del programa ya distingue estos materiales. Con una
        // constante GLSL se descartan las ramas de los otros acabados.
        sh.fragmentShader = `const float uPK = ${kind}.0;\n` + PLUSH_F + sh.fragmentShader
          .replace('#include <map_fragment>', detalle)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = roughness;')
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
        }
        #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'fzfibra' + kind + (volumen ? 's' : ''); m.needsUpdate = true; });
  if (insignias[k] && localStorage.kFzBroche !== '0') {
    let model;
    obj.traverse(o => { if (!model && o.isSkinnedMesh) model = o; });
    if (model) broche(k,model);
  }
  obj.userData.lookDressed = 1; }
  if (!blob || obj.userData.blob) return;
  // sombra de contacto suave (oscurece el piso justo debajo, como oclusión ambiental)
  const bl = new TH.Mesh(new TH.PlaneGeometry(1.7, 1.7), new TH.MeshBasicMaterial({ map: L.blob || (L.blob = blobTex()), transparent: true, depthWrite: false, toneMapped: false }));
  // Una sombra más difusa para el vuelo. Los personajes en tierra
  // comparten el mismo plano, ajustado al ancho del cuerpo.
  const ancho = Math.min(1.18, Math.max(.72, (obj.userData.w || 1.16) / 1.16));
  bl.scale.set(ancho, ancho * .89, 1);
  if (obj.userData.flyer) bl.material.opacity = .48;
  bl.rotation.x = -Math.PI / 2; bl.position.y = .035; bl.renderOrder = -1; bl.userData.lookBlob = 1; obj.add(bl); obj.userData.blob = bl; };

// ---------- vida procedural: inclinarse al moverse, respirar quieto, aplastarse al caer ----------
const juice = (o, dt, t, on) => { const U = o.userData;
  if (U.bodyMotion) return; // el modelo ya aporta postura, respiración y aterrizaje
  const pv = o.children.find(c => c.isGroup && !c.userData.lookBlob); if (!pv) return; const TH = T();
  const J = U.jz || (U.jz = { p: o.getWorldPosition(new TH.Vector3()), v: new TH.Vector3(), lx: 0, lz: 0, sq: 0, sv: 0, vy: 0, ph: Math.random() * 6, rx0: pv.rotation.x, rz0: pv.rotation.z, ry0: pv.rotation.y, s0: pv.scale.clone(), ord: pv.rotation.order });
  if (!on) { if (J.was) { if (J.ax) pv.quaternion.copy(J.ax[4]); pv.scale.copy(J.s0); J.was = false; } J.p = o.getWorldPosition(J.p); return; } J.was = true; if (U.sq) { J.p.copy(o.getWorldPosition(new TH.Vector3())); return; } // aplastado (G.FZ_ANIM.squash) manda en la escala // al apagar se restaura una sola vez (si no, pisa el aplastado de los minijuegos)
  const w = o.getWorldPosition(new TH.Vector3()), dtt = Math.max(dt, 1e-3), vel = w.clone().sub(J.p).divideScalar(dtt); J.p.copy(w);
  J.v.lerp(vel, Math.min(1, dt * 10)); const vy = J.v.y;
  if (J.vy < -1.5 && vy > -.3) J.sv -= Math.min(5, -J.vy * 1.4); // aterrizó: se aplasta y rebota
  J.vy = vy;
  // inclinarse hacia donde va (en el espacio del personaje)
  const inv = o.getWorldQuaternion(new TH.Quaternion()).invert(), lv = new TH.Vector3(J.v.x, 0, J.v.z).applyQuaternion(inv), sp = Math.min(1, lv.length() / 4);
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
  let anterior = 0, suma = 0, n = 0, lentas = 0, buenas = 0, espera = performance.now() + 4000;
  const ajustar = on => {
    // dt incluye cámara lenta y aceleración del juego. Medir tiempo real.
    const ahora = performance.now(), paso = ahora - anterior;
    anterior = ahora;
    if (!on || !P || L.keep || document.hidden || paso > 250 || paso <= 0 || ahora < espera) {
      suma = n = lentas = buenas = 0;
      return;
    }
    suma += paso;
    if (++n < 90) return;
    const ms = suma / n;
    n = suma = 0;
    lentas = ms > 1000 / (P.escala === 1 && P.w * P.h >= 1e6 ? 52 : 33) ? lentas + 1 : 0;
    buenas = ms < 1000 / 58 ? buenas + 1 : 0;
    if (lentas >= 2) {
      if (P.escala === 1 && P.w * P.h >= 1e6) {
        P.escala = .85;
        espera = ahora + 1500;
      } else if (ms > 1000 / 33) {
        A.failed = true;
        console.warn('FZ_LOOK: posproceso apagado por rendimiento');
      }
      lentas = 0;
    } else if (P.escala < 1 && buenas >= 6) {
      P.escala = 1;
      espera = ahora + 3000;
      buenas = 0;
    }
  };
  const A = st.lk = { failed: false,
    active: () => L.on && st.s && !st.render2, // tablero y minijuegos (pedido de Mario); la pantalla dividida queda sin posproceso
    frame: (dt, t) => { const on = A.active(); night.value = nightWeight(st.s); L.rim.value += ((L.on ? 1 : 0) - L.rim.value) * Math.min(1, dt * 6);
      (A.objs || []).forEach(o => { if (o.userData.blob) o.userData.blob.visible = on && st.s === o.parent; if (o.parent) juice(o, dt, t, on && st.s === o.parent); });
      const sun = st.s.userData.sun; if (sun && sun.shadow) { const sc = sun.shadow.camera, d = st.cam.position.distanceTo(st.camAt), hw = on ? Math.ceil(Math.max(9, Math.min(26, d * .85)) / 2.5) * 2.5 : 26; /* en pasos: si cambia cada cuadro, la sombra «tiembla» */
        if (Math.abs(sc.right - hw) > .5) { sc.left = sc.bottom = -hw; sc.right = sc.top = hw; sc.updateProjectionMatrix(); } sun.shadow.normalBias = on ? .02 : 0; sun.shadow.radius = on ? 3 : 1; }
      if (!A.failed) ajustar(on && !st.noLk);
    },
    render: (r, s, cam) => { if (!A.active() || A.failed) return false; try { L.focus = cam.position.distanceTo(st.camAt); L.dofK = () => st.dofOff || st.render2 ? 0 : (st.dofK != null ? st.dofK : G.FZ_CURM ? .55 : 1); if (!P) P = post(r); if (!P) { A.failed = true; return false; } P.render(s, cam); return true; } catch (e) { console.warn('FZ_LOOK', e); A.failed = true; try { r.setRenderTarget(null); } catch (_) { } return false; } },
    track: (o) => { L.dress(o); (A.objs = A.objs || []).push(o); },
    dispose: () => { try { P && P.dispose(); } catch (e) { } } };
  return A; };
})();
