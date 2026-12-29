// tanuki-host.js — Tanuki con esqueleto propio (pedido de Mario, 2026-12-18: «al comienzo, cuando está explicando,
// la cabeza y el sombrero se tambalean deformándose; necesitamos que sea más premium… sorpréndeme»).
// El modelo de Tanuki es una sola malla sin huesos. Antes se movía con el efecto de «gelatina» (K.softBody), que dobla la
// figura y deformaba la cabeza y el sombrero. Aquí se le pone un esqueleto virtual en el sombreador: cadera, torso, cabeza
// (con sombrero y orejas), dos brazos y cola. Cada parte se mueve RÍGIDA (solo gira), y las uniones (cuello bajo la cuerda,
// hombros, cintura, base de la cola) se mezclan suave. El sombrero nunca se deforma.
// Encima: resortes (todo llega con inercia y se asienta), parpadeo, gestos al hablar (asiente con las sílabas, abre los
// brazos en «¡!», ladea la cabeza en «¿?»), señala con el farol lo que explica, y entrada/salida «¡dorón!» con hoja y humo.
// localStorage.kTkRig = '0' lo apaga (vuelve el Tanuki de antes).
(function () {
const G = (window.K = window.K || {}).games = K.games || {}; const T = () => window.THREE;
const R = G.FZ_TKRIG = { on: localStorage.kTkRig !== '0' };
// puntos del esqueleto en el espacio del cuerpo, en altos de Tanuki (0 = pies, 1 = punta del sombrero); +x = su izquierda (farol), +z = al frente
const ARM_UP = .82; // brazos arriba como máximo (rad)
const J = { hip: [0, .17, 0], neck: [0, .48, .02], shL: [.22, .47, .05], shR: [-.22, .47, .05], tail: [0, .24, -.19] };
// ojos (centro y radio) para el parpadeo: medidos en la vista de frente (tools: /home/user/t/view.js)
// 2026-12-19 (Mario: «el parpadeo de Tanuki está mal»): medidos otra vez de frente; antes el centro estaba corrido .026 hacia su
// izquierda y el párpado tapaba el puente de la nariz y dejaba ver el aro del ojo del otro lado
R.EYE = { y: .631, x: .106, ox: .013, rx: .05, ry: .047, z: .12 };
const RIG = `uniform mat4 uKA; uniform mat4 uKB[6];
varying vec3 vKR;
mat4 kRig(vec3 p) { vec3 q = (uKA * vec4(p, 1.0)).xyz;
  float up = smoothstep(.09, .21, q.y), ax = abs(q.x);
  // brazo: solo lo que sale del cuerpo (ax > .19-.25); nunca los lados de la cabeza (y > .49 junto a la cara) ni la punta de la cola (atrás)
  float arm = smoothstep(.19, .25, ax) * smoothstep(.315, .375, q.y) * (1.0 - smoothstep(.535, .57, q.y))
    * (1.0 - smoothstep(.49, .53, q.y) * (1.0 - smoothstep(.23, .27, ax))) * (1.0 - smoothstep(.12, .18, -q.z));
  float tr = smoothstep(.19, .25, -q.z) * (1.0 - smoothstep(.6, .66, q.y));
  float hd = smoothstep(.455, .50, q.y) * (1.0 - arm) * (1.0 - tr);
  float tl = tr * (1.0 - arm);
  float aL = arm * step(0.0, q.x), aR = arm - aL, to = max(0.0, 1.0 - hd - arm - tl);
  return uKB[0] * (1.0 - up) + (uKB[1] * to + uKB[2] * hd + uKB[3] * aL + uKB[4] * aR + uKB[5] * tl) * up; }
`;
const BLINK = `float kChin = 0.0; float kLidV = 0.0; uniform float uKBl; uniform float uKJaw; uniform vec4 uKE; uniform vec3 uKE2; uniform vec3 uKFw; uniform vec3 uKSigue; uniform vec3 uKMatiz;
vec2 kEd(vec2 c) { return (vKR.xy - c) / uKE2.xy; }
float kCov(vec2 c) { vec2 d = kEd(c); float r = length(d); if (r > 1.4 || vKR.z < uKE2.z) return 0.0;
  float edge = 1.0 - 2.3 * uKBl; // borde del párpado: baja de arriba (1) hasta abajo (-1.3), curvo como un párpado de verdad
  return smoothstep(edge - .07, edge + .07, d.y + .22 * d.x * d.x) * (1.0 - smoothstep(1.0, 1.25, r)); }
float kCore(vec2 c) { return 1.0 - smoothstep(.7, 1.15, length(kEd(c))); }
float kArc(vec2 c) { vec2 d = kEd(c); if (vKR.z < uKE2.z) return 0.0; // ojo cerrado: rayita curva ︶
  return (1.0 - smoothstep(.04, .11, abs(d.y + .2 - .42 * d.x * d.x))) * (1.0 - smoothstep(.7, .9, abs(d.x))) * smoothstep(.85, 1.0, uKBl); }
`;
// Fibra de pelo corto. Una sola muestra de grano filtrada por la GPU,
// anclada al modelo en reposo igual que los párpados y la boca.
let fibra;
function pelo() {
  if (fibra) return fibra;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  g.fillStyle = '#808080'; g.fillRect(0,0,128,128);
  let seed = 37;
  const rnd = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0)/4294967296);
  for (let j=0; j<3900; j++) {
    const x = rnd()*128, y = rnd()*128, dx = rnd()*2-1, dy = 2+4*rnd();
    g.strokeStyle = rnd()<.5 ? '#242424aa' : '#edededaa';
    g.beginPath();
    for (let v=0;v<=1;v++) {
      const b = y-128*v;
      g.moveTo(x,b); g.lineTo(x+dx,b+dy);
    }
    g.stroke();
  }
  fibra = new (T().CanvasTexture)(c);
  fibra.wrapS = fibra.wrapT = T().RepeatWrapping || 1000;
  return fibra;
}
const TRAJE = `
  vec3 tinta = diffuseColor.rgb;
  float y = vKR.y, z = vKR.z;
  float ojo = max(kCore(uKE.xy), kCore(uKE.zw)) * smoothstep(.12,.18,z);
  float nariz = (1.-smoothstep(.025,.048,length(vKR.xy-vec2(.013,.58)))) * smoothstep(.23,.26,z);
  float brillo = max(ojo,nariz);
  float mimbre = smoothstep(.05,.13,tinta.g-tinta.b);
  float bordeSombrero = smoothstep(.299,.329,length(vKR.xz-vec2(.012,-.041)));
  float copa = smoothstep(.736,.756,y) * max(mimbre,bordeSombrero);
  float soga = mimbre * smoothstep(.34,.46,y) * (1.-smoothstep(.475,.5,y));
  float pelo = (1.-max(copa,soga))*(1.-brillo);
  float fibra = texture2D(uPelo,vec2(vKR.x+.78*z, y+.17*vKR.x*vKR.x)*4.25).r - .5;
  vec3 avellana = tinta * vec3(1.06,1.11,1.12) + vec3(.016,.009,.012);
  // La punta de la cola traía un reflejo blanco pintado en la textura.
  float punta = smoothstep(.22,.305,-z) * (1.-smoothstep(.08,.14,tinta.r-tinta.b));
  avellana = mix(avellana, vec3(.034,.017,.019) + .14 * avellana, punta*.82);
  float crema = smoothstep(.24,.61,tinta.g);
  avellana = mix(avellana, tinta * vec3(1.12,1.16,1.25),crema);
  tinta = mix(tinta, avellana * (1.+fibra*.49), pelo);
  // Faja bermellón con dos hilos de paja dorada, por debajo de las orejas.
  float faja = 1.-smoothstep(.007,.010,abs(y-.787));
  float hilo = 1.-smoothstep(.001,.003,abs(abs(y-.787)-.011));
  vec3 paja = tinta * vec3(1.17,1.22,1.27) + vec3(.035,.018,.006);
  paja = mix(paja, vec3(.42,.023,.016) + paja * vec3(.43,.047,.09), faja);
  paja += hilo * vec3(.45,.22,.06);
  tinta = mix(tinta,paja,copa);
  tinta *= mix(vec3(1.),vec3(1.28,.76,.56),soga);
  diffuseColor.rgb = tinta;
`;

