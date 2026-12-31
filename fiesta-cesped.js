// Kotodama: césped de alfombra en todos los tableros de la Fiesta (pedido de Mario 2026-12-20 con una foto de un juego de plataformas:
// «mira el césped, diferentes colores, diferentes texturas, flores diferentes de diferente color, las sombras»).
// Hace, en cualquier tablero y sin tocar su código:
//  1) manchas de color en el pasto (verde hondo, verde amarillo, verde azulado) que cambian con el lugar, no un verde plano;
//  2) pasto afelpado de verdad: capas («shells») que forman hebritas, oscuras en la raíz y claras en la punta, que se mecen;
//  3) sombra de contacto suave junto a caminos, casas, árboles y piedras (sale de un mapa visto desde abajo);
//  4) flores de pétalos en matas (rosa, blanca con centro lila, naranja, amarilla, lila) en vez de bolitas.
// Se llama desde open() de fiesta.js tras armar el tablero (G.FZ_CESPED(st, S)). localStorage.kFzCesped='0' lo apaga;
// localStorage.kFzCapas = número de capas (por defecto 8). Si el aparato va lento quita capas solo.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const off = () => { try { return localStorage.kFzCesped === '0'; } catch (e) { return false; } };
// lo mismo en JS (colores lineales): verde o verde amarillo (otoño), no blanco, gris, arena ni tierra
const isG = (r, g, b) => { const k = Math.max(g, .02); return (g - b) / k > .25 && (g - r) / k > -.1; };
// color de una malla para las pruebas en JS: color del material por el promedio de su textura (suelos con textura de pasto)
const AVG = new WeakMap();
const baseCol = (m) => { const TH = T(), c = (m.color || new TH.Color(1, 1, 1)).clone(); const tx = m.map, im = tx && tx.image; if (!im) return c;
  if (!AVG.has(tx)) { let a = null; try { const cv = document.createElement('canvas'); cv.width = cv.height = 16; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4, L = (v) => { v /= 255 * n; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; a = [L(r), L(g), L(b)]; } catch (e) {} AVG.set(tx, a); }
  const a = AVG.get(tx); if (a) { c.r *= a[0]; c.g *= a[1]; c.b *= a[2]; } return c; };
const U = { t: { value: 0 } };

// El viento ya aparta las matas al contacto. Su estela sigue los pies del
// jugador del turno y se recoge tras su paso. Un solo uniforme para todo el
// jardín. No arrastrar el movimiento a otra escena ni al teletransportarse.
const pisada = (st, S, M) => {
  const paso = new Float32Array(4);
  M.paso = { value: paso };
  try { if (localStorage.kFzReact === '0') return; } catch (e) {}
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
  const tabla = st.s;
  let previo = null, x = 0, z = 0;
  st.upd.push((t, dt) => {
    const o = S.pl?.[S.cur]?.obj;
    if (!o || !o.visible || o.parent !== tabla || st.s !== tabla || G.FZ_CURM ||
        o.userData.flyer || o.userData.ride || !(dt > 0) || dt > .2) {
      previo = null; paso[3] = 0; return;
    }
    const p = o.position, d = Math.hypot(p.x - x, p.z - z);
    x = p.x; z = p.z;
    if (o !== previo || d > 1.4 || Math.abs(p.y - paso[1]) > 1.2) {
      previo = o; paso[0] = x; paso[1] = p.y; paso[2] = z; paso[3] = 0; return;
    }
    const k = 1 - Math.exp(-dt * 8);
    paso[0] += (x - paso[0]) * k; paso[1] = p.y; paso[2] += (z - paso[2]) * k;
    const fuerza = Math.min(1, d / (dt * 3));
    paso[3] += (fuerza - paso[3]) * (1 - Math.exp(-dt * (fuerza > paso[3] ? 15 : 5)));
    if (paso[3] < .005) paso[3] = 0;
  });
};
const PASO = `
uniform vec4 uCspPaso;
vec2 cspAbrir(vec3 base){
  if (uCspPaso.w <= 0.) return vec2(0.);
  vec3 r = base - uCspPaso.xyz;
  float fuerza = (1. - smoothstep(.12, 2.89, dot(r.xz, r.xz)))
               * (1. - smoothstep(.46, .96, abs(r.y)));
  return r.xz * (fuerza * uCspPaso.w);
}
`;

// ---------- ruido y color compartidos (sombreador) ----------
const prado = localStorage.kFzPrado !== '0';
const jardin = localStorage.kFzJardin !== '0';
const sinBrisa = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const brisa = jardin && localStorage.kFzAire !== '0' && !sinBrisa;
const NOISE = `
float cspH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float cspN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(cspH(i), cspH(i + vec2(1., 0.)), f.x), mix(cspH(i + vec2(0., 1.)), cspH(i + vec2(1., 1.)), f.x), f.y); }
// tinte del pasto según el lugar: verde hondo ↔ verde amarillo soleado, manchas de trébol verde azulado y matitas claras
vec3 cspTint(vec2 p){ float a = cspN(p * .055) * .55 + cspN(p * .17 + 3.7) * .45; float c = cspN(p * .11 - 9.1); float b = cspN(p * .6 + 1.3);
  vec3 t = mix(vec3(.36, .73, 1.18), vec3(1.08, 1.14, .58), smoothstep(.32, .77, a));
  t = mix(t, vec3(.48, .92, 1.13), smoothstep(.64, .86, c) * .8);
  // Las matas más húmedas conservan un verde frío en las hondonadas.
  return t * mix(vec3(.61, .79, 1.08), vec3(1.16, 1.16, .87), b); }
// cuánto es pasto: verde y mirando hacia arriba
float cspGreen(vec3 c, float ny){ float g = max(c.g, .02); return smoothstep(.2, .3, (c.g - c.b) / g) * smoothstep(-.17, .18, (c.g - c.r) / g) * smoothstep(.5, .78, ny); }
`;
const MASKU = `uniform sampler2D uCsM; uniform vec4 uCsB;`;
const muv = 'clamp((vWpC.xz - uCsB.xy) / uCsB.zw, 0., 1.)';

// ---------- mapa visto desde abajo: qué tapa el suelo (caminos, casillas, casas, troncos) y sombra de contacto ----------
const N = 1024;
const maskMats = (B, Y) => { const TH = T();
  const vs = `uniform vec4 uB; uniform vec2 uY; varying float vY; varying vec2 vUv;
    void main(){ vec4 p = vec4(position, 1.);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
      vec4 w = modelMatrix * p; vY = w.y; vec2 c = (w.xz - uB.xy) / uB.zw; vUv = c; gl_Position = vec4(c * 2. - 1., clamp((w.y - uY.x) / uY.y, 0., 1.) * 2. - 1., 1.); }`;
  const enc = `float v = clamp((vY - uY.x) / uY.y, 0., .9999) * 255.; gl_FragColor = vec4(floor(v) / 255., fract(v), 0., 1.);`;
  const u = () => ({ uB: { value: new TH.Vector3() }, uY: { value: new TH.Vector2(Y.y0, Y.r) }, uG: { value: null } });
  const g = new TH.ShaderMaterial({ side: TH.DoubleSide, uniforms: u(), vertexShader: vs, fragmentShader: `uniform vec2 uY; varying float vY; varying vec2 vUv; void main(){ ${enc} }` });
  const o = new TH.ShaderMaterial({ side: TH.DoubleSide, uniforms: u(), vertexShader: vs, fragmentShader: `uniform vec2 uY; uniform sampler2D uG; varying float vY; varying vec2 vUv;
    void main(){ vec4 gg = texture2D(uG, vUv); float gy = uY.x + (gg.r * 255. + gg.g) / 255. * uY.y; if (gg.r > .999) gy = -1e4;
      if (vY < gy - .04 || vY > gy + 1.6) discard; ${enc} }` });
  [g, o].forEach(m => { m.uniforms.uB.value = { x: B.x, y: B.y, z: B.z, w: B.w, isVector4: true }; });
  return { g, o };
};
const dec = (b, i, Y) => b[i] >= 255 && b[i + 1] >= 255 ? null : Y.y0 + (b[i] + b[i + 1] / 255) / 255 * Y.r;

const buildMask = (st, S, grounds, B, Y) => { const TH = T(), r = st.r, s = st.s;
  const { g: mg, o: mo } = maskMats(B, Y);
  // uB como vec4 de verdad (el bundle no exporta Vector4): objeto con isVector4 basta para el cargador de uniformes
  const mk = () => new TH.WebGLRenderTarget(N, N, { minFilter: 1003, magFilter: 1003, depthBuffer: true });
  const rtG = mk(), rtO = mk();
  const hide = [], vis = (o, v) => { if (o.visible !== v) { hide.push([o, o.visible]); o.visible = v; } };
  const gset = new Set(grounds);
  const bg = s.background, fog = s.fog, ov = s.overrideMaterial, rt0 = r.getRenderTarget(), cc = new TH.Color(); r.getClearColor(cc); const ca = r.getClearAlpha(), sm = r.shadowMap.autoUpdate;
  const big = (o) => { const gq = o.geometry; if (!gq) return false; if (!gq.boundingBox) gq.computeBoundingBox(); const bb = gq.boundingBox; return bb && (bb.max.x - bb.min.x > 120 || bb.max.z - bb.min.z > 120); };
  const fc = []; s.traverse(o => { if (o.frustumCulled) { fc.push(o); o.frustumCulled = false; } });
  try { s.background = null; s.fog = null; r.shadowMap.autoUpdate = false; r.setClearColor(0xffffff, 1);
    // pase 1: solo el suelo
    s.traverse(o => { if (o === s) return; if (o.isMesh || o.isPoints || o.isLine || o.isSprite) vis(o, gset.has(o)); });
    s.overrideMaterial = mg; r.setRenderTarget(rtG); r.clear(); r.render(s, st.cam);
    hide.forEach(([o, v]) => { o.visible = v; }); hide.length = 0;
    // pase 2: todo lo demás que esté a ras del suelo (lo más bajo, visto desde abajo; lo enterrado o alto no cuenta)
    s.traverse(o => { if (o === s) return; if (o.isPoints || o.isLine || o.isSprite) { vis(o, false); return; } if (!o.isMesh) return; const m = o.material;
      if (gset.has(o) || o.userData.csp || (m && (m.isShaderMaterial || m.transparent || Array.isArray(m))) || big(o) || o.isSkinnedMesh) vis(o, false);
      else if (o.isInstancedMesh && o.geometry) { const gq = o.geometry, ck = o.material && o.material.customProgramCacheKey ? String(o.material.customProgramCacheKey()) : ''; if (/wind/.test(ck) || gq.type === 'IcosahedronGeometry' || (gq.attributes.position && gq.attributes.position.count <= 15)) vis(o, false); } }); /* pasto, matas y flores (las que se mecen con el viento) no tapan; escalones y piedras instanciados sí */
    mo.uniforms.uG.value = rtG.texture; s.overrideMaterial = mo; r.setRenderTarget(rtO); r.clear(); r.render(s, st.cam);
  } finally { hide.forEach(([o, v]) => { o.visible = v; }); fc.forEach(o => { o.frustumCulled = true; }); s.overrideMaterial = ov; s.background = bg; s.fog = fog; r.setRenderTarget(rt0); r.setClearColor(cc, ca); r.shadowMap.autoUpdate = sm; }
  const bG = new Uint8Array(N * N * 4), bO = new Uint8Array(N * N * 4);
  r.readRenderTargetPixels(rtG, 0, 0, N, N, bG); r.readRenderTargetPixels(rtO, 0, 0, N, N, bO);
  rtG.dispose(); rtO.dispose(); mg.dispose(); mo.dispose();
  // tapa = algo a ras del suelo (camino, casilla, piedra, base de casa): ahí no sale pasto ni flor
  // ao = algo cerca y bajito (tronco, muro, borde del camino): sombra de contacto
  const cov = new Float32Array(N * N), ao = new Float32Array(N * N), gy = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) { const a = dec(bG, i * 4, Y); if (a == null) { gy[i] = -1e4; continue; } gy[i] = a; const b = dec(bO, i * 4, Y); if (b == null) continue; const d = b - a; if (d < .32) cov[i] = 1; if (d < 1.4) ao[i] = 1; }
  // Reutilizar el búfer de lectura ya decodificado. Mantener cov intacto
  // para que el sorteo de flores siga dando las mismas posiciones.
  const via = new Float32Array(bO.buffer);
  via.fill(0);
  if (prado) cubrirSenderos(S, B, gy, via, ao);
  // desenfoque en caja (dos pasadas por eje) para la sombra de contacto, radio ~0.8 unidades
  // mismas sumas de siempre, recorridas por filas también en vertical y solo donde hay algo que desenfocar
  const blur = (A, R) => { const tmp = new Float32Array(N * N), W = 2 * R + 1, acc = new Float64Array(N); let y0 = 0, y1 = N - 1; while (y0 < N && A.indexOf(1, y0 * N) >= (y0 + 1) * N) y0++; if (A.indexOf(1) < 0) return; y1 = Math.floor(A.lastIndexOf(1) / N);
    for (let pass = 0; pass < 2; pass++) {
      for (let y = y0; y <= y1; y++) { const row = y * N; let s = 0; for (let x = row; x < row + R; x++) s += A[x]; const fin = row + N, a = row + R + 1, b = fin - R;
        for (let x = row; x < a; x++) { s += A[x + R]; tmp[x] = s / W; } for (let x = a; x < b; x++) { s += A[x + R]; s -= A[x - R - 1]; tmp[x] = s / W; } for (let x = b; x < fin; x++) { s -= A[x - R - 1]; tmp[x] = s / W; } }
      const v0 = Math.max(0, y0 - R), v1 = Math.min(N - 1, y1 + R); acc.fill(0); for (let y = y0; y < v0 + R; y++) { const q = y * N; for (let x = 0; x < N; x++) acc[x] += tmp[q + x]; }
      for (let y = v0; y <= v1; y++) { const q = y * N, m = y + R <= y1 ? (y + R) * N : -1, k = y - R - 1 >= y0 ? (y - R - 1) * N : -1;
        if (m >= 0 && k >= 0) for (let x = 0; x < N; x++) { let s = acc[x] + tmp[m + x]; s -= tmp[k + x]; acc[x] = s; A[q + x] = s / W; }
        else if (m >= 0) for (let x = 0; x < N; x++) A[q + x] = (acc[x] += tmp[m + x]) / W; else if (k >= 0) for (let x = 0; x < N; x++) A[q + x] = (acc[x] -= tmp[k + x]) / W; else for (let x = 0; x < N; x++) A[q + x] = acc[x] / W; }
      y0 = v0; y1 = v1; } };
  const R = Math.max(2, Math.round(.55 / (B.z / N)));
  blur(ao, R);
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d'), im = cx.createImageData(N, N);
  // el lienzo va de arriba hacia abajo; la textura con flipY lo pone igual que el mapa (fila 0 = z mínima)
  const px = im.data; new Uint32Array(px.buffer).fill(0xff000000); // negro opaco; solo se escribe donde hay camino o sombra
  for (let y = 0; y < N; y++) for (let i = y * N, j = (N - 1 - y) * N * 4, fin = i + N; i < fin; i++, j += 4) { const a = ao[i], c = cov[i], v = via[i]; if (c !== 0 || v !== 0) px[j] = (c > v ? c : v) * 255; if (a !== 0) px[j + 1] = Math.min(255, a * 255 * 1.25); }
  cx.putImageData(im, 0, 0);
  const tx = new TH.CanvasTexture(cv); tx.generateMipmaps = false; tx.minFilter = tx.magFilter = 1006; tx.wrapS = tx.wrapT = 1001; tx.needsUpdate = true;
  return { tx, cov, gy, at: (x, z) => { const u = Math.floor((x - B.x) / B.z * N), v = Math.floor((z - B.y) / B.w * N); if (u < 0 || v < 0 || u >= N || v >= N) return -1; return v * N + u; } };
};

