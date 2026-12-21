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
const RAYOS = `uniform mat4 uProyInv, uCam;
varying vec3 vRayo;
varying vec2 vUv;
void main(){
  vUv = uv;
  vec4 r = uProyInv * vec4(position.xy, 0., 1.);
  vRayo = mat3(uCam) * (r.xyz / -r.z);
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
uniform float uBloom, uSat, uVig, uDof, uNight, uCerca;
uniform vec3 uFoc, uOrigen;
uniform vec4 uBruma;
uniform float uSombra, uFase;
varying vec3 vRayo;
varying vec2 vUv;
void main(){
  vec3 c = texture2D(tC, vUv).rgb;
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
      c = mix(c, uBruma.rgb, fondo * uBruma.a * .54);
    }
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
// Se dibujan juntos la penumbra del cuerpo y los dos apoyos de cada figura.
// El plano pertenece al suelo, para que no gire ni suba con el esqueleto.
const apoyos = new WeakMap();
const piesDe = o => {
  if (!apoyos.has(o)) {
    const par = [];
    o.traverse(b => { if (b.isBone && /^(Left|Right)Foot$/.test(b.name)) par.push(b); });
    apoyos.set(o, par);
  }
  return apoyos.get(o);
};
const contactos = st => {
  const TH = T(), pose = new TH.Object3D(), tinta = new TH.Color();
  const centro = new TH.Vector3(), punto = new TH.Vector3(), escala = new TH.Vector3();
  const capacidad = 36;
  let escena = null, lote, n, revisar = 0, intentos = 0;
  const figuras = new Map();
  const crear = () => {
    const geo = new TH.PlaneGeometry(2, 2);
    geo.rotateX(-Math.PI / 2);
    const mat = new TH.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false,
      vertexShader: `varying vec2 vP;
        varying float vTinta;
        void main(){
          vP = uv * 2. - 1.;
          vTinta = instanceColor.r;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `varying vec2 vP;
        varying float vTinta;
        void main(){
          float d = max(0., 1. - dot(vP,vP));
          gl_FragColor = vec4(.019, .009, .042, d*d*d * vTinta);
          #include <colorspace_fragment>
        }`
    });
    const m = new TH.InstancedMesh(geo, mat, capacidad);
    m.renderOrder = -1; m.frustumCulled = false;
    m.name = 'fz-contacto'; m.userData.lookBlob = true;
    return m;
  };
  const marcar = (x, y, z, rx, rz, fuerza) => {
    if (n >= capacidad || fuerza < .01) return;
    pose.position.set(x, y, z); pose.scale.set(rx, 1, rz);
    pose.updateMatrix();
    lote.setMatrixAt(n, pose.matrix);
    lote.setColorAt(n++, tinta.setRGB(fuerza, 0, 0));
  };
  const visible = o => {
    for (let a = o; a; a = a.parent) {
      if (!a.visible) return false;
      if (a === escena) return true;
    }
    return false;
  };
  const apoyar = (o, suelo) => {
    if (!o?.isObject3D || !visible(o)) return;
    const u = o.userData;
    o.getWorldPosition(centro); o.getWorldScale(escala);
    const alto = (u.h || 1.3) * Math.abs(escala.y);
    const ancho = (u.w || (u.h || 1.3) * .8) * Math.max(Math.abs(escala.x), Math.abs(escala.z));
    if (alto < .1 || ancho < .1 || centro.y < -3) return;
    const y = (suelo ?? centro.y) + .021;
    const salto = Math.max(0, centro.y - y) / alto;
    if (salto > 1.45 || centro.y < y - .12) return;
    const difusa = u.flyer || u.ride;
    const radio = Math.min(1.48, ancho * (.81 + salto * .42));
    marcar(centro.x, y, centro.z, radio, radio * .87, (difusa ? .28 : .52) / (1 + 3 * salto));
    if (difusa || salto > .24) return;
    // Seguir solo los tobillos apoyados. Un pie levantado pierde peso de
    // forma continua. Si el modelo no tiene esos huesos, queda la penumbra.
    for (const pie of piesDe(o)) {
      pie.getWorldPosition(punto);
      const k = Math.max(0, Math.min(1, 1.6 - (punto.y - y) * 7 / alto));
      if (k > 0) marcar(punto.x, y, punto.z, ancho * .29, ancho * .31, .65 * k);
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
  const frame = activo => {
    if (lote) lote.visible = false;
    const S = G._fz?.();
    if (escena !== st.s) {
      escena = st.s; figuras.clear(); revisar = intentos = 0;
      if (lote && escena) escena.add(lote);
    }
    if (!activo || !S || S.st !== st || st.render2) return;
    const tablero = S.board === st.s;
    // No inventar un suelo para nadadores, vehículos o vuelos libres.
    const M = G.FZ_CURM, min = G.FZ_MINI;
    if (M && min && (M === min.onsen || M === min.caballitos || M === min.nubes ||
        M === min.carritos || M === min.toriicielo)) return;
    if (!lote) {
      lote = crear();
      escena.add(lote);
    }
    n = 0;
    if (tablero) {
      for (let i = 0; i < S.pl.length; i++) {
        const p = S.pl[i], o = p.obj;
        if (!o) continue;
        // En los recorridos la raíz ya tiene la altura del camino y los
        // puentes. Al golpear el dado, mantener fija la casilla de salida.
        const u = o.userData;
        let suelo = o.position.y - (u.ride ? 1.15 : 0);
        if (p.out && S.lobby?.slots?.[i]) suelo = S.lobby.slots[i].y;
        else if (u.gaze && S.tiles?.[p.pos]) suelo = S.tiles[p.pos].g.position.y + .3;
        apoyar(o, suelo);
      }
      apoyar(S.monk?.userData?.pj || S.monk);
      apoyar(S.tanuki);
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
const post = (r) => { const TH = T(); if (!TH.WebGLRenderTarget || !TH.ShaderMaterial) return null;
  const sz = new TH.Vector2(); r.getDrawingBufferSize(sz);
  const mk = (w, h, ms) => new TH.WebGLRenderTarget(w, h, { type: TH.HalfFloatType, samples: ms || 0, depthBuffer: !!ms });
  const P = { main: mk(sz.x, sz.y, 4), a: mk(1, 1), b: mk(1, 1), fa: mk(1, 1), fb: mk(1, 1), w: 0, h: 0 };
  if (TH.DepthTexture && L.dof !== false && localStorage.kFzDof !== '0') { try { P.main.depthTexture = new TH.DepthTexture(sz.x, sz.y); P.dofOK = 1; } catch (e) { P.dofOK = 0; } }
  const quad = new TH.Mesh(new TH.PlaneGeometry(2, 2)); quad.frustumCulled = false; const sc = new TH.Scene(); sc.add(quad);
  const sh = (fs, u, tm) => new TH.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: !!tm });
  P.bright = sh(BRIGHT, { tC: { value: null }, uTh: { value: .9 } }); P.blur = sh(BLUR, { tC: { value: null }, uD: { value: new TH.Vector2() } });
  P.halo = sh(HALO, { tC: { value: null }, uD: { value: new TH.Vector2() } });
  const quieto = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  P.comp = sh(COMP, {
    uCam: { value: new TH.Matrix4() }, uProyInv: { value: new TH.Matrix4() },
    uOrigen: { value: new TH.Vector3() }, uBruma: { value: new Float32Array(4) },
    uFase: { value: 0 }, uSombra: { value: 0 }, tC: { value: null }, tB: { value: null }, uNight: night, uBloom: { value: .36 }, uSat: { value: 1.12 }, uVig: { value: .4 }, tD: { value: null }, tF: { value: null }, uDof: { value: 0 }, uFoc: { value: new TH.Vector3(10, .1, 400) } }, true);
  P.comp.vertexShader = RAYOS;
  P.comp.uniforms.uCerca = { value: 0 };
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
    // El lienzo, el HUD y el pase final mantienen la resolución de pantalla.
    if (P.escala < 1 && sz.x * sz.y >= 1e6) {
      sz.x = Math.round(sz.x * P.escala);
      sz.y = Math.round(sz.y * P.escala);
    }
    if (sz.x === P.w && sz.y === P.h) return; P.w = sz.x; P.h = sz.y; P.main.setSize(sz.x, sz.y); const bw = Math.max(1, sz.x >> 2), bh = Math.max(1, sz.y >> 2); P.a.setSize(bw, bh); P.b.setSize(bw, bh);
    // Un tercio por eje para el fondo. Reducirlo solo con la escala adaptativa.
    const fw = Math.max(1, Math.round(sz.x / 3)), fh = Math.max(1, Math.round(sz.y / 3));
    P.fa.setSize(fw, fh); P.fb.setSize(fw, fh);
  };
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
        for (let j = 0; j < 4; j++) U.uBruma.value[j] = pal[j];
        U.uCam.value.copy(cam.matrixWorld);
        U.uProyInv.value.copy(cam.projectionMatrixInverse);
        U.uOrigen.value.setFromMatrixPosition(cam.matrixWorld);
        U.uSombra.value = pal[4] * (1 - night.value);
        U.uFase.value = quieto ? 0 : (G.FZ_FX?.T?.value || 0) * .42;
      }
      U.tD.value = P.main.depthTexture; U.tF.value = cerca > 0 ? P.fa.texture : null; U.uFoc.value.set(L.focus || 10, cam.near, cam.far); }
    P.comp.uniforms.tC.value = P.main.texture; P.comp.uniforms.tB.value = P.a.texture; r.toneMapping = tm; pass(P.comp, null, cam); };
  P.dispose = () => { [P.main, P.a, P.b, P.fa, P.fb].forEach(t => t.dispose()); [P.bright, P.blur, P.halo, P.fondo, P.vertical, P.comp].forEach(m => m.dispose()); quad.geometry.dispose(); };
  return P; };