const patch = (mt, U, kind) => {
  const traje = kind === 'c' && U.uPelo;
  if (kind === 'c') mt.userData.rim = 1;
  if (traje) {
    mt.roughnessMap = mt.metalnessMap = null;
    mt.roughness = .96; mt.metalness = 0; mt.envMapIntensity = .09;
  }
  const prev = mt.onBeforeCompile; mt.onBeforeCompile = (sh, r) => { if (prev) prev.call(mt, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = RIG + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n { mat4 kM0 = kRig(position); objectNormal = normalize(mat3(kM0) * objectNormal); }')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vKR = (uKA * vec4(position, 1.0)).xyz; transformed = (kRig(position) * vec4(transformed, 1.0)).xyz;');
    if (kind === 'c') sh.fragmentShader = 'varying vec3 vKR;\n' + BLINK + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 ${traje ? TRAJE : ''}
 // Sólo el interior pintado. El borde superior y los hoyuelos no se mueven.
 if (uKJaw > .001 && vKR.z > .24 && vKR.y < .554 && vKR.y > .478) {
   vec2 uv = (vKR.xy - vec2(.012, .541)) / vec2(.039, .036);
   float ax = abs(uv.x);
   float top = .21 - .34 * smoothstep(.0, .77, ax);
   float lip = top - .13 - (1.04 - .91 * uKJaw) * (1. - smoothstep(.12, .94, ax));
   float cover = (1. - smoothstep(lip - .07, lip + .02, uv.y))
      * (1. - smoothstep(.94, 1.54, length(vec2(uv.x, uv.y * .90))));
   vec3 chin = vec3(.65, .444, .26) * (.73 + .27 * smoothstep(-1.3, -.3, uv.y));
   kChin = cover; diffuseColor.rgb = mix(diffuseColor.rgb, chin, cover);
   float rim = (1. - smoothstep(.02, .10, abs(uv.y - lip))) * (1. - smoothstep(.73, 1., ax));
   diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.083,.015,.01), rim);
 }
 if (uKBl > .01) { float kl = max(kCov(uKE.xy), kCov(uKE.zw)), ka = max(kArc(uKE.xy), kArc(uKE.zw));
   kLidV = kl; diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.018, .014, .013), vec3(.55, .38, .26), ka), kl); }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 1.0, max(kLidV,kChin));')
      // párpado liso: la luz no dibuja el bulto del ojo debajo (si no, se ve el aro del ojo «cerrado»)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if (kChin > .001) normal = normalize(mix(normal, uKFw, kChin * .87)); if (kLidV > .001) normal = normalize(mix(normal, uKFw, kLidV * .92 * max(kCore(uKE.xy), kCore(uKE.zw))));');
    else sh.fragmentShader = 'varying vec3 vKR;\n' + sh.fragmentShader;
    if (traje) sh.fragmentShader = 'uniform sampler2D uPelo;\n' + sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(.94,.34,brillo);')
      .replace('#include <opaque_fragment>', `
        float borde = 1. - saturate(dot(normal,geometryViewDir));
        outgoingLight += vec3(.063,.033,.018)*borde*borde*pelo;
        outgoingLight += tinta * ojo * .36 * (1.-kLidV);
        // El párpado y la esclerótica permanecen en el sitio. Tanuki mueve
        // sólo el iris sobre la propia malla durante el diálogo.
        if(ojo > .09 && uKSigue.z > .001 && kLidV < .999) {
          vec2 centro = kEd(vKR.x>.013 ? uKE.xy : uKE.zw) + vec2(0.,.069);
          vec2 p = (centro - uKSigue.xy)*vec2(1.17,1.);
          p *= 1.-uKMatiz.x;
          float r = length(p);
          float aro = smoothstep(.24,.49,r)*(1.-smoothstep(.49,.65,r));
          vec3 miel = vec3(.017,.008,.022) + aro*vec3(.72,.219,.058)*(.47-.66*p.y);
          float luz = 1.-smoothstep(.117,.172,length(p-vec2(-.139,.199)));
          luz += .76*(1.-smoothstep(.042,.088,length(p-vec2(.13,-.078))));
          miel += vec3(1.28,1.19,1.04)*luz;
          miel += vec3(.22,.081,.012)*aro*uKMatiz.y*(.62-.52*p.y);
          // Cubrir el dibujo antiguo sobre el globo fijo, no sólo bajo
          // la pupila móvil. Así no aparece otro aro al mirar hacia arriba.
          float globo = length(centro*vec2(1.23,.98));
          float cobertura = (1.-smoothstep(.70,.82,globo))*ojo*(1.-kLidV);
          outgoingLight = mix(outgoingLight,miel,cobertura*min(1.,1.13*uKSigue.z));
        }
        // Rubor en la piel, por debajo de cada ojo. No atraviesa el
        // contorno al volver la cabeza o al animar la mandíbula.
        if (uKMatiz.y > .001 && vKR.z > .12 && kChin < .01) {
          vec2 d = kEd(vKR.x>.013 ? uKE.xy : uKE.zw);
          d.x -= sign(vKR.x-.013)*.34;
          float rosa = 1.-smoothstep(.09,1.,length((d+vec2(0.,1.28))*vec2(.74,1.39)));
          outgoingLight = mix(outgoingLight,vec3(.96,.23,.135),.24*rosa*uKMatiz.y*pelo);
        }
        #include <opaque_fragment>`);
    if (kind === 'c' && mt.isMeshStandardMaterial) G.FZ_LOOK?.luzPersonaje?.(sh);
  };
  const k0 = mt.customProgramCacheKey ? mt.customProgramCacheKey.bind(mt) : () => ''; mt.customProgramCacheKey = () => k0() + '|tkRig' + kind + (traje ? '|pelo' : ''); mt.needsUpdate = true; };