// ---------- parche del suelo: manchas de color, raíz oscura bajo el pelo y sombra de contacto ----------
const groundPatch = (mesh, M) => { const m0 = mesh.material, m = m0.clone(); const prev = m0.onBeforeCompile, pk = m0.customProgramCacheKey ? m0.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => { try { prev && prev.call(m, sh, r); } catch (e) {} sh.uniforms.uCsM = { value: M.tx }; sh.uniforms.uCsB = { value: M.B4 };
    sh.vertexShader = 'varying vec3 vWpC;\nvarying float vNyC;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      vWpC = (modelMatrix * vec4(transformed, 1.)).xyz; vNyC = normalize(mat3(modelMatrix) * objectNormal).y;`);
    sh.fragmentShader = 'varying vec3 vWpC;\nvarying float vNyC;\n' + MASKU + NOISE + 'uniform float uCsL;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float gm = cspGreen(diffuseColor.rgb, vNyC); vec4 mk = texture2D(uCsM, ${muv}); float far = smoothstep(12., 40., distance(vWpC, cameraPosition));
        vec3 tn = cspTint(vWpC.xz); vec3 gc = diffuseColor.rgb * tn * mix(.65, .89, far) * mix(1., .67, mk.g) * (1. - .44 * mk.b);
        diffuseColor.rgb = mix(diffuseColor.rgb * mix(1., .8, mk.g * smoothstep(.2, .7, vNyC)), gc, gm); }`);
    sh.uniforms.uCsL = { value: 1 }; };
  // El uniforme se enlaza en onBeforeCompile. Stage rastrea las propiedades
  // directas del material para liberar su textura al abandonar el tablero.
  m.kPrado = M.tx;
  m.customProgramCacheKey = () => 'csp-g|' + pk; mesh.material = m; mesh.userData.cspG = 1; };

// Altura y reflejo de la hierba corta. Una textura repetible por tablero
// elimina el patrón de puntos de las capas vistas a ras del suelo.
// Rojo = altura, verde = matiz, azul = luz del filo.
const fibras = () => {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const g = cv.getContext('2d');
  if (!g) return null;
  let seed = 431;
  const azar = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  g.fillStyle = '#483a24'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const x = 256 * azar(), y = 256 * azar();
    const t = Math.sin(x * Math.PI / 64) * .88 + Math.cos(y * Math.PI / 128) * .74;
    const a = t + (azar() - .5) * 1.34;
    const h = 8 + azar() * 11, w = 1 + azar() * 1.72, d = (azar() - .5) * 7;
    const alto = Math.floor(123 + 132 * azar()), tono = Math.floor(78 + 133 * azar());
    for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) {
      if (x+dx < -23 || x+dx > 279 || y+dy < -23 || y+dy > 279) continue;
      g.save(); g.translate(x+dx, y+dy); g.rotate(a);
      const v = g.createLinearGradient(0, 0, 0, h);
      v.addColorStop(0, '#584411');
      v.addColorStop(.6, 'rgb(' + alto + ',' + tono + ',112)');
      v.addColorStop(1, 'rgb(' + alto + ',' + tono + ',250)');
      g.fillStyle = v; g.beginPath(); g.moveTo(-w, 0);
      g.quadraticCurveTo(-w, h*.68, d, h);
      g.quadraticCurveTo(w*1.1, h*.43, w, 0);
      g.fill(); g.restore();
    }
  }
  const tx = new (T().CanvasTexture)(cv);
  tx.wrapS = tx.wrapT = 1000;
  return tx;
};

// ---------- pelo del pasto: capas instanciadas sobre el mismo suelo (una llamada por malla) ----------
const shells = (st, mesh, M, L, H) => { const TH = T(); const g0 = mesh.geometry;
  // solo los triángulos de pasto (verdes y mirando arriba): misma memoria de vértices, índice propio
  const p = g0.attributes.position, c = g0.attributes.color, nr = g0.attributes.normal, ix = g0.index, mc = baseCol(mesh.material), nT = (ix ? ix.count : p.count) / 3, keep = [];
  mesh.updateMatrixWorld(true); const E = mesh.matrixWorld.elements; const ok = (v) => { const wx = E[1] * nr.getX(v) + E[5] * nr.getY(v) + E[9] * nr.getZ(v), wl = Math.hypot(E[0] * nr.getX(v) + E[4] * nr.getY(v) + E[8] * nr.getZ(v), wx, E[2] * nr.getX(v) + E[6] * nr.getY(v) + E[10] * nr.getZ(v)) || 1; if (wx / wl < .45) return false; const r = (c ? c.getX(v) : 1) * mc.r, gg = (c ? c.getY(v) : 1) * mc.g, b = (c ? c.getZ(v) : 1) * mc.b; return isG(r, gg, b); };
  for (let t = 0; t < nT; t++) { const a = ix ? ix.getX(t * 3) : t * 3, b = ix ? ix.getX(t * 3 + 1) : t * 3 + 1, d = ix ? ix.getX(t * 3 + 2) : t * 3 + 2; if (ok(a) || ok(b) || ok(d)) keep.push(a, b, d); }
  if (keep.length < 30) return null;
  const g = new TH.BufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(keep);
  const m = new TH.MeshStandardMaterial({ vertexColors: !!mesh.material.vertexColors, color: mesh.material.color ? mesh.material.color.clone() : 0xffffff, map: mesh.material.map || null, roughness: 1, metalness: 0 });
  if (M.fibras) m.kFibras = M.fibras; // Stage libera la textura al cerrar el tablero.
  const ola = st.s.userData?.festival?.viento || {value:new Float32Array(4)};
  m.onBeforeCompile = (sh) => { sh.uniforms.uCsM = { value: M.tx }; sh.uniforms.uCsB = { value: M.B4 }; sh.uniforms.uT = U.t; sh.uniforms.uL = M.L; sh.uniforms.uH = { value: H };
    const VAR = 'varying vec3 vWpC;\nvarying float vNyC;\nvarying float vLay;\nvarying vec3 vTn;\nvarying vec4 vZn;\n';
    // lo que cambia despacio (tinte, zonas de trébol y de pasto alto, dirección del peinado, lejanía) se calcula por vértice: barato en el iPad
    sh.uniforms.uOlaCesped=ola;
    sh.vertexShader = 'uniform vec4 uOlaCesped;\nuniform float uT;\nuniform float uL;\nuniform float uH;\n' + VAR + NOISE + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vLay = (float(gl_InstanceID) + 1.) / uL; vec3 wn = normalize(mat3(modelMatrix * instanceMatrix) * objectNormal); vNyC = wn.y;
      vec4 w0 = modelMatrix * instanceMatrix * vec4(position, 1.);
      vTn = cspTint(w0.xz);
      vZn = vec4(smoothstep(.7, .8, cspN(w0.xz * .11 - 9.1)), mix(.76, 1.35, smoothstep(.25, .8, cspN(w0.xz * .86 + 2.4))), cspN(w0.xz * .09 + 5.) * 9., 1. - smoothstep(12., 40., distance(w0.xyz, cameraPosition)));
      transformed += objectNormal * uH * vLay;
      float sw = vLay * vLay * .045;
      ${sinBrisa ? '' : brisa && G.FZ_FX?.brisaJardin ? `vec2 frente = ${G.FZ_FX.brisaJardin('w0.xz', 'uT', '0.')};
      float barrido = uOlaCesped.w*(1.-smoothstep(0.,10.,abs(dot(w0.xz,uOlaCesped.xy)-uOlaCesped.z)));
      frente += .91*barrido*uOlaCesped.xy;
      vTn *= 1. + vec3(.21,.145,.034)*barrido*vLay*vZn.w;
      transformed.xz += frente * sw;
      vTn *= 1. + vec3(.16,.105,.03) * frente.x * vLay * vZn.w;`
      : 'transformed.x += sin(uT * 1.7 + w0.x * .45 + w0.z * .3) * sw; transformed.z += cos(uT * 1.3 + w0.x * .3 - w0.z * .4) * sw * .8;'}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      vWpC = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;`);
    sh.uniforms.uCspPaso = M.paso;
    if (M.fibras) sh.uniforms.uFibras = { value: M.fibras };
    sh.fragmentShader = (M.fibras ? 'uniform sampler2D uFibras;\n' : '') + PASO + VAR + MASKU + NOISE + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { if (vLay > vZn.w) discard; float gm = cspGreen(diffuseColor.rgb, vNyC);
        // La altura cae con la cobertura de césped. La última capa se
        // deshace en hebras en vez de dibujar los lados de la rejilla.
        if (gm < ${M.fibras ? '.18' : '.5'}) discard;
        vec4 mk = texture2D(uCsM, ${muv}); if (mk.r > .35) discard;
        // La base queda anclada. Desplazar las coordenadas de muestreo
        // en sentido contrario al movimiento aparente de las puntas.
        vec2 paso = cspAbrir(vWpC);
        vec2 raiz = vWpC.xz - paso * (.24 * vLay * vLay);
        vec3 tn = vTn * (1. - .29 * dot(paso,paso));
        ${M.fibras ? `{
          vec2 rumbo = vec2(cos(vZn.z), sin(vZn.z));
          vec2 uv = (raiz + rumbo * (.041*vLay*vLay)) * .32;
          vec3 f = texture2D(uFibras, uv).rgb;
          float hh = gm * f.r * vZn.y * (1. - 1.4*mk.r) * (1. - .65*dot(paso,paso));
          if (vLay > hh) discard;
          tn *= mix(vec3(.48,.71,1.15), vec3(1.28,1.16,.81), f.g);
          tn *= 1. + vec3(.21,.15,.09) * f.b * vLay;
        }` : `if (vZn.x > .5) {
          // manchas de trébol: hojitas redondas de tres lóbulos (otra textura, otro verde)
          vec2 q2 = raiz * 4.2; vec2 i2 = floor(q2); vec2 f2 = fract(q2) - .5 - (vec2(cspH(i2 + 1.7), cspH(i2 + 4.9)) - .5) * .3; float a0 = cspH(i2 + 8.2) * 6.283;
          float top = .45 + .2 * cspH(i2 + 2.2); if (vLay > top) discard;
          if (vLay > top - .22) { float dl = 9.; for (int k = 0; k < 3; k++) { float ak = a0 + float(k) * 2.094; dl = min(dl, length(f2 - vec2(cos(ak), sin(ak)) * .17)); }
            if (dl > .19) discard; tn *= vec3(.78, 1.02, 1.08) * (1.05 + .25 * (1. - dl / .19)); } else if (length(f2) > .05) discard; }
        else {
          // hebras peinadas en remolinos suaves: celdas con altura propia, más delgadas hacia la punta; más bajitas junto a lo que tapa
          vec2 dir = vec2(cos(vZn.z), sin(vZn.z));
          // Girar la retícula y aplanar la hebra en la dirección de la mata.
          vec2 q = mat2(.8, -.6, .6, .8) * raiz * 12.5 + dir * vLay * vLay * .92; vec2 id = floor(q); vec2 f = fract(q) - .5; float hr = cspH(id);
          float hh = (.42 + .58 * hr) * (1. - .65 * dot(paso,paso)) * vZn.y * (1. - mk.r * 1.4); if (vLay > hh) discard;
          vec2 jt = (vec2(cspH(id + 3.1), cspH(id + 7.7)) - .5) * .55; float rad = .52 * (1. - vLay / max(hh, .01)); vec2 blade = f - jt;
          blade -= dir * dot(blade, dir) * .32;
          if (dot(blade, blade) > rad * rad) discard;
          tn *= .92 + .16 * cspH(id + 11.3); }`}
        // Antes de retirar capas, fundir el contraste de las puntas con el suelo.
        float detail = smoothstep(vLay, vLay + .26, vZn.w + .12);
        // Raíz fría y densa, filo cálido. Reutilizar la altura interpolada
        // mantiene el degradado incluso si baja el número de capas.
        vec3 lit = mix(vec3(.89), mix(vec3(.37,.56,.82), vec3(1.5,1.28,.88), vLay), detail);
        diffuseColor.rgb = (diffuseColor.rgb * tn * lit + vec3(.06, .044, .005) * vLay * vLay * detail)
          * mix(1., .67, mk.g * (1. - vLay * .5)) * (1. - .42 * mk.b); }`);
  };
  m.customProgramCacheKey = () => M.fibras ? 'csp-fibras' : 'csp-s2';
  const im = new TH.InstancedMesh(g, m, L); mesh.updateMatrixWorld(true); for (let i = 0; i < L; i++) im.setMatrixAt(i, mesh.matrixWorld); im.instanceMatrix.needsUpdate = true;
  im.matrixAutoUpdate = false; im.frustumCulled = false; im.receiveShadow = true; im.castShadow = false; im.userData.csp = 1; im.renderOrder = 1;
  st.s.add(im); return im; };

// ---------- flores de pétalos ----------
// geometría hecha a mano con colores por vértice: tallo, dos hojas, pétalos un poco hacia arriba y centro
const part = (geo, mat4, col, P, C, I) => { const p = geo.attributes.position, n0 = P.length / 3, v = new (T().Vector3)();
  for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(mat4); P.push(v.x, v.y, v.z); C.push(col[0], col[1], col[2]); }
  if (geo.index) for (let i = 0; i < geo.index.count; i++) I.push(n0 + geo.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(n0 + i); };
const lin = (hex) => { const c = new (T().Color)(hex); return [c.r, c.g, c.b]; };
// Perfil por especie: pétalo, corazón, número, largo, ancho y altura del cáliz.
const KINDS = [
  [0xff61a8, 0xffcd49, 5, .12, .055, .041], [0xfffafa, 0x7247cd, 7, .11, .032, .023],
  [0xff9835, 0x9c421c, 8, .103, .031, .029], [0xffdf42, 0xff7428, 5, .098, .045, .055],
  [0x9465fc, 0xffeba4, 5, .125, .039, .036], [0xff485b, 0x55234b, 4, .114, .064, .059]
];
// Variantes por paisaje. Mantener las seis formas, las mismas instancias
// y centros contrastados, incluso bajo la luz violeta de los faroles.
const PETALOS = {
  sensoji:   [0xff80be,0xfffcf5,0xffae41,0xffe44b,0xd697fb,0xff5177],
  chureito:  [0xffc2dc,0xfffafa,0xff8135,0xffdf42,0x987aff,0xff485b],
  katsuoji:  [0xff9270,0xffe8be,0xff8524,0xffcc35,0xe67181,0xf83930],
  kinkakuji: [0xff7a84,0xfff5c2,0xff9929,0xffdf42,0xffb056,0xff5257],
  ginkakuji: [0xe69fef,0xf4fcff,0x63dfff,0xffde76,0x8668fb,0xe781bf],
  yasaka:    [0xff729f,0xffe6df,0xff7d31,0xffd44e,0xbb70f9,0xff4355],
  nara:      [0xff99da,0xffffdd,0xffae4c,0xe6f65c,0x65a9ff,0xff7991],
  kasuga:    [0xff878b,0xffefd6,0xff994b,0xffd855,0xb997ff,0xff5660]
};
const flowerGeo = ([pet, cen, count, len, width, lift], h) => {
  const TH = T(), P = [], C = [], I = [], o = new TH.Object3D();
  const put = (geo, y, scale, color) => {
    o.position.y = y; o.scale.set(...scale); o.updateMatrix();
    part(geo, o.matrix, lin(color), P, C, I); geo.dispose();
  };
  put(new TH.CylinderGeometry(.008, .012, h, 4, 1, true), h / 2, [1, 1, 1], 0x438121);
  if (!prado) put(new TH.SphereGeometry(1, 6, 3), h + .014, [.032, .021, .032], cen);
  const vertex = (angle, x, y, z, col) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    P.push(c * x - s * z, y, s * x + c * z); C.push(...col);
  };
  // El disco estriado y la corona de polen ocupan los mismos 24
  // triángulos que la esfera. El cáliz cubre el extremo del tallo.
  if (prado) {
    const centro = P.length / 3, pigmento = lin(cen);
    const ambar = pigmento.map((v,i) => v*.48 + [.43,.17,.012][i]);
    const polen = lin(0xffea87), base = pigmento.map(v => v*.32);
    vertex(0, 0, h+.041, 0, pigmento);
    for (let j=0; j<8; j++) {
      const a = Math.PI * j / 4;
      vertex(a, .037, h+.003, 0, base);
      vertex(a, .029, h+(j%2 ? .026 : .033), 0, j%2 ? ambar : polen);
      const u = centro + 1 + j*2, v = centro + 1 + ((j+1)%8)*2;
      I.push(u, u+1, v, v, u+1, v+1, centro, v+1, u+1);
    }
  }
  // Roseta de hojas lanceoladas con nervio elevado y puntas claras.
  const root = lin(0x256235), leaf = lin(0x54ab32), tip = lin(0xb2e655);
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4, y = j < 2 ? h * (.31 + j * .12) : .005;
    const l = j < 2 ? .112 : .12 + .026 * (j % 3), v = j < 2 ? .068 : .087 + .021 * (j % 3);
    const n = P.length / 3;
    vertex(a, 0, y, 0, root); vertex(a, l * .58, y + v * .55, .032, leaf);
    vertex(a, l * .58, y + v * .75, 0, tip); vertex(a, l * .58, y + v * .55, -.032, leaf);
    vertex(a, l, y + v, 0, tip);
    I.push(n,n+1,n+2, n,n+2,n+3, n+1,n+4,n+2, n+2,n+4,n+3);
  }
  // Nervio oscuro, hombro iluminado y borde translúcido.
  const pc = lin(pet), base = pc.map((c, j) => c * [.48, .29, .71][j]);
  const vein = pc.map((c, j) => c * [.82, .38, .62][j]);
  const shoulder = pc.map(c => c + (1 - c) * .19);
  const rim = pc.map(c => c + (1 - c) * .67);
  for (let j = 0; j < count; j++) {
    const a = j * 2 * Math.PI / count, n = P.length / 3, v = lift * (j % 2 ? 1 : .89);
    const l = prado ? len * (1.15 + .08 * Math.sin(4*j)) : len;
    const petal = (x, z, up, col) => vertex(a, x * l, h + v * up, z * width, col);
    if (prado) {
      // Cuatro pétalos redondos, cinco con escotadura, siete en estrella
      // y ocho estrechos con la punta doblada hacia el exterior.
      const muesca = count === 5, largo = count === 7;
      petal(.57, 0, .13, vein); petal(.05, 0, 0, base);
      for (const lado of [1,-1]) {
        const p = [[.37, .68, .25, base],[.62, 1, .73, shoulder],
          [.85, largo ? .55 : .94, 1, rim],[.99, muesca ? .48 : .41, .91, rim]];
        for (const [r,d,y,c] of lado > 0 ? p : p.reverse()) petal(r, lado*d, y, c);
        if (lado > 0) petal(muesca ? .87 : largo ? 1.22 : 1.06, 0, count === 8 ? .45 : .86, shoulder);
      }
      for (let k = 0; k < 10; k++) I.push(n, n+k+1, n+(k+1)%10+1);
      continue;
    }
    petal(.55, 0, .32, vein);
    petal(.06, 0, 0, base); petal(.35, .63, .28, base); petal(.69, 1, 1.05, shoulder);
    petal(.94, .68, 1.18, rim);
    petal(count === 5 ? .84 : 1.04, 0, .96, shoulder);
    petal(.94, -.68, 1.18, rim);
    petal(.69, -1, 1.05, shoulder); petal(.35, -.63, .28, base);
    for (let k = 0; k < 8; k++) I.push(n, n + k + 1, n + (k + 1) % 8 + 1);
  }
  const g = new TH.BufferGeometry();
  g.setAttribute('position', new TH.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new TH.Float32BufferAttribute(C, 3));
  g.setIndex(I); g.computeVertexNormals(); return g;
};

// El césped y las corolas pequeñas se preparan antes de generar la máscara
// de contacto. Mantener el mismo margen de 1,32 también junto a los puentes.
// Una franja por tramo sobre la misma máscara de las fibras. En una rampa
// o una junta entre tablones puede faltar la cara baja del camino. Esta
// huella se calcula una sola vez y no depende del ángulo de la cámara.
const cubrirSenderos = (S, B, gy, cov, ao) => {
  const paso = B.z / N, x0 = B.x + paso / 2, z0 = B.y + paso / 2;
  const desde = n => Math.max(0, Math.ceil((n - 1.35) / paso));
  const hasta = n => Math.min(N-1, Math.floor((n + 1.35) / paso));
  for (const a of S.nodes || []) for (const j of a.nx || []) {
    const b = S.nodes[j], dx = b.x - a.x, dz = b.z - a.z;
    const inv = 1 / (dx*dx + dz*dz || 1);
    const izq = desde(Math.min(a.x,b.x)-x0), der = hasta(Math.max(a.x,b.x)-x0);
    const fin = hasta(Math.max(a.z,b.z)-z0);
    for (let v = desde(Math.min(a.z,b.z)-z0); v <= fin; v++) {
      const z = z0 + paso*v - a.z;
      for (let u = izq; u <= der; u++) {
        const i = v*N + u, x = x0 + paso*u - a.x;
        const t = Math.max(0, Math.min(1, (x*dx + z*dz)*inv));
        // Conservar la vegetación de otras alturas bajo puentes y terrazas.
        if (Math.abs(gy[i] - (a.y + t*(b.y-a.y))) > .36) continue;
        const px = x-t*dx, pz = z-t*dz;
        const r2 = Math.min(px*px+pz*pz-.84*.84, x*x+z*z-1.12*1.12,
          (x-dx)*(x-dx)+(z-dz)*(z-dz)-1.12*1.12);
        if (r2 <= 0) cov[i] = ao[i] = 1;
        else if (r2 < .32) cov[i] = Math.max(cov[i], .32-r2);
      }
    }
  }
};

const pasillo = (S) => {
  const tramos = [];
  (S.nodes || []).forEach(a => (a.nx || []).forEach(i => {
    const b = S.nodes[i], dx = b.x - a.x, dz = b.z - a.z;
    const inv = 1 / (dx * dx + dz * dz || 1);
    tramos.push({ x: a.x, z: a.z, dx, dz, inv });
  }));
  const X = G.FZ_S2, terreno = X?.W?.[G.FZ_BOARDS?.[S.bi]?.id];
  const estanques = terreno?.ponds || [];
  return (x, z, y, borde) => {
    if (prado) {
      // El lecho musgoso también pasa el filtro de color verde. Reservar
      // el perímetro del agua sin retirar las islas o terrazas elevadas.
      if (y < S.scn?.def?.wl) return true;
      if (S.scn?.risco?.(x,z)) return true;
      // El borde de arena de buildGround llega a 0,6 de la costa. Dejar
      // margen para el ancho de los pétalos sin despejar las terrazas.
      if (terreno?.island && y < .06 && X.bD(terreno.island,x,z) < .78) return true;
      for (const p of estanques) if (y < p.lvl + .07 && X.bD(p.b, x, z) > -.7) return true;
    }
    let camino = Infinity, casilla = Infinity;
    for (const e of tramos) {
      const u = x - e.x, v = z - e.z;
      const t = Math.max(0, Math.min(1, (u * e.dx + v * e.dz) * e.inv));
      const dx = u - t * e.dx, dz = v - t * e.dz;
      const d2 = dx * dx + dz * dz;
      if (d2 < 1.32 * 1.32) return true;
      if (borde) {
        camino = Math.min(camino, d2);
        casilla = Math.min(casilla, u*u+v*v, (u-e.dx)**2+(v-e.dz)**2);
      }
    }
    if (borde) borde.libre = Math.min(Math.sqrt(camino)-.92, Math.sqrt(casilla)-1.19);
    return false;
  };
};
const despejar = (im, ocupado) => {
  const pos = im.instanceMatrix.array, col = im.instanceColor?.array;
  // La raíz puede estar fuera del paso y las puntas cruzar el bambú.
  // Ajustar la mata completa, con margen para la brisa, sin despoblar
  // la orilla ni separar los pétalos de sus tallos.
  const borde = im.userData.tuft ? { libre: Infinity } : null;
  let radio = 0, alto = 0, podado = false;
  if (borde) {
    const p = im.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      radio = Math.max(radio, Math.hypot(p.getX(i),p.getZ(i)));
      alto = Math.max(alto, p.getY(i));
    }
  }
  let n = 0;
  for (let i = 0; i < im.count; i++) {
    const k = i * 16;
    if (ocupado(pos[k+12], pos[k+14], pos[k+13], borde)) continue;
    if (borde && borde.libre < 1.6) {
      const anchura = Math.max(Math.hypot(pos[k],pos[k+2]), Math.hypot(pos[k+8],pos[k+10]));
      const margen = radio*anchura + alto*.36*Math.max(anchura, Math.abs(pos[k+5]));
      if (margen > borde.libre) {
        const escala = borde.libre/margen;
        for (let j = k; j < k+12; j++) pos[j] *= escala;
        podado = true;
      }
    }
    if (i !== n) {
      pos.copyWithin(16*n, k, k + 16);
      if (col) col.copyWithin(3*n, 3*i, 3*i + 3);
    }
    n++;
  }
  if (im.count === n && !podado) return;
  im.count = n;
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
};
const flowers = (st, S, M, grounds, B, n, enCamino) => { const TH = T(); const FX = G.FZ_FX;
  // puntos al azar sobre el pasto (por área), lejos de lo que tapa; en matas de la misma flor
  const tris = []; let area = 0; const va = new TH.Vector3(), vb = new TH.Vector3(), vc = new TH.Vector3(), e1 = new TH.Vector3(), e2 = new TH.Vector3(), cc = [0, 0, 0];
  grounds.forEach(gm => { const g = gm.geometry, p = g.attributes.position, c = g.attributes.color, ix = g.index, nT = (ix ? ix.count : p.count) / 3, mw = gm.matrixWorld, mc = baseCol(gm.material);
    for (let t = 0; t < nT; t++) { const i0 = ix ? ix.getX(t * 3) : t * 3, i1 = ix ? ix.getX(t * 3 + 1) : t * 3 + 1, i2 = ix ? ix.getX(t * 3 + 2) : t * 3 + 2;
      va.fromBufferAttribute(p, i0).applyMatrix4(mw); vb.fromBufferAttribute(p, i1).applyMatrix4(mw); vc.fromBufferAttribute(p, i2).applyMatrix4(mw);
      e1.subVectors(vb, va); e2.subVectors(vc, va); const cr = e1.cross(e2); const a = cr.length() / 2; if (a < 1e-5) continue; const ny = Math.abs(cr.y) / (a * 2); if (ny < .82) continue;
      if (c) { cc[0] = (c.getX(i0) + c.getX(i1) + c.getX(i2)) / 3 * mc.r; cc[1] = (c.getY(i0) + c.getY(i1) + c.getY(i2)) / 3 * mc.g; cc[2] = (c.getZ(i0) + c.getZ(i1) + c.getZ(i2)) / 3 * mc.b; } else { cc[0] = mc.r; cc[1] = mc.g; cc[2] = mc.b; }
      if (!isG(cc[0], cc[1], cc[2])) continue;
      area += a; tris.push(area, va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z); } });
  const nt = tris.length / 10; if (!nt) return [];
  // Una partida restaurada recupera su mismo jardín. Las flores no consumen
  // las tiradas de azar de los personajes ni de los minijuegos.
  const azar = G.FZ_TK?.rng?.(127 * S.bi + 7129) || Math.random;
  const rnd = (a,b) => a + azar() * (b-a);
  const sample = () => { const r = azar() * area; let lo = 0, hi = nt - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (tris[md * 10] < r) lo = md + 1; else hi = md; } const k = lo * 10; let u = azar(), v = azar(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    return [tris[k + 1] + (tris[k + 4] - tris[k + 1]) * u + (tris[k + 7] - tris[k + 1]) * v, tris[k + 2] + (tris[k + 5] - tris[k + 2]) * u + (tris[k + 8] - tris[k + 2]) * v, tris[k + 3] + (tris[k + 6] - tris[k + 3]) * u + (tris[k + 9] - tris[k + 3]) * v]; };
  const free = (x, y, z) => { const i = M.at(x, z); if (i < 0) return false; if (M.cov[i] > 0 || Math.abs(M.gy[i] - y) > .4) return false; // tapado o bajo otra cosa
    const d = Math.round(.35 / (B.z / N)); for (const [dx, dz] of [[d, 0], [-d, 0], [0, d], [0, -d]]) { const j = i + dz * N + dx; if (j >= 0 && j < N * N && M.cov[j] > 0) return false; } return true; };
  // las casillas no llevan flores encima ni pegadas
  const tiles = (S.pts || []).map(v => [v.x, v.z]); const nearTile = (x, z) => tiles.some(([a, b]) => (a - x) * (a - x) + (b - z) * (b - z) < 1.3);
  const per = KINDS.map(() => []); let made = 0, tries = 0;
  while (made < n && tries++ < n * 4) { const c = sample(); const kd = Math.floor(azar() * KINDS.length); const cnt = 2 + Math.floor(azar() * 6); const sp = rnd(.25, .6);
    for (let j = 0; j < cnt && made < n; j++) { const a = azar() * 6.283, rr = Math.sqrt(azar()) * sp, x = c[0] + Math.cos(a) * rr, z = c[2] + Math.sin(a) * rr; const i = M.at(x, z); if (i < 0) continue; const y = M.gy[i]; if (y < -1e3 || !free(x, y, z) || nearTile(x, z)) continue; per[kd].push([x, y, z]); made++; } }
  // Aprovechar el canal azul libre del mapa de contacto. Un solo sello reutilizable,
  // sin sombras dinámicas, sin añadir una textura al sombreador.
  const ctx = M.tx.image.getContext('2d'), stamp = document.createElement('canvas');
  stamp.width = stamp.height = 32;
  const brush = stamp.getContext('2d'), shade = brush.createRadialGradient(16, 16, 0, 16, 16, 16);
  shade.addColorStop(0, '#0000ff'); shade.addColorStop(.5, '#0000ff85'); shade.addColorStop(1, '#0000ff00');
  brush.fillStyle = shade; brush.fillRect(0, 0, 32, 32);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // El mismo sello de las flores pequeñas proporciona la sombra al
  // macizo alto. Una penumbra ancha bajo las hojas y el núcleo concentrado
  // bajo los tallos. No dibujar si hay un desnivel entre la raíz y el suelo.
  for (const [x, y, z] of st.s.userData.raices || []) {
    const i = M.at(x, z);
    if (i < 0 || Math.abs(M.gy[i] - y) > .16) continue;
    const a = (x - B.x) * N / B.z, b = N - (z - B.y) * N / B.w;
    const rx = .67 * N / B.z, rz = .67 * N / B.w;
    ctx.globalAlpha = .68;
    ctx.drawImage(stamp, a - rx, b - rz, rx * 2, rz * 2);
    ctx.globalAlpha = .58;
    ctx.drawImage(stamp, a - .47*rx, b - .47*rz, rx*.94, rz*.94);
  }
  ctx.globalAlpha = 1;
  const meshes = [];
  const petalos = jardin && PETALOS[G.FZ_BOARDS?.[S.bi]?.id];
  KINDS.forEach((kind, k) => { const L = per[k]; if (!L.length) return;
    const geo = flowerGeo(petalos ? [petalos[k], ...kind.slice(1)] : kind, .238 + k % 3 * .026);
    const m = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: TH.DoubleSide }); if (FX && FX.wind) FX.wind(m, .3, 'csp-flor');
    const im = new TH.InstancedMesh(geo, m, L.length), o = new TH.Object3D(), col = new TH.Color();
    im.count = 0;
    L.forEach(([x, y, z]) => {
      o.position.set(x, y - .01, z);
      o.rotation.set(rnd(-.12, .12), rnd(0, 6.28), rnd(-.12, .12));
      if (prado) o.rotation.z += .12 * Math.sin(x * 2.6 + z * 3.1);
      const s = rnd(1.45, 2.05);
      o.scale.set(s, s * rnd(.8, 1.05), s);
      const brillo = rnd(.9, 1.05);
      // Conservar la secuencia aleatoria para las flores fuera del paso.
      if (enCamino(x, z, y)) return;
      const i = im.count++;
      o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.setRGB(1, 1, 1).multiplyScalar(brillo));
      const r = .235 * s * N / B.z;
      ctx.drawImage(stamp, (x - B.x) * N / B.z - r, N - (z - B.y) * N / B.w - r, 2 * r, 2 * r);
    });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; im.userData.csp = 1; st.s.add(im); meshes.push(im); });
  ctx.restore(); M.tx.needsUpdate = true;
  return meshes;
};

// ---------- pasto de hojitas que ya tenía el tablero: mismo tinte del lugar y sombra de contacto ----------
const bladePatch = (im, M) => { const m = im.material; if (m.userData.cspB) return; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => { try { prev && prev.call(m, sh, r); } catch (e) {} sh.uniforms.uCsM = { value: M.tx }; sh.uniforms.uCsB = { value: M.B4 };
    sh.uniforms.uCspPaso = M.paso;
    sh.vertexShader = PASO + 'varying vec3 vWpC;\n' + sh.vertexShader.replace('#include <project_vertex>', `
      vWpC = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz;
      #include <project_vertex>
      vec2 estela = cspAbrir(vWpC);
      float alto = clamp((modelMatrix * instanceMatrix * vec4(position,0.)).y, 0., .6);
      gl_Position += projectionMatrix * viewMatrix * vec4(estela.x, -.55 * dot(estela,estela), estela.y, 0.) * (.53 * alto);`);
    sh.fragmentShader = 'varying vec3 vWpC;\n' + MASKU + NOISE + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec4 mk = texture2D(uCsM, ${muv}); diffuseColor.rgb *= cspTint(vWpC.xz) * mix(1., .75, mk.g) * (1. - .31 * mk.b); }`)
      // hojas de dos caras con normales hacia arriba: la cara de atrás no se voltea (si no, se ve negra a ras del suelo)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifndef FLAT_SHADED\n normal = normalize(vNormal);\n#endif'); };
  m.customProgramCacheKey = () => 'csp-b|' + pk; m.userData.cspB = 1; m.needsUpdate = true; };