// ---------- personajes: luz de contorno (rim) cálida, como figuras de juguete ----------
// Aspecto de peluche (pedido de Mario 2026-12-17): mate, sin brillo, felpa suave con borde aterciopelado;
// los pájaros con plumitas en escamas y los animales con pelito. Va siempre (no depende del botón ✨).
L.PLUSH = { feather: ['tengu', 'grulla', 'fenix'], fur: ['kitsune', 'neko', 'inoshishi', 'komaa', 'komaun', 'tanuki', 'mono'], none: ['buda'], silk: ['geisha', 'yukata'], scale: ['ryu', 'kappa'] };
const PLUSH_V = 'varying vec3 vPO;\n', PLUSH_F = `varying vec3 vPO; uniform float uPS;
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
// plumitas: filas de escamas redondas que bajan como plumas
float feath(vec3 p){ vec2 q = vec2(atan(p.x, p.z) * 3.4, p.y * 11.0); float row = floor(q.y); q.x += mod(row, 2.) * .5; vec2 c = fract(q) - vec2(.5, .15); return 1. - smoothstep(.25, .62, length(c * vec2(1., 1.25))); }
`;
L.dress = (obj, blob = true) => { if (!obj) return; const TH = T(); if (!obj.userData.lookDressed) { const k = obj.userData.pj || '', kind = localStorage.kFzPlush === '0' || L.PLUSH.none.includes(k) ? 0 : L.PLUSH.feather.includes(k) ? 2 : L.PLUSH.fur.includes(k) ? 3 : L.PLUSH.scale.includes(k) ? 4 : L.PLUSH.silk.includes(k) ? 5 : 1;
  obj.traverse(o => { if (!o.isMesh || !o.material?.isMeshStandardMaterial || o.userData.cara || o.material.userData.rim) return; const m = o.material; m.userData.rim = 1;
    let sc = 1; try { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; sc = 1 / Math.max(1e-4, b.max.y - b.min.y); } catch (e) { }
    // Cada modelo comparte un acabado dominante. El tejido admite un reflejo
    // más definido, las plumas uno intermedio y el pelo dispersa más la luz.
    if (kind) { m.roughness = [0, .85, .87, .98, .74, .78][kind]; m.metalness = 0; if ('specularIntensity' in m) m.specularIntensity = 0; m.envMapIntensity = 0; }
    const fill = kind === 1 ? '(.074 + .08 * uNight)' :
      kind === 3 ? '(.024 + .066 * uNight) * shadow' : '(.024 + .14 * uNight) * shadow';
    m.onBeforeCompile = (sh) => { sh.uniforms.uRim = L.rim; sh.uniforms.uNight = night; sh.uniforms.uPS = { value: sc };
      if (kind) { sh.vertexShader = PLUSH_V + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPO = position;');
        // La clave del programa ya distingue estos materiales. Con una
        // constante GLSL se descartan las ramas de los otros acabados.
        sh.fragmentShader = `const float uPK = ${kind}.0;\n` + PLUSH_F + sh.fragmentShader
          .replace('#include <map_fragment>', `#include <map_fragment>
 { vec3 P = vPO * uPS;
   // Promediar las fibras menores que un píxel evita que centelleen al alejarse.
   float footprint = max(length(dFdx(P)), length(dFdy(P)));
   float detail = 1. - smoothstep(.002, .009, footprint);
   float fib = .5;
   if (footprint < .025) fib = mix(.5, n3(P * 82.), 1. - smoothstep(.008, .025, footprint));
   if (detail > .01) fib = mix(fib, n3(P * 205.), .57 * detail);
   float tone = .91 + .18 * fib;
   // Pelo corto agrupado en mechones, anclado a la posición de reposo.
   if (uPK == 3.) {
     vec3 pelo = P * vec3(105., 38., 105.);
     // Mechones peinados hacia fuera, más finos alrededor del hocico.
     // Anclar el sentido a la propia malla evita el efecto de grano móvil.
     pelo.xz += (fib - .5) * .65 + .95*sin(P.xz*22. + P.y*13.);
     float hebra = n3(pelo);
     tone = 1. + (.29 * (hebra - .5) + .16 * (fib - .5)) * (1. - smoothstep(.006, .022, footprint));
   }
   if (uPK == 4.) tone *= mix(.975 + .05 * feath(P * 2.4), 1., smoothstep(.009, .035, footprint));
   if ((uPK == 1. || uPK == 5.) && detail > .01) {
     vec2 trama = sin(P.xy * (uPK == 5. ? 490. : 340.));
     tone += .055 * trama.x * trama.y * detail;
   }
   if (uPK > 1.5 && uPK < 2.5) {
     float f = mix(feath(P), .5, smoothstep(.015, .06, footprint));
     tone *= .79 + .21 * f; diffuseColor.rgb += .025 * f;
   }

   diffuseColor.rgb *= tone; }`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = roughness;')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = 0.0;'); }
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
          outgoingLight += uRim * base * bounce * (.17 + .21 * uNight) * shadow;
          // Pelusa a contraluz o ribete de seda. Se atenúa sobre colores
          // oscuros para conservar el dibujo de ojos y costuras.
          ${kind === 3 || kind === 5 ? `float borde = edge * edge;
          outgoingLight += uRim * rim * base * borde * ${kind === 3 ? '(.23 + .24 * sky)' : '(.08 + .13 * sky)'};` : ''}
          // La luz de borde se concentra arriba. Evitar el velo uniforme
          // sobre la tela oscura y recuperar los medios tonos de noche.
          ${kind ? `outgoingLight += uRim * rim * edge * edge * (.055 + ${kind === 3 ? '.57' : '.72'} * sky) * (.22 + .78 * base);
          outgoingLight += base * ${fill};` :
          'outgoingLight += uRim * rim * edge * edge * (.12 + .62 * sky) * (.27 + .73 * base);'}
        }
        #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'fzrebote' + kind; m.needsUpdate = true; }); obj.userData.lookDressed = 1; }
  if (!blob || obj.userData.blob) return;
  piesDe(obj);
};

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
  const sombra = contactos(st);
  const A = st.lk = { failed: false,
    active: () => L.on && st.s && !st.render2, // tablero y minijuegos (pedido de Mario); la pantalla dividida queda sin posproceso
    frame: (dt, t) => { const on = A.active(); night.value = nightWeight(st.s); L.rim.value += ((L.on ? 1 : 0) - L.rim.value) * Math.min(1, dt * 6);
      (A.objs || []).forEach(o => { if (o.parent) juice(o, dt, t, on && st.s === o.parent); });
      sombra.frame(on);
      const sun = st.s.userData.sun; if (sun && sun.shadow) { const sc = sun.shadow.camera, d = st.cam.position.distanceTo(st.camAt), hw = on ? Math.ceil(Math.max(9, Math.min(26, d * .85)) / 2.5) * 2.5 : 26; /* en pasos: si cambia cada cuadro, la sombra «tiembla» */
        if (Math.abs(sc.right - hw) > .5) { sc.left = sc.bottom = -hw; sc.right = sc.top = hw; sc.updateProjectionMatrix(); } sun.shadow.normalBias = on ? .02 : 0; sun.shadow.radius = on ? 3 : 1; }
      if (!A.failed) ajustar(on && !st.noLk);
    },
    render: (r, s, cam) => { if (!A.active() || A.failed) return false; try { L.focus = cam.position.distanceTo(st.camAt); L.dofK = () => st.dofOff || st.render2 ? 0 : (st.dofK != null ? st.dofK : G.FZ_CURM ? .55 : 1); if (!P) P = post(r); if (!P) { A.failed = true; return false; } P.render(s, cam); return true; } catch (e) { console.warn('FZ_LOOK', e); A.failed = true; try { r.setRenderTarget(null); } catch (_) { } return false; } },
    track: (o) => { L.dress(o); (A.objs = A.objs || []).push(o); },
    dispose: () => { try { sombra.dispose(); P && P.dispose(); } catch (e) { } } };
  return A; };
})();