// ---------- resortes ----------
const spring = (k = 120, d = 2 * Math.sqrt(120) * .8) => ({ x: 0, v: 0, t: 0, k, d });
const stepS = (s, dt) => {
  const steps = Math.max(1, Math.ceil(dt * 120 - 1e-6)), sub = dt / steps;
  for (let i = 0; i < steps; i++) {
    s.v += (s.k * (s.t - s.x) - s.d * s.v) * sub;
    s.x += s.v * sub;
  }
};
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = (k) => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const bump = (k, a, b) => ease((k - a) / Math.max(1e-3, b - a)); // 0→1 entre a y b

// R.rig(g, mesh, body, h, props): pone el esqueleto. Devuelve el controlador (g.userData.rig).
R.rig = (g, m, body, h, props) => { const TH = T(); if (!R.on || !TH || !m) return null;
  let main = null; m.traverse(o => { if (o.isMesh && !main) main = o; }); if (!main) return null;
  g.updateMatrixWorld(true);
  const A = new TH.Matrix4().copy(body.matrixWorld).invert().multiply(main.matrixWorld); // malla → cuerpo
  const An = new TH.Matrix4().makeScale(1 / h, 1 / h, 1 / h).multiply(A), Ai = new TH.Matrix4().copy(An).invert();
  const U = { uKA: { value: An }, uKB: { value: Array.from({ length: 6 }, () => new TH.Matrix4()) }, uKBl: { value: 0 }, uKJaw: { value: 0 },
    uKSigue: { value:new TH.Vector3() }, uKMatiz: { value:new TH.Vector3() },
    uKE: { value: { x: R.EYE.ox + R.EYE.x, y: R.EYE.y, z: R.EYE.ox - R.EYE.x, w: R.EYE.y } }, uKE2: { value: new TH.Vector3(R.EYE.rx, R.EYE.ry, R.EYE.z) }, uKFw: { value: new TH.Vector3(0, 0, 1) } };
  if (localStorage.kFzPlush !== '0' && pelo()) U.uPelo = { value: fibra };
  // Cada instancia maneja su boca y sus párpados. El original del memo
  // queda intacto cuando el anfitrión y la vitrina coinciden en pantalla.
  const mats = new Map();
  const propio = original => {
    if (mats.has(original)) return mats.get(original);
    const mt = original.clone(); patch(mt, U, 'c'); mats.set(original, mt);
    return mt;
  };
  m.traverse(o => { if (!o.isMesh || !o.material) return;
    o.material = Array.isArray(o.material) ? o.material.map(propio) : propio(o.material);
    if (TH.MeshDepthMaterial) { try { const dm = new TH.MeshDepthMaterial({ depthPacking: TH.RGBADepthPacking }); patch(dm, U, 'd'); o.customDepthMaterial = dm; } catch (e) { } } });
  // canales (radianes): torso, cabeza, brazos (z = subir, y = hacia delante), cola; y la raíz (salto, giro)
  const ch = {}; const mk = (n, k, z) => { ch[n] = spring(k, 2 * Math.sqrt(k) * (z || .75)); };
  ['tx', 'ty', 'tz'].forEach(n => mk(n, 70, .7)); ['hx', 'hy', 'hz'].forEach(n => mk(n, 150, .62)); ['lx', 'ly', 'lz', 'rx', 'ry', 'rz'].forEach(n => mk(n, 95, .6)); ['cy', 'cz'].forEach(n => mk(n, 40, .35));
  mk('cx', 64, .72);
  mk('py', 160, .55); mk('pr', 60, .8); mk('ps', 220, .42); ch.ps.x = ch.ps.t = 1;
  const lanP = props && props[0], btP = props && props[1]; const swing = { lx: spring(39, 7), lz: spring(39, 7) };
  const rest = (props || []).map(o => o.matrix.clone()); (props || []).forEach(o => { o.matrixAutoUpdate = false; });
  // El asa cuelga del puño y la botella se sujeta por el cuello. Medidas
  // normalizadas de las dos manos, independientes del tamaño del anfitrión.
  const grip = new TH.Vector3(.391 * h, .442 * h, .084 * h);
  if (lanP) rest[0].setPosition(grip.x, grip.y - .36, grip.z);
  if (btP) rest[1].setPosition(-.375 * h, .448 * h - .17, .085 * h);
  const C = { ch, U, look: null, lookW: null, gest: null, g0: 0, talk: 0, talkT: 0, vowel: 0, blinkAt: performance.now() / 1000 + rnd(1.5, 3), blink: 0, yaw0: 0, hop: 0, last: 0, imp: [] };
  const v3 = new TH.Vector3(), q = new TH.Quaternion(), M = new TH.Matrix4(), Mt = new TH.Matrix4(), P = new TH.Matrix4(), Pi = new TH.Matrix4(), S1 = new TH.Matrix4(), S2 = new TH.Matrix4();
  // rotación XYZ alrededor del punto j (en altos)
  const rotAt = (out, j, rx, ry, rz) => { const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Ry * Rx * Rz (gira primero en su propio eje z: subir brazo / ladear cabeza; luego asentir; luego voltear)
    S1.set(cz, -sz, 0, 0, sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); S2.set(1, 0, 0, 0, 0, cx, -sx, 0, 0, sx, cx, 0, 0, 0, 0, 1); S2.multiply(S1); S1.set(cy, 0, sy, 0, 0, 1, 0, 0, -sy, 0, cy, 0, 0, 0, 0, 1); S1.multiply(S2);
    P.makeTranslation(j[0], j[1], j[2]); Pi.makeTranslation(-j[0], -j[1], -j[2]); out.copy(P).multiply(S1).multiply(Pi); return out; };
  const B = { tor: new TH.Matrix4(), head: new TH.Matrix4(), aL: new TH.Matrix4(), aR: new TH.Matrix4(), tail: new TH.Matrix4() };
  const toMesh = (out, Mb) => out.copy(Ai).multiply(Mb).multiply(An);
  const H = new TH.Matrix4().makeScale(h, h, h), Hi = new TH.Matrix4().makeScale(1 / h, 1 / h, 1 / h);
  const propM = (o, k, Mb, sw) => { if (!o) return; // botella: va en la mano y gira con el brazo; farol: la mano lo lleva pero cuelga derecho y se mece
    if (!sw) { M.copy(H).multiply(Mb).multiply(Hi); o.matrix.copy(M).multiply(rest[k]); o.matrixWorldNeedsUpdate = true; return; }
    const hp = v3.copy(grip).multiplyScalar(1 / h).applyMatrix4(Mb).multiplyScalar(h);
    const c1 = Math.cos(sw.lx.x), s1 = Math.sin(sw.lx.x), c2 = Math.cos(sw.lz.x), s2 = Math.sin(sw.lz.x);
    M.makeTranslation(hp.x, hp.y, hp.z); S1.set(c2, -s2, 0, 0, s2, c2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); S2.set(1, 0, 0, 0, 0, c1, -s1, 0, 0, s1, c1, 0, 0, 0, 0, 1);
    M.multiply(S2).multiply(S1).multiply(Mt.makeTranslation(-grip.x, -grip.y, -grip.z)); o.matrix.copy(M).multiply(rest[k]); o.matrixWorldNeedsUpdate = true; };
  const expresivo = localStorage.kFzVida !== '0';
  // ---------- gestos ----------
  // cada gesto: (k segundos, tgt) → pone metas encima de la pose base; devuelve false al terminar
  const firma = localStorage.kFzFirmas !== '0' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GEST = {
    // Dos palmadas tímidas hacia la barriga, con el sombrero rígido.
    barriga: (k, t) => {
      const mira = bump(k, 0, .42) - bump(k, 1.02, 1.55);
      const mano = bump(k, .08, .54) - bump(k, 1.06, 1.61);
      const toca = Math.sin((k - .28) * 14) * mano;
      t.hx += .21 * mira; t.hy += .28 * mira - .37 * (bump(k, 1, 1.53) - bump(k, 1.55, 2.1));
      t.hz += .12 * mira;
      t.ly -= 1.48 * mano + .1 * toca; t.lz -= .88 * mano + .09 * toca;
      t.rz -= .34 * mano; t.cy += .27 * mira;
      return k < 2.1;
    },
    wave: (k, t, o) => {
      const side = o.side || 1, a = side > 0 ? 'l' : 'r', p = k / (o.secs || 2);
      const w = bump(p, 0, .2) * (1 - bump(p, .73, 1));
      const beat = Math.sin((p - .2) * Math.PI * 5);
      t[a + 'z'] += (.51 + .14 * beat) * w;
      t[a + 'y'] -= side * (.18 + .08 * beat) * w;
      t.hz += side * .105 * w; t.tz -= side * .038 * w;
      t.hx += (.06 * beat - .03) * w;
      return p < 1;
    },
    cheer: (k, t, o) => {
      const p = k / (o.secs || 1.5);
      const dip = bump(p, 0, .11) * (1 - bump(p, .11, .24));
      const rise = bump(p, .12, .32) * (1 - bump(p, .57, .93));
      const nod = bump(p, .47, .63) * (1 - bump(p, .63, .88));
      t.tx += .11 * dip - .07 * rise + .05 * nod;
      t.hx += .06 * dip - .1 * rise + .13 * nod;
      t.lz += .64 * rise - .1 * dip; t.rz += .53 * rise + .12 * nod;
      t.cy += .15 * (rise - nod);
      t.py += .09 * bump(p, .13, .28) * (1 - bump(p, .28, .52));
      return p < 1;
    },
    bow: (k, t, o) => { const w = bump(k, 0, .35) * (1 - bump(k, (o.secs || 1.6) - .45, (o.secs || 1.6))); t.tx += .48 * w; t.hx += .22 * w; t.lz -= .35 * w; t.rz -= .35 * w; t.ly += -.35 * w; t.ry += .35 * w; return k < (o.secs || 1.6); },
    point: (k, t, o) => { const side = o.side || 1, a = side > 0 ? 'l' : 'r', w = bump(k, 0, .25) * (1 - bump(k, (o.secs || 2.2) - .4, o.secs || 2.2));
      t[a + 'z'] += .55 * w; t[a + 'y'] += (side > 0 ? -1 : 1) * .95 * w; t.tz += -side * .04 * w; t.hz += side * .08 * w; return k < (o.secs || 2.2); },
    present: (k, t, o) => { const w = bump(k, 0, .3) * (1 - bump(k, (o.secs || 1.6) - .4, o.secs || 1.6)); t.lz += .75 * w; t.rz += .75 * w; t.ly += .3 * w; t.ry -= .3 * w; t.tx -= .1 * w; t.hx -= .12 * w; return k < (o.secs || 1.6); },
    dance: (k, t, o) => {
      const p = k / (o.secs || 2), s = Math.sin(k * 5.4);
      const w = bump(p, 0, .15) * (1 - bump(p, .78, 1));
      t.tz += s * .11 * w; t.hz -= s * .09 * w;
      t.lz += (.43 + s * .19) * w; t.rz += (.43 - s * .19) * w;
      t.cy -= .23 * s * w; t.hx += .05 * (1 - s * s) * w;
      return p < 1;
    },
    fall: (k, t, o) => { const w = Math.sin(Math.min(1, k / (o.secs || 1.2)) * Math.PI); t.tz += .45 * w; t.hz += .25 * w; t.lz += .9 * w; t.rz -= .2 * w; return k < (o.secs || 1.2); },
    nod: (k, t) => { t.hx += Math.sin(Math.min(1, k / .5) * Math.PI * 2) * .18; return k < .5; },
    spin: (k, t, o) => { return k < .01; },
  };
  GEST.jump = (k, t, o) => {
    const p = k / (o.secs || .94);
    const air = bump(p, .12, .38) * (1 - bump(p, .38, .71));
    const land = bump(p, .58, .73) * (1 - bump(p, .73, .98));
    t.py = .135 * air; t.tx += .1 * land; t.hx += .09 * land - .08 * air;
    t.lz += .45 * air; t.rz += .45 * air;
    return p < 1;
  };
  const ctl = {
    act(n, secs) { if ((n === 'barriga' && firma && !lanP?.visible && !btP?.visible) || n === 'jump' || n === 'cheer' || n === 'dance' || n === 'wave' || n === 'bow' || n === 'fall' || n === 'present' || n === 'nod') { C.gest = { n, f: GEST[n], o: { secs, side: n === 'wave' ? (Math.random() < .5 ? 1 : -1) : 1 } }; C.g0 = performance.now() / 1000; } },
    point(side, secs) { C.gest = { n: 'point', f: GEST.point, o: { side, secs } }; C.g0 = performance.now() / 1000; },
    wave(side, secs) { C.gest = { n: 'wave', f: GEST.wave, o: { side, secs } }; C.g0 = performance.now() / 1000; },
    // mirar hacia un punto del mundo (o null): voltea cabeza y un poco el torso
    look(p) { C.look = p ? p.clone() : null; },
    talk(on) { C.talk = on ? 1 : 0; C.frase = 0; },
    // una sílaba: asiente un poquito; «!» abre los brazos; «?» ladea la cabeza
    syl(chr) {
      if (!C.talk) return;
      C.talkT = performance.now() / 1000;
      C.vowel = /[aá]/i.test(chr) ? 1 : /[oóeé]/i.test(chr) ? .74 : .43;
      // Una inclinación por grupo de sílabas. El farol conserva su
      // péndulo y el otro brazo se abre antes de la siguiente pausa.
      const parte=C.frase++%6;
      if(parte===1 || parte===4){
        const lado=parte===1?1:-1;
        ch.hx.v+=.42+.27*C.vowel;
        ch.hy.v+=lado*.33;
        ch.tx.v+=.14;
        if(!C.gest)(lado===1?ch.rz:ch.lz).v+=.75+.67*C.vowel;
      }
    },
    accent(kind) { C.finLinea=performance.now()/1000;C.pregunta=kind==='?';C.exclama=kind==='!';const s = ch; if (kind === '!') { s.lz.v += 4; s.rz.v += 4; s.hx.v -= 1.5; s.py.v += .9; } else if (kind === '?') { s.hz.v += (Math.random() < .5 ? -1 : 1) * 2.2; } else if (kind === '.') { s.hx.v += 1.2; } },
    blink() { C.blinkAt = 0; },
    pop() { ch.ps.x = .02; ch.ps.v = 0; ch.ps.t = 1; ch.pr.x = -Math.PI * 2; ch.pr.v = 0; ch.pr.t = 0; },
    tick, ch, C,
  };
  let espera = 0;
  let anterior=null, ladoCola=1, variante=0;
  let miraAnterior, cambio=-1, direccion=0;
  // ---------- cada cuadro ----------
  function tick() { const now = performance.now() / 1000; let dt = C.last ? Math.min(.05, now - C.last) : 1 / 60; C.last = now; if (dt <= 0) return;
    const t = {}; for (const n in ch) t[n] = 0; t.ps = 1;
    let invita=0;
    // pose base viva: respira, mira alrededor, mueve la cola, brazos sueltos
    t.tx = Math.sin(now * 1.6) * .02; t.tz = Math.sin(now * .9) * .025; t.hx = Math.sin(now * 1.6 - .5) * .03; t.hy = Math.sin(now * .37) * .14; t.hz = Math.sin(now * .53) * .05;
    t.lz = .05 + Math.sin(now * 1.6 + .3) * .04; t.rz = .05 + Math.sin(now * 1.6 + .9) * .04; t.cy = Math.sin(now * 2.1) * .11; t.cz = Math.sin(now * 1.3) * .04;
    if (C.talk) { t.hx += Math.sin(now * 5.3) * .035; t.lz += .12 + Math.sin(now * 2.7) * .08; t.rz += .12 + Math.sin(now * 2.3 + 1) * .08; t.ly -= .15; t.ry += .15; }
    // mirar: cabeza hasta ±0.75 rad, el torso acompaña un tercio
    if (C.look) { g.updateMatrixWorld(); const inv = M.copy(g.matrixWorld).invert(); v3.copy(C.look).applyMatrix4(inv); const yaw = Math.max(-1.1, Math.min(1.1, Math.atan2(v3.x, v3.z))), pit = Math.max(-.35, Math.min(.3, -Math.atan2(v3.y - h * .65, Math.hypot(v3.x, v3.z)) * .5));
      t.hy = yaw * .62; t.ty = yaw * .3; t.hx += pit; }
    // Seguir un nuevo punto del recorrido. Los ojos señalan primero.
    // El hombro ofrece el farol después. La voz conserva la mandíbula.
    let enfoca=0, comparte=0;
    if(firma && expresivo && !C.freeze && C.look && !g.userData.frenteFiesta){
      if(!miraAnterior || miraAnterior.distanceToSquared(C.look)>.09){
        cambio=now;
        direccion=Math.tanh(t.hy*3.4);
      }
      const u=now-cambio;
      enfoca=bump(u,0,.075)-bump(u,.12,.34);
      comparte=bump(u,.29,.57)-bump(u,.82,1.21);
      t.hz-=.086*direccion*comparte;
      t.tx+=.043*comparte;
      if(!C.gest){
        t.lz+=(lanP?.visible ? .19 : .27)*comparte;
        t.ly-=.11*comparte;
      }
      t.cy+=.14*direccion*(bump(u,.17,.49)-bump(u,.54,.99));
      t.hx+=.066*(bump(u,.67,.85)-bump(u,.87,1.17));
    }
    miraAnterior=C.look;
    if (C.gest) { const k = now - C.g0; if (!C.gest.f(k, t, C.gest.o)) C.gest = null; }
    const reto=g.userData.frenteFiesta;
    if (reto && !C.gest && !C.talk && !C.look) {
      // Asiente con el sombrero y saluda sin separar las patas del cuerpo.
      t.hy += 1.47 * reto.mira; t.hx += .16 * reto.pulso;
      t.hz += .09 * reto.risa; t.tx += .05 * reto.pulso;
      t.lz += .38 * reto.atento; t.ly -= .17 * reto.atento;
      t.rz += .13 * reto.atento; t.cy += .16 * reto.risa;
      espera=0;
    } else if (firma && expresivo) {
      // Durante una pausa en el diálogo comprueba su farol. Sin objetos
      // ofrece una pata, mira al jugador y ladea el sombrero. Usar los
      // mismos resortes y topes que la conversación para poder interrumpirlo.
      const libre = (g.userData.escaparate || g.userData.pjHost) && !C.gest && !C.talk && !C.look && !C.freeze;
      espera = libre ? espera + dt : 0;
      if (espera > 1.3) {
        const u = (espera - 1.3) % 7.5;
        if ((espera - 1.3) % 15 >= 7.5) {
          // En la segunda pausa escucha a un lado y contesta con dos
          // asentimientos. Con farol lo mantiene bajo y deja libre la cara.
          const oye = bump(u,0,.46) - bump(u,.72,1.23);
          const asiente = bump(u,.76,1.06) - bump(u,1.06,1.37);
          const eco = bump(u,1.26,1.51) - bump(u,1.51,1.9);
          const abre = bump(u,.91,1.32) - bump(u,1.63,2.17);
          t.hy -= .34 * oye; t.hz -= .15 * oye;
          t.hx += .17 * asiente + .093 * eco - .056 * oye;
          t.ty -= .08 * oye; t.tx += .06 * asiente;
          t.rz += (btP?.visible ? .12 : .34) * abre;
          t.ry += .17 * abre; t.lz += .065 * asiente;
          t.cy += .18 * (asiente - eco);
        } else {
          const mirar = bump(u, 0, .48) - bump(u, .73, 1.21);
          const ofrecer = bump(u, .15, .72) - bump(u, 1.12, 1.66);
          const vuelta = bump(u, .81, 1.18) - bump(u, 1.32, 1.7);
          t.hy += .38 * mirar; t.hx += .21 * mirar - .06 * vuelta;
          t.hz += .12 * vuelta; t.ty += .06 * mirar;
          // Si continúa leyendo, Tanuki comprueba el farol y después
          // ofrece su luz. La vista vuelve al jugador antes que el sombrero.
          if(g.userData.pjHost && lanP?.visible){
            invita=bump(u,.68,.99)-bump(u,1.21,1.75);
            t.hy-=.37*invita;
            t.hz-=.18*invita;
            t.hx-=.16*invita;
            t.tx+=.1*invita;
            t.cy-=.2*invita;
            t.lz+=.2*invita;
          }
          t.lz += (lanP?.visible ? .31 : .41) * ofrecer;
          t.ly -= .34 * ofrecer; t.rz += .08 * mirar;
        }
      }
      // Contrapeso con retraso. El sombrero sigue unido a la cabeza,
      // las patas al suelo y el farol sigue colgando del mismo punto.
      const alza = Math.max(0, t.lz, t.rz);
      const giro = Math.tanh(ch.hy.v * .42 + ch.ty.v * .75);
      const golpe = Math.tanh(ch.py.v * 1.8);
      t.cy += -.21 * giro + .12 * (ch.rz.x - ch.lz.x);
      t.cx = .06 + .043 * Math.sin(now * 2.5) + .12 * alza - .085 * golpe;
      t.cz += .045 * giro;
      // Tras saludar, la cola devuelve el gesto con un retardo propio.
      // Una caída recoge la cola. La fuerza de cada réplica cambia sin
      // consumir el azar del tablero ni flexionar el sombrero del anfitrión.
      if (C.gest && C.gest!==anterior) {
        ladoCola=-ladoCola;
        variante=(variante+1)%3;
      }
      anterior=C.gest;
      if (C.gest) {
        const u=(now-C.g0)*(.87+.12*variante);
        const oye=bump(u,.05,.21)-bump(u,.24,.53);
        const devuelve=bump(u,.27,.56)-bump(u,.59,.95);
        const cae=C.gest.n==='fall';
        const fiesta=C.gest.n==='cheer'||C.gest.n==='dance'||C.gest.n==='barriga';
        const lado=C.gest.n==='wave'||C.gest.n==='point' ? C.gest.o.side : ladoCola;
        t.cy=cae?t.cy*.23:t.cy+lado*(fiesta?.235:.146)*(oye-.79*devuelve);
        t.cx+=cae?-.091*devuelve:fiesta?.106*devuelve:.05*oye;
        t.cz+=lado*.06*(oye-devuelve);
      } else if(C.talk){
        t.cy+=.046*(bump(now-C.talkT,0,.084)-bump(now-C.talkT,.085,.26));
      }
      const ofrece = C.gest?.n === 'point' || C.gest?.n === 'present';
      if (ofrece) {
        t.tx += .067 * alza;
        t.hz += .084 * (t.lz - t.rz);
      }
      // Dejar una pregunta en el aire y esperar la respuesta del
      // jugador. La mirada vuelve antes que el sombrero y el brazo.
      if(C.finLinea && now-C.finLinea<.9 && !C.gest && !C.look && !C.freeze){
        const u=now-C.finLinea;
        const mira=bump(u,0,.23)-bump(u,.44,.83);
        const venia=bump(u,.29,.49)-bump(u,.51,.89);
        t.hz+=(C.pregunta ? .21 : -.072)*mira;
        t.hx+=.13*venia-.083*mira;
        t.tx+=.082*venia;
        t.rz+=(btP?.visible ? .105 : .29)*mira;
        t.ry+=.13*venia;
        t.cy+=.16*(mira-venia);
      }
      // La mano libre acompaña el acento de la voz, sin girar los dedos.
      if (C.talk && !C.gest) {
        const pulso = Math.max(0, 1 - (now - C.talkT) / .21);
        t.rz += .109 * pulso;
        t.ry += .082 * pulso;
      }
    }
    // Los ojos buscan al interlocutor antes de que se incline el sombrero.
    // Una pregunta deja una pequeña sonrisa. La sílaba tiene prioridad.
    const mira=U.uKSigue.value;
    const fin=now-C.finLinea;
    const duda=firma && expresivo && C.pregunta && fin>=0 && fin<.84 &&
      !C.talk && !C.look && !C.gest && !C.freeze && !reto ?
      bump(fin,.08,.26)-bump(fin,.43,.82) : 0;
    if(firma && expresivo && !C.freeze){
      const ojo=1-Math.exp(-dt*21);
      const a=U.uKMatiz.value, n=C.gest?.n, u=now-C.g0;
      const abre=n ? bump(u,0,.14)-bump(u,.20,.37) : 0;
      const eco=n ? bump(u,.13,.32)-bump(u,.59,1.05) : 0;
      const alegre=n==='wave'||n==='cheer'||n==='jump'||n==='dance'||n==='barriga';
      const muestra=n==='point'||n==='present';
      const caida=n==='fall', saludo=n==='bow'||n==='nod';
      const voz=C.talk ? 1-bump(now-C.talkT,0,.22) : 0;
      // Pregunta, afirmación y exclamación se leen incluso sin sonido.
      // Las dos primeras buscan al jugador y recogen el párpado al asentir.
      // La alegría queda un poco más en los pómulos tras el acento final.
      const remate=C.finLinea && fin>=0 && !C.talk && !C.look && !C.gest && !reto ?
        bump(fin,.015,.18)-bump(fin,.34,.65) : 0;
      const alegria=C.exclama ? remate : 0;
      const asiente=!C.exclama && !C.pregunta ? remate : 0;
      const calidez=alegre ? .87*eco : .31*comparte+.47*duda+.31*invita+.21*voz+.32*(reto?.risa||0)+.60*alegria;
      a.x+=((caida?-.08:.093)*abre+.068*duda+.04*voz+.09*alegria-a.x)*ojo;
      a.y+=(calidez-a.y)*(1-Math.exp(-dt*(calidez>a.y?8:4)));
      a.z+=((caida?.16:saludo?.12:alegre?.061:0)*eco+.22*asiente+.08*alegria-a.z)*ojo;
      const busca=.136*direccion*enfoca+(muestra ? .082*(C.gest.o.side||1)*abre : 0);
      const x=Math.max(-.162,Math.min(.162,.44*t.hy+.071*duda-.12*invita+busca));
      const y=Math.max(-.135,Math.min(.135,-.4*t.hx+.067*duda+.102*alegria-.067*asiente+(alegre?.063*abre:caida?-.08*eco:0)));
      mira.x+=(x-mira.x)*ojo;
      mira.y+=(y-mira.y)*ojo;
      mira.z+=((.89+.1*duda)-mira.z)*ojo;
      t.hz+=.063*duda;
      t.hy+=.094*duda;
      t.ry+=.17*duda;
    }
    t.lz = Math.min(t.lz, ARM_UP); t.rz = Math.min(t.rz, ARM_UP); // la cabeza es grande: más arriba, las manos se meten en ella
    if (!C.freeze) for (const n in ch) { ch[n].t = t[n]; stepS(ch[n], dt); }
    ['lz', 'rz'].forEach(n => { const s = ch[n]; if (s.x > ARM_UP + .08) { s.x = ARM_UP + .08; if (s.v > 0) s.v = 0; } });
    const c = ch; rotAt(B.tor, J.hip, c.tx.x, c.ty.x, c.tz.x);
    B.head.copy(B.tor).multiply(rotAt(M, J.neck, c.hx.x, c.hy.x, c.hz.x));
    B.aL.copy(B.tor).multiply(rotAt(M, J.shL, c.lx.x, c.ly.x, c.lz.x)); B.aR.copy(B.tor).multiply(rotAt(M, J.shR, c.rx.x, c.ry.x, -c.rz.x));
    B.tail.copy(B.tor).multiply(rotAt(M, J.tail, c.cx.x, c.cy.x, c.cz.x));
    const UB = U.uKB.value; UB[0].identity(); toMesh(UB[1], B.tor); toMesh(UB[2], B.head); toMesh(UB[3], B.aL); toMesh(UB[4], B.aR); toMesh(UB[5], B.tail);
    // farol: se mece como péndulo según cómo se mueve el brazo
    swing.lx.t = .042 * (c.ly.v - c.tx.v) + .025 * Math.sin(now * 2.6);
    swing.lz.t = .065 * c.lz.v; stepS(swing.lx, dt); stepS(swing.lz, dt);
    propM(lanP, 0, B.aL, swing); propM(btP, 1, B.aR);
    // raíz rígida: salto, giro de aparición, escala con rebote (sin deformar)
    body.position.y = Math.max(0, c.py.x) * h; body.rotation.set(0, c.pr.x, 0); body.scale.setScalar(Math.max(.01, c.ps.x));
    ajustarTraje?.(dt);
    // Ataque dentro de la nota de 55–85 ms y retorno amortiguado al sonreír.
    const age = now - C.talkT;
    const nota = bump(age, 0, .024) * (1 - bump(age, .031, .079));
    const nivel=C.talk ? K.VOZ?.bocaTanuki?.() : null;
    const jaw = C.talk ? 1 - (nivel==null ? nota*C.vowel*.82 : nivel) : .49*duda+.33*invita;
    U.uKJaw.value += (jaw - U.uKJaw.value) * (1 - Math.exp(-dt * (C.talk ? 63 : 22)));
    if (!C.talk && U.uKJaw.value < .001) U.uKJaw.value = 0;
    // parpadeo (a veces doble)
    if (now > C.blinkAt) { C.blink = now; C.blinkAt = now + (Math.random() < .2 ? .28 : rnd(2.2, 4.8)); }
    const bk = now - C.blink; U.uKBl.value = C.blinkV != null ? C.blinkV : Math.max(U.uKMatiz.value.z, bump(bk, 0, .07) - bump(bk, .115, .235)); }
  let ajustarTraje;
  g.userData.vestirTanuki=(pin,local,cabeza)=>{
    pin.matrixAutoUpdate=false;body.add(pin);
    ajustarTraje=dt=>{
      pin.matrix.makeScale(h,h,h).multiply(cabeza?B.head:B.tor).multiply(local);
      pin.updateWorldMatrix(true,false);
      g.userData.ondularTela?.(dt,0);
    };
    ajustarTraje(0);
  };
  g.userData.rig = ctl; g.userData.soft = null;
  g.userData.act = (n, secs) => ctl.act(n, secs);
  const FW = new TH.Vector3(); main.onBeforeRender = (r0, s0, cam) => { tick(); // frente de la cara en la vista (párpado liso)
    if (cam && !cam.isOrthographicCamera && (U.uKBl.value > .01 || U.uKJaw.value > .001)) { body.updateMatrixWorld(); FW.set(0, 0, 1).transformDirection(B.head).transformDirection(body.matrixWorld).transformDirection(cam.matrixWorldInverse); U.uKFw.value.copy(FW); } }; m.traverse(o => { if (o.isMesh && o !== main) o.onBeforeRender = () => { }; });
  return ctl; };