G.FZ_CESPED = (st, S) => { if (off() || !st || !st.r || !T()) return; const TH = T(), t0 = performance.now();
  const r = st.r; if (r.capabilities && r.capabilities.isWebGL2 === false) return;
  const enCamino = pasillo(S);
  if (prado) st.s.traverse(o => {
    if (o.isInstancedMesh && (o.userData.tuft || o.userData.corola)) despejar(o, enCamino);
  });
  // Las islas ya indican su suelo. Los montes lejanos cumplen también
  // la prueba de área verde, pero al incluirlos se diluye la máscara de
  // caminos y las flores se sortean casi todas fuera de la zona jugable.
  const suelo = S.scn?.terr || S.terrain;
  const grounds = []; st.s.updateMatrixWorld(true);
  G.FZ_CESPED.dbg = [];
  const examinar = o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.csp) return; const m = o.material; if (!m || Array.isArray(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) || m.transparent) return;
    const g = o.geometry; if (!g || !g.attributes.position || !g.attributes.normal) return; if (!g.boundingBox) g.computeBoundingBox(); const bb = new TH.Box3().copy(g.boundingBox).applyMatrix4(o.matrixWorld);
    if (bb.max.x - bb.min.x < 12 || bb.max.z - bb.min.z < 12 || bb.max.x - bb.min.x > 200) return;
    // área (vista desde arriba) de triángulos verdes que miran hacia arriba: el suelo tiene mucha, un árbol o arbusto poca
    const p = g.attributes.position, c = g.attributes.color, ix = g.index, mc = baseCol(m), nT = (ix ? ix.count : p.count) / 3, stp = Math.max(1, Math.floor(nT / 40000));
    let ga = 0, ta = 0, gn = 0; const e = o.matrixWorld.elements, sxz = Math.hypot(e[0], e[2]) * Math.hypot(e[8], e[10]);
    for (let t = 0; t < nT; t += stp) { const a = ix ? ix.getX(t * 3) : t * 3, b = ix ? ix.getX(t * 3 + 1) : t * 3 + 1, d = ix ? ix.getX(t * 3 + 2) : t * 3 + 2;
      const lx = p.getX(b) - p.getX(a), ly = p.getY(b) - p.getY(a), lz = p.getZ(b) - p.getZ(a), mx = p.getX(d) - p.getX(a), my = p.getY(d) - p.getY(a), mz = p.getZ(d) - p.getZ(a);
      // en coordenadas del mundo (un plano puede venir girado por la malla)
      const ux = e[0] * lx + e[4] * ly + e[8] * lz, uy = e[1] * lx + e[5] * ly + e[9] * lz, uz = e[2] * lx + e[6] * ly + e[10] * lz, vx = e[0] * mx + e[4] * my + e[8] * mz, vy = e[1] * mx + e[5] * my + e[9] * mz, vz = e[2] * mx + e[6] * my + e[10] * mz;
      const cy = uz * vx - ux * vz, cx = uy * vz - uz * vy, cz = ux * vy - uy * vx, A = Math.hypot(cx, cy, cz) / 2; if (A <= 0) continue; ta += A; if (Math.abs(cy) / (2 * A) < .75) continue;
      const cr = (c ? (c.getX(a) + c.getX(b) + c.getX(d)) / 3 : 1) * mc.r, cg = (c ? (c.getY(a) + c.getY(b) + c.getY(d)) / 3 : 1) * mc.g, cb = (c ? (c.getZ(a) + c.getZ(b) + c.getZ(d)) / 3 : 1) * mc.b;
      if (isG(cr, cg, cb)) { ga += Math.abs(cy) / 2; gn += stp; } }
    ga *= stp;
    G.FZ_CESPED.dbg.push([p.count, ga | 0, gn, (ga / Math.max(1, gn)).toFixed(3)]);
    if (ga > 90 && ga / Math.max(1, gn) > .03) grounds.push(o);
  };
  if (suelo?.isMesh && suelo.parent) examinar(suelo);
  else st.s.traverse(examinar); // compatibilidad con tableros sin suelo declarado
  if (!grounds.length) return;
  const BB = new TH.Box3(); grounds.forEach(o => BB.union(new TH.Box3().copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)));
  const pad = 2, B = { x: BB.min.x - pad, y: BB.min.z - pad, z: Math.max(BB.max.x - BB.min.x, BB.max.z - BB.min.z) + pad * 2 }; B.w = B.z;
  const Y = { y0: BB.min.y - 3, r: Math.max(12, BB.max.y - BB.min.y + 9) };
  let M; try { M = buildMask(st, S, grounds, B, Y); } catch (e) { console.warn('cesped mask', e); return; }
  M.B4 = { x: B.x, y: B.y, z: B.z, w: B.w, isVector4: true }; M.L = { value: 8 };
  let L = 8; try { const q = +localStorage.kFzCapas; if (q >= 0 && q <= 16) L = q; } catch (e) {}
  M.L.value = Math.max(1, L);
  if (prado && L > 0) M.fibras = fibras();
  pisada(st, S, M);
  const sh = [];
  grounds.forEach(o => { try { groundPatch(o, M); if (L > 0) { const x = shells(st, o, M, L, prado ? .14 : .18); if (x) sh.push(x); } } catch (e) { console.warn('cesped suelo', e); } });
  // las bolitas de flor que ya había se cambian por flores de verdad; el pasto de hojitas toma el tinte del lugar
  st.s.traverse(o => { if (!o.isInstancedMesh || o.userData.csp) return; const g = o.geometry; if (g && g.type === 'IcosahedronGeometry' && g.parameters && Math.abs(g.parameters.radius - .11) < 1e-3) o.visible = false; else if (o.material && o.material.vertexColors && !Array.isArray(o.material) && ((g && g.attributes.position && g.attributes.position.count === 15) || (o.material.customProgramCacheKey && /lindo/.test(o.material.customProgramCacheKey())))) bladePatch(o, M); });
  let fl = []; try { const gArea = Math.min(4200, B.z * B.w * .5); const LI = G.FZ_LINDO && G.FZ_LINDO.on && G.FZ_LINDO.on() ? .55 : 1; /* con las flores de fiesta-lindo.js ya hay muchas rosas y blancas: aquí van menos, en matas de otros colores */ fl = flowers(st, S, M, grounds, B, Math.round(Math.max(150, Math.min(900, gArea / 3.2)) * LI), enCamino); } catch (e) { console.warn('cesped flores', e); }
  st.upd.push((t) => { U.t.value = t; });
  // si el aparato va lento, menos capas (nunca se agregan ni quitan luces)
  let fr = 0, acc = 0, last = performance.now(), cut = 0;
  st.upd.push(() => { const now = performance.now(), dt = now - last; last = now; if (G.FZ_CURM || dt > 250 || st.tapado) return; fr++; acc += dt; if (fr < 90) return; const fps = 1000 / (acc / fr); fr = 0; acc = 0;
    if (fps < 36 && cut < 2) { cut++; const nl = Math.min(M.L.value, Math.max(4, Math.round(M.L.value * .65))); sh.forEach(im => { im.count = nl; }); M.L.value = nl; } });
  // Los dos mapas de CPU solo se necesitan para plantar. Desde aquí se
  // dibuja con la máscara de GPU. Soltar 2 × 1024² flotantes (8 MiB).
  M.cov = M.gy = null;
  M.tx.addEventListener('dispose', () => {
    if (G.FZ_CESPED.last?.M === M) G.FZ_CESPED.last = null;
  });
  G.FZ_CESPED.last = { grounds: grounds.length, shells: sh.length, L, flowers: fl.reduce((a, m) => a + m.count, 0), ms: Math.round(performance.now() - t0), B, M };
};
})();