// ---------- «¡dorón!»: hoja que cae girando, humo de caricatura y anillo ----------
const leafTex = () => R._lt || (R._lt = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c = cv.getContext('2d');
  const gr = c.createLinearGradient(0, 0, 128, 256); gr.addColorStop(0, '#9ad34a'); gr.addColorStop(.6, '#4f9a2e'); gr.addColorStop(1, '#2f6e1f'); c.fillStyle = gr;
  c.beginPath(); c.moveTo(64, 6); c.bezierCurveTo(128, 60, 122, 190, 64, 236); c.bezierCurveTo(6, 190, 0, 60, 64, 6); c.fill();
  c.strokeStyle = 'rgba(230,255,190,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(64, 20); c.lineTo(64, 250); c.stroke(); c.lineWidth = 2;
  for (let k = 0; k < 6; k++) { const y = 50 + k * 30; c.beginPath(); c.moveTo(64, y); c.quadraticCurveTo(84, y - 8, 104 - k * 3, y - 22); c.moveTo(64, y); c.quadraticCurveTo(44, y - 8, 24 + k * 3, y - 22); c.stroke(); }
  c.fillStyle = '#6b4a24'; c.fillRect(61, 230, 6, 24); const t = new (T().CanvasTexture)(cv); t.colorSpace = 'srgb'; return t; })());
const puffTex = () => R._pt || (R._pt = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  const blob = (x, y, r, a) => { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.7, `rgba(236,232,245,${a})`); g.addColorStop(1, 'rgba(210,205,225,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  [[128, 140, 84], [86, 120, 60], [170, 118, 62], [120, 92, 58], [150, 170, 56], [96, 168, 50]].forEach(([x, y, r]) => blob(x, y, r, .95));
  const t = new (T().CanvasTexture)(cv); t.colorSpace = 'srgb'; return t; })());
R.leaf = (st, from, to, ms = 520) => { const TH = T(); const lf = new TH.Mesh(new TH.PlaneGeometry(.7, 1.4), new TH.MeshStandardMaterial({ map: leafTex(), transparent: true, alphaTest: .4, side: TH.DoubleSide, roughness: .6 }));
  lf.position.copy(from); st.s.add(lf);
  return st.tween(ms, (k) => { lf.position.lerpVectors(from, to, k); lf.position.x += Math.sin(k * 9) * .5 * (1 - k); lf.rotation.set(Math.sin(k * 7) * .8, k * 9, Math.cos(k * 6) * .7); }).then(() => { st.s.remove(lf); lf.geometry.dispose(); lf.material.dispose(); }); };
R.puff = (st, at, size = 1) => { const TH = T(); const n = 11, parts = [];
  for (let k = 0; k < n; k++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 1 })); const a = k / n * Math.PI * 2 + rnd(-.2, .2), r = rnd(.5, 1.1) * size;
    sp.position.copy(at).add(new TH.Vector3(Math.cos(a) * .2, rnd(.1, .9) * size, Math.sin(a) * .2)); sp.scale.setScalar(.2); sp.material.rotation = rnd(0, 6); st.s.add(sp); parts.push([sp, new TH.Vector3(Math.cos(a) * r, rnd(.1, .6) * size, Math.sin(a) * r), rnd(1.1, 1.7) * size]); }
  const ring = new TH.Mesh(new TH.RingGeometry(.5, .62, 48), new TH.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: .9, depthWrite: false, side: TH.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.copy(at).add(new TH.Vector3(0, .05, 0)); st.s.add(ring);
  const fl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xfff1b0, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); fl.position.copy(at).add(new TH.Vector3(0, .9 * size, 0)); st.s.add(fl);
  return st.tween(720, (k) => { const o = 1 - k; parts.forEach(([sp, v, s]) => { sp.position.addScaledVector(v, .022 * o); sp.scale.setScalar(.25 + s * Math.sqrt(k)); sp.material.opacity = k < .55 ? 1 : 1 - (k - .55) / .45; sp.material.rotation += .01; });
    ring.scale.setScalar(.4 + k * 3.2 * size); ring.material.opacity = .9 * (1 - k); fl.scale.setScalar(3.2 * size * Math.sin(Math.min(1, k * 2.2) * Math.PI)); fl.material.opacity = 1 - k; })
    .then(() => { parts.forEach(([sp]) => { st.s.remove(sp); sp.material.dispose(); }); st.s.remove(ring); ring.geometry.dispose(); ring.material.dispose(); st.s.remove(fl); fl.material.dispose(); }); };
// sonido «¡dorón!»: soplido + campanita
R.sfx = (kind) => { try { const ac = K.ac || (K.ac = new (window.AudioContext || window.webkitAudioContext)()); const t0 = ac.currentTime, o = ac.destination;
  const nb = ac.createBuffer(1, ac.sampleRate * .45, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const ns = ac.createBufferSource(); ns.buffer = nb; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(kind === 'out' ? 600 : 1800, t0); bp.frequency.exponentialRampToValueAtTime(kind === 'out' ? 1800 : 500, t0 + .4); bp.Q.value = .9;
  const gn = ac.createGain(); gn.gain.value = .22; ns.connect(bp); bp.connect(gn); gn.connect(o); ns.start(t0);
  (kind === 'out' ? [1568, 1175] : [1175, 1568, 2093]).forEach((f, k) => { const os = ac.createOscillator(), g = ac.createGain(); os.type = 'sine'; os.frequency.value = f; g.gain.setValueAtTime(0, t0 + .12 + k * .07); g.gain.linearRampToValueAtTime(.07, t0 + .13 + k * .07); g.gain.exponentialRampToValueAtTime(.001, t0 + .6 + k * .07); os.connect(g); g.connect(o); os.start(t0 + .12 + k * .07); os.stop(t0 + .7 + k * .07); }); } catch (e) { } };
})();
